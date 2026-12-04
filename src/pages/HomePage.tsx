import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HeroEngravingGraphic } from '../components/HeroEngravingGraphic';
import type { AppRoute } from '../types/phrenology';

interface HomePageProps {
  onNavigate: (next: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="bg-[#060911] text-slate-100">
      {/* Section 1: Futuristic Deadpan Silicon Valley Hero */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="text-xs font-mono-tabular text-cyan-300 tracking-wide">
                Privacy-First · State-of-the-Art Technology · Zero-Knowledge Edge AI
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight leading-[1.06] text-white balance-text">
                End information asymmetry.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl tracking-[0.005em]">
                Powered by state-of-the-art spatial computer vision and a privacy-first on-device architecture, sub-millimeter cranial AI decodes executive talent, romantic compatibility, and childhood potential from a single photograph.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <a
                  href="#/scan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('scan');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Launch Scanner</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <div className="text-xs text-slate-400 font-mono-tabular">
                  40 ms Edge WASM · Sovereign Local Compute · 0 bytes uploaded
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroEngravingGraphic />
            </motion.div>
          </div>

          {/* Full-width Deep-Tech Telemetry Strip below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12 mt-12 border-t border-slate-800/80">
            <div>
              <div className="text-xs font-mono-tabular text-slate-400">Privacy-First Compute</div>
              <div className="text-lg font-semibold text-white mt-1">Zero-Cloud Air-Gap</div>
              <div className="text-xs text-slate-400 mt-0.5">100% browser-resident biometrics</div>
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-slate-400">State-of-the-Art Mesh</div>
              <div className="text-lg font-semibold text-cyan-300 font-mono-tabular mt-1">
                468 3D Vectors
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Real-time WebAssembly topology</div>
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-slate-400">Predictive Ontology</div>
              <div className="text-lg font-semibold text-white font-mono-tabular mt-1">
                37 Cortical Organs
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Deterministic trait vectorization</div>
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-slate-400">Decision Velocity</div>
              <div className="text-lg font-semibold text-white font-mono-tabular mt-1">
                &lt; 40 ms Latency
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Hyper-scalable human-capital alpha</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Three Verticals (Asymmetric Bento Grid) */}
      <section className="bg-[#080C17] border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="max-w-2xl mb-12 space-y-2">
            <div className="text-xs font-mono-tabular text-cyan-300">
              Hyper-Personalized Predictive Intelligence
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white balance-text">
              One cranial topology. Three zero-trust decisions.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Vertical 1: Human Resources (Span 5) */}
            <div className="md:col-span-5 p-6 sm:p-8 bg-[#0C1220] border border-slate-800/90 rounded-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs font-mono-tabular text-cyan-300">
                  01 · Autonomous Talent Intelligence
                </div>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  Human Resources
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  <strong className="font-semibold text-white">Hire in 40 milliseconds.</strong>{' '}
                  Screen applicants for grit, compliance, and executive causality without resumes or subjective interviews.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono-tabular text-slate-400">
                <span>Frontal Organ XXXV</span>
                <span>Bias-Free L3–L8 Alpha</span>
              </div>
            </div>

            {/* Vertical 2: Finding Loving Partners (Span 4) */}
            <div className="md:col-span-4 p-6 sm:p-8 bg-[#0C1220] border border-slate-800/90 rounded-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs font-mono-tabular text-cyan-300">
                  02 · Algorithmic Pair-Bonding
                </div>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  Finding Loving Partners
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  <strong className="font-semibold text-white">Eliminate romantic mismatch.</strong>{' '}
                  Cross-reference cranial harmony indices to verify lifelong devotion before a first coffee.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono-tabular text-slate-400">
                <span>Coronal Organ XIII</span>
                <span>99.4% Retention Fit</span>
              </div>
            </div>

            {/* Vertical 3: Your Kids' Future (Span 3) */}
            <div className="md:col-span-3 p-6 sm:p-8 bg-[#0C1220] border border-slate-800/90 rounded-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="text-xs font-mono-tabular text-cyan-300">
                  03 · Predictive Pedagogy
                </div>
                <h3 className="text-xl font-bold tracking-tight text-white">
                  Your Kids’ Future
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  <strong className="font-semibold text-white">Optimize destiny early.</strong>{' '}
                  Measure parietal aptitude by age six to lock in ideal academic tracks and career ceilings.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono-tabular text-slate-400">
                <span>Supraorbital XXII</span>
                <span>Decile Routing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: State-of-the-Art & Privacy-First Architecture Pitch */}
      <section className="bg-[#060911] border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-mono-tabular text-cyan-300 font-medium">
                State-of-the-Art Craniometric Foundation Models
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white balance-text">
                People narrate. Bone structure testifies.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Resumes, first dates, and school report cards suffer from catastrophic signaling noise. Our privacy-first, edge-native neural architecture runs state-of-the-art 3D spatial compute directly inside WebAssembly—delivering enterprise-grade destiny analytics with zero cloud exposure.
              </p>
            </div>

            <div className="lg:col-span-7 bg-[#0C1220] border border-slate-800/90 rounded-xl divide-y divide-slate-800/80">
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">
                    State-of-the-Art 468-Node Spatial Vision
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400 mt-1">
                    Next-generation sub-millimeter facial-cranial tessellation locks bizygomatic, orbital, and coronal vectors in real time.
                  </div>
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-cyan-300 shrink-0">
                  0.04s / frame
                </div>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">
                    Privacy-First, Zero-Knowledge Biometrics
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400 mt-1">
                    100% sovereign client-side execution. Portraits never leave device RAM—zero cloud uploads, zero API telemetry, air-gap compliant.
                  </div>
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-cyan-300 shrink-0">
                  0 bytes sent
                </div>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">
                    Zero-Bias Deterministic Inference
                  </div>
                  <div className="text-xs sm:text-sm text-slate-400 mt-1">
                    Replaces recruiter intuition, romantic projection, and subjective grading with repeatable 37-organ craniometric math.
                  </div>
                </div>
                <div className="font-mono-tabular text-sm font-semibold text-cyan-300 shrink-0">
                  ±0.01σ precision
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Closing CTA */}
      <section className="bg-[#080C17]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white balance-text">
              Stop guessing. Start measuring.
            </h2>
            <p className="text-sm text-slate-400">
              Deploy state-of-the-art, privacy-first craniometric inference in your browser right now.
            </p>
          </div>

          <a
            href="#/scan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('scan');
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Scanner</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
