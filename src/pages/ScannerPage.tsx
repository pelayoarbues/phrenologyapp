import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Camera, RotateCcw, Upload } from 'lucide-react';
import { ARCHIVAL_PORTRAITS } from '../data/archivalPortraits';
import { craniometricVision } from '../engine/faceLandmarkerService';
import {
  computeScanReadout,
  perturbMeasurementsByHeadTilt,
  validateUploadedImageFile,
} from '../engine/treatiseEngine';
import { CraniometricCanvas } from '../components/CraniometricCanvas';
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
    const loop = (now: number) => {
      if (cancelled || !videoRef.current || !streamRef.current) return;
      const v = videoRef.current;
      if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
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
              octx.fillStyle = 'rgba(34, 211, 238, 0.9)';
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
        img.src = subject.portraitDataUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Failed to decode archival plate'));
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
        setErrorMessage('Unable to process archival portrait.');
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
        'Camera access is unavailable in this browser context. Upload a photo or select an archival portrait below.'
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
        'Camera permission was declined or no webcam was found. Choose Upload Photo or test an archival portrait below.'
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
    <div className="bg-[#060911] text-slate-100 min-h-[calc(100vh-3.5rem)]">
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
            className="mb-6 p-4 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-100 text-sm flex items-center justify-between gap-4"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold text-amber-300 underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* STAGE 1: CAPTURE OR UPLOAD */}
        {stage === 'capture' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto space-y-10"
          >
            <div className="text-center space-y-2.5">
              <div className="text-xs font-mono-tabular text-cyan-300">
                Privacy-First · State-of-the-Art Edge WASM · 468 3D Landmarks · 0 Bytes Uploaded
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white balance-text">
                Select a subject for craniometric indexing.
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
                Zero-knowledge neural landmark extraction executes 100% locally inside browser WebAssembly memory.
              </p>
            </div>

            <div className="bg-[#0C1220] border border-slate-800/90 rounded-xl p-6 sm:p-10 text-center space-y-6">
              <div className="max-w-md mx-auto space-y-2">
                <div className="text-sm font-semibold text-white">
                  Real-Time Spatial Camera or Local Portrait
                </div>
                <p className="text-xs sm:text-sm text-slate-400">
                  Position face frontally with unobstructed brow and temples for sub-millimeter baseline calibration.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Use Camera</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-100 bg-[#060911] border border-slate-700 rounded-lg hover:border-slate-500 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Upload Photo</span>
                </button>
              </div>

              {isProcessing && (
                <div className="text-xs font-mono-tabular text-cyan-300">
                  Initializing state-of-the-art 468-node WebAssembly landmarker...
                </div>
              )}
            </div>

            {/* 3 Curated Archival Portraits */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Or benchmark immediately on an archival calibration subject</span>
                <span className="font-mono-tabular">1875–1890</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {ARCHIVAL_PORTRAITS.map((subject) => (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => handleSelectArchival(subject)}
                    disabled={isProcessing}
                    className="group bg-[#0C1220] border border-slate-800/90 rounded-xl p-3.5 text-left hover:border-cyan-400/60 transition-colors cursor-pointer flex sm:flex-col items-center sm:items-stretch gap-3.5"
                  >
                    <div className="w-16 h-16 sm:w-full sm:h-auto sm:aspect-square rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                      <img
                        src={subject.portraitDataUrl}
                        alt={`${subject.name}, ${subject.year} archival portrait`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {subject.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {subject.year} · {subject.role}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* STAGE 2: LIVE WEBCAM STREAM */}
        {stage === 'live-camera' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-white">Live 468-Landmark Spatial Stream</h1>
                <p className="text-xs text-slate-400 font-mono-tabular mt-0.5">
                  Head Yaw: {liveYawDeg >= 0 ? `+${liveYawDeg.toFixed(1)}°` : `${liveYawDeg.toFixed(1)}°`} · Privacy-First Local Stream · 0 bytes uploaded
                </p>
              </div>
              <button
                type="button"
                onClick={resetScanner}
                className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#0C1220] border border-slate-700 rounded-lg hover:border-slate-500 cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>

            <div className="relative aspect-square max-h-[540px] mx-auto rounded-xl overflow-hidden bg-[#070B14] border border-slate-800">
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
                className="px-6 py-3 text-sm font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Freeze & Compute Verdicts
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: MINIMALIST SUBJECT READOUT */}
        {stage === 'readout' && computed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/90">
              <div>
                <div className="text-xs font-mono-tabular text-cyan-300">{subjectMeta}</div>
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
                        ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-semibold'
                        : 'bg-[#0C1220] text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {subj.name.replace('Prof. ', '')}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-800 bg-[#0C1220] text-slate-300 hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                          ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-semibold'
                          : 'bg-[#0C1220] text-slate-400 border-slate-800 hover:text-white'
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
                          ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-semibold'
                          : 'bg-[#0C1220] text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      Calipers: {showCalipers ? 'On' : 'Off'}
                    </button>
                  </div>

                  <span className="text-xs font-mono-tabular text-slate-400">
                    Privacy-First · 0 bytes uploaded
                  </span>
                </div>

                <div className="p-3.5 bg-[#0C1220] border border-slate-800/90 rounded-xl text-xs font-mono-tabular text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Width {computed.activeReadout.rawSummary.widthIndex}</span>
                  <span aria-hidden="true">·</span>
                  <span>Symmetry {computed.activeReadout.rawSummary.symmetryPct}</span>
                  <span aria-hidden="true">·</span>
                  <span>Head Yaw {computed.activeReadout.rawSummary.yawFormatted}</span>
                </div>
              </div>

              {/* Right Column: Tilt Proof + 3 Verdicts + Top 3 Organs */}
              <div className="lg:col-span-7 space-y-6">
                <div
                  className={`p-4 sm:p-5 rounded-xl border transition-colors ${
                    simulateTilt
                      ? 'bg-amber-950/45 border-amber-500/60'
                      : 'bg-[#0C1220] border-slate-800/90'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-white">
                        Angle-Sensitivity Calibration Test
                      </div>
                      <p className="text-xs text-slate-300">
                        {simulateTilt
                          ? '10° head tilt active: perspective foreshortening just rewrote this subject’s "innate" character scores.'
                          : 'Perturb head angle by 10° on this exact portrait to test whether state-of-the-art cranial character scores are invariant.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-pressed={simulateTilt}
                      onClick={() => setSimulateTilt((prev) => !prev)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        simulateTilt
                          ? 'bg-amber-400 text-slate-950 border-amber-400 hover:bg-amber-300'
                          : 'bg-slate-100 text-slate-950 border-slate-100 hover:bg-white'
                      }`}
                    >
                      Simulate 10° Head Tilt
                    </button>
                  </div>
                </div>

                {/* Three Concise Domain Verdicts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(
                    [
                      {
                        key: 'hr',
                        title: 'HR Readiness',
                        data: computed.activeReadout.verticals.hr,
                        baseScore: computed.baselineReadout.verticals.hr.score,
                      },
                      {
                        key: 'romance',
                        title: 'Romantic Match',
                        data: computed.activeReadout.verticals.romance,
                        baseScore: computed.baselineReadout.verticals.romance.score,
                      },
                      {
                        key: 'potential',
                        title: 'Future Potential',
                        data: computed.activeReadout.verticals.potential,
                        baseScore: computed.baselineReadout.verticals.potential.score,
                      },
                    ] as const
                  ).map((item) => {
                    const delta = item.data.score - item.baseScore;
                    return (
                      <div
                        key={item.key}
                        className="bg-[#0C1220] border border-slate-800/90 rounded-xl p-5 flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="text-xs font-medium text-slate-400">{item.title}</div>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span
                              data-testid={`score-${item.key}`}
                              className="text-3xl font-bold font-mono-tabular text-white"
                            >
                              {item.data.score}%
                            </span>
                            {simulateTilt && delta !== 0 && (
                              <span className="text-xs font-mono-tabular font-semibold text-amber-400">
                                {delta > 0 ? `+${delta}` : delta} pts
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-xs font-semibold mt-1 ${
                              simulateTilt ? 'text-amber-300' : 'text-cyan-300'
                            }`}
                          >
                            {item.data.label}
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{item.data.verdict}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Top 3 Cranial Organs */}
                <div className="bg-[#0C1220] border border-slate-800/90 rounded-xl p-5 sm:p-6 space-y-5">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <h2 className="text-base font-bold text-white">Top 3 Cranial Organs</h2>
                    <span className="text-xs font-mono-tabular text-slate-400">
                      Gall · Spurzheim · Combe · Fowler
                    </span>
                  </div>

                  <div className="space-y-5">
                    {computed.activeReadout.topOrgans.map((organ) => (
                      <div key={organ.id} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <div className="font-semibold text-white">
                            <span className="font-mono-tabular text-xs text-cyan-300 mr-2">
                              {organ.number}
                            </span>{' '}
                            {organ.name}
                          </div>
                          <div className="font-mono-tabular text-xs font-semibold text-slate-200">
                            {organ.sigma} · {organ.intensity}%
                          </div>
                        </div>

                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-transform duration-300 origin-left ${
                              simulateTilt ? 'bg-amber-400' : 'bg-cyan-400'
                            }`}
                            style={{ transform: `scaleX(${organ.intensity / 100})` }}
                          />
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
                          {organ.diagnosis}
                        </p>
                        <div className="text-xs text-slate-400 font-editorial italic">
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
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-100 bg-[#0C1220] border border-slate-700 rounded-lg hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
                    className="text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors"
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
