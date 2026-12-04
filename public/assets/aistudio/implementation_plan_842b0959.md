# phrenology.app — Self-Contained Design Fiction & On-Device Craniometric Platform

**phrenology.app** is a self-contained, 100% static web application built as an interactive design fiction artifact. It poses deadpan as an ambitious Silicon Valley startup claiming to eliminate information asymmetry in hiring, romance, and parenting through neural cranial scanning—powered by real in-browser computer vision—before revealing phrenology as a classic example of pseudoscience repeatedly rebuilt on top of powerful new technological waves, alongside global AI regulations (EU AI Act, US, China, UNESCO) and philosophical questions about technology.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> This blueprint consolidates all confirmed product, functional, computer-vision, and deployment decisions for **phrenology.app** into one self-contained specification, while leaving detailed visual design execution intentionally open.

- **Brand & Domain**: **phrenology.app** throughout.
- **Three-Page Low-Verbosity Structure**: Organized into three distinct hash-routed pages (`#/`, `#/scan`, `#/about`) with crisp, scannable copy and generous breathing room.
- **100% Deadpan Startup Home Page (`#/`)**: Written in confident Silicon Valley English pitching HR hiring, romantic partner matching, and predicting children's futures by removing "information asymmetry"—with zero disclaimers or winks on Page 1.
- **Minimalist On-Device CV App (`#/scan`)**: Real-time **MediaPipe 468-point 3D Face Landmarker** running locally in WebAssembly across live webcam, uploaded photos, and 3 curated historical portraits, outputting concise **HR, Romance, and Future Potential scores**, **top 3 Gall/Combe cranial organs**, and an interactive **tilt-sensitivity proof**.
- **Design Fiction, History & Global Law (`#/about`)**: Clean editorial unveiling exposing phrenology as textbook pseudoscience endlessly repackaged onto newer, more powerful technologies—paired with a clickable historical-to-AI skull map, the **Global AI Regulations Atlas** (EU AI Act, US, China, UNESCO, Global) with an interactive legality check, and philosophical questions about technology.
- **100% Static GitHub Pages Architecture**: Zero backend server, zero API keys, zero image uploads (`0 bytes` leave the browser), hash-based routing (`#/`), and relative asset bundling (`base: './'`) so the production build deploys directly to any GitHub Pages repository URL or custom domain.

---

## 1. Overview & Core Concept

### What It Does
**phrenology.app** lets visitors experience firsthand how easily sleek product framing, real-time computer vision, and authoritative numbers can resurrect debunked 19th-century pseudoscience on top of a modern technological wave.

1. **Page 1 — Home (`#/`)** hooks visitors with a straight-faced Silicon Valley pitch claiming neural craniometry eliminates information asymmetry across **Human Resources**, **Finding Loving Partners**, and **Checking Your Kids' Future**.
2. **Page 2 — Scanner (`#/scan`)** delivers a minimalist capture flow where real browser-side computer vision locks 468 3D landmarks onto a webcam frame, uploaded photo, or historical portrait—generating punchy HR/Romance/Potential verdicts and top cranial organs, while letting users tilt their head (or trigger a 10° tilt simulation) to watch those "permanent" character scores immediately flip.
3. **Page 3 — About (`#/about`)** drops the mask completely: declaring `phrenology.app` a **design fiction artifact**, illustrating how pseudoscientific nonsense repeatedly gets rebuilt atop each era's most powerful technologies, mapping how the **EU AI Act, US, China, and UNESCO** regulate biometric inference, and closing with four philosophical questions about technology.

### Target Audience & Key Value
Built for general audiences, educators, designers, technologists, and policy discussions. By keeping copy tight and letting visitors *experience* the seduction of automated character scoring before exposing its mathematical fragility and legal limits, the site sparks sharper critical thinking than a lecture ever could.

---

## 2. Three-Page Experience & High-Level Creative Direction

### Navigation
- Single compact header with the **phrenology.app** wordmark, three links (`Product`, `Scanner`, `About`), and one primary CTA (`Try Scanner`). Naming the third page `About` keeps the homepage 100% deadpan while offering a natural path to the reveal.

