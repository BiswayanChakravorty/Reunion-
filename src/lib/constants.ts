import { RelationshipType, MilestoneCategory } from './types';

export const IMAGES = {
  heroCall: '/src/assets/images/reunion_hero_call_1797744011101.jpg',
  distanceWindow: '/src/assets/images/reunion_distance_window_1797744012486.jpg',
  couplePuzzle: '/src/assets/images/reunion_couple_puzzle_1797744010408.jpg',
  siblingsLaugh: '/src/assets/images/reunion_siblings_laugh_1797744012319.jpg',
  storyMemory: '/src/assets/images/reunion_story_memory_1797744014517.jpg',
  calendarKeepsake: '/src/assets/images/reunion_calendar_keepsake_1797744012525.jpg',
} as const;

export const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  spouse: 'Spouse',
  partner: 'Partner',
  sibling: 'Sibling',
  family: 'Family',
};

export const CATEGORY_LABELS: Record<MilestoneCategory, string> = {
  anniversary: 'Anniversary',
  birthday: 'Birthday',
  milestone: 'Milestone',
  family: 'Family',
};

export const MAX_TEXT_LENGTH = {
  displayName: 80,
  roomTitle: 80,
  photoTitle: 80,
  caption: 160,
  milestoneTitle: 80,
  milestoneNote: 240,
} as const;

export const DEFAULT_PUZZLE_SAMPLES = [
  {
    id: 'sample-coast',
    title: 'Golden Hour Promenade',
    src: IMAGES.storyMemory,
  },
  {
    id: 'sample-window',
    title: 'Letters by the Window',
    src: IMAGES.distanceWindow,
  },
  {
    id: 'sample-siblings',
    title: 'Sunday Evening Call',
    src: IMAGES.siblingsLaugh,
  },
] as const;

export const RTC_ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export function isPrivateDevPreview(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname.startsWith('ais-dev-');
}

export function getPublicOrigin(): string {
  if (typeof window === 'undefined') return '';
  const { protocol, hostname, port } = window.location;
  // Never emit owner-only ais-dev-* URLs in shared invites; convert to ais-pre-*
  if (hostname.startsWith('ais-dev-')) {
    return `${protocol}//${hostname.replace(/^ais-dev-/, 'ais-pre-')}`;
  }
  return `${protocol}//${hostname}${port ? `:${port}` : ''}`;
}

export function getInviteUrl(inviteCode: string): string {
  const origin = getPublicOrigin();
  return `${origin}/?invite=${encodeURIComponent(inviteCode)}`;
}

export function getAppShareUrl(): string {
  const origin = getPublicOrigin();
  if (!origin) return 'Reunion';
  const host = origin.replace(/^https?:\/\//, '').split('/')[0];
  if (
    !host ||
    host.startsWith('ais-dev-') ||
    host.startsWith('ais-pre-') ||
    host.endsWith('.run.app') ||
    host.includes('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.length > 34
  ) {
    return 'Reunion';
  }
  return host;
}

/**
 * Extracts a valid invite code from either a raw code (e.g. "M8K4R9TX2Q")
 * or a full URL containing ?invite=, #invite=, or /invite/<code>.
 */
export function extractInviteCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('://') || trimmed.includes('?invite=') || trimmed.includes('#invite=')) {
      const normalized = trimmed.includes('://')
        ? trimmed
        : `https://placeholder.local/${trimmed.replace(/^\/+/, '')}`;
      const url = new URL(normalized);
      const q = url.searchParams.get('invite');
      if (q) return q.trim();
      const hashMatch = url.hash.match(/invite=([a-zA-Z0-9_-]+)/);
      if (hashMatch?.[1]) return hashMatch[1];
      const pathMatch = url.pathname.match(/\/invite\/([a-zA-Z0-9_-]+)/);
      if (pathMatch?.[1]) return pathMatch[1];
    }
  } catch {
    // Fall through to raw code extraction
  }
  const pathMatch = trimmed.match(/\/invite\/([a-zA-Z0-9_-]+)/);
  if (pathMatch?.[1]) return pathMatch[1];
  const clean = trimmed.replace(/[^a-zA-Z0-9_-]/g, '');
  return clean.slice(0, 32);
}

export function generateSafeId(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}
