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

  return (
    <div className="min-h-screen flex flex-col bg-black text-neutral-100">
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

      <footer className="border-t bg-black border-white/[0.08] text-neutral-400 text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-white">phrenology.app</span>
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
              className="hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Product
            </a>
            <a
              href="#/scan"
              onClick={(e) => {
                e.preventDefault();
                navigate('scan');
              }}
              className="hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Scanner
            </a>
            <a
              href="#/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('about');
              }}
              className="hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              About
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
