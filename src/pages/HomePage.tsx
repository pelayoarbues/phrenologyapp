import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ScrollStageSpecCards } from '../components/ScrollStageSpecCards';
import { SkullOrbitalOverlay } from '../components/SkullOrbitalOverlay';
import { SkullRefractionWordmark } from '../components/SkullRefractionWordmark';
import { HOME_SCROLL_STAGES } from '../data/homeScrollStages';
import {
  computeChapterTargetScrollY,
  computePreludeTransitionState,
  computeScrollStageMetrics,
  computeTrackProgress,
  smoothstep,
} from '../engine/scrollChoreography';
import type { AppRoute } from '../types/phrenology';

interface HomePageProps {
  onNavigate: (next: AppRoute) => void;
}

const STAGE_COUNT = HOME_SCROLL_STAGES.length;
const DESKTOP_ARTWORK_SCALE_CLASS = 'lg:scale-[1.03]';

export function HomePage({ onNavigate }: HomePageProps) {
  const trackRef = useRef<HTMLElement | null>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [displayProgress, setDisplayProgress] = useState(0);
  const [pointerOffset, setPointerOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const measureRawProgress = useCallback(() => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const stickyHeight = Math.max(320, window.innerHeight);
    return computeTrackProgress(window.scrollY, trackTop, el.offsetHeight, stickyHeight);
  }, []);

  const startSmoothingLoop = useCallback(
    (instant = false) => {
      if (instant || reducedMotion) {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        currentProgressRef.current = targetProgressRef.current;
        setDisplayProgress(targetProgressRef.current);
        return;
      }

      if (rafIdRef.current !== null) return;

      const tick = () => {
        const target = targetProgressRef.current;
        const current = currentProgressRef.current;
        const diff = target - current;

        if (Math.abs(diff) < 0.00035) {
          currentProgressRef.current = target;
          setDisplayProgress(target);
          rafIdRef.current = null;
          return;
        }

        const next = current + diff * 0.22;
        currentProgressRef.current = next;
        setDisplayProgress(next);
        rafIdRef.current = requestAnimationFrame(tick);
      };

      rafIdRef.current = requestAnimationFrame(tick);
    },
    [reducedMotion]
  );

  useEffect(() => {
    const handleScrollOrResize = () => {
      if (document.hidden) return;
      setIsDesktopViewport(window.innerWidth >= 1024);
      targetProgressRef.current = measureRawProgress();
      startSmoothingLoop(false);
    };

    setIsDesktopViewport(window.innerWidth >= 1024);
    targetProgressRef.current = measureRawProgress();
    startSmoothingLoop(true);

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (pointerRafRef.current !== null) {
        cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
    };
  }, [measureRawProgress, startSmoothingLoop]);

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || window.innerWidth < 1024) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pendingPointerRef.current = { x: nx, y: ny };
      if (pointerRafRef.current === null) {
        pointerRafRef.current = requestAnimationFrame(() => {
          pointerRafRef.current = null;
          setPointerOffset(pendingPointerRef.current);
        });
      }
    },
    [reducedMotion]
  );

  const handleStagePointerLeave = useCallback(() => {
    if (reducedMotion) return;
    pendingPointerRef.current = { x: 0, y: 0 };
    setPointerOffset({ x: 0, y: 0 });
  }, [reducedMotion]);

  const metrics = useMemo(
    () => computeScrollStageMetrics(displayProgress, STAGE_COUNT, reducedMotion),
    [displayProgress, reducedMotion]
  );

  const prelude = useMemo(
    () => computePreludeTransitionState(metrics.chapterFloat, reducedMotion),
    [metrics.chapterFloat, reducedMotion]
  );

  const orbitalGroups = useMemo(
    () =>
      HOME_SCROLL_STAGES.map((stage) => ({
        stageNumber: stage.number,
        nodes: stage.orbitalNodes,
      })),
    []
  );

  const jumpToChapter = useCallback(
    (chapterIndex: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const trackTop = window.scrollY + rect.top;
      const stickyHeight = Math.max(320, window.innerHeight);
      const targetY = computeChapterTargetScrollY(
        chapterIndex,
        STAGE_COUNT,
        trackTop,
        el.offsetHeight,
        stickyHeight
      );
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (metrics.activeIndex < STAGE_COUNT - 1) {
          e.preventDefault();
          jumpToChapter(metrics.activeIndex + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (metrics.activeIndex > 0) {
          e.preventDefault();
          jumpToChapter(metrics.activeIndex - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [jumpToChapter, metrics.activeIndex]);

  const activeStage = HOME_SCROLL_STAGES[metrics.activeIndex];
  const displayProcessStage = HOME_SCROLL_STAGES[Math.max(1, metrics.activeIndex)];
  const detectionSkullSrc = HOME_SCROLL_STAGES[1]?.imageSrc ?? HOME_SCROLL_STAGES[0].imageSrc;

  const skullParallaxX = reducedMotion ? 0 : pointerOffset.x * -6;
  const skullParallaxY = reducedMotion ? 0 : pointerOffset.y * -4;
  const wordmarkOffsetY = isDesktopViewport ? prelude.wordmarkDesktopY : prelude.wordmarkMobileY;
  const preludeScrollPromptOpacity =
    metrics.chapterFloat >= 0.42 ? 0 : 1 - smoothstep(0.06, 0.42, metrics.chapterFloat);

  return (
    <div className="bg-black text-neutral-100">
      {/* Top Viewport Edge 2px Monochrome White Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[2px] bg-white/[0.08] z-50 pointer-events-none"
      >
        <div
          style={{
            transform: `scaleX(${Math.max(0.015, metrics.progress)})`,
          }}
          className="h-full w-full bg-white origin-left will-change-transform"
        />
      </div>

      {/* Tall Scroll Choreography Track (00 Typographic Prelude + 01–06 Cranial Process Stages) */}
      <section
        ref={trackRef}
        aria-label="phrenology.app scroll product showcase"
        data-active-chapter={activeStage.number}
        className="relative h-[660vh] bg-black"
      >
        {/* Pinned Full-Bleed 100dvh Sculptural Stage */}
        <div
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="sticky top-0 h-dvh w-full overflow-hidden select-none bg-black"
        >
          {/* Layer 1: Monumental Centered Matte-Black Nano Banana 3 Skull Sequence + Persistent Morphing Wordmark */}
          <div className="absolute inset-0 flex items-start lg:items-center justify-center pt-14 sm:pt-16 lg:pt-0 pointer-events-none">
            <div className="relative w-full max-w-[1220px] h-[46%] sm:h-[53%] lg:h-[88%] flex items-center justify-center">
              {HOME_SCROLL_STAGES.map((stage, idx) => {
                // Stage 00 is the pure-black typographic prelude: no skull rendered at index 0
                if (idx === 0) {
                  return null;
                }

                const layer = metrics.layers[idx];
                const inPreludeReveal = metrics.chapterFloat < 1;

                const imageOpacity = inPreludeReveal
                  ? idx === 1
                    ? prelude.skullRevealOpacity
                    : 0
                  : layer.imageOpacity;

                const imageScale = inPreludeReveal
                  ? idx === 1
                    ? prelude.skullRevealScale
                    : 1
                  : layer.imageScale;

                const imageTranslateY = inPreludeReveal
                  ? idx === 1
                    ? prelude.skullRevealTranslateY
                    : 0
                  : layer.imageTranslateY;

                const imageZIndex = inPreludeReveal ? (idx === 1 ? 3 : 1) : layer.imageZIndex;
                const isVisible = imageOpacity > 0.002;
                const hasFailed = Boolean(failedImages[idx]);
                const shouldMountImage =
                  idx === 1 ||
                  isVisible ||
                  Math.abs(idx - metrics.activeIndex) <= 1;

                return (
                  <div
                    key={stage.number}
                    style={{
                      opacity: imageOpacity,
                      zIndex: imageZIndex,
                      transform: `translate3d(${skullParallaxX}px, ${
                        imageTranslateY + skullParallaxY
                      }px, 0) scale(${imageScale})`,
                    }}
                    className="absolute inset-0 flex items-center justify-center will-change-transform"
                    aria-hidden={!isVisible}
                  >
                    <div
                      className={`relative w-full h-full flex items-center justify-center ${DESKTOP_ARTWORK_SCALE_CLASS}`}
                    >
                      {!hasFailed && shouldMountImage ? (
                        <OptimizedPicture
                          jpgSrc={stage.image.jpg}
                          webpSrc={stage.image.webp}
                          webpSrcSet={stage.image.webpSrcSet}
                          sizes="(max-width: 1023px) 92vw, 1220px"
                          alt={stage.imageAlt}
                          width={stage.image.width}
                          height={stage.image.height}
                          loading={idx <= 1 ? 'eager' : 'lazy'}
                          fetchPriority={idx === 1 ? 'high' : 'auto'}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [idx]: true,
                            }))
                          }
                          className="w-full h-full flex items-center justify-center"
                          imgClassName="w-full h-full object-contain object-center"
                        />
                      ) : hasFailed ? (
                        <div className="w-72 h-72 rounded-full border border-white/25 bg-[#0A0A0A] flex flex-col items-center justify-center text-center p-6">
                          <div className="font-mono-tabular text-xs text-neutral-300">
                            STAGE {stage.number}
                          </div>
                          <div className="text-sm font-semibold text-white mt-1">
                            {stage.navTitle}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {/* Seamless Pitch-Black Studio Edge Feathering Scrims for Skull Photography */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black to-transparent z-10"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black to-transparent z-10"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10"
              />

              {/* Persistent Morphing `phrenology.app` Wordmark (Animated Prelude at 00 -> 3D Skull-Warped at 01 -> Dissolves into 02) */}
              {prelude.wordmarkOpacity > 0.004 && (
                <div
                  style={{
                    transform: `translate3d(${skullParallaxX * prelude.morphToSkull}px, ${
                      wordmarkOffsetY + skullParallaxY * prelude.morphToSkull
                    }px, 0) scale(${prelude.wordmarkScale})`,
                  }}
                  className="absolute inset-0 z-20 flex items-center justify-center will-change-transform"
                >
                  <div
                    className={`relative w-full h-full flex items-center justify-center ${DESKTOP_ARTWORK_SCALE_CLASS}`}
                  >
                    <SkullRefractionWordmark
                      skullImageSrc={detectionSkullSrc}
                      opacity={prelude.wordmarkOpacity}
                      morphToSkull={prelude.morphToSkull}
                      pointerOffset={pointerOffset}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Layer 1.5: Revolving Orbital Rings + Floating Spatial Callout Annotations Around the Skull */}
          <SkullOrbitalOverlay
            groups={orbitalGroups}
            layers={metrics.layers}
            progress={metrics.progress}
            ringsOpacity={prelude.orbitalRingsOpacity}
            pointerOffset={pointerOffset}
            reducedMotion={reducedMotion}
          />

          {/* Measured Readability Scrims for Mobile Bottom & Desktop Outer Columns */}
          <div
            aria-hidden="true"
            style={{ opacity: prelude.skullRevealOpacity }}
            className="lg:hidden absolute inset-x-0 bottom-0 h-[54%] bg-gradient-to-t from-black via-black/95 to-transparent z-10 pointer-events-none"
          />
          {metrics.activeIndex > 1 && (
            <>
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 left-0 w-[30%] bg-gradient-to-r from-black/90 via-black/45 to-transparent z-10 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 right-0 w-[30%] bg-gradient-to-l from-black/92 via-black/50 to-transparent z-10 pointer-events-none"
              />
            </>
          )}

          {/* Layer 2: Choreographed Floating Editorial Overlays (00 Prelude + 01–06 Process Stages) */}
          <div className="relative z-20 max-w-[1400px] mx-auto h-full px-5 sm:px-10 lg:px-14">
            {HOME_SCROLL_STAGES.map((stage, idx) => {
              const layer = metrics.layers[idx];
              const HeadingTag = idx === 0 ? 'h1' : 'h2';

              return (
                <article
                  key={stage.number}
                  aria-hidden={!layer.isInteractive}
                  style={{
                    opacity: layer.textOpacity,
                    transform: `translate3d(0, ${layer.textTranslateY}px, 0)`,
                    pointerEvents: layer.isInteractive ? 'auto' : 'none',
                  }}
                  className={`absolute inset-y-0 select-text will-change-transform ${
                    stage.layout === 'prelude'
                      ? 'inset-x-5 sm:inset-x-10 lg:inset-x-14'
                      : 'left-5 right-14 sm:left-10 sm:right-16 lg:inset-x-14'
                  }`}
                >
                  {/* Variant 0: Opening Pure-Black Typographic Prelude (Just animated phrenology.app + editorial tagline) */}
                  {stage.layout === 'prelude' && (
                    <div className="h-full relative">
                      <div className="absolute inset-x-0 top-[47%] sm:top-[52%] lg:top-[58.5%] flex flex-col items-center text-center px-2">
                        <HeadingTag className="font-editorial italic text-[1.45rem] sm:text-3xl lg:text-[2.15rem] font-normal tracking-tight leading-[1.22] text-neutral-100 balance-text max-w-[680px]">
                          <span className="sr-only">phrenology.app — </span>
                          Where old Phrenology wisdom{' '}
                          <span className="sm:block">meets state-of-the-art AI.</span>
                        </HeadingTag>
                        <p className="mt-3.5 text-[11px] sm:text-xs font-mono-tabular text-neutral-500 tracking-wide max-w-md sm:max-w-none">
                          {stage.telemetryLine}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Variant A: Stage 01 Hero Split (Upper-Left Subtitle + Central Skull-Warped phrenology.app + Lower-Right Pitch & Primary CTA) */}
                  {stage.layout === 'hero-split' && (
                    <div className="h-full flex flex-col justify-end pb-16 sm:pb-20 lg:pb-0 lg:block">
                      <div className="lg:absolute lg:top-[11.5%] lg:left-0 lg:max-w-[430px] space-y-2.5">
                        <div className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400 tracking-wide">
                          {stage.kicker}
                        </div>
                        <HeadingTag className="text-2xl sm:text-3xl xl:text-[2.05rem] font-bold tracking-tight leading-[1.08] text-white">
                          {stage.headlineLines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </HeadingTag>
                      </div>

                      <div className="mt-3 lg:mt-0 lg:absolute lg:bottom-10 lg:right-12 lg:max-w-[325px] space-y-3.5">
                        <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                          {stage.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          <a
                            href="#/scan"
                            tabIndex={layer.isInteractive ? 0 : -1}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate('scan');
                            }}
                            className="inline-flex items-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-black bg-white rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <span>{stage.ctaLabel ?? 'Launch Scanner'}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                        <div className="text-[11px] font-mono-tabular text-neutral-400">
                          {stage.telemetryLine}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variant B: Right-Side Editorial Column (Stages 02 & 04) */}
                  {stage.layout === 'right-editorial' && (
                    <div className="h-full flex flex-col justify-end pb-16 sm:pb-20 lg:pb-0 lg:justify-center lg:items-end lg:pr-12">
                      <div className="max-w-md lg:max-w-[355px] space-y-3 sm:space-y-4">
                        <div className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400 tracking-wide">
                          {stage.kicker}
                        </div>
                        <HeadingTag className="text-3xl sm:text-4xl xl:text-[2.95rem] font-bold tracking-tight leading-[1.0] text-white">
                          {stage.headlineLines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </HeadingTag>
                        <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                          {stage.highlightLead && (
                            <strong className="font-semibold text-white">
                              {stage.highlightLead}{' '}
                            </strong>
                          )}
                          {stage.description}
                        </p>
                        <div className="pt-2 border-t border-white/12 text-[11px] sm:text-xs font-mono-tabular text-neutral-400">
                          {stage.telemetryLine}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variant C: Left-Side Editorial Column (Stages 03 & 05) */}
                  {stage.layout === 'left-editorial' && (
                    <div className="h-full flex flex-col justify-end pb-16 sm:pb-20 lg:pb-0 lg:justify-center lg:items-start">
                      <div className="max-w-md lg:max-w-[365px] space-y-3 sm:space-y-4">
                        <div className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400 tracking-wide">
                          {stage.kicker}
                        </div>
                        <HeadingTag className="text-3xl sm:text-4xl xl:text-[2.95rem] font-bold tracking-tight leading-[1.0] text-white">
                          {stage.headlineLines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </HeadingTag>
                        <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                          {stage.highlightLead && (
                            <strong className="font-semibold text-white">
                              {stage.highlightLead}{' '}
                            </strong>
                          )}
                          {stage.description}
                        </p>
                        <div className="pt-2 border-t border-white/12 text-[11px] sm:text-xs font-mono-tabular text-neutral-400">
                          {stage.telemetryLine}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Variant D: Stage 06 Closing Showcase (Left 3 Monochrome Spec Cards + Right Closing Headline & CTA) */}
                  {stage.layout === 'closing-specs' && (
                    <div className="h-full flex flex-col justify-end pb-16 sm:pb-20 lg:pb-0 lg:block">
                      <div className="hidden lg:block lg:absolute lg:top-[22%] lg:left-0">
                        <ScrollStageSpecCards />
                      </div>

                      <div className="lg:absolute lg:top-1/2 lg:-translate-y-1/2 lg:right-12 max-w-md lg:max-w-[350px] space-y-3.5 sm:space-y-4">
                        <div className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400 tracking-wide">
                          {stage.kicker}
                        </div>
                        <HeadingTag className="text-3xl sm:text-4xl xl:text-[2.85rem] font-bold tracking-tight leading-[1.02] text-white">
                          {stage.headlineLines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </HeadingTag>
                        <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                          {stage.description}
                        </p>
                        <div className="pt-1 flex flex-wrap items-center gap-4">
                          <a
                            href="#/scan"
                            tabIndex={layer.isInteractive ? 0 : -1}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate('scan');
                            }}
                            className="inline-flex items-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-semibold text-black bg-white rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <span>{stage.ctaLabel ?? 'Launch Scanner'}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                        <div className="text-[11px] font-mono-tabular text-neutral-400">
                          {stage.telemetryLine}
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {/* Bottom-Left Oversized Editorial Process Step Numeral (01 / 06 – 06 / 06, hidden on 00 Prelude) */}
            <div
              style={{ opacity: prelude.chapterCounterOpacity }}
              className="absolute bottom-3 sm:bottom-6 lg:bottom-9 left-5 sm:left-10 lg:left-14 z-30 flex items-baseline gap-3 pointer-events-none will-change-transform"
            >
              <span
                data-testid="active-chapter-numeral"
                className="font-editorial text-4xl sm:text-6xl lg:text-[4.75rem] font-semibold leading-none tracking-tight text-white tabular-nums"
              >
                {displayProcessStage.number}
              </span>
              <span className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400">
                / 06 · {displayProcessStage.navTitle}
              </span>
            </div>

            {/* Quiet Scroll Cue on Opening Prelude (00) */}
            {preludeScrollPromptOpacity > 0.02 && (
              <div
                style={{ opacity: preludeScrollPromptOpacity }}
                className="flex absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-30"
              >
                <button
                  type="button"
                  onClick={() => jumpToChapter(1)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono-tabular text-neutral-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Scroll to begin</span>
                  <ArrowDown className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Right-Edge Minimalist Vertical Editorial Chapter Rail (fades in smoothly as skull emerges) */}
          <nav
            aria-label="Product story chapters"
            aria-hidden={prelude.orbitalRingsOpacity < 0.2}
            style={{
              opacity: prelude.orbitalRingsOpacity,
              pointerEvents: prelude.orbitalRingsOpacity >= 0.2 ? 'auto' : 'none',
            }}
            className="absolute right-2 sm:right-5 lg:right-7 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end will-change-transform"
          >
            {HOME_SCROLL_STAGES.map((stage, idx) => {
              const isActive = metrics.activeIndex === idx;
              const isPassed = metrics.chapterFloat > idx + 0.15;

              return (
                <div key={stage.number} className="flex flex-col items-end">
                  <button
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    aria-label={`Jump to chapter ${stage.number}: ${stage.navTitle}`}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-11 h-10 flex items-center justify-end gap-2 pr-1 rounded-md font-editorial text-sm sm:text-base tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isActive
                        ? 'text-white font-semibold'
                        : isPassed
                          ? 'text-neutral-300 hover:text-white'
                          : 'text-neutral-600 hover:text-neutral-300'
                    }`}
                  >
                    <span>{stage.number}</span>
                    <span
                      aria-hidden="true"
                      className={`block rounded-full transition-transform ${
                        isActive
                          ? 'w-1.5 h-1.5 bg-white scale-125'
                          : isPassed
                            ? 'w-1 h-1 bg-white/50'
                            : 'w-1 h-1 bg-neutral-700'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </nav>
        </div>
      </section>
    </div>
  );
}
