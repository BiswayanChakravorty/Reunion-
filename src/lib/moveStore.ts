import { doc, getDoc, getDocs, collection, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { AnalysisResult } from './cornerTypes';

export interface MoveProgressRecord {
  moveId: string;
  completedSets: [boolean, boolean, boolean];
  mastered: boolean;
  bestScore?: number;
  lastAnalyzedAt?: string;
  lastAnalysis?: AnalysisResult;
}

export type MoveProgressMap = Record<string, MoveProgressRecord>;

const STORAGE_MOVES_PREFIX = 'cornerai_boxing_moves_v1';

function storageKey(uid?: string | null): string {
  return uid ? `${STORAGE_MOVES_PREFIX}_${uid}` : STORAGE_MOVES_PREFIX;
}

export function defaultMoveRecord(moveId: string): MoveProgressRecord {
  return {
    moveId,
    completedSets: [false, false, false],
    mastered: false,
  };
}

export function readLocalMoveProgress(uid?: string | null): MoveProgressMap {
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as MoveProgressMap) : {};
  } catch {
    return {};
  }
}

export function writeLocalMoveProgress(
  map: MoveProgressMap,
  uid?: string | null
): void {
  try {
    window.localStorage.setItem(storageKey(uid), JSON.stringify(map));
  } catch {
    // Fallback: strip lastAnalysis payloads if localStorage quota is tight
    try {
      const compact: MoveProgressMap = {};
      Object.entries(map).forEach(([k, v]) => {
        compact[k] = {
          moveId: v.moveId,
          completedSets: v.completedSets,
          mastered: v.mastered,
          bestScore: v.bestScore,
          lastAnalyzedAt: v.lastAnalyzedAt,
        };
      });
      window.localStorage.setItem(storageKey(uid), JSON.stringify(compact));
    } catch {
      // ignore
    }
  }
}

/**
 * Loads move progress from Firestore users/{uid}/moves when signed in,
 * merging with localStorage safely so offline/demo sessions always work.
 */
export async function loadUserMoveProgress(uid: string): Promise<MoveProgressMap> {
  const local = readLocalMoveProgress(uid);
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'moves'));
    if (snap.empty) return local;
    const merged: MoveProgressMap = { ...local };
    snap.docs.forEach((d) => {
      const data = d.data() as Partial<MoveProgressRecord>;
      const sets = Array.isArray(data.completedSets) && data.completedSets.length === 3
        ? ([Boolean(data.completedSets[0]), Boolean(data.completedSets[1]), Boolean(data.completedSets[2])] as [boolean, boolean, boolean])
        : defaultMoveRecord(d.id).completedSets;
      const existing = merged[d.id];
      merged[d.id] = {
        moveId: d.id,
        completedSets: sets,
        mastered: Boolean(data.mastered) || Boolean(existing?.mastered),
        bestScore:
          typeof data.bestScore === 'number'
            ? Math.max(data.bestScore, existing?.bestScore ?? 0)
            : existing?.bestScore,
        lastAnalyzedAt: data.lastAnalyzedAt || existing?.lastAnalyzedAt,
        lastAnalysis: data.lastAnalysis || existing?.lastAnalysis,
      };
    });
    writeLocalMoveProgress(merged, uid);
    return merged;
  } catch {
    return local;
  }
}

/**
 * Saves one move record to localStorage immediately and mirrors to
 * Firestore users/{uid}/moves/{moveId} when authenticated.
 */
export async function saveUserMoveRecord(
  uid: string | null,
  record: MoveProgressRecord,
  currentMap: MoveProgressMap
): Promise<MoveProgressMap> {
  const next: MoveProgressMap = {
    ...currentMap,
    [record.moveId]: record,
  };
  writeLocalMoveProgress(next, uid);

  if (uid) {
    try {
      const payload: Record<string, unknown> = {
        moveId: record.moveId,
        completedSets: record.completedSets,
        mastered: record.mastered,
        updatedAt: serverTimestamp(),
      };
      if (typeof record.bestScore === 'number') {
        payload.bestScore = record.bestScore;
      }
      if (record.lastAnalyzedAt) {
        payload.lastAnalyzedAt = record.lastAnalyzedAt;
      }
      if (record.lastAnalysis) {
        payload.lastAnalysis = record.lastAnalysis;
      }
      await setDoc(doc(db, 'users', uid, 'moves', record.moveId), payload, {
        merge: true,
      });
    } catch {
      // localStorage already updated cleanly
    }
  }
  return next;
}

export async function fetchSingleMoveRecord(
  uid: string,
  moveId: string
): Promise<MoveProgressRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'moves', moveId));
    if (!snap.exists()) return null;
    return snap.data() as MoveProgressRecord;
  } catch {
    return null;
  }
}
