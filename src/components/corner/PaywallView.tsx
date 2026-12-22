import React, { useState } from 'react';
import {
  Check,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Target,
  Sparkles,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  DODO_CHECKOUT_URL,
  ENABLE_DEMO_UNLOCK,
  formatCheckoutUrl,
} from '../../lib/config';

interface PaywallViewProps {
  userEmail: string;
  onSignOut: () => void;
  onVerifyAccess: () => Promise<boolean>;
  onDemoUnlock: () => void;
  onNotify?: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const PLAN_PERKS = [
  'Unlimited clip breakdowns (10–30s MP4, MOV, WebM)',
  '5-frame timestamped critique with semantic notes',
  'Boxing & Muay Thai coaching modes',
  '90-day Form Score progression tracker',
  'Built-in Round Timer (bell + 10s clapper) & Drill Library',
];

export function PaywallView({
  userEmail,
  onSignOut,
  onVerifyAccess,
  onDemoUnlock,
  onNotify,
}: PaywallViewProps) {
  const [checking, setChecking] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [localToast, setLocalToast] = useState<string | null>(null);

  const handleCheckout = () => {
    if (!DODO_CHECKOUT_URL) {
      const msg = 'Checkout link is being activated — check back in a moment.';
      if (onNotify) {
        onNotify(msg, 'info');
      } else {
        setLocalToast(msg);
        window.setTimeout(() => setLocalToast(null), 4000);
      }
      return;
    }
    const destination = formatCheckoutUrl(userEmail);
    window.location.assign(destination);
  };

  const handleVerify = async () => {
    setChecking(true);
    setVerifyMsg(null);
    try {
      const unlocked = await onVerifyAccess();
      if (!unlocked) {
        setVerifyMsg(
          'No active subscription detected yet. Complete checkout above or return using your ?payment=success confirmation link.'
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0F11] text-[#F4F5F7] flex flex-col">
      {/* Top Bar */}
      <header className="max-w-5xl w-full mx-auto px-5 h-16 flex items-center justify-between border-b border-[#262A31]/70">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-[#E63946] flex items-center justify-center">
            <Target className="w-3.5 h-3.5 text-white stroke-[2.5]" />
          </span>
          <span className="text-[15px] font-extrabold tracking-tight">
            Corner<span className="text-[#E63946]">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:inline text-[#9CA3AF] truncate max-w-[220px]">
            {userEmail}
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 text-[#9CA3AF] hover:text-white font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </header>

      {/* Main Distraction-Free Paywall */}
      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#E63946] mb-2">
              Member Access Required
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Unlock your AI corner coach
            </h1>
            <p className="text-sm sm:text-base text-[#9CA3AF] mt-2">
              Start breaking down your rounds in under 10 seconds. Cancel any
              month with one click.
            </p>
          </div>

          {/* Highlighted Single Plan Card */}
          <div className="bg-[#17191D] border-2 border-[#E63946] rounded-2xl p-6 sm:p-8 shadow-2xl shadow-[#E63946]/10">
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#262A31]">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  CornerAI Pro
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  Full Boxing &amp; Muay Thai membership
                </p>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-3xl font-extrabold text-white leading-none">
                  $15
                </div>
                <div className="text-xs text-[#9CA3AF] mt-1">/ month</div>
              </div>
            </div>

            <ul className="py-6 space-y-3.5">
              {PLAN_PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-[#4ADE80]/15 text-[#4ADE80] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span className="text-[#E5E7EB] leading-snug">{perk}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-13 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              Subscribe — $15 / month
              <ExternalLink className="w-4 h-4" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80]" />
              Secure checkout via Dodo Payments · Instant unlock
            </div>

            <div className="mt-6 pt-5 border-t border-[#262A31] text-center space-y-3">
              <button
                type="button"
                onClick={handleVerify}
                disabled={checking}
                className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#E5E7EB] hover:text-white underline underline-offset-4 transition-colors disabled:opacity-60"
              >
                {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                I already paid — Verify access
              </button>

              {verifyMsg && (
                <p className="text-xs text-[#FBBF24] bg-[#FBBF24]/10 border border-[#FBBF24]/25 rounded-xl px-3.5 py-2.5 text-left leading-relaxed">
                  {verifyMsg}
                </p>
              )}
            </div>
          </div>

          {ENABLE_DEMO_UNLOCK && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={onDemoUnlock}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] text-xs font-semibold text-[#9CA3AF] hover:text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E63946]" />
                Preview Dashboard (Demo Mode)
              </button>
            </div>
          )}
        </div>
      </main>

      {localToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[#FBBF24]/40 bg-[#17191D] shadow-2xl text-sm font-medium text-white">
            <AlertCircle className="w-4 h-4 text-[#FBBF24] shrink-0" />
            <span>{localToast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
