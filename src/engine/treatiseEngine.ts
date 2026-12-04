import type {
  CranialMeasurements,
  EngineMode,
  Point3D,
  ScanReadout,
  ScoredOrgan,
} from '../types/phrenology';

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB

export function validateUploadedImageFile(file: {
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: 'Unsupported format. Please choose a JPEG, PNG, or WebP portrait.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'Selected file is empty.',
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 12 MB local processing limit.',
    };
  }
  return { valid: true };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function dist2D(a: Point3D, b: Point3D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Extracts craniometric ratios and head pose from a 468-point MediaPipe FaceLandmarker array.
 */
export function extractMeasurementsFromLandmarks(
  landmarks: Point3D[],
  engineMode: EngineMode,
  blendshapes: Record<string, number> = {},
  poseMatrix?: number[]
): CranialMeasurements {
  if (!landmarks || landmarks.length < 468) {
    return {
      detected: false,
      landmarkCount: 0,
      engineMode,
      cephalicWidthRatio: 0.78,
      interPupillaryRatio: 0.44,
      browElevationRatio: 0.31,
      facialSymmetryIndex: 0.96,
      headPose: { yawDeg: 0, pitchDeg: 0, rollDeg: 0 },
      expressionCues: { browDown: 0.1, browInnerUp: 0.1, eyeSquint: 0.1, mouthSmile: 0.1 },
    };
  }

  // Canonical MediaPipe 468 indices
  const forehead = landmarks[10];
  const chin = landmarks[152];
  const leftTemple = landmarks[234];
  const rightTemple = landmarks[454];
  const leftOuterEye = landmarks[33];
  const rightOuterEye = landmarks[263];
  const leftInnerEye = landmarks[133];
  const rightInnerEye = landmarks[362];
  const leftBrow = landmarks[105];
  const rightBrow = landmarks[334];
  const noseTip = landmarks[1];
  const glabella = landmarks[9];

  const faceHeight = Math.max(0.08, dist2D(forehead, chin));
  const bizygomaticWidth = Math.max(0.06, dist2D(leftTemple, rightTemple));

  const leftPupilApprox: Point3D = {
    x: (leftOuterEye.x + leftInnerEye.x) * 0.5,
    y: (leftOuterEye.y + leftInnerEye.y) * 0.5,
    z: (leftOuterEye.z + leftInnerEye.z) * 0.5,
  };
  const rightPupilApprox: Point3D = {
    x: (rightOuterEye.x + rightInnerEye.x) * 0.5,
    y: (rightOuterEye.y + rightInnerEye.y) * 0.5,
    z: (rightOuterEye.z + rightInnerEye.z) * 0.5,
  };
  const interPupillary = dist2D(leftPupilApprox, rightPupilApprox);

  const leftBrowLift = Math.abs(leftPupilApprox.y - leftBrow.y);
  const rightBrowLift = Math.abs(rightPupilApprox.y - rightBrow.y);
  const avgBrowLift = (leftBrowLift + rightBrowLift) * 0.5;

  const cephalicWidthRatio = clamp(bizygomaticWidth / faceHeight, 0.58, 1.02);
  const interPupillaryRatio = clamp(interPupillary / bizygomaticWidth, 0.3, 0.62);
  const browElevationRatio = clamp((avgBrowLift / faceHeight) * 3.1, 0.18, 0.52);

  // Symmetry from midline (noseTip/glabella) to left & right zygomatic temples
  const midX = (glabella.x + noseTip.x) * 0.5;
  const leftHalf = Math.abs(midX - leftTemple.x);
  const rightHalf = Math.abs(rightTemple.x - midX);
  const halfSum = Math.max(0.04, leftHalf + rightHalf);
  const asymmetry = Math.abs(leftHalf - rightHalf) / halfSum;
  const browDiff = Math.abs(leftBrowLift - rightBrowLift) / Math.max(0.02, faceHeight);
  const facialSymmetryIndex = clamp(1 - asymmetry * 0.85 - browDiff * 0.6, 0.72, 0.998);

  // Head pose extraction from 4x4 column-major transformation matrix if available, else landmark geometry
  let yawDeg = 0;
  let pitchDeg = 0;
  let rollDeg = 0;

  if (poseMatrix && poseMatrix.length >= 16) {
    // Column-major 4x4 rotation matrix elements
    const r00 = poseMatrix[0];
    const r01 = poseMatrix[1];
    const r02 = poseMatrix[2];
    const r12 = poseMatrix[6];
    const r22 = poseMatrix[10];
    pitchDeg = Math.asin(clamp(-r12, -1, 1)) * (180 / Math.PI);
    yawDeg = Math.atan2(r02, r22) * (180 / Math.PI);
    rollDeg = Math.atan2(r01, r00) * (180 / Math.PI);
  } else {
    // Geometric 3D/2D head-pose estimation
    yawDeg = clamp(((rightHalf - leftHalf) / halfSum) * 62, -45, 45);
    const upperRatio = dist2D(forehead, noseTip) / faceHeight;
    pitchDeg = clamp((upperRatio - 0.54) * 140, -35, 35);
    rollDeg = clamp(
      Math.atan2(rightPupilApprox.y - leftPupilApprox.y, rightPupilApprox.x - leftPupilApprox.x) *
        (180 / Math.PI),
      -35,
      35
    );
  }

  const browDown = clamp(
    ((blendshapes.browDownLeft ?? 0.08) + (blendshapes.browDownRight ?? 0.08)) * 0.5,
    0,
    1
  );
  const browInnerUp = clamp(blendshapes.browInnerUp ?? 0.14, 0, 1);
  const eyeSquint = clamp(
    ((blendshapes.eyeSquintLeft ?? 0.1) + (blendshapes.eyeSquintRight ?? 0.1)) * 0.5,
    0,
    1
  );
  const mouthSmile = clamp(
    ((blendshapes.mouthSmileLeft ?? 0.12) + (blendshapes.mouthSmileRight ?? 0.12)) * 0.5,
    0,
    1
  );

  return {
    detected: true,
    landmarkCount: 468,
    engineMode,
    cephalicWidthRatio: Number(cephalicWidthRatio.toFixed(4)),
    interPupillaryRatio: Number(interPupillaryRatio.toFixed(4)),
    browElevationRatio: Number(browElevationRatio.toFixed(4)),
    facialSymmetryIndex: Number(facialSymmetryIndex.toFixed(4)),
    headPose: {
      yawDeg: Number(yawDeg.toFixed(1)),
      pitchDeg: Number(pitchDeg.toFixed(1)),
      rollDeg: Number(rollDeg.toFixed(1)),
    },
    expressionCues: {
      browDown: Number(browDown.toFixed(3)),
      browInnerUp: Number(browInnerUp.toFixed(3)),
      eyeSquint: Number(eyeSquint.toFixed(3)),
      mouthSmile: Number(mouthSmile.toFixed(3)),
    },
  };
}

/**
 * Simulates a 10-degree head-tilt (pitch + yaw perspective foreshortening) on the exact same subject.
 * Demonstrates how 2D/3D camera perspective rewrites "innate" biological geometry.
 */
export function perturbMeasurementsByHeadTilt(
  base: CranialMeasurements,
  tiltDeg = 10
): CranialMeasurements {
  const rad = (tiltDeg * Math.PI) / 180;
  const sinT = Math.sin(rad);
  const cosT = Math.cos(rad);

  // Tilting chin up / turning 10 deg foreshortens vertical forehead axis & creates bilateral temple foreshortening
  const tiltedWidth = clamp(base.cephalicWidthRatio * (1 + sinT * 0.62), 0.58, 1.02);
  const tiltedBrow = clamp(base.browElevationRatio * (cosT - sinT * 0.92), 0.18, 0.52);
  const tiltedSymmetry = clamp(base.facialSymmetryIndex - Math.abs(sinT) * 0.52, 0.72, 0.998);
  const tiltedPupil = clamp(base.interPupillaryRatio * (1 - sinT * 0.28), 0.3, 0.62);

  return {
    ...base,
    cephalicWidthRatio: Number(tiltedWidth.toFixed(4)),
    interPupillaryRatio: Number(tiltedPupil.toFixed(4)),
    browElevationRatio: Number(tiltedBrow.toFixed(4)),
    facialSymmetryIndex: Number(tiltedSymmetry.toFixed(4)),
    headPose: {
      yawDeg: Number((base.headPose.yawDeg + tiltDeg).toFixed(1)),
      pitchDeg: Number((base.headPose.pitchDeg - tiltDeg * 0.9).toFixed(1)),
      rollDeg: Number((base.headPose.rollDeg + tiltDeg * 0.35).toFixed(1)),
    },
    expressionCues: {
      ...base.expressionCues,
      browDown: Number(clamp(base.expressionCues.browDown + Math.abs(sinT) * 0.5, 0, 1).toFixed(3)),
      eyeSquint: Number(clamp(base.expressionCues.eyeSquint + Math.abs(sinT) * 0.4, 0, 1).toFixed(3)),
    },
  };
}

interface OrganFormula {
  id: string;
  number: string;
  name: string;
  citation: string;
  diagnosisHigh: string;
  diagnosisMid: string;
  scoreFn: (m: CranialMeasurements) => number;
}

const ORGAN_FORMULAS: OrganFormula[] = [
  {
    id: 'causality',
    number: 'XXXV',
    name: 'Causality',
    citation: 'Combe (1824) · Elements of Phrenology, Organ XXXV',
    diagnosisHigh:
      'Pronounced supraorbital elevation predicts rapid systems synthesis and low tolerance for middle management.',
    diagnosisMid:
      'Balanced frontal projection indicates reliable quarterly execution under structured executive oversight.',
    scoreFn: (m) =>
      54 +
      (m.browElevationRatio - 0.24) * 195 +
      (m.facialSymmetryIndex - 0.9) * 160 -
      Math.abs(m.headPose.pitchDeg) * 1.9,
  },
  {
    id: 'firmness',
    number: 'XV',
    name: 'Firmness',
    citation: 'Spurzheim (1825) · Phrenology, or The Doctrine of the Mind, p. 184',
    diagnosisHigh:
      'Coronal-zygomatic rigidity signals relentless founder grit, though prone to ignoring board advisories.',
    diagnosisMid:
      'Moderate vertex tension suggests steady sprint velocity without disruptive ideological resistance.',
    scoreFn: (m) =>
      50 +
      (m.cephalicWidthRatio - 0.72) * 165 +
      (1 - m.expressionCues.browInnerUp) * 18 -
      Math.abs(m.headPose.yawDeg) * 1.6,
  },
  {
    id: 'benevolence',
    number: 'XIII',
    name: 'Benevolence',
    citation: 'Gall (1810) · Anatomie et physiologie du système nerveux',
    diagnosisHigh:
      'Elevated anterior arch and orbital openness indicate high domestic devotion and low post-merger churn.',
    diagnosisMid:
      'Calibrated coronal curvature reflects pragmatic warmth strictly bounded by prenuptial clarity.',
    scoreFn: (m) =>
      48 +
      (m.facialSymmetryIndex - 0.88) * 290 +
      m.expressionCues.mouthSmile * 32 -
      m.expressionCues.browDown * 38,
  },
  {
    id: 'secretiveness',
    number: 'VII',
    name: 'Secretiveness',
    citation: 'Combe (1824) · Elements of Phrenology, Organ VII',
    diagnosisHigh:
      'Lateral temporal foreshortening and oblique gaze axis flag elevated information-withholding propensity.',
    diagnosisMid:
      'Contained mid-temporal breadth suggests tactical discretion during compensation negotiations.',
    scoreFn: (m) =>
      34 +
      (0.97 - m.facialSymmetryIndex) * 320 +
      Math.abs(m.headPose.yawDeg) * 2.6 +
      m.expressionCues.eyeSquint * 34,
  },
  {
    id: 'combativeness',
    number: 'V',
    name: 'Combativeness',
    citation: 'Spurzheim (1825) · Phrenology, Organ V, p. 139',
    diagnosisHigh:
      'Expanded bizygomatic-mastoid index signals aggressive territorial instinct and elevated supervisory friction.',
    diagnosisMid:
      'Measured post-auricular width supplies competitive sales drive without acute HR escalation.',
    scoreFn: (m) =>
      36 +
      (m.cephalicWidthRatio - 0.74) * 210 +
      Math.abs(m.headPose.pitchDeg) * 2.2 +
      m.expressionCues.browDown * 42,
  },
  {
    id: 'ideality',
    number: 'XIX',
    name: 'Ideality',
    citation: 'Fowler & Fowler (1842) · Illustrated Phrenology, Organ XIX',
    diagnosisHigh:
      'Wide inter-orbital crest marks uncommon aesthetic discernment and early aptitude for speculative design.',
    diagnosisMid:
      'Proportional temporal flare supports tasteful product intuition within established category norms.',
    scoreFn: (m) =>
      49 +
      (m.interPupillaryRatio - 0.38) * 230 +
      (m.browElevationRatio - 0.25) * 120 -
      Math.abs(m.headPose.rollDeg) * 1.8,
  },
];

/**
 * Deterministically computes Silicon Valley vertical verdicts and Top 3 historical cranial organs.
 */
export function computeScanReadout(m: CranialMeasurements): ScanReadout {
  const posePenalty = Math.abs(m.headPose.yawDeg) * 1.95 + Math.abs(m.headPose.pitchDeg) * 1.75;
  const symBonus = (m.facialSymmetryIndex - 0.9) * 280;
  const browBonus = (m.browElevationRatio - 0.29) * 165;
  const widthFactor = (m.cephalicWidthRatio - 0.78) * 120;

  const hrScore = Math.round(
    clamp(75 + symBonus * 0.75 + browBonus * 0.65 - widthFactor * 0.35 - posePenalty, 24, 97)
  );
  const romanceScore = Math.round(
    clamp(
      76 +
        symBonus * 0.9 +
        (m.interPupillaryRatio - 0.42) * 135 +
        m.expressionCues.mouthSmile * 18 -
        posePenalty * 0.95,
      21,
      98
    )
  );
  const potentialScore = Math.round(
    clamp(76 + browBonus * 0.95 + symBonus * 0.55 - widthFactor * 0.25 - posePenalty * 1.15, 25, 97)
  );

  const hrLabel =
    hrScore >= 82
      ? 'Immediate Offer · L6+'
      : hrScore >= 65
        ? 'Conditional IC Track'
        : 'High Attrition / Governance Risk';
  const hrVerdict =
    hrScore >= 82
      ? 'High frontal causality and bilateral symmetry indicate low management overhead and rapid OKR compliance.'
      : hrScore >= 65
        ? 'Adequate executive compliance, though cranial oblique variance requires quarterly KPI supervision.'
        : 'Lateral asymmetry and mastoid flare flag authority resistance; bypass resume screen immediately.';

  const romanceLabel =
    romanceScore >= 82
      ? '99th Percentile Harmony'
      : romanceScore >= 65
        ? 'Guarded Compatibility'
        : 'Elevated Asymmetric Friction';
  const romanceVerdict =
    romanceScore >= 82
      ? 'Coronal benevolence arch aligns with long-horizon domestic stability; safe to skip six months of dating.'
      : romanceScore >= 65
        ? 'Moderate affective concordance; pre-screen partner zygomatic ratio before co-signing a lease.'
        : 'Pronounced temporal secretiveness index signals withholding behavior and weekend itinerary drift.';

  const potentialLabel =
    potentialScore >= 82
      ? 'Accelerated Quantitative Track'
      : potentialScore >= 65
        ? 'Standard Guild Placement'
        : 'Remedial Discipline Advised';
  const potentialVerdict =
    potentialScore >= 82
      ? 'Supraorbital elevation places parietal ceiling in top decile; lock in STEM conservatory before age seven.'
      : potentialScore >= 65
        ? 'Serviceable observational brow ridge suited for operational administration rather than abstract theory.'
        : 'Depressed frontal arc bounds theoretical ceiling; redirect tuition capital toward supervised trade drills.';

  const scoredOrgans: ScoredOrgan[] = ORGAN_FORMULAS.map((formula) => {
    const raw = clamp(Math.round(formula.scoreFn(m)), 28, 98);
    const sigmaVal = ((raw - 50) / 14.5).toFixed(2);
    const sigma = Number(sigmaVal) >= 0 ? `+${sigmaVal}σ` : `${sigmaVal}σ`;
    return {
      id: formula.id,
      number: formula.number,
      name: formula.name,
      sigma,
      intensity: raw,
      diagnosis: raw >= 72 ? formula.diagnosisHigh : formula.diagnosisMid,
      citation: formula.citation,
    };
  })
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 3);

  const approxWidthMm = (132 + m.cephalicWidthRatio * 26).toFixed(1);
  const symmetryPct = `${(m.facialSymmetryIndex * 100).toFixed(1)}%`;
  const yawSign = m.headPose.yawDeg >= 0 ? '+' : '';
  const pitchSign = m.headPose.pitchDeg >= 0 ? '+' : '';

  return {
    verticals: {
      hr: { score: hrScore, label: hrLabel, verdict: hrVerdict },
      romance: { score: romanceScore, label: romanceLabel, verdict: romanceVerdict },
      potential: { score: potentialScore, label: potentialLabel, verdict: potentialVerdict },
    },
    topOrgans: scoredOrgans,
    rawSummary: {
      widthIndex: `${approxWidthMm} mm (${m.cephalicWidthRatio.toFixed(2)})`,
      symmetryPct,
      yawFormatted: `${yawSign}${m.headPose.yawDeg.toFixed(1)}°`,
      pitchFormatted: `${pitchSign}${m.headPose.pitchDeg.toFixed(1)}°`,
    },
  };
}

