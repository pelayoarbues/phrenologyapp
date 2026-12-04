import { useState } from 'react';
import { motion } from 'motion/react';
import { InteractiveSkullMap } from '../components/InteractiveSkullMap';
import {
  LEGALITY_SCENARIOS,
  PHILOSOPHICAL_QUESTIONS,
  PRIMARY_SOURCE_QUOTES,
  REGULATION_REGIONS,
} from '../data/aboutData';
import type { AppRoute, LegalityVerdictCell } from '../types/phrenology';

interface AboutPageProps {
  onNavigate: (next: AppRoute) => void;
}

function formatVerdictBadge(cell: LegalityVerdictCell): {
  glyph: string;
  toneClass: string;
} {
  switch (cell.status) {
    case 'Prohibited':
      return { glyph: '✖', toneClass: 'text-rose-800' };
    case 'High-Risk / Restricted':
      return { glyph: '▲', toneClass: 'text-amber-900' };
    case 'Consent & Liability':
      return { glyph: '◆', toneClass: 'text-sky-900' };
    case 'Condemned / Non-Binding':
      return { glyph: '○', toneClass: 'text-stone-700' };
  }
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('eu');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(LEGALITY_SCENARIOS[0].id);

  const activeRegion =
    REGULATION_REGIONS.find((r) => r.id === selectedRegionId) ?? REGULATION_REGIONS[0];
  const activeScenario =
    LEGALITY_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? LEGALITY_SCENARIOS[0];

  return (
    <div className="bg-[#F7F5F0] text-stone-900">
      {/* Editorial Opening */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-24 border-b border-stone-300/80">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-6"
        >
          <div className="text-xs font-mono-tabular text-amber-900">
            Curatorial Statement · Critical Design Fiction · 0 Bytes Collected
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] text-stone-950 balance-text">
            phrenology.app is a design fiction artifact.
          </h1>

          <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl first-letter:font-editorial first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:text-stone-950">
            Nothing on this site diagnoses talent, love, or a child’s destiny. Phrenology—invented by Franz Joseph Gall in the 1790s and popularized across Europe and America in the 1820s—is the textbook example of pseudoscientific nonsense that keeps getting rebuilt on top of every powerful new technological wave.
          </p>

          <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl">
            In the 19th century, phrenologists wrapped social prejudice in the prestige of brass calipers, plaster casts, and albumen studio photography. In the 21st century, commercial startups wrap the exact same claim in “state-of-the-art spatial AI,” “privacy-first zero-knowledge WebAssembly,” and the promise of ending “information asymmetry”—proving that running an unscientific measurement locally on your device does not make its verdict true.
          </p>
        </motion.div>
      </section>

      {/* Chapter 01 — Old Pseudoscience, New Technology */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-b border-stone-300/80 space-y-12">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono-tabular text-stone-500">Chapter 01</div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 balance-text">
            Old Pseudoscience, New Technology
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Every cranial organ invented by Gall, Spurzheim, and Combe has reappeared inside modern computer-vision products sold for hiring, classrooms, border control, and credit scoring.
          </p>
        </div>

        <InteractiveSkullMap />

        {/* 3-Quote Primary Source Strip */}
        <div className="pt-6">
          <div className="text-xs font-mono-tabular text-stone-500 mb-4">
            Primary Historical Treatises (1810–1825)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRIMARY_SOURCE_QUOTES.map((item) => (
              <blockquote
                key={item.author}
                className="bg-[#FBF9F5] border border-stone-300/90 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <p className="font-editorial italic text-lg text-stone-800 leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="pt-3 border-t border-stone-200 text-xs text-stone-600">
                  <div className="font-semibold text-stone-900">
                    {item.author} ({item.year})
                  </div>
                  <div className="italic font-editorial text-stone-500 mt-0.5">{item.work}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 02 — Why Global AI Regulation Matters */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 border-b border-stone-300/80 space-y-14">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono-tabular text-stone-500">Chapter 02</div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 balance-text">
            Why Global AI Regulation Matters
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Modern AI law explicitly targets automated physiognomy—drawing hard legal boundaries between authenticating identity and claiming to read human character from a face.
          </p>
        </div>

        {/* Regional Switcher */}
        <div className="space-y-6">
          <div
            role="tablist"
            aria-label="Global AI Regulation Regions"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/75 rounded-xl w-fit"
          >
            {REGULATION_REGIONS.map((region) => {
              const active = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#FBF9F5] text-stone-950 shadow-xs'
                      : 'text-stone-600 hover:text-stone-950'
                  }`}
                >
                  {region.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="bg-[#FBF9F5] border border-stone-300/90 rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-stone-200">
              <div>
                <div className="text-xs font-mono-tabular text-amber-900">
                  {activeRegion.citation} · {activeRegion.statusTag}
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-950 mt-1">
                  {activeRegion.frameworkTitle}
                </h3>
              </div>
            </div>

            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              {activeRegion.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              {activeRegion.provisions.map((prov) => (
                <div
                  key={prov.article}
                  className="pt-4 border-t border-stone-200 space-y-1.5"
                >
                  <div className="text-sm font-semibold text-stone-950">{prov.article}</div>
                  <div className="text-xs font-mono-tabular text-stone-500">
                    {prov.dateOrScope}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed pt-1">
                    {prov.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compact "Is This Legal Here?" Comparator */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-950">
                Is This Legal Here?
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                Select a commercial biometric scenario to compare statutory treatment across jurisdictions.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Biometric legality scenarios"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
          >
            {LEGALITY_SCENARIOS.map((scenario) => {
              const active = scenario.id === activeScenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedScenarioId(scenario.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-stone-900 text-stone-50 border-stone-900'
                      : 'bg-[#FBF9F5] text-stone-800 border-stone-300/90 hover:border-stone-500'
                  }`}
                >
                  <div className="text-xs font-semibold">{scenario.title}</div>
                  <div
                    className={`text-xs mt-1 leading-snug ${
                      active ? 'text-stone-300' : 'text-stone-500'
                    }`}
                  >
                    {scenario.prompt}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FBF9F5] border border-stone-300/90 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { key: 'eu', label: 'European Union', cell: activeScenario.verdicts.eu },
                { key: 'us', label: 'United States', cell: activeScenario.verdicts.us },
                { key: 'china', label: 'China', cell: activeScenario.verdicts.china },
                { key: 'unesco', label: 'UNESCO & CoE', cell: activeScenario.verdicts.unesco },
              ] as const
            ).map((col) => {
              const badge = formatVerdictBadge(col.cell);
              return (
                <div key={col.key} className="p-5 space-y-2">
                  <div className="text-xs text-stone-500 font-medium">{col.label}</div>
                  <div className={`text-sm font-bold ${badge.toneClass}`}>
                    <span aria-hidden="true" className="mr-1.5">
                      {badge.glyph}
                    </span>
                    {col.cell.status}
                  </div>
                  <div className="text-xs font-mono-tabular text-stone-700">{col.cell.statute}</div>
                  <p className="text-xs text-stone-600 leading-relaxed pt-1">{col.cell.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chapter 03 — Philosophical Questions About Technology */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 space-y-12">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono-tabular text-stone-500">Chapter 03</div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-950 balance-text">
            Four Questions Before Measure Becomes Fate
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {PHILOSOPHICAL_QUESTIONS.map((item) => (
            <div
              key={item.index}
              className="pt-6 border-t border-stone-300 space-y-3"
            >
              <div className="text-xs font-mono-tabular text-amber-900">{item.index}</div>
              <h3 className="font-editorial text-2xl sm:text-[1.7rem] font-medium text-stone-950 leading-snug balance-text">
                {item.question}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">{item.context}</p>
            </div>
          ))}
        </div>

        {/* Quiet Return Actions */}
        <div className="pt-8 border-t border-stone-300/80 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="text-xs text-stone-500">
            Built as a 100% static client-side artifact. Zero portraits, telemetry, or analytics leave your device.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="./phrenology-app-source.zip"
              download="phrenology-app-source.zip"
              className="text-xs font-semibold text-amber-900 hover:text-stone-950 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Download Source (.zip)
            </a>
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="text-xs font-semibold text-stone-700 hover:text-stone-950 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Revisit Startup Pitch
            </a>
            <a
              href="#/scan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('scan');
              }}
              className="px-4 py-2 text-xs font-semibold bg-stone-900 text-stone-50 rounded-lg hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              Test Tilt Proof in Scanner
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
