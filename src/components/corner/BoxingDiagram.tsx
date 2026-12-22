import React from 'react';
import { BoxingMove } from '../../lib/boxingMoves';
import {
  FootSpec,
  FootworkMap,
  MOVE_DIAGRAMS,
  Point,
  StickmanPose,
} from '../../lib/moveDiagrams';

const STROKE = '#111312';
const RED = '#C83232';
const BLUE = '#3B82F6';
const GRAY = '#9CA3AF';

/** Articulated little boxing glove mitten silhouette (red active or white passive) */
function Glove({ x, y, color, angle = 0 }: { x: number; y: number; color: 'red' | 'white'; angle?: number }) {
  const fill = color === 'red' ? RED : '#FFFFFF';
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      {/* Cuff */}
      <rect x="-4" y="3" width="8" height="4.5" rx="1.6" fill={fill} stroke={STROKE} strokeWidth="1.9" />
      {/* Main mitten */}
      <rect x="-5.5" y="-6.5" width="11" height="10.5" rx="4.5" fill={fill} stroke={STROKE} strokeWidth="2.1" />
      {/* Thumb bulge */}
      <ellipse cx="4.5" cy="-1.5" rx="2.6" ry="3.4" fill={fill} stroke={STROKE} strokeWidth="1.8" />
    </g>
  );
}

