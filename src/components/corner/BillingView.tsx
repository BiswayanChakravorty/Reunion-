import React from 'react';
import { ExternalLink, LogOut, ShieldCheck } from 'lucide-react';
import { DODO_PORTAL_URL } from '../../lib/config';

interface BillingViewProps {
  userName: string;
  userEmail: string;
  photoURL?: string | null;
  masteredCount: number;
  onSignOut: () => void;
}

export function BillingView({
  userName,
  userEmail,
  photoURL,
  masteredCount,
  onSignOut,
}: BillingViewProps) {
  const initial = (userName || userEmail || 'B').charAt(0).toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E63946] mb-1">
          Membership
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Account &amp; Billing
        </h1>
      </div>

      {/* Profile Card */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 flex items-center gap-4">
        {photoURL ? (
          <img
            src={photoURL}
            alt={userName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-[#262A31]"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-[#E63946]/15 border border-[#E63946]/40 text-[#E63946] font-extrabold text-xl flex items-center justify-center shrink-0">
            {initial}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold text-white truncate">
            {userName}
          </div>
          <div className="text-sm text-[#9CA3AF] truncate">{userEmail}</div>
        </div>
        <div className="text-right tabular-nums shrink-0">
          <div className="text-xl font-extrabold text-[#22C55E]">
            {masteredCount}/30
          </div>
          <div className="text-[11px] text-[#6B7280]">Moves Mastered</div>
        </div>
      </div>

      {/* Subscription Card */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Current Plan
            </div>
            <div className="text-xl font-extrabold text-white mt-0.5">
              CornerAI Pro — Boxing
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E] text-xs font-bold tabular-nums">
            <ShieldCheck className="w-3.5 h-3.5" />
            Active — $15/mo
          </div>
        </div>

        <p className="text-sm text-[#9CA3AF] leading-relaxed">
          Update payment method, view invoices, or cancel anytime inside the
          Dodo Payments customer portal.
        </p>

        <a
          href={DODO_PORTAL_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E2126] hover:bg-[#262A31] border border-[#262A31] text-sm font-semibold text-white transition-colors"
        >
          Manage Subscription
          <ExternalLink className="w-4 h-4 text-[#9CA3AF]" />
        </a>
      </div>

      {/* Sign Out */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17191D] hover:bg-[#E63946]/15 border border-[#262A31] hover:border-[#E63946]/40 text-sm font-semibold text-[#9CA3AF] hover:text-[#FCA5A5] transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
