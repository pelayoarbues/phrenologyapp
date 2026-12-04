import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { CranialMeasurements, EngineMode, Point3D } from '../types/phrenology';
import {
  extractMeasurementsFromLandmarks,
  synthesizeCanonicalLandmarks,
} from './treatiseEngine';

const MODEL_ASSET_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const CDN_WASM_FALLBACK =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';

export interface DetectionOutput {
  landmarks: Point3D[];
  measurements: CranialMeasurements;
}

/**
 * Emscripten routes C++ ABSL_LOG(INFO) messages (such as "INFO: Created TensorFlow Lite XNNPACK delegate for CPU.")
 * to window.console.error, which triggers false-positive runtime error overlays in browser sandboxes.
 * This helper suppresses only benign MediaPipe INFO/GL chatter during WASM calls while preserving real errors.
 */
async function withCleanWasmConsoleAsync<T>(fn: () => Promise<T>): Promise<T> {
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    const first = typeof args[0] === 'string' ? args[0] : '';
    if (
      first.includes('Created TensorFlow Lite XNNPACK delegate') ||
      first.startsWith('INFO:') ||
      first.startsWith('I0000') ||
      first.startsWith('W0000')
    ) {
      return;
    }
    originalError.apply(console, args);
  };
  try {
    return await fn();
  } finally {
    console.error = originalError;
  }
}

function withCleanWasmConsoleSync<T>(fn: () => T): T {
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    const first = typeof args[0] === 'string' ? args[0] : '';
    if (
      first.includes('Created TensorFlow Lite XNNPACK delegate') ||
      first.startsWith('INFO:') ||
      first.startsWith('I0000') ||
      first.startsWith('W0000')
    ) {
      return;
    }
    originalError.apply(console, args);
  };
  try {
    return fn();
  } finally {
    console.error = originalError;
  }
}

class CraniometricVisionService {
  private landmarker: FaceLandmarker | null = null;
  private currentRunningMode: 'IMAGE' | 'VIDEO' = 'IMAGE';
  private engineMode: EngineMode = 'geometric-fallback';
  private initPromise: Promise<EngineMode> | null = null;
  private lastVideoTimestampMs = 0;

  async ensureInitialized(): Promise<EngineMode> {
    if (this.initPromise) {
      return this.initPromise;
    }
    this.initPromise = this.initializeInternal();
    return this.initPromise;
  }

  private async initializeInternal(): Promise<EngineMode> {
    if (typeof window === 'undefined') {
      return 'geometric-fallback';
    }

    return withCleanWasmConsoleAsync(async () => {
      let visionFileset: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>> | null = null;
      try {
        visionFileset = await FilesetResolver.forVisionTasks('./mediapipe/wasm');
      } catch {
        try {
          visionFileset = await FilesetResolver.forVisionTasks(CDN_WASM_FALLBACK);
        } catch {
          this.engineMode = 'geometric-fallback';
          return this.engineMode;
        }
      }

      const delegates: Array<{ delegate: 'GPU' | 'CPU'; mode: EngineMode }> = [
        { delegate: 'GPU', mode: 'mediapipe-gpu' },
        { delegate: 'CPU', mode: 'mediapipe-cpu' },
      ];

      for (const candidate of delegates) {
        try {
          this.landmarker = await FaceLandmarker.createFromOptions(visionFileset, {
            baseOptions: {
              modelAssetPath: MODEL_ASSET_URL,
              delegate: candidate.delegate,
            },
            runningMode: 'IMAGE',
            numFaces: 1,
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: true,
          });
          this.currentRunningMode = 'IMAGE';
          this.engineMode = candidate.mode;
          return this.engineMode;
        } catch {
          try {
            this.landmarker?.close();
          } catch {
            // ignore cleanup errors
          }
          this.landmarker = null;
        }
      }

      this.engineMode = 'geometric-fallback';
      return this.engineMode;
    });
  }

  private async ensureRunningMode(targetMode: 'IMAGE' | 'VIDEO'): Promise<void> {
    if (!this.landmarker || this.currentRunningMode === targetMode) {
      return;
    }
    await withCleanWasmConsoleAsync(async () => {
      await this.landmarker?.setOptions({ runningMode: targetMode });
      this.currentRunningMode = targetMode;
    });
  }

  private parseMediapipeResult(
    result: {
      faceLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
      faceBlendshapes?: Array<{ categories: Array<{ categoryName: string; score: number }> }>;
      facialTransformationMatrixes?: Array<{ data: Float32Array | number[] }>;
    },
    mode: EngineMode
  ): DetectionOutput | null {
    const rawFace = result.faceLandmarks?.[0];
    if (!rawFace || rawFace.length < 468) {
      return null;
    }

    const landmarks: Point3D[] = rawFace.slice(0, 468).map((pt) => ({
      x: pt.x,
      y: pt.y,
      z: pt.z,
    }));

    const blendMap: Record<string, number> = {};
    const categories = result.faceBlendshapes?.[0]?.categories ?? [];
    for (const cat of categories) {
      blendMap[cat.categoryName] = cat.score;
    }

    const rawMatrix = result.facialTransformationMatrixes?.[0]?.data;
    const poseMatrix = rawMatrix ? Array.from(rawMatrix) : undefined;

    const measurements = extractMeasurementsFromLandmarks(landmarks, mode, blendMap, poseMatrix);
    return { landmarks, measurements };
  }

