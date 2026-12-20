import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  Upload,
  Eye,
  EyeOff,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
  CalendarPlus,
} from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  GridSize,
  MemoryDoc,
  MilestoneDoc,
  PuzzleStateDoc,
  RoomDoc,
} from '../lib/types';
import {
  DEFAULT_PUZZLE_SAMPLES,
  getInviteUrl,
  isPrivateDevPreview,
  MAX_TEXT_LENGTH,
  RELATIONSHIP_LABELS,
} from '../lib/constants';
import {
  compressImageFile,
  createThumbFromUrl,
  playSnapSound,
} from '../lib/media';
import {
  countSolvedPieces,
  isPuzzleSolved,
} from '../lib/puzzle';
import {
  loadRoomMemories,
  loadRoomPhoto,
  pushPuzzleMove,
  recordCompletedMemory,
  savePuzzlePhotoAndStart,
} from '../lib/dbService';
import { formatDuration } from '../lib/storyCard';
import { computeCountdown, downloadMilestoneIcs } from '../lib/ics';
import { PuzzleBoard } from './PuzzleBoard';
import { VideoCallRail } from './VideoCallRail';
import { StoryCardModal } from './StoryCardModal';
import { SafeImage } from './SafeImage';

interface LiveRoomProps {
  room: RoomDoc;
  user: User;
  milestones: MilestoneDoc[];
  onBack: () => void;
  onRoomUpdated: () => void;
}

