import React, { useMemo, useState } from 'react';
import { GridSize } from '../lib/types';
import { buildPieceSvgPath } from '../lib/puzzle';
import { Check } from 'lucide-react';

interface PuzzleBoardProps {
  imageSrc: string;
  gridSize: GridSize;
  order: number[];
  showReference?: boolean;
  disabled?: boolean;
  onSwap: (slotA: number, slotB: number) => void;
  completed?: boolean;
}

/**
 * Interactive interlocking photo jigsaw board.
 * Supports both pointer drag-and-drop and accessible click/tap-to-swap
 * so two people on desktop or mobile can solve together effortlessly.
 */
export function PuzzleBoard({
  imageSrc,
  gridSize,
  order,
  showReference = false,
  disabled = false,
  onSwap,
  completed = false,
}: PuzzleBoardProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [draggedSlot, setDraggedSlot] = useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = useState<number | null>(null);

  const uniqueId = useMemo(
    () => `pz-${Math.random().toString(36).slice(2, 8)}`,
    []
  );

  // Precompute deterministic interlocking SVG path per pieceId
  const piecePaths = useMemo(() => {
    const count = gridSize * gridSize;
    return Array.from({ length: count }, (_, pieceId) =>
      buildPieceSvgPath(pieceId, gridSize, 100, 16)
    );
  }, [gridSize]);

  const handleSlotClick = (slotIdx: number) => {
    if (disabled || completed) return;
    // Allow clicking unlocked pieces (or any piece if swapping carefully)
    const pieceId = order[slotIdx];
    const isLocked = pieceId === slotIdx;
    if (isLocked && selectedSlot === null) return;

    if (selectedSlot === null) {
      setSelectedSlot(slotIdx);
    } else if (selectedSlot === slotIdx) {
      setSelectedSlot(null);
    } else {
      const from = selectedSlot;
      setSelectedSlot(null);
      onSwap(from, slotIdx);
    }
  };

  const handleDragStart = (e: React.DragEvent, slotIdx: number) => {
    if (disabled || completed || order[slotIdx] === slotIdx) {
      e.preventDefault();
      return;
    }
    setDraggedSlot(slotIdx);
    setSelectedSlot(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(slotIdx));
  };

  const handleDragOver = (e: React.DragEvent, slotIdx: number) => {
    if (disabled || completed || draggedSlot === null) return;
    e.preventDefault();
    if (order[slotIdx] !== slotIdx && hoverSlot !== slotIdx) {
      setHoverSlot(slotIdx);
    }
  };

  const handleDrop = (e: React.DragEvent, targetSlot: number) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain');
    const sourceSlot = draggedSlot !== null ? draggedSlot : Number(raw);
    setDraggedSlot(null);
    setHoverSlot(null);
    if (
      disabled ||
      completed ||
      Number.isNaN(sourceSlot) ||
      sourceSlot === targetSlot
    ) {
      return;
    }
    onSwap(sourceSlot, targetSlot);
  };

  const handleDragEnd = () => {
    setDraggedSlot(null);
    setHoverSlot(null);
  };

  // Size of full image in piece SVG coordinate space (each cell base = 100 units)
  const fullSize = gridSize * 100;

  return (
    <div className="relative w-full aspect-square max-w-[560px] mx-auto select-none">
      {/* Board surface */}
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden bg-[#EDE3DC] border border-[#E0D0C8] p-2 sm:p-3 transition-shadow duration-200 ${
          completed ? 'ring-2 ring-[#B97E8A]/60' : ''
        }`}
      >
        <div
          className="relative w-full h-full grid gap-[2px]"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
        >
          {/* Faint reference image behind slots when toggled */}
          {showReference && !completed && (
            <img
              src={imageSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none rounded-lg"
            />
          )}

          {order.map((pieceId, slotIdx) => {
            const correctRow = Math.floor(pieceId / gridSize);
            const correctCol = pieceId % gridSize;
            const isLocked = pieceId === slotIdx;
            const isSelected = selectedSlot === slotIdx;
            const isHovered = hoverSlot === slotIdx && draggedSlot !== slotIdx;
            const isDragging = draggedSlot === slotIdx;
            const pathD = piecePaths[pieceId] || '';
            const clipId = `${uniqueId}-c-${gridSize}-${pieceId}`;

            return (
              <button
                key={`slot-${slotIdx}`}
                type="button"
                draggable={!disabled && !completed && !isLocked}
                onClick={() => handleSlotClick(slotIdx)}
                onDragStart={(e) => handleDragStart(e, slotIdx)}
                onDragOver={(e) => handleDragOver(e, slotIdx)}
                onDragLeave={() => setHoverSlot(null)}
                onDrop={(e) => handleDrop(e, slotIdx)}
                onDragEnd={handleDragEnd}
                aria-label={
                  isLocked
                    ? `Piece ${pieceId + 1} placed correctly`
                    : `Puzzle piece ${pieceId + 1} in position ${slotIdx + 1}`
                }
                className={`relative w-full h-full overflow-visible focus-visible:z-30 transition-transform duration-150 ${
                  isLocked
                    ? 'cursor-default z-0'
                    : 'cursor-grab active:cursor-grabbing z-10 hover:z-20'
                } ${isSelected ? 'z-30 scale-[1.06]' : ''} ${
                  isHovered ? 'z-20 scale-[1.04]' : ''
                } ${isDragging ? 'opacity-45' : 'opacity-100'}`}
                style={{
                  // Slight tactile shadow only for loose pieces
                  filter:
                    !isLocked && !completed
                      ? isSelected
                        ? 'drop-shadow(0 8px 16px rgba(42,30,28,0.32))'
                        : 'drop-shadow(0 2px 5px rgba(42,30,28,0.18))'
                      : undefined,
                }}
              >
                {/* Interlocking SVG puzzle piece cropped from the shared square photo */}
                <svg
                  viewBox="0 0 132 132"
                  className={`absolute pointer-events-none transition-all duration-150 ${
                    completed ? 'w-full h-full inset-0' : ''
                  }`}
                  style={
                    completed
                      ? undefined
                      : {
                          width: '132%',
                          height: '132%',
                          left: '-16%',
                          top: '-16%',
                        }
                  }
                  preserveAspectRatio="none"
                >
                  <defs>
                    <clipPath id={clipId}>
                      <path d={pathD} />
                    </clipPath>
                  </defs>
                  {completed ? (
                    <image
                      href={imageSrc}
                      x={-correctCol * 132}
                      y={-correctRow * 132}
                      width={gridSize * 132}
                      height={gridSize * 132}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  ) : (
                    <>
                      <g clipPath={`url(#${clipId})`}>
                        <image
                          href={imageSrc}
                          x={16 - correctCol * 100}
                          y={16 - correctRow * 100}
                          width={fullSize}
                          height={fullSize}
                          preserveAspectRatio="xMidYMid slice"
                        />
                      </g>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={
                          isSelected
                            ? '#2A1E1C'
                            : isHovered
                            ? '#965B67'
                            : isLocked
                            ? 'rgba(250, 246, 241, 0.35)'
                            : 'rgba(250, 246, 241, 0.85)'
                        }
                        strokeWidth={isSelected ? 3.5 : isHovered ? 3 : 1.5}
                      />
                    </>
                  )}
                </svg>

                {/* Subtle settled indicator on locked pieces (not in completed full-photo view) */}
                {isLocked && !completed && (
                  <span
                    className="sr-only"
                  >
                    Locked
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clean completion banner overlay */}
        {completed && (
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#2A1E1C]/90 text-[#FAF6F1] px-4 py-1.5 rounded-full text-xs font-medium tracking-wide flex items-center gap-1.5 whitespace-nowrap">
            <Check className="w-3.5 h-3.5 text-[#EBD8DC]" />
            <span>Puzzle complete</span>
          </div>
        )}
      </div>
    </div>
  );
}
