import { GridSize } from './types';

export function createShuffledOrder(gridSize: GridSize): number[] {
  const count = gridSize * gridSize;
  const arr = Array.from({ length: count }, (_, i) => i);

  // Fisher-Yates shuffle ensuring at least 60% pieces start out of place
  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const misplaced = arr.filter((val, idx) => val !== idx).length;
    if (misplaced >= Math.ceil(count * 0.65)) break;
  }

  // Fallback swap if still accidentally solved
  if (isPuzzleSolved(arr)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function isPuzzleSolved(order: number[]): boolean {
  return order.length > 0 && order.every((pieceId, slotIdx) => pieceId === slotIdx);
}

export function countSolvedPieces(order: number[]): number {
  return order.filter((pieceId, slotIdx) => pieceId === slotIdx).length;
}

/**
 * Generates deterministic jigsaw tab directions (+1 tab out, -1 slot in, 0 flat edge)
 * for every piece so neighbors seamlessly interlock across devices.
 */
export function getPieceTabs(
  pieceId: number,
  gridSize: GridSize
): { top: number; right: number; bottom: number; left: number } {
  const row = Math.floor(pieceId / gridSize);
  const col = pieceId % gridSize;

  const hSign = (r: number, c: number) => ((r * 7 + c * 13) % 2 === 0 ? 1 : -1);
  const vSign = (r: number, c: number) => ((r * 11 + c * 5) % 2 === 0 ? 1 : -1);

  return {
    top: row === 0 ? 0 : -hSign(row - 1, col),
    bottom: row === gridSize - 1 ? 0 : hSign(row, col),
    left: col === 0 ? 0 : -vSign(row, col - 1),
    right: col === gridSize - 1 ? 0 : vSign(row, col),
  };
}

/**
 * Returns an SVG clip path string in a 100x100 square (with 16px outer tab bleed)
 * so puzzle tiles display tactile interlocking silhouettes.
 */
export function buildPieceSvgPath(
  pieceId: number,
  gridSize: GridSize,
  base = 100,
  pad = 16
): string {
  const { top, right, bottom, left } = getPieceTabs(pieceId, gridSize);
  const x0 = pad;
  const y0 = pad;
  const x1 = pad + base;
  const y1 = pad + base;
  const t = 14; // tab depth
  const m = base / 2;

  const topEdge =
    top === 0
      ? `L ${x1} ${y0}`
      : `L ${x0 + m - 14} ${y0} C ${x0 + m - 16} ${y0 - top * t * 0.6}, ${x0 + m - 11} ${y0 - top * t}, ${x0 + m} ${y0 - top * t} C ${x0 + m + 11} ${y0 - top * t}, ${x0 + m + 16} ${y0 - top * t * 0.6}, ${x0 + m + 14} ${y0} L ${x1} ${y0}`;

  const rightEdge =
    right === 0
      ? `L ${x1} ${y1}`
      : `L ${x1} ${y0 + m - 14} C ${x1 + right * t * 0.6} ${y0 + m - 16}, ${x1 + right * t} ${y0 + m - 11}, ${x1 + right * t} ${y0 + m} C ${x1 + right * t} ${y0 + m + 11}, ${x1 + right * t * 0.6} ${y0 + m + 16}, ${x1} ${y0 + m + 14} L ${x1} ${y1}`;

  const bottomEdge =
    bottom === 0
      ? `L ${x0} ${y1}`
      : `L ${x0 + m + 14} ${y1} C ${x0 + m + 16} ${y1 + bottom * t * 0.6}, ${x0 + m + 11} ${y1 + bottom * t}, ${x0 + m} ${y1 + bottom * t} C ${x0 + m - 11} ${y1 + bottom * t}, ${x0 + m - 16} ${y1 + bottom * t * 0.6}, ${x0 + m - 14} ${y1} L ${x0} ${y1}`;

  const leftEdge =
    left === 0
      ? `Z`
      : `L ${x0} ${y0 + m + 14} C ${x0 - left * t * 0.6} ${y0 + m + 16}, ${x0 - left * t} ${y0 + m + 11}, ${x0 - left * t} ${y0 + m} C ${x0 - left * t} ${y0 + m - 11}, ${x0 - left * t * 0.6} ${y0 + m - 16}, ${x0} ${y0 + m - 14} Z`;

  return `M ${x0} ${y0} ${topEdge} ${rightEdge} ${bottomEdge} ${leftEdge}`;
}