### Page 1 — Home (`#/`) · *100% Deadpan Silicon Valley Pitch*
- **Hero**: Short, bold headline (*"End information asymmetry."*), a single-sentence subheading (*"Sub-millimeter cranial AI decodes talent, romantic compatibility, and childhood potential from a single photograph."*), one primary CTA (`Launch Scanner`), and a focal visual uniting a 19th-century phrenology engraving with modern landmark geometry.
- **Three Verticals (Ultra-Concise, 2 Short Lines Each)**:
  1. **Human Resources** — *Hire in 40 milliseconds.* Screen applicants for grit, compliance, and executive causality without resumes or interviews.
  2. **Finding Loving Partners** — *Eliminate romantic mismatch.* Cross-reference cranial harmony indices to verify lifelong devotion before a first coffee.
  3. **Your Kids' Future** — *Optimize destiny early.* Measure parietal aptitude by age six to lock in ideal academic tracks and career ceilings.
- **The Technology Pitch**: Tight, grandiose Silicon Valley section pitching "craniometric foundation models" (**468 3D landmarks · 37 canonical organs · zero human bias**) as the solution to information asymmetry across labor, love, and education.
- **Closing CTA**: *"Stop guessing. Start measuring."* → `Open Scanner`.

### Page 2 — The App (`#/scan`) · *Minimalist Computer Vision Flow*
- **Step 1 — Capture or Upload**: Distraction-free capture viewport offering **Use Camera** (live 30fps MediaPipe 468-landmark overlay) or **Upload Photo**, plus a quiet row of 3 curated 19th-century archival portraits underneath (*Prof. Alexander Forbes 1875*, *Clara Albright 1890*, *Elijah Mercer 1885*) for instant zero-camera testing.
- **Step 2 — On-Device Processing**: MediaPipe Face Landmarker extracts **468 3D facial landmarks**, **52 expression blendshapes**, and a **4×4 head-pose matrix** (`Yaw`, `Pitch`, `Roll`) locally in WebAssembly, rendering toggleable landmark mesh and anatomical caliper vectors anchored to real detected temples, eyes, brow, and chin.
- **Step 3 — Minimalist Subject Readout**:
  - Captured portrait with toggleable mesh/calipers and a compact raw geometry line (`Width · Symmetry · Head Yaw · 0 bytes uploaded`).
  - **Three Concise Domain Verdicts**: **HR Readiness**, **Romantic Match**, and **Future Potential** — each shown as a bold percentage plus a crisp 1-line deadpan verdict.
  - **Top 3 Cranial Organs**: Compact bars naming 3 authentic faculties from Gall (1810), Spurzheim (1825), Combe (1824), or Fowler (1842) with one witty modern diagnosis sentence and historical citation each.
  - **Interactive Tilt-Sensitivity Proof**: Live head-angle tracking on webcam (and a single compact `Simulate 10° Head Tilt` toggle on static photos) that visibly perturbs the geometry and flips the HR, Romance, and Potential verdicts—exposing the brittleness of facial physiognomy without walls of text.
  - **Bottom Strip**: `Scan Another` alongside a quiet editorial link: **`Wait—is this real? Read about this artifact →`** leading directly to `#/about`.

### Page 3 — About (`#/about`) · *Design Fiction, Pseudoscience & Regulation*
- **Editorial Opening**: *"phrenology.app is a design fiction artifact."* A concise framing explaining why phrenology is the archetype of pseudoscientific nonsense that keeps getting rebuilt on top of powerful technological shifts—moving from 19th-century brass calipers and studio photography to 21st-century neural networks and webcam computer vision.
- **Chapter 01 — Old Pseudoscience, New Technology**:
  - Interactive **Clickable Anatomical Skull Map**: Compact SVG phrenology head diagram where selecting any numbered organ (*Causality, Comparison, Benevolence, Veneration, Firmness, Cautiousness, Ideality, Secretiveness, Acquisitiveness, Combativeness, Individuality, Approbativeness*) compares the 1824 treatise claim directly against its modern AI equivalent (automated hiring video analyzers, classroom emotion scanners, predictive policing, credit face scoring) in 2 crisp lines.
  - Brief 3-quote primary-source strip citing **Franz Joseph Gall (1810)**, **Johann Gaspar Spurzheim (1825)**, and **George Combe (1824)**.
