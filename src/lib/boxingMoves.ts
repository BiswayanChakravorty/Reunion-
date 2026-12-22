export type BoxingMoveCategory = 'Punches' | 'Defense' | 'Footwork' | 'Combos';

export type BoxingIconKind =
  | 'stance'
  | 'guard'
  | 'step-fb'
  | 'step-lat'
  | 'jab'
  | 'cross'
  | 'combo-12'
  | 'hook-lead'
  | 'hook-rear'
  | 'upper-lead'
  | 'upper-rear'
  | 'body-jab'
  | 'body-cross'
  | 'liver-hook'
  | 'double-jab'
  | 'slip-left'
  | 'slip-right'
  | 'pull-back'
  | 'bob-weave'
  | 'parry'
  | 'earmuff'
  | 'pivot'
  | 'check-hook'
  | 'overhand'
  | 'step-jab'
  | 'pendulum'
  | 'l-step'
  | 'combo-123'
  | 'combo-1252'
  | 'shadowbox';

export interface MoveStep {
  number: 1 | 2 | 3;
  heading: string;
  cue: string;
  description: string;
}

export interface BoxingMove {
  id: string;
  number: number; // 1..30
  name: string;
  category: BoxingMoveCategory;
  icon: BoxingIconKind;
  summary: string;
  prescription: string;
  steps: [MoveStep, MoveStep, MoveStep];
  focusChecklist: string[];
}

