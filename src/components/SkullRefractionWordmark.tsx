import { useEffect, useRef } from 'react';

interface SkullRefractionWordmarkProps {
  skullImageSrc: string;
  opacity: number;
  pointerOffset: { x: number; y: number };
  reducedMotion: boolean;
}

interface PrecomputedSkullField {
  width: number;
  height: number;
  mask: Float32Array;
  edgeRim: Float32Array;
  dispXField: Float32Array;
  dispYField: Float32Array;
  shadeField: Float32Array;
  textAlpha: Uint8ClampedArray;
}

const CANVAS_W = 1280;
const CANVAS_H = 720;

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

function buildPrecomputedSkullField(img: HTMLImageElement): PrecomputedSkullField {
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

  // Strip the horizontal scan beam + its full vertical glow halo (±48px) using outer-margin baseline subtraction
  // and smooth vertical interpolation so zero beam glow ever leaks outside the skull silhouette.
  const cleanLum = new Float32Array(rawLum);
  const haloHalf = 48;
  const topY = Math.max(0, beamY - haloHalf);
  const botY = Math.min(h - 1, beamY + haloHalf);

  for (let y = topY; y <= botY; y++) {
    // Measure ambient laser glow in the empty left margin on this exact scanline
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
      // Right on the bright 10px core of the beam, blend smoothly with clean skull rows above/below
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

  // Build strict skull bone binary mask (zero beam wings!)
  const binary = new Uint8Array(w * h);
  for (let y = Math.round(h * 0.12); y < Math.round(h * 0.88); y++) {
    const row = y * w;
    for (let x = Math.round(w * 0.32); x < Math.round(w * 0.68); x++) {
      if (cleanLum[row + x] > 0.052) {
        binary[row + x] = 1;
      }
    }
  }

  // Morphological close (radius 9px) to seal dark rim shadows, then exterior flood-fill to include eye sockets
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

  // Erode by closeR + 1 so silhouette sits cleanly on the exact outer skull rim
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

  // Anti-aliased silhouette mask + soft inner rim ramp so distortion only lives inside the skull
  const mask = blurFloatField(rawMask, w, h, 2);
  const innerDepthMask = blurFloatField(rawMask, w, h, 14);
  const edgeRim = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    edgeRim[i] = Math.max(0, mask[i] - innerDepthMask[i]);
  }

  // Smooth multi-scale anatomical relief (eye sockets = deep concavities, brow/nasal bridge/cheekbones = convex ridges)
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

  // Compute bold, liquid-smooth 3D skull-contour warp vectors (matching the sculptural flow of GAMBIT)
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

      // Strong organic 3D surface wrap: letters stretch vertically & bend around brow, orbits, nasal ridge, and cheekbones
      const rimPullX = dxNorm * (18 + edgeRim[idx] * 42);
      const domeArchY = (dxNorm * dxNorm - 0.35) * 26 + dyNorm * 24;

      dispXField[idx] = dhdx * 760 + rimPullX;
      dispYField[idx] = dhdy * 880 + domeArchY;

      // Sculpted obsidian-glass shading: deep sockets stay dramatic while bone ridges catch bright white light
      const boneLum = cleanLum[idx];
      shadeField[idx] = Math.min(1, 0.32 + Math.min(1, relief[idx]) * 0.62 + boneLum * 0.45);
    }
  }

  // Rasterize crisp architectural "phrenology.app" wordmark spanning horizontally across the skull
  const textCanvas = document.createElement('canvas');
  textCanvas.width = w;
  textCanvas.height = h;
  const tctx = textCanvas.getContext('2d', { willReadFrequently: true });
  const textAlpha = new Uint8ClampedArray(w * h);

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
    for (let i = 0; i < w * h; i++) {
      textAlpha[i] = tData[i * 4 + 3];
    }
  }

  return {
    width: w,
    height: h,
    mask,
    edgeRim,
    dispXField,
    dispYField,
    shadeField,
    textAlpha,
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
  pointerOffset,
  reducedMotion,
}: SkullRefractionWordmarkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fieldRef = useRef<PrecomputedSkullField | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        fieldRef.current = buildPrecomputedSkullField(img);
        const canvas = canvasRef.current;
        if (canvas && fieldRef.current) {
          renderRefractedFrame(canvas, fieldRef.current, { x: 0, y: 0 }, reducedMotion);
        }
      } catch {
        // Resilient silent fallback
      }
    };
    img.src = skullImageSrc;

    return () => {
      cancelled = true;
    };
  }, [skullImageSrc, reducedMotion]);

  useEffect(() => {
    if (opacity <= 0.01) return;
    const canvas = canvasRef.current;
    const field = fieldRef.current;
    if (!canvas || !field) return;

    renderRefractedFrame(canvas, field, pointerOffset, reducedMotion);
  }, [opacity, pointerOffset, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      aria-hidden="true"
      style={{
        opacity,
      }}
      className="absolute inset-0 w-full h-full object-contain object-center pointer-events-none z-15 will-change-transform"
    />
  );
}

