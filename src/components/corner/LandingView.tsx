import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Target,
  Check,
  ChevronDown,
  Timer,
  LineChart,
  Share2,
  Eye,
} from 'lucide-react';
import { CORNER_IMAGES, SAMPLE_SESSIONS } from '../../lib/config';
import { SafeImage } from '../SafeImage';

interface LandingViewProps {
  onStartCoaching: () => void;
  onSignIn: () => void;
}

const PREVIEW_FRAMES = [
  {
    index: 0,
    label: '0:01',
    title: 'Opening Guard',
    status: 'good' as const,
    image: CORNER_IMAGES.guardFrame,
    note: 'Tight high guard and chin tucked behind both cheekbones before stepping in.',
  },
  {
    index: 1,
    label: '0:03',
    title: 'Lead Jab',
    status: 'good' as const,
    image: CORNER_IMAGES.jabFrame,
    note: 'Full extension on the lead jab with the rear glove pinned to the jaw.',
  },
  {
    index: 2,
    label: '0:05',
    title: 'Power Cross',
    status: 'good' as const,
    image: CORNER_IMAGES.crossFrame,
    note: 'Back heel turns cleanly — strong hip rotation transferring straight through the bag.',
  },
  {
    index: 3,
    label: '0:07',
    title: 'Exit Hook',
    status: 'fix' as const,
    image: CORNER_IMAGES.hookFrame,
    note: 'Right glove drifts 4 inches off the cheek — open counter lane for a left hook.',
  },
  {
    index: 4,
    label: '0:09',
    title: 'Reset Stance',
    status: 'warning' as const,
    image: CORNER_IMAGES.heroBag,
    note: 'Chest stays slightly past the lead knee. Sit down on the hips before resetting.',
  },
];

const DISCIPLINE_BREAKDOWN = {
  Boxing: {
    headline: 'Sharp hands, buried chin, clean exits.',
    summary:
      'Built for solo shadowboxers, garage bag hitters, and self-defense beginners mastering real defensive boxing fundamentals.',
    checks: [
      {
        title: 'Guard & Chin Protection',
        detail: 'Flags dropped rear hands during jabs, wide hooks, and chin lift under fatigue.',
      },
      {
        title: 'Hip & Heel Torque',
        detail: 'Measures whether your back heel pivots before the cross extends — real power, not arm punches.',
      },
      {
        title: 'Stance & Centerline Exit',
        detail: 'Spots crossed feet, leaning past the lead knee, and heads lingering in the danger zone.',
      },
      {
        title: 'Snap & Return Path',
        detail: 'Checks that punches travel straight home instead of looping downward after impact.',
      },
    ],
    sampleImage: CORNER_IMAGES.crossFrame,
  },
  'Muay Thai': {
    headline: 'Full hip turnover, balanced landings, sweep-proof posture.',
    summary:
      'For everyday students practicing the art of eight limbs — teeps, roundhouse kicks, tight checks, and elbow-to-temple defense.',
    checks: [
      {
        title: 'Roundhouse Hip Turnover',
        detail: 'Verifies lead-foot ball pivot and horizontal hip drive instead of kicking straight up.',
      },
      {
        title: 'Counter-Arm Shielding',
        detail: 'Watches whether the opposite glove stays welded to the temple while whipping the kicking arm.',
      },
      {
        title: 'Landing Base Recovery',
        detail: 'Flags narrow re-entry steps that leave you open to leg sweeps or rushing punches.',
      },
      {
        title: 'Teep & Check Balance',
        detail: 'Grades tall Thai posture, clean chambering, and instant return to defensive rails.',
      },
    ],
    sampleImage: CORNER_IMAGES.kickFrame,
  },
};

