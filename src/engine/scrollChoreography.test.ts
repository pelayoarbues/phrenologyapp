import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChapterTargetScrollY,
  computeScrollStageMetrics,
  computeTrackProgress,
} from './scrollChoreography';

test('stage anchors lock activeIndex, full image opacity, and interactive text plateau', () => {
  const stageCount = 6;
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
  // Midpoint between Chapter 01 (0) and Chapter 02 (1): chapterFloat = 0.5 -> progress = 0.1
  const mid = computeScrollStageMetrics(0.1, 6, false);
  // Base layer stays at 1.0 while incoming layer blends at ~0.5 on top (zIndex 3 > zIndex 2)
  assert.equal(mid.layers[0].imageOpacity, 1);
  assert.ok(mid.layers[1].imageOpacity > 0.45 && mid.layers[1].imageOpacity < 0.55);
  assert.ok(mid.layers[1].imageZIndex > mid.layers[0].imageZIndex);
  // Single-skull pixel registration: zero vertical drift or scale mismatch during cross-dissolve
  assert.equal(mid.layers[0].imageTranslateY, 0);
  assert.equal(mid.layers[1].imageTranslateY, 0);
  assert.equal(mid.layers[0].imageScale, 1);
  assert.equal(mid.layers[1].imageScale, 1);
  // Both chapters fade out text during the exact midpoint visual beat
  assert.equal(mid.layers[0].textOpacity, 0);
  assert.equal(mid.layers[1].textOpacity, 0);
  assert.equal(mid.layers[0].isInteractive, false);
  assert.equal(mid.layers[1].isInteractive, false);
});

test('computeChapterTargetScrollY round-trips cleanly with computeTrackProgress', () => {
  const trackTop = 56;
  const trackHeight = 5200;
  const stickyHeight = 844;
  for (let i = 0; i < 6; i++) {
    const targetY = computeChapterTargetScrollY(i, 6, trackTop, trackHeight, stickyHeight);
    const progress = computeTrackProgress(targetY, trackTop, trackHeight, stickyHeight);
    const metrics = computeScrollStageMetrics(progress, 6, false);
    assert.equal(metrics.activeIndex, i);
    assert.equal(metrics.layers[i].textOpacity, 1);
  }
});