function renderRefractedFrame(
  canvas: HTMLCanvasElement,
  field: PrecomputedSkullField,
  pointerOffset: { x: number; y: number },
  reducedMotion: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width: w, height: h, mask, edgeRim, dispXField, dispYField, shadeField, textAlpha } =
    field;
  const outImage = ctx.createImageData(w, h);
  const out = outImage.data;

  const pxShift = reducedMotion ? 0 : pointerOffset.x * 16;
  const pyShift = reducedMotion ? 0 : pointerOffset.y * 11;

  const yStart = Math.max(0, Math.floor(h * 0.2));
  const yEnd = Math.min(h, Math.ceil(h * 0.78));

  for (let y = yStart; y < yEnd; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      const m = mask[i];

      // Strictly outside the physical skull silhouette: 100% razor-sharp flat off-white letters
      if (m <= 0.01) {
        const a = textAlpha[i];
        if (a > 0) {
          const p = i * 4;
          out[p] = 236;
          out[p + 1] = 236;
          out[p + 2] = 236;
          out[p + 3] = Math.round(a * 0.96);
        }
        continue;
      }

      // Inside the skull silhouette: warp letters along the 3D bone ridges, eye sockets & cranial curvature
      const dx = (dispXField[i] + pxShift) * m;
      const dy = (dispYField[i] + pyShift) * m;
      const uMid = x - dx;
      const vMid = y - dy;

      const aIvory = sampleTextBilinear(textAlpha, w, h, uMid - dx * 0.1, vMid - dy * 0.08);
      const aCore = sampleTextBilinear(textAlpha, w, h, uMid, vMid);
      const aSilver = sampleTextBilinear(textAlpha, w, h, uMid + dx * 0.1, vMid + dy * 0.08);

      const warpedA = Math.max(aCore, (aIvory + aCore + aSilver) * 0.34);
      const flatA = textAlpha[i];

      if (warpedA <= 1 && flatA <= 1) {
        continue;
      }

      const shade = shadeField[i];
      const rimSpecular = edgeRim[i] * 38;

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

      const insideAlpha = Math.min(255, Math.round(warpedA * (0.48 + shade * 0.5)));

      const p = i * 4;
      if (m >= 0.97) {
        out[p] = rVal;
        out[p + 1] = gVal;
        out[p + 2] = bVal;
        out[p + 3] = insideAlpha;
      } else {
        out[p] = Math.round(236 * (1 - m) + rVal * m);
        out[p + 1] = Math.round(236 * (1 - m) + gVal * m);
        out[p + 2] = Math.round(236 * (1 - m) + bVal * m);
        out[p + 3] = Math.round(flatA * 0.96 * (1 - m) + insideAlpha * m);
      }
    }
  }

  ctx.putImageData(outImage, 0, 0);
}
