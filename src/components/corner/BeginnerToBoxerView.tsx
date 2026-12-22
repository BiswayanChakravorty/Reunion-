import React, { useMemo, useRef, useState } from 'react';
import {
  Upload,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  ChevronRight,
  Dumbbell,
  X,
} from 'lucide-react';
import {
  BOXING_MOVES,
  BoxingMove,
  BoxingMoveCategory,
} from '../../lib/boxingMoves';
import { MoveProgressMap } from '../../lib/moveStore';
import { AnalysisResult, CoachingSession } from '../../lib/cornerTypes';
import { extractKeyframesFromVideo, ExtractedFrame } from '../../lib/videoFrames';
import { BoxingPoseThumbnail } from './BoxingDiagram';

interface BeginnerToBoxerViewProps {
  moveProgress: MoveProgressMap;
  onSelectMove: (move: BoxingMove) => void;
  onQuickAnalysisComplete: (session: CoachingSession) => void;
  onOpenFullBreakdown: (session: CoachingSession) => void;
}

type FilterOption = 'All' | BoxingMoveCategory | 'Completed';

const FILTER_OPTIONS: { id: FilterOption; label: string }[] = [
  { id: 'All', label: 'All (30)' },
  { id: 'Punches', label: 'Punches' },
  { id: 'Defense', label: 'Defense' },
  { id: 'Footwork', label: 'Footwork' },
  { id: 'Combos', label: 'Combos' },
  { id: 'Completed', label: 'Completed' },
];

function scoreTone(score: number): string {
  if (score >= 80) return '#22C55E';
  if (score >= 65) return '#F59E0B';
  return '#E63946';
}

