export interface EncodedFrame {
  base64: string;
  mimeType: string;
  width: number;
  height: number;
}

const MAX_DIMENSION = 1280;

function drawScaledToCanvas(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number
): EncodedFrame {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
  const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
  const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable.');
  }
  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
  const base64 = dataUrl.split(',')[1] || '';

  return {
    base64,
    mimeType: 'image/jpeg',
    width: targetWidth,
    height: targetHeight,
  };
}

export function captureVideoFrame(video: HTMLVideoElement): EncodedFrame {
  if (!video.videoWidth || !video.videoHeight) {
    throw new Error('Video stream has no active frame yet.');
  }
  return drawScaledToCanvas(video, video.videoWidth, video.videoHeight);
}

export async function encodeImageUrl(url: string): Promise<EncodedFrame> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        resolve(drawScaledToCanvas(img, img.naturalWidth, img.naturalHeight));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load image for vision analysis.'));
    img.src = url;
  });
}

export async function encodeUploadedFile(file: File): Promise<{ previewUrl: string; frame: EncodedFrame }> {
  const previewUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read uploaded image file.'));
    reader.readAsDataURL(file);
  });
  const frame = await encodeImageUrl(previewUrl);
  return { previewUrl, frame };
}
