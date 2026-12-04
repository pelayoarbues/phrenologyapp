# phrenology.app

**phrenology.app** is a self-contained, 100% static web application built as an interactive design fiction artifact. It poses deadpan as a Silicon Valley spatial-biometrics startup before unveiling how 19th-century pseudoscience is repeatedly rebuilt atop modern technological waves, alongside global AI regulations and philosophical questions.

## Project Structure

- `index.html` — Entry HTML & typography configuration
- `vite.config.ts` — Vite configuration (`base: './'` for relative static hosting + automatic MediaPipe WASM asset sync)
- `src/App.tsx` — Root shell & hash-based page transitions (`#/`, `#/scan`, `#/about`)
- `src/pages/` — `HomePage.tsx`, `ScannerPage.tsx`, and `AboutPage.tsx`
- `src/components/` — `Navbar.tsx`, `HeroEngravingGraphic.tsx`, `CraniometricCanvas.tsx`, and `InteractiveSkullMap.tsx`
- `src/engine/` — On-device MediaPipe 468-landmark WebAssembly service, deterministic Gall/Combe treatise engine, and unit tests
- `src/data/` — Archival studio portraits and historical/regulatory datasets

## Local Development

```bash
npm install
npm run dev
```

## Unit Tests

```bash
npx tsx --test src/engine/treatiseEngine.test.ts
```

## Deploying to GitHub Pages

1. Build the static bundle:
   ```bash
   npm run build
   ```
2. Publish the generated `dist/` folder to GitHub Pages (e.g., via GitHub Actions `actions/deploy-pages` or pushing `dist/` to `gh-pages`). Because Vite is configured with `base: './'` and hash routing (`#/`), it works out of the box on both `<username>.github.io/<repo>/` subpaths and custom domains.