export function LiveRoom({
  room,
  user,
  milestones,
  onBack,
  onRoomUpdated,
}: LiveRoomProps) {
  const [puzzle, setPuzzle] = useState<PuzzleStateDoc | null>(null);
  const [photoSrc, setPhotoSrc] = useState<string>('');
  const [loadingPuzzle, setLoadingPuzzle] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [gridChoice, setGridChoice] = useState<GridSize>(4);
  const [customTitle, setCustomTitle] = useState('');
  const [showRef, setShowRef] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [memories, setMemories] = useState<MemoryDoc[]>([]);
  const [activeStory, setActiveStory] = useState<{
    imageSrc: string;
    photoTitle: string;
    gridSize: GridSize;
    durationSeconds: number;
    moves: number;
    caption?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedPhotoIdRef = useRef<string>('');
  const recordedCompletionRef = useRef<string>('');

  const memberNames = Object.entries(room.memberNames);
  const partnerEntry = memberNames.find(([uid]) => uid !== user.uid);
  const partnerName = partnerEntry ? partnerEntry[1] : 'Your loved one';
  const participants = useMemo(
    () => Object.values(room.memberNames).slice(0, 2),
    [room.memberNames]
  );
  const inviteUrl = getInviteUrl(room.inviteCode);
  const roomMilestones = useMemo(
    () =>
      milestones
        .filter((m) => m.roomId === room.id)
        .sort(
          (a, b) =>
            computeCountdown(a.date, a.recurringAnnual).daysRemaining -
            computeCountdown(b.date, b.recurringAnnual).daysRemaining
        ),
    [milestones, room.id]
  );

  // Listen to live puzzle state document
  useEffect(() => {
    const puzzleRef = doc(db, 'rooms', room.id, 'puzzles', 'current');
    const unsub = onSnapshot(
      puzzleRef,
      (snap) => {
        setLoadingPuzzle(false);
        if (!snap.exists()) {
          setPuzzle(null);
          return;
        }
        const data = snap.data() as PuzzleStateDoc;
        setPuzzle(data);
        setGridChoice(data.gridSize);

        // Fetch compressed photo document only when photoId changes
        if (data.photoId && data.photoId !== loadedPhotoIdRef.current) {
          loadedPhotoIdRef.current = data.photoId;
          loadRoomPhoto(room.id, data.photoId)
            .then((photoDoc) => {
              if (photoDoc?.dataUrl) setPhotoSrc(photoDoc.dataUrl);
            })
            .catch(() => {});
        }
      },
      (error) => {
        setLoadingPuzzle(false);
        handleFirestoreError(
          error,
          OperationType.GET,
          `rooms/${room.id}/puzzles/current`
        );
      }
    );
    return unsub;
  }, [room.id]);

  // Load room memories once on mount
  useEffect(() => {
    loadRoomMemories(room.id)
      .then(setMemories)
      .catch(() => {});
  }, [room.id]);

  // Live timer ticker
  useEffect(() => {
    if (!puzzle) {
      setElapsedSeconds(0);
      return;
    }
    const updateTimer = () => {
      const end =
        puzzle.status === 'completed' && puzzle.completedAtMs
          ? puzzle.completedAtMs
          : Date.now();
      setElapsedSeconds(Math.max(0, Math.floor((end - puzzle.startedAtMs) / 1000)));
    };
    updateTimer();
    if (puzzle.status === 'completed') return;
    const id = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(id);
  }, [puzzle]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      setUploadError(`Invite link: ${inviteUrl}`);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setUploadError(`Room code: ${room.inviteCode}`);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploadError('');
    setUploading(true);
    try {
      const { dataUrl } = await compressImageFile(file);
      const title =
        customTitle.trim() ||
        file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, MAX_TEXT_LENGTH.photoTitle) ||
        'Our Photo';
      const result = await savePuzzlePhotoAndStart(user, room.id, {
        title,
        dataUrl,
        gridSize: gridChoice,
      });
      loadedPhotoIdRef.current = result.photo.id;
      setPhotoSrc(result.photo.dataUrl);
      setCustomTitle('');
      recordedCompletionRef.current = '';
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not upload photo.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleUseSample = async (sample: (typeof DEFAULT_PUZZLE_SAMPLES)[number]) => {
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await createThumbFromUrl(sample.src);
      const result = await savePuzzlePhotoAndStart(user, room.id, {
        title: sample.title,
        dataUrl,
        gridSize: gridChoice,
      });
      loadedPhotoIdRef.current = result.photo.id;
      setPhotoSrc(result.photo.dataUrl);
      recordedCompletionRef.current = '';
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not load starter image.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleShuffleSamePhoto = async () => {
    if (!photoSrc || !puzzle) return;
    setUploading(true);
    try {
      const result = await savePuzzlePhotoAndStart(user, room.id, {
        title: puzzle.photoTitle,
        dataUrl: photoSrc,
        gridSize: gridChoice,
      });
      loadedPhotoIdRef.current = result.photo.id;
      recordedCompletionRef.current = '';
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not shuffle.');
    } finally {
      setUploading(false);
    }
  };

  const handlePieceSwap = async (slotA: number, slotB: number) => {
    if (!puzzle || puzzle.status === 'completed') return;
    const nextOrder = [...puzzle.order];
    [nextOrder[slotA], nextOrder[slotB]] = [nextOrder[slotB], nextOrder[slotA]];
    const nextMoves = puzzle.moves + 1;
    const solvedNow = isPuzzleSolved(nextOrder);
    const lockedNew = nextOrder[slotA] === slotA || nextOrder[slotB] === slotB;

    if (soundOn) {
      if (solvedNow) playSnapSound(true);
      else if (lockedNew) playSnapSound(false);
    }

    // Optimistic local update for 60fps responsiveness
    const completedAtMs = solvedNow ? Date.now() : undefined;
    setPuzzle((prev) =>
      prev
        ? {
            ...prev,
            order: nextOrder,
            moves: nextMoves,
            status: solvedNow ? 'completed' : 'playing',
            completedAtMs,
          }
        : prev
    );

    // Sync once on drop/swap (zero write-storm)
    await pushPuzzleMove(user, room.id, nextOrder, nextMoves, solvedNow);

    if (solvedNow && recordedCompletionRef.current !== puzzle.photoId) {
      recordedCompletionRef.current = puzzle.photoId;
      const durationSec = Math.max(
        1,
        Math.round(((completedAtMs || Date.now()) - puzzle.startedAtMs) / 1000)
      );
      try {
        const thumb = await createThumbFromUrl(photoSrc);
        const saved = await recordCompletedMemory(user, room, {
          photoId: puzzle.photoId,
          photoTitle: puzzle.photoTitle,
          thumbDataUrl: thumb,
          gridSize: puzzle.gridSize,
          durationSeconds: durationSec,
          moves: nextMoves,
          caption: 'Different cities, same table tonight.',
        });
        setMemories((prev) => [saved, ...prev]);
        onRoomUpdated();
      } catch {
        // Opening the story modal still succeeds even if archive write fails
      }

      setActiveStory({
        imageSrc: photoSrc,
        photoTitle: puzzle.photoTitle,
        gridSize: puzzle.gridSize,
        durationSeconds: durationSec,
        moves: nextMoves,
      });
    }
  };

  const placedCount = puzzle ? countSolvedPieces(puzzle.order) : 0;
  const totalPieces = puzzle ? puzzle.gridSize * puzzle.gridSize : 0;

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2A1E1C] flex flex-col">
      {/* Room Header */}
      <header className="sticky top-0 z-30 bg-[#FAF6F1]/95 backdrop-blur-md border-b border-[#E0D0C8]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-lg text-[#4A3B37] hover:bg-[#F2E9E4] transition-colors shrink-0"
              aria-label="Back to sanctuary"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl text-[#2A1E1C] truncate leading-tight">
                {room.title}
              </h1>
              <p className="text-xs text-[#6C5A55] truncate">
                {RELATIONSHIP_LABELS[room.relationship]} ·{' '}
                {room.memberIds.length === 2
                  ? participants.join(' & ')
                  : 'Waiting for partner to join'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyInvite}
            className="px-4 py-2 text-xs font-medium border border-[#E0D0C8] bg-white rounded-lg text-[#2A1E1C] hover:bg-[#F2E9E4] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copiedInvite ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#965B67]" />
                <span>Invite Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Invite Link</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Collaborative Jigsaw Stage */}
        <section className="lg:col-span-8 space-y-5">
          {/* Toolbar */}
          <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Grid Difficulty Selector */}
              <div className="inline-flex p-1 bg-[#E9DDD6] rounded-lg">
                {([3, 4, 5] as GridSize[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGridChoice(g)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      gridChoice === g
                        ? 'bg-[#FAF6F1] text-[#2A1E1C] shadow-xs'
                        : 'text-[#6C5A55] hover:text-[#2A1E1C]'
                    }`}
                  >
                    {g}×{g}
                  </button>
                ))}
              </div>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-3.5 py-2 bg-[#2A1E1C] text-[#FAF6F1] text-xs font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Preparing photo...' : 'Upload Photo'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {puzzle && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowRef((v) => !v)}
                    className="p-2 rounded-lg border border-[#E0D0C8] bg-white text-[#4A3B37] hover:text-[#2A1E1C] transition-colors"
                    aria-label={showRef ? 'Hide reference hint' : 'Show reference hint'}
                    title={showRef ? 'Hide hint' : 'Show hint'}
                  >
                    {showRef ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundOn((v) => !v)}
                    className="p-2 rounded-lg border border-[#E0D0C8] bg-white text-[#4A3B37] hover:text-[#2A1E1C] transition-colors"
                    aria-label={soundOn ? 'Mute puzzle sounds' : 'Enable puzzle sounds'}
                    title={soundOn ? 'Mute sound' : 'Sound on'}
                  >
                    {soundOn ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleShuffleSamePhoto}
                    disabled={uploading || !photoSrc}
                    className="p-2 rounded-lg border border-[#E0D0C8] bg-white text-[#4A3B37] hover:text-[#2A1E1C] transition-colors disabled:opacity-50"
                    aria-label="Shuffle current photo"
                    title="Shuffle again"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          {uploadError && (
            <p className="text-xs text-[#965B67] px-1">{uploadError}</p>
          )}

          {/* Active Puzzle or Empty Photo Picker */}
          {loadingPuzzle ? (
            <div className="aspect-square max-w-[560px] mx-auto rounded-xl bg-[#F2E9E4] border border-[#E0D0C8] flex items-center justify-center text-sm text-[#6C5A55]">
              Loading shared puzzle...
            </div>
          ) : puzzle && photoSrc ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                  <h2 className="font-display text-xl text-[#2A1E1C]">
                    {puzzle.photoTitle}
                  </h2>
                  <p className="text-xs text-[#6C5A55] font-mono tabular-nums mt-0.5">
                    {placedCount}/{totalPieces} placed · {puzzle.moves} swaps ·{' '}
                    {formatDuration(elapsedSeconds)}
                  </p>
                </div>

                {puzzle.status === 'completed' && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStory({
                        imageSrc: photoSrc,
                        photoTitle: puzzle.photoTitle,
                        gridSize: puzzle.gridSize,
                        durationSeconds: elapsedSeconds,
                        moves: puzzle.moves,
                      })
                    }
                    className="px-4 py-2 bg-[#965B67] text-[#FAF6F1] text-xs font-medium rounded-lg hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share 9:16 Story</span>
                  </button>
                )}
              </div>

              <PuzzleBoard
                imageSrc={photoSrc}
                gridSize={puzzle.gridSize}
                order={puzzle.order}
                showReference={showRef}
                onSwap={handlePieceSwap}
                completed={puzzle.status === 'completed'}
              />

              <p className="text-center text-xs text-[#6C5A55]">
                Drag a loose piece onto another slot, or tap two pieces to swap.
                Every move syncs live.
              </p>
            </div>
          ) : (
            <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-2xl p-6 sm:p-10">
              <h2 className="font-display text-2xl sm:text-3xl text-[#2A1E1C] mb-2">
                Choose a photo to solve together
              </h2>
              <p className="text-sm text-[#4A3B37] leading-relaxed mb-6 max-w-lg">
                Upload any photo from your phone or laptop — Reunion compresses
                it privately and slices it into an interlocking puzzle on both
                screens.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8 max-w-lg">
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) =>
                    setCustomTitle(e.target.value.slice(0, MAX_TEXT_LENGTH.photoTitle))
                  }
                  placeholder="Optional title (e.g., Goa Sunset)"
                  className="flex-1 rounded-lg bg-white border border-[#E0D0C8] px-3.5 py-2.5 text-sm text-[#2A1E1C] focus:border-[#965B67] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="px-5 py-2.5 bg-[#2A1E1C] text-[#FAF6F1] text-sm font-medium rounded-lg hover:bg-[#3B2B28] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploading ? 'Uploading...' : 'Choose Photo'}</span>
                </button>
              </div>

              <div>
                <p className="text-xs text-[#6C5A55] mb-3">
                  Or start quickly with a sample memory
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {DEFAULT_PUZZLE_SAMPLES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleUseSample(sample)}
                      disabled={uploading}
                      className="text-left group rounded-xl overflow-hidden border border-[#E0D0C8] bg-[#FAF6F1] hover:border-[#B97E8A] transition-colors"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <SafeImage
                          src={sample.src}
                          alt={sample.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p className="p-3 text-xs font-medium text-[#2A1E1C] truncate">
                        {sample.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Rail: WebRTC Video + Dates + Memories */}
        <aside className="lg:col-span-4 space-y-5">
          <VideoCallRail
            roomId={room.id}
            user={user}
            partnerName={partnerName}
          />

          {room.memberIds.length === 1 && (
            <div className="bg-[#EBD8DC]/45 border border-[#E0D0C8] rounded-xl p-4 space-y-3">
              <div>
                <p className="font-display text-base text-[#2A1E1C] mb-1">
                  Invite {partnerName === 'Your loved one' ? 'your person' : partnerName}
                </p>
                <p className="text-xs text-[#4A3B37] leading-relaxed">
                  Send them this private link or share the room code so they can
                  join from any browser.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteUrl}
                  className="flex-1 min-w-0 bg-white border border-[#E0D0C8] rounded-md px-2.5 py-1.5 font-mono text-[11px] text-[#4A3B37]"
                />
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="px-3 py-1.5 bg-[#2A1E1C] text-[#FAF6F1] text-xs rounded-md hover:bg-[#3B2B28] whitespace-nowrap"
                >
                  {copiedInvite ? 'Copied' : 'Copy Link'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E0D0C8]">
                <div className="text-xs text-[#4A3B37]">
                  Room code:{' '}
                  <span className="font-mono font-medium text-[#2A1E1C] tracking-wider">
                    {room.inviteCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="text-xs font-medium text-[#965B67] hover:text-[#2A1E1C] whitespace-nowrap"
                >
                  {copiedCode ? 'Copied' : 'Copy code'}
                </button>
              </div>

              {isPrivateDevPreview() && (
                <p className="text-[11px] text-[#6C5A55] leading-relaxed">
                  Tip: Make sure your app is shared or published before sending
                  the link to someone else’s Google account, or have them enter
                  the code above inside Reunion.
                </p>
              )}
            </div>
          )}

          {/* Room Upcoming Dates */}
          <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-xl p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-display text-base text-[#2A1E1C]">
                Upcoming Dates
              </span>
              {roomMilestones.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    downloadMilestoneIcs(
                      roomMilestones,
                      `reunion-${room.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`
                    )
                  }
                  className="text-xs text-[#965B67] hover:text-[#2A1E1C] inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>.ics</span>
                </button>
              )}
            </div>
            {roomMilestones.length === 0 ? (
              <p className="text-xs text-[#6C5A55] leading-relaxed">
                No dates linked to this room yet. Add birthdays or anniversaries
                from the Dates tab in your sanctuary.
              </p>
            ) : (
              <div className="divide-y divide-[#E0D0C8]">
                {roomMilestones.slice(0, 3).map((m) => {
                  const cd = computeCountdown(m.date, m.recurringAnnual);
                  return (
                    <div key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#2A1E1C] truncate">
                          {m.title}
                        </p>
                        <p className="text-[11px] text-[#6C5A55]">
                          {cd.formattedDate}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-[#965B67] whitespace-nowrap">
                        {cd.isToday ? 'Today' : `${cd.daysRemaining}d`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Completed Memories Strip */}
          <div className="bg-[#F2E9E4] border border-[#E0D0C8] rounded-xl p-4">
            <span className="font-display text-base text-[#2A1E1C] block mb-3">
              Completed Memories
            </span>
            {memories.length === 0 ? (
              <p className="text-xs text-[#6C5A55] leading-relaxed">
                Finish a puzzle together to save it here and download your 9:16
                story poster anytime.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {memories.slice(0, 6).map((mem) => (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() =>
                      setActiveStory({
                        imageSrc: mem.thumbDataUrl,
                        photoTitle: mem.photoTitle,
                        gridSize: mem.gridSize,
                        durationSeconds: mem.durationSeconds,
                        moves: mem.moves,
                        caption: mem.caption,
                      })
                    }
                    className="aspect-square rounded-lg overflow-hidden border border-[#E0D0C8] hover:border-[#965B67] transition-colors"
                    title={`Share ${mem.photoTitle}`}
                  >
                    <SafeImage
                      src={mem.thumbDataUrl}
                      alt={mem.photoTitle}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>

      {activeStory && (
        <StoryCardModal
          open={Boolean(activeStory)}
          onClose={() => setActiveStory(null)}
          imageSrc={activeStory.imageSrc}
          photoTitle={activeStory.photoTitle}
          participants={participants}
          relationship={room.relationship}
          gridSize={activeStory.gridSize}
          durationSeconds={activeStory.durationSeconds}
          moves={activeStory.moves}
          initialCaption={activeStory.caption}
          inviteUrl={inviteUrl}
        />
      )}
    </div>
  );
}
