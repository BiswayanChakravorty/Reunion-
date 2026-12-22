export interface Point {
  x: number;
  y: number;
}

export type GloveColor = 'red' | 'white';

export interface ArmPose {
  elbow: Point;
  hand: Point;
  color: GloveColor;
  gloveAngle?: number; // degrees
}

export interface VectorArrow {
  d: string; // SVG path in 0..160 x 0..150 stickman space
  label?: string;
  labelPos?: Point;
  dashed?: boolean;
  color?: 'red' | 'blue' | 'gray';
}

export interface StickmanPose {
  facing: 1 | -1; // 1 = facing right (orthodox), -1 = facing left (southpaw)
  head: Point; // center of head in 0..160 x 0..150
  torsoTilt?: number; // degrees
  shoulderY?: number;
  hipY?: number;
  shoulderOffsetX?: number;
  hipOffsetX?: number;
  leadArm: ArmPose;
  rearArm: ArmPose;
  leadKnee: Point;
  leadFoot: Point;
  rearKnee: Point;
  rearFoot: Point;
  arrows?: VectorArrow[];
  angleArc?: {
    d: string;
    label: string;
    labelPos: Point;
  };
  badges?: { text: string; x: number; y: number; active?: boolean }[];
}

export interface FootSpec {
  x: number; // in 0..200 x 0..115 footwork map space
  y: number;
  angle: number; // degrees rotation
  filled?: 'white' | 'red-tint';
  label?: string;
  labelX?: number;
  labelY?: number;
  labelAnchor?: 'start' | 'middle' | 'end';
}

export interface FootworkMap {
  leftFoot: FootSpec;
  rightFoot: FootSpec;
  cog?: Point;
  arrows?: VectorArrow[];
  angleArc?: {
    d: string;
    label: string;
    labelPos: Point;
  };
  widthNote?: {
    text: string;
    x: number;
    y: number;
    line?: string;
  };
}

export interface DiagramPanel {
  title: string;
  subtitle: string;
  pose: StickmanPose;
  footwork: FootworkMap;
}

export interface MoveDiagramSpec {
  moveNumber: number; // 1..30
  mode: 'comparison' | 'sequence';
  panels: DiagramPanel[]; // 2 for comparison, 3 for sequence
  stepThumbs: [StickmanPose, StickmanPose, StickmanPose]; // Always 3 mini step poses
}

// ---------- Reusable Pose Builders (160 x 150 coordinate box) ----------

function baseStance(facing: 1 | -1 = 1, gloveRedLead = true, gloveRedRear = true): StickmanPose {
  const f = facing;
  const cx = 80;
  return {
    facing,
    head: { x: cx + f * 3, y: 31 },
    shoulderY: 50,
    hipY: 85,
    shoulderOffsetX: -f * 2,
    hipOffsetX: -f * 2,
    leadArm: {
      elbow: { x: cx + f * 11, y: 71 },
      hand: { x: cx + f * 24, y: 51 },
      color: gloveRedLead ? 'red' : 'white',
      gloveAngle: f === 1 ? -30 : 30,
    },
    rearArm: {
      elbow: { x: cx - f * 9, y: 70 },
      hand: { x: cx + f * 10, y: 53 },
      color: gloveRedRear ? 'red' : 'white',
      gloveAngle: f === 1 ? -20 : 20,
    },
    leadKnee: { x: cx + f * 15, y: 108 },
    leadFoot: { x: cx + f * 24, y: 136 },
    rearKnee: { x: cx - f * 13, y: 108 },
    rearFoot: { x: cx - f * 24, y: 136 },
  };
}

function withPose(base: StickmanPose, overrides: Partial<StickmanPose>): StickmanPose {
  return {
    ...base,
    ...overrides,
    leadArm: overrides.leadArm ? { ...base.leadArm, ...overrides.leadArm } : base.leadArm,
    rearArm: overrides.rearArm ? { ...base.rearArm, ...overrides.rearArm } : base.rearArm,
  };
}

function orthoFootwork(overrides: Partial<FootworkMap> = {}): FootworkMap {
  return {
    leftFoot: {
      x: 78,
      y: 36,
      angle: 35,
      label: 'Left Foot (Lead)',
      labelX: 54,
      labelY: 32,
      labelAnchor: 'end',
    },
    rightFoot: {
      x: 122,
      y: 78,
      angle: 35,
      label: 'Right Foot (Rear)',
      labelX: 144,
      labelY: 82,
      labelAnchor: 'start',
    },
    cog: { x: 100, y: 57 },
    arrows: [
      { d: 'M100 57 L85 43' },
      { d: 'M100 57 L115 71' },
    ],
    angleArc: {
      d: 'M100 32 A25 25 0 0 1 118 39',
      label: '45° angle',
      labelPos: { x: 126, y: 24 },
    },
    widthNote: {
      text: 'Shoulder-width',
      x: 42,
      y: 84,
      line: 'M72 78 L88 64',
    },
    ...overrides,
  };
}

function southpawFootwork(): FootworkMap {
  return {
    leftFoot: {
      x: 78,
      y: 78,
      angle: -35,
      label: 'Left Foot (Rear)',
      labelX: 56,
      labelY: 82,
      labelAnchor: 'end',
    },
    rightFoot: {
      x: 122,
      y: 36,
      angle: -35,
      label: 'Right Foot (Lead)',
      labelX: 146,
      labelY: 32,
      labelAnchor: 'start',
    },
    cog: { x: 100, y: 57 },
    arrows: [
      { d: 'M100 57 L115 43' },
      { d: 'M100 57 L85 71' },
    ],
    angleArc: {
      d: 'M100 32 A25 25 0 0 0 82 39',
      label: '45° angle',
      labelPos: { x: 74, y: 24 },
    },
    widthNote: {
      text: 'Shoulder-width',
      x: 158,
      y: 84,
      line: 'M128 78 L112 64',
    },
  };
}

