/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { useHashRoute } from './hooks/useHashRoute';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { ScannerPage } from './pages/ScannerPage';

export default function App() {
  const { route, navigate } = useHashRoute();
  const isAbout = route === 'about';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isAbout ? 'bg-[#F7F5F0] text-stone-900' : 'bg-[#060911] text-slate-100'
      }`}
    >
      <Navbar route={route} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            {route === 'home' && <HomePage onNavigate={navigate} />}
            {route === 'scan' && <ScannerPage onNavigate={navigate} />}
            {route === 'about' && <AboutPage onNavigate={navigate} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer
        className={`border-t text-xs transition-colors duration-300 ${
          isAbout
            ? 'bg-[#F7F5F0] border-stone-300/80 text-stone-500'
            : 'bg-[#060911] border-slate-800/80 text-slate-400'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={isAbout ? 'font-semibold text-stone-800' : 'font-semibold text-slate-100'}>
              phrenology.app
            </span>
            <span aria-hidden="true">·</span>
            <span>Privacy-First Spatial Biometrics</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">Zero-Knowledge Edge WASM · 0 bytes uploaded</span>
          </div>

          <div className="flex items-center gap-5">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                navigate('home');
              }}
              className={isAbout ? 'hover:text-stone-900 hover:underline underline-offset-4' : 'hover:text-white hover:underline underline-offset-4'}
            >
              Product
            </a>
            <a
              href="#/scan"
              onClick={(e) => {
                e.preventDefault();
                navigate('scan');
              }}
              className={isAbout ? 'hover:text-stone-900 hover:underline underline-offset-4' : 'hover:text-white hover:underline underline-offset-4'}
            >
              Scanner
            </a>
            <a
              href="#/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('about');
              }}
              className={isAbout ? 'hover:text-stone-900 hover:underline underline-offset-4' : 'hover:text-white hover:underline underline-offset-4'}
            >
              About
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
