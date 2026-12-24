import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OptimizedPicture } from './OptimizedPicture';
import { ABOUT_LATERAL_CRANIUM } from '../data/optimizedImages';

interface CuratedOrganNode {
  id: string;
  numeral: string;
  name: string;
  xPct: number;
  yPct: number;
  historicalSource: string;
  historicalClaim: string;
  modernSystemType: string;
  modernAiParallel: string;
}

const CURATED_ATLAS_ORGANS: CuratedOrganNode[] = [
  {
    id: 'causality',
    numeral: 'XXXV',
    name: 'Causality',
    xPct: 38,
    yPct: 29,
    historicalSource: 'Combe (1824), Organ XXXV',
    historicalClaim:
      'Upper forehead prominence reveals abstract causal reasoning and innate fitness to command.',
    modernSystemType: 'Hiring Video AI',
    modernAiParallel:
      'Automated interview screeners score “executive presence” and leadership from brow geometry and gaze.',
  },
  {
    id: 'individuality',
    numeral: 'XXII',
    name: 'Individuality',
    xPct: 33,
    yPct: 44,
    historicalSource: 'Combe (1824), Organ XXII',
    historicalClaim:
      'Fullness directly above the nasal root marks perceptual vigilance and early scholastic aptitude.',
    modernSystemType: 'Classroom Cameras',
    modernAiParallel:
      'Ed-tech vision systems grade six-year-olds on “attentiveness” from brow-to-eyelid pixel ratios.',
  },
  {
    id: 'ideality',
    numeral: 'XIX',
    name: 'Ideality',
    xPct: 49,
    yPct: 42,
    historicalSource: 'Fowler (1842), Organ XIX',
    historicalClaim:
      'Breadth across the temporal vault signals aesthetic refinement, temperament, and romantic harmony.',
    modernSystemType: 'Biometric Matchmaking',
    modernAiParallel:
      'Dating platforms claim to predict long-term compatibility directly from facial bone proportions.',
  },
  {
    id: 'benevolence',
    numeral: 'XIII',
    name: 'Benevolence',
    xPct: 51,
    yPct: 21,
    historicalSource: 'Gall (1810), Organ XIII',
    historicalClaim:
      'An elevated anterior crown denotes innate moral warmth, compliance, and civic docility.',
    modernSystemType: 'Culture-Fit Scoring',
    modernAiParallel:
      'Service-sector hiring models rank applicants on “empathy percentile” and attrition risk from selfies.',
  },
  {
    id: 'firmness',
    numeral: 'XV',
    name: 'Firmness',
    xPct: 65,
    yPct: 26,
    historicalSource: 'Spurzheim (1825), p. 184',
    historicalClaim:
      'Height at the posterior crown indicates unyielding perseverance, discipline, and commercial reliability.',
    modernSystemType: 'Selfie Credit Scoring',
    modernAiParallel:
      'Alternative lending apps adjust loan interest rates using front-camera facial geometry as a proxy for grit.',
  },
  {
    id: 'combativeness',
    numeral: 'V',
    name: 'Combativeness',
    xPct: 67,
    yPct: 55,
    historicalSource: 'Spurzheim (1825), p. 139',
    historicalClaim:
      'Breadth behind the ear betrays defiance, aggression, and latent criminal predisposition.',
    modernSystemType: 'Predictive Policing AI',
    modernAiParallel:
      'Discredited neural classifiers claim 80%+ criminality prediction from static portrait contours.',
  },
];

export function InteractiveSkullMap() {
  const [selectedId, setSelectedId] = useState<string>(CURATED_ATLAS_ORGANS[0].id);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  const activeOrgan =
    CURATED_ATLAS_ORGANS.find((organ) => organ.id === selectedId) ?? CURATED_ATLAS_ORGANS[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Quiet Lateral Matte-Obsidian & Translucent Cranium with 6 Precision Nodes */}
        <div className="md:col-span-6 relative aspect-4/3 w-full rounded-xl overflow-hidden bg-black">
          {!imageFailed ? (
            <OptimizedPicture
              jpgSrc={ABOUT_LATERAL_CRANIUM.jpg}
              webpSrc={ABOUT_LATERAL_CRANIUM.webp}
              webpSrcSet={ABOUT_LATERAL_CRANIUM.webpSrcSet}
              sizes="(max-width: 767px) 100vw, 50vw"
              alt="Lateral profile of a matte-obsidian and translucent quartz human cranium with interactive phrenological coordinates"
              width={ABOUT_LATERAL_CRANIUM.width}
              height={ABOUT_LATERAL_CRANIUM.height}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-full h-full"
              imgClassName="w-full h-full object-cover object-center select-none grayscale contrast-110"
            />
          ) : (
            <div className="w-full h-full border border-white/12 rounded-xl flex items-center justify-center text-xs font-mono-tabular text-neutral-400">
              Lateral Cranial Atlas · 1824 / 2026
            </div>
          )}

          {/* Seamless Black Edge Feathering */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black to-transparent pointer-events-none"
          />

          {/* Interactive Monochrome Coordinate Pins */}
          {CURATED_ATLAS_ORGANS.map((organ) => {
            const isSelected = organ.id === activeOrgan.id;
            return (
              <button
                key={organ.id}
                type="button"
                onClick={() => setSelectedId(organ.id)}
                aria-pressed={isSelected}
                aria-label={`Inspect Organ ${organ.numeral}: ${organ.name}`}
                style={{ left: `${organ.xPct}%`, top: `${organ.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center font-mono-tabular text-[10px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected
                    ? 'bg-white text-black font-bold shadow-sm'
                    : 'bg-black/85 text-neutral-200 border border-white/35 hover:border-white hover:text-white'
                }`}
              >
                {organ.numeral}
              </button>
            );
          })}
        </div>

        {/* Right: Unboxed Word-First Comparison */}
        <div className="md:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeOrgan.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="space-y-5"
            >
              <div className="pb-3 border-b border-white/10 flex items-baseline justify-between gap-3">
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-white">
                  <span className="font-mono-tabular text-xs text-neutral-300 mr-2.5 align-middle">
                    {activeOrgan.numeral}
                  </span>
                  {activeOrgan.name}
                </h3>
                <span className="text-xs font-mono-tabular text-neutral-400">
                  {activeOrgan.modernSystemType}
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-neutral-400">
                    1824 Treatise · {activeOrgan.historicalSource}
                  </div>
                  <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                    {activeOrgan.historicalClaim}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.08] space-y-1">
                  <div className="text-xs font-mono-tabular text-white">
                    Modern AI Equivalent
                  </div>
                  <p className="text-sm sm:text-[15px] text-neutral-100 leading-relaxed">
                    {activeOrgan.modernAiParallel}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Simple Inline Text Selector */}
      <div
        role="group"
        aria-label="Select cranial organ comparison"
        className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.08]"
      >
        {CURATED_ATLAS_ORGANS.map((organ) => {
          const isSelected = organ.id === activeOrgan.id;
          return (
            <button
              key={organ.id}
              type="button"
              onClick={() => setSelectedId(organ.id)}
              aria-pressed={isSelected}
              className={`py-1 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b ${
                isSelected
                  ? 'border-white text-white font-semibold'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <span className="font-mono-tabular text-[11px] opacity-70 mr-1.5">
                {organ.numeral}
              </span>
              <span>{organ.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
