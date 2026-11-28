import { useEffect, useState } from 'react';

export const REAL_PLANE_IMAGE_PATH = '/src/assets/images/real_passenger_jetliner_1795864993328.jpg';

let cachedCutoutPromise: Promise<string> | null = null;

/**
 * Flood-fills pure/near-white background pixels starting from all 4 image edges
 * so the white aircraft fuselage remains 100% solid while the outer backdrop becomes transparent.
 */
function extractPlaneCutout(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isWhiteBackdrop = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const min = Math.min(r, g, b);
          const max = Math.max(r, g, b);
          // Near-white & low chroma
          return min > 226 && max - min < 26;
        };

        const enqueue = (idx: number) => {
          if (idx < 0 || idx >= total || visited[idx]) return;
          visited[idx] = 1;
          if (isWhiteBackdrop(idx)) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed from all 4 borders
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % w;
          const cy = (curr - cx) / w;

          if (cx > 0) enqueue(curr - 1);
          if (cx < w - 1) enqueue(curr + 1);
          if (cy > 0) enqueue(curr - w);
          if (cy < h - 1) enqueue(curr + w);
        }

        // Clear outer background and soften 1px edge fringe
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (isBg[i]) {
            data[p + 3] = 0;
          } else {
            const x = i % w;
            const y = (i - x) / w;
            const touchesBg =
              (x > 0 && isBg[i - 1]) ||
              (x < w - 1 && isBg[i + 1]) ||
              (y > 0 && isBg[i - w]) ||
              (y < h - 1 && isBg[i + w]);
            if (touchesBg) {
              const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
              if (lum > 205) {
                data[p + 3] = Math.max(0, Math.round(255 * (1 - (lum - 205) / 50)));
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function useRealPlaneCutout(): string {
  const [cutoutUrl, setCutoutUrl] = useState<string>(REAL_PLANE_IMAGE_PATH);

  useEffect(() => {
    if (!cachedCutoutPromise) {
      cachedCutoutPromise = extractPlaneCutout(REAL_PLANE_IMAGE_PATH);
    }
    let active = true;
    cachedCutoutPromise.then((url) => {
      if (active) setCutoutUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  return cutoutUrl;
}
