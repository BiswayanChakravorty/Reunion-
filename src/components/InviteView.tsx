import React from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { InviteDoc } from '../lib/types';
import { RELATIONSHIP_LABELS, IMAGES } from '../lib/constants';
import { SafeImage } from './SafeImage';

interface InviteViewProps {
  invite: InviteDoc;
  isAuthenticated: boolean;
  userEmail?: string | null;
  accepting: boolean;
  error?: string;
  onSignInAndJoin: () => void;
  onDecline: () => void;
}

export function InviteView({
  invite,
  isAuthenticated,
  accepting,
  error,
  onSignInAndJoin,
  onDecline,
}: InviteViewProps) {
  const isUnavailable = invite.status !== 'pending';

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2A1E1C] flex flex-col">
      <header className="px-6 py-5 border-b border-[#E0D0C8]">
        <div className="max-w-[1100px] mx-auto flex items-center justify-between">
          <span className="font-display text-2xl font-semibold">Reunion</span>
          <button
            type="button"
            onClick={onDecline}
            className="text-xs text-[#6C5A55] hover:text-[#2A1E1C] transition-colors"
          >
            Back to home
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl overflow-hidden grid md:grid-cols-12">
          <div className="md:col-span-5 min-h-[220px]">
            <SafeImage
              src={IMAGES.distanceWindow}
              alt="Private invitation card atmosphere"
              className="w-full h-full object-cover"
              fallbackTitle="Private Room Invite"
            />
          </div>
          <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            <p className="text-xs text-[#965B67] mb-2">
              {RELATIONSHIP_LABELS[invite.relationship]} · Private invitation
            </p>
            <h1 className="font-display text-3xl text-[#2A1E1C] leading-tight mb-3">
              {invite.creatorName} invited you to “{invite.roomTitle}”
            </h1>

            {isUnavailable ? (
              <p className="text-sm text-[#4A3B37] leading-relaxed mb-6">
                {invite.status === 'accepted'
                  ? 'This invite link has already been accepted. If you are already a member of this room, sign in to enter.'
                  : 'This invite link is no longer active.'}
              </p>
            ) : (
              <p className="text-sm text-[#4A3B37] leading-relaxed mb-6">
                Join this private space to start live video calls, solve photo
                puzzles together, and save shared milestones.
              </p>
            )}

            {error && (
              <p className="text-xs text-[#965B67] mb-4 leading-relaxed">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onSignInAndJoin}
                disabled={accepting || invite.status === 'revoked'}
                className="px-6 py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
              >
                <span>
                  {accepting
                    ? 'Joining room...'
                    : isAuthenticated
                    ? 'Accept & Enter Room'
                    : 'Sign In with Google & Join'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onDecline}
                className="px-4 py-3 text-sm text-[#6C5A55] hover:text-[#2A1E1C] transition-colors"
              >
                Not now
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E0D0C8] flex items-center gap-2 text-xs text-[#6C5A55]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Only you and {invite.creatorName} can access this room.</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