/** Articulated stickman boxer matching reference proportions & stroke weights */
function StickmanSvg({ pose, idPrefix }: { pose: StickmanPose; idPrefix: string }) {
  const f = pose.facing;
  const hx = pose.head.x;
  const hy = pose.head.y;
  const sy = pose.shoulderY ?? 50;
  const hipY = pose.hipY ?? 85;
  const sx = 80 + (pose.shoulderOffsetX ?? -f * 2);
  const hipX = 80 + (pose.hipOffsetX ?? -f * 2);

  // Clean torso capsule box
  const torsoTopL = sx - 8;
  const torsoTopR = sx + 8;
  const torsoBotL = hipX - 6.5;
  const torsoBotR = hipX + 6.5;

  const rearShoulderX = sx - f * 4;
  const leadShoulderX = sx + f * 5;

  return (
    <svg viewBox="0 0 160 150" className="w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <marker
          id={`${idPrefix}-red`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={RED} />
        </marker>
        <marker
          id={`${idPrefix}-blue`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={BLUE} />
        </marker>
        <marker
          id={`${idPrefix}-gray`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={GRAY} />
        </marker>
      </defs>

      {/* Background legs */}
      <path
        d={`M ${hipX - f * 3} ${hipY} L ${pose.rearKnee.x} ${pose.rearKnee.y} L ${pose.rearFoot.x} ${pose.rearFoot.y} L ${pose.rearFoot.x + f * 7} ${pose.rearFoot.y + 1}`}
        fill="none"
        stroke={STROKE}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${hipX + f * 4} ${hipY} L ${pose.leadKnee.x} ${pose.leadKnee.y} L ${pose.leadFoot.x} ${pose.leadFoot.y} L ${pose.leadFoot.x + f * 7} ${pose.leadFoot.y + 1}`}
        fill="none"
        stroke={STROKE}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Torso box */}
      <path
        d={`M ${torsoTopL} ${sy} Q ${sx} ${sy - 4} ${torsoTopR} ${sy} L ${torsoBotR} ${hipY} Q ${hipX} ${hipY + 3} ${torsoBotL} ${hipY} Z`}
        fill="#FFFFFF"
        stroke={STROKE}
        strokeWidth="3.3"
        strokeLinejoin="round"
      />

      {/* Neck + Head */}
      <line x1={sx} y1={sy - 1} x2={hx} y2={hy + 12} stroke={STROKE} strokeWidth="3.3" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r="12.5" fill="#FFFFFF" stroke={STROKE} strokeWidth="3.4" />

      {/* Rear arm + glove */}
      <path
        d={`M ${rearShoulderX} ${sy + 4} L ${pose.rearArm.elbow.x} ${pose.rearArm.elbow.y} L ${pose.rearArm.hand.x} ${pose.rearArm.hand.y}`}
        fill="none"
        stroke={STROKE}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Glove
        x={pose.rearArm.hand.x}
        y={pose.rearArm.hand.y}
        color={pose.rearArm.color}
        angle={pose.rearArm.gloveAngle}
      />

      {/* Lead arm + glove */}
      <path
        d={`M ${leadShoulderX} ${sy + 4} L ${pose.leadArm.elbow.x} ${pose.leadArm.elbow.y} L ${pose.leadArm.hand.x} ${pose.leadArm.hand.y}`}
        fill="none"
        stroke={STROKE}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Glove
        x={pose.leadArm.hand.x}
        y={pose.leadArm.hand.y}
        color={pose.leadArm.color}
        angle={pose.leadArm.gloveAngle}
      />

      {/* Motion / Force Vectors */}
      {pose.arrows?.map((arr, idx) => {
        const col = arr.color === 'blue' ? BLUE : arr.color === 'gray' ? GRAY : RED;
        const marker = arr.color === 'blue' ? `url(#${idPrefix}-blue)` : arr.color === 'gray' ? `url(#${idPrefix}-gray)` : `url(#${idPrefix}-red)`;
        return (
          <g key={idx}>
            <path
              d={arr.d}
              fill="none"
              stroke={col}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={arr.dashed ? '4 3' : undefined}
              markerEnd={marker}
            />
            {arr.label && arr.labelPos && (
              <text
                x={arr.labelPos.x}
                y={arr.labelPos.y}
                fontSize="8.5"
                fontWeight="700"
                fill={col}
              >
                {arr.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Small Blue Degree Angle Arc */}
      {pose.angleArc && (
        <g>
          <path
            d={pose.angleArc.d}
            fill="none"
            stroke={BLUE}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <text
            x={pose.angleArc.labelPos.x}
            y={pose.angleArc.labelPos.y}
            fontSize="8.5"
            fontWeight="700"
            fill={BLUE}
            textAnchor="middle"
          >
            {pose.angleArc.label}
          </text>
        </g>
      )}

      {/* Optional Sequence Number Badges */}
      {pose.badges?.map((b, i) => (
        <g key={i} transform={`translate(${b.x}, ${b.y})`}>
          <rect
            x="-22"
            y="-9"
            width="44"
            height="17"
            rx="8.5"
            fill={b.active ? RED : '#FFFFFF'}
            stroke={STROKE}
            strokeWidth="1.4"
          />
          <text
            x="0"
            y="3"
            fontSize="8"
            fontWeight="800"
            textAnchor="middle"
            fill={b.active ? '#FFFFFF' : STROKE}
          >
            {b.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Outlined top-down boxing shoe/footprint silhouette */
function ShoePrint({ foot }: { foot: FootSpec }) {
  const fill = foot.filled === 'red-tint' ? 'rgba(200, 50, 50, 0.16)' : '#FFFFFF';
  const stroke = foot.filled === 'red-tint' ? RED : STROKE;
  return (
    <g transform={`translate(${foot.x}, ${foot.y}) rotate(${foot.angle})`}>
      <path
        d="M -6.5 -10 C -7 -16, 7 -16, 6.5 -9 C 6 -4, 4.5 1, 5 7 C 5.5 13, -5.5 13, -5 7 C -4.5 1, -6 -4, -6.5 -10 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <line x1="-4" y1="3" x2="4" y2="3" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.45" />
    </g>
  );
}

/** Top-down dashed crosshair footwork map matching reference image */
function FootworkMapSvg({ map, idPrefix }: { map: FootworkMap; idPrefix: string }) {
  const cog: Point = map.cog || { x: 100, y: 57 };
  return (
    <svg viewBox="0 0 200 112" className="w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <marker
          id={`${idPrefix}-fw-red`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={RED} />
        </marker>
        <marker
          id={`${idPrefix}-fw-gray`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="4.5"
          markerHeight="4.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={GRAY} />
        </marker>
      </defs>

      {/* Dashed crosshair */}
      <line x1="100" y1="8" x2="100" y2="104" stroke={GRAY} strokeWidth="1.2" strokeDasharray="3.5 3.5" />
      <line x1="48" y1="57" x2="152" y2="57" stroke={GRAY} strokeWidth="1.2" strokeDasharray="3.5 3.5" />

      {/* Footprints */}
      <ShoePrint foot={map.leftFoot} />
      <ShoePrint foot={map.rightFoot} />

      {/* Arrows */}
      {map.arrows?.map((a, idx) => (
        <path
          key={idx}
          d={a.d}
          fill="none"
          stroke={a.color === 'gray' ? GRAY : a.color === 'blue' ? BLUE : RED}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={a.dashed ? '3 2.5' : undefined}
          markerEnd={a.color === 'gray' ? `url(#${idPrefix}-fw-gray)` : `url(#${idPrefix}-fw-red)`}
        />
      ))}

      {/* Angle Arc */}
      {map.angleArc && (
        <g>
          <path d={map.angleArc.d} fill="none" stroke={BLUE} strokeWidth="1.4" strokeLinecap="round" />
          <text
            x={map.angleArc.labelPos.x}
            y={map.angleArc.labelPos.y}
            fontSize="8.5"
            fontWeight="600"
            fill={BLUE}
            textAnchor="middle"
          >
            {map.angleArc.label}
          </text>
        </g>
      )}

      {/* Center of Gravity Dot */}
      <circle cx={cog.x} cy={cog.y} r="3.4" fill={STROKE} />

      {/* Foot Micro-Labels */}
      {map.leftFoot.label && (
        <text
          x={map.leftFoot.labelX ?? map.leftFoot.x - 16}
          y={map.leftFoot.labelY ?? map.leftFoot.y}
          fontSize="8.2"
          fontWeight="600"
          fill="#262A31"
          textAnchor={map.leftFoot.labelAnchor || 'end'}
        >
          {map.leftFoot.label}
        </text>
      )}
      {map.rightFoot.label && (
        <text
          x={map.rightFoot.labelX ?? map.rightFoot.x + 16}
          y={map.rightFoot.labelY ?? map.rightFoot.y}
          fontSize="8.2"
          fontWeight="600"
          fill="#262A31"
          textAnchor={map.rightFoot.labelAnchor || 'start'}
        >
          {map.rightFoot.label}
        </text>
      )}

      {/* Width / Stance micro-note */}
      {map.widthNote && (
        <g>
          {map.widthNote.line && (
            <path d={map.widthNote.line} fill="none" stroke={GRAY} strokeWidth="1.2" />
          )}
          <text
            x={map.widthNote.x}
            y={map.widthNote.y}
            fontSize="8"
            fontWeight="500"
            fill="#525866"
            textAnchor="middle"
          >
            {map.widthNote.text}
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * Full Light Coaching-Card Hero Diagram matching the exact attached reference image:
 * #FAFAF8 rounded-2xl surface, bold black title, subtitle, articulated red/white-glove stickman,
 * motion arrows, blue angle arcs, and top-down footwork crosshair map underneath.
 */
export function BoxingDiagram({ move }: { move: BoxingMove }) {
  const spec = MOVE_DIAGRAMS[move.number] || MOVE_DIAGRAMS[1];
  const isComparison = spec.mode === 'comparison';

  return (
    <div className="bg-[#FAFAF8] text-[#111312] rounded-2xl border border-[#E5E7EB] p-5 sm:p-8 shadow-xl shadow-black/40">
      {/* Header inside card */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111312] leading-tight">
          Move {String(move.number).padStart(2, '0')} of 30
        </h2>
        <p className="text-sm sm:text-base font-medium text-[#374151] mt-0.5">
          {move.category}: {move.name}
        </p>
      </div>

      {/* Comparison (2-up) or 3-Phase Action Sequence (3-up) */}
      <div
        className={`grid gap-6 ${
          isComparison
            ? 'grid-cols-1 md:grid-cols-2 md:gap-8'
            : 'grid-cols-1 md:grid-cols-3 md:gap-4'
        }`}
      >
        {spec.panels.map((panel, idx) => (
          <div
            key={panel.title}
            className="flex flex-col items-center text-center"
          >
            <div className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.04em] text-[#111312]">
              {panel.title}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-[#525866] mt-0.5 mb-2">
              {panel.subtitle}
            </div>

            {/* Stickman Figure */}
            <div className={isComparison ? 'w-44 h-40 sm:w-52 sm:h-44' : 'w-36 h-32 sm:w-40 sm:h-36'}>
              <StickmanSvg
                pose={panel.pose}
                idPrefix={`m${move.number}-p${idx}`}
              />
            </div>

            {/* Top-down Footwork Map underneath */}
            <div className={`w-full border-t border-[#E5E7EB]/80 pt-1 ${isComparison ? 'max-w-[260px] h-[118px]' : 'max-w-[215px] h-[106px]'}`}>
              <FootworkMapSvg
                map={panel.footwork}
                idPrefix={`m${move.number}-fw${idx}`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Tiny clean color-coding legend at bottom */}
      <div className="mt-5 pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] font-medium text-[#525866]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#C83232] border border-[#111312] inline-block" />
          Active / Lead Glove
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-white border border-[#111312] inline-block" />
          Passive / Return Glove
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#C83232] inline-block" />
          Force / Punch Vector
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#3B82F6] inline-block" />
          Pivot / Angle Arc
        </span>
      </div>
    </div>
  );
}

/**
 * Compact #FAFAF8 stickman pose thumbnail used for:
 * - Each of the "3 Steps to Perfect It" cards in MoveDetailView
 * - All 30 move preview cards in BeginnerToBoxerView
 */
export function BoxingPoseThumbnail({
  moveNumber,
  stepIndex = 2,
  className = 'w-full h-24',
}: {
  moveNumber: number;
  stepIndex?: 0 | 1 | 2;
  className?: string;
}) {
  const spec = MOVE_DIAGRAMS[moveNumber] || MOVE_DIAGRAMS[1];
  const pose = spec.stepThumbs[stepIndex] || spec.stepThumbs[0];
  return (
    <div
      className={`bg-[#FAFAF8] rounded-xl border border-[#E5E7EB] flex items-center justify-center overflow-hidden p-1.5 ${className}`}
    >
      <div className="w-full h-full max-w-[116px]">
        <StickmanSvg pose={pose} idPrefix={`thumb-m${moveNumber}-s${stepIndex}`} />
      </div>
    </div>
  );
}