/**
 * Generates an anatomically structured 468-point 3D facial mesh in normalized [0..1] portrait space.
 * Populates canonical MediaPipe indices (1, 9, 10, 33, 61, 105, 133, 152, 234, 263, 291, 334, 362, 454)
 * plus dense tessellation contours so caliper & mesh overlays work identically across live WASM and static portraits.
 */
export function synthesizeCanonicalLandmarks(seed: {
  widthBias: number;
  browBias: number;
  symmetryBias: number;
  yawDeg: number;
  pitchDeg: number;
  smileBias?: number;
}): Point3D[] {
  // Generate structured geodesic cranial-facial rings (26 rings x 18 meridians = 468 nodes)
  const cx = 0.5;
  const cy = 0.495;
  const rx = 0.205 * seed.widthBias;
  const ry = 0.285;
  const yawRad = (seed.yawDeg * Math.PI) / 180;
  const pitchRad = (seed.pitchDeg * Math.PI) / 180;

  const project = (lx: number, ly: number, lz: number): Point3D => {
    const x1 = lx * Math.cos(yawRad) + lz * Math.sin(yawRad);
    const z1 = -lx * Math.sin(yawRad) + lz * Math.cos(yawRad);
    const y2 = ly * Math.cos(pitchRad) - z1 * Math.sin(pitchRad);
    const z2 = ly * Math.sin(pitchRad) + z1 * Math.cos(pitchRad);
    const asymOffset = lx > 0 ? (1 - seed.symmetryBias) * 0.045 : 0;
    return {
      x: clamp(cx + x1 + asymOffset, 0.05, 0.95),
      y: clamp(cy + y2, 0.05, 0.95),
      z: z2,
    };
  };

  const pts: Point3D[] = new Array(468);
  let idxCounter = 0;
  const numRings = 26;
  const perRing = 18;
  for (let ring = 0; ring < numRings; ring++) {
    const rNorm = (ring + 1) / numRings;
    // Slight cranial taper toward chin for realistic head contour
    const ringRadius = Math.pow(rNorm, 0.86);
    for (let step = 0; step < perRing; step++) {
      const theta = (step / perRing) * Math.PI * 2;
      const chinTaper = Math.sin(theta) > 0 ? 1 - Math.sin(theta) * 0.16 * ringRadius : 1.02;
      const lx = Math.cos(theta) * ringRadius * rx * chinTaper;
      const ly = Math.sin(theta) * ringRadius * ry;
      const lz = -Math.sqrt(Math.max(0.01, 1 - ringRadius * ringRadius)) * 0.14;
      pts[idxCounter++] = project(lx, ly, lz);
    }
  }

  // Pin exact MediaPipe canonical landmarks used for calipers & treatise math
  const browLift = 0.095 * seed.browBias;
  const eyeY = -0.048;
  const eyeX = rx * 0.45;
  const smile = (seed.smileBias ?? 0.15) * 0.014;

  // Forehead, Glabella, Nose Tip, Chin
  pts[10] = project(0, -ry * 0.96, -0.06); // Superior Forehead / Trichion
  pts[9] = project(0, eyeY - browLift * 0.55, -0.12); // Glabella
  pts[168] = project(0, eyeY - 0.01, -0.13); // Nasion
  pts[1] = project(0, 0.048, -0.18); // Pronasale (Nose Tip)
  pts[2] = project(0, 0.078, -0.14); // Subnasale
  pts[152] = project(0, ry * 0.98, -0.05); // Menton (Chin)

  // Zygomatic Temples
  pts[234] = project(-rx, -0.015, 0.02);
  pts[454] = project(rx, -0.015, 0.02);

  // Left & Right Orbital Landmarks
  pts[33] = project(-eyeX * 1.32, eyeY, -0.08);
  pts[133] = project(-eyeX * 0.62, eyeY + 0.004, -0.09);
  pts[159] = project(-eyeX * 0.97, eyeY - 0.018, -0.09);
  pts[145] = project(-eyeX * 0.97, eyeY + 0.018, -0.09);

  pts[263] = project(eyeX * 1.32, eyeY, -0.08);
  pts[362] = project(eyeX * 0.62, eyeY + 0.004, -0.09);
  pts[386] = project(eyeX * 0.97, eyeY - 0.018, -0.09);
  pts[374] = project(eyeX * 0.97, eyeY + 0.018, -0.09);

  // Superciliary Brow Arches
  pts[70] = project(-eyeX * 1.42, eyeY - browLift * 0.82, -0.08);
  pts[105] = project(-eyeX * 0.98, eyeY - browLift, -0.1);
  pts[107] = project(-eyeX * 0.52, eyeY - browLift * 0.78, -0.11);

  pts[300] = project(eyeX * 1.42, eyeY - browLift * 0.82, -0.08);
  pts[334] = project(eyeX * 0.98, eyeY - browLift, -0.1);
  pts[336] = project(eyeX * 0.52, eyeY - browLift * 0.78, -0.11);

  // Mouth / Oral Commissures
  pts[61] = project(-rx * 0.42, 0.138 - smile, -0.09);
  pts[291] = project(rx * 0.42, 0.138 - smile, -0.09);
  pts[13] = project(0, 0.132, -0.12);
  pts[14] = project(0, 0.148, -0.12);

  // Jawline / Gonion Anchors
  pts[172] = project(-rx * 0.76, ry * 0.62, 0.01);
  pts[397] = project(rx * 0.76, ry * 0.62, 0.01);

  return pts;
}
