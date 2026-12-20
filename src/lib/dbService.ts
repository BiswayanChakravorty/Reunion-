import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  orderBy,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  GridSize,
  InviteDoc,
  MemoryDoc,
  MilestoneCategory,
  MilestoneDoc,
  PuzzleStateDoc,
  RelationshipType,
  RoomDoc,
  RoomPhotoDoc,
} from './types';
import { generateSafeId, MAX_TEXT_LENGTH } from './constants';
import { createShuffledOrder } from './puzzle';

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const cleanName = (user.displayName || user.email?.split('@')[0] || 'Reunion Member')
    .trim()
    .slice(0, MAX_TEXT_LENGTH.displayName);
  const cleanPhoto = (user.photoURL || '').slice(0, 500);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: cleanName,
        email: (user.email || '').slice(0, 160),
        photoURL: cleanPhoto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      if (data.displayName !== cleanName || data.photoURL !== cleanPhoto) {
        await updateDoc(ref, {
          displayName: cleanName,
          photoURL: cleanPhoto,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function createRoomWithInvite(
  user: User,
  input: {
    title: string;
    relationship: RelationshipType;
    initialMilestone?: {
      title: string;
      date: string;
      category: MilestoneCategory;
    };
  }
): Promise<{ room: RoomDoc; inviteCode: string }> {
  const roomId = `rm_${generateSafeId(12)}`;
  const inviteCode = generateSafeId(10);
  const creatorName = (user.displayName || user.email?.split('@')[0] || 'Host')
    .trim()
    .slice(0, MAX_TEXT_LENGTH.displayName);
  const cleanTitle = input.title.trim().slice(0, MAX_TEXT_LENGTH.roomTitle);

  const roomRef = doc(db, 'rooms', roomId);
  const inviteRef = doc(db, 'invites', inviteCode);

  const batch = writeBatch(db);
  batch.set(roomRef, {
    title: cleanTitle,
    relationship: input.relationship,
    creatorId: user.uid,
    creatorName,
    memberIds: [user.uid],
    memberNames: { [user.uid]: creatorName },
    inviteCode,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(inviteRef, {
    roomId,
    roomTitle: cleanTitle,
    relationship: input.relationship,
    creatorId: user.uid,
    creatorName,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `rooms/${roomId}`);
  }

  if (input.initialMilestone?.title.trim() && input.initialMilestone?.date) {
    await createMilestone(user, {
      title: input.initialMilestone.title.trim(),
      date: input.initialMilestone.date,
      category: input.initialMilestone.category,
      recurringAnnual: true,
      note: '',
      roomId,
      personLabel: cleanTitle,
    });
  }

  return {
    room: {
      id: roomId,
      title: cleanTitle,
      relationship: input.relationship,
      creatorId: user.uid,
      creatorName,
      memberIds: [user.uid],
      memberNames: { [user.uid]: creatorName },
      inviteCode,
      status: 'active',
    },
    inviteCode,
  };
}

export async function fetchInvite(inviteCode: string): Promise<InviteDoc | null> {
  const safeCode = inviteCode.trim();
  if (!safeCode || !/^[a-zA-Z0-9_-]{4,32}$/.test(safeCode)) return null;
  const path = `invites/${safeCode}`;
  try {
    const snap = await getDoc(doc(db, 'invites', safeCode));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      code: snap.id,
      roomId: data.roomId,
      roomTitle: data.roomTitle,
      relationship: data.relationship,
      creatorId: data.creatorId,
      creatorName: data.creatorName,
      status: data.status,
      acceptedBy: data.acceptedBy,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function acceptInvite(user: User, invite: InviteDoc): Promise<string> {
  if (invite.creatorId === user.uid) {
    return invite.roomId;
  }
  const joinerName = (user.displayName || user.email?.split('@')[0] || 'Guest')
    .trim()
    .slice(0, MAX_TEXT_LENGTH.displayName);

  const inviteRef = doc(db, 'invites', invite.code);
  const roomRef = doc(db, 'rooms', invite.roomId);

  const batch = writeBatch(db);
  batch.update(inviteRef, {
    status: 'accepted',
    acceptedBy: user.uid,
    updatedAt: serverTimestamp(),
  });
  batch.update(roomRef, {
    memberIds: [invite.creatorId, user.uid],
    memberNames: {
      [invite.creatorId]: invite.creatorName,
      [user.uid]: joinerName,
    },
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `invites/${invite.code}`);
  }
  return invite.roomId;
}

export async function loadUserRooms(uid: string): Promise<RoomDoc[]> {
  const path = 'rooms';
  try {
    const q = query(
      collection(db, path),
      where('memberIds', 'array-contains', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<RoomDoc, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteRoom(roomId: string): Promise<void> {
  const path = `rooms/${roomId}`;
  try {
    await deleteDoc(doc(db, 'rooms', roomId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function savePuzzlePhotoAndStart(
  user: User,
  roomId: string,
  payload: {
    title: string;
    dataUrl: string;
    gridSize: GridSize;
  }
): Promise<{ photo: RoomPhotoDoc; puzzle: PuzzleStateDoc }> {
  const photoId = `ph_${generateSafeId(12)}`;
  const uploaderName = (user.displayName || user.email?.split('@')[0] || 'Member')
    .trim()
    .slice(0, MAX_TEXT_LENGTH.displayName);
  const cleanTitle = payload.title.trim().slice(0, MAX_TEXT_LENGTH.photoTitle) || 'Shared Memory';
  const order = createShuffledOrder(payload.gridSize);
  const startedAtMs = Date.now();

  const photoRef = doc(db, 'rooms', roomId, 'photos', photoId);
  const puzzleRef = doc(db, 'rooms', roomId, 'puzzles', 'current');

  const batch = writeBatch(db);
  batch.set(photoRef, {
    title: cleanTitle,
    dataUrl: payload.dataUrl,
    uploadedBy: user.uid,
    uploadedByName: uploaderName,
    createdAt: serverTimestamp(),
  });
  batch.set(puzzleRef, {
    photoId,
    photoTitle: cleanTitle,
    gridSize: payload.gridSize,
    order,
    moves: 0,
    startedAtMs,
    status: 'playing',
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `rooms/${roomId}/puzzles/current`);
  }

  return {
    photo: {
      id: photoId,
      title: cleanTitle,
      dataUrl: payload.dataUrl,
      uploadedBy: user.uid,
      uploadedByName: uploaderName,
    },
    puzzle: {
      photoId,
      photoTitle: cleanTitle,
      gridSize: payload.gridSize,
      order,
      moves: 0,
      startedAtMs,
      status: 'playing',
      updatedBy: user.uid,
    },
  };
}

export async function loadRoomPhoto(
  roomId: string,
  photoId: string
): Promise<RoomPhotoDoc | null> {
  const path = `rooms/${roomId}/photos/${photoId}`;
  try {
    const snap = await getDoc(doc(db, 'rooms', roomId, 'photos', photoId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<RoomPhotoDoc, 'id'>) };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function pushPuzzleMove(
  user: User,
  roomId: string,
  order: number[],
  moves: number,
  solved: boolean
): Promise<void> {
  const path = `rooms/${roomId}/puzzles/current`;
  try {
    const update: Record<string, unknown> = {
      order,
      moves,
      status: solved ? 'completed' : 'playing',
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    if (solved) {
      update.completedAtMs = Date.now();
    }
    await updateDoc(doc(db, 'rooms', roomId, 'puzzles', 'current'), update);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function recordCompletedMemory(
  user: User,
  room: RoomDoc,
  payload: {
    photoId: string;
    photoTitle: string;
    thumbDataUrl: string;
    gridSize: GridSize;
    durationSeconds: number;
    moves: number;
    caption: string;
  }
): Promise<MemoryDoc> {
  const memoryId = `mem_${generateSafeId(12)}`;
  const participants = Object.values(room.memberNames).slice(0, 2);
  const cleanCaption = payload.caption.trim().slice(0, MAX_TEXT_LENGTH.caption);
  const safeThumb = payload.thumbDataUrl.slice(0, 240000);

  const memRef = doc(db, 'rooms', room.id, 'memories', memoryId);
  const roomRef = doc(db, 'rooms', room.id);

  const batch = writeBatch(db);
  batch.set(memRef, {
    photoId: payload.photoId,
    photoTitle: payload.photoTitle.slice(0, MAX_TEXT_LENGTH.photoTitle),
    thumbDataUrl: safeThumb,
    gridSize: payload.gridSize,
    durationSeconds: Math.max(0, Math.round(payload.durationSeconds)),
    moves: Math.max(0, Math.round(payload.moves)),
    participants,
    relationship: room.relationship,
    caption: cleanCaption,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });
  batch.update(roomRef, {
    lastMemoryThumb: safeThumb,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `rooms/${room.id}/memories/${memoryId}`);
  }

  return {
    id: memoryId,
    photoId: payload.photoId,
    photoTitle: payload.photoTitle,
    thumbDataUrl: safeThumb,
    gridSize: payload.gridSize,
    durationSeconds: payload.durationSeconds,
    moves: payload.moves,
    participants,
    relationship: room.relationship,
    caption: cleanCaption,
    createdBy: user.uid,
    roomId: room.id,
  };
}

export async function loadRoomMemories(roomId: string): Promise<MemoryDoc[]> {
  const path = `rooms/${roomId}/memories`;
  try {
    const q = query(
      collection(db, 'rooms', roomId, 'memories'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      roomId,
      ...(d.data() as Omit<MemoryDoc, 'id' | 'roomId'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createMilestone(
  user: User,
  input: {
    title: string;
    date: string;
    category: MilestoneCategory;
    recurringAnnual: boolean;
    note: string;
    roomId?: string;
    personLabel?: string;
  }
): Promise<MilestoneDoc> {
  const id = `ms_${generateSafeId(12)}`;
  const isRoom = Boolean(input.roomId);
  const path = isRoom
    ? `rooms/${input.roomId}/milestones/${id}`
    : `users/${user.uid}/milestones/${id}`;
  const ref = isRoom
    ? doc(db, 'rooms', input.roomId!, 'milestones', id)
    : doc(db, 'users', user.uid, 'milestones', id);

  const data = {
    title: input.title.trim().slice(0, MAX_TEXT_LENGTH.milestoneTitle),
    date: input.date,
    category: input.category,
    recurringAnnual: Boolean(input.recurringAnnual),
    note: input.note.trim().slice(0, MAX_TEXT_LENGTH.milestoneNote),
    ...(input.roomId ? { roomId: input.roomId } : {}),
    ...(input.personLabel ? { personLabel: input.personLabel.trim().slice(0, 80) } : {}),
    createdBy: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, data);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return {
    id,
    title: data.title,
    date: data.date,
    category: data.category,
    recurringAnnual: data.recurringAnnual,
    note: data.note,
    roomId: input.roomId,
    personLabel: input.personLabel,
    createdBy: user.uid,
    scope: isRoom ? 'room' : 'personal',
  };
}

export async function loadAllMilestones(
  uid: string,
  rooms: RoomDoc[]
): Promise<MilestoneDoc[]> {
  const results: MilestoneDoc[] = [];

  try {
    const personalSnap = await getDocs(
      query(collection(db, 'users', uid, 'milestones'), limit(40))
    );
    personalSnap.docs.forEach((d) => {
      results.push({
        id: d.id,
        scope: 'personal',
        ...(d.data() as Omit<MilestoneDoc, 'id' | 'scope'>),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/milestones`);
  }

  await Promise.all(
    rooms.slice(0, 10).map(async (room) => {
      try {
        const snap = await getDocs(
          query(collection(db, 'rooms', room.id, 'milestones'), limit(25))
        );
        snap.docs.forEach((d) => {
          results.push({
            id: d.id,
            roomId: room.id,
            scope: 'room',
            ...(d.data() as Omit<MilestoneDoc, 'id' | 'scope'>),
          });
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `rooms/${room.id}/milestones`);
      }
    })
  );

  return results;
}

export async function deleteMilestone(
  uid: string,
  milestone: MilestoneDoc
): Promise<void> {
  const isRoom = milestone.scope === 'room' && milestone.roomId;
  const path = isRoom
    ? `rooms/${milestone.roomId}/milestones/${milestone.id}`
    : `users/${uid}/milestones/${milestone.id}`;
  const ref = isRoom
    ? doc(db, 'rooms', milestone.roomId!, 'milestones', milestone.id)
    : doc(db, 'users', uid, 'milestones', milestone.id);

  try {
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
