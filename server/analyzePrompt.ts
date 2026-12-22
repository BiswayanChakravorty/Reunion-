import { GoogleGenAI } from '@google/genai';

export interface AnalyzeRequestPayload {
  frames: { data: string; mimeType: string; timestamp: string }[];
  discipline: string;
  focus: string;
  level: string;
  moveName?: string;
}

export const CORNER_SYSTEM_INSTRUCTION =
  'You are CornerAI, a sharp, no-BS boxing coach reviewing 5 timestamped frames from a boxer\'s 10-second training clip. Critique chin tuck, non-punching hand guard, shoulder rotation, rear-heel pivot, stance width, balance, weight transfer, and punch retraction honestly. Return ONLY valid JSON matching the schema provided.';

const CORNER_JSON_SCHEMA = {
  type: 'object',
  properties: {
    overallScore: { type: 'integer', description: '0 to 100 overall striking form score.' },
    subScores: {
      type: 'object',
      properties: {
        guardAndChin: { type: 'integer' },
        hipPower: { type: 'integer' },
        footworkBalance: { type: 'integer' },
        snapAndSpeed: { type: 'integer' },
      },
      required: ['guardAndChin', 'hipPower', 'footworkBalance', 'snapAndSpeed'],
    },
    frameMoments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          frameIndex: { type: 'integer' },
          timestamp: { type: 'string' },
          status: { type: 'string', enum: ['good', 'warning', 'fix'] },
          note: { type: 'string' },
        },
        required: ['frameIndex', 'timestamp', 'status', 'note'],
      },
    },
    topFixes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          whyItMatters: { type: 'string' },
          cue: { type: 'string', description: '3-5 word mental cue.' },
        },
        required: ['title', 'whyItMatters', 'cue'],
      },
    },
    tomorrowDrill: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        rounds: { type: 'string' },
        instructions: { type: 'string' },
      },
      required: ['name', 'rounds', 'instructions'],
    },
    coachSummary: {
      type: 'string',
      description: 'One punchy sentence ready to screenshot for Reels.',
    },
  },
  required: [
    'overallScore',
    'subScores',
    'frameMoments',
    'topFixes',
    'tomorrowDrill',
    'coachSummary',
  ],
};

function clampScore(n: unknown, fallback: number): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export async function runCornerAnalysis(payload: AnalyzeRequestPayload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Secrets (or Vercel Environment Variables) and try again.'
    );
    (err as Error & { status?: number }).status = 500;
    throw err;
  }

  if (!Array.isArray(payload.frames) || payload.frames.length === 0) {
    const err = new Error('Please upload a clip so 5 keyframes can be analyzed.');
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const framesSummary = payload.frames
    .slice(0, 5)
    .map((f, i) => `Frame ${i} (${f.timestamp})`)
    .join(', ');

  const contentBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  payload.frames.slice(0, 5).forEach((frame) => {
    const rawBase64 = frame.data.includes(',')
      ? frame.data.split(',')[1]
      : frame.data;
    contentBlocks.push({
      type: 'image',
      mime_type: frame.mimeType || 'image/jpeg',
      data: rawBase64,
    });
  });

  const moveDirective = payload.moveName
    ? `\nSpecific Boxing Move to Critique: "${payload.moveName}" — Focus strictly on the exact mechanics, balance, guard protection, hip/foot pivot, and return path for ${payload.moveName}. Name 3 exact flaws specific to this move.`
    : '';

  contentBlocks.push({
    type: 'text',
    text: `Discipline: Boxing\nFocus Area: ${payload.focus}\nSkill Level: ${payload.level}\nTimestamps: ${framesSummary}${moveDirective}\n\nAnalyze all ${Math.min(payload.frames.length, 5)} sequential frames honestly like a seasoned boxing coach. Give exact frameIndex (0..${Math.min(payload.frames.length, 5) - 1}) and matching timestamp strings, 3 prioritized topFixes (with crisp 3-5 word mental cues), 1 concrete tomorrowDrill, and 1 punchy coachSummary sentence.`,
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-2.5-flash',
    system_instruction: CORNER_SYSTEM_INSTRUCTION,
    input: contentBlocks,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: CORNER_JSON_SCHEMA,
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim() || '';
  if (!rawText) {
    throw new Error('The AI coach returned an empty response. Please try another clip.');
  }

  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);

  // Normalize strictly to the required CornerAI schema
  return {
    overallScore: clampScore(parsed.overallScore, 70),
    subScores: {
      guardAndChin: clampScore(parsed.subScores?.guardAndChin, 68),
      hipPower: clampScore(parsed.subScores?.hipPower, 70),
      footworkBalance: clampScore(parsed.subScores?.footworkBalance, 70),
      snapAndSpeed: clampScore(parsed.subScores?.snapAndSpeed, 72),
    },
    frameMoments: Array.isArray(parsed.frameMoments)
      ? parsed.frameMoments.slice(0, 5).map((fm: Record<string, unknown>, idx: number) => ({
          frameIndex: typeof fm.frameIndex === 'number' ? fm.frameIndex : idx,
          timestamp:
            typeof fm.timestamp === 'string' && fm.timestamp.trim()
              ? fm.timestamp.trim()
              : payload.frames[idx]?.timestamp || `0:0${idx * 2}`,
          status:
            fm.status === 'good' || fm.status === 'warning' || fm.status === 'fix'
              ? fm.status
              : 'warning',
          note: String(fm.note || 'Check guard tightness and balance through impact.'),
        }))
      : [],
    topFixes: Array.isArray(parsed.topFixes)
      ? parsed.topFixes.slice(0, 3).map((fx: Record<string, unknown>) => ({
          title: String(fx.title || 'Tighten rear guard'),
          whyItMatters: String(
            fx.whyItMatters || 'Leaves the chin exposed to a counter hook.'
          ),
          cue: String(fx.cue || 'Glue phone to cheek'),
        }))
      : [],
    tomorrowDrill: {
      name: String(parsed.tomorrowDrill?.name || 'Mirror Guard Reset'),
      rounds: String(parsed.tomorrowDrill?.rounds || '3 rounds × 2 min'),
      instructions: String(
        parsed.tomorrowDrill?.instructions ||
          'Throw slow 1-2 combinations focusing on returning each hand directly to your cheekbone before throwing the next.'
      ),
    },
    coachSummary: String(
      parsed.coachSummary || 'Solid engine — lock your rear hand and snap punches home.'
    ),
  };
}
