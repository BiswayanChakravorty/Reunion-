import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  Play,
  Pause,
  RotateCcw,
  Upload,
  Loader2,
  AlertCircle,
  Dumbbell,
  Volume2,
} from 'lucide-react';
import { BoxingMove } from '../../lib/boxingMoves';
import { MoveProgressRecord, defaultMoveRecord } from '../../lib/moveStore';
import { AnalysisResult, CoachingSession } from '../../lib/cornerTypes';
import { extractKeyframesFromVideo, ExtractedFrame } from '../../lib/videoFrames';
import { playRoundBell } from '../../lib/timerAudio';
import { BoxingDiagram, BoxingPoseThumbnail } from './BoxingDiagram';

interface MoveDetailViewProps {
  move: BoxingMove;
  prevMove: BoxingMove | null;
  nextMove: BoxingMove | null;
  record: MoveProgressRecord;
  onBack: () => void;
  onSelectMove: (move: BoxingMove) => void;
  onUpdateRecord: (updated: MoveProgressRecord) => void;
  onAnalysisSavedAsSession: (session: CoachingSession) => void;
}

function scoreColor(val: number): string {
  if (val >= 80) return '#22C55E';
  if (val >= 65) return '#F59E0B';
  return '#E63946';
}

export function MoveDetailView({
  move,
  prevMove,
  nextMove,
  record,
  onBack,
  onSelectMove,
  onUpdateRecord,
  onAnalysisSavedAsSession,
}: MoveDetailViewProps) {
  const safeRecord = record || defaultMoveRecord(move.id);

  // Built-in 60s Rest Timer
  const [restLeft, setRestLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Move-Specific AI Form Check
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setRestLeft(60);
    setTimerRunning(false);
    setFrames([]);
    setError(null);
    if (fileRef.current) fileRef.current.value = '';
  }, [move.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRestLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playRoundBell(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const toggleSet = (index: 0 | 1 | 2) => {
    const nextSets: [boolean, boolean, boolean] = [
      safeRecord.completedSets[0],
      safeRecord.completedSets[1],
      safeRecord.completedSets[2],
    ];
    nextSets[index] = !nextSets[index];
    const allDone = nextSets.every(Boolean);
    onUpdateRecord({
      ...safeRecord,
      moveId: move.id,
      completedSets: nextSets,
      mastered: safeRecord.mastered || allDone,
    });
    if (nextSets[index] && !allDone) {
      setRestLeft(60);
      setTimerRunning(true);
    }
  };

  const toggleMastered = () => {
    onUpdateRecord({
      ...safeRecord,
      moveId: move.id,
      mastered: !safeRecord.mastered,
    });
  };

  const handleUploadMoveClip = async (file: File) => {
    setError(null);
    setFrames([]);
    setExtracting(true);
    let extracted: ExtractedFrame[] = [];
    try {
      const res = await extractKeyframesFromVideo(file, 5);
      extracted = res.frames;
      setFrames(extracted);
    } catch (err) {
      setExtracting(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read that video clip. Try MP4 or WebM.'
      );
      return;
    }
    setExtracting(false);

    setAnalyzing(true);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frames: extracted.map((f) => ({
            data: f.data,
            mimeType: f.mimeType,
            timestamp: f.timestamp,
          })),
          discipline: 'Boxing',
          focus: move.category,
          level: 'Beginner',
          moveName: move.name,
        }),
      });
      const payload = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(
          payload?.error ||
            `Move analysis failed (${resp.status}). Check GEMINI_API_KEY configuration.`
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

      const bestScore =
        typeof safeRecord.bestScore === 'number'
          ? Math.max(safeRecord.bestScore, result.overallScore)
          : result.overallScore;

      onUpdateRecord({
        ...safeRecord,
        moveId: move.id,
        bestScore,
        lastAnalyzedAt: new Date().toISOString(),
        lastAnalysis: result,
      });

      onAnalysisSavedAsSession({
        id: `session-${Date.now()}`,
        title: `Move ${String(move.number).padStart(2, '0')}: ${move.name}`,
        createdAt: new Date().toISOString(),
        discipline: 'Boxing',
        focus:
          move.category === 'Footwork'
            ? 'Footwork'
            : move.name.toLowerCase().includes('hook')
            ? 'Hooks'
            : 'Jab/Cross',
        level: 'Beginner',
        frameImages: extracted.map((f) => f.data),
        result,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete form check for this move.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const lastAI = safeRecord.lastAnalysis;

  return (
    <div className="space-y-6">
      {/* Compact Navigation & Mastered Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#9CA3AF] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All 30 Moves
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={toggleMastered}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-colors whitespace-nowrap ${
              safeRecord.mastered
                ? 'bg-[#22C55E] border-[#22C55E] text-[#0E0F11]'
                : 'bg-[#17191D] border-[#262A31] text-white hover:border-[#22C55E]'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            {safeRecord.mastered ? 'Mastered' : 'Mark Move Mastered'}
          </button>

          <button
            type="button"
            disabled={!prevMove}
            onClick={() => prevMove && onSelectMove(prevMove)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#17191D] border border-[#262A31] text-xs font-semibold text-[#D1D5DB] hover:text-white disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={!nextMove}
            onClick={() => nextMove && onSelectMove(nextMove)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#17191D] border border-[#262A31] text-xs font-semibold text-[#D1D5DB] hover:text-white disabled:opacity-40 transition-colors"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1. TOP HERO CARD — Light #FAFAF8 Coaching Diagram matching exact reference image */}
      <BoxingDiagram move={move} />

      {/* Quick move summary line */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-sm text-[#9CA3AF] leading-relaxed max-w-2xl">
          {move.summary}
        </p>
        {typeof safeRecord.bestScore === 'number' && (
          <span
            className="text-sm font-extrabold tabular-nums"
            style={{ color: scoreColor(safeRecord.bestScore) }}
          >
            Best AI Score: {safeRecord.bestScore} / 100
          </span>
        )}
      </div>

      {/* 2. 3 STEPS TO PERFECT IT — Directly below hero card, each with mini #FAFAF8 stickman pose */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold text-white">
          3 Steps to Perfect It
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {move.steps.map((step, idx) => (
            <div
              key={step.number}
              className="bg-[#17191D] border border-[#262A31] rounded-2xl p-4 space-y-3.5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <BoxingPoseThumbnail
                  moveNumber={move.number}
                  stepIndex={idx as 0 | 1 | 2}
                  className="w-full h-32"
                />

                <div className="space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#E63946] tabular-nums">
                    Step {step.number}: {step.heading}
                  </div>
                  <div className="text-sm font-bold text-white">
                    {step.cue}
                  </div>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. WORKOUT PRESCRIPTION (30 Reps × 3 Sets) + 60s Rest Timer */}
      <section className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#262A31]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#22C55E]">
              <Dumbbell className="w-3.5 h-3.5" />
              Workout Prescription
            </div>
            <div className="text-2xl font-extrabold text-white tabular-nums">
              {move.prescription}
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#0E0F11] border border-[#262A31] rounded-2xl px-4 py-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                Rest Timer
              </div>
              <div
                className={`text-2xl font-extrabold tabular-nums leading-none mt-0.5 ${
                  restLeft === 0
                    ? 'text-[#22C55E]'
                    : restLeft <= 10
                    ? 'text-[#F59E0B]'
                    : 'text-white'
                }`}
              >
                0:{String(restLeft).padStart(2, '0')}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (restLeft === 0) setRestLeft(60);
                setTimerRunning((r) => !r);
              }}
              className="w-10 h-10 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white flex items-center justify-center transition-colors"
              aria-label={timerRunning ? 'Pause rest timer' : 'Start rest timer'}
            >
              {timerRunning ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setRestLeft(60);
              }}
              className="w-9 h-9 rounded-full bg-[#17191D] hover:bg-[#262A31] border border-[#262A31] text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
              aria-label="Reset rest timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => playRoundBell(false)}
              className="w-9 h-9 rounded-full bg-[#17191D] hover:bg-[#262A31] border border-[#262A31] text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
              aria-label="Test bell sound"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {([0, 1, 2] as const).map((idx) => {
            const done = safeRecord.completedSets[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleSet(idx)}
                className={`h-14 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                  done
                    ? 'bg-[#22C55E]/15 border-[#22C55E] text-[#22C55E]'
                    : 'bg-[#0E0F11] border-[#262A31] text-[#D1D5DB] hover:border-[#4B5563]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    done
                      ? 'bg-[#22C55E] border-[#22C55E] text-[#0E0F11]'
                      : 'border-[#4B5563]'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
                Set {idx + 1}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. UPLOAD 10-SEC CLIP FOR [MOVE NAME] */}
      <section className="bg-[#17191D] border border-[#262A31] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-white">
              Move-Specific AI Form Check
            </h2>
            <p className="text-xs sm:text-sm text-[#9CA3AF]">
              Checks:{' '}
              {move.focusChecklist.map((item, i) => (
                <React.Fragment key={item}>
                  {i > 0 && ' · '}
                  <span className="text-[#D1D5DB]">{item}</span>
                </React.Fragment>
              ))}
            </p>
          </div>

          <div className="shrink-0">
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUploadMoveClip(file);
              }}
            />
            <button
              type="button"
              disabled={extracting || analyzing}
              onClick={() => fileRef.current?.click()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#E63946] hover:bg-[#C82836] disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
            >
              {extracting || analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {extracting ? 'Extracting Frames…' : 'Scoring Move…'}
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload 10-Sec Clip for {move.name}
                </>
              )}
            </button>
          </div>
        </div>

        {(extracting || analyzing) && (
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
                      alt={`Key frame ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/80 text-white tabular-nums">
                      {f.timestamp}
                    </span>
                  </div>
                ))}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-[#E63946]/10 border border-[#E63946]/35 flex items-start gap-2.5 text-sm text-[#FCA5A5]">
            <AlertCircle className="w-4 h-4 text-[#E63946] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {lastAI && !analyzing && (
          <div className="bg-[#0E0F11] border border-[#262A31] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#262A31]">
              <div className="flex items-baseline gap-3">
                <span
                  className="text-4xl font-extrabold tabular-nums leading-none"
                  style={{ color: scoreColor(lastAI.overallScore) }}
                >
                  {lastAI.overallScore}
                </span>
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Latest AI Score ({move.name})
                  </div>
                  <p className="text-sm text-white mt-0.5">
                    {lastAI.coachSummary}
                  </p>
                </div>
              </div>
              {typeof safeRecord.bestScore === 'number' && (
                <div className="text-xs font-bold text-[#22C55E] tabular-nums">
                  Best: {safeRecord.bestScore} / 100
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              {lastAI.topFixes.slice(0, 3).map((fix, idx) => (
                <div
                  key={fix.title}
                  className="bg-[#17191D] border border-[#262A31] rounded-xl p-3.5 space-y-1.5"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#E63946] tabular-nums">
                    Flaw 0{idx + 1}
                  </div>
                  <div className="text-xs font-bold text-white leading-snug">
                    {fix.title}
                  </div>
                  <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                    {fix.whyItMatters}
                  </p>
                  <div className="text-[11px] font-bold text-[#F59E0B] pt-1">
                    &ldquo;{fix.cue}&rdquo;
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bottom Prev / Next Move Navigation */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {prevMove ? (
          <button
            type="button"
            onClick={() => onSelectMove(prevMove)}
            className="flex-1 sm:flex-none inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] text-left transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#9CA3AF] shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Previous Move
              </div>
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {String(prevMove.number).padStart(2, '0')}. {prevMove.name}
              </div>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextMove ? (
          <button
            type="button"
            onClick={() => onSelectMove(nextMove)}
            className="flex-1 sm:flex-none inline-flex items-center justify-end gap-2 px-5 py-3 rounded-xl bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] text-right transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Next Move
              </div>
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {String(nextMove.number).padStart(2, '0')}. {nextMove.name}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
