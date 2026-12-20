/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  acceptInvite,
  ensureUserProfile,
  fetchInvite,
  loadAllMilestones,
  loadRoomMemories,
  loadUserRooms,
} from './lib/dbService';
import { InviteDoc, MemoryDoc, MilestoneDoc, RoomDoc } from './lib/types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { InviteView } from './components/InviteView';
import { Dashboard } from './components/Dashboard';
import { LiveRoom } from './components/LiveRoom';

const PENDING_INVITE_KEY = 'reunion_pending_invite';

function readInitialInviteCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const url = new URL(window.location.href);
    const fromQuery = url.searchParams.get('invite');
    if (fromQuery?.trim()) {
      window.sessionStorage.setItem(PENDING_INVITE_KEY, fromQuery.trim());
      return fromQuery.trim();
    }
    const hashMatch = url.hash.match(/invite=([a-zA-Z0-9_-]+)/);
    if (hashMatch?.[1]) {
      window.sessionStorage.setItem(PENDING_INVITE_KEY, hashMatch[1]);
      return hashMatch[1];
    }
    const pathMatch = url.pathname.match(/\/invite\/([a-zA-Z0-9_-]+)/);
    if (pathMatch?.[1]) {
      window.sessionStorage.setItem(PENDING_INVITE_KEY, pathMatch[1]);
      return pathMatch[1];
    }
    const stored = window.sessionStorage.getItem(PENDING_INVITE_KEY);
    return stored ? stored.trim() : null;
  } catch {
    return null;
  }
}

function clearInviteQueryParam() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_INVITE_KEY);
    const url = new URL(window.location.href);
    let changed = false;
    if (url.searchParams.has('invite')) {
      url.searchParams.delete('invite');
      changed = true;
    }
    if (url.hash.includes('invite=')) {
      url.hash = '';
      changed = true;
    }
    if (url.pathname.startsWith('/invite/')) {
      url.pathname = '/';
      changed = true;
    }
    if (changed) {
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  } catch {
    // ignore storage/history restrictions
  }
}

function ReunionApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [view, setView] = useState<'landing' | 'sanctuary' | 'room'>('landing');
  const [rooms, setRooms] = useState<RoomDoc[]>([]);
  const [milestones, setMilestones] = useState<MilestoneDoc[]>([]);
  const [memories, setMemories] = useState<MemoryDoc[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [activeRoom, setActiveRoom] = useState<RoomDoc | null>(null);

  // Invite URL / code handling (?invite=CODE, #invite=CODE, /invite/CODE, sessionStorage)
  const [pendingInviteCode, setPendingInviteCode] = useState<string | null>(() =>
    readInitialInviteCode()
  );
  const [inviteDoc, setInviteDoc] = useState<InviteDoc | null>(null);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteAccepting, setInviteAccepting] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const handleOpenInviteCode = useCallback((code: string) => {
    const clean = code.trim();
    if (!clean) return;
    try {
      window.sessionStorage.setItem(PENDING_INVITE_KEY, clean);
    } catch {
      // ignore
    }
    setInviteError('');
    setPendingInviteCode(clean);
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        try {
          await ensureUserProfile(currentUser);
        } catch {
          // surfaced cleanly if triggered again
        }
      } else {
        setRooms([]);
        setMilestones([]);
        setMemories([]);
        setActiveRoom(null);
      }
    });
    return unsub;
  }, []);

  const refreshData = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const userRooms = await loadUserRooms(uid);
      setRooms(userRooms);
      const [allMilestones, memBatches] = await Promise.all([
        loadAllMilestones(uid, userRooms),
        Promise.all(
          userRooms.slice(0, 10).map((r) => loadRoomMemories(r.id).catch(() => []))
        ),
      ]);
      setMilestones(allMilestones);
      setMemories(memBatches.flat());
      setActiveRoom((prev) =>
        prev ? userRooms.find((r) => r.id === prev.id) || prev : null
      );
    } catch (err) {
      console.error('Data refresh error:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      refreshData(user.uid);
    }
  }, [authReady, user, refreshData]);

  // Fetch invite details when a user is signed in and an invite code is in URL
  useEffect(() => {
    if (!pendingInviteCode || !authReady) return;
    if (!user) {
      // Prompt user with a warm invite preview gate after signing in
      setInviteDoc({
        code: pendingInviteCode,
        roomId: '',
        roomTitle: 'a private Reunion room',
        relationship: 'partner',
        creatorId: '',
        creatorName: 'Someone who loves you',
        status: 'pending',
      });
      return;
    }

    let cancelled = false;
    setInviteLoading(true);
    setInviteError('');
    fetchInvite(pendingInviteCode)
      .then((inv) => {
        if (cancelled) return;
        if (!inv) {
          setInviteError('We could not find an active room for that invite link.');
          setInviteDoc(null);
        } else {
          setInviteDoc(inv);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setInviteError('Could not load this invitation right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setInviteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pendingInviteCode, authReady, user]);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(cred.user);
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(
          'Sign-in popup could not complete. Please allow popups for this site and try again.'
        );
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLandingAuthAction = async () => {
    if (user) {
      setView('sanctuary');
      return;
    }
    const signedIn = await signInWithGoogle();
    if (signedIn && !pendingInviteCode) {
      setView('sanctuary');
    }
  };

  const handleAcceptInvite = async () => {
    setInviteError('');
    let currentUser = user;
    if (!currentUser) {
      currentUser = await signInWithGoogle();
      if (!currentUser) return;
    }
    setInviteAccepting(true);
    try {
      let resolvedInvite = inviteDoc;
      if (!resolvedInvite || !resolvedInvite.roomId) {
        resolvedInvite = await fetchInvite(pendingInviteCode || '');
      }
      if (!resolvedInvite) {
        setInviteError('This invite link could not be found.');
        return;
      }
      if (resolvedInvite.status === 'revoked') {
        setInviteError('This invite link was revoked by the host.');
        return;
      }
      const roomId = await acceptInvite(currentUser, resolvedInvite);
      clearInviteQueryParam();
      setPendingInviteCode(null);
      setInviteDoc(null);
      const updatedRooms = await loadUserRooms(currentUser.uid);
      setRooms(updatedRooms);
      const target = updatedRooms.find((r) => r.id === roomId);
      if (target) {
        setActiveRoom(target);
        setView('room');
      } else {
        setView('sanctuary');
      }
    } catch (err) {
      setInviteError(
        err instanceof Error && err.message.includes('already')
          ? 'This invite link has already been used.'
          : 'Could not join this room yet. Double-check the link with the person who invited you.'
      );
    } finally {
      setInviteAccepting(false);
    }
  };

  const handleDeclineInvite = () => {
    clearInviteQueryParam();
    setPendingInviteCode(null);
    setInviteDoc(null);
    setInviteError('');
    setView(user ? 'sanctuary' : 'landing');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setView('landing');
    setActiveRoom(null);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center">
        <div className="font-display text-2xl text-[#2A1E1C] animate-pulse">
          Reunion
        </div>
      </div>
    );
  }

  // Personalized invite acceptance screen
  if (pendingInviteCode && (inviteDoc || inviteLoading || inviteError)) {
    if (inviteLoading && !inviteDoc) {
      return (
        <div className="min-h-screen bg-[#FAF6F1] flex items-center justify-center text-sm text-[#6C5A55]">
          Opening your private invitation...
        </div>
      );
    }
    if (inviteDoc) {
      return (
        <InviteView
          invite={inviteDoc}
          isAuthenticated={Boolean(user)}
          userEmail={user?.email}
          accepting={inviteAccepting || authLoading}
          error={inviteError || authError}
          onSignInAndJoin={handleAcceptInvite}
          onDecline={handleDeclineInvite}
        />
      );
    }
    if (inviteError) {
      return (
        <div className="min-h-screen bg-[#FAF6F1] text-[#2A1E1C] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl text-[#2A1E1C] mb-2">
              Invitation not found
            </h1>
            <p className="text-sm text-[#4A3B37] leading-relaxed mb-6">
              {inviteError}
            </p>
            <button
              type="button"
              onClick={handleDeclineInvite}
              className="px-6 py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors"
            >
              Back to Reunion
            </button>
          </div>
        </div>
      );
    }
  }

  // Active Live Room (WebRTC Video + Real-Time Collaborative Jigsaw)
  if (view === 'room' && user && activeRoom) {
    return (
      <LiveRoom
        room={activeRoom}
        user={user}
        milestones={milestones}
        onBack={() => {
          setView('sanctuary');
          refreshData(user.uid);
        }}
        onRoomUpdated={() => refreshData(user.uid)}
      />
    );
  }

  // Authenticated Sanctuary Dashboard
  if (view === 'sanctuary' && user) {
    return (
      <Dashboard
        user={user}
        rooms={rooms}
        milestones={milestones}
        memories={memories}
        loading={dataLoading}
        onRefresh={() => refreshData(user.uid)}
        onOpenRoom={(room) => {
          setActiveRoom(room);
          setView('room');
        }}
        onJoinWithCode={handleOpenInviteCode}
        onSignOut={handleSignOut}
      />
    );
  }

  // Public Editorial Long-Scroll Landing Page
  return (
    <LandingPage
      onAuthAction={handleLandingAuthAction}
      onJoinWithCode={handleOpenInviteCode}
      authLoading={authLoading}
      isAuthenticated={Boolean(user)}
      authError={authError}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ReunionApp />
    </ErrorBoundary>
  );
}
