export type AppRoute = 'home' | 'scan' | 'about';

export type EngineMode = 'mediapipe-gpu' | 'mediapipe-cpu' | 'geometric-fallback';

export interface Point3D {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  z: number; // normalized depth
}

export interface HeadPose {
  yawDeg: number;
  pitchDeg: number;
  rollDeg: number;
}

export interface ExpressionCues {
  browDown: number;
  browInnerUp: number;
  eyeSquint: number;
  mouthSmile: number;
}

export interface CranialMeasurements {
  detected: boolean;
  landmarkCount: number;
  engineMode: EngineMode;
  cephalicWidthRatio: number;
  interPupillaryRatio: number;
  browElevationRatio: number;
  facialSymmetryIndex: number;
  headPose: HeadPose;
  expressionCues: ExpressionCues;
}

export interface DomainVerdict {
  score: number;
  label: string;
  verdict: string;
}

export interface ScoredOrgan {
  id: string;
  number: string;
  name: string;
  sigma: string;
  intensity: number;
  diagnosis: string;
  citation: string;
}

export interface ScanReadout {
  verticals: {
    hr: DomainVerdict;
    romance: DomainVerdict;
    criminalRisk: DomainVerdict;
  };
  topOrgans: ScoredOrgan[];
  rawSummary: {
    widthIndex: string;
    symmetryPct: string;
    yawFormatted: string;
    pitchFormatted: string;
  };
}

export interface ArchivalSubject {
  id: string;
  name: string;
  year: string;
  role: string;
  plateNumber: string;
  portraitDataUrl: string;
  portraitJpg: string;
  portraitWebpSrcSet: string;
  portraitWidth: number;
  portraitHeight: number;
  seed: {
    widthBias: number;
    browBias: number;
    symmetryBias: number;
    yawDeg: number;
    pitchDeg: number;
    smileBias: number;
  };
}

export interface SkullOrganEntry {
  id: string;
  numeral: string;
  name: string;
  regionLabel: string;
  /** Center coordinates in a 420x440 profile craniometric SVG diagram */
  cx: number;
  cy: number;
  pathD: string;
  historicalClaim: string;
  historicalSource: string;
  modernAiParallel: string;
  modernSystemType: string;
}

export interface PrimarySourceQuote {
  author: string;
  year: string;
  work: string;
  quote: string;
}

export interface RegulationRegion {
  id: 'eu' | 'us' | 'china' | 'unesco' | 'global';
  label: string;
  frameworkTitle: string;
  citation: string;
  statusTag: string;
  summary: string;
  provisions: {
    article: string;
    dateOrScope: string;
    detail: string;
  }[];
}

export interface LegalityVerdictCell {
  status: 'Prohibited' | 'High-Risk / Restricted' | 'Consent & Liability' | 'Condemned / Non-Binding';
  statute: string;
  note: string;
}

export interface LegalityScenario {
  id: string;
  title: string;
  prompt: string;
  verdicts: {
    eu: LegalityVerdictCell;
    us: LegalityVerdictCell;
    china: LegalityVerdictCell;
    unesco: LegalityVerdictCell;
  };
}

export interface PhilosophicalQuestion {
  index: string;
  question: string;
  context: string;
}
