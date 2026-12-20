import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  RotateCcw,
  Eye,
  EyeOff,
  CalendarPlus,
  Share2,
} from 'lucide-react';
import { extractInviteCode, IMAGES } from '../lib/constants';
import { SafeImage } from './SafeImage';
import { PuzzleBoard } from './PuzzleBoard';
import { StoryCardModal } from './StoryCardModal';
import {
  createShuffledOrder,
  countSolvedPieces,
  isPuzzleSolved,
} from '../lib/puzzle';
import { playSnapSound } from '../lib/media';
import { computeCountdown, downloadMilestoneIcs } from '../lib/ics';
import { MilestoneDoc } from '../lib/types';

interface LandingPageProps {
  onAuthAction: () => void;
  onJoinWithCode: (code: string) => void;
  authLoading: boolean;
  isAuthenticated: boolean;
  authError?: string;
}

const SAMPLE_MILESTONES: MilestoneDoc[] = [
  {
    id: 'demo-anniv',
    title: 'First Wedding Anniversary',
    date: '2026-06-14',
    category: 'anniversary',
    recurringAnnual: true,
    note: 'Solve our coastal honeymoon photo together on video.',
    personLabel: 'Ananya & Kabir',
    createdBy: 'demo',
  },
  {
    id: 'demo-sister',
    title: "Meera's Birthday",
    date: '2026-03-28',
    category: 'birthday',
    recurringAnnual: true,
    note: 'Call before dinner with our childhood Goa trip photo.',
    personLabel: 'Brother & Sister',
    createdBy: 'demo',
  },
  {
    id: 'demo-move',
    title: 'First Year in Different Cities',
    date: '2026-09-04',
    category: 'milestone',
    recurringAnnual: true,
    note: 'Look back at every story card we finished this year.',
    personLabel: 'London & Mumbai',
    createdBy: 'demo',
  },
];

const FAQS = [
  {
    q: 'Is Reunion only for romantic couples?',
    a: 'Not at all. Many rooms are shared between newly married couples and long-distance partners, while others belong to brothers, sisters, parents, and close cousins living in different cities.',
  },
  {
    q: 'Are our photos and video calls private?',
    a: 'Yes. Every room is locked strictly to the two people invited via your private link. Your live video connects directly between your two browsers, and photos stay inside your room.',
  },
  {
    q: 'Does the other person need to install an app?',
    a: 'No download required. Send them your Reunion invite link over WhatsApp, iMessage, or Instagram, they sign in with Google in seconds, and you are in the same room.',
  },
  {
    q: 'How does sharing to Instagram and Facebook Stories work?',
    a: 'The moment the final puzzle piece snaps into place, Reunion composes a crisp 1080×1920 vertical PNG containing your photo, your names, completion time, and your Reunion link. Download it or share directly.',
  },
  {
    q: 'How do birthday and anniversary reminders alert me?',
    a: 'Your Reunion sanctuary keeps live countdowns for every saved date. With one click you can also export a standard .ics calendar file so Google, Apple, or Outlook sends alerts the day before and the morning of.',
  },
];

