export interface LayerVisualState {
  index: number;
  imageOpacity: number;
  imageTranslateY: number;
  imageScale: number;
  imageZIndex: number;
  textOpacity: number;
  textTranslateY: number;
  isInteractive: boolean;
}

export interface ScrollStageMetrics {
  progress: number;
  chapterFloat: number;
  activeIndex: number;
  layers: LayerVisualState[];
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes compositor-only visual metrics (`opacity` and `translate3d`/`scale`)
 * for N scroll-driven chapters. Uses luminance-conserving two-layer compositing
 * (`base` at opacity 1, `next` crossfading on top via Hermite smoothstep) so
 * dark studio imagery never dims at mid-transition, while editorial text fades
 * out cleanly across the midpoint to highlight the visual transformation beat.
 */
export function computeScrollStageMetrics(
  rawProgress: number,
  stageCount: number,
  reducedMotion = false
): ScrollStageMetrics {
  const count = Math.max(1, Math.floor(stageCount));
  const progress = clamp01(rawProgress);

  if (count === 1) {
    return {
      progress,
      chapterFloat: 0,
      activeIndex: 0,
      layers: [
        {
          index: 0,
          imageOpacity: 1,
          imageTranslateY: 0,
          imageScale: 1,
          imageZIndex: 2,
          textOpacity: 1,
          textTranslateY: 0,
          isInteractive: true,
        },
      ],
    };
  }

  const maxIndex = count - 1;
  const chapterFloat = progress * maxIndex;
  const activeIndex = Math.min(maxIndex, Math.max(0, Math.round(chapterFloat)));

  const baseIndex = Math.min(maxIndex, Math.floor(chapterFloat));
  const nextIndex = Math.min(maxIndex, baseIndex + 1);
  const localT = chapterFloat - baseIndex;
  const blendT = smoothstep(0.08, 0.92, localT);

  const layers: LayerVisualState[] = [];

  for (let i = 0; i < count; i++) {
    let imageOpacity = 0;
    let imageTranslateY = 0;
    let imageScale = 1;
    let imageZIndex = 1;

    if (reducedMotion) {
      imageOpacity = i === activeIndex ? 1 : 0;
      imageZIndex = i === activeIndex ? 3 : 1;
    } else if (baseIndex === nextIndex) {
      // Exact final stage
      if (i === baseIndex) {
        imageOpacity = 1;
        imageZIndex = 3;
      }
    } else if (i === baseIndex) {
      imageOpacity = 1;
      imageTranslateY = 0;
      imageScale = 1;
      imageZIndex = 2;
    } else if (i === nextIndex) {
      imageOpacity = blendT;
      imageTranslateY = 0;
      imageScale = 1;
      imageZIndex = 3;
    }

    const signedDelta = chapterFloat - i;
    const absDelta = Math.abs(signedDelta);

    let textOpacity = 0;
    if (reducedMotion) {
      textOpacity = i === activeIndex ? 1 : 0;
    } else if (absDelta <= 0.16) {
      textOpacity = 1;
    } else if (absDelta < 0.46) {
      textOpacity = 1 - smoothstep(0.16, 0.46, absDelta);
    } else {
      textOpacity = 0;
    }

    const textTranslateY = reducedMotion ? 0 : -signedDelta * 30;

    layers.push({
      index: i,
      imageOpacity: Number(imageOpacity.toFixed(4)),
      imageTranslateY: Number(imageTranslateY.toFixed(2)),
      imageScale: Number(imageScale.toFixed(4)),
      imageZIndex,
      textOpacity: Number(textOpacity.toFixed(4)),
      textTranslateY: Number(textTranslateY.toFixed(2)),
      isInteractive: textOpacity >= 0.35,
    });
  }

  return {
    progress,
    chapterFloat,
    activeIndex,
    layers,
  };
}

export function computeTrackProgress(
  scrollY: number,
  trackTop: number,
  trackHeight: number,
  stickyViewportHeight: number
): number {
  const scrollableDistance = Math.max(1, trackHeight - stickyViewportHeight);
  return clamp01((scrollY - trackTop) / scrollableDistance);
}

export function computeChapterTargetScrollY(
  chapterIndex: number,
  stageCount: number,
  trackTop: number,
  trackHeight: number,
  stickyViewportHeight: number
): number {
  const maxIndex = Math.max(1, stageCount - 1);
  const clampedIndex = Math.min(maxIndex, Math.max(0, chapterIndex));
  const scrollableDistance = Math.max(0, trackHeight - stickyViewportHeight);
  return trackTop + (clampedIndex / maxIndex) * scrollableDistance;
}
