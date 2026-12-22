import React from 'react';
import {
  Dumbbell,
  History,
  Timer,
  CreditCard,
  Target,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { DashboardTab } from '../../lib/cornerTypes';

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'success' | 'error' | 'info';
}

interface DashboardShellProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  userEmail: string;
  userName: string;
  onSignOut: () => void;
  toast: ToastNotice | null;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Beginner to Boxer', shortLabel: 'Moves', icon: Dumbbell },
  { id: 'history', label: 'History', shortLabel: 'History', icon: History },
  { id: 'drills', label: 'Round Timer', shortLabel: 'Timer', icon: Timer },
  { id: 'billing', label: 'Account', shortLabel: 'Account', icon: CreditCard },
];

export function DashboardShell({
  activeTab,
  onSelectTab,
  userEmail,
  userName,
  onSignOut,
  toast,
  children,
}: DashboardShellProps) {
  const highlightedTab =
    activeTab === 'moveDetail'
      ? 'overview'
      : activeTab === 'breakdown'
      ? 'history'
      : activeTab === 'analyze'
      ? 'overview'
      : activeTab;

  return (
    <div className="min-h-screen bg-[#0E0F11] text-[#F4F5F7] flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar (w-60) */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 border-r border-[#262A31] bg-[#121417] sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center gap-2.5 border-b border-[#262A31]">
          <span className="w-7 h-7 rounded-lg bg-[#E63946] flex items-center justify-center">
            <Target className="w-4 h-4 text-white stroke-[2.5]" />
          </span>
          <span className="text-[17px] font-extrabold tracking-tight">
            Corner<span className="text-[#E63946]">AI</span>
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = highlightedTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#E63946] text-white'
                    : 'text-[#9CA3AF] hover:bg-[#1E2126] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#262A31] space-y-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {userName}
            </div>
            <div className="text-[11px] text-[#6B7280] truncate">
              {userEmail}
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] text-xs font-semibold text-[#9CA3AF] hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar (h-14) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#121417]/95 backdrop-blur-md border-b border-[#262A31] flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-2"
        >
          <span className="w-6 h-6 rounded-md bg-[#E63946] flex items-center justify-center">
            <Target className="w-3.5 h-3.5 text-white stroke-[2.5]" />
          </span>
          <span className="text-[15px] font-extrabold tracking-tight text-white">
            Corner<span className="text-[#E63946]">AI</span>
          </span>
        </button>

        <span className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
          Boxing
        </span>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (44px+ tap targets) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#121417]/95 backdrop-blur-md border-t border-[#262A31] px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = highlightedTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[56px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
                  active ? 'text-[#E63946]' : 'text-[#6B7280]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* In-Page Toast */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm">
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
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
