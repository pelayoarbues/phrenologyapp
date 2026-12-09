import forbesPortrait from '../assets/images/scanner_subject_forbes_1796813174636.jpg';
import albrightPortrait from '../assets/images/scanner_subject_albright_1796813175220.jpg';
import mercerPortrait from '../assets/images/scanner_subject_mercer_1796813175591.jpg';
import type { ArchivalSubject } from '../types/phrenology';

export const ARCHIVAL_PORTRAITS: ArchivalSubject[] = [
  {
    id: 'forbes-1875',
    name: 'Prof. Alexander Forbes',
    year: '1875',
    role: 'Chair of Natural Philosophy',
    plateNumber: 'Optical Plate XIV',
    portraitDataUrl: forbesPortrait,
    seed: {
      widthBias: 0.96,
      browBias: 1.18,
      symmetryBias: 0.986,
      yawDeg: 0.6,
      pitchDeg: -0.8,
      smileBias: 0.14,
    },
  },
  {
    id: 'albright-1890',
    name: 'Clara Albright',
    year: '1890',
    role: 'Conservatory Fellow',
    plateNumber: 'Optical Plate VII',
    portraitDataUrl: albrightPortrait,
    seed: {
      widthBias: 0.92,
      browBias: 1.15,
      symmetryBias: 0.993,
      yawDeg: -0.4,
      pitchDeg: 0.3,
      smileBias: 0.28,
    },
  },
  {
    id: 'mercer-1885',
    name: 'Elijah Mercer',
    year: '1885',
    role: 'Foundry Machinist',
    plateNumber: 'Optical Plate IX',
    portraitDataUrl: mercerPortrait,
    seed: {
      widthBias: 1.07,
      browBias: 0.88,
      symmetryBias: 0.942,
      yawDeg: 4.8,
      pitchDeg: 3.4,
      smileBias: 0.04,
    },
  },
];
