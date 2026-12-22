// Production config constants — configured via Vite env vars (Vercel & AI Studio)
export const DODO_CHECKOUT_URL = (
  import.meta.env.VITE_DODO_CHECKOUT_URL || ''
).trim();
export const DODO_PORTAL_URL = 'https://customer.dodopayments.com';
export const ENABLE_DEMO_UNLOCK =
  String(import.meta.env.VITE_DEMO_UNLOCK ?? 'true').toLowerCase() !== 'false';

import { CoachingSession, DrillItem } from './cornerTypes';
import heroBagImg from '../assets/images/cornerai_hero_bag_1797874011989.jpg';
import jabFrameImg from '../assets/images/cornerai_sample_jab_1797874012741.jpg';
import crossFrameImg from '../assets/images/cornerai_sample_cross_1797874013618.jpg';
import hookFrameImg from '../assets/images/cornerai_sample_hook_1797874013898.jpg';
import kickFrameImg from '../assets/images/cornerai_sample_kick_1797874012865.jpg';
import guardFrameImg from '../assets/images/cornerai_sample_guard_1797874014901.jpg';
import soloGarageImg from '../assets/images/cornerai_solo_garage_1797911999809.jpg';
import badHabitYoutubeImg from '../assets/images/cornerai_bad_habit_youtube_1797911999015.jpg';
import selfDefenseStanceImg from '../assets/images/cornerai_self_defense_stance_1797912000897.jpg';
import communityGymImg from '../assets/images/cornerai_community_gym_1797912000966.jpg';

export const CORNER_IMAGES = {
  heroBag: heroBagImg,
  jabFrame: jabFrameImg,
  crossFrame: crossFrameImg,
  hookFrame: hookFrameImg,
  kickFrame: kickFrameImg,
  guardFrame: guardFrameImg,
  soloGarage: soloGarageImg,
  badHabitYoutube: badHabitYoutubeImg,
  selfDefenseStance: selfDefenseStanceImg,
  communityGym: communityGymImg,
} as const;

