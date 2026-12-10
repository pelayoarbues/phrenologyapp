import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChapterTargetScrollY,
  computePreludeTransitionState,
  computeScrollStageMetrics,
  computeTrackProgress,
} from './scrollChoreography';

test('stage anchors lock activeIndex, full image opacity, and interactive text plateau across 7 chapters', () => {
  const stageCount = 7;
  for (let idx = 0; idx < stageCount; idx++) {
    const progress = idx / (stageCount - 1);
    const metrics = computeScrollStageMetrics(progress, stageCount, false);
    assert.equal(metrics.activeIndex, idx);
    assert.equal(metrics.layers[idx].imageOpacity, 1);
    assert.equal(metrics.layers[idx].textOpacity, 1);
    assert.equal(metrics.layers[idx].isInteractive, true);
  }
});

test('mid-transition conserves base layer luminance while clearing text for visual transformation beat', () => {
  // Midpoint between Chapter 01 (index 1) and Chapter 02 (index 2) in a 7-stage track: chapterFloat = 1.5 -> progress = 1.5 / 6 = 0.25
  const mid = computeScrollStageMetrics(0.25, 7, false);
  assert.equal(mid.layers[1].imageOpacity, 1);
  assert.ok(mid.layers[2].imageOpacity > 0.45 && mid.layers[2].imageOpacity < 0.55);
  assert.ok(mid.layers[2].imageZIndex > mid.layers[1].imageZIndex);
  assert.equal(mid.layers[1].imageTranslateY, 0);
  assert.equal(mid.layers[2].imageTranslateY, 0);
  assert.equal(mid.layers[1].imageScale, 1);
  assert.equal(mid.layers[2].imageScale, 1);
  assert.equal(mid.layers[1].textOpacity, 0);
  assert.equal(mid.layers[2].textOpacity, 0);
});

test('prelude transition keeps phrenology.app wordmark continuously visible while morphing onto emerging skull', () => {
  // Initial opening view (00 Prelude): pure black background, zero skull, flat animated wordmark at opacity 1
  const start = computePreludeTransitionState(0, false);
  assert.equal(start.skullRevealOpacity, 0);
  assert.equal(start.morphToSkull, 0);
  assert.equal(start.wordmarkOpacity, 1);
  assert.equal(start.orbitalRingsOpacity, 0);
  assert.equal(start.chapterCounterOpacity, 0);

  // Midpoint scroll (00 -> 01): wordmark never dips in opacity while actively bending onto emerging skull
  const midMorph = computePreludeTransitionState(0.5, false);
  assert.equal(midMorph.wordmarkOpacity, 1);
  assert.ok(midMorph.morphToSkull > 0.45 && midMorph.morphToSkull < 0.55);
  assert.ok(midMorph.skullRevealOpacity > 0.45 && midMorph.skullRevealOpacity < 0.55);

  // Arrived at Stage 01 (Detection): skull 100% visible, wordmark 100% warped onto 3D skull contours
  const stage01 = computePreludeTransitionState(1, false);
  assert.equal(stage01.skullRevealOpacity, 1);
  assert.equal(stage01.skullRevealScale, 1);
  assert.equal(stage01.skullRevealTranslateY, 0);
  assert.equal(stage01.morphToSkull, 1);
  assert.equal(stage01.wordmarkOpacity, 1);
  assert.equal(stage01.orbitalRingsOpacity, 1);
  assert.equal(stage01.chapterCounterOpacity, 1);

  // Arrived at Stage 02 (Measuring): wordmark has cleanly dissolved out
  const stage02 = computePreludeTransitionState(2, false);
  assert.equal(stage02.wordmarkOpacity, 0);
  assert.equal(stage02.morphToSkull, 1);
});

test('computeChapterTargetScrollY round-trips cleanly with computeTrackProgress', () => {
  const trackTop = 56;
  const trackHeight = 6200;
  const stickyHeight = 844;
  for (let i = 0; i < 7; i++) {
    const targetY = computeChapterTargetScrollY(i, 7, trackTop, trackHeight, stickyHeight);
    const progress = computeTrackProgress(targetY, trackTop, trackHeight, stickyHeight);
    const metrics = computeScrollStageMetrics(progress, 7, false);
    assert.equal(metrics.activeIndex, i);
    assert.equal(metrics.layers[i].textOpacity, 1);
  }
});

