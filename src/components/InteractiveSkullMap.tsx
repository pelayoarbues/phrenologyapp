import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SKULL_ORGANS } from '../data/aboutData';

export function InteractiveSkullMap() {
  const [selectedId, setSelectedId] = useState<string>(SKULL_ORGANS[0].id);
  const activeOrgan = SKULL_ORGANS.find((o) => o.id === selectedId) ?? SKULL_ORGANS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Clickable SVG Phrenological Head Diagram */}
      <div className="lg:col-span-6 bg-[#FBF9F5] border border-stone-300/90 rounded-xl p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-stone-500 pb-3 mb-3 border-b border-stone-200">
          <span>Fig. 1 — Combe / Spurzheim Lateral Atlas (1824)</span>
          <span className="font-mono-tabular">12 Mapped Faculties</span>
        </div>

        <svg
          viewBox="0 0 400 410"
          className="w-full h-auto max-h-[380px] select-none"
          role="group"
          aria-label="Interactive phrenology skull map comparing 1824 faculties to modern AI systems"
        >
          {/* Cranial Profile Base Outline (Facing Left) */}
          <path
            d="M116,222 C96,220 74,218 68,200 C64,186 76,174 78,158 C80,124 102,88 144,72 C192,54 256,58 298,92 C334,122 344,174 328,224 C316,258 294,282 284,312 L288,376 L176,376 L178,334 C144,336 112,332 106,312 C102,298 110,290 104,282 C96,276 96,268 104,262 C94,256 96,246 106,242 L84,234 C78,230 84,220 96,216"
            fill="#F6F2EA"
            stroke="#292524"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Subtle ear & orbital anatomical sketch */}
          <path
            d="M214,228 C226,222 236,236 230,258 C224,274 210,276 206,262"
            fill="none"
            stroke="#57534E"
            strokeWidth="1.3"
          />
          <path
            d="M96,204 Q112,196 124,205 Q110,212 96,204 Z"
            fill="none"
            stroke="#44403C"
            strokeWidth="1.3"
          />

          {/* Interactive Organ Polygons */}
          {SKULL_ORGANS.map((organ) => {
            const isSelected = organ.id === activeOrgan.id;
            return (
              <g
                key={organ.id}
                onClick={() => setSelectedId(organ.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(organ.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`Organ ${organ.numeral}: ${organ.name}`}
                className="cursor-pointer focus:outline-none"
              >
                <path
                  d={organ.pathD}
                  fill={isSelected ? '#9A3412' : '#EFECE4'}
                  fillOpacity={isSelected ? 0.2 : 0.55}
                  stroke={isSelected ? '#9A3412' : '#78716C'}
                  strokeWidth={isSelected ? 1.8 : 1}
                  strokeDasharray={isSelected ? undefined : '2.5 2'}
                  className="transition-colors duration-150 hover:fill-amber-900/15"
                />
                <circle
                  cx={organ.cx}
                  cy={organ.cy}
                  r={isSelected ? 13 : 11}
                  fill={isSelected ? '#9A3412' : '#FAF8F4'}
                  stroke={isSelected ? '#7C2D12' : '#57534E'}
                  strokeWidth="1.2"
                />
                <text
                  x={organ.cx}
                  y={organ.cy + 3.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fill={isSelected ? '#FFFFFF' : '#292524'}
                  className="font-mono-tabular pointer-events-none"
                >
                  {organ.numeral}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="text-xs text-stone-500 mt-3">
          Select any numbered cranial territory above—or from the index—to compare its 1824 treatise claim with its 21st-century AI equivalent.
        </p>
      </div>

      {/* Right: Organ Selector Index + 2-Line Historical vs Modern AI Comparison */}
      <div className="lg:col-span-6 space-y-6">
        {/* Clean Interactive Organ Selector Buttons */}
        <div
          role="group"
          aria-label="Select phrenological organ"
          className="grid grid-cols-2 sm:grid-cols-3 gap-1.5"
        >
          {SKULL_ORGANS.map((organ) => {
            const isSelected = organ.id === activeOrgan.id;
            return (
              <button
                key={organ.id}
                type="button"
                onClick={() => setSelectedId(organ.id)}
                className={`px-3 py-2 text-left rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap truncate ${
                  isSelected
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-medium'
                    : 'bg-[#FBF9F5] text-stone-700 border-stone-300/80 hover:border-stone-500 hover:text-stone-950'
                }`}
              >
                <span className="font-mono-tabular opacity-70 mr-1.5">{organ.numeral}</span>
                <span>{organ.name}</span>
              </button>
            );
          })}
        </div>

        {/* Comparison Readout Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeOrgan.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FBF9F5] border border-stone-300/90 rounded-xl p-6 space-y-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-stone-200">
              <div>
                <div className="text-xs text-stone-500 font-mono-tabular">
                  Organ {activeOrgan.numeral} · {activeOrgan.regionLabel}
                </div>
                <h4 className="font-editorial text-3xl font-semibold text-stone-900 mt-0.5">
                  {activeOrgan.name}
                </h4>
              </div>
              <div className="text-xs text-amber-900 font-medium">
                {activeOrgan.modernSystemType}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-stone-500 mb-1">
                  1824 Phrenological Treatise Claim
                </div>
                <p className="text-sm sm:text-base text-stone-800 leading-relaxed">
                  {activeOrgan.historicalClaim}
                </p>
                <div className="text-xs text-stone-500 italic font-editorial mt-1">
                  {activeOrgan.historicalSource}
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200">
                <div className="text-xs font-medium text-amber-900 mb-1">
                  21st-Century AI Reincarnation
                </div>
                <p className="text-sm sm:text-base text-stone-900 leading-relaxed font-medium">
                  {activeOrgan.modernAiParallel}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
