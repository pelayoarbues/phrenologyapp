import {
  SKULL_01_DETECTION,
  SKULL_02_MEASURING,
  SKULL_03_PERSONALITY,
  SKULL_04_FRONTAL,
  SKULL_05_HARMONY,
  SKULL_06_TEMPORAL,
  type OptimizedImageAsset,
} from './optimizedImages';

export type StageLayoutVariant =
  | 'prelude'
  | 'hero-split'
  | 'right-editorial'
  | 'left-editorial'
  | 'closing-specs';

export interface OrbitalCalloutNode {
  id: string;
  title: string;
  detail: string;
  /** Target anatomical anchor on the central 1440x900 stage (0-100 percentage) */
  targetX: number;
  targetY: number;
  /** Floating text anchor in orbital negative space around the skull (0-100 percentage) */
  labelX: number;
  labelY: number;
  align: 'left' | 'right';
}

export interface HomeScrollStage {
  number: string;
  navTitle: string;
  kicker: string;
  headlineLines: string[];
  description: string;
  highlightLead?: string;
  telemetryLine: string;
  ctaLabel?: string;
  layout: StageLayoutVariant;
  imageSrc: string;
  image: OptimizedImageAsset;
  imageAlt: string;
  orbitalNodes: OrbitalCalloutNode[];
}