export const SAMPLE_SESSIONS: CoachingSession[] = [
  {
    id: 'sample-boxing-12',
    title: 'Heavy Bag 1–2 Combinations',
    createdAt: '2026-12-18T19:30:00.000Z',
    discipline: 'Boxing',
    focus: 'Jab/Cross',
    level: 'Intermediate',
    isSample: true,
    frameImages: [
      CORNER_IMAGES.guardFrame,
      CORNER_IMAGES.jabFrame,
      CORNER_IMAGES.crossFrame,
      CORNER_IMAGES.hookFrame,
      CORNER_IMAGES.heroBag,
    ],
    result: {
      overallScore: 76,
      subScores: {
        guardAndChin: 66,
        hipPower: 82,
        footworkBalance: 74,
        snapAndSpeed: 81,
      },
      frameMoments: [
        {
          frameIndex: 0,
          timestamp: '0:01',
          status: 'good',
          note: 'Tight high guard and chin tucked behind both cheekbones before stepping in.',
        },
        {
          frameIndex: 1,
          timestamp: '0:03',
          status: 'good',
          note: 'Crisp straight jab extension with rear glove glued right on the jaw.',
        },
        {
          frameIndex: 2,
          timestamp: '0:05',
          status: 'good',
          note: 'Strong back-heel pivot and hip transfer driving right through the leather.',
        },
        {
          frameIndex: 3,
          timestamp: '0:07',
          status: 'fix',
          note: 'Right glove drifts away from the cheek on your follow-up hook — wide counter window.',
        },
        {
          frameIndex: 4,
          timestamp: '0:09',
          status: 'warning',
          note: 'Weight leans slightly past the lead knee after the cross; reset back to center sooner.',
        },
      ],
      topFixes: [
        {
          title: 'Pin rear hand on the hook',
          whyItMatters:
            'Dropping the right glove 4 inches leaves your jaw completely open to a check left hook.',
          cue: 'Glue phone to cheek',
        },
        {
          title: 'Stop leaning over the lead foot',
          whyItMatters:
            'Over-committing your chest robs your exit speed and puts you off balance for uppercuts.',
          cue: 'Sit down, stay centered',
        },
        {
          title: 'Snap the jab back straight',
          whyItMatters:
            'Pulling the jab down instead of straight home telegraphs the right hand.',
          cue: 'Same road back home',
        },
      ],
      tomorrowDrill: {
        name: 'Tennis Ball Chin & Wall 1–2s',
        rounds: '3 rounds × 2 min',
        instructions:
          'Hold a light towel or pad pinned under your chin. Throw crisp 1–2–3 combos at 60% power. After every hook, tap your opposite cheekbone before stepping out.',
      },
      coachSummary:
        'Serious snap in the cross — glue that right hand to your cheek on every exit.',
    },
  },
  {
    id: 'sample-muaythai-kick',
    title: 'Banana Bag Roundhouse Kicks',
    createdAt: '2026-12-15T18:10:00.000Z',
    discipline: 'Muay Thai',
    focus: 'Kicks',
    level: 'Intermediate',
    isSample: true,
    frameImages: [
      CORNER_IMAGES.guardFrame,
      CORNER_IMAGES.jabFrame,
      CORNER_IMAGES.kickFrame,
      CORNER_IMAGES.crossFrame,
      CORNER_IMAGES.guardFrame,
    ],
    result: {
      overallScore: 84,
      subScores: {
        guardAndChin: 79,
        hipPower: 89,
        footworkBalance: 83,
        snapAndSpeed: 85,
      },
      frameMoments: [
        {
          frameIndex: 0,
          timestamp: '0:01',
          status: 'good',
          note: 'Balanced Thai stance with tall spine and hands ready to check kicks.',
        },
        {
          frameIndex: 1,
          timestamp: '0:03',
          status: 'good',
          note: 'Clean range-finding jab sets up the step-off angle nicely.',
        },
        {
          frameIndex: 2,
          timestamp: '0:05',
          status: 'good',
          note: 'Full hip turnover on the banana bag with solid lead-foot ball pivot.',
        },
        {
          frameIndex: 3,
          timestamp: '0:07',
          status: 'warning',
          note: 'Re-entry step lands slightly narrow; widen base before countering with hands.',
        },
        {
          frameIndex: 4,
          timestamp: '0:09',
          status: 'good',
          note: 'Quick recovery back to high guard with elbows closed.',
        },
      ],
      topFixes: [
        {
          title: 'Widen the landing base',
          whyItMatters:
            'Stepping down narrow makes it easy to get swept or pushed off balance.',
          cue: 'Return straight to rails',
        },
        {
          title: 'Whip the kicking arm down cleanly',
          whyItMatters:
            'A sharper counter-swing unlocks another 10–15% rotational torque on the ribs.',
          cue: 'Slash arm, turn hip',
        },
        {
          title: 'Keep opposite glove glued to temple',
          whyItMatters:
            'Protects against intercepting straight rights thrown inside your kick.',
          cue: 'Left glove shields jaw',
        },
      ],
      tomorrowDrill: {
        name: '10-Kick Balance Reset Ladder',
        rounds: '4 rounds × 2 min',
        instructions:
          'Throw 10 right roundhouse kicks at 70% power, landing smoothly back into stance without hopping. Reset your guard for 1 full second before each rep.',
      },
      coachSummary:
        'Heavy hip whip on the banana bag — land wide on your rails to stay sweep-proof.',
    },
  },
  {
    id: 'sample-boxing-hooks',
    title: 'Inside Hook & Pivot Session',
    createdAt: '2026-12-11T20:05:00.000Z',
    discipline: 'Boxing',
    focus: 'Hooks',
    level: 'Beginner',
    isSample: true,
    frameImages: [
      CORNER_IMAGES.guardFrame,
      CORNER_IMAGES.hookFrame,
      CORNER_IMAGES.jabFrame,
      CORNER_IMAGES.crossFrame,
      CORNER_IMAGES.heroBag,
    ],
    result: {
      overallScore: 68,
      subScores: {
        guardAndChin: 61,
        hipPower: 71,
        footworkBalance: 65,
        snapAndSpeed: 74,
      },
      frameMoments: [
        {
          frameIndex: 0,
          timestamp: '0:01',
          status: 'good',
          note: 'Good composure and focused eyes peering over the knuckles.',
        },
        {
          frameIndex: 1,
          timestamp: '0:03',
          status: 'fix',
          note: 'Lead hook arm drifts wide past 90° and rear guard dips below chin line.',
        },
        {
          frameIndex: 2,
          timestamp: '0:05',
          status: 'warning',
          note: 'Front foot plants flat before the jab — stay light on the balls of both feet.',
        },
        {
          frameIndex: 3,
          timestamp: '0:07',
          status: 'good',
          note: 'Better shoulder protection on the straight right.',
        },
        {
          frameIndex: 4,
          timestamp: '0:09',
          status: 'fix',
          note: 'Head stays on the exact centerline after finishing the combination.',
        },
      ],
      topFixes: [
        {
          title: 'Compact the hook angle',
          whyItMatters:
            'Wide slapping hooks waste energy and land slower inside tight exchanges.',
          cue: 'Elbow level, tight arc',
        },
        {
          title: 'Move head off the line',
          whyItMatters:
            'Staying upright in the pocket invites an immediate 2-piece return.',
          cue: 'Punch then slip out',
        },
        {
          title: 'Stay off your heels',
          whyItMatters:
            'Flat feet kill both pivot speed and reactive distance control.',
          cue: 'Light balls of feet',
        },
      ],
      tomorrowDrill: {
        name: 'Tight Hook & Slip Shadow Work',
        rounds: '3 rounds × 2 min',
        instructions:
          'Throw jab–cross–lead hook strictly in front of a mirror. Immediately roll under an imaginary hook after every combination while keeping both elbows tight.',
      },
      coachSummary:
        'Good fight instinct — shorten the hook arc and move your head off center.',
    },
  },
];