- **Chapter 02 — Why Global AI Regulation Matters**:
  - Concise regional switcher (**European Union**, **United States**, **China**, **UNESCO**, **Global Overview**):
    - *EU AI Act (Regulation (EU) 2024/1689)*: Article 5(1)(f) workplace/school emotion recognition ban & Article 5(1)(g) sensitive-trait biometric categorization ban (applicable Feb 2, 2025; fines up to €35M or 7% global turnover), Article 50(3) transparency disclosure (Aug 2, 2026), Annex III High-Risk regime (Dec 2027).
    - *United States*: Illinois BIPA informed written consent & private right of action, NIST AI RMF 1.0, state profiling laws, and FTC deception enforcement.
    - *China*: CAC Facial Recognition Security Measures (strict necessity principle & mandatory non-biometric alternatives), PIPL separate consent, and algorithm registry.
    - *UNESCO & Global*: 193-state Recommendation on the Ethics of AI, OECD AI Principles, and the Council of Europe Framework Convention on AI and Human Rights.
  - **Compact "Is This Legal Here?" Comparator**: Four real-world biometric scenarios (*Video-Interview Cranial Scoring*, *Classroom Emotion Tracking*, *Sensitive-Trait Face Inference*, *Untargeted Facial Scraping*) showing clear cross-jurisdiction verdicts and statute citations.
- **Chapter 03 — Philosophical Questions About Technology**:
  - Four concise, spaciously typeset closing questions:
    1. *Is eliminating "information asymmetry" between humans liberation—or the end of trust and mystery?*
    2. *When a powerful new technology dresses old pseudoscience in decimal precision, why do we question the person before the instrument?*
    3. *If a ten-degree tilt of the chin changes an algorithm's verdict on your future, what makes a measurement "objective"?*
    4. *Who benefits when social inequality is reframed as biological geometry?*

### High-Level Look & Feel Guidance *(Intentionally Open)*
- **Tone Contrast**: Slick, confident, low-verbosity Silicon Valley startup polish on Pages 1–2, giving way to calm, museum-grade editorial restraint on Page 3.
- **Visual Direction**: Left deliberately flexible for high-craft design execution—prioritizing generous whitespace, sharp typographic hierarchy, high contrast, minimal UI clutter, and zero verbose text blocks.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Three Distinct Hash-Routed Pages**
  - *Chosen Approach*: Split into `Home (#/)`, `Scanner (#/scan)`, and `About (#/about)` via hash routing.
  - *Why*: Eliminates scrolling verbosity, keeps the homepage 100% deadpan until the user chooses to inspect the artifact, and avoids 404 refresh errors on GitHub Pages static hosting.

- **Decision 2: 100% On-Device MediaPipe Computer Vision + Deterministic Treatise Engine**
  - *Chosen Approach*: Run MediaPipe Face Landmarker (`@mediapipe/tasks-vision`) locally in WebAssembly (`GPU` WebGL with automatic `CPU` and geometric fallbacks) paired with a deterministic historical treatise & vertical-scoring engine.
  - *Why*: Delivers real 468-point facial landmark geometry and head-pose detection with **zero backend servers, zero API keys, and zero portrait uploads**—ideal for GitHub Pages and aligned with the app's privacy message.

- **Decision 3: Relative Asset Bundling (`base: './'`)**
  - *Chosen Approach*: Bundle archival engravings and sample portraits via ES module imports with Vite configured to `base: './'`.
  - *Why*: Ensures the compiled `dist/` folder works unchanged on any GitHub Pages repository subpath or custom domain (`phrenology.app`).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System & Component Diagram

