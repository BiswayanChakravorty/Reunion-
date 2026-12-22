import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Upload,
  Flame,
  TrendingUp,
  ChevronRight,
  Calendar,
  Award,
} from 'lucide-react';
import { CoachingSession } from '../../lib/cornerTypes';
import { SafeImage } from '../SafeImage';

interface OverviewViewProps {
  userName: string;
  sessions: CoachingSession[];
  onAnalyzeNew: () => void;
  onOpenSession: (session: CoachingSession) => void;
  onOpenHistory: () => void;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function OverviewView({
  userName,
  sessions,
  onAnalyzeNew,
  onOpenSession,
  onOpenHistory,
}: OverviewViewProps) {
  const firstName = userName.split(' ')[0] || 'Fighter';

  const latest = sessions[0] || null;
  const chartData = useMemo(() => {
    return [...sessions]
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
      .slice(-8)
      .map((s) => ({
        date: formatShortDate(s.createdAt),
        score: s.result.overallScore,
        title: s.title,
      }));
  }, [sessions]);

  const weeklyCount = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return sessions.filter((s) => new Date(s.createdAt).getTime() >= weekAgo)
      .length;
  }, [sessions]);

  const delta = useMemo(() => {
    if (chartData.length < 2) return null;
    return chartData[chartData.length - 1].score - chartData[0].score;
  }, [chartData]);

  const streakDays = Math.min(Math.max(sessions.length, 1), 14);

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E63946] mb-1">
            Corner Dashboard
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Good work, {firstName}.
          </h1>
        </div>

        <button
          type="button"
          onClick={onAnalyzeNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#E63946] hover:bg-[#C82836] text-white text-sm font-bold transition-colors whitespace-nowrap"
        >
          <Upload className="w-4 h-4" />
          Analyze New Clip
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF] mb-2">
            <span>Current Form Score</span>
            <Award className="w-4 h-4 text-[#E63946]" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
              {latest ? latest.result.overallScore : '--'}
            </span>
            {delta !== null && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-bold tabular-nums ${
                  delta >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                {delta >= 0 ? `+${delta}` : delta}
              </span>
            )}
          </div>
          <p className="text-xs text-[#6B7280] mt-1.5">
            {latest ? latest.discipline : 'Upload first clip'}
          </p>
        </div>

        <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF] mb-2">
            <span>Sessions This Week</span>
            <Calendar className="w-4 h-4 text-[#9CA3AF]" />
          </div>
          <div className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
            {weeklyCount}
          </div>
          <p className="text-xs text-[#6B7280] mt-1.5">
            {sessions.length} total saved breakdowns
          </p>
        </div>

        <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF] mb-2">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-[#FBBF24]" />
          </div>
          <div className="text-4xl font-extrabold tracking-tight text-white tabular-nums">
            {streakDays}
            <span className="text-base font-semibold text-[#9CA3AF] ml-1">
              days
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-1.5">
            Stay sharp — 1 clip locks it in
          </p>
        </div>
      </div>

      {/* Mini Score Progression Chart */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-white">
              Score Progression
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Recent round form ratings (0–100)
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenHistory}
            className="text-xs font-semibold text-[#9CA3AF] hover:text-white inline-flex items-center gap-1 transition-colors"
          >
            Full history
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-56 w-full">
          {chartData.length >= 2 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#262A31" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#6B7280"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[40, 100]}
                  stroke="#6B7280"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E0F11',
                    borderColor: '#262A31',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F4F5F7',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#E63946"
                  strokeWidth={2.5}
                  dot={{ fill: '#E63946', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#E63946' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-[#6B7280]">
              Log at least 2 sessions to chart your score climb.
            </div>
          )}
        </div>
      </div>

      {/* Last Session Summary Card */}
      {latest && (
        <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#0E0F11] border border-[#262A31] shrink-0">
                <SafeImage
                  src={latest.frameImages[0] || ''}
                  alt={latest.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  <span>Last Session</span>
                  <span>·</span>
                  <span className="text-[#E63946]">{latest.discipline}</span>
                  <span>·</span>
                  <span>{formatShortDate(latest.createdAt)}</span>
                </div>
                <h3 className="text-lg font-bold text-white truncate mt-0.5">
                  {latest.title}
                </h3>
                <p className="text-sm text-[#9CA3AF] mt-1 leading-snug line-clamp-2">
                  {latest.result.coachSummary}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenSession(latest)}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E2126] hover:bg-[#262A31] border border-[#262A31] text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              Open Breakdown
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
