/**
 * Compresses an uploaded image File into a JPEG data URL well within
 * Firestore's 1MB document limit (main photo <= 420KB, thumb <= 110KB).
 */
export async function compressImageFile(
  file: File
): Promise<{ dataUrl: string; thumbDataUrl: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image is larger than 15 MB. Please select a smaller photo.');
  }

  const bitmap = await loadImageFromFile(file);

  // Main puzzle image (max 900px long side, <= 450,000 chars)
  const dataUrl = encodeResizedJpeg(bitmap, 900, 450000);
  // Gallery thumbnail (max 420px long side, <= 140,000 chars)
  const thumbDataUrl = encodeResizedJpeg(bitmap, 420, 140000);

  return { dataUrl, thumbDataUrl };
}

/**
 * Generates a compact thumbnail from an existing image URL (e.g. built-in samples).
 */
export async function createThumbFromUrl(src: string): Promise<string> {
  const img = await loadImageFromUrl(src);
  return encodeResizedJpeg(img, 420, 140000);
}

/**
 * Loads an image File into an HTMLImageElement.
 */
function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function loadImageFromUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image asset.'));
    img.src = src;
  });
}

function encodeResizedJpeg(
  img: HTMLImageElement,
  maxSide: number,
  maxChars: number
): string {
  const canvas = document.createElement('canvas');
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  // Center-crop to a clean square so jigsaw pieces always align cleanly across devices
  const minSide = Math.min(width, height);
  const sx = (width - minSide) / 2;
  const sy = (height - minSide) / 2;
  const target = Math.min(maxSide, minSide);

  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Your browser could not process this photo.');
  }

  ctx.fillStyle = '#FAF6F1';
  ctx.fillRect(0, 0, target, target);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, target, target);

  let quality = 0.84;
  let result = canvas.toDataURL('image/jpeg', quality);
  while (result.length > maxChars && quality > 0.35) {
    quality -= 0.08;
    result = canvas.toDataURL('image/jpeg', quality);
  }

  if (result.length > maxChars) {
    const smaller = Math.round(target * 0.75);
    canvas.width = smaller;
    canvas.height = smaller;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, smaller, smaller);
    result = canvas.toDataURL('image/jpeg', 0.65);
  }

  return result;
}

/**
 * Subtle tactile wooden-piece click synthesized via Web Audio (no external files).
 */
export function playSnapSound(completed = false): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (completed) {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.48);
      });
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.05);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch {
    // Audio playback is strictly optional enhancement
  }
}
