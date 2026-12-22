import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Search, Trash2, ChevronRight, X } from 'lucide-react';
import { CoachingSession } from '../../lib/cornerTypes';
import { SafeImage } from '../SafeImage';

interface HistoryViewProps {
  sessions: CoachingSession[];
  onOpenSession: (session: CoachingSession) => void;
  onDeleteSession: (sessionId: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function HistoryView({
  sessions,
  onOpenSession,
  onDeleteSession,
}: HistoryViewProps) {
  const [queryText, setQueryText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const boxingSessions = useMemo(
    () => sessions.filter((s) => s.discipline === 'Boxing'),
    [sessions]
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return boxingSessions.filter((s) => {
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.focus.toLowerCase().includes(q)
      );
    });
  }, [boxingSessions, queryText]);

  const chartData = useMemo(() => {
    return [...filtered]
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
      .map((s) => ({
        date: new Date(s.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        score: s.result.overallScore,
      }));
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#E63946] mb-1">
          Boxing Progress
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          History &amp; AI Scores
        </h1>
      </div>

      {/* Trend Chart */}
      <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white">Form Score Trend</h2>
          <span className="text-xs text-[#9CA3AF] tabular-nums">
            {filtered.length} session{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="h-52 w-full">
          {chartData.length >= 2 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#262A31" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="#6B7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[40, 100]} stroke="#6B7280" fontSize={11} tickLine={false} axisLine={false} />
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
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-[#6B7280]">
              Upload at least 2 boxing clips to chart your score climb.
            </div>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search boxing breakdowns by move or focus…"
          className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#17191D] border border-[#262A31] text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#E63946]"
        />
      </div>

      {/* Session List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-[#17191D] border border-[#262A31] rounded-2xl p-10 text-center text-sm text-[#9CA3AF]">
            No boxing sessions found yet.
          </div>
        ) : (
          filtered.map((s) => (
            <div
              key={s.id}
              className="bg-[#17191D] hover:bg-[#1E2126] border border-[#262A31] rounded-2xl p-4 flex items-center gap-4 transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenSession(s)}
                className="flex items-center gap-4 flex-1 min-w-0 text-left"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0E0F11] border border-[#262A31] shrink-0">
                  <SafeImage
                    src={s.frameImages[0] || ''}
                    alt={s.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#9CA3AF]">
                    <span className="text-[#E63946] uppercase">Boxing</span>
                    <span>·</span>
                    <span>{s.focus}</span>
                    <span>·</span>
                    <span>{formatDate(s.createdAt)}</span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                    {s.title}
                  </div>
                </div>
                <div className="text-right shrink-0 pr-1">
                  <div className="text-2xl font-extrabold text-white tabular-nums leading-none">
                    {s.result.overallScore}
                  </div>
                  <div className="text-[10px] font-semibold text-[#6B7280] mt-1">
                    SCORE
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0 hidden sm:block" />
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteId(s.id)}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#E63946] hover:bg-[#E63946]/10 transition-colors shrink-0"
                aria-label={`Delete ${s.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* In-Page Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteId(null)}
        >
          <div
            className="w-full max-w-sm bg-[#17191D] border border-[#262A31] rounded-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-extrabold text-white">
                Delete session?
              </h3>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="text-[#6B7280] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#9CA3AF] leading-relaxed">
              This removes the breakdown and score entry from your tracker. You
              cannot undo this action.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-full bg-[#1E2126] text-xs font-bold text-white hover:bg-[#262A31] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSession(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 rounded-full bg-[#E63946] hover:bg-[#C82836] text-xs font-bold text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