// Helper for quick 3-phase punch sequence
function makeStraightJab(): MoveDiagramSpec {
  const p1 = baseStance(1, true, false);
  const p2 = withPose(baseStance(1, true, false), {
    head: { x: 84, y: 31 },
    leadArm: { elbow: { x: 102, y: 54 }, hand: { x: 126, y: 50 }, color: 'red', gloveAngle: 0 },
    rearArm: { elbow: { x: 73, y: 70 }, hand: { x: 91, y: 51 }, color: 'white', gloveAngle: -25 },
    arrows: [{ d: 'M98 44 L138 44' }],
  });
  const p3 = withPose(baseStance(1, true, false), {
    head: { x: 87, y: 32 },
    shoulderOffsetX: 3,
    leadArm: { elbow: { x: 112, y: 50 }, hand: { x: 143, y: 49 }, color: 'red', gloveAngle: 0 },
    rearArm: { elbow: { x: 72, y: 70 }, hand: { x: 90, y: 49 }, color: 'white', gloveAngle: -25 },
    leadKnee: { x: 99, y: 109 },
    leadFoot: { x: 109, y: 136 },
    arrows: [
      { d: 'M102 38 L145 38', label: 'Snap out' },
      { d: 'M140 60 L102 60', dashed: true },
    ],
  });
  return {
    moveNumber: 5,
    mode: 'sequence',
    panels: [
      { title: '1. GUARD SETUP', subtitle: 'Rear hand glued', pose: p1, footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. EXTENSION', subtitle: 'Push rear toe', pose: p2, footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L116 44' }], angleArc: undefined, widthNote: undefined }) },
      { title: '3. SNAP & RESET', subtitle: 'Same path back', pose: p3, footwork: orthoFootwork({ leftFoot: { x: 84, y: 29, angle: 35, label: 'Lead step', labelX: 58, labelY: 28, labelAnchor: 'end' }, rightFoot: { x: 122, y: 78, angle: 35, filled: 'red-tint', label: 'Drive toe', labelX: 142, labelY: 82, labelAnchor: 'start' }, arrows: [{ d: 'M118 68 L94 42' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [p1, p2, p3],
  };
}

function makeStraightCross(): MoveDiagramSpec {
  const p1 = baseStance(1, false, true);
  const p2 = withPose(baseStance(1, false, true), {
    head: { x: 83, y: 31 },
    shoulderOffsetX: 2,
    hipOffsetX: 2,
    leadArm: { elbow: { x: 83, y: 70 }, hand: { x: 93, y: 50 }, color: 'white', gloveAngle: -20 },
    rearArm: { elbow: { x: 102, y: 55 }, hand: { x: 126, y: 51 }, color: 'red', gloveAngle: 0 },
    rearKnee: { x: 70, y: 110 },
    rearFoot: { x: 54, y: 135 },
    arrows: [{ d: 'M58 124 A22 22 0 0 1 70 118', color: 'blue' }, { d: 'M98 44 L138 44' }],
  });
  const p3 = withPose(baseStance(1, false, true), {
    head: { x: 88, y: 33 },
    shoulderOffsetX: 5,
    hipOffsetX: 4,
    leadArm: { elbow: { x: 78, y: 70 }, hand: { x: 90, y: 48 }, color: 'white', gloveAngle: -25 },
    rearArm: { elbow: { x: 114, y: 50 }, hand: { x: 144, y: 48 }, color: 'red', gloveAngle: 0 },
    leadKnee: { x: 98, y: 108 },
    leadFoot: { x: 108, y: 136 },
    rearKnee: { x: 72, y: 111 },
    rearFoot: { x: 52, y: 133 },
    arrows: [{ d: 'M96 38 L146 38' }, { d: 'M72 86 Q88 76 102 86', color: 'red' }],
    angleArc: { d: 'M52 126 A16 16 0 0 1 68 128', label: 'Pivot', labelPos: { x: 40, y: 118 } },
  });
  return {
    moveNumber: 6,
    mode: 'sequence',
    panels: [
      { title: '1. LOAD REAR HIP', subtitle: 'Lead hand pins jaw', pose: p1, footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. HEEL PIVOT', subtitle: 'Turn hip first', pose: p2, footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 65, filled: 'red-tint', label: 'Pivot heel', labelX: 142, labelY: 82, labelAnchor: 'start' }, angleArc: { d: 'M122 58 A22 22 0 0 1 136 74', label: '90°', labelPos: { x: 146, y: 54 } }, widthNote: undefined }) },
      { title: '3. FULL DRIVE', subtitle: 'Straight home fast', pose: p3, footwork: orthoFootwork({ rightFoot: { x: 122, y: 76, angle: 82, filled: 'red-tint', label: 'Heel out', labelX: 142, labelY: 82, labelAnchor: 'start' }, arrows: [{ d: 'M116 74 L94 46' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [p1, p2, p3],
  };
}

function makeHookSpec(moveNumber: number, isLead: boolean, isBody = false): MoveDiagramSpec {
  const activeY = isBody ? 78 : 49;
  const p1 = baseStance(1, isLead, !isLead);
  const p2 = withPose(p1, {
    head: { x: 82, y: isBody ? 40 : 32 },
    shoulderY: isBody ? 58 : 50,
    hipY: isBody ? 92 : 85,
    leadArm: isLead
      ? { elbow: { x: 112, y: activeY + 8 }, hand: { x: 128, y: activeY }, color: 'red', gloveAngle: -10 }
      : { elbow: { x: 84, y: 72 }, hand: { x: 93, y: 52 }, color: 'white', gloveAngle: -20 },
    rearArm: isLead
      ? { elbow: { x: 74, y: 72 }, hand: { x: 92, y: 52 }, color: 'white', gloveAngle: -20 }
      : { elbow: { x: 110, y: activeY + 8 }, hand: { x: 126, y: activeY }, color: 'red', gloveAngle: -10 },
    arrows: [
      { d: isBody ? 'M94 94 Q122 86 130 68' : 'M118 38 Q138 42 128 62' },
    ],
  });
  const p3 = withPose(p2, {
    head: { x: 85, y: isBody ? 42 : 33 },
    shoulderOffsetX: 3,
    hipOffsetX: 3,
    leadKnee: { x: 97, y: 110 },
    rearFoot: { x: 54, y: 135 },
    arrows: [
      { d: isBody ? 'M102 92 Q128 80 132 58' : 'M132 42 Q118 30 98 38' },
      { d: 'M72 86 Q86 96 102 86', color: 'red' },
    ],
    angleArc: { d: 'M98 128 A14 14 0 0 1 112 128', label: '90°', labelPos: { x: 118, y: 124 } },
  });
  return {
    moveNumber,
    mode: 'sequence',
    panels: [
      { title: '1. SEAL GUARD', subtitle: 'Load hip side', pose: p1, footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. ELBOW ARC', subtitle: isBody ? '45° upward dig' : '90° compact hook', pose: p2, footwork: orthoFootwork({ leftFoot: isLead ? { x: 78, y: 36, angle: 65, filled: 'red-tint', label: 'Pivot front', labelX: 54, labelY: 32, labelAnchor: 'end' } : { x: 78, y: 36, angle: 35, label: 'Lead foot', labelX: 54, labelY: 32, labelAnchor: 'end' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. SNAP ACROSS', subtitle: 'Stop at center', pose: p3, footwork: orthoFootwork({ arrows: [{ d: 'M90 36 A16 16 0 0 1 70 48' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [p1, p2, p3],
  };
}

function makeUppercutSpec(moveNumber: number, isLead: boolean): MoveDiagramSpec {
  const p1 = baseStance(1, isLead, !isLead);
  const p2 = withPose(p1, {
    head: { x: 82, y: 38 },
    shoulderY: 56,
    hipY: 91,
    leadKnee: { x: 98, y: 114 },
    rearKnee: { x: 66, y: 114 },
    leadArm: isLead
      ? { elbow: { x: 96, y: 92 }, hand: { x: 108, y: 80 }, color: 'red', gloveAngle: -60 }
      : { elbow: { x: 82, y: 74 }, hand: { x: 92, y: 54 }, color: 'white', gloveAngle: -20 },
    rearArm: isLead
      ? { elbow: { x: 74, y: 74 }, hand: { x: 90, y: 54 }, color: 'white', gloveAngle: -20 }
      : { elbow: { x: 94, y: 92 }, hand: { x: 106, y: 80 }, color: 'red', gloveAngle: -60 },
    arrows: [{ d: 'M116 86 Q126 68 118 46' }],
  });
  const p3 = withPose(p1, {
    head: { x: 85, y: 31 },
    leadArm: isLead
      ? { elbow: { x: 102, y: 68 }, hand: { x: 118, y: 40 }, color: 'red', gloveAngle: -80 }
      : { elbow: { x: 82, y: 70 }, hand: { x: 92, y: 48 }, color: 'white', gloveAngle: -20 },
    rearArm: isLead
      ? { elbow: { x: 74, y: 70 }, hand: { x: 90, y: 49 }, color: 'white', gloveAngle: -20 }
      : { elbow: { x: 104, y: 66 }, hand: { x: 118, y: 40 }, color: 'red', gloveAngle: -80 },
    arrows: [{ d: 'M126 76 Q130 56 122 30' }],
  });
  return {
    moveNumber,
    mode: 'sequence',
    panels: [
      { title: '1. KNEE LOAD', subtitle: 'Dip slight, eyes up', pose: p1, footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. PALM INWARD', subtitle: 'Short compact drop', pose: p2, footwork: orthoFootwork({ rightFoot: isLead ? { x: 122, y: 78, angle: 35 } : { x: 122, y: 78, angle: 65, filled: 'red-tint' }, leftFoot: isLead ? { x: 78, y: 36, angle: 55, filled: 'red-tint' } : { x: 78, y: 36, angle: 35 }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. DRIVE UPWARD', subtitle: 'Stop at chin line', pose: p3, footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L100 34' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [p1, p2, p3],
  };
}

function makeComboSpec(
  moveNumber: number,
  badges: string[],
  subtitle: string
): MoveDiagramSpec {
  const p1 = withPose(baseStance(1, true, false), {
    leadArm: { elbow: { x: 109, y: 50 }, hand: { x: 140, y: 48 }, color: 'red', gloveAngle: 0 },
    arrows: [{ d: 'M98 40 L138 40' }],
    badges: [{ text: badges[0] || '1', x: 138, y: 26, active: true }],
  });
  const p2 = withPose(baseStance(1, false, true), {
    shoulderOffsetX: 4,
    rearArm: { elbow: { x: 112, y: 50 }, hand: { x: 142, y: 48 }, color: 'red', gloveAngle: 0 },
    rearFoot: { x: 52, y: 134 },
    arrows: [{ d: 'M96 40 L140 40' }],
    badges: [{ text: badges[1] || '2', x: 140, y: 26, active: true }],
  });
  const p3 = withPose(baseStance(1, true, true), {
    head: { x: 84, y: 33 },
    leadArm: { elbow: { x: 110, y: 56 }, hand: { x: 126, y: 48 }, color: 'red', gloveAngle: -20 },
    rearArm: { elbow: { x: 74, y: 70 }, hand: { x: 92, y: 50 }, color: 'white', gloveAngle: -20 },
    arrows: [{ d: 'M128 38 Q112 24 94 36' }],
    badges: [{ text: badges[2] || '3', x: 116, y: 22, active: true }],
  });
  return {
    moveNumber,
    mode: 'sequence',
    panels: [
      { title: `1. ${badges[0] || 'OPEN'}`, subtitle: 'Establish range', pose: p1, footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: `2. ${badges[1] || 'CHAIN'}`, subtitle: subtitle, pose: p2, footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 68, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
      { title: `3. ${badges[2] || 'FINISH'}`, subtitle: 'Reset & exit', pose: p3, footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L80 42' }, { d: 'M100 57 L120 72' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [p1, p2, p3],
  };
}

// ---------- COMPLETE 30-MOVE DIAGRAM DICTIONARY ----------

export const MOVE_DIAGRAMS: Record<number, MoveDiagramSpec> = {
  // 01. Orthodox / Southpaw Stance — EXACT reference match!
  1: {
    moveNumber: 1,
    mode: 'comparison',
    panels: [
      {
        title: 'ORTHODOX STANCE',
        subtitle: '(Left Hand / Foot Forward)',
        pose: baseStance(1, true, true),
        footwork: orthoFootwork(),
      },
      {
        title: 'SOUTHPAW STANCE',
        subtitle: '(Right Hand / Foot Forward)',
        pose: baseStance(-1, false, false),
        footwork: southpawFootwork(),
      },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, true), {
        angleArc: { d: 'M72 128 A18 18 0 0 1 92 128', label: '45°', labelPos: { x: 96, y: 122 } },
      }),
      baseStance(1, true, true),
    ],
  },

  // 02. High Guard Position
  2: {
    moveNumber: 2,
    mode: 'sequence',
    panels: [
      {
        title: '1. HANDS HIGH',
        subtitle: 'Gloves on cheekbones',
        pose: withPose(baseStance(1, true, true), {
          leadArm: { elbow: { x: 91, y: 69 }, hand: { x: 95, y: 41 }, color: 'red', gloveAngle: -15 },
          rearArm: { elbow: { x: 75, y: 69 }, hand: { x: 85, y: 42 }, color: 'red', gloveAngle: -15 },
        }),
        footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }),
      },
      {
        title: '2. CHIN TUCKED',
        subtitle: 'Elbows pin ribs',
        pose: withPose(baseStance(1, true, true), {
          head: { x: 84, y: 36 },
          leadArm: { elbow: { x: 90, y: 74 }, hand: { x: 94, y: 43 }, color: 'red', gloveAngle: -10 },
          rearArm: { elbow: { x: 74, y: 74 }, hand: { x: 86, y: 44 }, color: 'white', gloveAngle: -10 },
          arrows: [{ d: 'M84 18 L84 28' }],
        }),
        footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }),
      },
      {
        title: '3. RESET SHELL',
        subtitle: 'Eyes over eyebrows',
        pose: withPose(baseStance(1, true, true), {
          head: { x: 83, y: 34 },
          leadArm: { elbow: { x: 91, y: 72 }, hand: { x: 95, y: 42 }, color: 'red', gloveAngle: -10 },
          rearArm: { elbow: { x: 74, y: 72 }, hand: { x: 86, y: 42 }, color: 'red', gloveAngle: -10 },
          arrows: [{ d: 'M106 42 L124 42', dashed: true }],
        }),
        footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }),
      },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, true), { leadArm: { elbow: { x: 91, y: 69 }, hand: { x: 95, y: 41 }, color: 'red' } }),
      withPose(baseStance(1, true, true), { head: { x: 84, y: 36 }, arrows: [{ d: 'M84 16 L84 26' }] }),
      withPose(baseStance(1, true, true), { head: { x: 83, y: 34 }, arrows: [{ d: 'M106 42 L124 42', dashed: true }] }),
    ],
  },

  // 03. Basic Step Forward & Back (Comparison)
  3: {
    moveNumber: 3,
    mode: 'comparison',
    panels: [
      {
        title: 'STEP FORWARD',
        subtitle: '(Lead Foot First → Rear Slides)',
        pose: withPose(baseStance(1, true, false), {
          leadFoot: { x: 112, y: 136 },
          leadKnee: { x: 102, y: 109 },
          arrows: [{ d: 'M56 126 L88 126' }, { d: 'M100 126 L124 126' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M78 24 L94 12' }, { d: 'M122 66 L138 54' }],
          angleArc: undefined,
          widthNote: { text: 'Same width', x: 44, y: 84 },
        }),
      },
      {
        title: 'STEP BACK',
        subtitle: '(Rear Foot First → Lead Follows)',
        pose: withPose(baseStance(1, false, true), {
          rearFoot: { x: 46, y: 136 },
          rearKnee: { x: 58, y: 109 },
          arrows: [{ d: 'M104 126 L72 126' }, { d: 'M60 126 L36 126' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M122 90 L106 102' }, { d: 'M78 48 L62 60' }],
          angleArc: undefined,
          widthNote: { text: 'Never cross', x: 44, y: 84 },
        }),
      },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, false), { leadFoot: { x: 114, y: 136 }, arrows: [{ d: 'M88 126 L124 126' }] }),
      withPose(baseStance(1, false, true), { rearFoot: { x: 46, y: 136 }, arrows: [{ d: 'M72 126 L36 126' }] }),
    ],
  },

  // 04. Side-to-Side Lateral Step (Comparison)
  4: {
    moveNumber: 4,
    mode: 'comparison',
    panels: [
      {
        title: 'STEP LEFT',
        subtitle: '(Push Right → Left Moves First)',
        pose: withPose(baseStance(1, true, false), {
          arrows: [{ d: 'M116 84 L48 84' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M68 36 L42 36' }, { d: 'M112 78 L86 78' }],
          angleArc: undefined,
          widthNote: { text: 'Stay on rails', x: 142, y: 38 },
        }),
      },
      {
        title: 'STEP RIGHT',
        subtitle: '(Push Left → Right Moves First)',
        pose: withPose(baseStance(1, false, true), {
          arrows: [{ d: 'M48 84 L116 84' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M132 78 L158 78' }, { d: 'M88 36 L114 36' }],
          angleArc: undefined,
          widthNote: { text: 'Head stays level', x: 52, y: 84 },
        }),
      },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, false), { head: { x: 83, y: 36 }, shoulderY: 54, hipY: 88 }),
      withPose(baseStance(1, true, false), { arrows: [{ d: 'M116 84 L48 84' }] }),
      withPose(baseStance(1, false, true), { arrows: [{ d: 'M48 84 L116 84' }] }),
    ],
  },

  // 05. The Jab (1)
  5: makeStraightJab(),

  // 06. The Cross (2)
  6: makeStraightCross(),

  // 07. 1-2 Jab-Cross Combo
  7: makeComboSpec(7, ['1 JAB', '2 CROSS', 'RESET'], 'Swap shoulders'),

  // 08. Lead Hook (3)
  8: makeHookSpec(8, true, false),

  // 09. Rear Hook (4)
  9: makeHookSpec(9, false, false),

  // 10. Lead Uppercut (5)
  10: makeUppercutSpec(10, true),

  // 11. Rear Uppercut (6)
  11: makeUppercutSpec(11, false),

  // 12. Body Jab
  12: {
    moveNumber: 12,
    mode: 'sequence',
    panels: [
      { title: '1. DROP LEVEL', subtitle: 'Bend knees straight', pose: withPose(baseStance(1, true, false), { head: { x: 84, y: 44 }, shoulderY: 62, hipY: 96, leadKnee: { x: 100, y: 116 }, rearKnee: { x: 64, y: 116 }, arrows: [{ d: 'M84 18 L84 32' }] }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. STRAIGHT LOW', subtitle: 'Target solar plexus', pose: withPose(baseStance(1, true, false), { head: { x: 86, y: 45 }, shoulderY: 63, hipY: 96, leadArm: { elbow: { x: 108, y: 74 }, hand: { x: 140, y: 78 }, color: 'red', gloveAngle: 10 }, arrows: [{ d: 'M98 76 L142 84' }] }), footwork: orthoFootwork({ leftFoot: { x: 84, y: 28, angle: 35, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. EXIT LOW', subtitle: 'Rear hand shields chin', pose: withPose(baseStance(1, true, false), { head: { x: 80, y: 40 }, arrows: [{ d: 'M72 44 L48 44', dashed: true }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L80 72' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, false), { head: { x: 84, y: 44 }, shoulderY: 62, hipY: 96, arrows: [{ d: 'M84 18 L84 32' }] }),
      withPose(baseStance(1, true, false), { head: { x: 86, y: 45 }, shoulderY: 63, hipY: 96, leadArm: { elbow: { x: 108, y: 74 }, hand: { x: 140, y: 78 }, color: 'red' }, arrows: [{ d: 'M98 76 L142 84' }] }),
      withPose(baseStance(1, true, false), { head: { x: 80, y: 40 }, arrows: [{ d: 'M72 44 L48 44', dashed: true }] }),
    ],
  },

  // 13. Body Cross
  13: {
    moveNumber: 13,
    mode: 'sequence',
    panels: [
      { title: '1. DROP & SLIP', subtitle: 'Clear jab line', pose: withPose(baseStance(1, false, true), { head: { x: 78, y: 44 }, shoulderY: 62, hipY: 96, leadKnee: { x: 96, y: 116 }, rearKnee: { x: 64, y: 116 } }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. SPEAR LOW', subtitle: 'Turn back heel', pose: withPose(baseStance(1, false, true), { head: { x: 84, y: 45 }, shoulderY: 63, hipY: 96, rearArm: { elbow: { x: 110, y: 74 }, hand: { x: 142, y: 78 }, color: 'red', gloveAngle: 10 }, rearFoot: { x: 52, y: 134 }, arrows: [{ d: 'M96 76 L144 82' }] }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 74, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. SPRING BACK', subtitle: 'Lead covers temple', pose: withPose(baseStance(1, false, true), { arrows: [{ d: 'M136 74 L96 58', dashed: true }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L118 70' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, false, true), { head: { x: 78, y: 44 }, shoulderY: 62, hipY: 96 }),
      withPose(baseStance(1, false, true), { head: { x: 84, y: 45 }, shoulderY: 63, hipY: 96, rearArm: { elbow: { x: 110, y: 74 }, hand: { x: 142, y: 78 }, color: 'red' }, arrows: [{ d: 'M96 76 L144 82' }] }),
      withPose(baseStance(1, false, true), { arrows: [{ d: 'M136 74 L96 58', dashed: true }] }),
    ],
  },

  // 14. Liver Shot / Lead Hook to Body
  14: makeHookSpec(14, true, true),

  // 15. Double Jab
  15: makeComboSpec(15, ['1 FEELER', '1 HARDER', 'RESET'], 'Half-retract fast'),

  // 16. Slip Left
  16: {
    moveNumber: 16,
    mode: 'sequence',
    panels: [
      { title: '1. CENTER GUARD', subtitle: 'Eyes locked forward', pose: baseStance(1, true, false), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. SLIP OUTSIDE', subtitle: 'Right shoulder to knee', pose: withPose(baseStance(1, true, false), { head: { x: 70, y: 36 }, shoulderOffsetX: -10, arrows: [{ d: 'M96 18 Q80 22 68 32' }, { d: 'M136 22 L92 22', dashed: true, color: 'gray' }] }), footwork: orthoFootwork({ leftFoot: { x: 78, y: 36, angle: 35, filled: 'red-tint', label: 'Load front' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. READY COUNTER', subtitle: 'Loaded lead hook', pose: withPose(baseStance(1, true, false), { head: { x: 73, y: 35 }, arrows: [{ d: 'M78 44 Q98 40 116 44' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L82 40' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, false), { head: { x: 69, y: 37 }, shoulderOffsetX: -10, arrows: [{ d: 'M94 20 L68 28' }] }),
      withPose(baseStance(1, true, false), { head: { x: 73, y: 35 }, arrows: [{ d: 'M82 44 L118 44' }] }),
    ],
  },

  // 17. Slip Right
  17: {
    moveNumber: 17,
    mode: 'sequence',
    panels: [
      { title: '1. STAY TALL', subtitle: 'Gloves touch cheeks', pose: baseStance(1, false, true), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. SLIP RIGHT', subtitle: 'Load rear hip', pose: withPose(baseStance(1, false, true), { head: { x: 96, y: 37 }, shoulderOffsetX: 10, arrows: [{ d: 'M74 20 Q88 22 98 32' }, { d: 'M32 22 L76 22', dashed: true, color: 'gray' }] }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 45, filled: 'red-tint', label: 'Load rear' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. FIRE CROSS', subtitle: 'Spring off back toe', pose: withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 108, y: 50 }, hand: { x: 140, y: 48 }, color: 'red' }, arrows: [{ d: 'M98 42 L138 42' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L118 72' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, false, true),
      withPose(baseStance(1, false, true), { head: { x: 96, y: 37 }, shoulderOffsetX: 10, arrows: [{ d: 'M72 22 L98 30' }] }),
      withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 108, y: 50 }, hand: { x: 140, y: 48 }, color: 'red' }, arrows: [{ d: 'M98 42 L138 42' }] }),
    ],
  },

  // 18. Pull-Back Counter
  18: {
    moveNumber: 18,
    mode: 'sequence',
    panels: [
      { title: '1. PLANT FEET', subtitle: 'Weight on balls', pose: baseStance(1, false, true), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. PULL BACK', subtitle: 'Sit into rear hip', pose: withPose(baseStance(1, false, true), { head: { x: 64, y: 35 }, shoulderOffsetX: -12, arrows: [{ d: 'M94 26 L66 26' }, { d: 'M140 44 L106 44', dashed: true, color: 'gray' }] }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 35, filled: 'red-tint', label: '60% rear' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. COUNTER 2', subtitle: 'Spring straight in', pose: withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 112, y: 50 }, hand: { x: 144, y: 48 }, color: 'red' }, arrows: [{ d: 'M76 40 L140 40' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M118 72 L86 42' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, false, true),
      withPose(baseStance(1, false, true), { head: { x: 64, y: 35 }, shoulderOffsetX: -12, arrows: [{ d: 'M96 26 L66 26' }] }),
      withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 112, y: 50 }, hand: { x: 144, y: 48 }, color: 'red' } }),
    ],
  },

  // 19. Bob & Weave (Roll Under)
  19: {
    moveNumber: 19,
    mode: 'sequence',
    panels: [
      { title: '1. EYES ON HOOK', subtitle: 'Stay in guard', pose: withPose(baseStance(1, true, true), { arrows: [{ d: 'M42 22 L120 22', dashed: true, color: 'red' }] }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. DUCK U-CURVE', subtitle: 'Bend knees, straight back', pose: withPose(baseStance(1, true, true), { head: { x: 80, y: 50 }, shoulderY: 66, hipY: 98, leadKnee: { x: 98, y: 118 }, rearKnee: { x: 62, y: 118 }, arrows: [{ d: 'M52 28 Q80 68 112 28' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M78 36 L116 36' }], angleArc: undefined, widthNote: undefined }) },
      { title: '3. RISE LOADED', subtitle: 'Opposite hip coiled', pose: withPose(baseStance(1, true, false), { head: { x: 94, y: 33 }, arrows: [{ d: 'M94 52 L116 34' }] }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 40, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, true), { arrows: [{ d: 'M42 22 L120 22', dashed: true }] }),
      withPose(baseStance(1, true, true), { head: { x: 80, y: 50 }, shoulderY: 66, hipY: 98, arrows: [{ d: 'M52 28 Q80 68 112 28' }] }),
      withPose(baseStance(1, true, false), { head: { x: 94, y: 33 }, arrows: [{ d: 'M94 52 L116 34' }] }),
    ],
  },

  // 20. Parry / Catch the Jab
  20: {
    moveNumber: 20,
    mode: 'sequence',
    panels: [
      { title: '1. OPEN PALM', subtitle: 'At cheek line', pose: baseStance(1, false, true), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. 2-INCH TAP', subtitle: 'Deflect downward', pose: withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 92, y: 66 }, hand: { x: 112, y: 48 }, color: 'red', gloveAngle: 15 }, arrows: [{ d: 'M146 42 L106 48', color: 'gray', dashed: true }, { d: 'M116 40 Q108 54 114 66' }] }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '3. SNAP HOME', subtitle: 'Jab lane opens', pose: withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 108, y: 50 }, hand: { x: 140, y: 48 }, color: 'red' }, arrows: [{ d: 'M100 40 L138 40' }] }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, false, true),
      withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 92, y: 66 }, hand: { x: 112, y: 48 }, color: 'red' }, arrows: [{ d: 'M118 38 L108 60' }] }),
      withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 108, y: 50 }, hand: { x: 140, y: 48 }, color: 'red' } }),
    ],
  },

  // 21. Blocking Hooks (Ear Muff)
  21: {
    moveNumber: 21,
    mode: 'sequence',
    panels: [
      { title: '1. READ HOOK', subtitle: 'Tuck chin tight', pose: baseStance(1, true, true), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. COMB HAIR', subtitle: 'Glove behind ear', pose: withPose(baseStance(1, true, true), { leadArm: { elbow: { x: 90, y: 66 }, hand: { x: 86, y: 31 }, color: 'red', gloveAngle: -10 }, rearArm: { elbow: { x: 74, y: 68 }, hand: { x: 86, y: 45 }, color: 'white' }, arrows: [{ d: 'M132 34 L94 34', color: 'gray', dashed: true }] }), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '3. FIRE BACK', subtitle: 'Loaded hip return', pose: withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 110, y: 56 }, hand: { x: 126, y: 48 }, color: 'red' }, arrows: [{ d: 'M128 38 Q112 24 94 36' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L84 42' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, true, true),
      withPose(baseStance(1, true, true), { leadArm: { elbow: { x: 90, y: 66 }, hand: { x: 86, y: 31 }, color: 'red' }, arrows: [{ d: 'M132 34 L94 34', color: 'gray', dashed: true }] }),
      withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 110, y: 56 }, hand: { x: 126, y: 48 }, color: 'red' } }),
    ],
  },

  // 22. Pivot (Lead Foot) — Comparison
  22: {
    moveNumber: 22,
    mode: 'comparison',
    panels: [
      {
        title: 'ANCHOR LEAD BALL',
        subtitle: '(60% Weight on Front Foot)',
        pose: withPose(baseStance(1, true, false), {
          leadKnee: { x: 96, y: 108 },
          rearFoot: { x: 54, y: 134 },
          arrows: [{ d: 'M56 122 A36 22 0 0 0 112 126' }],
        }),
        footwork: orthoFootwork({
          leftFoot: { x: 96, y: 42, angle: 35, filled: 'red-tint', label: 'Pivot pin', labelX: 70, labelY: 34, labelAnchor: 'end' },
          rightFoot: { x: 122, y: 84, angle: 35, label: 'Start', labelX: 142, labelY: 88, labelAnchor: 'start' },
          arrows: [{ d: 'M118 82 A38 38 0 0 1 68 78' }],
          angleArc: { d: 'M114 68 A24 24 0 0 1 82 72', label: '45°–90°', labelPos: { x: 96, y: 104 } },
          widthNote: undefined,
        }),
      },
      {
        title: 'SWING REAR LEG',
        subtitle: '(Exit Completely Off Line)',
        pose: withPose(baseStance(1, true, true), {
          arrows: [{ d: 'M48 64 A40 20 0 0 1 112 64', color: 'blue' }],
        }),
        footwork: orthoFootwork({
          leftFoot: { x: 96, y: 42, angle: -25, filled: 'red-tint', label: 'Spin ball', labelX: 122, labelY: 32, labelAnchor: 'start' },
          rightFoot: { x: 64, y: 78, angle: -25, label: 'New angle', labelX: 48, labelY: 82, labelAnchor: 'end' },
          arrows: [{ d: 'M100 42 L74 68', dashed: true }],
          angleArc: { d: 'M96 66 A22 22 0 0 1 72 60', label: '90° exit', labelPos: { x: 112, y: 98 } },
          widthNote: undefined,
        }),
      },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, false), { arrows: [{ d: 'M56 122 A36 22 0 0 0 112 126' }] }),
      withPose(baseStance(1, true, true), { arrows: [{ d: 'M48 64 A40 20 0 0 1 112 64', color: 'blue' }] }),
    ],
  },

  // 23. Check Hook
  23: {
    moveNumber: 23,
    mode: 'sequence',
    panels: [
      { title: '1. TRAP RANGE', subtitle: 'Load front leg', pose: baseStance(1, true, false), footwork: orthoFootwork({ angleArc: undefined, widthNote: undefined }) },
      { title: '2. HOOK & SPIN', subtitle: 'Pivot on impact', pose: withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 112, y: 54 }, hand: { x: 128, y: 48 }, color: 'red' }, arrows: [{ d: 'M130 36 Q114 24 94 36' }, { d: 'M58 126 A32 16 0 0 0 108 128', color: 'blue' }] }), footwork: orthoFootwork({ leftFoot: { x: 96, y: 40, angle: 35, filled: 'red-tint' }, arrows: [{ d: 'M122 80 A36 36 0 0 1 74 78' }], angleArc: undefined, widthNote: undefined }) },
      { title: '3. LAND SAFE', subtitle: 'Off their charge', pose: baseStance(1, true, true), footwork: orthoFootwork({ leftFoot: { x: 96, y: 42, angle: -25 }, rightFoot: { x: 64, y: 78, angle: -25 }, arrows: [{ d: 'M100 42 L134 26', dashed: true, color: 'gray' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 112, y: 54 }, hand: { x: 128, y: 48 }, color: 'red' }, arrows: [{ d: 'M58 126 A32 16 0 0 0 108 128', color: 'blue' }] }),
      baseStance(1, true, true),
    ],
  },

  // 24. Overhand Right
  24: {
    moveNumber: 24,
    mode: 'sequence',
    panels: [
      { title: '1. SLIP OUTSIDE', subtitle: 'Head left off line', pose: withPose(baseStance(1, false, true), { head: { x: 72, y: 38 }, shoulderOffsetX: -8 }), footwork: orthoFootwork({ leftFoot: { x: 74, y: 34, angle: 35, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
      { title: '2. LOOP OVER TOP', subtitle: 'Elbow above wrist', pose: withPose(baseStance(1, false, true), { head: { x: 76, y: 38 }, rearArm: { elbow: { x: 102, y: 30 }, hand: { x: 132, y: 40 }, color: 'red', gloveAngle: 30 }, arrows: [{ d: 'M68 38 Q102 6 138 38' }] }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 78, filled: 'red-tint' }, angleArc: undefined, widthNote: undefined }) },
      { title: '3. ROLL EXIT', subtitle: 'Never fall forward', pose: withPose(baseStance(1, true, true), { head: { x: 82, y: 46 }, shoulderY: 64, hipY: 96, arrows: [{ d: 'M102 36 Q82 62 60 36' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M100 57 L74 46' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, false, true), { head: { x: 72, y: 38 }, shoulderOffsetX: -8 }),
      withPose(baseStance(1, false, true), { rearArm: { elbow: { x: 102, y: 30 }, hand: { x: 132, y: 40 }, color: 'red' }, arrows: [{ d: 'M68 38 Q102 6 138 38' }] }),
      withPose(baseStance(1, true, true), { head: { x: 82, y: 46 }, shoulderY: 64, hipY: 96 }),
    ],
  },

  // 25. Step-In Jab
  25: {
    moveNumber: 25,
    mode: 'sequence',
    panels: [
      { title: '1. REAR SPRING', subtitle: 'Load back calf', pose: withPose(baseStance(1, true, false), { rearKnee: { x: 64, y: 112 } }), footwork: orthoFootwork({ rightFoot: { x: 122, y: 78, angle: 35, filled: 'red-tint', label: 'Push off' }, angleArc: undefined, widthNote: undefined }) },
      { title: '2. LAND IN SYNC', subtitle: 'Foot + fist together', pose: withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 112, y: 50 }, hand: { x: 143, y: 48 }, color: 'red' }, leadFoot: { x: 116, y: 136 }, arrows: [{ d: 'M98 40 L140 40' }, { d: 'M90 128 L124 128' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M116 74 L86 42' }, { d: 'M78 24 L98 12' }], angleArc: undefined, widthNote: undefined }) },
      { title: '3. MATCH BASE', subtitle: 'Slide rear foot up', pose: baseStance(1, true, false), footwork: orthoFootwork({ arrows: [{ d: 'M126 84 L112 66' }], angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, false), { rearKnee: { x: 64, y: 112 } }),
      withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 112, y: 50 }, hand: { x: 143, y: 48 }, color: 'red' }, leadFoot: { x: 116, y: 136 } }),
      baseStance(1, true, false),
    ],
  },

  // 26. Pendulum Step — Comparison
  26: {
    moveNumber: 26,
    mode: 'comparison',
    panels: [
      {
        title: 'BURST IN',
        subtitle: '(Rear Foot Replaces Lead)',
        pose: withPose(baseStance(1, true, false), {
          arrows: [{ d: 'M48 122 L92 122' }, { d: 'M62 72 Q86 58 112 72' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M116 72 L86 44' }, { d: 'M74 32 L54 16' }],
          angleArc: undefined,
          widthNote: { text: 'Light ankles', x: 48, y: 84 },
        }),
      },
      {
        title: 'SPRING OUT',
        subtitle: '(Push Lead Back Instantly)',
        pose: withPose(baseStance(1, false, true), {
          arrows: [{ d: 'M112 122 L68 122' }, { d: 'M112 72 Q86 58 62 72' }],
        }),
        footwork: orthoFootwork({
          arrows: [{ d: 'M84 42 L114 70' }, { d: 'M126 82 L144 98' }],
          angleArc: undefined,
          widthNote: { text: 'Steady head', x: 48, y: 84 },
        }),
      },
    ],
    stepThumbs: [
      baseStance(1, true, false),
      withPose(baseStance(1, true, false), { arrows: [{ d: 'M48 122 L92 122' }] }),
      withPose(baseStance(1, false, true), { arrows: [{ d: 'M112 122 L68 122' }] }),
    ],
  },

  // 27. L-Step Angle Out
  27: {
    moveNumber: 27,
    mode: 'sequence',
    panels: [
      { title: '1. LEAD LATERAL', subtitle: 'Step off center', pose: withPose(baseStance(1, true, false), { arrows: [{ d: 'M82 126 L56 126' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M78 36 L52 36' }], angleArc: undefined, widthNote: undefined }) },
      { title: '2. SWEEP L-CORNER', subtitle: 'Rear behind lead', pose: withPose(baseStance(1, true, true), { arrows: [{ d: 'M106 118 L70 118 L70 138', color: 'blue' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M122 78 L122 44 L96 44' }], angleArc: { d: 'M106 44 L106 58 L122 58', label: '90° L', labelPos: { x: 136, y: 40 } }, widthNote: undefined }) },
      { title: '3. SQUARE NEW LINE', subtitle: 'Face blind flank', pose: baseStance(1, true, true), footwork: orthoFootwork({ leftFoot: { x: 74, y: 36, angle: -20 }, rightFoot: { x: 112, y: 74, angle: -20 }, angleArc: undefined, widthNote: undefined }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, false), { arrows: [{ d: 'M82 126 L56 126' }] }),
      withPose(baseStance(1, true, true), { arrows: [{ d: 'M106 118 L70 118 L70 138', color: 'blue' }] }),
      baseStance(1, true, true),
    ],
  },

  // 28. 1-2-3 (Jab-Cross-Hook)
  28: makeComboSpec(28, ['1 JAB', '2 CROSS', '3 HOOK'], 'Fluid hip rewind'),

  // 29. 1-2-5-2 (Classic Finish)
  29: makeComboSpec(29, ['1–2 SETUP', '5 UPPERCUT', '2 FINISH'], 'Split high guard'),

  // 30. 3-Min Shadowboxing Flow
  30: {
    moveNumber: 30,
    mode: 'sequence',
    panels: [
      { title: '1. FIND RHYTHM', subtitle: 'Jabs & feints', pose: withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 108, y: 50 }, hand: { x: 138, y: 48 }, color: 'red' }, arrows: [{ d: 'M96 40 L134 40' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M78 36 L94 24' }, { d: 'M122 78 L106 90' }], angleArc: undefined, widthNote: undefined }) },
      { title: '2. COMBO + EXIT', subtitle: 'Slip or roll out', pose: withPose(baseStance(1, false, true), { head: { x: 74, y: 42 }, shoulderY: 60, hipY: 94, rearArm: { elbow: { x: 108, y: 54 }, hand: { x: 136, y: 50 }, color: 'red' }, arrows: [{ d: 'M54 32 Q80 62 108 32' }] }), footwork: orthoFootwork({ arrows: [{ d: 'M118 78 A34 34 0 0 1 74 74' }], angleArc: undefined, widthNote: undefined }) },
      { title: '3. FINISH HIGH', subtitle: 'Guard under fatigue', pose: withPose(baseStance(1, true, true), { head: { x: 83, y: 34 }, leadArm: { elbow: { x: 91, y: 72 }, hand: { x: 95, y: 42 }, color: 'red' }, rearArm: { elbow: { x: 74, y: 72 }, hand: { x: 86, y: 42 }, color: 'red' } }), footwork: orthoFootwork({ angleArc: undefined, widthNote: { text: 'Stay balanced', x: 46, y: 84 } }) },
    ],
    stepThumbs: [
      withPose(baseStance(1, true, false), { leadArm: { elbow: { x: 108, y: 50 }, hand: { x: 138, y: 48 }, color: 'red' } }),
      withPose(baseStance(1, false, true), { head: { x: 74, y: 42 }, arrows: [{ d: 'M54 32 Q80 62 108 32' }] }),
      withPose(baseStance(1, true, true), { head: { x: 83, y: 34 } }),
    ],
  },
};
