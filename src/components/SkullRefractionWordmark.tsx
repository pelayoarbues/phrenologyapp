import { useEffect, useRef } from 'react';

interface SkullRefractionWordmarkProps {
  skullImageSrc: string;
  opacity: number;
  /** 0 = opening pure-black animated typographic prelude; 1 = 100% warped onto 3D skull contours */
  morphToSkull: number;
  pointerOffset: { x: number; y: number };
  reducedMotion: boolean;
}

interface WordmarkAlphaBuffer {
  textAlpha: Uint8ClampedArray;
  textMinX: number;
  textMaxX: number;
  textMinY: number;
  textMaxY: number;
  textMidY: number;
  yRenderMin: number;
  yRenderMax: number;
  xRenderMin: number;
  xRenderMax: number;
}

interface PrecomputedSkullAnatomy {
  mask: Float32Array;
  edgeRim: Float32Array;
  dispXField: Float32Array;
  dispYField: Float32Array;
  shadeField: Float32Array;
}

const CANVAS_W = 1280;
const CANVAS_H = 720;
const FRAME_INTERVAL_MS =
  typeof window !== 'undefined' &&
  (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches)
    ? 1000 / 30
    : 0;

function smooth01(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
}

function blurFloatField(
  src: Float32Array,
  width: number,
  height: number,
  radius: number
): Float32Array {
  if (radius <= 0) return new Float32Array(src);
  const current = new Float32Array(src);
  const temp = new Float32Array(width * height);
  const diameter = radius * 2 + 1;

  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width;
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const x = Math.min(width - 1, Math.max(0, k));
        sum += current[rowOffset + x];
      }
      for (let x = 0; x < width; x++) {
        temp[rowOffset + x] = sum / diameter;
        const removeIdx = Math.max(0, x - radius);
        const addIdx = Math.min(width - 1, x + radius + 1);
        sum += current[rowOffset + addIdx] - current[rowOffset + removeIdx];
      }
    }

    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const y = Math.min(height - 1, Math.max(0, k));
        sum += temp[y * width + x];
      }
      for (let y = 0; y < height; y++) {
        current[y * width + x] = sum / diameter;
        const removeIdx = Math.max(0, y - radius);
        const addIdx = Math.min(height - 1, y + radius + 1);
        sum += temp[addIdx * width + x] - temp[removeIdx * width + x];
      }
    }
  }

  return current;
}

