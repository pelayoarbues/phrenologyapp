import type { OrbitalCalloutNode } from '../data/homeScrollStages';
import type { LayerVisualState } from '../engine/scrollChoreography';

interface StageOrbitalGroup {
  stageNumber: string;
  nodes: OrbitalCalloutNode[];
}

interface SkullOrbitalOverlayProps {
  groups: StageOrbitalGroup[];
  layers: LayerVisualState[];
  progress: number;
  ringsOpacity: number;
  pointerOffset: { x: number; y: number };
  reducedMotion: boolean;
}

/**
 * Floating monochrome SVG orbital tracks + spatial callouts that orbit around
 * the central matte-black skull without overlapping the primary editorial columns.
 */
export function SkullOrbitalOverlay({
  groups,
  layers,
  progress,
  ringsOpacity,
  pointerOffset,
  reducedMotion,
}: SkullOrbitalOverlayProps) {
  const outerDeg = reducedMotion ? 0 : progress * 108;
  const innerDeg = reducedMotion ? 0 : -progress * 84;
  const ringParallaxX = reducedMotion ? 0 : pointerOffset.x * 8;
  const ringParallaxY = reducedMotion ? 0 : pointerOffset.y * 6;
  const textParallaxX = reducedMotion ? 0 : pointerOffset.x * 13;
  const textParallaxY = reducedMotion ? 0 : pointerOffset.y * 9;

  return (
    <div
      aria-hidden="true"
      className="hidden lg:block absolute inset-0 z-15 pointer-events-none overflow-hidden"
    >
      {/* Layer A: Subtle Revolving Monochrome Orbital Rings Framing the Central Skull */}
      <div
        style={{
          opacity: ringsOpacity,
          transform: `translate3d(${ringParallaxX}px, ${ringParallaxY}px, 0)`,
        }}
        className="absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <svg
          viewBox="0 0 1440 900"
          className="w-full h-full max-w-[1440px] max-h-[900px]"
          fill="none"
        >
          {/* Outer delicate orbital track */}
          <g
            style={{
              transformOrigin: '720px 450px',
              transform: `rotate(${outerDeg}deg)`,
            }}
          >
            <circle
              cx="720"
              cy="450"
              r="305"
              stroke="rgba(255,255,255,0.075)"
              strokeWidth="1"
              strokeDasharray="3 11"
            />
            <circle cx="720" cy="145" r="2.2" fill="rgba(255,255,255,0.42)" />
            <circle cx="720" cy="755" r="2.2" fill="rgba(255,255,255,0.28)" />
          </g>

          {/* Inner counter-rotating elliptical ring */}
          <g
            style={{
              transformOrigin: '720px 450px',
              transform: `rotate(${innerDeg}deg)`,
            }}
          >
            <ellipse
              cx="720"
              cy="450"
              rx="244"
              ry="226"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <path
              d="M 476 450 A 244 226 0 0 1 565 275"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.15"
            />
            <path
              d="M 964 450 A 244 226 0 0 1 875 625"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.15"
            />
          </g>

          {/* Subtle center-axis registration ticks outside the skull */}
          <line
            x1="720"
            y1="86"
            x2="720"
            y2="112"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <line
            x1="720"
            y1="788"
            x2="720"
            y2="814"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Layer B: Per-Stage Anatomical Leader Lines + Floating Unboxed Callouts */}
      {groups.map((group, idx) => {
        const layer = layers[idx];
        if (!layer || layer.textOpacity <= 0.01) {
          return null;
        }

        const floatY = layer.textTranslateY * 0.65 + textParallaxY;

        return (
          <div
            key={group.stageNumber}
            style={{
              opacity: layer.textOpacity,
              transform: `translate3d(${textParallaxX}px, ${floatY}px, 0)`,
            }}
            className="absolute inset-0 max-w-[1440px] mx-auto will-change-transform"
          >
            {/* Architectural 1px White Leader Lines in Normalized 1440x900 Coordinates */}
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              {group.nodes.map((node) => {
                const tx = (node.targetX / 100) * 1440;
                const ty = (node.targetY / 100) * 900;
                const lx = (node.labelX / 100) * 1440;
                const ly = (node.labelY / 100) * 900;
                const elbowX =
                  node.align === 'left'
                    ? lx - 26
                    : lx + 26;
                const anchorX =
                  node.align === 'left'
                    ? lx - 8
                    : lx + 8;

                return (
                  <g key={node.id}>
                    <polyline
                      points={`${tx},${ty} ${elbowX},${ly} ${anchorX},${ly}`}
                      stroke="rgba(255,255,255,0.32)"
                      strokeWidth="1"
                    />
                    {/* Target precision crosshair on the skull */}
                    <circle
                      cx={tx}
                      cy={ty}
                      r="2.4"
                      fill="#FFFFFF"
                    />
                    <circle
                      cx={tx}
                      cy={ty}
                      r="6.5"
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth="0.9"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Unboxed Monochrome Callout Labels */}
            {group.nodes.map((node) => (
              <div
                key={node.id}
                style={{
                  left: `${node.labelX}%`,
                  top: `${node.labelY}%`,
                  transform:
                    node.align === 'right'
                      ? 'translate3d(-100%, -50%, 0)'
                      : 'translate3d(0, -50%, 0)',
                }}
                className={`absolute max-w-[215px] ${
                  node.align === 'right' ? 'text-right pr-1' : 'text-left pl-1'
                }`}
              >
                <div className="font-mono-tabular text-[11px] font-medium tracking-wide text-white whitespace-nowrap">
                  {node.title}
                </div>
                <div className="text-[11px] text-neutral-400 leading-snug mt-0.5">
                  {node.detail}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
