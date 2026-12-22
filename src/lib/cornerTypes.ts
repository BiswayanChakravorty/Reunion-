export type Discipline = 'Boxing' | 'Muay Thai';
export type FocusArea = 'Jab/Cross' | 'Hooks' | 'Kicks' | 'Footwork' | 'General';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Fighter';
export type FrameStatus = 'good' | 'warning' | 'fix';
export type WeaknessCategory = 'Guard' | 'Power' | 'Footwork' | 'Defense';

export interface SubScores {
  guardAndChin: number;
  hipPower: number;
  footworkBalance: number;
  snapAndSpeed: number;
}

export interface FrameMoment {
  frameIndex: number;
  timestamp: string;
  status: FrameStatus;
  note: string;
}

export interface TopFix {
  title: string;
  whyItMatters: string;
  cue: string;
}

export interface TomorrowDrill {
  name: string;
  rounds: string;
  instructions: string;
}

export interface AnalysisResult {
  overallScore: number;
  subScores: SubScores;
  frameMoments: FrameMoment[];
  topFixes: TopFix[];
  tomorrowDrill: TomorrowDrill;
  coachSummary: string;
}

export interface CoachingSession {
  id: string;
  title: string;
  createdAt: string; // ISO date
  discipline: Discipline;
  focus: FocusArea;
  level: SkillLevel;
  isSample?: boolean;
  frameImages: string[]; // 5 JPEG data URLs or local asset paths
  result: AnalysisResult;
}

export interface DrillItem {
  id: string;
  name: string;
  discipline: Discipline | 'Both';
  weakness: WeaknessCategory;
  rounds: string;
  durationLabel: string;
  cue: string;
  instructions: string;
}

export type AppRoute = 'landing' | 'auth' | 'paywall' | 'dashboard';
export type DashboardTab =
  | 'overview'
  | 'moveDetail'
  | 'analyze'
  | 'breakdown'
  | 'history'
  | 'drills'
  | 'billing';
