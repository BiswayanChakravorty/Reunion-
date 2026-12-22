import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, Dumbbell } from 'lucide-react';
import { DRILL_LIBRARY } from '../../lib/config';
import { WeaknessCategory } from '../../lib/cornerTypes';
import { playRoundBell, playWarningClapper } from '../../lib/timerAudio';

const CATEGORIES: ('All' | WeaknessCategory)[] = [
  'All',
  'Guard',
  'Power',
  'Footwork',
  'Defense',
];

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function DrillsTimerView() {
  // Round Timer State
  const [roundDuration, setRoundDuration] = useState(180); // 3 min default
  const [restDuration, setRestDuration] = useState(60); // 60s default
  const [totalRounds, setTotalRounds] = useState(3);
  const [currentRound, setCurrentRound] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);

  // Drill Filter
  const [category, setCategory] = useState<'All' | WeaknessCategory>('All');
  const lastWarnedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (phase === 'work' && prev === 11) {
          const mark = `${currentRound}-warn`;
          if (lastWarnedRef.current !== mark) {
            lastWarnedRef.current = mark;
            playWarningClapper();
          }
        }
        if (prev <= 1) {
          if (phase === 'work') {
            if (currentRound >= totalRounds) {
              playRoundBell(true);
              setRunning(false);
              return 0;
            }
            playRoundBell(true);
            setPhase('rest');
            return restDuration;
          } else {
            playRoundBell(false);
            setPhase('work');
            setCurrentRound((r) => r + 1);
            return roundDuration;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, currentRound, totalRounds, roundDuration, restDuration]);

  const handleToggleRun = () => {
    if (!running) {
      if (secondsLeft === 0) {
        setCurrentRound(1);
        setPhase('work');
        setSecondsLeft(roundDuration);
      }
      if (secondsLeft === roundDuration && phase === 'work' && currentRound === 1) {
        playRoundBell(false);
      }
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    setPhase('work');
    setCurrentRound(1);
    setSecondsLeft(roundDuration);
    lastWarnedRef.current = null;
  };

  const setPresetRound = (sec: number) => {
    setRunning(false);
    setRoundDuration(sec);
    setPhase('work');
    setCurrentRound(1);
    setSecondsLeft(sec);
  };

  const setPresetRest = (sec: number) => {
    setRestDuration(sec);
    if (phase === 'rest' && !running) {
      setSecondsLeft(sec);
    }
  };

  const boxingDrills = DRILL_LIBRARY.filter(
    (d) => d.discipline === 'Boxing' || d.discipline === 'Both'
  );
  const filteredDrills =
    category === 'All'
      ? boxingDrills
      : boxingDrills.filter((d) => d.weakness === category);

  const isWarning = phase === 'work' && secondsLeft <= 10 && secondsLeft > 0;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E63946] mb-1">
          Gym Floor Toolkit
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Drills &amp; Round Timer
        </h1>
      </div>

      {/* Round Timer Module */}
      <div
        className={`bg-[#17191D] border rounded-2xl p-6 sm:p-8 transition-colors ${
          isWarning
            ? 'border-[#FBBF24]'
            : phase === 'rest'
            ? 'border-[#4ADE80]/60'
            : running
            ? 'border-[#E63946]'
            : 'border-[#262A31]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#262A31]">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
              <span
                className={
                  phase === 'rest'
                    ? 'text-[#4ADE80]'
                    : isWarning
                    ? 'text-[#FBBF24]'
                    : 'text-[#E63946]'
                }
              >
                {phase === 'rest' ? 'Rest Interval' : isWarning ? 'Last 10 Seconds' : 'Work Round'}
              </span>
              <span className="text-[#6B7280]">·</span>
              <span className="text-[#9CA3AF] tabular-nums">
                Round {currentRound} of {totalRounds}
              </span>
            </div>
            <div className="text-6xl sm:text-7xl font-extrabold tracking-tight text-white tabular-nums mt-2 leading-none">
              {formatClock(secondsLeft)}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRun}
              className="h-13 px-7 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              {running ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  {secondsLeft === 0 ? 'Restart' : 'Start'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="h-13 w-13 rounded-full bg-[#1E2126] hover:bg-[#262A31] border border-[#262A31] text-white flex items-center justify-center transition-colors"
              aria-label="Reset round timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => playRoundBell(false)}
              className="h-13 w-13 rounded-full bg-[#1E2126] hover:bg-[#262A31] border border-[#262A31] text-[#9CA3AF] hover:text-white flex items-center justify-center transition-colors"
              title="Test gym bell audio"
              aria-label="Test bell sound"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Presets */}
        <div className="grid sm:grid-cols-3 gap-4 pt-5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
              Round Length
            </div>
            <div className="flex gap-2">
              {[
                { label: '2 min', sec: 120 },
                { label: '3 min', sec: 180 },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  onClick={() => setPresetRound(opt.sec)}
                  className={`flex-1 py-2 rounded-full text-xs font-bold border transition-colors ${
                    roundDuration === opt.sec
                      ? 'bg-[#1E2126] border-[#E63946] text-white'
                      : 'bg-[#0E0F11] border-[#262A31] text-[#9CA3AF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
              Rest Length
            </div>
            <div className="flex gap-2">
              {[
                { label: '30s', sec: 30 },
                { label: '60s', sec: 60 },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  onClick={() => setPresetRest(opt.sec)}
                  className={`flex-1 py-2 rounded-full text-xs font-bold border transition-colors ${
                    restDuration === opt.sec
                      ? 'bg-[#1E2126] border-[#E63946] text-white'
                      : 'bg-[#0E0F11] border-[#262A31] text-[#9CA3AF]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
              Total Rounds
            </div>
            <div className="flex gap-2">
              {[3, 5, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setTotalRounds(n);
                    if (currentRound > n) setCurrentRound(1);
                  }}
                  className={`flex-1 py-2 rounded-full text-xs font-bold border tabular-nums transition-colors ${
                    totalRounds === n
                      ? 'bg-[#1E2126] border-[#E63946] text-white'
                      : 'bg-[#0E0F11] border-[#262A31] text-[#9CA3AF]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Curated Drill Library */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-[#E63946]" />
            <h2 className="text-lg font-bold text-white">Drill Library</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  category === c
                    ? 'bg-[#E63946] border-[#E63946] text-white'
                    : 'bg-[#17191D] border-[#262A31] text-[#9CA3AF] hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredDrills.map((drill) => (
            <div
              key={drill.id}
              className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    {drill.discipline} · {drill.weakness}
                  </div>
                  <h3 className="text-base font-bold text-white mt-0.5">
                    {drill.name}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-[#9CA3AF] tabular-nums shrink-0">
                  {drill.durationLabel}
                </span>
              </div>

              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                {drill.instructions}
              </p>

              <div className="pt-2 border-t border-[#262A31] flex items-center justify-between text-xs">
                <span className="text-[#6B7280] tabular-nums">
                  {drill.rounds}
                </span>
                <span className="font-bold text-[#E63946]">
                  &ldquo;{drill.cue}&rdquo;
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
