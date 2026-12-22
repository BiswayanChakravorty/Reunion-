import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from './firebase';
import { CoachingSession, Discipline } from './cornerTypes';
import { SAMPLE_SESSIONS } from './config';

const STORAGE_PRO_KEY = 'cornerai_is_pro';
const STORAGE_SESSIONS_KEY = 'cornerai_sessions';
const STORAGE_DISC_KEY = 'cornerai_default_discipline';
const STORAGE_DEMO_USER_KEY = 'cornerai_demo_user';

export function readLocalIsPro(uid?: string | null): boolean {
  try {
    const key = uid ? `${STORAGE_PRO_KEY}_${uid}` : STORAGE_PRO_KEY;
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function writeLocalIsPro(value: boolean, uid?: string | null): void {
  try {
    const key = uid ? `${STORAGE_PRO_KEY}_${uid}` : STORAGE_PRO_KEY;
    window.localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // ignore storage quota/privacy restrictions
  }
}

export function readLocalDiscipline(): Discipline {
  try {
    const v = window.localStorage.getItem(STORAGE_DISC_KEY);
    return v === 'Muay Thai' ? 'Muay Thai' : 'Boxing';
  } catch {
    return 'Boxing';
  }
}

export function writeLocalDiscipline(d: Discipline): void {
  try {
    window.localStorage.setItem(STORAGE_DISC_KEY, d);
  } catch {
    // ignore
  }
}

export function readLocalSessions(uid?: string | null): CoachingSession[] {
  try {
    const key = uid ? `${STORAGE_SESSIONS_KEY}_${uid}` : STORAGE_SESSIONS_KEY;
    const raw = window.localStorage.getItem(key);
    if (!raw) return SAMPLE_SESSIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_SESSIONS;
  } catch {
    return SAMPLE_SESSIONS;
  }
}

export function writeLocalSessions(
  sessions: CoachingSession[],
  uid?: string | null
): void {
  try {
    const key = uid ? `${STORAGE_SESSIONS_KEY}_${uid}` : STORAGE_SESSIONS_KEY;
    // Keep only compact frame thumbnails if storing many local sessions
    window.localStorage.setItem(key, JSON.stringify(sessions.slice(0, 25)));
  } catch {
    // If localStorage is full due to base64 frames, store metadata-only copy
    try {
      const compact = sessions.slice(0, 20).map((s) => ({
        ...s,
        frameImages: s.isSample ? s.frameImages : s.frameImages.slice(0, 2),
      }));
      const key = uid ? `${STORAGE_SESSIONS_KEY}_${uid}` : STORAGE_SESSIONS_KEY;
      window.localStorage.setItem(key, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}

export function readDemoUser(): { uid: string; email: string; displayName: string } | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_DEMO_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeDemoUser(
  user: { uid: string; email: string; displayName: string } | null
): void {
  try {
    if (!user) window.localStorage.removeItem(STORAGE_DEMO_USER_KEY);
    else window.localStorage.setItem(STORAGE_DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

/**
 * Syncs or reads user profile (isPro, defaultDiscipline) in Firestore when signed in.
 * Gracefully falls back to localStorage if Firestore rules or network deny.
 */
export async function syncUserCornerProfile(user: User): Promise<{
  isPro: boolean;
  defaultDiscipline: Discipline;
}> {
  const localPro = readLocalIsPro(user.uid);
  const localDisc = readLocalDiscipline();
  const ref = doc(db, 'users', user.uid);
  const cleanName = (user.displayName || user.email?.split('@')[0] || 'Fighter')
    .trim()
    .slice(0, 80);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: cleanName,
        email: (user.email || '').slice(0, 160),
        photoURL: (user.photoURL || '').slice(0, 500),
        isPro: localPro,
        defaultDiscipline: localDisc,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { isPro: localPro, defaultDiscipline: localDisc };
    }
    const data = snap.data();
    const isPro = Boolean(data.isPro) || localPro;
    const defaultDiscipline: Discipline =
      data.defaultDiscipline === 'Muay Thai' ? 'Muay Thai' : localDisc;
    writeLocalIsPro(isPro, user.uid);
    writeLocalDiscipline(defaultDiscipline);
    return { isPro, defaultDiscipline };
  } catch {
    return { isPro: localPro, defaultDiscipline: localDisc };
  }
}

export async function updateUserProStatus(
  uid: string,
  isPro: boolean
): Promise<void> {
  writeLocalIsPro(isPro, uid);
  try {
    await updateDoc(doc(db, 'users', uid), {
      isPro,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Safe local fallback for demo/unpaid preview before Dodo webhook is connected
  }
}

export async function updateUserDefaultDiscipline(
  uid: string,
  discipline: Discipline
): Promise<void> {
  writeLocalDiscipline(discipline);
  try {
    await updateDoc(doc(db, 'users', uid), {
      defaultDiscipline: discipline,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore
  }
}

export async function loadUserSessions(uid: string): Promise<CoachingSession[]> {
  try {
    const q = query(
      collection(db, 'users', uid, 'sessions'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return readLocalSessions(uid);
    }
    const remote = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CoachingSession, 'id'>),
    }));
    // Always merge with local sample sessions if user hasn't deleted all
    const combined = [...remote];
    if (remote.length < 2) {
      SAMPLE_SESSIONS.forEach((s) => {
        if (!combined.some((c) => c.id === s.id)) combined.push(s);
      });
    }
    writeLocalSessions(combined, uid);
    return combined;
  } catch {
    return readLocalSessions(uid);
  }
}

export async function saveUserSession(
  uid: string | null,
  session: CoachingSession,
  existing: CoachingSession[]
): Promise<CoachingSession[]> {
  const next = [session, ...existing.filter((s) => s.id !== session.id)];
  writeLocalSessions(next, uid);
  if (uid && !session.isSample) {
    try {
      // Keep Firestore session document compact (omit giant base64 frames if over ~700KB total)
      const totalFrameSize = session.frameImages.reduce((acc, f) => acc + f.length, 0);
      const safeFrames =
        totalFrameSize > 650000
          ? session.frameImages.slice(0, 1)
          : session.frameImages;
      await setDoc(doc(db, 'users', uid, 'sessions', session.id), {
        title: session.title.slice(0, 80),
        createdAt: session.createdAt,
        discipline: session.discipline,
        focus: session.focus,
        level: session.level,
        frameImages: safeFrames,
        result: session.result,
      });
    } catch {
      // localStorage already saved cleanly
    }
  }
  return next;
}

export async function removeUserSession(
  uid: string | null,
  sessionId: string,
  existing: CoachingSession[]
): Promise<CoachingSession[]> {
  const next = existing.filter((s) => s.id !== sessionId);
  writeLocalSessions(next, uid);
  if (uid && !sessionId.startsWith('sample-')) {
    try {
      await deleteDoc(doc(db, 'users', uid, 'sessions', sessionId));
    } catch {
      // local removal succeeded
    }
  }
  return next;
}
