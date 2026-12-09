import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { InteractiveSkullMap } from '../components/InteractiveSkullMap';
import {
  PHILOSOPHICAL_QUESTIONS,
  PRIMARY_SOURCE_QUOTES,
  REGULATION_REGIONS,
} from '../data/aboutData';
import type { AppRoute } from '../types/phrenology';

interface AboutPageProps {
  onNavigate: (next: AppRoute) => void;
}

const CURATED_REGIONS = REGULATION_REGIONS.filter((r) =>
  ['eu', 'us', 'china', 'unesco'].includes(r.id)
);

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eu');

  const activeRegion =
    CURATED_REGIONS.find((r) => r.id === selectedRegionId) ?? CURATED_REGIONS[0];

  return (
    <div className="bg-black text-neutral-100">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 lg:py-20 space-y-16 lg:space-y-20">
        {/* Opening Manifesto — Pure Typography */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6 pb-14 border-b border-white/[0.08]"
        >
          <div className="text-xs font-mono-tabular text-neutral-400 tracking-wide">
            Design Fiction Artifact · 0 Bytes Collected
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-tight leading-[1.06] text-white balance-text">
            phrenology.app is a design fiction artifact.
          </h1>

          <div className="space-y-4 text-base sm:text-[17px] text-neutral-300 leading-[1.72]">
            <p>
              Nothing on this site measures executive talent, romantic devotion, or criminal propensity. Phrenology is the recurring blueprint of pseudoscience rebuilt on every new wave of technology—from 1824 brass calipers and Lombroso’s criminal skulls to “privacy-first, state-of-the-art” webcam AI.
            </p>
            <p>
              Every verdict in the scanner is computed locally in your browser from 468 real three-dimensional facial landmarks mapped directly onto nineteenth-century treatises by Franz Joseph Gall, Johann Spurzheim, and George Combe. Tilt your chin ten degrees and perspective foreshortening rewrites your supposed biological destiny.
            </p>
          </div>
        </motion.section>

        {/* 01 — Old Pseudoscience, New Technology */}
        <section className="space-y-10 pb-14 border-b border-white/[0.08]">
          <div className="space-y-2">
            <div className="text-xs font-mono-tabular text-neutral-400">01 · Continuity</div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
              Old Pseudoscience, New Technology
            </h2>
            <p className="text-sm sm:text-[15px] text-neutral-400 leading-relaxed">
              The vocabulary shifts from cranial bumps to neural embeddings, while the underlying promise—eliminating human uncertainty by measuring bone and skin—remains intact.
            </p>
          </div>

          <InteractiveSkullMap />

          {/* Quiet 3-Quote Historical Strip */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-white/[0.08]">
            {PRIMARY_SOURCE_QUOTES.map((item) => (
              <blockquote key={item.author} className="space-y-2">
                <p className="font-editorial italic text-lg text-neutral-200 leading-snug">
                  “{item.quote}”
                </p>
                <footer className="text-xs text-neutral-400">
                  <span className="text-white font-medium">{item.author}</span> · {item.year}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* 02 — Global AI Law (Single Streamlined Text Dossier) */}
        <section className="space-y-8 pb-14 border-b border-white/[0.08]">
          <div className="space-y-2">
            <div className="text-xs font-mono-tabular text-neutral-400">02 · Red Lines</div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
              Where the Law Draws the Line
            </h2>
            <p className="text-sm sm:text-[15px] text-neutral-400 leading-relaxed">
              Modern AI law increasingly distinguishes legitimate biometric authentication from automated physiognomy and character inference.
            </p>
          </div>

          {/* Clean Underlined Text Tabs */}
          <div
            role="tablist"
            aria-label="Global AI Regulation Jurisdictions"
            className="flex flex-wrap items-center gap-6 border-b border-white/[0.08]"
          >
            {CURATED_REGIONS.map((region) => {
              const active = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`pb-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-white text-white'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {region.label === 'EU' ? 'European Union' : region.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRegion.id}
              role="tabpanel"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base sm:text-lg font-semibold text-white">
                  {activeRegion.frameworkTitle}
                </h3>
                <span className="text-xs font-mono-tabular text-neutral-300">
                  {activeRegion.citation} · {activeRegion.statusTag}
                </span>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {activeRegion.provisions.map((prov) => (
                  <div
                    key={prov.article}
                    className="py-3.5 first:pt-1 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-5 items-baseline"
                  >
                    <div className="sm:col-span-5">
                      <div className="text-sm font-medium text-white">{prov.article}</div>
                      <div className="text-[11px] font-mono-tabular text-neutral-500 mt-0.5">
                        {prov.dateOrScope}
                      </div>
                    </div>
                    <p className="sm:col-span-7 text-sm text-neutral-300 leading-relaxed">
                      {prov.detail}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 03 — Four Questions (Single Quiet Reading Column) */}
        <section className="space-y-8">
          <div className="space-y-1">
            <div className="text-xs font-mono-tabular text-neutral-400">03 · Inquiry</div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white">
              Four Questions
            </h2>
          </div>

          <div className="divide-y divide-white/[0.08]">
            {PHILOSOPHICAL_QUESTIONS.map((item) => (
              <div
                key={item.index}
                className="py-5 first:pt-2 flex items-baseline gap-5"
              >
                <span className="font-mono-tabular text-xs text-neutral-400 shrink-0">
                  {item.index}
                </span>
                <p className="font-editorial text-2xl sm:text-[1.65rem] text-neutral-100 leading-snug balance-text">
                  {item.question}
                </p>
              </div>
            ))}
          </div>

          {/* Quiet Colophon & Actions */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-neutral-400">
              100% static client-side artifact · Zero biometrics leave your browser
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-5 shrink-0">
              <a
                href="./phrenology-app-source.zip"
                download="phrenology-app-source.zip"
                className="text-xs font-semibold text-white hover:text-neutral-300 underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Download Source (.zip)
              </a>
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('home');
                }}
                className="text-xs font-medium text-neutral-300 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Revisit Pitch
              </a>
              <a
                href="#/scan"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('scan');
                }}
                className="px-4 py-2 text-xs font-semibold text-black bg-white rounded-lg hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
              >
                Try Tilt Proof
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
