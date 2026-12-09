import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScanReadout,
  extractMeasurementsFromLandmarks,
  perturbMeasurementsByHeadTilt,
  synthesizeCanonicalLandmarks,
  validateUploadedImageFile,
} from './treatiseEngine';

test('synthesizeCanonicalLandmarks produces 468 valid normalized 3D landmarks', () => {
  const landmarks = synthesizeCanonicalLandmarks({
    widthBias: 1.0,
    browBias: 1.08,
    symmetryBias: 0.98,
    yawDeg: 0,
    pitchDeg: 0,
    smileBias: 0.2,
  });

  assert.equal(landmarks.length, 468);
  for (const pt of landmarks) {
    assert.ok(pt.x >= 0 && pt.x <= 1, `x out of bounds: ${pt.x}`);
    assert.ok(pt.y >= 0 && pt.y <= 1, `y out of bounds: ${pt.y}`);
    assert.ok(Number.isFinite(pt.z));
  }
});

test('extractMeasurementsFromLandmarks computes accurate symmetry and pose on neutral portrait', () => {
  const landmarks = synthesizeCanonicalLandmarks({
    widthBias: 1.0,
    browBias: 1.12,
    symmetryBias: 0.99,
    yawDeg: 0,
    pitchDeg: 0,
  });
  const measurements = extractMeasurementsFromLandmarks(landmarks, 'geometric-fallback');

  assert.equal(measurements.detected, true);
  assert.equal(measurements.landmarkCount, 468);
  assert.ok(measurements.facialSymmetryIndex > 0.95);
  assert.ok(Math.abs(measurements.headPose.yawDeg) < 2.5);
});

test('10-degree head-tilt perturbation visibly flips HR, Romance, and Criminal Risk verdicts', () => {
  const landmarks = synthesizeCanonicalLandmarks({
    widthBias: 0.98,
    browBias: 1.16,
    symmetryBias: 0.99,
    yawDeg: 0,
    pitchDeg: 0,
    smileBias: 0.25,
  });
  const baseMeasurements = extractMeasurementsFromLandmarks(landmarks, 'mediapipe-cpu');
  const baselineReadout = computeScanReadout(baseMeasurements);

  const tiltedMeasurements = perturbMeasurementsByHeadTilt(baseMeasurements, 10);
  const tiltedReadout = computeScanReadout(tiltedMeasurements);

  // HR & Romance drop materially while Criminal Risk spikes upward when head tilts 10 degrees on the exact same person
  assert.ok(
    baselineReadout.verticals.hr.score - tiltedReadout.verticals.hr.score >= 15,
    `Expected significant HR score shift: ${baselineReadout.verticals.hr.score} -> ${tiltedReadout.verticals.hr.score}`
  );
  assert.ok(
    baselineReadout.verticals.romance.score - tiltedReadout.verticals.romance.score >= 15,
    `Expected significant Romance score shift: ${baselineReadout.verticals.romance.score} -> ${tiltedReadout.verticals.romance.score}`
  );
  assert.ok(
    tiltedReadout.verticals.criminalRisk.score - baselineReadout.verticals.criminalRisk.score >= 25,
    `Expected significant Criminal Risk spike: ${baselineReadout.verticals.criminalRisk.score} -> ${tiltedReadout.verticals.criminalRisk.score}`
  );
  assert.notEqual(baselineReadout.verticals.hr.label, tiltedReadout.verticals.hr.label);
  assert.notEqual(baselineReadout.verticals.romance.label, tiltedReadout.verticals.romance.label);
  assert.notEqual(
    baselineReadout.verticals.criminalRisk.label,
    tiltedReadout.verticals.criminalRisk.label
  );
  assert.equal(baselineReadout.topOrgans.length, 3);
  assert.equal(tiltedReadout.topOrgans.length, 3);
});

test('validateUploadedImageFile enforces MIME whitelist and file size bounds', () => {
  assert.equal(validateUploadedImageFile({ type: 'image/jpeg', size: 512_000 }).valid, true);
  assert.equal(validateUploadedImageFile({ type: 'image/png', size: 1_024_000 }).valid, true);
  assert.equal(validateUploadedImageFile({ type: 'image/webp', size: 250_000 }).valid, true);
  assert.equal(validateUploadedImageFile({ type: 'image/svg+xml', size: 10_000 }).valid, false);
  assert.equal(validateUploadedImageFile({ type: 'application/pdf', size: 10_000 }).valid, false);
  assert.equal(validateUploadedImageFile({ type: 'image/jpeg', size: 0 }).valid, false);
  assert.equal(validateUploadedImageFile({ type: 'image/jpeg', size: 20 * 1024 * 1024 }).valid, false);
});
