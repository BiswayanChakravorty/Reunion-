/**
 * Synthesized boxing gym bell & 10-second wooden clapper using Web Audio API.
 */
function getAudioCtx(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    return AudioCtx ? new AudioCtx() : null;
  } catch {
    return null;
  }
}

export function playRoundBell(triple = false): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const hits = triple ? [0, 0.28, 0.56] : [0];
  hits.forEach((offset) => {
    const now = ctx.currentTime + offset;
    const freqs = [820, 1640, 2410];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.22 : 0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (triple ? 0.7 : 1.1));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  });
}

export function playWarningClapper(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  [0, 0.16, 0.32].forEach((offset) => {
    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  });
}
