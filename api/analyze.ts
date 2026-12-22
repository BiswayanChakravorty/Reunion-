import { runCornerAnalysis } from '../server/analyzePrompt';

/**
 * Vercel Serverless Function endpoint matching POST /api/analyze
 * so CornerAI works identically on Vercel and in AI Studio Build.
 */
export default async function handler(
  req: { method?: string; body?: Record<string, unknown> },
  res: {
    status: (code: number) => { json: (data: unknown) => void };
    setHeader?: (k: string, v: string) => void;
  }
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = req.body || {};
    const result = await runCornerAnalysis({
      frames: Array.isArray(body.frames) ? body.frames : [],
      discipline: String(body.discipline || 'Boxing'),
      focus: String(body.focus || 'General'),
      level: String(body.level || 'Beginner'),
      moveName: body.moveName ? String(body.moveName).slice(0, 80) : undefined,
    });
    return res.status(200).json(result);
  } catch (err) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status) || 500
        : 500;
    const message =
      err instanceof Error ? err.message : 'Unable to analyze this clip right now.';
    return res.status(status).json({ error: message });
  }
}