export function BeginnerToBoxerView({
  moveProgress,
  onSelectMove,
  onQuickAnalysisComplete,
  onOpenFullBreakdown,
}: BeginnerToBoxerViewProps) {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [dragActive, setDragActive] = useState(false);

  // Quick-Analyze State
  const [fileName, setFileName] = useState<string | null>(null);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestQuickSession, setLatestQuickSession] =
    useState<CoachingSession | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const masteredCount = useMemo(() => {
    return BOXING_MOVES.filter((m) => moveProgress[m.id]?.mastered).length;
  }, [moveProgress]);

  const progressPct = Math.round((masteredCount / BOXING_MOVES.length) * 100);

  const filteredMoves = useMemo(() => {
    if (filter === 'All') return BOXING_MOVES;
    if (filter === 'Completed') {
      return BOXING_MOVES.filter((m) => moveProgress[m.id]?.mastered);
    }
    return BOXING_MOVES.filter((m) => m.category === filter);
  }, [filter, moveProgress]);

  const runQuickUpload = async (file: File) => {
    setError(null);
    setLatestQuickSession(null);
    setFileName(file.name);
    setExtracting(true);
    let extracted: ExtractedFrame[] = [];
    try {
      const res = await extractKeyframesFromVideo(file, 5);
      extracted = res.frames;
      setFrames(extracted);
    } catch (err) {
      setFileName(null);
      setExtracting(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not extract keyframes from this clip.'
      );
      return;
    }
    setExtracting(false);

    // Automatically run Gemini Vision right after extraction (one-tap flow)
    setAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frames: extracted.map((f) => ({
            data: f.data,
            mimeType: f.mimeType,
            timestamp: f.timestamp,
          })),
          discipline: 'Boxing',
          focus: 'General',
          level: 'Beginner',
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          payload?.error ||
            `Analysis failed (${response.status}). Check GEMINI_API_KEY configuration.`
        );
      }
      const result = (payload?.result ?? payload) as AnalysisResult;
      if (
        !result ||
        typeof result.overallScore !== 'number' ||
        !Array.isArray(result.frameMoments)
      ) {
        throw new Error('Unexpected response from AI coach. Please try again.');
      }
      const session: CoachingSession = {
        id: `session-${Date.now()}`,
        title: 'Boxing Quick Check',
        createdAt: new Date().toISOString(),
        discipline: 'Boxing',
        focus: 'General',
        level: 'Beginner',
        frameImages: extracted.map((f) => f.data),
        result,
      };
      setLatestQuickSession(session);
      onQuickAnalysisComplete(session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyze this clip right now.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const resetQuick = () => {
    setFileName(null);
    setFrames([]);
    setError(null);
    setLatestQuickSession(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8">
      {/* 1. Top Quick-Analyze Card */}
      <section className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Beginner to Boxer
            </h1>
            <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
              Upload a 10-second clip to spot flaws in your form &amp; movement,
              or master all 30 boxing fundamentals below.
            </p>
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void runQuickUpload(file);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={extracting || analyzing}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#E63946] hover:bg-[#C82836] disabled:opacity-60 text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              {extracting || analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {extracting ? 'Extracting 5 Frames…' : 'Analyzing Form…'}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload 10-Sec Clip
                </>
              )}
            </button>
          </div>
        </div>

        {/* One-tap Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void runQuickUpload(file);
          }}
          onClick={() => {
            if (!extracting && !analyzing) fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !extracting && !analyzing) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`border border-dashed rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
            dragActive
              ? 'border-[#E63946] bg-[#E63946]/10'
              : 'border-[#262A31] bg-[#0E0F11]/70 hover:border-[#4B5563]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#1E2126] border border-[#262A31] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#E63946]" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                {fileName
                  ? fileName
                  : 'Drop MP4, MOV, or WebM here — or tap to select'}
              </div>
              <div className="text-xs text-[#9CA3AF]">
                Extracts 5 keyframes locally · Returns score, 3 exact flaws &amp;
                tomorrow&apos;s drill
              </div>
            </div>
          </div>

          {(fileName || latestQuickSession) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetQuick();
              }}
              className="self-start sm:self-center text-xs font-medium text-[#9CA3AF] hover:text-white inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Extraction/Loading Preview */}
        {(extracting || analyzing) && (
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {extracting
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-[4/5] rounded-xl skeleton-shimmer border border-[#262A31]"
                    />
                  ))
                : frames.map((f, i) => (
                    <div
                      key={i}
                      className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#0E0F11] border border-[#262A31]"
                    >
                      <img
                        src={f.data}
                        alt={`Frame ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/80 text-white tabular-nums">
                        {f.timestamp}
                      </span>
                    </div>
                  ))}
            </div>
            {analyzing && (
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Grading guard, hip rotation, footwork &amp; snap…
              </div>
            )}
          </div>
        )}

        {/* Visible Error State */}
        {error && (
          <div className="p-4 rounded-xl bg-[#E63946]/10 border border-[#E63946]/35 flex items-start gap-2.5 text-sm text-[#FCA5A5]">
            <AlertCircle className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Inline Quick-Analyze Result */}
        {latestQuickSession && !analyzing && (
          <div className="bg-[#0E0F11] border border-[#262A31] rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#262A31]">
              <div className="flex items-baseline gap-3">
                <span
                  className="text-5xl font-extrabold tracking-tight tabular-nums leading-none"
                  style={{
                    color: scoreTone(latestQuickSession.result.overallScore),
                  }}
                >
                  {latestQuickSession.result.overallScore}
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Form Score / 100
                  </div>
                  <p className="text-sm font-medium text-white mt-0.5">
                    {latestQuickSession.result.coachSummary}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenFullBreakdown(latestQuickSession)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#17191D] hover:bg-[#262A31] border border-[#262A31] text-xs font-bold text-white whitespace-nowrap shrink-0"
              >
                Full 5-Frame Report
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 4 Sub-scores */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: 'Guard',
                  val: latestQuickSession.result.subScores.guardAndChin,
                },
                {
                  label: 'Hip Power',
                  val: latestQuickSession.result.subScores.hipPower,
                },
                {
                  label: 'Footwork',
                  val: latestQuickSession.result.subScores.footworkBalance,
                },
                {
                  label: 'Snap',
                  val: latestQuickSession.result.subScores.snapAndSpeed,
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-[#17191D] border border-[#262A31] rounded-xl px-3.5 py-2.5"
                >
                  <div className="text-[11px] text-[#9CA3AF]">{s.label}</div>
                  <div
                    className="text-xl font-extrabold tabular-nums mt-0.5"
                    style={{ color: scoreTone(s.val) }}
                  >
                    {s.val}
                  </div>
                </div>
              ))}
            </div>

            {/* 3 Exact Flaws + 1 Tomorrow Drill */}
            <div className="grid lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 grid sm:grid-cols-3 gap-3">
                {latestQuickSession.result.topFixes.slice(0, 3).map((fix, i) => (
                  <div
                    key={fix.title}
                    className="bg-[#17191D] border border-[#262A31] rounded-xl p-3.5 space-y-1.5"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#E63946] tabular-nums">
                      Flaw 0{i + 1}
                    </div>
                    <div className="text-xs font-bold text-white leading-snug">
                      {fix.title}
                    </div>
                    <div className="text-[11px] text-[#9CA3AF] leading-relaxed">
                      {fix.whyItMatters}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-4 bg-[#17191D] border border-[#22C55E]/35 rounded-xl p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#22C55E]">
                  <Dumbbell className="w-3.5 h-3.5" />
                  Tomorrow&apos;s Drill
                </div>
                <div className="text-sm font-bold text-white">
                  {latestQuickSession.result.tomorrowDrill.name}
                </div>
                <div className="text-[11px] text-[#F59E0B] font-semibold tabular-nums">
                  {latestQuickSession.result.tomorrowDrill.rounds}
                </div>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  {latestQuickSession.result.tomorrowDrill.instructions}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. 30-Move Curriculum Header + Progress Bar + Filter Pills */}
      <section className="space-y-5">
        <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-white">
                30 Boxing Fundamentals
              </h2>
              <p className="text-xs text-[#9CA3AF]">
                Tap any move to view 3-step mechanics, log 30×3 sets, and run a
                targeted AI form check.
              </p>
            </div>
            <div className="text-sm font-extrabold text-white tabular-nums">
              <span className="text-[#22C55E]">{masteredCount}</span> / 30 Moves
              Mastered
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-[#0E0F11] border border-[#262A31] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: masteredCount === 30 ? '#22C55E' : '#E63946',
              }}
            />
          </div>
        </div>

        {/* Interactive Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E63946] border-[#E63946] text-white'
                    : 'bg-[#17191D] border-[#262A31] text-[#9CA3AF] hover:text-white hover:border-[#3F4652]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* 30-Move Grid */}
        {filteredMoves.length === 0 ? (
          <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-10 text-center space-y-2">
            <div className="text-sm font-bold text-white">
              No completed moves yet
            </div>
            <p className="text-xs text-[#9CA3AF]">
              Open any move below, complete your 30×3 sets, and mark it mastered.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMoves.map((move) => {
              const rec = moveProgress[move.id];
              const mastered = Boolean(rec?.mastered);
              const setsDone = rec
                ? rec.completedSets.filter(Boolean).length
                : 0;
              const bestScore = rec?.bestScore;

              return (
                <button
                  key={move.id}
                  type="button"
                  onClick={() => onSelectMove(move)}
                  className={`group text-left bg-[#17191D] hover:bg-[#1E2126] border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                    mastered
                      ? 'border-[#22C55E]/45 hover:border-[#22C55E]'
                      : 'border-[#262A31] hover:border-[#E63946]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <BoxingPoseThumbnail
                      moveNumber={move.number}
                      stepIndex={move.number === 1 ? 0 : 1}
                      className="w-20 h-16 shrink-0"
                    />

                    <div className="flex flex-col items-end gap-1.5">
                      <span className="text-xs font-extrabold text-[#6B7280] tabular-nums">
                        {String(move.number).padStart(2, '0')}
                      </span>
                      {mastered ? (
                        <span className="w-6 h-6 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/45 text-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : setsDone > 0 ? (
                        <span className="text-[11px] font-bold text-[#F59E0B] tabular-nums">
                          {setsDone}/3 sets
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-bold text-white leading-snug group-hover:text-white">
                      {move.name}
                    </h3>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0E0F11] border border-[#262A31] text-[11px] font-semibold text-[#9CA3AF]">
                        {move.category}
                      </span>

                      {typeof bestScore === 'number' ? (
                        <span
                          className="text-xs font-extrabold tabular-nums"
                          style={{ color: scoreTone(bestScore) }}
                        >
                          AI {bestScore}
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-[#6B7280] group-hover:text-[#E63946] inline-flex items-center gap-0.5 transition-colors">
                          Open
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