```
┌────────────────────────────────────────────────────────────────────────────┐
│            phrenology.app — Self-Contained Static SPA (Vite)               │
│          Hash Router (#/ · #/scan · #/about) · GitHub Pages Ready          │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  Top Bar (phrenology.app · Product / Scanner / About · Try Scanner)  │  │
│  └──────────────┬─────────────────────────┬─────────────────────────┬───┘  │
│                 ▼                         ▼                         ▼      │
│  ┌──────────────────────────┐ ┌─────────────────────────┐ ┌──────────────┐ │
│  │ Page 1: Home (#/)        │ │ Page 2: Scanner (#/scan)│ │ Page 3: About│ │
│  │ • Deadpan SV Hero        │ │ • Minimal 3-Step Flow   │ │   (#/about)  │ │
│  │ • HR / Romance / Kids    │ │   Camera / Upload /     │ │ • Design     │ │
│  │ • Info Asymmetry Pitch   │ │   3 Archival Samples    │ │   Fiction    │ │
│  │ • Zero Disclaimers       │ │ • Live 468-pt Canvas    │ │ • Skull-to-AI│ │
│  └──────────────────────────┘ │ • HR / Romance / Future │ │   Map        │ │
│                               │   + Top 3 Skull Organs  │ │ • Global AI  │ │
│                               │ • 10° Tilt Proof Toggle │ │   Law Atlas  │ │
│                               └────────────┬────────────┘ │ • 4 Tech     │ │
│                                            │              │   Questions  │ │
│                                            ▼              └──────────────┘ │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │  On-Device CV & Treatise Core (100% Browser-Local · 0 Bytes Sent)    │  │
│  │  • MediaPipe FaceLandmarker (WASM GPU/CPU + geometric fallback)      │  │
│  │  • Extracts 468 landmarks, zygomatic/symmetry ratios, Yaw/Pitch/Roll │  │
│  │  • Deterministic Treatise Engine -> HR/Romance/Future + Combe Organs │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **Router State**: Lightweight hash-route hook (`home` | `scan` | `about`) synced with `window.location.hash` and `hashchange` for native browser Back/Forward support and scroll-to-top restoration.
- **Vision Telemetry (`CranialMeasurements`)**: Stores `detected`, `landmarkCount` (`468`), `engineMode` (`mediapipe-gpu` | `mediapipe-cpu` | `geometric-fallback`), `cephalicWidthRatio`, `interPupillaryRatio`, `browElevationRatio`, `facialSymmetryIndex`, `headPose` (`yawDeg`, `pitchDeg`, `rollDeg`), and `expressionCues` (`browDown`, `browInnerUp`, `eyeSquint`, `mouthSmile`).
- **Minimalist Readout (`ScanReadout`)**: Deterministically computed from `CranialMeasurements`:
  - `verticals`: `{ hr: { score, label, verdict }, romance: { score, label, verdict }, potential: { score, label, verdict } }`
  - `topOrgans`: Top 3 scored faculties from Gall/Spurzheim/Combe/Fowler (organ number, name, sigma reading, intensity %, 1-sentence satirical diagnosis, historical citation).
  - `tiltComparison`: Live or simulated 10° head-tilt perturbation showing instant score drift on the exact same subject.
- **Curated Static Datasets**: Bundled datasets for the 3 historical sample portraits, 12 clickable phrenological faculties with modern AI parallels, Gall/Spurzheim/Combe primary quotes, 5 global regulatory dossiers, 4 biometric legality scenarios, and 4 philosophical closing questions.

### Interactive Lifecycle & Privacy Safeguards
- **Camera Cleanup**: Navigating away from `#/scan`, switching input modes, or freezing a frame cleanly stops all `MediaStream` tracks and cancels animation loops immediately.
- **Zero-Upload Privacy**: Webcam frames and uploaded portraits stay strictly in local browser memory; uploaded files are validated for allowed image MIME types (`image/jpeg`, `image/png`, `image/webp`) and file size before rendering to a local canvas, and all text renders through safe React bindings.
- **Resilient Fallbacks**: Automatic WebGL GPU → WASM CPU → geometric fallback ensures the scanner remains interactive across all browsers and offline conditions.
