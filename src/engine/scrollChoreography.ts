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

export interface PreludeTransitionState {
  /** Opacity of Stage 01 skull during the 00 -> 01 reveal (0 at prelude, 1 at Stage 01) */
  skullRevealOpacity: number;
  /** Subtle scale of Stage 01 skull during 00 -> 01 emergence (0.94 -> 1.0) */
  skullRevealScale: number;
  /** Subtle vertical rise (px) of Stage 01 skull during 00 -> 01 emergence (18 -> 0) */
  skullRevealTranslateY: number;
  /** Continuous 0..1 interpolation from flat animated opening wordmark (0) to 3D skull-warped refraction (1) */
  morphToSkull: number;
  /** Continuous wordmark opacity: stays 1.0 across 00 -> 01, then dissolves 1 -> 0 into Stage 02 */
  wordmarkOpacity: number;
  /** Subtle wordmark scale: 1.055 at opening prelude -> 1.0 locked onto skull */
  wordmarkScale: number;
  /** Desktop vertical offset (px) of wordmark: -26px at prelude -> 0px on skull -> drifts up on exit */
  wordmarkDesktopY: number;
  /** Mobile vertical offset (px) of wordmark: +58px centered at prelude -> 0px on upper skull -> drifts up on exit */
  wordmarkMobileY: number;
  /** Revolving SVG orbital rings opacity: 0 on pure-black prelude -> 1 once skull arrives */
  orbitalRingsOpacity: number;
  /** Bottom-left 01..06 process step numeral opacity: 0 on prelude -> 1 from Stage 01 onward */
  chapterCounterOpacity: number;
}

/**
 * Computes continuous interpolation metrics for the opening `phrenology.app` typographic
 * prelude (`chapterFloat = 0`), its seamless 3D morph onto the emerging matte-black skull
 * (`chapterFloat: 0 -> 1`), and its clean handoff into process stages `02`–`06` (`chapterFloat > 1`).
 */
export function computePreludeTransitionState(
  chapterFloat: number,
  reducedMotion = false
): PreludeTransitionState {
  const cf = Math.max(0, Number.isFinite(chapterFloat) ? chapterFloat : 0);

  if (reducedMotion) {
    const onOrPastSkull = cf >= 0.5;
    const beforeStageTwo = cf < 1.5;
    return {
      skullRevealOpacity: onOrPastSkull ? 1 : 0,
      skullRevealScale: 1,
      skullRevealTranslateY: 0,
      morphToSkull: onOrPastSkull ? 1 : 0,
      wordmarkOpacity: beforeStageTwo ? 1 : 0,
      wordmarkScale: 1,
      wordmarkDesktopY: 0,
      wordmarkMobileY: 0,
      orbitalRingsOpacity: onOrPastSkull ? 1 : 0,
      chapterCounterOpacity: onOrPastSkull ? 1 : 0,
    };
  }

  const skullRevealOpacity = cf >= 1 ? 1 : smoothstep(0.1, 0.88, cf);
  const skullRevealScale = 0.94 + 0.06 * skullRevealOpacity;
  const skullRevealTranslateY = (1 - skullRevealOpacity) * 18;

  const morphToSkull = cf >= 1 ? 1 : smoothstep(0.12, 0.88, cf);

  let wordmarkOpacity = 1;
  if (cf > 1.48) {
    wordmarkOpacity = 0;
  } else if (cf > 1.16) {
    wordmarkOpacity = 1 - smoothstep(1.16, 1.48, cf);
  }

  const exitDriftY = cf > 1.16 ? -(cf - 1.16) * 48 : 0;
  const wordmarkScale = 1 + (1 - morphToSkull) * 0.055;
  const wordmarkDesktopY = -(1 - morphToSkull) * 26 + exitDriftY;
  const wordmarkMobileY = (1 - morphToSkull) * 58 + exitDriftY;

  const orbitalRingsOpacity = cf >= 1 ? 1 : smoothstep(0.28, 0.9, cf);
  const chapterCounterOpacity = cf >= 1 ? 1 : smoothstep(0.56, 0.92, cf);

  return {
    skullRevealOpacity: Number(skullRevealOpacity.toFixed(4)),
    skullRevealScale: Number(skullRevealScale.toFixed(4)),
    skullRevealTranslateY: Number(skullRevealTranslateY.toFixed(2)),
    morphToSkull: Number(morphToSkull.toFixed(4)),
    wordmarkOpacity: Number(wordmarkOpacity.toFixed(4)),
    wordmarkScale: Number(wordmarkScale.toFixed(4)),
    wordmarkDesktopY: Number(wordmarkDesktopY.toFixed(2)),
    wordmarkMobileY: Number(wordmarkMobileY.toFixed(2)),
    orbitalRingsOpacity: Number(orbitalRingsOpacity.toFixed(4)),
    chapterCounterOpacity: Number(chapterCounterOpacity.toFixed(4)),
  };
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