const FAQ_ITEMS = [
  {
    q: 'Do I need a heavy bag or boxing gloves to use CornerAI?',
    a: 'No. Shadowboxing in your bedroom, garage, or park works just as well as heavy-bag footage. All CornerAI needs is a clear 10–30 second phone clip where your head, hands, and feet are visible.',
  },
  {
    q: 'I have never stepped into a gym. Is this built for total beginners?',
    a: 'Yes. Select "Beginner" before analyzing your clip and the feedback stays clear, practical, and free of confusing jargon — focusing on safety habits like keeping your chin tucked, balancing your stance, and throwing straight punches.',
  },
  {
    q: 'How is this different from watching free YouTube boxing tutorials?',
    a: 'YouTube shows what a professional fighter looks like. It cannot tell you that your right glove dropped four inches at 0:07 or that your feet crossed while stepping back. CornerAI grades your actual movement frame by frame.',
  },
  {
    q: 'What camera angle works best when filming alone?',
    a: 'Prop your phone against a water bottle or cheap tripod roughly 6 to 8 feet away at a 45-degree angle to your lead side. Keep your full body inside the frame so the coach can read both your guard and your footwork.',
  },
  {
    q: 'What happens to my videos and can I cancel anytime?',
    a: 'Five lightweight keyframes are pulled locally in your browser — your raw video never needs to be uploaded anywhere. Subscriptions run month to month at $15/mo with one-click cancellation inside the billing portal.',
  },
];

const PLAN_ITEMS = [
  'Unlimited 10–30 second clip breakdowns (MP4, MOV, WebM)',
  '5-frame timestamped critique with exact Good / Watch / Fix cues',
  'Dedicated Boxing and Muay Thai coaching modes',
  '90-day Form Score tracker and session archive',
  'Built-in round timer with gym bell and 10-second clapper',
  '8 targeted self-defense drills filterable by weakness',
  'Downloadable 9:16 vertical progress cards for sharing',
];

