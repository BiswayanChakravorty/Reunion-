import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Share2,
  Download,
  X,
  Dumbbell,
  Target,
} from 'lucide-react';
import { CoachingSession, FrameStatus } from '../../lib/cornerTypes';
import { SafeImage } from '../SafeImage';

interface BreakdownViewProps {
  session: CoachingSession;
  onBack: () => void;
  onOpenDrills: () => void;
}

function statusColor(status: FrameStatus): string {
  if (status === 'good') return '#4ADE80';
  if (status === 'warning') return '#FBBF24';
  return '#F87171';
}

function scoreColor(val: number): string {
  if (val >= 80) return '#4ADE80';
  if (val >= 68) return '#FBBF24';
  return '#F87171';
}

export function BreakdownView({
  session,
  onBack,
  onOpenDrills,
}: BreakdownViewProps) {
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);

  const { result } = session;
  const activeMoment =
    result.frameMoments[activeFrameIdx] || result.frameMoments[0];

  const subScoreRows = [
    { label: 'Guard & Chin', value: result.subScores.guardAndChin },
    { label: 'Hip Power', value: result.subScores.hipPower },
    { label: 'Footwork Balance', value: result.subScores.footworkBalance },
    { label: 'Snap & Speed', value: result.subScores.snapAndSpeed },
  ];

  // Ring geometry
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, result.overallScore));
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const handleDownloadSharePng = () => {
    const w = 1080;
    const h = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Matte dark background
    ctx.fillStyle = '#0E0F11';
    ctx.fillRect(0, 0, w, h);

    // Subtle red glow top
    const grad = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 620);
    grad.addColorStop(0, 'rgba(230, 57, 70, 0.22)');
    grad.addColorStop(1, 'rgba(14, 15, 17, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, 900);

    // Brand header
    ctx.fillStyle = '#E63946';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText('CORNER AI', 84, 140);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '600 30px Inter, sans-serif';
    ctx.fillText(
      `${session.discipline.toUpperCase()}  ·  ${session.focus.toUpperCase()}`,
      84,
      195
    );

    // Score Block
    ctx.fillStyle = '#17191D';
    ctx.strokeStyle = '#262A31';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(84, 270, w - 168, 380, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText('OVERALL FORM SCORE', 140, 355);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 180px Inter, sans-serif';
    ctx.fillText(String(result.overallScore), 140, 545);

    ctx.fillStyle = '#6B7280';
    ctx.font = '700 54px Inter, sans-serif';
    ctx.fillText('/ 100', 430, 540);

    // Sub-scores
    subScoreRows.forEach((row, idx) => {
      const y = 760 + idx * 115;
      ctx.fillStyle = '#E5E7EB';
      ctx.font = '600 34px Inter, sans-serif';
      ctx.fillText(row.label, 84, y);
      ctx.fillStyle = scoreColor(row.value);
      ctx.font = '800 38px Inter, sans-serif';
      ctx.fillText(String(row.value), w - 160, y);

      ctx.fillStyle = '#1E2126';
      ctx.beginPath();
      ctx.roundRect(84, y + 24, w - 168, 22, 11);
      ctx.fill();

      ctx.fillStyle = scoreColor(row.value);
      ctx.beginPath();
      ctx.roundRect(84, y + 24, ((w - 168) * row.value) / 100, 22, 11);
      ctx.fill();
    });

    // Coach Summary Quote
    ctx.fillStyle = '#17191D';
    ctx.beginPath();
    ctx.roundRect(84, 1280, w - 168, 250, 32);
    ctx.fill();
    ctx.fillStyle = '#E63946';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText('COACH SUMMARY', 132, 1345);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 38px Inter, sans-serif';
    const words = result.coachSummary.split(' ');
    let line = '';
    let ly = 1415;
    words.forEach((word) => {
      const test = `${line}${word} `;
      if (ctx.measureText(test).width > w - 260) {
        ctx.fillText(line.trim(), 132, ly);
        line = `${word} `;
        ly += 52;
      } else {
        line = test;
      }
    });
    if (line.trim()) ctx.fillText(line.trim(), 132, ly);

    // Top Cue Footer
    if (result.topFixes[0]) {
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '600 26px Inter, sans-serif';
      ctx.fillText("NEXT ROUND CUE", 84, 1630);
      ctx.fillStyle = '#E63946';
      ctx.font = '800 50px Inter, sans-serif';
      ctx.fillText(`"${result.topFixes[0].cue}"`, 84, 1698);
    }

    ctx.fillStyle = '#6B7280';
    ctx.font = '600 28px Inter, sans-serif';
    ctx.fillText('Analyzed with CornerAI', 84, 1835);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `cornerai-score-${result.overallScore}.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#9CA3AF] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] text-xs font-bold text-white transition-colors"
        >
          <Share2 className="w-3.5 h-3.5 text-[#E63946]" />
          9:16 Share Card
        </button>
      </div>

      {/* Hero Score & Sub-scores Card */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6">
        <div className="grid md:grid-cols-12 gap-6 items-center">
          {/* Score Ring */}
          <div className="md:col-span-5 flex items-center gap-5">
            <div className="relative w-32 h-32 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#262A31"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={scoreColor(result.overallScore)}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums leading-none">
                  {result.overallScore}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] mt-1">
                  Score
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E63946]">
                {session.discipline} · {session.focus}
              </div>
              <h1 className="text-xl font-extrabold text-white mt-0.5 leading-tight">
                {session.title}
              </h1>
              <p className="text-sm text-[#9CA3AF] mt-2 leading-snug">
                {result.coachSummary}
              </p>
            </div>
          </div>

          {/* 4 Sub-score Bars */}
          <div className="md:col-span-7 grid sm:grid-cols-2 gap-3">
            {subScoreRows.map((sub) => (
              <div
                key={sub.label}
                className="bg-[#0E0F11] border border-[#262A31] rounded-xl p-3.5"
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-[#9CA3AF]">
                    {sub.label}
                  </span>
                  <span
                    className="text-sm font-extrabold tabular-nums"
                    style={{ color: scoreColor(sub.value) }}
                  >
                    {sub.value}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#1E2126] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${sub.value}%`,
                      backgroundColor: scoreColor(sub.value),
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5-Frame Timestamp Strip */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">
            5-Frame Timestamp Breakdown
          </h2>
          <span className="text-xs text-[#6B7280]">Tap frame to inspect</span>
        </div>

        <div className="grid grid-cols-5 gap-2.5">
          {result.frameMoments.map((m, idx) => {
            const active = idx === activeFrameIdx;
            const img = session.frameImages[idx] || session.frameImages[0] || '';
            return (
              <button
                key={`${m.timestamp}-${idx}`}
                type="button"
                onClick={() => setActiveFrameIdx(idx)}
                className={`relative rounded-xl overflow-hidden border transition-all text-left ${
                  active
                    ? 'border-[#E63946] ring-1 ring-[#E63946]'
                    : 'border-[#262A31] hover:border-[#4B5563]'
                }`}
              >
                <div className="aspect-[4/5] bg-[#0E0F11] relative">
                  <SafeImage
                    src={img}
                    alt={`Frame at ${m.timestamp}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/90 to-transparent" />
                  <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-white tabular-nums">
                      {m.timestamp}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: statusColor(m.status) }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {activeMoment && (
          <div className="bg-[#0E0F11] border border-[#262A31] rounded-xl p-4 flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              {activeMoment.status === 'good' && (
                <CheckCircle2 className="w-5 h-5 text-[#4ADE80]" />
              )}
              {activeMoment.status === 'warning' && (
                <AlertTriangle className="w-5 h-5 text-[#FBBF24]" />
              )}
              {activeMoment.status === 'fix' && (
                <XCircle className="w-5 h-5 text-[#F87171]" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="text-white tabular-nums">
                  {activeMoment.timestamp}
                </span>
                <span
                  className="text-xs uppercase tracking-wider"
                  style={{ color: statusColor(activeMoment.status) }}
                >
                  {activeMoment.status === 'fix'
                    ? 'Needs Fix'
                    : activeMoment.status}
                </span>
              </div>
              <p className="text-sm text-[#D1D5DB] mt-1 leading-relaxed">
                {activeMoment.note}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Top 3 Fixes */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-white">Top 3 Fixes</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {result.topFixes.map((fix, i) => (
            <div
              key={fix.title}
              className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="text-xs font-extrabold text-[#E63946] tabular-nums mb-1.5">
                  FIX 0{i + 1}
                </div>
                <h3 className="text-[15px] font-bold text-white leading-snug">
                  {fix.title}
                </h3>
                <p className="text-xs text-[#9CA3AF] mt-2 leading-relaxed">
                  {fix.whyItMatters}
                </p>
              </div>
              <div className="bg-[#0E0F11] border border-[#262A31] rounded-xl px-3.5 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Ring cue
                </div>
                <div className="text-sm font-extrabold text-[#E63946] mt-0.5">
                  &ldquo;{fix.cue}&rdquo;
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tomorrow's Drill Card */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#4ADE80]">
            <Dumbbell className="w-3.5 h-3.5" />
            Tomorrow&apos;s Drill · {result.tomorrowDrill.rounds}
          </div>
          <h3 className="text-lg font-extrabold text-white">
            {result.tomorrowDrill.name}
          </h3>
          <p className="text-sm text-[#9CA3AF] leading-relaxed">
            {result.tomorrowDrill.instructions}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDrills}
          className="px-5 py-3 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
        >
          Open Round Timer
        </button>
      </div>

      {/* Vertical 9:16 Share Card Modal */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#17191D] border border-[#262A31] rounded-2xl p-4 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">
                Story Share Card (9:16)
              </span>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="text-[#9CA3AF] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview 9:16 Canvas */}
            <div className="aspect-[9/16] w-full max-h-[62vh] mx-auto bg-[#0E0F11] border border-[#262A31] rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#E63946]/15 blur-3xl pointer-events-none" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-[#E63946] flex items-center justify-center">
                    <Target className="w-3 h-3 text-white stroke-[2.5]" />
                  </span>
                  <span className="text-xs font-extrabold tracking-tight text-white">
                    Corner<span className="text-[#E63946]">AI</span>
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF]">
                  {session.discipline}
                </span>
              </div>

              <div className="relative text-center my-auto py-4">
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9CA3AF]">
                  Form Score
                </div>
                <div className="text-7xl font-extrabold tracking-tight text-white tabular-nums mt-1 leading-none">
                  {result.overallScore}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-6 text-left">
                  {subScoreRows.map((row) => (
                    <div
                      key={row.label}
                      className="bg-[#17191D] border border-[#262A31] rounded-lg px-2.5 py-2"
                    >
                      <div className="text-[9px] text-[#9CA3AF]">
                        {row.label}
                      </div>
                      <div
                        className="text-sm font-extrabold tabular-nums"
                        style={{ color: scoreColor(row.value) }}
                      >
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#D1D5DB] mt-5 leading-snug">
                  &ldquo;{result.coachSummary}&rdquo;
                </p>
              </div>

              <div className="relative border-t border-[#262A31] pt-3 flex items-center justify-between text-[10px]">
                <span className="text-[#9CA3AF] font-semibold">
                  {result.topFixes[0]?.cue || 'Keep hands high'}
                </span>
                <span className="text-[#E63946] font-bold">cornerai.app</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSharePng}
              className="w-full h-11 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download 9:16 PNG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
