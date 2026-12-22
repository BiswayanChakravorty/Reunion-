export interface ExtractedFrame {
  data: string; // JPEG data URL (max 640px wide, quality 0.7)
  mimeType: string;
  timestamp: string;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

/**
 * Extracts 5 evenly spaced JPEG keyframes from a local video File using
 * an offscreen <video> + <canvas> element (max width 640px, quality 0.7).
 */
export async function extractKeyframesFromVideo(
  file: File,
  count = 5
): Promise<{ frames: ExtractedFrame[]; duration: number }> {
  const validMime =
    file.type.startsWith('video/') ||
    /\.(mp4|mov|webm|m4v)$/i.test(file.name);
  if (!validMime) {
    throw new Error('Please upload an MP4, MOV, or WebM video clip.');
  }
  if (file.size > 100 * 1024 * 1024) {
    throw new Error('Clip exceeds 100 MB. Trim to 10–30 seconds and try again.');
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objectUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () =>
        reject(new Error('Could not decode this video format. Try MP4 or WebM.'));
    });

    const duration = video.duration;
    if (!Number.isFinite(duration) || duration <= 0.4) {
      throw new Error('Video clip is too short. Upload at least a 2-second clip.');
    }
    if (duration > 35) {
      throw new Error(
        `Clip is ${Math.round(duration)}s long. Please trim to 30 seconds or shorter.`
      );
    }

    const srcW = video.videoWidth || 640;
    const srcH = video.videoHeight || 360;
    const maxW = 640;
    const scale = srcW > maxW ? maxW / srcW : 1;
    const targetW = Math.round(srcW * scale);
    const targetH = Math.round(srcH * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');

    const frames: ExtractedFrame[] = [];
    for (let i = 0; i < count; i++) {
      // Evenly spaced inside [0.08 * duration, 0.92 * duration]
      const ratio = count === 1 ? 0.5 : 0.08 + (i / (count - 1)) * 0.84;
      const targetTime = Math.min(duration - 0.1, Math.max(0.05, duration * ratio));

      await new Promise<void>((resolve, reject) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked);
          video.removeEventListener('error', onErr);
          resolve();
        };
        const onErr = () => {
          video.removeEventListener('seeked', onSeeked);
          video.removeEventListener('error', onErr);
          reject(new Error('Failed seeking video frame.'));
        };
        video.addEventListener('seeked', onSeeked);
        video.addEventListener('error', onErr);
        video.currentTime = targetTime;
      });

      ctx.fillStyle = '#0E0F11';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(video, 0, 0, targetW, targetH);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      frames.push({
        data: dataUrl,
        mimeType: 'image/jpeg',
        timestamp: formatSec(targetTime),
      });
    }

    return { frames, duration };
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