export const BOXING_MOVES: BoxingMove[] = [
  {
    id: 'move-01-stance',
    number: 1,
    name: 'Orthodox/Southpaw Stance',
    category: 'Footwork',
    icon: 'stance',
    summary: 'Your balanced foundation for power, reach, and instant defense.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Shoulder-width staggered feet',
        description: 'Place your non-dominant foot forward (Orthodox: left lead; Southpaw: right lead) and step your rear foot back at a 45° angle.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Soft knees, rear heel up',
        description: 'Keep your weight evenly centered at 50/50 on the balls of both feet with knees unlocked and hips angled sideways to shrink your target.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Chin tucked, elbows heavy',
        description: 'Raise both gloves to cheekbones, drop elbows against your ribs, and bounce softly in place without crossing your feet.',
      },
    ],
    focusChecklist: ['Feet wider than hip line', 'Rear heel slightly lifted', 'Weight balanced 50/50'],
  },
  {
    id: 'move-02-high-guard',
    number: 2,
    name: 'High Guard Position',
    category: 'Defense',
    icon: 'guard',
    summary: 'Lock down your chin, jaw, and ribs before throwing a single shot.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Knuckles touching cheekbones',
        description: 'Place both gloves high beside your temples with palms facing slightly inward so forearms run straight down your torso.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Bury chin to chest',
        description: 'Tuck your chin down between your shoulders and peer forward over your eyebrows — never tilt your head backward.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Pin elbows to ribs',
        description: 'Flare out only slightly to see through the window, inhale calm breaths, and snap straight back here after every punch.',
      },
    ],
    focusChecklist: ['Gloves touch cheekbones', 'Elbows shield floating ribs', 'Eyes forward over brow'],
  },
  {
    id: 'move-03-step-fb',
    number: 3,
    name: 'Basic Step Forward & Back',
    category: 'Footwork',
    icon: 'step-fb',
    summary: 'Control range smoothly without ever narrowing or crossing your base.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Load the pushing foot',
        description: 'Start balanced in your stance with guard up. To step forward, push off your rear foot; to step back, push off your lead foot.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Closest foot moves first',
        description: 'Move your lead foot 6 inches forward first, then slide the rear foot the exact same 6 inches to preserve your base width.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Keep feet on rails',
        description: 'Reverse the sequence moving backward: rear foot slides back first, then lead foot follows. Never lift both feet high off the floor.',
      },
    ],
    focusChecklist: ['No crossed feet', 'Identical base width on landing', 'Guard stays high while moving'],
  },
  {
    id: 'move-04-step-lat',
    number: 4,
    name: 'Side-to-Side Lateral Step',
    category: 'Footwork',
    icon: 'step-lat',
    summary: 'Circle off straight-line attacks while keeping your centerline safe.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Stay low in hips',
        description: 'Bend both knees slightly so your head stays at one level rather than bobbing upward as you push sideways.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Lead foot left, rear right',
        description: 'Moving left, push off your right foot and step left first. Moving right, push off your left foot and step right first.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Drag trailing foot square',
        description: 'Immediately pull the opposite foot back into your 45° stance so you stay balanced and ready to fire a counter immediately.',
      },
    ],
    focusChecklist: ['No foot clicking together', 'Head stays level', 'Ready to punch on landing'],
  },
  {
    id: 'move-05-jab',
    number: 5,
    name: 'The Jab (1)',
    category: 'Punches',
    icon: 'jab',
    summary: 'Your fastest weapon for range, timing, disruption, and defense.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Rear glove glued to cheek',
        description: 'Keep your lead fist relaxed inside your guard and pin your rear glove tight to your cheekbone before launching.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Push off rear toe',
        description: 'Drive straight off the ball of your rear foot while raising your lead shoulder slightly to shield your chin along the punch.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Turn palm down, snap back',
        description: 'Rotate your fist 90° horizontally at impact for full extension, then retract straight back along the exact same line to your cheek.',
      },
    ],
    focusChecklist: ['Full straight elbow extension', 'Rear hand never drops', 'Zero downward pull on retraction'],
  },
  {
    id: 'move-06-cross',
    number: 6,
    name: 'The Cross (2)',
    category: 'Punches',
    icon: 'cross',
    summary: 'Your straight power shot driven from the back heel through the hips.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Pin lead glove to jaw',
        description: 'Load your weight slightly toward the rear leg and glue your lead glove tightly against your lead cheekbone.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Crush the bug with heel',
        description: 'Pivot your rear heel outward while snapping your rear hip and shoulder forward before your elbow straightens out.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Chin behind rear shoulder',
        description: 'Turn your fist flat palm-down on full extension, keep your head centered, and rewind the hips fast to recover your stance.',
      },
    ],
    focusChecklist: ['Clear back-heel pivot', 'Hip turns before arm extends', 'Weight stays behind lead knee'],
  },
  {
    id: 'move-07-combo-12',
    number: 7,
    name: '1–2 Jab-Cross Combo',
    category: 'Combos',
    icon: 'combo-12',
    summary: 'The bread-and-butter straight combination behind every boxer’s game.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Eyes locked, chin down',
        description: 'Step gently into range with a crisp jab (1) without over-leaning, keeping your rear hand sealed against your jaw.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Swap shoulders in sync',
        description: 'As the jab pulls straight back to your cheek, simultaneously whip your rear hip forward to launch the cross (2) down the pipe.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Snap back and exit',
        description: 'Immediately recover both hands high to your cheekbones and shift your head slightly offline or step out of range.',
      },
    ],
    focusChecklist: ['Seamless shoulder swap', 'Jab returns to guard on cross', 'Balanced stance on finish'],
  },
  {
    id: 'move-08-lead-hook',
    number: 8,
    name: 'Lead Hook (3)',
    category: 'Punches',
    icon: 'hook-lead',
    summary: 'Short horizontal power punch that catches opponents circling out.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Rear hand seals jaw',
        description: 'Shift a small load onto your lead hip while keeping your rear glove firmly glued to your opposite cheekbone.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Pivot front foot, elbow level',
        description: 'Raise your lead elbow up level with your fist at a tight 90° bend and pivot sharply on the ball of your lead foot.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Whip hips, stop at center',
        description: 'Pull your lead shoulder around across the centerline without looping wide past your body, then drop right back to high guard.',
      },
    ],
    focusChecklist: ['Elbow level with shoulder', 'Front foot pivots inward', 'Compact arc (no slapping)'],
  },
  {
    id: 'move-09-rear-hook',
    number: 9,
    name: 'Rear Hook (4)',
    category: 'Punches',
    icon: 'hook-rear',
    summary: 'Heavy close-range looping shot powered by your back hip turnover.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Close range, lead hand high',
        description: 'Set up inside pocket range with your lead glove defending your temple and your weight seated solidly into both knees.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Lift elbow to 90° horizontal',
        description: 'Turn your rear heel outward as you lift your rear elbow parallel to the floor, driving your entire torso around the hook.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Rotate through, recoil fast',
        description: 'Transfer weight onto your lead hip cleanly, avoid swinging wide off balance, and pull the rear glove home instantly.',
      },
    ],
    focusChecklist: ['Tight 90° elbow lock', 'Lead glove guards jaw', 'Balanced deceleration'],
  },
  {
    id: 'move-10-lead-upper',
    number: 10,
    name: 'Lead Uppercut (5)',
    category: 'Punches',
    icon: 'upper-lead',
    summary: 'Splits right up through a tight high guard from close or mid range.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Dip lead shoulder, load knee',
        description: 'Bend your knees slightly and tilt your lead shoulder forward-down to compress energy into your lead leg without looking down.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Palm faces back toward you',
        description: 'Drop the lead hand just a few inches — never down to your waist — turning your palm to face your own chest.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Drive up through legs',
        description: 'Explode upward through your lead hip and pivot the lead foot, stopping at chin height before snapping straight back to guard.',
      },
    ],
    focusChecklist: ['Powered by legs, not arm windup', 'Palm faces inward', 'Rear hand glued to cheek'],
  },
  {
    id: 'move-11-rear-upper',
    number: 11,
    name: 'Rear Uppercut (6)',
    category: 'Punches',
    icon: 'upper-rear',
    summary: 'Devastating vertical punch rising straight up between the guard.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Seat weight on rear thigh',
        description: 'Keep your lead glove bolted to your forehead/cheek and bend the rear knee slightly to load upward vertical force.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Keep elbow tight to ribcage',
        description: 'Rotate your palm upward while driving your rear hip forward and pivoting the rear heel outward simultaneously.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Pop up to eye level, reset',
        description: 'Deliver the knuckles straight upward through the centerline target and immediately retract back into a compact shell.',
      },
    ],
    focusChecklist: ['Short compact drop only', 'Strong rear heel pivot', 'Chin stays tucked down'],
  },
  {
    id: 'move-12-body-jab',
    number: 12,
    name: 'Body Jab',
    category: 'Punches',
    icon: 'body-jab',
    summary: 'Drop levels safely to disrupt breathing and open up shots upstairs.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Bend knees, never waist',
        description: 'Keep your back straight and squat straight down 8–12 inches so your head clears under an incoming counter jab.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Step lead foot in cleanly',
        description: 'Pin your rear glove high across your jaw and fire the lead fist straight into the solar plexus while leaning slightly off-center.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Exit low before rising',
        description: 'Snap the punch straight home and step back or angle offline before lifting your head back up to standing height.',
      },
    ],
    focusChecklist: ['Level change with knees', 'Head moves off centerline', 'Rear glove covers chin'],
  },
  {
    id: 'move-13-body-cross',
    number: 13,
    name: 'Body Cross',
    category: 'Punches',
    icon: 'body-cross',
    summary: 'Spear the midsection hard while slipping outside your opponent’s jab.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Drop level & slip left',
        description: 'Drop straight down through both legs and angle your head slightly toward your lead hip to stay safe from counters.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Turn rear heel straight through',
        description: 'Shoot your rear fist horizontally into the belly button/ribs while rotating your rear shoulder all the way through.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Lead hand covers temple',
        description: 'Keep your lead glove locked tightly at your ear on impact, then spring back out of range before straightening up.',
      },
    ],
    focusChecklist: ['Back stays upright/athletic', 'Head drops outside the line', 'Full hip rotation on extension'],
  },
  {
    id: 'move-14-liver-shot',
    number: 14,
    name: 'Liver Shot / Lead Hook to Body',
    category: 'Punches',
    icon: 'liver-hook',
    summary: 'Whip up at a 45° angle right underneath the opponent’s right elbow.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Slip left, load front leg',
        description: 'Set up close by dropping your knees and bending slightly to your lead side to load power into the front hip.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Vertical fist, 45° upward arc',
        description: 'Drop your elbow below your shoulder and angle your knuckles palm-up/inward at 45° to dig sharply under the floating ribs.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Snap hips, roll back out',
        description: 'Drive up and across using your lead thigh and torso rotation, then pull the hand up high and roll out to the side.',
      },
    ],
    focusChecklist: ['Deep knee bend loads shot', 'Rear glove welded to jaw', '45° upward digging angle'],
  },
  {
    id: 'move-15-double-jab',
    number: 15,
    name: 'Double Jab',
    category: 'Combos',
    icon: 'double-jab',
    summary: 'Stutter the rhythm to break timing, blind the guard, and close distance.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Pop first jab as a feeler',
        description: 'Fire a quick, light first jab (1) while stepping your lead foot half a step in to draw the opponent’s reaction.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Half-retract, snap second',
        description: 'Return your lead glove just halfway back past your nose, immediately reload the rear toe push, and drive the second jab harder.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Finish high on guard',
        description: 'Retract the second jab straight to your cheekbone while settling your feet back into a wide, balanced base.',
      },
    ],
    focusChecklist: ['Distinct fast-hard rhythm', 'Second jab steps deeper', 'Rear guard never floats'],
  },
  {
    id: 'move-16-slip-left',
    number: 16,
    name: 'Slip Left',
    category: 'Defense',
    icon: 'slip-left',
    summary: 'Rotate cleanly outside the lead line to make straight punches miss by inches.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Stay tall inside high guard',
        description: 'Start composed with eyes forward and both hands touching your cheekbones — do not drop your arms when evading.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Right shoulder toward left knee',
        description: 'Twist sharply at the waist and bend your knees slightly, taking your head just outside the left shoulder line.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Load the left hip to counter',
        description: 'Keep your eyes locked forward the entire slip so your lead leg stays coiled to return with a fast jab or lead hook.',
      },
    ],
    focusChecklist: ['Eyes stay glued forward', 'Small efficient head movement', 'Both gloves stay glued up'],
  },
  {
    id: 'move-17-slip-right',
    number: 17,
    name: 'Slip Right',
    category: 'Defense',
    icon: 'slip-right',
    summary: 'Load your back hip while letting the straight jab sail past your left ear.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Keep chin behind knuckles',
        description: 'Relax your upper body inside your stance so you can react fast without leaning backward off balance.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Left shoulder toward right knee',
        description: 'Rotate your torso to the right while dipping slightly on your back knee — your head moves off center just 6 inches.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Coil rear cross immediately',
        description: 'Feel the tension loaded on your rear hip so you can explode back straight up with a sharp counter cross (2).',
      },
    ],
    focusChecklist: ['Head shifts off centerline only', 'Back leg loads weight', 'Gloves stay welded to jaw'],
  },
  {
    id: 'move-18-pull-back',
    number: 18,
    name: 'Pull-Back Counter',
    category: 'Defense',
    icon: 'pull-back',
    summary: 'Create inches of empty air so their punch falls short, then fire straight back.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Keep feet planted firmly',
        description: 'Stay anchored on the balls of both feet with slightly bent knees so you never drift backward onto your heels.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Sit back into rear hip',
        description: 'Pull your weight straight onto your rear leg and hinge your shoulders back just 6–8 inches — keep your chin buried down.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Spring straight into the cross',
        description: 'The moment the punch misses in front of your nose, drive immediately forward off your rear foot with a stinging cross (2).',
      },
    ],
    focusChecklist: ['Chin stays tucked down', 'Weight shifts to rear ball of foot', 'Immediate forward spring back'],
  },
  {
    id: 'move-19-bob-weave',
    number: 19,
    name: 'Bob & Weave (Roll Under)',
    category: 'Defense',
    icon: 'bob-weave',
    summary: 'Draw a smooth U-shape under incoming hooks while staying loaded to fire.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Sit down with straight spine',
        description: 'Never bow forward at the waist. Bend both knees like a mini-squat so your eyes remain forward on your opponent’s chest.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Carve a tight U-curve',
        description: 'Dip down smoothly under the hook path, transferring weight across from one leg to the opposite leg as you glide laterally.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Rise up on the opposite side',
        description: 'Stand back up tall with knees soft and high guard locked, ready to unload a counter hook or cross on the blind side.',
      },
    ],
    focusChecklist: ['Bends knees, not lower back', 'Eyes locked straight ahead', 'Smooth U-shape trajectory'],
  },
  {
    id: 'move-20-parry',
    number: 20,
    name: 'Parry / Catch the Jab',
    category: 'Defense',
    icon: 'parry',
    summary: 'Deflect straight punches with minimal hand travel and counter instantaneously.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Rear palm open at jaw line',
        description: 'Keep your rear glove glued tight to your cheek with the palm ready to face outward toward incoming straight traffic.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Small tap down-inward',
        description: 'Flick your rear hand forward only 2–3 inches to catch or brush the wrist slightly downward — never slap wide across your chest.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Snap right back to cheek',
        description: 'Return the hand home immediately and fire your free lead jab straight down the opening created by the parry.',
      },
    ],
    focusChecklist: ['Tiny 2–3 inch deflection', 'No reaching across centerline', 'Lead hand stays protecting jaw'],
  },
  {
    id: 'move-21-earmuff',
    number: 21,
    name: 'Blocking Hooks (Ear Muff)',
    category: 'Defense',
    icon: 'earmuff',
    summary: 'Absorb heavy hooks solidly on the thick cushion of your glove and forearm.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Comb your hair with glove',
        description: 'Bring the glove on the incoming side snugly behind your ear/temple so the forearm shields the entire jaw and jawline.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Lean slightly into the shot',
        description: 'Tighten your abs, tuck your elbow down to your ribs, and brace your shoulder slightly toward the impact to stay solid.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Load same-side counter',
        description: 'Use the absorbed pressure on that hip to whip straight back with your own hook or cross the instant impact hits.',
      },
    ],
    focusChecklist: ['Hand glued tight (no gap)', 'Elbow protects floating ribs', 'Opposite hand covers chin'],
  },
  {
    id: 'move-22-pivot',
    number: 22,
    name: 'Pivot (Lead Foot)',
    category: 'Footwork',
    icon: 'pivot',
    summary: 'Swing your rear leg around like a compass needle to instantly claim a fresh angle.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Anchor weight on front ball',
        description: 'Shift about 60% of your weight onto the ball of your lead foot while keeping both knees gently flexed and hands high.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Swing rear foot 45°–90°',
        description: 'Lift your lead heel slightly and sweep your rear foot clockwise or counter-clockwise around the pinned front ball of foot.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Drop straight back to stance',
        description: 'Set your rear foot cleanly back onto its rails so you are facing your new target square, ready to fire instantly.',
      },
    ],
    focusChecklist: ['Smooth front ball spin', 'Rear foot sweeps wide', 'Head stays centered & upright'],
  },
  {
    id: 'move-23-check-hook',
    number: 23,
    name: 'Check Hook',
    category: 'Combos',
    icon: 'check-hook',
    summary: 'Stop an aggressive opponent in their tracks by hooking and pivoting out simultaneously.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Load lead leg as they step in',
        description: 'Set your trap in mid-range with rear glove pinned to jaw, watching the opponent’s chest close distance.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Hook tight & anchor front ball',
        description: 'Launch a sharp, compact lead hook (3) across their chin while shifting your balance firmly onto the ball of your front foot.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Sweep rear leg out 90°',
        description: 'Mid-impact, swing your rear leg sharply back around behind you so you escape completely off their forward charge line.',
      },
    ],
    focusChecklist: ['Compact 90° hook arc', 'Pivot occurs with punch', 'Lands wide off the attack line'],
  },
  {
    id: 'move-24-overhand',
    number: 24,
    name: 'Overhand Right',
    category: 'Punches',
    icon: 'overhand',
    summary: 'Arc over the top of a jab while dropping your head completely outside the danger zone.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Slip head outside left',
        description: 'Step slightly forward-left with your lead foot and dip your head outside the opponent’s lead shoulder line.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Raise elbow slightly above wrist',
        description: 'Keep your lead hand tucked to your chest/cheek and drive your rear shoulder up and over like throwing a tight looping fastball.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Pivot rear heel, drop weight',
        description: 'Land heavy knuckles downward on the target line, maintain balance so you don’t stumble forward, and roll left out.',
      },
    ],
    focusChecklist: ['Head clears off straight line', 'Rear foot pivots hard', 'Controlled exit without falling'],
  },
  {
    id: 'move-25-step-jab',
    number: 25,
    name: 'Step-In Jab',
    category: 'Footwork',
    icon: 'step-jab',
    summary: 'Close serious distance fast while meeting your target at exact peak reach.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Load the rear calf spring',
        description: 'Compress gently onto the ball of your rear foot just outside punching range with hands high and calm.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Hand and front foot land together',
        description: 'Explode forward off the rear toe, shooting the jab straight out at the exact split-second your lead foot lands flat.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Slide rear foot up to match',
        description: 'Pull the trailing foot forward to re-establish stance width instantly so you stay safe and ready for a follow-up cross.',
      },
    ],
    focusChecklist: ['Fist & foot sync on impact', 'Zero over-reaching chest lean', 'Rear foot slides forward promptly'],
  },
  {
    id: 'move-26-pendulum',
    number: 26,
    name: 'Pendulum Step',
    category: 'Footwork',
    icon: 'pendulum',
    summary: 'Elastic in-and-out bouncing rhythm used to bait counters and snatch angles.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Light ankles, tall hips',
        description: 'Stand on the front pads of both feet with knees gently spring-loaded — heels never slam down heavy on the floor.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Rock weight front to back',
        description: 'Gently replace your front foot’s spot with your rear foot to burst forward, then instantly push back off the lead foot.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Keep head steady & calm',
        description: 'Stay relaxed inside your guard with small 4-inch bounces — control distance instead of hopping wildly up and down.',
      },
    ],
    focusChecklist: ['Small controlled bounces', 'Hands stay relaxed at chin', 'Instant push-back control'],
  },
  {
    id: 'move-27-l-step',
    number: 27,
    name: 'L-Step Angle Out',
    category: 'Footwork',
    icon: 'l-step',
    summary: 'Exit pressure smoothly off the ropes by drawing an L behind your lead foot.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Keep eyes on center',
        description: 'Starting inside your balanced stance, take a small controlled lateral step with your lead foot off the straight attack line.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Sweep rear foot around the corner',
        description: 'Immediately step your rear foot back and sideways around behind your lead foot, forming a sharp 90° L-shape exit.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Re-square guard on new line',
        description: 'Land wide and balanced facing the opponent’s blind flank so you can breathe safely or punish with a fresh combination.',
      },
    ],
    focusChecklist: ['Distinct lateral then back sweep', 'Never crosses feet', 'Square high guard on exit'],
  },
  {
    id: 'move-28-combo-123',
    number: 28,
    name: '1–2–3 (Jab-Cross-Hook)',
    category: 'Combos',
    icon: 'combo-123',
    summary: 'The classic three-punch rhythm combining straight length with tight hook power.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Snap the 1–2 straight',
        description: 'Open cleanly with a straight jab (1) into a rotating power cross (2), shifting weight cleanly toward your lead thigh.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Rewind right hip into left hook',
        description: 'As the cross pulls straight back to seal your jaw, use that rewind momentum to pivot your lead foot into a tight hook (3).',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Finish balanced & slip out',
        description: 'Bring your lead glove right back to your cheekbone and immediately roll or step off center to stay counter-proof.',
      },
    ],
    focusChecklist: ['Fluid 1-2-3 hip chain', 'Rear hand shields chin on hook', 'Defensive exit after 3'],
  },
  {
    id: 'move-29-combo-1252',
    number: 29,
    name: '1–2–5–2 (Classic Finish)',
    category: 'Combos',
    icon: 'combo-1252',
    summary: 'Split the guard up the middle with an uppercut, then finish down the pipe.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Establish range with 1–2',
        description: 'Fire a crisp jab-cross (1–2) to freeze their hands high on their cheekbones and shift your hips forward slightly.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Dip lead shoulder, rip 5',
        description: 'Pull your right hand back tight to your jaw while driving a compact lead uppercut (5) upward straight between their gloves.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Snap down the finishing 2',
        description: 'Rewind straight off the uppercut into one final thunderous cross (2), then pivot or step cleanly out of pocket range.',
      },
    ],
    focusChecklist: ['Tight uppercut lifts guard', 'Final cross rotates fully', 'Hands recover before exiting'],
  },
  {
    id: 'move-30-shadowbox',
    number: 30,
    name: '3-Min Shadowboxing Flow',
    category: 'Combos',
    icon: 'shadowbox',
    summary: 'Link punches, slips, pivots, and breathing into one calm, realistic round.',
    prescription: '30 Reps × 3 Sets',
    steps: [
      {
        number: 1,
        heading: 'Grip & Setup',
        cue: 'Set an imaginary opponent',
        description: 'Pick one visual reference point at eye level. Keep feet light and open your round slowly with jabs, feints, and lateral steps.',
      },
      {
        number: 2,
        heading: 'Position & Rotation',
        cue: 'Every combo gets an exit',
        description: 'Chain 1–2s, 1–2–3s, body shots, and angles — follow every punch cluster immediately with a slip, roll, or L-step pivot.',
      },
      {
        number: 3,
        heading: 'Execution & Reset',
        cue: 'Stay composed through fatigue',
        description: 'Exhale sharply through every punch, check your chin on the final 30 seconds, and finish hands high as the bell rings.',
      },
    ],
    focusChecklist: ['Continuous defense + movement', 'Sharp exhales on every combo', 'Guard stays high under fatigue'],
  },
];