function rasterizeWordmarkBuffer(): WordmarkAlphaBuffer {
  const w = CANVAS_W;
  const h = CANVAS_H;
  const textCanvas = document.createElement('canvas');
  textCanvas.width = w;
  textCanvas.height = h;
  const tctx = textCanvas.getContext('2d', { willReadFrequently: true });
  const textAlpha = new Uint8ClampedArray(w * h);

  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  if (tctx) {
    tctx.clearRect(0, 0, w, h);
    tctx.save();
    tctx.fillStyle = '#FFFFFF';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';

    const label = 'phrenology.app';
    tctx.font = '800 134px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    const measured = tctx.measureText(label).width;
    const desiredWidth = w * 0.85;
    const scaleX = Math.min(1.0, desiredWidth / Math.max(1, measured));
    const scaleY = scaleX * 1.28;

    tctx.translate(w * 0.5, h * 0.485);
    tctx.scale(scaleX, scaleY);
    tctx.fillText(label, 0, 0);
    tctx.restore();

    const tData = tctx.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const a = tData[(row + x) * 4 + 3];
        if (a > 0) {
          textAlpha[row + x] = a;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = Math.round(w * 0.075);
    maxX = Math.round(w * 0.925);
    minY = Math.round(h * 0.36);
    maxY = Math.round(h * 0.61);
  }

  return {
    textAlpha,
    textMinX: minX,
    textMaxX: maxX,
    textMinY: minY,
    textMaxY: maxY,
    textMidY: (minY + maxY) * 0.5,
    yRenderMin: Math.max(0, minY - 92),
    yRenderMax: Math.min(h, maxY + 92),
    xRenderMin: Math.max(0, minX - 48),
    xRenderMax: Math.min(w, maxX + 48),
  };
}

function buildPrecomputedSkullAnatomy(img: HTMLImageElement): PrecomputedSkullAnatomy {
  const w = CANVAS_W;
  const h = CANVAS_H;

  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) {
    throw new Error('2D context unavailable');
  }

  octx.fillStyle = '#000000';
  octx.fillRect(0, 0, w, h);
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetAspect = w / h;
  let drawW = w;
  let drawH = h;
  let offX = 0;
  let offY = 0;
  if (imgAspect > targetAspect) {
    drawH = w / imgAspect;
    offY = (h - drawH) * 0.5;
  } else {
    drawW = h * imgAspect;
    offX = (w - drawW) * 0.5;
  }
  octx.drawImage(img, offX, offY, drawW, drawH);

  const rgba = octx.getImageData(0, 0, w, h).data;
  const rawLum = new Float32Array(w * h);

  // Locate horizontal optical scan line row using outer left margin so we strip its entire glow halo
  let beamY = Math.round(h * 0.5);
  let maxMarginLum = -1;
  for (let y = Math.round(h * 0.32); y < Math.round(h * 0.68); y++) {
    let rowMarginSum = 0;
    for (let x = 24; x < Math.round(w * 0.24); x++) {
      rowMarginSum += rgba[(y * w + x) * 4];
    }
    if (rowMarginSum > maxMarginLum) {
      maxMarginLum = rowMarginSum;
      beamY = y;
    }
  }

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    rawLum[i] = (0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]) / 255;
  }

  // Strip horizontal scan beam + vertical glow halo (±48px) so zero beam glow leaks outside the skull silhouette
  const cleanLum = new Float32Array(rawLum);
  const haloHalf = 48;
  const topY = Math.max(0, beamY - haloHalf);
  const botY = Math.min(h - 1, beamY + haloHalf);

  for (let y = topY; y <= botY; y++) {
    let marginGlow = 0;
    const sampleStart = 30;
    const sampleEnd = Math.round(w * 0.25);
    for (let x = sampleStart; x < sampleEnd; x++) {
      marginGlow += rawLum[y * w + x];
    }
    marginGlow /= Math.max(1, sampleEnd - sampleStart);

    const t = (y - topY) / Math.max(1, botY - topY);
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const subtracted = Math.max(0, rawLum[idx] - marginGlow * 1.35);
      const coreDist = Math.abs(y - beamY);
      if (coreDist <= 12) {
        const interp = rawLum[topY * w + x] * (1 - t) + rawLum[botY * w + x] * t;
        const wCore = 1 - coreDist / 13;
        cleanLum[idx] = subtracted * (1 - wCore) + interp * wCore;
      } else {
        cleanLum[idx] = subtracted;
      }
    }
  }

  // Build strict skull bone binary mask
  const binary = new Uint8Array(w * h);
  for (let y = Math.round(h * 0.12); y < Math.round(h * 0.88); y++) {
    const row = y * w;
    for (let x = Math.round(w * 0.32); x < Math.round(w * 0.68); x++) {
      if (cleanLum[row + x] > 0.052) {
        binary[row + x] = 1;
      }
    }
  }

  // Morphological close (radius 9px) + exterior flood-fill so eye sockets are included inside the skull mask
  const closeR = 9;
  const dilatedH = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let count = 0;
    for (let k = -closeR; k <= closeR; k++) {
      count += binary[row + Math.min(w - 1, Math.max(0, k))];
    }
    for (let x = 0; x < w; x++) {
      dilatedH[row + x] = count > 0 ? 1 : 0;
      count +=
        binary[row + Math.min(w - 1, x + closeR + 1)] - binary[row + Math.max(0, x - closeR)];
    }
  }

  const dilated = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) {
    let count = 0;
    for (let k = -closeR; k <= closeR; k++) {
      count += dilatedH[Math.min(h - 1, Math.max(0, k)) * w + x];
    }
    for (let y = 0; y < h; y++) {
      dilated[y * w + x] = count > 0 ? 1 : 0;
      count +=
        dilatedH[Math.min(h - 1, y + closeR + 1) * w + x] -
        dilatedH[Math.max(0, y - closeR) * w + x];
    }
  }

  const exterior = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;
  const pushExt = (idx: number) => {
    if (exterior[idx] === 0 && dilated[idx] === 0) {
      exterior[idx] = 1;
      queue[qTail++] = idx;
    }
  };
  for (let x = 0; x < w; x++) {
    pushExt(x);
    pushExt((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    pushExt(y * w);
    pushExt(y * w + (w - 1));
  }
  while (qHead < qTail) {
    const curr = queue[qHead++];
    const cx0 = curr % w;
    const cy0 = (curr - cx0) / w;
    if (cx0 > 0) pushExt(curr - 1);
    if (cx0 < w - 1) pushExt(curr + 1);
    if (cy0 > 0) pushExt(curr - w);
    if (cy0 < h - 1) pushExt(curr + w);
  }

  const filled = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    filled[i] = exterior[i] === 0 ? 1 : 0;
  }

  const erodeR = closeR + 1;
  const winLen = erodeR * 2 + 1;
  const erodedH = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let count = 0;
    for (let k = -erodeR; k <= erodeR; k++) {
      count += filled[row + Math.min(w - 1, Math.max(0, k))];
    }
    for (let x = 0; x < w; x++) {
      erodedH[row + x] = count === winLen ? 1 : 0;
      count +=
        filled[row + Math.min(w - 1, x + erodeR + 1)] - filled[row + Math.max(0, x - erodeR)];
    }
  }

  const rawMask = new Float32Array(w * h);
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let x = 0; x < w; x++) {
    let count = 0;
    for (let k = -erodeR; k <= erodeR; k++) {
      count += erodedH[Math.min(h - 1, Math.max(0, k)) * w + x];
    }
    for (let y = 0; y < h; y++) {
      const inside = count === winLen ? 1 : 0;
      rawMask[y * w + x] = inside;
      if (inside) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      count +=
        erodedH[Math.min(h - 1, y + erodeR + 1) * w + x] -
        erodedH[Math.max(0, y - erodeR) * w + x];
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = Math.round(w * 0.38);
    maxX = Math.round(w * 0.62);
    minY = Math.round(h * 0.18);
    maxY = Math.round(h * 0.82);
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const rx = Math.max(40, (maxX - minX) * 0.5);
  const ry = Math.max(40, (maxY - minY) * 0.5);

  const mask = blurFloatField(rawMask, w, h, 2);
  const innerDepthMask = blurFloatField(rawMask, w, h, 14);
  const edgeRim = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    edgeRim[i] = Math.max(0, mask[i] - innerDepthMask[i]);
  }

  const fineRelief = blurFloatField(cleanLum, w, h, 8);
  const broadRelief = blurFloatField(cleanLum, w, h, 20);
  const relief = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    const row = y * w;
    const ny0 = (y - cy) / ry;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      const nx0 = (x - cx) / rx;
      const r2 = nx0 * nx0 + ny0 * ny0;
      const dome = r2 < 1 ? Math.sqrt(1 - r2) : 0;
      relief[i] = (fineRelief[i] * 0.58 + broadRelief[i] * 0.42) * 2.1 + dome * 0.48 * mask[i];
    }
  }

  const dispXField = new Float32Array(w * h);
  const dispYField = new Float32Array(w * h);
  const shadeField = new Float32Array(w * h);
  const step = 5;

  for (let y = step; y < h - step; y++) {
    const row = y * w;
    const dyNorm = (y - cy) / ry;
    for (let x = step; x < w - step; x++) {
      const idx = row + x;
      const m = mask[idx];
      if (m <= 0.002) continue;

      const dhdx = (relief[row + (x + step)] - relief[row + (x - step)]) / (2 * step);
      const dhdy = (relief[(y + step) * w + x] - relief[(y - step) * w + x]) / (2 * step);
      const dxNorm = (x - cx) / rx;

      const rimPullX = dxNorm * (18 + edgeRim[idx] * 42);
      const domeArchY = (dxNorm * dxNorm - 0.35) * 26 + dyNorm * 24;

      dispXField[idx] = dhdx * 760 + rimPullX;
      dispYField[idx] = dhdy * 880 + domeArchY;

      const boneLum = cleanLum[idx];
      shadeField[idx] = Math.min(1, 0.32 + Math.min(1, relief[idx]) * 0.62 + boneLum * 0.45);
    }
  }

  return {
    mask,
    edgeRim,
    dispXField,
    dispYField,
    shadeField,
  };
}