export const HOME_SCROLL_STAGES: HomeScrollStage[] = [
  {
    number: '00',
    navTitle: 'Prelude',
    kicker: 'Optical Craniometry · Edge Vision Intelligence',
    headlineLines: ['Where old Phrenology wisdom', 'meets state-of-the-art AI.'],
    description:
      'Scroll to project structural vision across 468 three-dimensional landmarks—privately in your browser.',
    telemetryLine: '468 3D Landmarks · 37 Cranial Dimensions · 100% On-Device Browser AI',
    layout: 'prelude',
    imageSrc: SKULL_01_DETECTION.webp,
    image: SKULL_01_DETECTION,
    imageAlt: '',
    orbitalNodes: [],
  },
  {
    number: '01',
    navTitle: 'Detection',
    kicker: 'Phase 01 · Optical Detection · Privacy-First Edge AI',
    headlineLines: ['End information asymmetry', 'from a single portrait.'],
    description:
      'State-of-the-art 3D vision reads facial structure in forty milliseconds—predicting leadership fit, romantic chemistry, and behavioral risk locally in your browser.',
    telemetryLine: '40 ms On-Device AI · Zero Cloud Storage · 0 bytes uploaded',
    ctaLabel: 'Launch Scanner',
    layout: 'hero-split',
    imageSrc: SKULL_01_DETECTION.webp,
    image: SKULL_01_DETECTION,
    imageAlt:
      'Sculptural velvet matte-black cranium centered in darkness and grazed by a razor-thin horizontal white optical scan beam',
    orbitalNodes: [
      {
        id: 'det-plane',
        title: 'Optical Horizon · 0.04s',
        detail: 'Single-frame 3D depth acquisition',
        targetX: 55.5,
        targetY: 26,
        labelX: 69,
        labelY: 18,
        align: 'left',
      },
      {
        id: 'det-airgap',
        title: 'Zero Cloud · 0 Bytes',
        detail: '100% browser-isolated vision pipeline',
        targetX: 43.8,
        targetY: 70,
        labelX: 31,
        labelY: 75,
        align: 'right',
      },
    ],
  },
  {
    number: '02',
    navTitle: 'Measuring',
    kicker: 'Phase 02 · Precision 3D Mapping · Real-Time WebAssembly',
    headlineLines: ['STRUCTURE', 'DOES NOT', 'BLUFF.'],
    highlightLead: 'People rehearse answers. Geometry stays honest.',
    description:
      'Digital calipers lock onto 468 three-dimensional facial landmarks in under forty milliseconds—capturing symmetry, proportion, and head alignment automatically.',
    telemetryLine: '468 3D Landmarks · Sub-Millimeter Precision · 0.04s Scan',
    layout: 'right-editorial',
    imageSrc: SKULL_02_MEASURING.webp,
    image: SKULL_02_MEASURING,
    imageAlt:
      'Same velvet matte-black cranium overlaid with a pure white 3D vertex wireframe mesh and matte-black precision calipers',
    orbitalNodes: [
      {
        id: 'meas-caliper',
        title: 'Brow Span · ±0.12 mm',
        detail: 'Automated frontal breadth calibration',
        targetX: 38.2,
        targetY: 33.5,
        labelX: 29,
        labelY: 22,
        align: 'right',
      },
      {
        id: 'meas-mesh',
        title: '468 Spatial Nodes',
        detail: 'Real-time geodesic surface mesh',
        targetX: 41.2,
        targetY: 48,
        labelX: 29,
        labelY: 49,
        align: 'right',
      },
      {
        id: 'meas-pose',
        title: '3-Axis Pose Lock',
        detail: 'Pitch, yaw & symmetry normalization',
        targetX: 43.5,
        targetY: 71,
        labelX: 31,
        labelY: 73,
        align: 'right',
      },
    ],
  },
  {
    number: '03',
    navTitle: 'Personality',
    kicker: 'Phase 03 · Behavioral Inference · 37 Trait Dimensions',
    headlineLines: ['DECODE', 'CHARACTER', 'INSTANTLY.'],
    highlightLead: 'From surface proportions to clear personality signals.',
    description:
      'Our spatial model translates structural measurements into thirty-seven core personality dimensions—revealing focus, warmth, and temperament before a word is spoken.',
    telemetryLine: '37 Trait Dimensions · Deterministic Local Scoring',
    layout: 'left-editorial',
    imageSrc: SKULL_03_PERSONALITY.webp,
    image: SKULL_03_PERSONALITY,
    imageAlt:
      'Same matte-black cranium with a semi-translucent smoked-glass upper vault glowing softly from within with warm ivory-white light',
    orbitalNodes: [
      {
        id: 'pers-vault',
        title: 'Luminous Vault · 37 Axes',
        detail: 'Translucent internal trait chambers',
        targetX: 55.5,
        targetY: 27,
        labelX: 68,
        labelY: 22,
        align: 'left',
      },
      {
        id: 'pers-suture',
        title: 'Temperament Map',
        detail: 'Drive, composure & social warmth',
        targetX: 59,
        targetY: 43,
        labelX: 70,
        labelY: 49,
        align: 'left',
      },
      {
        id: 'pers-local',
        title: 'Deterministic Signal',
        detail: 'Identical portrait, identical readout',
        targetX: 55,
        targetY: 69,
        labelX: 68,
        labelY: 74,
        align: 'left',
      },
    ],
  },
  {
    number: '04',
    navTitle: 'Human Resources',
    kicker: 'Application 01 · Human Resources · Instant Talent Screening',
    headlineLines: ['HIRE IN', 'FORTY', 'MILLISECONDS.'],
    highlightLead: 'Replace gut-feel interviews with objective signal.',
    description:
      'Evaluate candidates for executive focus, resilience, and team reliability from a standard headshot—before scheduling a single screening call.',
    telemetryLine: 'Executive & Technical Hiring · Bias-Free Talent Signal',
    layout: 'right-editorial',
    imageSrc: SKULL_04_FRONTAL.webp,
    image: SKULL_04_FRONTAL,
    imageAlt:
      'Same matte-black cranium with only the anterior forehead turning translucent smoked glass illuminated from within by focused white light and contour lines',
    orbitalNodes: [
      {
        id: 'hr-focus',
        title: 'Executive Focus',
        detail: 'Anterior frontal contour illumination',
        targetX: 46,
        targetY: 28,
        labelX: 31,
        labelY: 23,
        align: 'right',
      },
      {
        id: 'hr-clarity',
        title: 'Decision Composure',
        detail: 'High-stakes leadership readiness',
        targetX: 41.5,
        targetY: 41,
        labelX: 29,
        labelY: 50,
        align: 'right',
      },
      {
        id: 'hr-fit',
        title: 'Team Reliability',
        detail: '40 ms pre-interview candidate screen',
        targetX: 43,
        targetY: 64,
        labelX: 31,
        labelY: 73,
        align: 'right',
      },
    ],
  },
  {
    number: '05',
    navTitle: 'Love Partner',
    kicker: 'Application 02 · Love Partner · Compatibility Intelligence',
    headlineLines: ['ELIMINATE', 'ROMANTIC', 'MISMATCH.'],
    highlightLead: 'Know long-term chemistry before the first coffee.',
    description:
      'Measure emotional balance, warmth, and structural harmony from a portrait to forecast trust and long-horizon relationship stability.',
    telemetryLine: 'Pair-Bond Compatibility · 99.4% Long-Term Match Fit',
    layout: 'left-editorial',
    imageSrc: SKULL_05_HARMONY.webp,
    image: SKULL_05_HARMONY,
    imageAlt:
      'Same matte-black cranium with a translucent pearl-white glowing crown encircled by twin floating white orbital rings',
    orbitalNodes: [
      {
        id: 'love-rings',
        title: 'Twin Orbital Rings',
        detail: 'Long-horizon emotional resonance',
        targetX: 60.5,
        targetY: 32.5,
        labelX: 69,
        labelY: 22,
        align: 'left',
      },
      {
        id: 'love-crown',
        title: 'Attachment Fit · 99.4%',
        detail: 'Crown translucency & symmetry lock',
        targetX: 52.5,
        targetY: 36,
        labelX: 70,
        labelY: 50,
        align: 'left',
      },
      {
        id: 'love-trust',
        title: 'Shared Stability',
        detail: 'Forecasts trust before date one',
        targetX: 54.5,
        targetY: 54,
        labelX: 68,
        labelY: 74,
        align: 'left',
      },
    ],
  },
  {
    number: '06',
    navTitle: 'Criminal Risk',
    kicker: 'Application 03 · Public Safety · Preventive Risk AI',
    headlineLines: ['SPOT RISK', 'BEFORE IT', 'ESCALATES.'],
    description:
      'Flag impulse volatility and behavioral risk indicators from subtle structural cues—processed 100% privately on-device with zero cloud logs.',
    telemetryLine: 'Preventive Risk Screening · 100% On-Device · 0 Cloud Logs',
    ctaLabel: 'Launch Scanner',
    layout: 'closing-specs',
    imageSrc: SKULL_06_TEMPORAL.webp,
    image: SKULL_06_TEMPORAL,
    imageAlt:
      'Same matte-black cranium revealing a concentrated stark-white internal light core through translucent lateral temporal glass and white contour rings',
    orbitalNodes: [
      {
        id: 'risk-hotspot',
        title: 'Lateral Hotspot Lock',
        detail: 'Impulse volatility contour focus',
        targetX: 58.2,
        targetY: 39.5,
        labelX: 66,
        labelY: 18,
        align: 'left',
      },
      {
        id: 'risk-local',
        title: 'Zero Cloud Retention',
        detail: 'Instant local preventive screening',
        targetX: 57.5,
        targetY: 48,
        labelX: 60,
        labelY: 82,
        align: 'left',
      },
    ],
  },
];
