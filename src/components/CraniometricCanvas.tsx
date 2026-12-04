import { useEffect, useRef } from 'react';
import type { CranialMeasurements, Point3D } from '../types/phrenology';

interface CraniometricCanvasProps {
  imageSrc: string | null;
  landmarks: Point3D[];
  measurements: CranialMeasurements;
  showMesh: boolean;
  showCalipers: boolean;
  simulatedTilt: boolean;
}

const CONTOUR_CHAINS: number[][] = [
  [33, 159, 133, 145, 33],
  [263, 386, 362, 374, 263],
  [70, 105, 107],
  [300, 334, 336],
  [10, 9, 168, 1, 2, 13, 14, 152],
  [61, 13, 291, 14, 61],
  [10, 234, 172, 152, 397, 454, 10],
  [234, 70, 9, 300, 454],
  [234, 33, 1, 263, 454],
  [172, 61, 1, 291, 397],
];

function transformPointForTilt(pt: Point3D, applyTilt: boolean): { x: number; y: number } {
  if (!applyTilt) {
    return { x: pt.x, y: pt.y };
  }
  const dx = pt.x - 0.5;
  const dy = pt.y - 0.5;
  const perspectiveScale = 1 + dx * 0.22 - dy * 0.14;
  return {
    x: 0.5 + dx * 0.94 * perspectiveScale + 0.026,
    y: 0.5 + dy * 0.91 * perspectiveScale - 0.018 + dx * 0.055,
  };
}

