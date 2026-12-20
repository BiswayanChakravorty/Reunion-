import { Timestamp } from 'firebase/firestore';

export type RelationshipType = 'spouse' | 'partner' | 'sibling' | 'family';
export type MilestoneCategory = 'anniversary' | 'birthday' | 'milestone' | 'family';
export type GridSize = 3 | 4 | 5;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RoomDoc {
  id: string;
  title: string;
  relationship: RelationshipType;
  creatorId: string;
  creatorName: string;
  memberIds: string[];
  memberNames: Record<string, string>;
  inviteCode: string;
  lastMemoryThumb?: string;
  status: 'active' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface InviteDoc {
  code: string;
  roomId: string;
  roomTitle: string;
  relationship: RelationshipType;
  creatorId: string;
  creatorName: string;
  status: 'pending' | 'accepted' | 'revoked';
  acceptedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RoomPhotoDoc {
  id: string;
  title: string;
  dataUrl: string;
  uploadedBy: string;
  uploadedByName: string;
  createdAt?: Timestamp;
}

export interface PuzzleStateDoc {
  photoId: string;
  photoTitle: string;
  gridSize: GridSize;
  order: number[];
  moves: number;
  startedAtMs: number;
  completedAtMs?: number;
  status: 'playing' | 'completed';
  updatedBy: string;
  updatedAt?: Timestamp;
}

export interface MemoryDoc {
  id: string;
  photoId: string;
  photoTitle: string;
  thumbDataUrl: string;
  gridSize: GridSize;
  durationSeconds: number;
  moves: number;
  participants: string[];
  relationship: RelationshipType;
  caption: string;
  createdBy: string;
  createdAt?: Timestamp;
  roomId?: string;
}

export interface MilestoneDoc {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: MilestoneCategory;
  recurringAnnual: boolean;
  note: string;
  roomId?: string;
  personLabel?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  scope?: 'personal' | 'room';
}

export interface CallSessionDoc {
  callerId: string;
  callerName: string;
  calleeId?: string;
  status: 'calling' | 'connected' | 'ended';
  offer?: { type: RTCSdpType; sdp?: string };
  answer?: { type: RTCSdpType; sdp?: string };
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
