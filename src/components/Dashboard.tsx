import React, { useMemo, useState } from 'react';
import {
  Plus,
  Copy,
  Check,
  ArrowRight,
  CalendarPlus,
  Trash2,
  Share2,
  LogOut,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  MemoryDoc,
  MilestoneCategory,
  MilestoneDoc,
  RelationshipType,
  RoomDoc,
} from '../lib/types';
import {
  CATEGORY_LABELS,
  extractInviteCode,
  getInviteUrl,
  MAX_TEXT_LENGTH,
  RELATIONSHIP_LABELS,
} from '../lib/constants';
import {
  createMilestone,
  createRoomWithInvite,
  deleteMilestone,
  deleteRoom,
} from '../lib/dbService';
import { computeCountdown, downloadMilestoneIcs } from '../lib/ics';
import { formatDuration } from '../lib/storyCard';
import { SafeImage } from './SafeImage';
import { StoryCardModal } from './StoryCardModal';

interface DashboardProps {
  user: User;
  rooms: RoomDoc[];
  milestones: MilestoneDoc[];
  memories: MemoryDoc[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onOpenRoom: (room: RoomDoc) => void;
  onJoinWithCode: (code: string) => void;
  onSignOut: () => void;
}

export function Dashboard({
  user,
  rooms,
  milestones,
  memories,
  loading,
  onRefresh,
  onOpenRoom,
  onJoinWithCode,
  onSignOut,
}: DashboardProps) {
  const [tab, setTab] = useState<'rooms' | 'dates' | 'memories'>('rooms');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showNewRoom, setShowNewRoom] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinInput, setJoinInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [roomError, setRoomError] = useState('');

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = extractInviteCode(joinInput);
    if (!code || code.length < 6) {
      setJoinError('Please paste a valid invite link or room code.');
      return;
    }
    setJoinError('');
    setJoinInput('');
    setShowJoinModal(false);
    onJoinWithCode(code);
  };

  // Create Room Form
  const [roomTitle, setRoomTitle] = useState('');
  const [relationship, setRelationship] = useState<RelationshipType>('spouse');
  const [initDateTitle, setInitDateTitle] = useState('');
  const [initDateValue, setInitDateValue] = useState('');

  // Milestone Filter & Add Form
  const [dateFilter, setDateFilter] = useState<'all' | MilestoneCategory>('all');
  const [showAddDate, setShowAddDate] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [msCategory, setMsCategory] = useState<MilestoneCategory>('birthday');
  const [msRecurring, setMsRecurring] = useState(true);
  const [msNote, setMsNote] = useState('');
  const [msRoomId, setMsRoomId] = useState('');
  const [savingDate, setSavingDate] = useState(false);
  const [dateError, setDateError] = useState('');

  // Story modal for memories archive
  const [selectedMemory, setSelectedMemory] = useState<MemoryDoc | null>(null);

  const sortedMilestones = useMemo(() => {
    const filtered =
      dateFilter === 'all'
        ? milestones
        : milestones.filter((m) => m.category === dateFilter);
    return [...filtered].sort(
      (a, b) =>
        computeCountdown(a.date, a.recurringAnnual).daysRemaining -
        computeCountdown(b.date, b.recurringAnnual).daysRemaining
    );
  }, [milestones, dateFilter]);

  const upcomingSoon = useMemo(
    () =>
      sortedMilestones.filter((m) => {
        const d = computeCountdown(m.date, m.recurringAnnual).daysRemaining;
        return d >= 0 && d <= 14;
      }),
    [sortedMilestones]
  );

  const handleCopyInvite = async (room: RoomDoc) => {
    try {
      await navigator.clipboard.writeText(getInviteUrl(room.inviteCode));
      setCopiedId(room.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // silent fallback
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomTitle.trim()) {
      setRoomError('Please give your room a warm name.');
      return;
    }
    setCreatingRoom(true);
    setRoomError('');
    try {
      const { room } = await createRoomWithInvite(user, {
        title: roomTitle,
        relationship,
        initialMilestone:
          initDateTitle.trim() && initDateValue
            ? {
                title: initDateTitle,
                date: initDateValue,
                category: relationship === 'sibling' || relationship === 'family' ? 'birthday' : 'anniversary',
              }
            : undefined,
      });
      setRoomTitle('');
      setInitDateTitle('');
      setInitDateValue('');
      setShowNewRoom(false);
      await onRefresh();
      onOpenRoom(room);
    } catch (err) {
      setRoomError(
        err instanceof Error ? err.message : 'Could not create room.'
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim() || !msDate) {
      setDateError('Please add both a title and a date.');
      return;
    }
    setSavingDate(true);
    setDateError('');
    try {
      const targetRoom = rooms.find((r) => r.id === msRoomId);
      await createMilestone(user, {
        title: msTitle,
        date: msDate,
        category: msCategory,
        recurringAnnual: msRecurring,
        note: msNote,
        roomId: msRoomId || undefined,
        personLabel: targetRoom?.title,
      });
      setMsTitle('');
      setMsDate('');
      setMsNote('');
      setShowAddDate(false);
      await onRefresh();
    } catch (err) {
      setDateError(
        err instanceof Error ? err.message : 'Could not save reminder.'
      );
    } finally {
      setSavingDate(false);
    }
  };

  const handleDeleteRoom = async (room: RoomDoc) => {
    if (room.creatorId !== user.uid) return;
    await deleteRoom(room.id);
    await onRefresh();
  };

  const handleDeleteMilestone = async (m: MilestoneDoc) => {
    await deleteMilestone(user.uid, m);
    await onRefresh();
  };

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2A1E1C] flex flex-col">
      {/* Sanctuary Top Header */}
      <header className="sticky top-0 z-30 bg-[#FAF6F1]/95 backdrop-blur-md border-b border-[#E0D0C8]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <span className="font-display text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0">
            Reunion
          </span>

          <nav className="flex items-center gap-1 p-1 bg-[#E9DDD6] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('rooms')}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'rooms'
                  ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                  : 'text-[#6C5A55] hover:text-[#2A1E1C]'
              }`}
            >
              Rooms
            </button>
            <button
              type="button"
              onClick={() => setTab('dates')}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'dates'
                  ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                  : 'text-[#6C5A55] hover:text-[#2A1E1C]'
              }`}
            >
              Dates
            </button>
            <button
              type="button"
              onClick={() => setTab('memories')}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'memories'
                  ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                  : 'text-[#6C5A55] hover:text-[#2A1E1C]'
              }`}
            >
              Memories
            </button>
          </nav>

          <button
            type="button"
            onClick={onSignOut}
            className="text-xs sm:text-sm text-[#6C5A55] hover:text-[#2A1E1C] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-5 sm:px-8 py-10">
        {/* Welcome Line */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#965B67] mb-1">
              Welcome back, {user.displayName?.split(' ')[0] || 'friend'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#2A1E1C]">
              {tab === 'rooms'
                ? 'Your private rooms'
                : tab === 'dates'
                ? 'Birthdays & anniversaries'
                : 'Completed memories'}
            </h1>
          </div>

          {tab === 'rooms' && (
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setShowJoinModal(true)}
                className="px-4 py-2.5 border border-[#E0D0C8] bg-white text-[#2A1E1C] text-xs sm:text-sm font-medium rounded-lg hover:bg-[#F2E9E4] transition-colors whitespace-nowrap"
              >
                Join with Code
              </button>
              <button
                type="button"
                onClick={() => setShowNewRoom(true)}
                className="px-5 py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-xs sm:text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Create Room</span>
              </button>
            </div>
          )}

          {tab === 'dates' && (
            <div className="flex flex-wrap items-center gap-2">
              {sortedMilestones.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    downloadMilestoneIcs(sortedMilestones, 'reunion-reminders.ics')
                  }
                  className="px-4 py-2.5 border border-[#E0D0C8] bg-white text-[#2A1E1C] text-xs font-medium rounded-lg hover:bg-[#F2E9E4] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Export All .ics</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddDate((v) => !v)}
                className="px-5 py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-xs sm:text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Date</span>
              </button>
            </div>
          )}
        </div>

        {/* Upcoming within 14 days gentle banner on Rooms or Dates */}
        {tab === 'rooms' && upcomingSoon.length > 0 && (
          <div className="mb-8 bg-[#EBD8DC]/45 border border-[#E0D0C8] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#965B67] mb-0.5">Coming up soon</p>
              <p className="text-sm text-[#2A1E1C]">
                {upcomingSoon[0].title} ·{' '}
                <span className="font-mono tabular-nums">
                  {computeCountdown(
                    upcomingSoon[0].date,
                    upcomingSoon[0].recurringAnnual
                  ).isToday
                    ? 'Today'
                    : `${
                        computeCountdown(
                          upcomingSoon[0].date,
                          upcomingSoon[0].recurringAnnual
                        ).daysRemaining
                      } days away`}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab('dates')}
              className="text-xs font-medium text-[#2A1E1C] underline underline-offset-4 decoration-[#B97E8A] whitespace-nowrap"
            >
              View all reminders
            </button>
          </div>
        )}

        {/* TAB 1: ROOMS */}
        {tab === 'rooms' && (
          <>
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-52 rounded-2xl bg-[#F2E9E4] border border-[#E0D0C8] animate-pulse"
                  />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-10 text-center max-w-xl mx-auto">
                <h2 className="font-display text-2xl text-[#2A1E1C] mb-2">
                  Open your first private room
                </h2>
                <p className="text-sm text-[#4A3B37] leading-relaxed mb-6">
                  Name a room for your spouse, partner, brother, or sister.
                  Reunion creates a private invite link you can send over
                  WhatsApp or iMessage in seconds.
                </p>
                <button
                  type="button"
                  onClick={() => setShowNewRoom(true)}
                  className="px-6 py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Your First Room</span>
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map((room) => {
                  const members = Object.values(room.memberNames);
                  return (
                    <div
                      key={room.id}
                      className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl overflow-hidden flex flex-col"
                    >
                      {room.lastMemoryThumb && (
                        <div className="aspect-[16/9] overflow-hidden border-b border-[#E0D0C8]">
                          <SafeImage
                            src={room.lastMemoryThumb}
                            alt={room.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col">
                        <p className="text-xs text-[#965B67] mb-1">
                          {RELATIONSHIP_LABELS[room.relationship]} ·{' '}
                          {room.memberIds.length === 2 ? 'Paired' : 'Invite pending'}
                        </p>
                        <h2 className="font-display text-2xl text-[#2A1E1C] leading-tight mb-1.5">
                          {room.title}
                        </h2>
                        <p className="text-xs text-[#6C5A55] mb-6">
                          {members.join(' & ')}
                          {room.memberIds.length === 1 && (
                            <>
                              {' '}
                              · Code{' '}
                              <span className="font-mono text-[#2A1E1C]">
                                {room.inviteCode}
                              </span>
                            </>
                          )}
                        </p>

                        <div className="mt-auto flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenRoom(room)}
                            className="flex-1 py-2.5 px-4 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                          >
                            <span>Open Room</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyInvite(room)}
                            className="p-2.5 border border-[#E0D0C8] bg-white text-[#2A1E1C] rounded-lg hover:bg-[#FAF6F1] transition-colors"
                            aria-label="Copy invite link"
                            title="Copy invite link"
                          >
                            {copiedId === room.id ? (
                              <Check className="w-4 h-4 text-[#965B67]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          {room.creatorId === user.uid && (
                            <button
                              type="button"
                              onClick={() => handleDeleteRoom(room)}
                              className="p-2.5 border border-[#E0D0C8] bg-white text-[#6C5A55] hover:text-[#965B67] rounded-lg transition-colors"
                              aria-label="Delete room"
                              title="Delete room"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* TAB 2: DATES & REMINDERS */}
        {tab === 'dates' && (
          <div className="space-y-6">
            {/* Inline add reminder form */}
            {showAddDate && (
              <form
                onSubmit={handleAddMilestone}
                className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl text-[#2A1E1C]">
                    Save an important date
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddDate(false)}
                    className="p-1 text-[#6C5A55] hover:text-[#2A1E1C]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    value={msTitle}
                    onChange={(e) =>
                      setMsTitle(e.target.value.slice(0, MAX_TEXT_LENGTH.milestoneTitle))
                    }
                    placeholder="e.g., Sister's Birthday"
                    className="rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm focus:border-[#965B67] focus:outline-none"
                  />
                  <input
                    type="date"
                    required
                    value={msDate}
                    onChange={(e) => setMsDate(e.target.value)}
                    className="rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm focus:border-[#965B67] focus:outline-none"
                  />
                  <select
                    value={msCategory}
                    onChange={(e) =>
                      setMsCategory(e.target.value as MilestoneCategory)
                    }
                    className="rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm focus:border-[#965B67] focus:outline-none"
                  >
                    <option value="birthday">Birthday</option>
                    <option value="anniversary">Anniversary</option>
                    <option value="milestone">Milestone</option>
                    <option value="family">Family Date</option>
                  </select>
                  <select
                    value={msRoomId}
                    onChange={(e) => setMsRoomId(e.target.value)}
                    className="rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm focus:border-[#965B67] focus:outline-none"
                  >
                    <option value="">Personal reminder</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Share with: {r.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-12 gap-4 items-center">
                  <input
                    type="text"
                    value={msNote}
                    onChange={(e) =>
                      setMsNote(e.target.value.slice(0, MAX_TEXT_LENGTH.milestoneNote))
                    }
                    placeholder="Optional note or puzzle photo idea"
                    className="sm:col-span-8 rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm focus:border-[#965B67] focus:outline-none"
                  />
                  <label className="sm:col-span-4 inline-flex items-center gap-2 text-xs text-[#4A3B37] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={msRecurring}
                      onChange={(e) => setMsRecurring(e.target.checked)}
                      className="accent-[#965B67]"
                    />
                    <span>Repeat every year</span>
                  </label>
                </div>

                {dateError && (
                  <p className="text-xs text-[#965B67]">{dateError}</p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddDate(false)}
                    className="px-4 py-2 text-xs text-[#6C5A55] hover:text-[#2A1E1C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingDate}
                    className="px-5 py-2 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors disabled:opacity-60"
                  >
                    {savingDate ? 'Saving...' : 'Save Reminder'}
                  </button>
                </div>
              </form>
            )}

            {/* Category filter bar */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9DDD6] rounded-lg w-fit">
              {(['all', 'anniversary', 'birthday', 'milestone', 'family'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDateFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      dateFilter === cat
                        ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                        : 'text-[#6C5A55] hover:text-[#2A1E1C]'
                    }`}
                  >
                    {cat === 'all' ? 'All Dates' : CATEGORY_LABELS[cat]}
                  </button>
                )
              )}
            </div>

            {sortedMilestones.length === 0 ? (
              <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-10 text-center">
                <p className="font-display text-xl text-[#2A1E1C] mb-2">
                  No saved dates yet
                </p>
                <p className="text-sm text-[#4A3B37] mb-5">
                  Add a birthday or anniversary to track live countdowns and
                  export calendar reminders.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddDate(true)}
                  className="px-5 py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg"
                >
                  Add First Date
                </button>
              </div>
            ) : (
              <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl divide-y divide-[#E0D0C8]">
                {sortedMilestones.map((item) => {
                  const cd = computeCountdown(item.date, item.recurringAnnual);
                  return (
                    <div
                      key={`${item.scope}-${item.id}`}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-xl text-[#2A1E1C]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#6C5A55] mt-0.5">
                          {CATEGORY_LABELS[item.category]} · {cd.formattedDate}
                          {item.personLabel ? ` · ${item.personLabel}` : ''}
                          {item.recurringAnnual ? ' · Yearly' : ''}
                          {cd.yearsTurning ? ` · Year ${cd.yearsTurning}` : ''}
                        </p>
                        {item.note && (
                          <p className="text-xs text-[#4A3B37] mt-1.5">
                            {item.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono tabular-nums text-sm text-[#965B67] whitespace-nowrap">
                          {cd.isToday
                            ? 'Today'
                            : cd.daysRemaining < 0
                            ? `${Math.abs(cd.daysRemaining)}d ago`
                            : `${cd.daysRemaining} days left`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            downloadMilestoneIcs(
                              [item],
                              `reunion-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
                            )
                          }
                          className="p-2 rounded-lg border border-[#E0D0C8] bg-white text-[#4A3B37] hover:text-[#2A1E1C]"
                          title="Export .ics calendar alert"
                          aria-label="Export calendar reminder"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMilestone(item)}
                          className="p-2 rounded-lg border border-[#E0D0C8] bg-white text-[#6C5A55] hover:text-[#965B67]"
                          title="Delete reminder"
                          aria-label="Delete reminder"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPLETED MEMORIES */}
        {tab === 'memories' && (
          <>
            {memories.length === 0 ? (
              <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-10 text-center max-w-xl mx-auto">
                <h2 className="font-display text-2xl text-[#2A1E1C] mb-2">
                  Your memory gallery starts here
                </h2>
                <p className="text-sm text-[#4A3B37] leading-relaxed">
                  Every time you complete a photo puzzle inside a room, it is
                  saved here so you can re-download your 9:16 Instagram and
                  Facebook story poster whenever you like.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {memories.map((mem) => (
                  <div
                    key={mem.id}
                    className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-square overflow-hidden border-b border-[#E0D0C8]">
                      <SafeImage
                        src={mem.thumbDataUrl}
                        alt={mem.photoTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-display text-xl text-[#2A1E1C] truncate">
                        {mem.photoTitle}
                      </h3>
                      <p className="text-xs text-[#6C5A55] font-mono tabular-nums mt-1 mb-4">
                        {mem.gridSize * mem.gridSize} pieces ·{' '}
                        {formatDuration(mem.durationSeconds)} · {mem.moves} swaps
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedMemory(mem)}
                        className="mt-auto w-full py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Open 9:16 Story Card</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Create Room Modal */}
      {showNewRoom && (
        <div
          className="fixed inset-0 z-50 bg-[#2A1E1C]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create a new Reunion room"
        >
          <form
            onSubmit={handleCreateRoom}
            className="bg-[#FAF6F1] border border-[#E0D0C8] rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-[#2A1E1C]">
                  Create a private room
                </h2>
                <p className="text-xs text-[#6C5A55] mt-1">
                  You will receive a shareable link right away.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewRoom(false)}
                className="p-1 text-[#6C5A55] hover:text-[#2A1E1C]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3B37] mb-1.5">
                Room name
              </label>
              <input
                type="text"
                required
                value={roomTitle}
                onChange={(e) =>
                  setRoomTitle(e.target.value.slice(0, MAX_TEXT_LENGTH.roomTitle))
                }
                placeholder="e.g., London & Mumbai, Sunday with Didi"
                className="w-full rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm text-[#2A1E1C] focus:border-[#965B67] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3B37] mb-1.5">
                Who is this room for?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['spouse', 'partner', 'sibling', 'family'] as RelationshipType[]).map(
                  (rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setRelationship(rel)}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                        relationship === rel
                          ? 'bg-[#EBD8DC]/70 border-[#965B67] text-[#2A1E1C]'
                          : 'bg-white border-[#E0D0C8] text-[#4A3B37] hover:bg-[#F2E9E4]'
                      }`}
                    >
                      {RELATIONSHIP_LABELS[rel]}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E0D0C8]">
              <p className="text-xs text-[#6C5A55] mb-2">
                Optional: save an anniversary or birthday
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={initDateTitle}
                  onChange={(e) =>
                    setInitDateTitle(
                      e.target.value.slice(0, MAX_TEXT_LENGTH.milestoneTitle)
                    )
                  }
                  placeholder="Anniversary"
                  className="rounded-lg bg-white border border-[#E0D0C8] px-3 py-2 text-xs focus:border-[#965B67] focus:outline-none"
                />
                <input
                  type="date"
                  value={initDateValue}
                  onChange={(e) => setInitDateValue(e.target.value)}
                  className="rounded-lg bg-white border border-[#E0D0C8] px-3 py-2 text-xs focus:border-[#965B67] focus:outline-none"
                />
              </div>
            </div>

            {roomError && (
              <p className="text-xs text-[#965B67]">{roomError}</p>
            )}

            <button
              type="submit"
              disabled={creatingRoom}
              className="w-full py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors disabled:opacity-60"
            >
              {creatingRoom ? 'Creating room...' : 'Create Room & Get Invite Link'}
            </button>
          </form>
        </div>
      )}

      {/* Join with Invite Code Modal */}
      {showJoinModal && (
        <div
          className="fixed inset-0 z-50 bg-[#2A1E1C]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Join a room with an invite code"
        >
          <form
            onSubmit={handleJoinSubmit}
            className="bg-[#FAF6F1] border border-[#E0D0C8] rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-[#2A1E1C]">
                  Join a private room
                </h2>
                <p className="text-xs text-[#6C5A55] mt-1">
                  Paste the invite code or full link your loved one shared.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                className="p-1 text-[#6C5A55] hover:text-[#2A1E1C]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A3B37] mb-1.5">
                Invite code or link
              </label>
              <input
                type="text"
                required
                value={joinInput}
                onChange={(e) => {
                  setJoinInput(e.target.value);
                  setJoinError('');
                }}
                placeholder="e.g., M8K4R9TX2Q"
                className="w-full rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm font-mono text-[#2A1E1C] focus:border-[#965B67] focus:outline-none"
              />
            </div>

            {joinError && (
              <p className="text-xs text-[#965B67]">{joinError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors"
            >
              Find Invitation
            </button>
          </form>
        </div>
      )}

      {/* Re-open story composer from Memories tab */}
      {selectedMemory && (
        <StoryCardModal
          open={Boolean(selectedMemory)}
          onClose={() => setSelectedMemory(null)}
          imageSrc={selectedMemory.thumbDataUrl}
          photoTitle={selectedMemory.photoTitle}
          participants={selectedMemory.participants}
          relationship={selectedMemory.relationship}
          gridSize={selectedMemory.gridSize}
          durationSeconds={selectedMemory.durationSeconds}
          moves={selectedMemory.moves}
          initialCaption={selectedMemory.caption}
        />
      )}
    </div>
  );
}