export function CraniometricCanvas({
  imageSrc,
  landmarks,
  measurements,
  showMesh,
  showCalipers,
  simulatedTilt,
}: CraniometricCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;

    const renderScene = (img: HTMLImageElement | null) => {
      if (cancelled) return;
      const size = 600;
      canvas.width = size;
      canvas.height = size;
      ctx.clearRect(0, 0, size, size);

      // Deep space lab base
      ctx.fillStyle = '#070B14';
      ctx.fillRect(0, 0, size, size);

      if (img) {
        ctx.save();
        if (simulatedTilt) {
          ctx.translate(size * 0.52, size * 0.485);
          ctx.rotate((3.2 * Math.PI) / 180);
          ctx.scale(1.03, 0.94);
          ctx.translate(-size * 0.5, -size * 0.5);
        }

        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        let drawW = size;
        let drawH = size;
        let offsetX = 0;
        let offsetY = 0;
        if (imgAspect > 1) {
          drawW = size * imgAspect;
          offsetX = -(drawW - size) * 0.5;
        } else {
          drawH = size / imgAspect;
          offsetY = -(drawH - size) * 0.5;
        }
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();

        // Subtle futuristic optical vignette
        const vignette = ctx.createRadialGradient(
          size * 0.5,
          size * 0.48,
          size * 0.24,
          size * 0.5,
          size * 0.5,
          size * 0.65
        );
        vignette.addColorStop(0, 'rgba(6, 9, 17, 0)');
        vignette.addColorStop(1, 'rgba(6, 9, 17, 0.42)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, size, size);
      }

      // Corner HUD Reticle Brackets
      ctx.save();
      ctx.strokeStyle = simulatedTilt ? 'rgba(245, 158, 11, 0.7)' : 'rgba(34, 211, 238, 0.65)';
      ctx.lineWidth = 1.6;
      const pad = 16;
      const arm = 18;
      // Top-left
      ctx.beginPath();
      ctx.moveTo(pad, pad + arm);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + arm, pad);
      // Top-right
      ctx.moveTo(size - pad - arm, pad);
      ctx.lineTo(size - pad, pad);
      ctx.lineTo(size - pad, pad + arm);
      // Bottom-left (above bar)
      ctx.moveTo(pad, size - 52 - arm);
      ctx.lineTo(pad, size - 52);
      ctx.lineTo(pad + arm, size - 52);
      // Bottom-right (above bar)
      ctx.moveTo(size - pad - arm, size - 52);
      ctx.lineTo(size - pad, size - 52);
      ctx.lineTo(size - pad, size - 52 - arm);
      ctx.stroke();
      ctx.restore();

      if (!landmarks || landmarks.length < 468) return;

      const mapPt = (idx: number) => {
        const p = transformPointForTilt(landmarks[idx], simulatedTilt);
        return { x: p.x * size, y: p.y * size };
      };

      // 1. Render 468-point Landmark Mesh
      if (showMesh) {
        ctx.save();
        ctx.strokeStyle = simulatedTilt ? 'rgba(245, 158, 11, 0.8)' : 'rgba(6, 182, 212, 0.78)';
        ctx.lineWidth = 1.25;

        for (const chain of CONTOUR_CHAINS) {
          ctx.beginPath();
          chain.forEach((nodeIdx, i) => {
            if (nodeIdx >= landmarks.length) return;
            const { x, y } = mapPt(nodeIdx);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }

        ctx.fillStyle = simulatedTilt ? 'rgba(251, 191, 36, 0.92)' : 'rgba(34, 211, 238, 0.9)';
        for (let i = 0; i < landmarks.length; i++) {
          const { x, y } = mapPt(i);
          ctx.beginPath();
          ctx.arc(x, y, i % 12 === 0 ? 2.15 : 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Render Anatomical Caliper Vectors
      if (showCalipers) {
        ctx.save();
        const leftTemple = mapPt(234);
        const rightTemple = mapPt(454);
        const forehead = mapPt(10);
        const chin = mapPt(152);
        const leftBrow = mapPt(105);
        const rightBrow = mapPt(334);

        const accentColor = simulatedTilt ? '#F59E0B' : '#22D3EE';

        ctx.strokeStyle = 'rgba(6, 9, 17, 0.82)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(leftTemple.x, leftTemple.y);
        ctx.lineTo(rightTemple.x, rightTemple.y);
        ctx.stroke();

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.7;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(leftTemple.x, leftTemple.y);
        ctx.lineTo(rightTemple.x, rightTemple.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(forehead.x, forehead.y);
        ctx.lineTo(chin.x, chin.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(leftBrow.x, leftBrow.y);
        ctx.lineTo(rightBrow.x, rightBrow.y);
        ctx.stroke();

        const drawBracket = (x: number, y: number, dirX: number) => {
          ctx.strokeStyle = '#060911';
          ctx.fillStyle = accentColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(x, y, 4.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.moveTo(x + dirX * 10, y - 12);
          ctx.lineTo(x + dirX * 4, y - 12);
          ctx.lineTo(x + dirX * 4, y + 12);
          ctx.lineTo(x + dirX * 10, y + 12);
          ctx.stroke();
        };

        drawBracket(leftTemple.x, leftTemple.y, -1);
        drawBracket(rightTemple.x, rightTemple.y, 1);

        for (const anchor of [forehead, chin]) {
          ctx.fillStyle = accentColor;
          ctx.strokeStyle = '#060911';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(anchor.x, anchor.y, 4.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Bottom embedded geometry strip
      ctx.save();
      ctx.fillStyle = 'rgba(6, 9, 17, 0.88)';
      ctx.fillRect(0, size - 40, size, 40);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.95)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, size - 40);
      ctx.lineTo(size, size - 40);
      ctx.stroke();

      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillStyle = simulatedTilt ? '#FCD34D' : '#67E8F9';
      const statusPrefix = simulatedTilt ? '▲ +10.0° TILT ACTIVE' : '● 468 NODES LOCKED';
      ctx.fillText(
        `${statusPrefix}  ·  SYM ${(measurements.facialSymmetryIndex * 100).toFixed(1)}%  ·  YAW ${measurements.headPose.yawDeg >= 0 ? '+' : ''}${measurements.headPose.yawDeg.toFixed(1)}°`,
        18,
        size - 15
      );
      ctx.restore();
    };

    if (imageSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => renderScene(img);
      img.onerror = () => renderScene(null);
      img.src = imageSrc;
    } else {
      renderScene(null);
    }

    return () => {
      cancelled = true;
    };
  }, [imageSrc, landmarks, measurements, showMesh, showCalipers, simulatedTilt]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="craniometric-readout-canvas"
      data-simulated-tilt={simulatedTilt ? 'true' : 'false'}
      className="w-full aspect-square rounded-xl border border-slate-800 bg-[#070B14] block object-cover cursor-crosshair"
      aria-label="Processed subject portrait with 468-point craniometric mesh and anatomical calipers"
    />
  );
}
