import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { auth, testConnection } from './lib/firebase';
import {
  loadUserSessions,
  readDemoUser,
  readLocalIsPro,
  readLocalSessions,
  removeUserSession,
  saveUserSession,
  syncUserCornerProfile,
  updateUserProStatus,
  writeDemoUser,
  writeLocalIsPro,
} from './lib/cornerStore';
import {
  defaultMoveRecord,
  loadUserMoveProgress,
  MoveProgressMap,
  MoveProgressRecord,
  readLocalMoveProgress,
  saveUserMoveRecord,
} from './lib/moveStore';
import { BOXING_MOVES, BoxingMove } from './lib/boxingMoves';
import {
  AppRoute,
  CoachingSession,
  DashboardTab,
} from './lib/cornerTypes';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/corner/LandingView';
import { AuthGateView } from './components/corner/AuthGateView';
import { PaywallView } from './components/corner/PaywallView';
import {
  DashboardShell,
  ToastNotice,
} from './components/corner/DashboardShell';
import { BeginnerToBoxerView } from './components/corner/BeginnerToBoxerView';
import { MoveDetailView } from './components/corner/MoveDetailView';
import { BreakdownView } from './components/corner/BreakdownView';
import { HistoryView } from './components/corner/HistoryView';
import { DrillsTimerView } from './components/corner/DrillsTimerView';
import { BillingView } from './components/corner/BillingView';

interface ActiveAccount {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  isDemo: boolean;
}

function hasPaymentSuccessParam(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('payment') === 'success';
  } catch {
    return false;
  }
}

function clearPaymentParamFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('payment')) {
      url.searchParams.delete('payment');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  } catch {
    // ignore
  }
}

function syncRoutePath(route: AppRoute): void {
  try {
    const target =
      route === 'landing'
        ? '/'
        : route === 'auth'
        ? '/auth'
        : route === 'paywall'
        ? '/paywall'
        : '/dashboard';
    if (window.location.pathname !== target) {
      window.history.replaceState({}, '', `${target}${window.location.search}${window.location.hash}`);
    }
  } catch {
    // ignore
  }
}

