import React, { useRef, useState } from 'react';
import {
  Upload,
  Film,
  Sparkles,
  AlertCircle,
  Loader2,
  Play,
  X,
} from 'lucide-react';
import {
  AnalysisResult,
  CoachingSession,
  Discipline,
  FocusArea,
  SkillLevel,
} from '../../lib/cornerTypes';
import { SAMPLE_SESSIONS } from '../../lib/config';
import {
  ExtractedFrame,
  extractKeyframesFromVideo,
} from '../../lib/videoFrames';
import { SafeImage } from '../SafeImage';

interface AnalyzeViewProps {
  defaultDiscipline: Discipline;
  onAnalysisComplete: (session: CoachingSession) => void;
  onLoadSample: (session: CoachingSession) => void;
}

const DISCIPLINES: Discipline[] = ['Boxing', 'Muay Thai'];
const FOCUS_AREAS: FocusArea[] = [
  'Jab/Cross',
  'Hooks',
  'Kicks',
  'Footwork',
  'General',
];
const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Fighter'];

export function AnalyzeView({
  defaultDiscipline,
  onAnalysisComplete,
  onLoadSample,
}: AnalyzeViewProps) {
  const [discipline, setDiscipline] = useState<Discipline>(defaultDiscipline);
  const [focus, setFocus] = useState<FocusArea>('Jab/Cross');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [dragActive, setDragActive] = useState(false);

  const [fileName, setFileName] = useState<string | null>(null);
  const [clipDuration, setClipDuration] = useState<number | null>(null);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setFrames([]);
    setFileName(file.name);
    setExtracting(true);
    try {
      const { frames: extracted, duration } = await extractKeyframesFromVideo(
        file,
        5
      );
      setFrames(extracted);
      setClipDuration(duration);
    } catch (err) {
      setFileName(null);
      setClipDuration(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Could not extract frames from that clip.'
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const clearClip = () => {
    setFileName(null);
    setClipDuration(null);
    setFrames([]);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (frames.length === 0) return;
    setError(null);
    setAnalyzing(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frames: frames.map((f) => ({
            data: f.data,
            mimeType: f.mimeType,
            timestamp: f.timestamp,
          })),
          discipline,
          focus,
          level,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          payload?.error ||
            `Analysis request failed (${res.status}). Check server configuration.`
        );
      }

      const result = (payload?.result ?? payload) as AnalysisResult;
      if (
        !result ||
        typeof result.overallScore !== 'number' ||
        !Array.isArray(result.frameMoments)
      ) {
        throw new Error(
          'Received an unexpected response from the analysis server. Please try again.'
        );
      }
      const session: CoachingSession = {
        id: `session-${Date.now()}`,
        title: `${discipline} · ${focus}`,
        createdAt: new Date().toISOString(),
        discipline,
        focus,
        level,
        frameImages: frames.map((f) => f.data),
        result,
      };
      onAnalysisComplete(session);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete form analysis. Please try again.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E63946] mb-1">
          Video Breakdown
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Analyze a round clip
        </h1>
        <p className="text-sm text-[#9CA3AF] mt-1">
          Upload a 10–30 second MP4, MOV, or WebM clip. Five keyframes are
          extracted locally in your browser.
        </p>
      </div>

      {/* Controls Card */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="grid md:grid-cols-3 gap-5">
          {/* Discipline */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2">
              Discipline
            </div>
            <div className="flex gap-2">
              {DISCIPLINES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiscipline(d)}
                  className={`flex-1 py-2.5 rounded-full text-xs font-bold border transition-colors ${
                    discipline === d
                      ? 'bg-[#E63946] border-[#E63946] text-white'
                      : 'bg-[#0E0F11] border-[#262A31] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Skill Level */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2">
              Experience
            </div>
            <div className="flex gap-1.5">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLevel(l)}
                  className={`flex-1 py-2.5 px-2 rounded-full text-[11px] font-bold border transition-colors ${
                    level === l
                      ? 'bg-[#1E2126] border-[#E63946] text-white'
                      : 'bg-[#0E0F11] border-[#262A31] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Focus Area */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] mb-2">
              Focus
            </div>
            <select
              value={focus}
              onChange={(e) => setFocus(e.target.value as FocusArea)}
              className="w-full h-[38px] px-3.5 rounded-full bg-[#0E0F11] border border-[#262A31] text-xs font-semibold text-white focus:outline-none focus:border-[#E63946]"
            >
              {FOCUS_AREAS.map((f) => (
                <option key={f} value={f} className="bg-[#0E0F11]">
                  {f}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
            dragActive
              ? 'border-[#E63946] bg-[#E63946]/5'
              : 'border-[#262A31] bg-[#0E0F11]/60 hover:border-[#3F4652]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />

          <div className="w-12 h-12 rounded-2xl bg-[#1E2126] border border-[#262A31] flex items-center justify-center mx-auto mb-3">
            <Film className="w-5 h-5 text-[#E63946]" />
          </div>

          {fileName ? (
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-white">
                <span className="truncate max-w-[260px]">{fileName}</span>
                <button
                  type="button"
                  onClick={clearClip}
                  className="text-[#6B7280] hover:text-white"
                  aria-label="Remove video clip"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {clipDuration && (
                <p className="text-xs text-[#9CA3AF] tabular-nums">
                  Duration: {clipDuration.toFixed(1)}s · 5 keyframes ready
                </p>
              )}
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-white">
                Drop your bag or shadowboxing clip here
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                MP4, MOV, or WebM · Max 30 seconds · Best side-45° camera angle
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E2126] hover:bg-[#262A31] border border-[#262A31] text-xs font-bold text-white transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Choose Video File
              </button>
            </>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/35 flex items-start gap-2.5 text-sm text-[#FCA5A5]">
            <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
            <div className="leading-snug">{error}</div>
          </div>
        )}

        {/* Frame Extraction Strip */}
        {(extracting || frames.length > 0) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#9CA3AF]">
              <span>
                {extracting
                  ? 'Extracting 5 evenly spaced keyframes…'
                  : 'Extracted keyframes sent to CornerAI Vision'}
              </span>
              <span className="tabular-nums text-[#E63946]">
                {extracting ? 'Processing' : `${frames.length} / 5`}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {extracting
                ? Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-[4/5] rounded-xl skeleton-shimmer border border-[#262A31]"
                    />
                  ))
                : frames.map((frame, i) => (
                    <div
                      key={`${frame.timestamp}-${i}`}
                      className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#0E0F11] border border-[#262A31]"
                    >
                      <img
                        src={frame.data}
                        alt={`Keyframe ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white tabular-nums">
                        {frame.timestamp}
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        )}

        {/* Analyzing Skeleton Feedback */}
        {analyzing && (
          <div className="rounded-xl bg-[#0E0F11] border border-[#262A31] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Loader2 className="w-4 h-4 text-[#E63946] animate-spin" />
              Scoring guard, hip torque, balance, and snap…
            </div>
            <div className="h-2 rounded-full skeleton-shimmer" />
            <div className="h-2 w-3/4 rounded-full skeleton-shimmer" />
          </div>
        )}

        {/* Primary Analyze Action */}
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={frames.length === 0 || extracting || analyzing}
          className="w-full h-13 rounded-full bg-[#E63946] hover:bg-[#C82836] disabled:bg-[#262A31] disabled:text-[#6B7280] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-colors"
        >
          {analyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing Form…
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Analyze Form
            </>
          )}
        </button>
      </div>

      {/* 3 Instant Sample Sessions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">
            Try an instant sample breakdown
          </h2>
          <span className="text-xs text-[#6B7280]">No clip required</span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {SAMPLE_SESSIONS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onLoadSample(sample)}
              className="group bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] hover:border-[#E63946]/60 rounded-2xl p-3.5 text-left transition-colors"
            >
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#0E0F11] mb-3">
                <SafeImage
                  src={sample.frameImages[1] || sample.frameImages[0]}
                  alt={sample.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/80 text-xs font-extrabold text-white tabular-nums">
                  {sample.result.overallScore}
                </div>
                <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 text-[11px] font-bold text-white">
                  <Play className="w-3 h-3 fill-white" />
                  {sample.discipline}
                </div>
              </div>
              <div className="text-sm font-bold text-white truncate">
                {sample.title}
              </div>
              <div className="text-xs text-[#9CA3AF] mt-0.5">
                {sample.focus} · {sample.level}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