export function LandingView({ onStartCoaching, onSignIn }: LandingViewProps) {
  const [selectedFrame, setSelectedFrame] = useState(3);
  const [activeMode, setActiveMode] = useState<'before' | 'after'>('after');
  const [artTab, setArtTab] = useState<'Boxing' | 'Muay Thai'>('Boxing');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const frame = PREVIEW_FRAMES[selectedFrame];
  const sampleBefore = SAMPLE_SESSIONS[2];
  const sampleAfter = SAMPLE_SESSIONS[1];
  const artInfo = DISCIPLINE_BREAKDOWN[artTab];

  const displayScore = activeMode === 'before' ? 68 : 84;
  const subScores =
    activeMode === 'before'
      ? [
          { label: 'Guard & Chin', value: 61 },
          { label: 'Hip Power', value: 71 },
          { label: 'Footwork', value: 65 },
          { label: 'Snap & Speed', value: 74 },
        ]
      : [
          { label: 'Guard & Chin', value: 79 },
          { label: 'Hip Power', value: 89 },
          { label: 'Footwork', value: 83 },
          { label: 'Snap & Speed', value: 85 },
        ];

  return (
    <div className="min-h-screen bg-[#0E0F11] text-[#F4F5F7] selection:bg-[#E63946]/30 selection:text-white">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#262A31]/80 bg-[#0E0F11]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[17px] font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#E63946] flex items-center justify-center">
              <Target className="w-4 h-4 text-white stroke-[2.5]" />
            </span>
            <span>
              Corner<span className="text-[#E63946]">AI</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]">
            <a
              href="#problem"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              The Problem
            </a>
            <a
              href="#why-defense"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Self-Defense
            </a>
            <a
              href="#how-it-works"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
          </nav>

          <button
            type="button"
            onClick={onStartCoaching}
            className="px-5 py-2.5 bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0"
          >
            Start Coaching
          </button>
        </div>
      </header>

      {/* 1. HERO — Sharp Proposition + Interactive 68 -> 84 Sample Breakdown */}
      <section id="top" className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <SafeImage
            src={CORNER_IMAGES.heroBag}
            alt="Fighter wrapping hands beside a heavy bag"
            className="w-full h-full object-cover object-center opacity-[0.2]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E0F11]/75 via-[#0E0F11]/88 to-[#0E0F11]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-5 pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#E63946]">
                Boxing &amp; Muay Thai · Everyday Self-Defense Coach
              </p>

              <h1 className="text-[clamp(2.4rem,4.5vw,3.75rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-white text-balance">
                Stop throwing sloppy bag rounds alone.
              </h1>

              <p className="text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-xl">
                Most people want real striking and self-defense skills, not
                $300-a-month personal training bills. Upload a 10-second phone
                clip and get your Form Score, 5 timestamped frame breakdowns,
                3 exact fixes, and tomorrow&apos;s drill.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={onStartCoaching}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-[#E63946] hover:bg-[#C82836] text-white text-[15px] font-bold rounded-full transition-colors whitespace-nowrap"
                >
                  Start Coaching — $15/mo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-sm font-medium text-[#9CA3AF] hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
                >
                  Already a member? Sign in
                </button>
              </div>

              <div className="pt-5 border-t border-[#262A31] flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#9CA3AF]">
                <span>Boxing &amp; Muay Thai</span>
                <span aria-hidden="true">·</span>
                <span>Works on any phone clip</span>
                <span aria-hidden="true">·</span>
                <span>No gym required</span>
                <span aria-hidden="true">·</span>
                <span>Cancel anytime</span>
              </div>
            </div>

            {/* Interactive Sample Preview Card */}
            <div className="lg:col-span-6">
              <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6 shadow-2xl shadow-black/60">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#262A31]">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#9CA3AF]">
                      Sample Breakdown Preview
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5 truncate">
                      {activeMode === 'before'
                        ? sampleBefore.title
                        : sampleAfter.title}
                    </div>
                  </div>

                  <div className="flex items-center bg-[#0E0F11] border border-[#262A31] rounded-full p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveMode('before')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                        activeMode === 'before'
                          ? 'bg-[#1E2126] text-[#FBBF24]'
                          : 'text-[#6B7280] hover:text-[#9CA3AF]'
                      }`}
                    >
                      Week 1 · 68
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMode('after')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors tabular-nums whitespace-nowrap ${
                        activeMode === 'after'
                          ? 'bg-[#E63946] text-white'
                          : 'text-[#6B7280] hover:text-[#9CA3AF]'
                      }`}
                    >
                      Week 4 · 84
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-5xl font-extrabold tracking-tight tabular-nums text-white">
                      {displayScore}
                    </span>
                    <span className="text-sm font-medium text-[#6B7280]">
                      / 100 Form Score
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#4ADE80] tabular-nums">
                    <TrendingUp className="w-3.5 h-3.5" />
                    68 → 84 (+16)
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pb-5">
                  {subScores.map((sub) => (
                    <div
                      key={sub.label}
                      className="bg-[#0E0F11] rounded-xl px-3.5 py-2.5 border border-[#262A31]/80"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-[#9CA3AF]">{sub.label}</span>
                        <span className="font-bold text-white tabular-nums">
                          {sub.value}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#1E2126] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${sub.value}%`,
                            backgroundColor:
                              sub.value >= 80
                                ? '#4ADE80'
                                : sub.value >= 70
                                ? '#FBBF24'
                                : '#F87171',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                    <span>Select a timestamp to inspect form</span>
                    <span className="tabular-nums text-[#E63946] font-semibold">
                      5 keyframes
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {PREVIEW_FRAMES.map((item) => {
                      const active = item.index === selectedFrame;
                      const dotColor =
                        item.status === 'good'
                          ? 'bg-[#4ADE80]'
                          : item.status === 'warning'
                          ? 'bg-[#FBBF24]'
                          : 'bg-[#F87171]';
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setSelectedFrame(item.index)}
                          className={`group relative rounded-xl overflow-hidden border transition-all text-left ${
                            active
                              ? 'border-[#E63946] ring-1 ring-[#E63946]'
                              : 'border-[#262A31] hover:border-[#4B5563]'
                          }`}
                        >
                          <div className="aspect-[4/5] bg-[#0E0F11] relative">
                            <SafeImage
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                            />
                            <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/90 to-transparent" />
                            <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between">
                              <span className="text-[10px] font-bold text-white tabular-nums">
                                {item.label}
                              </span>
                              <span
                                className={`w-2 h-2 rounded-full ${dotColor}`}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="bg-[#0E0F11] border border-[#262A31] rounded-xl p-3.5 flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {frame.status === 'good' && (
                        <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                      )}
                      {frame.status === 'warning' && (
                        <AlertTriangle className="w-4 h-4 text-[#FBBF24]" />
                      )}
                      {frame.status === 'fix' && (
                        <XCircle className="w-4 h-4 text-[#F87171]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="text-white tabular-nums">
                          {frame.label} — {frame.title}
                        </span>
                        <span
                          className={`uppercase tracking-wider text-[10px] ${
                            frame.status === 'good'
                              ? 'text-[#4ADE80]'
                              : frame.status === 'warning'
                              ? 'text-[#FBBF24]'
                              : 'text-[#F87171]'
                          }`}
                        >
                          {frame.status === 'fix' ? 'Needs Fix' : frame.status}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#9CA3AF] mt-1 leading-snug">
                        {frame.note}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE PROBLEM — Silent Bad Habits */}
      <section id="problem" className="border-t border-[#262A31] bg-[#121417]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
                The Problem
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
                Training hard without eyes on your form locks in the wrong
                habits.
              </h2>
              <p className="text-base text-[#9CA3AF] leading-relaxed">
                Thousands of everyday learners throw hundreds of punches every
                week in garages, bedrooms, and crowded gyms — sweating hard,
                feeling tired, and assuming they are getting safer and sharper.
              </p>
              <p className="text-base text-[#9CA3AF] leading-relaxed">
                Without someone calling out your flaws in real time, the exact
                mistakes that get you hurt repeat on autopilot: chin floating
                above the shoulder, rear glove dropping on every hook, leaning
                past your lead knee, and walking straight back onto crossed
                feet.
              </p>

              <div className="pt-4 grid grid-cols-3 gap-5 border-t border-[#262A31]">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    4 in 5
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-1 leading-snug">
                    Self-taught beginners drop their rear guard on hooks
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    0 sec
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-1 leading-snug">
                    Feedback you get hitting a heavy bag alone
                  </div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    100%
                  </div>
                  <div className="text-xs text-[#9CA3AF] mt-1 leading-snug">
                    Of those habits surface the second you feel pressure
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#262A31] bg-[#0E0F11]">
                <SafeImage
                  src={CORNER_IMAGES.soloGarage}
                  alt="Solo adult practicing boxing beside a heavy bag in a concrete garage with phone tripod"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHAT PEOPLE TRY (AND WHY IT FAILS) */}
      <section className="border-t border-[#262A31] bg-[#0E0F11]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#262A31] bg-[#17191D]">
                <SafeImage
                  src={CORNER_IMAGES.badHabitYoutube}
                  alt="Person in hand wraps pausing beside a heavy bag looking at phone tutorials"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
                What Most Learners Try First
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
                You already tried fixing it. Here&apos;s why the gap stayed.
              </h2>

              <div className="divide-y divide-[#262A31] pt-2">
                <div className="py-5 first:pt-0">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-bold text-[#E63946] tabular-nums">
                      01.
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      YouTube breakdowns &amp; short Reels
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#9CA3AF] mt-2 leading-relaxed pl-7">
                    Watching a world champion throw a textbook 1–2 shows you
                    what perfection looks like — never the exact mistake your
                    own hips, chin, or feet just made.
                  </p>
                </div>

                <div className="py-5">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-bold text-[#E63946] tabular-nums">
                      02.
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      Private gym sessions ($60 to $120 per hour)
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#9CA3AF] mt-2 leading-relaxed pl-7">
                    Real coaching works fast — until rent, work hours, travel
                    time, or the lack of a trusted local Boxing or Muay Thai gym
                    put it out of reach for normal people.
                  </p>
                </div>

                <div className="py-5">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-bold text-[#E63946] tabular-nums">
                      03.
                    </span>
                    <h3 className="text-lg font-bold text-white">
                      Group cardio boxing &amp; mirror rounds
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#9CA3AF] mt-2 leading-relaxed pl-7">
                    Fitness classes keep your heart rate high, but one coach
                    watching twenty bags can rarely pause to fix your footwork,
                    guard spacing, or kick recovery.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY SELF-DEFENSE IS NEEDED */}
      <section id="why-defense" className="border-t border-[#262A31] bg-[#121417]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28 space-y-14">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
                Why Self-Defense Matters
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
                Practical self-defense shouldn&apos;t belong only to fighters
                who can afford a private coach.
              </h2>
              <p className="text-base text-[#9CA3AF] leading-relaxed">
                Real safety isn&apos;t about flashy spinning kicks or picking
                fights. It is about posture, distance, protecting your head, and
                staying composed when your heart jumps.
              </p>
              <p className="text-base text-[#9CA3AF] leading-relaxed">
                We are building what WrestleAI did for wrestlers — tailored for
                the worldwide Boxing, Muay Thai, and everyday self-defense
                community. Students, commuters, parents, women, and home
                learners who want honest fundamentals they can actually trust.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#262A31] bg-[#0E0F11]">
                <SafeImage
                  src={CORNER_IMAGES.selfDefenseStance}
                  alt="Focused woman holding a tight high-guard Boxing and Muay Thai defensive stance"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 pt-8 border-t border-[#262A31]">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-white">
                Calm under real stress
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                When adrenaline hits, you don&apos;t rise to the video you
                watched once — you fall straight back to the stance and guard
                your body drilled cleanly.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-bold text-white">
                Accessible anywhere on Earth
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Whether there is a great combat gym two miles away or zero gyms
                in your town, a smartphone camera now gives you sharp technical
                feedback.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-bold text-white">
                Confidence without ego
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Learning real distance control, balance, and clean defense
                builds quiet awareness that helps you stay calm and avoid danger
                altogether.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW CORNERAI HELPS — Discipline Mode Switcher + 3 Steps */}
      <section id="how-it-works" className="border-t border-[#262A31] bg-[#0E0F11]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
                How CornerAI Helps
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
                A pocket Boxing &amp; Muay Thai coach that actually watches your
                film.
              </h2>
            </div>

            {/* Interactive Discipline Filter Tabs */}
            <div className="inline-flex items-center p-1 bg-[#17191D] border border-[#262A31] rounded-full self-start">
              {(['Boxing', 'Muay Thai'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setArtTab(tab)}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                    artTab === tab
                      ? 'bg-[#E63946] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {tab} Mode
                </button>
              ))}
            </div>
          </div>

          {/* Discipline Detail Split */}
          <div className="grid lg:grid-cols-12 gap-8 items-stretch bg-[#17191D] border border-[#262A31] rounded-2xl overflow-hidden">
            <div className="lg:col-span-5 min-h-[260px] bg-[#0E0F11]">
              <SafeImage
                src={artInfo.sampleImage}
                alt={`${artTab} technique analysis example`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center space-y-6">
              <div>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">
                  {artInfo.headline}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#9CA3AF] mt-2 leading-relaxed">
                  {artInfo.summary}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5 pt-2 border-t border-[#262A31]">
                {artInfo.checks.map((item) => (
                  <div key={item.title} className="space-y-1">
                    <h4 className="text-sm font-bold text-white">
                      {item.title}
                    </h4>
                    <p className="text-[13px] text-[#9CA3AF] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3-Step Loop */}
          <div className="grid md:grid-cols-3 gap-8 pt-4">
            <div className="space-y-2.5 border-t border-[#262A31] pt-6">
              <div className="text-xs font-bold text-[#E63946] tabular-nums">
                01. Film
              </div>
              <h3 className="text-lg font-bold text-white">
                Record 10–30 seconds on any phone
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Shadowbox in your living room or hit the heavy bag. Five clean
                keyframes are extracted right inside your browser in seconds.
              </p>
            </div>
            <div className="space-y-2.5 border-t border-[#262A31] pt-6">
              <div className="text-xs font-bold text-[#E63946] tabular-nums">
                02. Diagnose
              </div>
              <h3 className="text-lg font-bold text-white">
                Get timestamped cues you remember
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Receive your 0–100 Form Score, 4 sub-scores, frame-by-frame
                notes, and 3 punchy ring cues like &ldquo;Glue phone to
                cheek.&rdquo;
              </p>
            </div>
            <div className="space-y-2.5 border-t border-[#262A31] pt-6">
              <div className="text-xs font-bold text-[#E63946] tabular-nums">
                03. Drill &amp; track
              </div>
              <h3 className="text-lg font-bold text-white">
                Fix one flaw every single round
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Run tomorrow&apos;s assigned drill with the built-in gym bell
                timer and log every clip to watch your score climb over 90 days.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INSIDE THE MEMBER TOOLKIT (Asymmetric Feature Grid) */}
      <section className="border-t border-[#262A31] bg-[#121417]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
              Everything Inside
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.12] text-balance">
              Built to turn raw beginners into sharp, consistent learners.
            </h2>
          </div>

          <div className="grid md:grid-cols-12 gap-5">
            <div className="md:col-span-7 bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <Eye className="w-5 h-5 text-[#E63946]" />
                <h3 className="text-xl font-bold text-white">
                  5-Frame Visual Critique Engine
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed max-w-lg">
                  Every uploaded round gets dissected into five evenly spaced
                  timestamps, clearly labeled Good, Watch, or Needs Fix — so you
                  see exactly where posture broke down instead of guessing.
                </p>
              </div>
              <div className="grid grid-cols-5 gap-2 pt-2">
                {[
                  CORNER_IMAGES.guardFrame,
                  CORNER_IMAGES.jabFrame,
                  CORNER_IMAGES.crossFrame,
                  CORNER_IMAGES.hookFrame,
                  CORNER_IMAGES.kickFrame,
                ].map((src, idx) => (
                  <div
                    key={idx}
                    className="aspect-[4/5] rounded-xl overflow-hidden border border-[#262A31] bg-[#0E0F11]"
                  >
                    <SafeImage
                      src={src}
                      alt={`Sample analyzed frame ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <LineChart className="w-5 h-5 text-[#E63946]" />
                <h3 className="text-xl font-bold text-white">
                  90-Day Form Score History
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  Track every Boxing and Muay Thai clip over time. Filter by
                  discipline, reopen past breakdowns, and watch measurable week-by-week
                  progress replace guesswork.
                </p>
              </div>
              <div className="pt-4 border-t border-[#262A31] flex items-end justify-between gap-2 h-24">
                {[58, 62, 65, 68, 72, 76, 81, 84].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                    <div
                      className="w-full rounded-t bg-[#E63946]/80"
                      style={{ height: `${Math.max(20, val - 28)}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-6 bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-7 space-y-2.5">
              <Timer className="w-5 h-5 text-[#E63946]" />
              <h3 className="text-lg font-bold text-white">
                Round Timer &amp; Drill Library
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                8 curated self-defense drills organized by weakness (Guard,
                Power, Footwork, Defense) paired with a real Web Audio boxing
                bell, 2/3-minute rounds, rest intervals, and a 10-second wooden
                clapper.
              </p>
            </div>

            <div className="md:col-span-6 bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-7 space-y-2.5">
              <Share2 className="w-5 h-5 text-[#E63946]" />
              <h3 className="text-lg font-bold text-white">
                9:16 Shareable Scorecards
              </h3>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                Export crisp matte-dark vertical story PNGs with your Form
                Score, sub-scores, and next round cue — built to log progress
                with training partners or share on Instagram Reels and Stories.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. COMMUNITY BANNER & HONEST COST COMPARISON */}
      <section className="border-t border-[#262A31] bg-[#0E0F11]">
        <div className="max-w-6xl mx-auto px-5 py-20 sm:py-28 space-y-16">
          <div className="relative rounded-2xl overflow-hidden border border-[#262A31] min-h-[340px] flex items-end">
            <SafeImage
              src={CORNER_IMAGES.communityGym}
              alt="Diverse everyday learners training Boxing and Muay Thai together in a neighborhood gym"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />
            <div className="relative p-7 sm:p-12 max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
                For the Mass Learning Community
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.1] text-balance">
                Serious coaching shouldn&apos;t cost a car payment.
              </h2>
              <p className="text-sm sm:text-base text-[#E5E7EB] leading-relaxed">
                Real boxing and Muay Thai gyms are incredible — we want you in
                one whenever you can make it. For the other six days of the
                week, or when there&apos;s no gym in your budget or city,
                CornerAI keeps you safe, sharp, and improving.
              </p>
            </div>
          </div>

          {/* Clean Comparison Table */}
          <div className="bg-[#17191D] border border-[#262A31] rounded-2xl overflow-hidden">
            <div className="grid grid-cols-12 px-6 py-4 border-b border-[#262A31] text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              <div className="col-span-5">Training Option</div>
              <div className="col-span-3">Typical Cost</div>
              <div className="col-span-4">Real Feedback</div>
            </div>
            <div className="divide-y divide-[#262A31] text-sm">
              <div className="grid grid-cols-12 px-6 py-4 items-center gap-3">
                <div className="col-span-5 font-semibold text-[#D1D5DB]">
                  Private 1-on-1 Coach
                </div>
                <div className="col-span-3 text-[#9CA3AF] tabular-nums">
                  $240–$480 / mo
                </div>
                <div className="col-span-4 text-[#9CA3AF]">
                  Excellent, but fixed hours &amp; travel
                </div>
              </div>
              <div className="grid grid-cols-12 px-6 py-4 items-center gap-3">
                <div className="col-span-5 font-semibold text-[#D1D5DB]">
                  Monthly Fight Gym
                </div>
                <div className="col-span-3 text-[#9CA3AF] tabular-nums">
                  $120–$220 / mo
                </div>
                <div className="col-span-4 text-[#9CA3AF]">
                  Shared across 15–25 students
                </div>
              </div>
              <div className="grid grid-cols-12 px-6 py-4 items-center gap-3">
                <div className="col-span-5 font-semibold text-[#D1D5DB]">
                  Free Videos Alone
                </div>
                <div className="col-span-3 text-[#9CA3AF] tabular-nums">
                  $0 / mo
                </div>
                <div className="col-span-4 text-[#9CA3AF]">
                  Zero correction on your own flaws
                </div>
              </div>
              <div className="grid grid-cols-12 px-6 py-5 items-center gap-3 bg-[#E63946]/10">
                <div className="col-span-5 font-extrabold text-white">
                  CornerAI Pro
                </div>
                <div className="col-span-3 font-extrabold text-[#4ADE80] tabular-nums">
                  $15 / mo
                </div>
                <div className="col-span-4 font-semibold text-white">
                  Frame-by-frame critique anytime
                </div>
              </div>
            </div>
          </div>

          {/* 3 Grounded Community Perspectives */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="border-t border-[#262A31] pt-5 space-y-3">
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                &ldquo;I trained on a garage bag for eight months thinking my
                cross looked solid. First clip showed my right hand dropping
                below my chest on every exit hook. Fixed it in two weeks with
                the chin drill.&rdquo;
              </p>
              <div className="text-xs text-[#9CA3AF]">
                <span className="font-bold text-white">Daniel Morales</span> ·
                Home Boxing Learner · Score 64 → 79
              </div>
            </div>

            <div className="border-t border-[#262A31] pt-5 space-y-3">
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                &ldquo;Walking home after late shifts, I wanted practical
                self-defense habits without feeling intimidated in a packed gym.
                CornerAI gave me clear guard cues and a 2-minute timer I use
                four nights a week.&rdquo;
              </p>
              <div className="text-xs text-[#9CA3AF]">
                <span className="font-bold text-white">Priya Nair</span> ·
                Self-Defense Beginner · Boxing Mode
              </div>
            </div>

            <div className="border-t border-[#262A31] pt-5 space-y-3">
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                &ldquo;Closest Muay Thai gym is 45 minutes from my campus.
                Recording 15 seconds of roundhouse kicks after class catches my
                narrow landing stance right away before bad habits stick.&rdquo;
              </p>
              <div className="text-xs text-[#9CA3AF]">
                <span className="font-bold text-white">Toby Alvarez</span> ·
                Muay Thai Student · Score 71 → 84
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. $15/MO UNLOCK PRICING */}
      <section id="pricing" className="border-t border-[#262A31] bg-[#121417]">
        <div className="max-w-3xl mx-auto px-5 py-20 sm:py-28">
          <div className="text-center space-y-3 mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E63946]">
              Simple Membership
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
              One flat plan. Less than a single group drop-in class.
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3AF]">
              Unlimited clip reviews for the cost of one lunch a month. Cancel
              anytime with zero friction.
            </p>
          </div>

          <div className="bg-[#17191D] border-2 border-[#E63946] rounded-2xl p-6 sm:p-10 shadow-2xl shadow-[#E63946]/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#262A31]">
              <div>
                <h3 className="text-2xl font-extrabold text-white">
                  CornerAI Pro
                </h3>
                <p className="text-sm text-[#9CA3AF] mt-1">
                  Full Boxing, Muay Thai &amp; self-defense coaching toolkit
                </p>
              </div>
              <div className="sm:text-right tabular-nums">
                <span className="text-5xl font-extrabold text-white leading-none">
                  $15
                </span>
                <span className="text-sm text-[#9CA3AF] ml-1">/ month</span>
              </div>
            </div>

            <ul className="py-7 space-y-3.5">
              {PLAN_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <span className="w-5 h-5 rounded-full bg-[#4ADE80]/15 text-[#4ADE80] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span className="text-[#E5E7EB] leading-snug">{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onStartCoaching}
              className="w-full h-14 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-colors"
            >
              Start Coaching — $15/mo
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-[#9CA3AF] text-center mt-4 leading-relaxed">
              Sign in with Google or email to access your account. Billing runs
              via Dodo Payments on live launch · Preview Demo Mode available
              while checkout is being activated.
            </p>
          </div>
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <section className="border-t border-[#262A31] bg-[#0E0F11]">
        <div className="max-w-3xl mx-auto px-5 py-20 sm:py-24">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-8">
            Common questions
          </h2>

          <div className="divide-y divide-[#262A31] border-y border-[#262A31]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-[15px] font-semibold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#E63946]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-[#9CA3AF] leading-relaxed pr-6">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CONVERSION BAND */}
      <section className="border-t border-[#262A31] bg-[#121417]">
        <div className="max-w-4xl mx-auto px-5 py-20 text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.06] text-balance">
            Your next 10-second clip could fix a habit you carried all year.
          </h2>
          <p className="text-base text-[#9CA3AF] max-w-xl mx-auto leading-relaxed">
            Join the growing Boxing, Muay Thai, and self-defense learning
            community training smarter from anywhere.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartCoaching}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#E63946] hover:bg-[#C82836] text-white text-[15px] font-bold rounded-full transition-colors whitespace-nowrap"
            >
              Start Coaching — $15/mo
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="border-t border-[#262A31] bg-[#0E0F11]">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#9CA3AF]">
          <div className="flex items-center gap-2 text-white font-extrabold tracking-tight">
            <span className="w-5 h-5 rounded bg-[#E63946] flex items-center justify-center">
              <Target className="w-3 h-3 text-white stroke-[2.5]" />
            </span>
            CornerAI
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
            <a href="#problem" className="hover:text-white transition-colors">
              The Problem
            </a>
            <a href="#why-defense" className="hover:text-white transition-colors">
              Self-Defense
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <button
              type="button"
              onClick={onSignIn}
              className="hover:text-white transition-colors"
            >
              Sign in
            </button>
          </div>

          <div className="text-xs text-[#6B7280]">
            © {new Date().getFullYear()} CornerAI
          </div>
        </div>
      </footer>
    </div>
  );
}