function CornerApp() {
  const [authReady, setAuthReady] = useState(false);
  const [account, setAccount] = useState<ActiveAccount | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [route, setRoute] = useState<AppRoute>('landing');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sessions, setSessions] = useState<CoachingSession[]>(() =>
    readLocalSessions()
  );
  const [moveProgress, setMoveProgress] = useState<MoveProgressMap>(() =>
    readLocalMoveProgress()
  );
  const [selectedMoveId, setSelectedMoveId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] =
    useState<CoachingSession | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const pendingPaymentRef = useRef<boolean>(hasPaymentSuccessParam());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = String(Date.now());
      setToast({ id, message, tone });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, 3800);
    },
    []
  );

  // Cleanly unlock Pro when ?payment=success is present for a signed-in user
  const unlockProForUser = useCallback(
    async (acc: ActiveAccount, reason: 'payment' | 'demo') => {
      setIsPro(true);
      if (acc.isDemo) {
        writeLocalIsPro(true, acc.uid);
      } else {
        await updateUserProStatus(acc.uid, true);
      }
      if (reason === 'payment') {
        clearPaymentParamFromUrl();
        pendingPaymentRef.current = false;
        showToast('CornerAI Pro unlocked. Welcome to your corner.');
      } else {
        showToast('Demo mode unlocked — full dashboard active.', 'info');
      }
      setRoute('dashboard');
      syncRoutePath('dashboard');
    },
    [showToast]
  );

  // Hydrate Firebase Auth (existing setup preserved untouched) + demo fallback
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser: User | null) => {
      if (fbUser) {
        writeDemoUser(null);
        const acc: ActiveAccount = {
          uid: fbUser.uid,
          email: fbUser.email || 'boxer@cornerai.app',
          displayName:
            fbUser.displayName || fbUser.email?.split('@')[0] || 'Boxer',
          photoURL: fbUser.photoURL,
          isDemo: false,
        };
        setAccount(acc);

        const profile = await syncUserCornerProfile(fbUser);
        const [loadedSessions, loadedMoves] = await Promise.all([
          loadUserSessions(fbUser.uid),
          loadUserMoveProgress(fbUser.uid),
        ]);
        setSessions(loadedSessions);
        setMoveProgress(loadedMoves);

        if (pendingPaymentRef.current || hasPaymentSuccessParam()) {
          await unlockProForUser(acc, 'payment');
        } else {
          setIsPro(profile.isPro);
          const nextRoute: AppRoute = profile.isPro ? 'dashboard' : 'paywall';
          setRoute(nextRoute);
          syncRoutePath(nextRoute);
        }
        setAuthReady(true);
        return;
      }

      // Check graceful local demo session if no Firebase user is active
      const demo = readDemoUser();
      if (demo) {
        const acc: ActiveAccount = { ...demo, isDemo: true };
        setAccount(acc);
        setSessions(readLocalSessions(demo.uid));
        setMoveProgress(readLocalMoveProgress(demo.uid));
        if (pendingPaymentRef.current || hasPaymentSuccessParam()) {
          await unlockProForUser(acc, 'payment');
        } else {
          const proFlag = readLocalIsPro(demo.uid);
          setIsPro(proFlag);
          const nextRoute: AppRoute = proFlag ? 'dashboard' : 'paywall';
          setRoute(nextRoute);
          syncRoutePath(nextRoute);
        }
      } else {
        setAccount(null);
        setIsPro(false);
        setRoute('landing');
        syncRoutePath('landing');
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, [unlockProForUser]);

  const handleDemoSignIn = (rawEmail: string) => {
    const cleanEmail = rawEmail || 'demo@cornerai.app';
    const uid = 'local-demo-user';
    const demo = {
      uid,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0] || 'Demo Boxer',
    };
    writeDemoUser(demo);
    const acc: ActiveAccount = { ...demo, isDemo: true };
    setAccount(acc);
    setSessions(readLocalSessions(uid));
    setMoveProgress(readLocalMoveProgress(uid));

    if (pendingPaymentRef.current || hasPaymentSuccessParam()) {
      void unlockProForUser(acc, 'payment');
      return;
    }

    const proFlag = readLocalIsPro(uid);
    setIsPro(proFlag);
    const nextRoute: AppRoute = proFlag ? 'dashboard' : 'paywall';
    setRoute(nextRoute);
    syncRoutePath(nextRoute);
    showToast('Signed in with local demo session.', 'info');
  };

  const handleSignOut = async () => {
    if (account && !account.isDemo) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    writeDemoUser(null);
    setAccount(null);
    setIsPro(false);
    setSelectedSession(null);
    setSelectedMoveId(null);
    setActiveTab('overview');
    setRoute('landing');
    syncRoutePath('landing');
  };

  const handleVerifyAccess = async (): Promise<boolean> => {
    if (!account) return false;
    if (hasPaymentSuccessParam() || pendingPaymentRef.current) {
      await unlockProForUser(account, 'payment');
      return true;
    }
    if (!account.isDemo && auth.currentUser) {
      const profile = await syncUserCornerProfile(auth.currentUser);
      if (profile.isPro) {
        setIsPro(true);
        setRoute('dashboard');
        syncRoutePath('dashboard');
        showToast('Subscription verified — welcome back.');
        return true;
      }
    } else if (readLocalIsPro(account.uid)) {
      setIsPro(true);
      setRoute('dashboard');
      syncRoutePath('dashboard');
      return true;
    }
    return false;
  };

  const handleDemoUnlock = () => {
    if (!account) return;
    void unlockProForUser(account, 'demo');
  };

  const handleSaveSession = async (session: CoachingSession, openBreakdown = false) => {
    const uid = account && !account.isDemo ? account.uid : null;
    const next = await saveUserSession(uid, session, sessions);
    setSessions(next);
    if (openBreakdown) {
      setSelectedSession(session);
      setActiveTab('breakdown');
    }
    showToast(`Form Score saved — ${session.result.overallScore}/100`);
  };

  const handleUpdateMoveRecord = async (updated: MoveProgressRecord) => {
    const uid = account && !account.isDemo ? account.uid : null;
    const next = await saveUserMoveRecord(uid, updated, moveProgress);
    setMoveProgress(next);
    if (updated.mastered && !moveProgress[updated.moveId]?.mastered) {
      showToast('Move marked mastered.');
    }
  };

  const handleSelectMove = (move: BoxingMove) => {
    setSelectedMoveId(move.id);
    setActiveTab('moveDetail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSession = async (sessionId: string) => {
    const uid = account && !account.isDemo ? account.uid : null;
    const next = await removeUserSession(uid, sessionId, sessions);
    setSessions(next);
    if (selectedSession?.id === sessionId) setSelectedSession(null);
    showToast('Session removed.', 'info');
  };

  const masteredCount = useMemo(
    () => BOXING_MOVES.filter((m) => moveProgress[m.id]?.mastered).length,
    [moveProgress]
  );

  const selectedMoveIndex = useMemo(
    () => BOXING_MOVES.findIndex((m) => m.id === selectedMoveId),
    [selectedMoveId]
  );
  const selectedMove = selectedMoveIndex >= 0 ? BOXING_MOVES[selectedMoveIndex] : null;
  const prevMove = selectedMoveIndex > 0 ? BOXING_MOVES[selectedMoveIndex - 1] : null;
  const nextMove =
    selectedMoveIndex >= 0 && selectedMoveIndex < BOXING_MOVES.length - 1
      ? BOXING_MOVES[selectedMoveIndex + 1]
      : null;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0E0F11] flex items-center justify-center px-6">
        <div className="w-full max-w-xs space-y-3">
          <div className="h-3 w-28 rounded-full skeleton-shimmer mx-auto" />
          <div className="h-2 w-48 rounded-full skeleton-shimmer mx-auto" />
        </div>
      </div>
    );
  }

  // Gate 1: Public Landing Page
  if (route === 'landing' || (!account && route !== 'auth')) {
    return (
      <LandingView
        onStartCoaching={() => {
          setRoute('auth');
          syncRoutePath('auth');
        }}
        onSignIn={() => {
          setRoute('auth');
          syncRoutePath('auth');
        }}
      />
    );
  }

  // Gate 2: Firebase Auth Gate
  if (route === 'auth' || !account) {
    return (
      <AuthGateView
        onBack={() => {
          setRoute('landing');
          syncRoutePath('landing');
        }}
        onDemoSignIn={handleDemoSignIn}
      />
    );
  }

  // Gate 3: Hard Paywall Gate (shown whenever isPro is false)
  if (!isPro || route === 'paywall') {
    return (
      <>
        <PaywallView
          userEmail={account.email}
          onSignOut={() => void handleSignOut()}
          onVerifyAccess={handleVerifyAccess}
          onDemoUnlock={handleDemoUnlock}
          onNotify={showToast}
        />
        {toast && (
          <div className="fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm">
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-sm font-medium bg-[#17191D] ${
                toast.tone === 'error'
                  ? 'border-[#E63946]/50 text-[#FCA5A5]'
                  : toast.tone === 'info'
                  ? 'border-[#F59E0B]/45 text-white'
                  : 'border-[#22C55E]/40 text-white'
              }`}
            >
              {toast.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 text-[#E63946] shrink-0" />
              ) : toast.tone === 'info' ? (
                <Info className="w-4 h-4 text-[#F59E0B] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </>
    );
  }

  // Gate 4: Unlocked Boxing-Only Member Dashboard ("Beginner to Boxer")
  return (
    <DashboardShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === 'overview') setSelectedMoveId(null);
      }}
      userEmail={account.email}
      userName={account.displayName}
      onSignOut={() => void handleSignOut()}
      toast={toast}
    >
      {(activeTab === 'overview' || activeTab === 'analyze') && (
        <BeginnerToBoxerView
          moveProgress={moveProgress}
          onSelectMove={handleSelectMove}
          onQuickAnalysisComplete={(session) => void handleSaveSession(session, false)}
          onOpenFullBreakdown={(session) => {
            setSelectedSession(session);
            setActiveTab('breakdown');
          }}
        />
      )}

      {activeTab === 'moveDetail' && selectedMove && (
        <MoveDetailView
          move={selectedMove}
          prevMove={prevMove}
          nextMove={nextMove}
          record={moveProgress[selectedMove.id] || defaultMoveRecord(selectedMove.id)}
          onBack={() => {
            setSelectedMoveId(null);
            setActiveTab('overview');
          }}
          onSelectMove={handleSelectMove}
          onUpdateRecord={(rec) => void handleUpdateMoveRecord(rec)}
          onAnalysisSavedAsSession={(session) => void handleSaveSession(session, false)}
        />
      )}

      {activeTab === 'moveDetail' && !selectedMove && (
        <BeginnerToBoxerView
          moveProgress={moveProgress}
          onSelectMove={handleSelectMove}
          onQuickAnalysisComplete={(session) => void handleSaveSession(session, false)}
          onOpenFullBreakdown={(session) => {
            setSelectedSession(session);
            setActiveTab('breakdown');
          }}
        />
      )}

      {activeTab === 'breakdown' && selectedSession && (
        <BreakdownView
          session={selectedSession}
          onBack={() => setActiveTab('history')}
          onOpenDrills={() => setActiveTab('drills')}
        />
      )}

      {activeTab === 'breakdown' && !selectedSession && (
        <HistoryView
          sessions={sessions}
          onOpenSession={(session) => {
            setSelectedSession(session);
            setActiveTab('breakdown');
          }}
          onDeleteSession={(id) => void handleDeleteSession(id)}
        />
      )}

      {activeTab === 'history' && (
        <HistoryView
          sessions={sessions}
          onOpenSession={(session) => {
            setSelectedSession(session);
            setActiveTab('breakdown');
          }}
          onDeleteSession={(id) => void handleDeleteSession(id)}
        />
      )}

      {activeTab === 'drills' && <DrillsTimerView />}

      {activeTab === 'billing' && (
        <BillingView
          userName={account.displayName}
          userEmail={account.email}
          photoURL={account.photoURL}
          masteredCount={masteredCount}
          onSignOut={() => void handleSignOut()}
        />
      )}
    </DashboardShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CornerApp />
    </ErrorBoundary>
  );
}
