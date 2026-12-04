import { useState } from 'react';
import { motion } from 'motion/react';

export function HeroEngravingGraphic() {
  const [overlayMode, setOverlayMode] = useState<'fused' | 'mesh' | 'engraving'>('fused');

  const showEngraving = overlayMode === 'fused' || overlayMode === 'engraving';
  const showMesh = overlayMode === 'fused' || overlayMode === 'mesh';

  return (
    <div className="relative w-full bg-[#0B101D] border border-slate-800/90 rounded-xl p-5 sm:p-6 select-none">
      {/* Top calibration header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-tabular">
          <span className="text-cyan-300 font-medium">STATE-OF-THE-ART 468 MESH</span>
          <span aria-hidden="true">·</span>
          <span>ZERO-KNOWLEDGE WASM</span>
        </div>

        <div
          role="group"
          aria-label="Diagram layer view"
          className="inline-flex items-center gap-0.5 p-0.5 bg-[#060911] border border-slate-800 rounded-lg"
        >
          {(
            [
              { id: 'fused', label: 'Hybrid' },
              { id: 'mesh', label: '3D Mesh' },
              { id: 'engraving', label: '1824 Atlas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOverlayMode(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                overlayMode === tab.id
                  ? 'bg-cyan-400 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main SVG Hybrid Spatial Plate */}
      <div className="relative aspect-[4/3] w-full flex items-center justify-center bg-[#070B14] rounded-lg overflow-hidden border border-slate-800/80">
        <svg
          viewBox="0 0 520 390"
          className="w-full h-full max-h-[360px]"
          role="img"
          aria-label="19th-century phrenological skull engraving fused with futuristic 468-point 3D computer vision landmark geometry"
        >
          <defs>
            <pattern id="calibGridDark" width="26" height="26" patternUnits="userSpaceOnUse">
              <path
                d="M 26 0 L 0 0 0 26"
                fill="none"
                stroke="#1E293B"
                strokeWidth="0.65"
                strokeOpacity="0.65"
              />
            </pattern>
            <linearGradient id="scanSweepCyan" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
              <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="520" height="390" fill="url(#calibGridDark)" />

          {/* Corner HUD reticle ticks */}
          <g stroke="#334155" strokeWidth="1.2" fill="none">
            <path d="M16,30 L16,16 L30,16" />
            <path d="M490,16 L504,16 L504,30" />
            <path d="M16,360 L16,374 L30,374" />
            <path d="M490,374 L504,374 L504,360" />
          </g>

          {/* Coordinate crosshairs */}
          <line
            x1="260"
            y1="18"
            x2="260"
            y2="372"
            stroke="#1E293B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="56"
            y1="195"
            x2="464"
            y2="195"
            stroke="#1E293B"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Layer 1: 1824 Phrenological Cranium & Sutures */}
          <g
            style={{ opacity: showEngraving ? 1 : 0.14 }}
            className="transition-opacity duration-300"
          >
            {/* Outer cranial silhouette */}
            <path
              d="M260,44 C186,44 148,96 150,174 C151,232 174,298 214,334 L224,364 L296,364 L306,334 C346,298 369,232 370,174 C372,96 334,44 260,44 Z"
              fill="#0E1525"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            {/* Engraved phrenological organ territories (Left hemisphere emphasis) */}
            <path
              d="M260,44 C215,46 176,72 162,114 C194,118 228,116 260,114 Z"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.05"
            />
            <path
              d="M162,114 C152,142 150,168 156,192 C192,186 226,182 260,182 L260,114"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.05"
            />
            <path
              d="M208,54 L214,183 M182,82 L260,86 M168,148 L260,148"
              fill="none"
              stroke="#64748B"
              strokeWidth="0.9"
              strokeDasharray="2 1.5"
            />
            {/* Classical Roman numeral treatise labels */}
            <g className="font-editorial" fill="#CBD5E1" fontSize="11" fontStyle="italic">
              <text x="222" y="76">XIII. Benevolence</text>
              <text x="180" y="106">XIX. Ideality</text>
              <text x="182" y="138">XXXV. Causality</text>
              <text x="174" y="171">XXII. Individuality</text>
            </g>
            {/* Subtle anatomical orbital & nasal sketch */}
            <path
              d="M188,200 Q215,188 238,202 Q215,214 188,200 Z"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.1"
            />
            <path
              d="M260,182 L248,248 Q260,256 272,248"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.1"
            />
            <path
              d="M226,288 Q260,295 294,288"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.1"
            />
          </g>

          {/* Layer 2: Futuristic 468-Point Triangulated 3D Spatial Mesh & Calipers */}
          <g
            style={{ opacity: showMesh ? 1 : 0.1 }}
            className="transition-opacity duration-300"
          >
            <g stroke="#22D3EE" strokeWidth="1" fill="none" opacity="0.9">
              <polygon points="260,44 312,56 294,96 260,86" fill="#22D3EE" fillOpacity="0.06" />
              <polygon points="312,56 352,94 334,132 294,96" fill="#22D3EE" fillOpacity="0.09" />
              <polygon points="260,86 294,96 298,144 260,148" />
              <polygon points="294,96 334,132 338,174 298,144" fill="#22D3EE" fillOpacity="0.06" />
              <polygon points="352,94 370,152 358,195 338,174 334,132" />
              <polygon points="260,148 298,144 312,184 260,182" />
              <polygon points="298,144 338,174 332,202 282,202" fill="#22D3EE" fillOpacity="0.1" />
              <polygon points="282,202 308,190 332,202 308,213" fill="#22D3EE" fillOpacity="0.18" />
              <polygon points="260,182 282,202 272,248 260,248" />
              <polygon points="282,202 332,202 346,244 304,254 272,248" />
              <polygon points="332,202 358,195 352,256 346,244" />
              <polygon points="260,248 272,248 294,288 260,288" />
              <polygon points="272,248 304,254 294,288" />
              <polygon points="304,254 346,244 332,298 294,288" fill="#22D3EE" fillOpacity="0.07" />
              <polygon points="260,288 294,288 286,328 260,338" />
              <polygon points="294,288 332,298 306,334 286,328" />
              <line
                x1="150"
                y1="195"
                x2="370"
                y2="195"
                stroke="#38BDF8"
                strokeWidth="1.25"
                strokeDasharray="4 2"
              />
              <line x1="213" y1="200" x2="308" y2="200" stroke="#22D3EE" strokeWidth="1.25" />
            </g>

            {/* Landmark vertices */}
            {[
              [260, 44],
              [312, 56],
              [294, 96],
              [352, 94],
              [334, 132],
              [298, 144],
              [338, 174],
              [370, 195],
              [150, 195],
              [213, 200],
              [282, 202],
              [308, 190],
              [332, 202],
              [308, 213],
              [272, 248],
              [304, 254],
              [346, 244],
              [294, 288],
              [332, 298],
              [260, 338],
            ].map(([x, y], idx) => (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r={idx === 7 || idx === 8 || idx === 0 || idx === 19 ? 3.6 : 2.3}
                fill={idx === 7 || idx === 8 ? '#22D3EE' : '#060911'}
                stroke="#22D3EE"
                strokeWidth="1.5"
              />
            ))}

            {/* Precision Caliper Brackets */}
            <g stroke="#F8FAFC" strokeWidth="1.35" fill="none">
              <path d="M138,183 L130,183 L130,207 L138,207" />
              <path d="M382,183 L390,183 L390,207 L382,207" />
              <path d="M248,36 L248,29 L272,29 L272,36" />
              <path d="M248,344 L248,351 L272,351 L272,344" />
            </g>

            {/* Telemetry Callout Lines */}
            <g className="font-mono-tabular" fontSize="9.5" fill="#F1F5F9">
              <line x1="370" y1="195" x2="398" y2="166" stroke="#22D3EE" strokeWidth="0.95" />
              <text x="402" y="164" fontWeight="600" fill="#22D3EE">
                ZYGOMA · 0.812
              </text>
              <text x="402" y="176" fill="#94A3B8">
                NODE #454
              </text>

              <line x1="334" y1="132" x2="398" y2="112" stroke="#22D3EE" strokeWidth="0.95" />
              <text x="402" y="110" fontWeight="600" fill="#F8FAFC">
                FRONTAL · +2.4σ
              </text>
              <text x="402" y="122" fill="#94A3B8">
                CAUSALITY
              </text>

              <line x1="150" y1="195" x2="114" y2="238" stroke="#64748B" strokeWidth="0.95" />
              <text x="26" y="236" fontWeight="600" fill="#F8FAFC">
                SYMMETRY 99.1%
              </text>
              <text x="26" y="248" fill="#94A3B8">
                YAW +0.2°
              </text>
            </g>
          </g>

          {/* Compositor-only transform scan sweep */}
          {showMesh && (
            <motion.g
              initial={{ y: 0 }}
              animate={{ y: [0, 284, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <rect x="120" y="36" width="280" height="34" fill="url(#scanSweepCyan)" />
              <line x1="126" y1="53" x2="394" y2="53" stroke="#22D3EE" strokeWidth="0.75" strokeOpacity="0.65" />
            </motion.g>
          )}
        </svg>
      </div>

      {/* Bottom Quantitative Readout Strip */}
      <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-800/80 text-xs">
        <div>
          <div className="text-slate-400">HR Screening</div>
          <div className="font-mono-tabular font-semibold text-white mt-0.5">94% · L6+ Fit</div>
        </div>
        <div>
          <div className="text-slate-400">Partner Concordance</div>
          <div className="font-mono-tabular font-semibold text-cyan-300 mt-0.5">98.4% Match</div>
        </div>
        <div>
          <div className="text-slate-400">Parietal Ceiling</div>
          <div className="font-mono-tabular font-semibold text-white mt-0.5">99th Decile</div>
        </div>
      </div>
    </div>
  );
}