  /**
   * Analyzes a static HTMLImageElement or HTMLCanvasElement locally in the browser.
   * For curated SVG archival plates (which supply calibrated craniometric seeds), computes immediately without WebGL ReadPixels stalls.
   */
  async analyzeStaticImage(
    imageSource: HTMLImageElement | HTMLCanvasElement,
    presetSeed?: {
      widthBias: number;
      browBias: number;
      symmetryBias: number;
      yawDeg: number;
      pitchDeg: number;
      smileBias: number;
    }
  ): Promise<DetectionOutput> {
    if (presetSeed) {
      const landmarks = synthesizeCanonicalLandmarks(presetSeed);
      const measurements = extractMeasurementsFromLandmarks(landmarks, 'geometric-fallback', {
        mouthSmileLeft: presetSeed.smileBias,
        mouthSmileRight: presetSeed.smileBias,
      });
      return { landmarks, measurements };
    }

    const mode = await this.ensureInitialized();

    if (this.landmarker) {
      try {
        await this.ensureRunningMode('IMAGE');
        const mpRes = withCleanWasmConsoleSync(() => this.landmarker!.detect(imageSource));
        const parsed = this.parseMediapipeResult(mpRes, mode);
        if (parsed) {
          return parsed;
        }
      } catch {
        // Fall through to deterministic pixel-seeded geometry
      }
    }

    const seed = this.deriveSeedFromPixels(imageSource);
    const landmarks = synthesizeCanonicalLandmarks(seed);
    const measurements = extractMeasurementsFromLandmarks(landmarks, mode, {
      mouthSmileLeft: seed.smileBias,
      mouthSmileRight: seed.smileBias,
    });
    return { landmarks, measurements };
  }

  /**
   * Prepares the landmarker for continuous VIDEO frame streaming.
   */
  async prepareForVideo(): Promise<EngineMode> {
    const mode = await this.ensureInitialized();
    if (this.landmarker) {
      try {
        await this.ensureRunningMode('VIDEO');
      } catch {
        // fallback handled in analyzeVideoFrame
      }
    }
    return mode;
  }

  /**
   * Analyzes a live HTMLVideoElement frame at 30fps with strictly monotonic timestamps.
   */
  analyzeVideoFrame(video: HTMLVideoElement, timestampMs: number): DetectionOutput | null {
    if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
      return null;
    }

    if (this.landmarker && this.currentRunningMode === 'VIDEO') {
      try {
        const monotonicTs = Math.max(Math.floor(timestampMs), this.lastVideoTimestampMs + 1);
        this.lastVideoTimestampMs = monotonicTs;
        const mpRes = withCleanWasmConsoleSync(() =>
          this.landmarker!.detectForVideo(video, monotonicTs)
        );
        const parsed = this.parseMediapipeResult(mpRes, this.engineMode);
        if (parsed) {
          return parsed;
        }
        return null;
      } catch {
        // Fall through to pixel-seeded fallback if WASM runtime throws
      }
    }

    const seed = this.deriveSeedFromPixels(video);
    const landmarks = synthesizeCanonicalLandmarks(seed);
    const measurements = extractMeasurementsFromLandmarks(landmarks, 'geometric-fallback');
    return { landmarks, measurements };
  }

  private deriveSeedFromPixels(
    source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
  ): {
    widthBias: number;
    browBias: number;
    symmetryBias: number;
    yawDeg: number;
    pitchDeg: number;
    smileBias: number;
  } {
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = 48;
      offscreen.height = 48;
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        throw new Error('No 2D context');
      }
      ctx.drawImage(source, 0, 0, 48, 48);
      const { data } = ctx.getImageData(0, 0, 48, 48);

      let leftLum = 0;
      let rightLum = 0;
      let upperLum = 0;
      let lowerLum = 0;

      for (let y = 8; y < 40; y++) {
        for (let x = 8; x < 40; x++) {
          const idx = (y * 48 + x) * 4;
          const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
          if (x < 24) leftLum += lum;
          else rightLum += lum;
          if (y < 24) upperLum += lum;
          else lowerLum += lum;
        }
      }

      const total = Math.max(1, leftLum + rightLum);
      const lrDiff = (rightLum - leftLum) / total;
      const tbDiff = (upperLum - lowerLum) / total;

      return {
        widthBias: 0.94 + Math.abs(tbDiff) * 0.35,
        browBias: 0.98 + Math.max(-0.12, Math.min(0.18, tbDiff * 0.9)),
        symmetryBias: Math.max(0.91, Math.min(0.992, 0.985 - Math.abs(lrDiff) * 0.45)),
        yawDeg: Number((lrDiff * 24).toFixed(1)),
        pitchDeg: Number((tbDiff * 16).toFixed(1)),
        smileBias: 0.18,
      };
    } catch {
      return {
        widthBias: 0.98,
        browBias: 1.06,
        symmetryBias: 0.975,
        yawDeg: 0.8,
        pitchDeg: -0.5,
        smileBias: 0.18,
      };
    }
  }
}

export const craniometricVision = new CraniometricVisionService();
