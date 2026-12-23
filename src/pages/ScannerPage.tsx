import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Camera, RotateCcw, Upload } from 'lucide-react';
import { CraniometricCanvas } from '../components/CraniometricCanvas';
import { OptimizedPicture } from '../components/OptimizedPicture';
import { ARCHIVAL_PORTRAITS } from '../data/archivalPortraits';
import { SKULL_01_DETECTION, TILT_GIMBAL } from '../data/optimizedImages';
import { craniometricVision } from '../engine/faceLandmarkerService';
import {
  computeScanReadout,
  perturbMeasurementsByHeadTilt,
  validateUploadedImageFile,
} from '../engine/treatiseEngine';
import type {
  AppRoute,
  ArchivalSubject,
  CranialMeasurements,
  Point3D,
} from '../types/phrenology';

interface ScannerPageProps {
  onNavigate: (next: AppRoute) => void;
}

type ScannerStage = 'capture' | 'live-camera' | 'readout';

export function ScannerPage({ onNavigate }: ScannerPageProps) {
  const [stage, setStage] = useState<ScannerStage>('capture');
  const [subjectLabel, setSubjectLabel] = useState<string>('');
  const [subjectMeta, setSubjectMeta] = useState<string>('');
  const [activeArchivalId, setActiveArchivalId] = useState<string | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [landmarks, setLandmarks] = useState<Point3D[]>([]);
  const [baseMeasurements, setBaseMeasurements] = useState<CranialMeasurements | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Resilient image fallback states
  const [failedAssets, setFailedAssets] = useState<Record<string, boolean>>({});

  // Overlay & Tilt Controls
  const [showMesh, setShowMesh] = useState<boolean>(true);
  const [showCalipers, setShowCalipers] = useState<boolean>(true);
  const [simulateTilt, setSimulateTilt] = useState<boolean>(false);

  // Live Camera Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const liveOverlayRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const latestLiveRef = useRef<{
    landmarks: Point3D[];
    measurements: CranialMeasurements;
  } | null>(null);
  const [liveYawDeg, setLiveYawDeg] = useState<number>(0);

  const markAssetFailed = useCallback((key: string) => {
    setFailedAssets((prev) => ({ ...prev, [key]: true }));
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Attach MediaStream cleanly once the live-camera <video> element is mounted in the DOM
  useEffect(() => {
    if (stage !== 'live-camera' || !streamRef.current) {
      return;
    }
    const video = videoRef.current;
    if (!video) {
      return;
    }

    let cancelled = false;
    video.srcObject = streamRef.current;
    video.play().catch(() => {
      // ignore interrupted play promise
    });

    let lastUiTick = 0;
    let lastDetectTick = 0;
    const loop = (now: number) => {
      if (cancelled || !videoRef.current || !streamRef.current) return;
      if (document.hidden) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const v = videoRef.current;
      if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
        if (now - lastDetectTick < 33) {
          rafRef.current = requestAnimationFrame(loop);
          return;
        }
        lastDetectTick = now;
        const detection = craniometricVision.analyzeVideoFrame(v, now);
        const overlay = liveOverlayRef.current;
        if (overlay) {
          if (overlay.width !== v.videoWidth || overlay.height !== v.videoHeight) {
            overlay.width = v.videoWidth;
            overlay.height = v.videoHeight;
          }
          const octx = overlay.getContext('2d');
          if (octx) {
            octx.clearRect(0, 0, overlay.width, overlay.height);
            if (detection) {
              latestLiveRef.current = detection;
              octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
              for (let i = 0; i < detection.landmarks.length; i++) {
                const pt = detection.landmarks[i];
                octx.beginPath();
                octx.arc(pt.x * overlay.width, pt.y * overlay.height, 1.8, 0, Math.PI * 2);
                octx.fill();
              }
              if (now - lastUiTick > 180) {
                lastUiTick = now;
                setLiveYawDeg(detection.measurements.headPose.yawDeg);
              }
            }
          }
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [stage]);

  const handleSelectArchival = useCallback(
    async (subject: ArchivalSubject) => {
      stopCamera();
      setErrorMessage(null);
      setIsProcessing(true);
      setSimulateTilt(false);
      setActiveArchivalId(subject.id);

      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = subject.portraitDataUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Failed to decode calibration portrait'));
        });

        const result = await craniometricVision.analyzeStaticImage(img, subject.seed);
        setImageSrc(subject.portraitDataUrl);
        setLandmarks(result.landmarks);
        setBaseMeasurements(result.measurements);
        setSubjectLabel(`${subject.name} (${subject.year})`);
        setSubjectMeta(`${subject.role} · ${subject.plateNumber} · Privacy-First Edge Compute`);
        setStage('readout');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch {
        setErrorMessage('Unable to process calibration portrait.');
      } finally {
        setIsProcessing(false);
      }
    },
    [stopCamera]
  );

  const handleFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      const validation = validateUploadedImageFile({ type: file.type, size: file.size });
      if (!validation.valid) {
        setErrorMessage(validation.error ?? 'Invalid image file.');
        return;
      }

      stopCamera();
      setErrorMessage(null);
      setIsProcessing(true);
      setSimulateTilt(false);
      setActiveArchivalId(null);

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('File read error'));
          reader.readAsDataURL(file);
        });

        const img = new Image();
        img.src = dataUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Image decode error'));
        });

        const result = await craniometricVision.analyzeStaticImage(img);
        setImageSrc(dataUrl);
        setLandmarks(result.landmarks);
        setBaseMeasurements(result.measurements);
        setSubjectLabel(file.name.replace(/\.[^.]+$/, '') || 'Uploaded Subject');
        setSubjectMeta('Privacy-First Local Portrait · Zero-Knowledge WASM');
        setStage('readout');
      } catch {
        setErrorMessage(
          'Could not decode portrait image. Please try another JPEG, PNG, or WebP file.'
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [stopCamera]
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setErrorMessage(null);
    setActiveArchivalId(null);
    setSimulateTilt(false);
    latestLiveRef.current = null;

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage(
        'Camera access is unavailable in this browser context. Upload a photo or select a studio calibration subject below.'
      );
      return;
    }

    try {
      setIsProcessing(true);
      await craniometricVision.prepareForVideo();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setStage('live-camera');
    } catch {
      stopCamera();
      setErrorMessage(
        'Camera permission was declined or no webcam was found. Choose Upload Photo or select a studio calibration subject below.'
      );
    } finally {
      setIsProcessing(false);
    }
  }, [stopCamera]);

  const captureLiveFrame = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const snap = document.createElement('canvas');
    snap.width = video.videoWidth;
    snap.height = video.videoHeight;
    const sctx = snap.getContext('2d');
    if (!sctx) return;

    sctx.translate(snap.width, 0);
    sctx.scale(-1, 1);
    sctx.drawImage(video, 0, 0, snap.width, snap.height);
    const dataUrl = snap.toDataURL('image/jpeg', 0.92);

    const cached = latestLiveRef.current;
    stopCamera();

    if (cached) {
      const mirroredLandmarks = cached.landmarks.map((pt) => ({
        x: 1 - pt.x,
        y: pt.y,
        z: pt.z,
      }));
      setImageSrc(dataUrl);
      setLandmarks(mirroredLandmarks);
      setBaseMeasurements(cached.measurements);
    } else {
      const result = await craniometricVision.analyzeStaticImage(snap);
      setImageSrc(dataUrl);
      setLandmarks(result.landmarks);
      setBaseMeasurements(result.measurements);
    }

    setSubjectLabel('Live Camera Capture');
    setSubjectMeta('State-of-the-Art Edge WASM · 0 Bytes Uploaded');
    setStage('readout');
  }, [stopCamera]);

  const resetScanner = useCallback(() => {
    stopCamera();
    setStage('capture');
    setSimulateTilt(false);
    setActiveArchivalId(null);
    setErrorMessage(null);
  }, [stopCamera]);

  const computed = useMemo(() => {
    if (!baseMeasurements) return null;
    const baselineReadout = computeScanReadout(baseMeasurements);
    const tiltedMeasurements = perturbMeasurementsByHeadTilt(baseMeasurements, 10);
    const tiltedReadout = computeScanReadout(tiltedMeasurements);
    const activeMeasurements = simulateTilt ? tiltedMeasurements : baseMeasurements;
    const activeReadout = simulateTilt ? tiltedReadout : baselineReadout;

    return {
      activeMeasurements,
      activeReadout,
      baselineReadout,
      tiltedReadout,
    };
  }, [baseMeasurements, simulateTilt]);

  return (
    <div className="bg-black text-neutral-100 min-h-[calc(100vh-3.5rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <input
          ref={fileInputRef}
          id="portrait-upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload portrait photo"
        />

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-neutral-900 border border-white/25 text-neutral-100 text-sm flex items-center justify-between gap-4"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold text-white underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* STAGE 1: STUDIO OPTICAL ACQUISITION & CALIBRATION SUBJECTS */}
        {stage === 'capture' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-14"
          >
            {/* 2-Column Matte-Black Studio Acquisition Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-12 border-b border-white/[0.08]">
              <div className="lg:col-span-5 space-y-5">
                <div className="text-xs font-mono-tabular text-neutral-400 tracking-wide">
                  Privacy-First · State-of-the-Art Edge WASM · 0 Bytes Uploaded
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight leading-[1.02] text-white">
                  <span className="block">SCAN</span>
                  <span className="block">FACIAL</span>
                  <span className="block">STRUCTURE.</span>
                </h1>

                <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed max-w-md">
                  Privacy-first 468-point 3D landmark mapping runs 100% locally in your browser. Use your camera, upload a portrait, or pick a studio reference subject below.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={isProcessing}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-black bg-white rounded-lg hover:bg-neutral-200 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>Use Camera</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0A0A0A] border border-white/15 rounded-lg hover:border-white/40 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Upload Photo</span>
                  </button>
                </div>

                {isProcessing ? (
                  <div className="text-xs font-mono-tabular text-white">
                    Initializing 468-node WebAssembly landmarker...
                  </div>
                ) : (
                  <div className="text-[11px] sm:text-xs font-mono-tabular text-neutral-400">
                    468 3D Landmarks · 37 Trait Dimensions · &lt; 40 ms Local Inference
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-black">
                <div className="relative aspect-video w-full flex items-center justify-center">
                  {!failedAssets.captureRig ? (
                    <OptimizedPicture
                      jpgSrc={SKULL_01_DETECTION.jpg}
                      webpSrc={SKULL_01_DETECTION.webp}
                      webpSrcSet={SKULL_01_DETECTION.webpSrcSet}
                      sizes="(max-width: 1023px) 100vw, 640px"
                      alt="Sculptural velvet matte-black human cranium acquired by a horizontal white optical detection light plane"
                      width={SKULL_01_DETECTION.width}
                      height={SKULL_01_DETECTION.height}
                      loading="eager"
                      fetchPriority="high"
                      onError={() => markAssetFailed('captureRig')}
                      className="w-full h-full"
                      imgClassName="w-full h-full object-contain object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#0A0A0A] border border-white/12 rounded-xl flex flex-col items-center justify-center p-8 text-center">
                      <div className="font-mono-tabular text-xs text-neutral-300">
                        468-NODE OPTICAL APERTURE
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">
                        Ready for Local Portrait Acquisition
                      </div>
                    </div>
                  )}

                  {/* Seamless Pitch-Black Studio Edge Feathering */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black to-transparent pointer-events-none"
                  />
                </div>
              </div>
            </section>

            {/* 3 Monochrome Studio Calibration Subjects */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-mono-tabular text-neutral-400">
                    Optical Reference Library · Instant Local Benchmark
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
                    Or index a calibrated studio reference subject.
                  </h2>
                </div>
                <div className="text-xs font-mono-tabular text-neutral-400">
                  1875–1890 Archival Cohort · Monochrome Optical Plates
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {ARCHIVAL_PORTRAITS.map((subject, idx) => {
                  const indexNumber = `0${idx + 1}`;
                  const assetKey = `subject_${subject.id}`;
                  const hasFailed = Boolean(failedAssets[assetKey]);

                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => handleSelectArchival(subject)}
                      disabled={isProcessing}
                      className="group relative bg-[#0A0A0A] border border-white/10 rounded-xl overflow-hidden text-left hover:border-white/45 transition-colors cursor-pointer flex sm:flex-col items-center sm:items-stretch"
                    >
                      <div className="relative w-24 h-24 sm:w-full sm:h-auto sm:aspect-square overflow-hidden bg-black shrink-0">
                        {!hasFailed ? (
                          <OptimizedPicture
                            jpgSrc={subject.portraitJpg}
                            webpSrc={subject.portraitDataUrl}
                            webpSrcSet={subject.portraitWebpSrcSet}
                            sizes="(max-width: 639px) 96px, 33vw"
                            alt={`${subject.name}, ${subject.year} studio calibration portrait`}
                            width={subject.portraitWidth}
                            height={subject.portraitHeight}
                            loading="lazy"
                            onError={() => markAssetFailed(assetKey)}
                            className="w-full h-full"
                            imgClassName="w-full h-full object-cover grayscale group-hover:scale-[1.025] transition-transform duration-200"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-neutral-950 text-neutral-300 font-mono-tabular text-xs">
                            {subject.plateNumber}
                          </div>
                        )}

                        <div
                          aria-hidden="true"
                          className="hidden sm:block absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/45 to-transparent pointer-events-none"
                        />

                        <span
                          aria-hidden="true"
                          className="hidden sm:block absolute bottom-2.5 left-4 font-editorial text-3xl font-semibold leading-none text-white/90 tabular-nums"
                        >
                          {indexNumber}
                        </span>
                      </div>

                      <div className="p-4 sm:pt-2 sm:pb-4 sm:px-4 min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-sm sm:text-base font-semibold text-white truncate">
                            {subject.name}
                          </div>
                          <span className="font-mono-tabular text-[11px] text-neutral-300 shrink-0">
                            {subject.year}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5 truncate">
                          {subject.role} · {subject.plateNumber}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </motion.div>
        )}

        {/* STAGE 2: LIVE WEBCAM STREAM */}
        {stage === 'live-camera' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-white">Live 468-Landmark Spatial Stream</h1>
                <p className="text-xs text-neutral-400 font-mono-tabular mt-0.5">
                  Head Yaw:{' '}
                  {liveYawDeg >= 0 ? `+${liveYawDeg.toFixed(1)}°` : `${liveYawDeg.toFixed(1)}°`} ·
                  Privacy-First Local Stream · 0 bytes uploaded
                </p>
              </div>
              <button
                type="button"
                onClick={resetScanner}
                className="px-3.5 py-2 text-xs font-medium text-neutral-200 bg-[#0A0A0A] border border-white/15 rounded-lg hover:border-white/40 cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>

            <div className="relative aspect-square max-h-[540px] mx-auto rounded-xl overflow-hidden bg-black border border-white/15">
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100"
              />
              <canvas
                ref={liveOverlayRef}
                className="absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none"
              />
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={captureLiveFrame}
                className="px-6 py-3 text-sm font-semibold text-black bg-white rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Freeze & Compute Verdicts
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: MINIMALIST MONOCHROME SUBJECT READOUT */}
        {stage === 'readout' && computed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <div>
                <div className="text-xs font-mono-tabular text-neutral-400">{subjectMeta}</div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-0.5">
                  {subjectLabel}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ARCHIVAL_PORTRAITS.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => handleSelectArchival(subj)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      activeArchivalId === subj.id
                        ? 'bg-white text-black border-white font-semibold'
                        : 'bg-[#0A0A0A] text-neutral-300 border-white/12 hover:border-white/35'
                    }`}
                  >
                    {subj.name.replace('Prof. ', '')}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-white/12 bg-[#0A0A0A] text-neutral-300 hover:border-white/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Upload Photo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Portrait Canvas + Layer Toggles + Raw Geometry */}
              <div className="lg:col-span-5 space-y-4">
                <CraniometricCanvas
                  imageSrc={imageSrc}
                  landmarks={landmarks}
                  measurements={computed.activeMeasurements}
                  showMesh={showMesh}
                  showCalipers={showCalipers}
                  simulatedTilt={simulateTilt}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Overlay layers"
                    className="inline-flex items-center gap-1.5"
                  >
                    <button
                      type="button"
                      aria-pressed={showMesh}
                      onClick={() => setShowMesh((v) => !v)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showMesh
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-[#0A0A0A] text-neutral-400 border-white/12 hover:text-white'
                      }`}
                    >
                      468 Mesh: {showMesh ? 'On' : 'Off'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={showCalipers}
                      onClick={() => setShowCalipers((v) => !v)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        showCalipers
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-[#0A0A0A] text-neutral-400 border-white/12 hover:text-white'
                      }`}
                    >
                      Calipers: {showCalipers ? 'On' : 'Off'}
                    </button>
                  </div>

                  <span className="text-xs font-mono-tabular text-neutral-400">
                    Privacy-First · 0 bytes uploaded
                  </span>
                </div>

                <div className="p-3.5 bg-[#0A0A0A] border border-white/10 rounded-xl text-xs font-mono-tabular text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Width {computed.activeReadout.rawSummary.widthIndex}</span>
                  <span aria-hidden="true">·</span>
                  <span>Symmetry {computed.activeReadout.rawSummary.symmetryPct}</span>
                  <span aria-hidden="true">·</span>
                  <span>Head Yaw {computed.activeReadout.rawSummary.yawFormatted}</span>
                </div>
              </div>

              {/* Right Column: Optical Gimbal Tilt Proof + 3 Verdicts + Top 3 Signals */}
              <div className="lg:col-span-7 space-y-6">
                <div
                  className={`p-4 sm:p-5 rounded-xl border transition-colors ${
                    simulateTilt
                      ? 'bg-neutral-900/90 border-white/45'
                      : 'bg-[#0A0A0A] border-white/10'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      {!failedAssets.tiltGimbal && (
                        <div className="hidden sm:block w-24 h-18 rounded-lg overflow-hidden bg-black border border-white/12 shrink-0">
                          <OptimizedPicture
                            jpgSrc={TILT_GIMBAL.jpg}
                            webpSrc={TILT_GIMBAL.webp}
                            webpSrcSet={TILT_GIMBAL.webpSrcSet}
                            sizes="96px"
                            alt="Matte-black cranium on an optical calibration gimbal intersected by 0-degree and 10-degree monochrome alignment planes"
                            width={TILT_GIMBAL.width}
                            height={TILT_GIMBAL.height}
                            loading="lazy"
                            onError={() => markAssetFailed('tiltGimbal')}
                            className="w-full h-full"
                            imgClassName="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-semibold text-white">
                          Angle-Sensitivity Calibration Test
                        </div>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {simulateTilt
                            ? '10° head tilt active: perspective foreshortening just rewrote this subject’s "innate" character scores.'
                            : 'Perturb optical gimbal angle by 10° on this exact portrait to test whether cranial character scores are invariant.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-pressed={simulateTilt}
                      onClick={() => setSimulateTilt((prev) => !prev)}
                      className={`px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        simulateTilt
                          ? 'bg-black text-white border-white hover:bg-neutral-900'
                          : 'bg-white text-black border-white hover:bg-neutral-200'
                      }`}
                    >
                      {simulateTilt ? 'Reset 0° Alignment' : 'Simulate 10° Head Tilt'}
                    </button>
                  </div>
                </div>

                {/* Three Concise Domain Verdicts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(
                    [
                      {
                        key: 'hr',
                        numeral: '01',
                        title: 'HR Readiness',
                        data: computed.activeReadout.verticals.hr,
                        baseScore: computed.baselineReadout.verticals.hr.score,
                      },
                      {
                        key: 'romance',
                        numeral: '02',
                        title: 'Love Partner Fit',
                        data: computed.activeReadout.verticals.romance,
                        baseScore: computed.baselineReadout.verticals.romance.score,
                      },
                      {
                        key: 'criminalRisk',
                        numeral: '03',
                        title: 'Criminal Risk',
                        data: computed.activeReadout.verticals.criminalRisk,
                        baseScore: computed.baselineReadout.verticals.criminalRisk.score,
                      },
                    ] as const
                  ).map((item) => {
                    const delta = item.data.score - item.baseScore;
                    return (
                      <div
                        key={item.key}
                        className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="text-xs font-medium text-neutral-400">{item.title}</div>
                            <span className="font-editorial text-lg text-neutral-500 tabular-nums">
                              {item.numeral}
                            </span>
                          </div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span
                              data-testid={`score-${item.key}`}
                              className="text-3xl font-bold font-mono-tabular text-white"
                            >
                              {item.data.score}%
                            </span>
                            {simulateTilt && delta !== 0 && (
                              <span className="text-xs font-mono-tabular font-semibold text-white">
                                ({delta > 0 ? `+${delta}` : delta} pts)
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold mt-1 text-neutral-200">
                            {item.data.label}
                          </div>
                        </div>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                          {item.data.verdict}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Top 3 Structural Trait Signals */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.08]">
                    <h2 className="text-base font-bold text-white">Dominant Structural Signals</h2>
                    <span className="text-xs font-mono-tabular text-neutral-400">
                      37-Dimension Local Profile
                    </span>
                  </div>

                  <div className="space-y-5">
                    {computed.activeReadout.topOrgans.map((organ) => (
                      <div key={organ.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <div className="font-semibold text-white">
                            <span className="font-mono-tabular text-xs text-neutral-400 mr-2">
                              {organ.number}
                            </span>{' '}
                            {organ.name}
                          </div>
                          <div className="font-mono-tabular text-xs font-semibold text-neutral-200">
                            {organ.sigma} · {organ.intensity}%
                          </div>
                        </div>

                        <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-transform duration-300 origin-left bg-white"
                            style={{ transform: `scaleX(${organ.intensity / 100})` }}
                          />
                        </div>

                        <p className="text-xs text-neutral-300 leading-relaxed pt-0.5">
                          {organ.diagnosis}
                        </p>
                        <div className="text-xs text-neutral-400 font-editorial italic">
                          {organ.citation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Strip */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={resetScanner}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0A0A0A] border border-white/20 rounded-lg hover:border-white/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Scan Another</span>
                  </button>

                  <a
                    href="#/about"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('about');
                    }}
                    className="text-xs sm:text-sm font-medium text-white hover:text-neutral-300 underline underline-offset-4 transition-colors"
                  >
                    Wait—is this real? Read about this artifact →
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