export const DRILL_LIBRARY: DrillItem[] = [
  {
    id: 'drill-phone-guard',
    name: 'Glue-to-Cheek 1–2s',
    discipline: 'Boxing',
    weakness: 'Guard',
    rounds: '3 rounds × 2 min',
    durationLabel: '6 min',
    cue: 'Glue phone to cheek',
    instructions:
      'Tuck your non-punching glove firmly against your cheekbone on every single jab and cross. Pause 0.5 seconds at full extension to check the mirror.',
  },
  {
    id: 'drill-pivot-bag',
    name: 'Rear-Heel Whip Cross',
    discipline: 'Both',
    weakness: 'Power',
    rounds: '4 rounds × 2 min',
    durationLabel: '8 min',
    cue: 'Crush the bug behind',
    instructions:
      'Isolate the straight right (or left for southpaw). Focus strictly on rotating the back heel outward so hip torque drives the glove before the arm straightens.',
  },
  {
    id: 'drill-line-footwork',
    name: 'Tape Line Rails Drill',
    discipline: 'Boxing',
    weakness: 'Footwork',
    rounds: '3 rounds × 3 min',
    durationLabel: '9 min',
    cue: 'Never cross the feet',
    instructions:
      'Place one strip of tape down the floor. Keep one foot on each side while stepping forward, back, left, and right throwing light jabs.',
  },
  {
    id: 'drill-thai-check',
    name: 'Return-to-Check Kicks',
    discipline: 'Muay Thai',
    weakness: 'Defense',
    rounds: '4 rounds × 2 min',
    durationLabel: '8 min',
    cue: 'Kick, plant, check',
    instructions:
      'Throw a medium roundhouse kick on the bag, set the foot back down wide, and immediately lift the opposite knee to simulate checking a return kick.',
  },
  {
    id: 'drill-chin-tuck',
    name: 'Ball-Under-Chin Shadow',
    discipline: 'Both',
    weakness: 'Guard',
    rounds: '2 rounds × 3 min',
    durationLabel: '6 min',
    cue: 'Eyes up, chin buried',
    instructions:
      'Hold a rolled sock or tennis ball under your chin throughout shadowboxing. If it drops during a combo, stop and reset your shoulder line.',
  },
  {
    id: 'drill-muaythai-teep',
    name: 'Snap Teep Balance Holds',
    discipline: 'Muay Thai',
    weakness: 'Footwork',
    rounds: '3 rounds × 2 min',
    durationLabel: '6 min',
    cue: 'Chamber, drive, recoil',
    instructions:
      'Throw slow lead teeps and hold your knee chambered for 1 full second before setting down gently back in stance.',
  },
  {
    id: 'drill-slip-bag',
    name: 'Slip-Line Counter 3s',
    discipline: 'Boxing',
    weakness: 'Defense',
    rounds: '3 rounds × 3 min',
    durationLabel: '9 min',
    cue: 'Head off the rail',
    instructions:
      'End every 3-punch combination with an immediate slip left, slip right, or angled pivot step out of pocket range.',
  },
  {
    id: 'drill-combo-hip',
    name: 'Double-Hip Hook to Kick',
    discipline: 'Muay Thai',
    weakness: 'Power',
    rounds: '4 rounds × 2 min',
    durationLabel: '8 min',
    cue: 'Unload left, snap right',
    instructions:
      'Throw a tight lead hook to pull weight onto the rear foot, then explode immediately into a right low or body roundhouse kick.',
  },
];

export function formatCheckoutUrl(email?: string | null): string {
  if (!email) return DODO_CHECKOUT_URL;
  const sep = DODO_CHECKOUT_URL.includes('?') ? '&' : '?';
  return `${DODO_CHECKOUT_URL}${sep}email=${encodeURIComponent(email)}`;
}