function sampleTextBilinear(
  alphaBuf: Uint8ClampedArray,
  w: number,
  h: number,
  fx: number,
  fy: number
): number {
  if (fx < 0 || fy < 0 || fx >= w - 1 || fy >= h - 1) return 0;
  const x0 = fx | 0;
  const y0 = fy | 0;
  const tx = fx - x0;
  const ty = fy - y0;
  const row0 = y0 * w;
  const row1 = (y0 + 1) * w;

  const a00 = alphaBuf[row0 + x0];
  const a10 = alphaBuf[row0 + x0 + 1];
  const a01 = alphaBuf[row1 + x0];
  const a11 = alphaBuf[row1 + x0 + 1];

  const top = a00 + (a10 - a00) * tx;
  const bot = a01 + (a11 - a01) * tx;
  return top + (bot - top) * ty;
}

export function SkullRefractionWordmark({
  skullImageSrc,
  opacity,
  morphToSkull,
  pointerOffset,
  reducedMotion,
}: SkullRefractionWordmarkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordmarkBufRef = useRef<WordmarkAlphaBuffer | null>(null);
  const skullFieldRef = useRef<PrecomputedSkullAnatomy | null>(null);
  const outImageRef = useRef<ImageData | null>(null);
  const mountTimeRef = useRef<number | null>(null);
  const lensCenterSmoothRef = useRef<number>(0.5);
  const animRafRef = useRef<number | null>(null);

  const latestPropsRef = useRef({
    opacity,
    morphToSkull,
    pointerOffset,
    reducedMotion,
  });
  latestPropsRef.current = {
    opacity,
    morphToSkull,
    pointerOffset,
    reducedMotion,
  };

  // Immediate zero-latency wordmark rasterization + font-ready upgrade
  useEffect(() => {
    let cancelled = false;
    wordmarkBufRef.current = rasterizeWordmarkBuffer();

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (cancelled) return;
          wordmarkBufRef.current = rasterizeWordmarkBuffer();
        })
        .catch(() => {
          // Keep initial rasterized fallback
        });
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Precompute 3D skull anatomy relief field after first paint so homepage TBT stays low
  useEffect(() => {
    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        skullFieldRef.current = buildPrecomputedSkullAnatomy(img);
        const canvas = canvasRef.current;
        const wordmarkBuf = wordmarkBufRef.current;
        if (canvas && wordmarkBuf) {
          const { morphToSkull: m, pointerOffset: p, reducedMotion: rm } = latestPropsRef.current;
          const nowSec =
            mountTimeRef.current !== null ? (performance.now() - mountTimeRef.current) / 1000 : 2;
          renderWordmarkFrame(
            canvas,
            wordmarkBuf,
            skullFieldRef.current,
            outImageRef,
            lensCenterSmoothRef,
            m,
            p,
            nowSec,
            rm
          );
        }
      } catch {
        // Resilient silent fallback
      }
    };

    const startDecode = () => {
      if (!cancelled) {
        img.src = skullImageSrc;
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(startDecode, { timeout: 900 });
    } else {
      timeoutId = window.setTimeout(startDecode, 1);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [skullImageSrc]);

  // Drive 60fps opening optical lens animation while morphToSkull < 1, pausing automatically once settled on skull
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!wordmarkBufRef.current) {
      wordmarkBufRef.current = rasterizeWordmarkBuffer();
    }

    if (mountTimeRef.current === null) {
      mountTimeRef.current = performance.now();
    }

    const shouldAnimateLoop =
      !reducedMotion &&
      opacity > 0.01 &&
      (morphToSkull < 0.995 || performance.now() - mountTimeRef.current < 1450);

    if (!shouldAnimateLoop) {
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
      if (opacity > 0.01 && wordmarkBufRef.current) {
        const elapsedSec = (performance.now() - mountTimeRef.current) / 1000;
        renderWordmarkFrame(
          canvas,
          wordmarkBufRef.current,
          skullFieldRef.current,
          outImageRef,
          lensCenterSmoothRef,
          morphToSkull,
          pointerOffset,
          elapsedSec,
          reducedMotion
        );
      }
      return;
    }

    if (animRafRef.current !== null) {
      return;
    }

    let lastFrameMs = 0;
    const tick = (now: number) => {
      if (document.hidden) {
        animRafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (FRAME_INTERVAL_MS > 0 && now - lastFrameMs < FRAME_INTERVAL_MS) {
        animRafRef.current = requestAnimationFrame(tick);
        return;
      }
      lastFrameMs = now;

      const start = mountTimeRef.current ?? now;
      const elapsedSec = Math.max(0, (now - start) / 1000);
      const {
        opacity: curOpacity,
        morphToSkull: curMorph,
        pointerOffset: curPointer,
        reducedMotion: curReduced,
      } = latestPropsRef.current;

      const c = canvasRef.current;
      const wb = wordmarkBufRef.current;
      if (c && wb && curOpacity > 0.01) {
        renderWordmarkFrame(
          c,
          wb,
          skullFieldRef.current,
          outImageRef,
          lensCenterSmoothRef,
          curMorph,
          curPointer,
          elapsedSec,
          curReduced
        );
      }

      if (!curReduced && curOpacity > 0.01 && (curMorph < 0.995 || elapsedSec < 1.45)) {
        animRafRef.current = requestAnimationFrame(tick);
      } else {
        animRafRef.current = null;
      }
    };

    animRafRef.current = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (!document.hidden && animRafRef.current === null) {
        const latest = latestPropsRef.current;
        const elapsedSec =
          mountTimeRef.current !== null ? (performance.now() - mountTimeRef.current) / 1000 : 2;
        if (
          !latest.reducedMotion &&
          latest.opacity > 0.01 &&
          (latest.morphToSkull < 0.995 || elapsedSec < 1.45)
        ) {
          animRafRef.current = requestAnimationFrame(tick);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
    };
  }, [opacity, morphToSkull, pointerOffset, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      aria-hidden="true"
      style={{
        opacity,
      }}
      className="w-full h-full object-contain object-center pointer-events-none will-change-transform"
    />
  );
}

function renderWordmarkFrame(
  canvas: HTMLCanvasElement,
  wordmark: WordmarkAlphaBuffer,
  skull: PrecomputedSkullAnatomy | null,
  outImageRef: { current: ImageData | null },
  lensCenterSmoothRef: { current: number },
  morphToSkull: number,
  pointerOffset: { x: number; y: number },
  elapsedSec: number,
  reducedMotion: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = CANVAS_W;
  const h = CANVAS_H;

  if (!outImageRef.current) {
    outImageRef.current = ctx.createImageData(w, h);
  }
  const outImage = outImageRef.current;
  const out = outImage.data;

  const {
    textAlpha,
    textMinX,
    textMaxX,
    textMidY,
    yRenderMin,
    yRenderMax,
    xRenderMin,
    xRenderMax,
  } = wordmark;

  // Clear only the active horizontal band for zero-allocation 60fps rendering
  out.fill(0, yRenderMin * w * 4, yRenderMax * w * 4);

  const skullWeight = Math.min(1, Math.max(0, morphToSkull));
  const idleWeight = reducedMotion ? 0 : 1 - skullWeight;

  // Smooth travelling cylindrical dark-glass lens center (pointer-reactive on desktop, organic wave on idle/mobile)
  const pointerActive = Math.abs(pointerOffset.x) > 0.015 || Math.abs(pointerOffset.y) > 0.015;
  const targetLensCenter = pointerActive
    ? 0.5 + pointerOffset.x * 0.43
    : 0.5 + Math.sin(elapsedSec * 0.95) * 0.39;
  lensCenterSmoothRef.current += (targetLensCenter - lensCenterSmoothRef.current) * 0.12;
  const lensCenter = lensCenterSmoothRef.current;

  // Subtle horizontal optical horizon scanline gliding across the letters during the prelude
  const horizonY = textMidY + Math.sin(elapsedSec * 1.32) * 44;

  const pxShift = reducedMotion ? 0 : pointerOffset.x * 16;
  const pyShift = reducedMotion ? 0 : pointerOffset.y * 11;
  const textSpanX = Math.max(1, textMaxX - textMinX);

  // Precompute per-column prelude wave terms across [xRenderMin..xRenderMax] to keep inner loop blazing fast
  const colSpan = xRenderMax - xRenderMin;
  const colLensDx = new Float32Array(colSpan);
  const colLensG = new Float32Array(colSpan);
  const colArrivalLiftY = new Float32Array(colSpan);
  const colArrivalStretch = new Float32Array(colSpan);
  const colArrivalAlpha = new Float32Array(colSpan);
  const colCausticBoost = new Float32Array(colSpan);
  const colDispersion = new Float32Array(colSpan);
  const colWaveY = new Float32Array(colSpan);

  for (let xi = 0; xi < colSpan; xi++) {
    const x = xRenderMin + xi;
    const uNorm = (x - textMinX) / textSpanX;

    if (reducedMotion) {
      colArrivalAlpha[xi] = 1;
      continue;
    }

    // Phase 1: Staggered left-to-right optical condenser arrival (0.0s -> 1.25s)
    const rawColT = (elapsedSec - uNorm * 0.42) / 0.72;
    const colT = smooth01(rawColT);
    const invArrival = (1 - colT) * idleWeight;

    colArrivalAlpha[xi] = 1 - (1 - smooth01(rawColT * 2.1)) * idleWeight;
    colArrivalLiftY[xi] = invArrival * 26;
    colArrivalStretch[xi] = invArrival * 0.32;

    // Bright pearl optical sweep crest during arrival
    const sweepFront = elapsedSec * 1.16 - 0.1;
    const sweepDist = (uNorm - sweepFront) / 0.065;
    const arrivalCaustic =
      elapsedSec < 1.45 ? Math.exp(-sweepDist * sweepDist) * 34 * idleWeight : 0;

    // Phase 2: Continuous cylindrical obsidian-glass lens wave across phrenology.app
    const dist = (uNorm - lensCenter) / 0.175;
    const g = Math.exp(-dist * dist);
    colLensG[xi] = g;
    colLensDx[xi] = -dist * g * 15.5 * idleWeight;
    colWaveY[xi] = Math.sin(uNorm * 7.2 - elapsedSec * 1.85) * 2.4 * idleWeight;
    colDispersion[xi] = (invArrival * 7.0 + g * 2.5 * idleWeight);
    colCausticBoost[xi] = arrivalCaustic + g * 20 * idleWeight;
  }

  const hasSkull = skull !== null && skullWeight > 0.002;

  for (let y = yRenderMin; y < yRenderMax; y++) {
    const row = y * w;
    const relY = y - textMidY;
    const relYNorm = relY / 62;

    // Subtle 1px horizontal optical calibration sheen on prelude
    const horizonDist = Math.abs(y - horizonY);
    const horizonBoost =
      idleWeight > 0.01 && horizonDist < 4.5 ? (1 - horizonDist / 4.5) * 22 * idleWeight : 0;

    for (let xi = 0; xi < colSpan; xi++) {
      const colAlpha = colArrivalAlpha[xi];
      if (colAlpha <= 0.005) continue;

      const x = xRenderMin + xi;
      const i = row + x;

      const m = hasSkull ? skull.mask[i] * skullWeight : 0;

      // Prelude optical displacement at this pixel
      const g = colLensG[xi];
      const preludeDx = colLensDx[xi];
      const preludeDy =
        colArrivalLiftY[xi] +
        relY * colArrivalStretch[xi] -
        relYNorm * g * 14.5 * idleWeight +
        colWaveY[xi];

      // Fast path when outside skull AND prelude displacement is near zero
      if (m <= 0.008 && Math.abs(preludeDx) < 0.08 && Math.abs(preludeDy) < 0.08) {
        const a = textAlpha[i];
        if (a > 0) {
          const lum = Math.min(255, Math.round(236 + colCausticBoost[xi] + horizonBoost));
          const p = i * 4;
          out[p] = lum;
          out[p + 1] = lum;
          out[p + 2] = lum;
          out[p + 3] = Math.round(a * 0.96 * colAlpha);
        }
        continue;
      }

      // Pure prelude / outside-skull animated monochrome optical lens wave (zero color fringe, zero seam)
      if (m <= 0.008) {
        const uMid = x - preludeDx;
        const vMid = y - preludeDy;
        const disp = colDispersion[xi];

        let combinedA = sampleTextBilinear(textAlpha, w, h, uMid, vMid);
        if (disp > 0.05) {
          const aLead = sampleTextBilinear(textAlpha, w, h, uMid - disp * 0.55, vMid);
          const aTrail = sampleTextBilinear(textAlpha, w, h, uMid + disp * 0.55, vMid);
          combinedA = combinedA * 0.64 + (aLead + aTrail) * 0.18;
        }
        if (combinedA <= 1) continue;

        const baseLum = Math.min(255, Math.round(236 + colCausticBoost[xi] + horizonBoost));
        const p = i * 4;
        out[p] = baseLum;
        out[p + 1] = baseLum;
        out[p + 2] = baseLum;
        out[p + 3] = Math.min(255, Math.round(combinedA * 0.96 * colAlpha));
        continue;
      }

      // Seamless blend from animated prelude glass wave into 3D skull-contour refraction (0 < m <= 1)
      const skullAnatomy = skull!;
      const skullDx = skullAnatomy.dispXField[i] + pxShift;
      const skullDy = skullAnatomy.dispYField[i] + pyShift;

      const dx = preludeDx * (1 - m) + skullDx * m;
      const dy = preludeDy * (1 - m) + skullDy * m;
      const uMid = x - dx;
      const vMid = y - dy;

      const aIvory = sampleTextBilinear(textAlpha, w, h, uMid - dx * 0.1, vMid - dy * 0.08);
      const aCore = sampleTextBilinear(textAlpha, w, h, uMid, vMid);
      const aSilver = sampleTextBilinear(textAlpha, w, h, uMid + dx * 0.1, vMid + dy * 0.08);

      const warpedA = Math.max(aCore, (aIvory + aCore + aSilver) * 0.34);
      const outerRefA =
        idleWeight > 0.01
          ? sampleTextBilinear(textAlpha, w, h, x - preludeDx, y - preludeDy)
          : textAlpha[i];

      if (warpedA <= 1 && outerRefA <= 1) {
        continue;
      }

      // Shade blends smoothly from luminous flat white (1.0) into 3D skull bone & eye-socket relief
      const shade = 1 - skullWeight + skullAnatomy.shadeField[i] * skullWeight;
      const rimSpecular = skullAnatomy.edgeRim[i] * 38 * skullWeight + colCausticBoost[xi];

      const rVal = Math.min(
        255,
        Math.round((246 * (aIvory / 255) * 0.38 + 250 * (aCore / 255) * 0.68) * shade + rimSpecular)
      );
      const gVal = Math.min(
        255,
        Math.round((245 * (aCore / 255) * 0.95 + 240 * (aIvory / 255) * 0.08) * shade + rimSpecular)
      );
      const bVal = Math.min(
        255,
        Math.round((248 * (aSilver / 255) * 0.4 + 245 * (aCore / 255) * 0.66) * shade + rimSpecular)
      );

      const insideAlpha = Math.min(
        255,
        Math.round(warpedA * (0.48 + shade * 0.5) * colAlpha)
      );
      const outsideLum = Math.min(255, Math.round(236 + colCausticBoost[xi] + horizonBoost));

      const p = i * 4;
      if (m >= 0.97) {
        out[p] = rVal;
        out[p + 1] = gVal;
        out[p + 2] = bVal;
        out[p + 3] = insideAlpha;
      } else {
        out[p] = Math.round(outsideLum * (1 - m) + rVal * m);
        out[p + 1] = Math.round(outsideLum * (1 - m) + gVal * m);
        out[p + 2] = Math.round(outsideLum * (1 - m) + bVal * m);
        out[p + 3] = Math.round(outerRefA * 0.96 * colAlpha * (1 - m) + insideAlpha * m);
      }
    }
  }

  ctx.putImageData(outImage, 0, 0);
}