export function LandingPage({
  onAuthAction,
  onJoinWithCode,
  authLoading,
  isAuthenticated,
  authError,
}: LandingPageProps) {
  const [previewTab, setPreviewTab] = useState<'puzzle' | 'story' | 'dates'>(
    'puzzle'
  );
  const [demoOrder, setDemoOrder] = useState<number[]>(() =>
    createShuffledOrder(3)
  );
  const [demoMoves, setDemoMoves] = useState(0);
  const [showDemoRef, setShowDemoRef] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [icsNotice, setIcsNotice] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  const handleHeroCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractInviteCode(inviteCodeInput);
    if (!extracted || extracted.length < 6) {
      setCodeError('Please enter a valid room code or invite link.');
      return;
    }
    setCodeError('');
    onJoinWithCode(extracted);
  };

  const demoSolved = useMemo(() => isPuzzleSolved(demoOrder), [demoOrder]);
  const demoPlaced = useMemo(() => countSolvedPieces(demoOrder), [demoOrder]);

  const handleDemoSwap = (a: number, b: number) => {
    setDemoOrder((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      const solvedNow = isPuzzleSolved(next);
      const lockedNew = next[a] === a || next[b] === b;
      if (solvedNow) {
        playSnapSound(true);
      } else if (lockedNew) {
        playSnapSound(false);
      }
      return next;
    });
    setDemoMoves((m) => m + 1);
  };

  const resetDemoPuzzle = () => {
    setDemoOrder(createShuffledOrder(3));
    setDemoMoves(0);
  };

  const handleDemoIcs = () => {
    downloadMilestoneIcs(SAMPLE_MILESTONES, 'reunion-sample-reminders.ics');
    setIcsNotice('Sample .ics calendar file downloaded — open it to add alerts.');
    window.setTimeout(() => setIcsNotice(''), 4000);
  };

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2A1E1C]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF6F1]/92 backdrop-blur-md border-b border-[#E0D0C8]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#2A1E1C] whitespace-nowrap shrink-0"
          >
            Reunion
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#4A3B37]">
            <a
              href="#how-it-works"
              className="hover:text-[#2A1E1C] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#live-rooms"
              className="hover:text-[#2A1E1C] transition-colors whitespace-nowrap shrink-0"
            >
              Live Rooms
            </a>
            <a
              href="#preview"
              className="hover:text-[#2A1E1C] transition-colors whitespace-nowrap shrink-0"
            >
              Try Preview
            </a>
            <a
              href="#reminders"
              className="hover:text-[#2A1E1C] transition-colors whitespace-nowrap shrink-0"
            >
              Reminders
            </a>
          </nav>

          <button
            type="button"
            onClick={onAuthAction}
            disabled={authLoading}
            className="px-5 py-2 text-xs sm:text-sm font-medium bg-[#2A1E1C] text-[#FAF6F1] rounded-lg hover:bg-[#3B2B28] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {authLoading
              ? 'Connecting...'
              : isAuthenticated
              ? 'Open Sanctuary'
              : 'Sign In'}
          </button>
        </div>
      </header>

      <main id="top">
        {/* 1. Hero Section — Split Editorial Anchor */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-14 sm:pt-16 sm:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm text-[#965B67] mb-4 tracking-wide">
                For long-distance couples, spouses & siblings
              </p>
              <h1
                className="font-display font-medium text-[#2A1E1C] leading-[1.08] tracking-tight mb-6"
                style={{ fontSize: 'clamp(2.5rem, 4.4vw, 3.85rem)' }}
              >
                Same room, even across time zones.
              </h1>
              <p className="text-base sm:text-lg text-[#4A3B37] leading-relaxed max-w-xl mb-8">
                Turn quiet video calls into something you build together. Invite
                someone you love, meet face-to-face, solve a puzzle made from
                your own photo, and keep every birthday and anniversary close.
              </p>

              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onAuthAction}
                  disabled={authLoading}
                  className="px-7 py-3.5 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors flex items-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <span>
                    {isAuthenticated ? 'Go to Your Rooms' : 'Create Your Room'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#preview"
                  className="text-sm font-medium text-[#4A3B37] hover:text-[#2A1E1C] underline underline-offset-4 decoration-[#B97E8A] transition-colors whitespace-nowrap"
                >
                  Try a sample puzzle
                </a>
              </div>

              {authError && (
                <p className="mt-4 text-xs text-[#965B67] leading-relaxed">
                  {authError}
                </p>
              )}

              {showCodeBox ? (
                <form
                  onSubmit={handleHeroCodeSubmit}
                  className="mt-5 flex flex-wrap items-center gap-2 max-w-md"
                >
                  <input
                    type="text"
                    value={inviteCodeInput}
                    onChange={(e) => {
                      setInviteCodeInput(e.target.value);
                      setCodeError('');
                    }}
                    placeholder="Paste invite code or link"
                    className="flex-1 min-w-[180px] rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2 text-xs font-mono text-[#2A1E1C] focus:border-[#965B67] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors whitespace-nowrap"
                  >
                    Join Room
                  </button>
                  {codeError && (
                    <p className="w-full text-xs text-[#965B67]">{codeError}</p>
                  )}
                </form>
              ) : (
                <p className="mt-6 text-xs text-[#6C5A55]">
                  Private invite-only rooms · Works in your browser ·{' '}
                  <button
                    type="button"
                    onClick={() => setShowCodeBox(true)}
                    className="text-[#4A3B37] underline underline-offset-2 hover:text-[#2A1E1C]"
                  >
                    Have an invite code?
                  </button>
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full h-full min-h-[300px] aspect-[4/3] lg:aspect-auto rounded-2xl overflow-hidden border border-[#E0D0C8]">
                <SafeImage
                  src={IMAGES.heroCall}
                  alt="A smiling woman on a golden-hour video call at home holding tea beside her laptop"
                  className="w-full h-full object-cover"
                  fallbackTitle="Evening Video Call"
                />
              </div>
            </div>
          </div>

          {/* Unboxed hairline outcome row below hero split */}
          <div className="mt-14 pt-7 border-t border-[#E0D0C8] grid sm:grid-cols-3 gap-6 text-sm text-[#4A3B37]">
            <div>
              <span className="font-display text-lg text-[#2A1E1C] block mb-1">
                Private by design
              </span>
              <p className="leading-relaxed">
                One personal invite link pairs exactly two people inside a calm,
                ad-free room.
              </p>
            </div>
            <div>
              <span className="font-display text-lg text-[#2A1E1C] block mb-1">
                Play while you talk
              </span>
              <p className="leading-relaxed">
                Live browser video sits quietly beside an interlocking jigsaw of
                any photo you upload.
              </p>
            </div>
            <div>
              <span className="font-display text-lg text-[#2A1E1C] block mb-1">
                Memories worth keeping
              </span>
              <p className="leading-relaxed">
                Export finished puzzles as 9:16 story posters and save yearly
                countdown reminders.
              </p>
            </div>
          </div>
        </section>

        {/* 2. The Distance Mirror — Empathy Section */}
        <section className="bg-[#F2E9E4] border-y border-[#E0D0C8] py-20 sm:py-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E0D0C8]">
                <SafeImage
                  src={IMAGES.distanceWindow}
                  alt="Sheer ivory linen curtains, handwritten envelopes tied with dusty rose twine, and a teacup on a sunlit windowsill"
                  className="w-full h-full object-cover"
                  fallbackTitle="Letters Across Distance"
                />
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 max-w-lg">
              <p className="text-xs text-[#965B67] mb-3 tracking-wide">
                Why we built Reunion
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium leading-[1.15] text-[#2A1E1C] mb-6">
                Loving someone far away runs out of small talk faster than you
                expect.
              </h2>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-4">
                “How was your day?” turns into silence when both of you are
                tired in different time zones. You still want to be together —
                you just need something warm to do with your hands.
              </p>
              <p className="text-base text-[#4A3B37] leading-relaxed">
                Reunion gives newlyweds, partners, and brothers and sisters a
                shared table online: a familiar voice, a photo from a trip you
                miss, and a quiet ten-minute ritual that brings the room back
                together.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Editorial Chapters 01–04 */}
        <section
          id="how-it-works"
          className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-28 space-y-24 sm:space-y-32"
        >
          {/* Chapter 01 — Invite Link */}
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs text-[#965B67] mb-3 font-mono tabular-nums">
                01. Private Invite Link
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-[1.15] mb-4">
                Send one link to the person you miss.
              </h2>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-4">
                Sign in with Google, name your room, and choose whether it is
                for your spouse, partner, brother, sister, or family.
              </p>
              <p className="text-base text-[#4A3B37] leading-relaxed">
                Share the generated link on WhatsApp, iMessage, or email. The
                moment they accept, you are paired inside your own private
                sanctuary — no feeds, no strangers, no clutter.
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-8 sm:p-10">
                <div className="grid sm:grid-cols-3 gap-6">
                  <div>
                    <p className="text-xs text-[#6C5A55] mb-2">Step one</p>
                    <p className="font-display text-xl text-[#2A1E1C] mb-1.5">
                      Create room
                    </p>
                    <p className="text-sm text-[#4A3B37] leading-relaxed">
                      Pick a name like “London & Mumbai” or “Sunday with Didi.”
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-[#E0D0C8] sm:pl-6">
                    <p className="text-xs text-[#6C5A55] mb-2">Step two</p>
                    <p className="font-display text-xl text-[#2A1E1C] mb-1.5">
                      Share link
                    </p>
                    <p className="text-sm text-[#4A3B37] leading-relaxed">
                      Copy your one-to-one invite URL and drop it in your chat.
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-[#E0D0C8] sm:pl-6">
                    <p className="text-xs text-[#6C5A55] mb-2">Step three</p>
                    <p className="font-display text-xl text-[#2A1E1C] mb-1.5">
                      Join instantly
                    </p>
                    <p className="text-sm text-[#4A3B37] leading-relaxed">
                      One click unlocks video calls, puzzles, and shared dates.
                    </p>
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-[#E0D0C8] flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs sm:text-sm text-[#4A3B37]">
                    reunion.app/?invite=M8K4R9TX2Q
                  </span>
                  <span className="text-xs text-[#965B67]">
                    Paired · 2 members maximum
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 02 — Live Video + Collaborative Puzzle */}
          <div
            id="live-rooms"
            className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            <div className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 gap-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E0D0C8]">
                <SafeImage
                  src={IMAGES.couplePuzzle}
                  alt="Hands gently placing an interlocking wooden puzzle piece of a coastal sunset on a warm linen table"
                  className="w-full h-full object-cover"
                  fallbackTitle="Collaborative Photo Puzzle"
                />
              </div>
              <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-[#E0D0C8]">
                <SafeImage
                  src={IMAGES.siblingsLaugh}
                  alt="A sister laughing over an evening laptop video call with her brother beneath a warm brass lamp"
                  className="w-full h-full object-cover"
                  fallbackTitle="Sibling Video Call"
                />
              </div>
            </div>
            <div className="lg:col-span-5 order-1 lg:order-2">
              <p className="text-xs text-[#965B67] mb-3 font-mono tabular-nums">
                02. Live Video & Co-Op Puzzle
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-[1.15] mb-4">
                Talk face-to-face while you piece a memory back together.
              </h2>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-4">
                Upload your wedding portrait, a blurry road-trip selfie, or an
                old childhood photograph. Reunion turns it into a real
                interlocking jigsaw on the spot.
              </p>
              <p className="text-base text-[#4A3B37] leading-relaxed">
                Every swap updates live on your partner’s or sibling’s screen as
                you laugh over real WebRTC video — giving distance a gentle
                sense of presence again.
              </p>
            </div>
          </div>

          {/* Chapter 03 — 9:16 Story Share */}
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs text-[#965B67] mb-3 font-mono tabular-nums">
                03. Shareable 9:16 Story Card
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-[1.15] mb-4">
                Finish the final piece, post the moment.
              </h2>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-4">
                When the last piece clicks home, Reunion composes a vertical
                1080×1920 keepsake poster tailored for Instagram and Facebook
                Stories.
              </p>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-6">
                It frames your completed photograph, both of your names, your
                completion time, a personal line, and your Reunion link so
                friends living apart can start their own room too.
              </p>
              <button
                type="button"
                onClick={() => setStoryModalOpen(true)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2A1E1C] underline underline-offset-4 decoration-[#B97E8A] hover:text-[#965B67] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Preview a 9:16 story poster</span>
              </button>
            </div>
            <div className="lg:col-span-7 flex justify-center lg:justify-end">
              <div className="w-full max-w-[360px] aspect-[3/4] rounded-2xl overflow-hidden border border-[#E0D0C8] bg-[#F2E9E4] p-4 shadow-sm">
                <div className="relative w-full h-full rounded-xl overflow-hidden">
                  <SafeImage
                    src={IMAGES.storyMemory}
                    alt="A newly married couple laughing while walking hand in hand along a coastal cobblestone lane at golden hour"
                    className="w-full h-full object-cover"
                    fallbackTitle="Completed Memory Poster"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A1E1C]/85 via-[#2A1E1C]/40 to-transparent p-5 text-[#FAF6F1]">
                    <p className="font-display text-lg">Ananya & Kabir</p>
                    <p className="text-xs text-[#EBD8DC] font-mono tabular-nums mt-0.5">
                      16 pieces · 4m 18s · reunion.app
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter 04 — Reminders & .ics */}
          <div
            id="reminders"
            className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E0D0C8]">
                <SafeImage
                  src={IMAGES.calendarKeepsake}
                  alt="An open linen-bound keepsake journal, pressed dusty rose flower, fountain pen, and vintage instant prints on warm ivory plaster"
                  className="w-full h-full object-cover"
                  fallbackTitle="Keepsake Calendar Reminders"
                />
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 max-w-lg">
              <p className="text-xs text-[#965B67] mb-3 font-mono tabular-nums">
                04. Birthdays & Anniversaries
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-[1.15] mb-4">
                Every important date, gently remembered.
              </h2>
              <p className="text-base text-[#4A3B37] leading-relaxed mb-4">
                Save wedding anniversaries, sibling birthdays, the day you first
                met, or annual family traditions. Your sanctuary keeps calm,
                tabular countdowns organized by relationship.
              </p>
              <p className="text-base text-[#4A3B37] leading-relaxed">
                Export any date as a standard <span className="font-mono text-sm">.ics</span>{' '}
                calendar file in one tap so Apple, Google, or Outlook reminds
                you a day ahead and on the morning itself.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Interactive Hands-On Preview */}
        <section
          id="preview"
          className="bg-[#F2E9E4] border-y border-[#E0D0C8] py-20 sm:py-24"
        >
          <div className="max-w-[1100px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-lg">
                <p className="text-xs text-[#965B67] mb-2 tracking-wide">
                  Interactive sneak peek
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-tight">
                  Try how Reunion feels before you sign in.
                </h2>
              </div>

              {/* Functional Segmented Tab Control */}
              <div
                className="inline-flex items-center p-1 bg-[#E9DDD6] rounded-lg self-start"
                role="tablist"
                aria-label="Preview Reunion features"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'puzzle'}
                  onClick={() => setPreviewTab('puzzle')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    previewTab === 'puzzle'
                      ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                      : 'text-[#6C5A55] hover:text-[#2A1E1C]'
                  }`}
                >
                  Sample Puzzle
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'story'}
                  onClick={() => setPreviewTab('story')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    previewTab === 'story'
                      ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                      : 'text-[#6C5A55] hover:text-[#2A1E1C]'
                  }`}
                >
                  Story Card
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'dates'}
                  onClick={() => setPreviewTab('dates')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    previewTab === 'dates'
                      ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                      : 'text-[#6C5A55] hover:text-[#2A1E1C]'
                  }`}
                >
                  Date Reminders
                </button>
              </div>
            </div>

            <div className="bg-[#FAF6F1] border border-[#E0D0C8] rounded-2xl p-6 sm:p-10">
              {previewTab === 'puzzle' && (
                <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-7">
                    <PuzzleBoard
                      imageSrc={IMAGES.storyMemory}
                      gridSize={3}
                      order={demoOrder}
                      showReference={showDemoRef}
                      onSwap={handleDemoSwap}
                      completed={demoSolved}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-xs text-[#6C5A55] font-mono tabular-nums mb-2">
                      {demoPlaced} / 9 placed · {demoMoves} swaps
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#2A1E1C] mb-3">
                      {demoSolved
                        ? 'You just solved it together.'
                        : 'Drag or tap two pieces to swap.'}
                    </h3>
                    <p className="text-sm text-[#4A3B37] leading-relaxed mb-6">
                      {demoSolved
                        ? 'In a live Reunion room, your partner hears the snap at the exact same instant and your 9:16 Instagram Story card opens automatically.'
                        : 'Every photo you upload becomes an interlocking puzzle synced across both devices while you talk on live video.'}
                    </p>

                    <div className="flex flex-wrap gap-3 mb-6">
                      <button
                        type="button"
                        onClick={() => setShowDemoRef((v) => !v)}
                        className="px-4 py-2 text-xs font-medium border border-[#E0D0C8] rounded-lg text-[#4A3B37] hover:bg-[#F2E9E4] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {showDemoRef ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{showDemoRef ? 'Hide hint' : 'Show hint'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetDemoPuzzle}
                        className="px-4 py-2 text-xs font-medium border border-[#E0D0C8] rounded-lg text-[#4A3B37] hover:bg-[#F2E9E4] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Shuffle again</span>
                      </button>
                    </div>

                    {demoSolved ? (
                      <button
                        type="button"
                        onClick={() => setStoryModalOpen(true)}
                        className="px-6 py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Open 9:16 Story Card</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onAuthAction}
                        className="text-sm font-medium text-[#965B67] hover:text-[#2A1E1C] underline underline-offset-4 transition-colors"
                      >
                        Upload your own photo in a private room →
                      </button>
                    )}
                  </div>
                </div>
              )}

              {previewTab === 'story' && (
                <div className="grid md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-5 flex justify-center">
                    <div className="w-full max-w-[230px] aspect-[9/16] bg-[#FAF6F1] border border-[#E0D0C8] rounded-xl p-3 flex flex-col justify-between shadow-sm">
                      <div className="text-center">
                        <p className="font-display text-sm text-[#2A1E1C]">
                          Reunion
                        </p>
                        <p className="text-[10px] text-[#6C5A55]">
                          Spouse · Golden Hour
                        </p>
                      </div>
                      <div className="my-2 aspect-square rounded-lg overflow-hidden">
                        <SafeImage
                          src={IMAGES.storyMemory}
                          alt="Sample couple portrait inside vertical story card"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-center">
                        <p className="font-display text-sm text-[#2A1E1C]">
                          Ananya & Kabir
                        </p>
                        <p className="text-[10px] text-[#4A3B37] mt-0.5">
                          “Different cities, same table.”
                        </p>
                        <div className="mt-2 py-1.5 px-2 bg-[#2A1E1C] rounded text-[9px] text-[#FAF6F1] font-mono">
                          reunion.app
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-7">
                    <h3 className="font-display text-2xl sm:text-3xl text-[#2A1E1C] mb-3">
                      Ready-made vertical posters for Instagram & Facebook
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A3B37] leading-relaxed mb-6">
                      Every completed puzzle exports as a crisp 1080×1920 PNG on
                      warm cotton-ivory stationery with dusty rose accents and
                      your Reunion link tucked neatly at the bottom. Customize
                      your caption and download in one click.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStoryModalOpen(true)}
                      className="px-6 py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Open Interactive Story Composer</span>
                    </button>
                  </div>
                </div>
              )}

              {previewTab === 'dates' && (
                <div>
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                    <div>
                      <h3 className="font-display text-2xl text-[#2A1E1C] mb-1">
                        Calm countdowns with native calendar alerts
                      </h3>
                      <p className="text-sm text-[#4A3B37]">
                        Sample dates below — download the .ics file to see how
                        reminders arrive on your phone.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDemoIcs}
                      className="px-4 py-2 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      <span>Export Sample .ics</span>
                    </button>
                  </div>

                  <div className="divide-y divide-[#E0D0C8] border-t border-b border-[#E0D0C8]">
                    {SAMPLE_MILESTONES.map((item) => {
                      const cd = computeCountdown(item.date, item.recurringAnnual);
                      return (
                        <div
                          key={item.id}
                          className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-display text-lg text-[#2A1E1C]">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#6C5A55] mt-0.5">
                              {item.personLabel} · {cd.formattedDate} · Yearly
                            </p>
                          </div>
                          <div className="font-mono tabular-nums text-sm text-[#965B67] whitespace-nowrap">
                            {cd.isToday ? 'Today' : `${cd.daysRemaining} days left`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {icsNotice && (
                    <p className="text-xs text-[#965B67] mt-3">{icsNotice}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. Attributed Stories (Claim-to-Proof Adjacency) */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-24">
          <div className="max-w-lg mb-12">
            <p className="text-xs text-[#965B67] mb-2 tracking-wide">
              How families use Reunion
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C] leading-tight">
              Quiet rituals that survive different time zones.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-16 border-t border-[#E0D0C8] pt-10">
            <div>
              <p className="font-display text-xl sm:text-2xl text-[#2A1E1C] leading-snug mb-5">
                “Our Sunday video calls used to trail off after ten minutes. Now
                we pick one honeymoon photo each weekend, finish it before I go
                to sleep, and save the story card together.”
              </p>
              <p className="text-sm text-[#4A3B37] font-medium">
                Riya & Siddharth Deshmukh
              </p>
              <p className="text-xs text-[#6C5A55] mt-0.5">
                Newly married · Mumbai and London (4.5 hours apart)
              </p>
            </div>
            <div>
              <p className="font-display text-xl sm:text-2xl text-[#2A1E1C] leading-snug mb-5">
                “I moved away for university and stopped calling my younger
                brother properly. Sending him a photo of our dog turned into a
                weekly puzzle race neither of us misses.”
              </p>
              <p className="text-sm text-[#4A3B37] font-medium">
                Daniel & Hannah Alvarez
              </p>
              <p className="text-xs text-[#6C5A55] mt-0.5">
                Brother & sister · Toronto and Chicago
              </p>
            </div>
          </div>
        </section>

        {/* 6. Simple FAQ Accordion */}
        <section className="max-w-[820px] mx-auto px-5 sm:px-8 pb-24">
          <div className="mb-10">
            <h2 className="font-display text-3xl font-medium text-[#2A1E1C]">
              Common questions
            </h2>
          </div>
          <div className="divide-y divide-[#E0D0C8] border-y border-[#E0D0C8]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg text-[#2A1E1C]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6C5A55] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-[#4A3B37] leading-relaxed max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Final Espresso Charcoal Anchor Band */}
        <section className="bg-[#2A1E1C] text-[#FAF6F1] py-20 sm:py-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <p className="text-xs text-[#EBD8DC] mb-3 tracking-wide">
                Start in less than a minute
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-medium leading-[1.1] text-[#FAF6F1] mb-4">
                Open a room tonight.
              </h2>
              <p className="text-sm sm:text-base text-[#E9DDD6] leading-relaxed">
                Sign in with Google, send your private invite link, and turn
                your next call into a memory you can keep.
              </p>
            </div>
            <button
              type="button"
              onClick={onAuthAction}
              disabled={authLoading}
              className="self-start md:self-auto px-8 py-4 bg-[#FAF6F1] text-[#2A1E1C] text-sm font-medium rounded-lg hover:bg-[#EBD8DC] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <span>
                {isAuthenticated ? 'Open Sanctuary' : 'Create Your Room'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#2A1E1C] border-t border-[#4A3B37]/60 text-[#E9DDD6]/80 py-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4">
            <span className="font-display text-lg text-[#FAF6F1]">Reunion</span>
            <span>Private spaces for long-distance loved ones.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#how-it-works" className="hover:text-[#FAF6F1] transition-colors">
              How It Works
            </a>
            <a href="#preview" className="hover:text-[#FAF6F1] transition-colors">
              Preview
            </a>
            <a href="#reminders" className="hover:text-[#FAF6F1] transition-colors">
              Reminders
            </a>
          </div>
        </div>
      </footer>

      {/* Story preview modal directly accessible from landing */}
      <StoryCardModal
        open={storyModalOpen}
        onClose={() => setStoryModalOpen(false)}
        imageSrc={IMAGES.storyMemory}
        photoTitle="Golden Hour Promenade"
        participants={['Ananya', 'Kabir']}
        relationship="spouse"
        gridSize={3}
        durationSeconds={demoSolved ? 142 : 258}
        moves={demoSolved ? demoMoves : 14}
        initialCaption="Different cities, same table tonight."
      />
    </div>
  );
}
