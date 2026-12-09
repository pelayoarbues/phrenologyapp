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

      // Pure pitch-black studio base matching Product page
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, size, size);

      let drawW = size;
      let drawH = size;
      let offsetX = 0;
      let offsetY = 0;

      if (img) {
        ctx.save();
        if (simulatedTilt) {
          ctx.translate(size * 0.52, size * 0.485);
          ctx.rotate((3.2 * Math.PI) / 180);
          ctx.scale(1.03, 0.94);
          ctx.translate(-size * 0.5, -size * 0.5);
        }

        const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        if (imgAspect > 1) {
          drawW = size * imgAspect;
          offsetX = -(drawW - size) * 0.5;
        } else {
          drawH = size / imgAspect;
          offsetY = -(drawH - size) * 0.5;
        }
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();

        // Subtle monochrome vignette
        const vignette = ctx.createRadialGradient(
          size * 0.5,
          size * 0.48,
          size * 0.26,
          size * 0.5,
          size * 0.5,
          size * 0.66
        );
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, size, size);
      }

      // Corner Monochrome Optical Reticle Brackets
      ctx.save();
      ctx.strokeStyle = simulatedTilt ? 'rgba(245, 238, 220, 0.85)' : 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.5;
      const pad = 16;
      const arm = 18;
      ctx.beginPath();
      ctx.moveTo(pad, pad + arm);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + arm, pad);
      ctx.moveTo(size - pad - arm, pad);
      ctx.lineTo(size - pad, pad);
      ctx.lineTo(size - pad, pad + arm);
      ctx.moveTo(pad, size - 52 - arm);
      ctx.lineTo(pad, size - 52);
      ctx.lineTo(pad + arm, size - 52);
      ctx.moveTo(size - pad - arm, size - 52);
      ctx.lineTo(size - pad, size - 52);
      ctx.lineTo(size - pad, size - 52 - arm);
      ctx.stroke();
      ctx.restore();

      if (!landmarks || landmarks.length < 468) return;

      const mapPt = (idx: number) => {
        const p = transformPointForTilt(landmarks[idx], simulatedTilt);
        return { x: offsetX + p.x * drawW, y: offsetY + p.y * drawH };
      };

      // 1. Render 468-point Monochrome White Landmark Mesh
      if (showMesh) {
        ctx.save();
        ctx.strokeStyle = simulatedTilt
          ? 'rgba(238, 228, 204, 0.82)'
          : 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.2;

        if (simulatedTilt) {
          ctx.setLineDash([4, 3]);
        }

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
        ctx.setLineDash([]);

        ctx.fillStyle = simulatedTilt
          ? 'rgba(245, 236, 215, 0.95)'
          : 'rgba(255, 255, 255, 0.92)';
        for (let i = 0; i < landmarks.length; i++) {
          const { x, y } = mapPt(i);
          ctx.beginPath();
          ctx.arc(x, y, i % 12 === 0 ? 2.15 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Render Monochrome White Caliper Vectors
      if (showCalipers) {
        ctx.save();
        const leftTemple = mapPt(234);
        const rightTemple = mapPt(454);
        const forehead = mapPt(10);
        const chin = mapPt(152);
        const leftBrow = mapPt(105);
        const rightBrow = mapPt(334);

        const accentColor = simulatedTilt ? '#EFE6CE' : '#FFFFFF';

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(leftTemple.x, leftTemple.y);
        ctx.lineTo(rightTemple.x, rightTemple.y);
        ctx.stroke();

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.65;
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

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(leftBrow.x, leftBrow.y);
        ctx.lineTo(rightBrow.x, rightBrow.y);
        ctx.stroke();

        const drawBracket = (x: number, y: number, dirX: number) => {
          ctx.strokeStyle = '#050505';
          ctx.fillStyle = accentColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = '#FFFFFF';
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
          ctx.strokeStyle = '#050505';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(anchor.x, anchor.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Bottom embedded geometry strip
      ctx.save();
      ctx.fillStyle = 'rgba(5, 5, 5, 0.92)';
      ctx.fillRect(0, size - 40, size, 40);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, size - 40);
      ctx.lineTo(size, size - 40);
      ctx.stroke();

      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillStyle = simulatedTilt ? '#EFE6CE' : '#FFFFFF';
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
      className="w-full aspect-square rounded-xl border border-white/12 bg-[#050505] block object-cover cursor-crosshair"
      aria-label="Processed subject portrait with 468-point craniometric mesh and anatomical calipers"
    />
  );
}
