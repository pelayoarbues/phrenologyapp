import type { ArchivalSubject } from '../types/phrenology';

function encodeSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

/**
 * Generates museum-grade 19th-century albumen studio portraits aligned to canonical [0..1] craniometric coordinates:
 * Forehead y~0.24, Brows y~0.37, Eyes y~0.46, Nose tip y~0.56, Mouth y~0.65, Chin y~0.78, Temples x~0.30..0.70.
 */
const FORBES_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <radialGradient id="bg1" cx="50%" cy="46%" r="62%">
      <stop offset="0%" stop-color="#EAE3D5"/>
      <stop offset="68%" stop-color="#CFC4B0"/>
      <stop offset="100%" stop-color="#9E907A"/>
    </radialGradient>
    <linearGradient id="skin1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E6DCCB"/>
      <stop offset="60%" stop-color="#CEBFA8"/>
      <stop offset="100%" stop-color="#AE9D84"/>
    </linearGradient>
    <linearGradient id="coat1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2D2823"/>
      <stop offset="100%" stop-color="#191613"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg1)"/>
  <ellipse cx="300" cy="300" rx="268" ry="278" fill="none" stroke="#857762" stroke-width="1.5" opacity="0.55"/>
  <!-- Victorian frock coat & collar -->
  <path d="M110,600 C122,500 185,468 300,468 C415,468 478,500 490,600 Z" fill="url(#coat1)"/>
  <path d="M242,462 L300,536 L358,462 L338,442 L262,442 Z" fill="#EFE9DD"/>
  <path d="M282,494 L318,494 L309,545 L291,545 Z" fill="#3B332B"/>
  <!-- Neck -->
  <rect x="256" y="422" width="88" height="58" rx="22" fill="#BFAEB0" opacity="0.35"/>
  <rect x="258" y="420" width="84" height="54" rx="20" fill="#C4B49C"/>
  <!-- Side hair tufts (Professorial) -->
  <path d="M166,265 C150,220 172,155 212,140 C190,190 184,242 184,286 Z" fill="#5D5348"/>
  <path d="M434,265 C450,220 428,155 388,140 C410,190 416,242 416,286 Z" fill="#4E453B"/>
  <!-- Ears -->
  <ellipse cx="174" cy="296" rx="14" ry="28" fill="#BDAE96" stroke="#7A6C58" stroke-width="1.5"/>
  <ellipse cx="426" cy="296" rx="14" ry="28" fill="#B5A58D" stroke="#7A6C58" stroke-width="1.5"/>
  <!-- High dome cranium & face -->
  <path d="M180,268 C180,162 232,126 300,126 C368,126 420,162 420,268 C420,356 382,466 300,468 C218,466 180,356 180,268 Z" fill="url(#skin1)" stroke="#6E604E" stroke-width="1.8"/>
  <!-- Subtle engraving contour lines on forehead -->
  <path d="M226,184 Q300,174 374,184" fill="none" stroke="#8C7B65" stroke-width="1" opacity="0.45"/>
  <path d="M234,200 Q300,191 366,200" fill="none" stroke="#8C7B65" stroke-width="1" opacity="0.38"/>
  <!-- Superciliary Brow Arches -->
  <path d="M206,226 Q244,210 278,224" fill="none" stroke="#4A4035" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M322,224 Q356,210 394,226" fill="none" stroke="#4A4035" stroke-width="6.5" stroke-linecap="round"/>
  <!-- Eyes (y ~ 276 = 0.46) -->
  <g stroke="#3B3229" stroke-width="1.8">
    <path d="M216,276 Q246,260 274,276 Q246,289 216,276 Z" fill="#F4EFE6"/>
    <circle cx="246" cy="275" r="9.5" fill="#4A3F35"/>
    <circle cx="246" cy="275" r="4.2" fill="#1C1815"/>
    <circle cx="243" cy="272" r="1.8" fill="#FFFFFF"/>

    <path d="M326,276 Q354,260 384,276 Q354,289 326,276 Z" fill="#F4EFE6"/>
    <circle cx="354" cy="275" r="9.5" fill="#4A3F35"/>
    <circle cx="354" cy="275" r="4.2" fill="#1C1815"/>
    <circle cx="351" cy="272" r="1.8" fill="#FFFFFF"/>
  </g>
  <!-- Nasal bridge & tip (y ~ 334 = 0.556) -->
  <path d="M294,236 L286,330 Q300,344 314,330 L306,236" fill="none" stroke="#6E5F4D" stroke-width="2"/>
  <path d="M278,334 Q300,348 322,334" fill="none" stroke="#5A4D3F" stroke-width="2.2"/>
  <!-- Groomed 1875 Mustache & Beard -->
  <path d="M250,382 Q275,368 300,378 Q325,368 350,382 Q332,395 300,388 Q268,395 250,382 Z" fill="#574D42"/>
  <path d="M262,392 Q300,398 338,392" fill="none" stroke="#3D342B" stroke-width="2.4"/>
  <path d="M202,348 C212,424 252,472 300,474 C348,472 388,424 398,348 C382,402 350,438 300,440 C250,438 218,402 202,348 Z" fill="#5A5045" opacity="0.72"/>
</svg>
`;

const ALBRIGHT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <radialGradient id="bg2" cx="50%" cy="45%" r="62%">
      <stop offset="0%" stop-color="#EFEAE0"/>
      <stop offset="70%" stop-color="#D5CBB9"/>
      <stop offset="100%" stop-color="#A59883"/>
    </radialGradient>
    <linearGradient id="skin2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EFE6D8"/>
      <stop offset="65%" stop-color="#D8C9B4"/>
      <stop offset="100%" stop-color="#BAAB95"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg2)"/>
  <ellipse cx="300" cy="300" rx="268" ry="278" fill="none" stroke="#8B7E6A" stroke-width="1.5" opacity="0.5"/>
  <!-- 1890 High-collar silk bodice -->
  <path d="M126,600 C142,506 204,474 300,474 C396,474 458,506 474,600 Z" fill="#322C27"/>
  <rect x="262" y="438" width="76" height="44" rx="8" fill="#F2ECE1" stroke="#8C7E6B" stroke-width="1.2"/>
  <circle cx="300" cy="472" r="7" fill="#C7B9A3" stroke="#6E604E" stroke-width="1.5"/>
  <!-- Upswept Gibson-era hair -->
  <path d="M172,276 C154,194 206,108 300,108 C394,108 446,194 428,276 C414,198 366,150 300,150 C234,150 186,198 172,276 Z" fill="#332B24"/>
  <ellipse cx="300" cy="112" rx="54" ry="24" fill="#2B241E"/>
  <!-- Ears -->
  <ellipse cx="182" cy="298" rx="11" ry="24" fill="#C9BA9F" stroke="#7D6F5B" stroke-width="1.3"/>
  <ellipse cx="418" cy="298" rx="11" ry="24" fill="#C2B297" stroke="#7D6F5B" stroke-width="1.3"/>
  <!-- Symmetrical oval face -->
  <path d="M188,266 C188,172 238,142 300,142 C362,142 412,172 412,266 C412,354 368,462 300,466 C232,462 188,354 188,266 Z" fill="url(#skin2)" stroke="#756754" stroke-width="1.6"/>
  <!-- Center-parted hairline -->
  <path d="M188,242 Q242,174 300,192 Q358,174 412,242 C406,178 358,136 300,136 C242,136 194,178 188,242 Z" fill="#362D26"/>
  <!-- Arched Brows -->
  <path d="M214,224 Q246,208 278,222" fill="none" stroke="#3B3129" stroke-width="4.2" stroke-linecap="round"/>
  <path d="M322,222 Q354,208 386,224" fill="none" stroke="#3B3129" stroke-width="4.2" stroke-linecap="round"/>
  <!-- Eyes -->
  <g stroke="#332A22" stroke-width="1.7">
    <path d="M218,275 Q248,258 276,275 Q248,288 218,275 Z" fill="#F8F4EC"/>
    <circle cx="248" cy="274" r="9.8" fill="#52463B"/>
    <circle cx="248" cy="274" r="4.4" fill="#1A1613"/>
    <circle cx="245" cy="271" r="2" fill="#FFFFFF"/>

    <path d="M324,275 Q352,258 382,275 Q352,288 324,275 Z" fill="#F8F4EC"/>
    <circle cx="352" cy="274" r="9.8" fill="#52463B"/>
    <circle cx="352" cy="274" r="4.4" fill="#1A1613"/>
    <circle cx="349" cy="271" r="2" fill="#FFFFFF"/>
  </g>
  <!-- Nose -->
  <path d="M295,238 L289,330 Q300,341 311,330 L305,238" fill="none" stroke="#7A6B58" stroke-width="1.7"/>
  <path d="M283,335 Q300,345 317,335" fill="none" stroke="#635646" stroke-width="1.9"/>
  <!-- Composed slight smile (y ~ 390 = 0.65) -->
  <path d="M266,388 Q284,380 300,385 Q316,380 334,388 Q316,401 300,401 Q284,401 266,388 Z" fill="#A68B77" stroke="#5E4D40" stroke-width="1.4"/>
  <path d="M264,388 Q300,393 336,388" fill="none" stroke="#4D3E33" stroke-width="1.6"/>
</svg>
`;

const MERCER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <radialGradient id="bg3" cx="48%" cy="46%" r="64%">
      <stop offset="0%" stop-color="#E5DDD0"/>
      <stop offset="68%" stop-color="#C7B9A5"/>
      <stop offset="100%" stop-color="#8E7F6B"/>
    </radialGradient>
    <linearGradient id="skin3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DFD3C1"/>
      <stop offset="58%" stop-color="#C4B39B"/>
      <stop offset="100%" stop-color="#9E8D76"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg3)"/>
  <ellipse cx="300" cy="300" rx="268" ry="278" fill="none" stroke="#7D6F5C" stroke-width="1.5" opacity="0.55"/>
  <!-- Heavy wool waistcoat & jacket (slightly turned posture) -->
  <path d="M104,600 C122,498 190,466 304,466 C418,466 484,498 500,600 Z" fill="#231F1B"/>
  <path d="M250,458 L304,540 L356,458 Z" fill="#E9E1D3"/>
  <path d="M292,486 L316,486 L312,548 L296,548 Z" fill="#473E35"/>
  <rect x="256" y="420" width="92" height="54" rx="18" fill="#B8A68E"/>
  <!-- Broad temporal hair -->
  <path d="M164,274 C156,178 214,122 304,124 C394,126 446,182 438,276 C422,198 378,162 304,160 C230,158 182,198 164,274 Z" fill="#2A241E"/>
  <!-- Ears -->
  <ellipse cx="168" cy="300" rx="14" ry="27" fill="#B5A38B" stroke="#6E604D" stroke-width="1.5"/>
  <ellipse cx="436" cy="298" rx="12" ry="26" fill="#AC9A82" stroke="#6E604D" stroke-width="1.5"/>
  <!-- Broad square-jawed cranium with slight yaw/tilt -->
  <path d="M174,268 C174,170 228,138 304,138 C380,138 430,172 428,268 C426,364 392,462 304,468 C214,462 174,364 174,268 Z" fill="url(#skin3)" stroke="#695B49" stroke-width="1.8"/>
  <!-- Lower, furrowed superciliary ridge -->
  <path d="M204,242 Q244,234 282,246" fill="none" stroke="#2E2720" stroke-width="6.2" stroke-linecap="round"/>
  <path d="M322,244 Q360,232 398,240" fill="none" stroke="#2E2720" stroke-width="6.2" stroke-linecap="round"/>
  <!-- Glabella furrow -->
  <line x1="296" y1="230" x2="297" y2="252" stroke="#6E5E4B" stroke-width="1.6"/>
  <line x1="307" y1="230" x2="306" y2="252" stroke="#6E5E4B" stroke-width="1.6"/>
  <!-- Eyes -->
  <g stroke="#2E261F" stroke-width="1.8">
    <path d="M214,278 Q246,265 276,278 Q246,289 214,278 Z" fill="#F2ECE2"/>
    <circle cx="247" cy="277" r="9" fill="#3F352C"/>
    <circle cx="247" cy="277" r="4" fill="#171411"/>
    <circle cx="244" cy="274" r="1.7" fill="#FFFFFF"/>

    <path d="M328,276 Q358,263 388,276 Q358,287 328,276 Z" fill="#F2ECE2"/>
    <circle cx="358" cy="275" r="9" fill="#3F352C"/>
    <circle cx="358" cy="275" r="4" fill="#171411"/>
    <circle cx="355" cy="272" r="1.7" fill="#FFFFFF"/>
  </g>
  <!-- Nose -->
  <path d="M298,242 L292,334 Q306,346 318,332 L310,242" fill="none" stroke="#695A48" stroke-width="2.1"/>
  <path d="M282,337 Q305,349 326,336" fill="none" stroke="#574A3B" stroke-width="2.2"/>
  <!-- Stern horizontal mouth -->
  <path d="M262,394 Q304,389 344,393" fill="none" stroke="#45392E" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M278,403 Q304,407 328,402" fill="none" stroke="#786754" stroke-width="1.4"/>
  <!-- Jaw shadow -->
  <path d="M276,442 Q304,450 332,442" fill="none" stroke="#7D6C58" stroke-width="1.4" opacity="0.6"/>
</svg>
`;

export const ARCHIVAL_PORTRAITS: ArchivalSubject[] = [
  {
    id: 'forbes-1875',
    name: 'Prof. Alexander Forbes',
    year: '1875',
    role: 'Chair of Natural Philosophy',
    plateNumber: 'Plate XIV',
    portraitDataUrl: encodeSvgDataUrl(FORBES_SVG),
    seed: {
      widthBias: 0.96,
      browBias: 1.18,
      symmetryBias: 0.986,
      yawDeg: 0.6,
      pitchDeg: -0.8,
      smileBias: 0.14,
    },
  },
  {
    id: 'albright-1890',
    name: 'Clara Albright',
    year: '1890',
    role: 'Conservatory Fellow',
    plateNumber: 'Card VII',
    portraitDataUrl: encodeSvgDataUrl(ALBRIGHT_SVG),
    seed: {
      widthBias: 0.92,
      browBias: 1.15,
      symmetryBias: 0.993,
      yawDeg: -0.4,
      pitchDeg: 0.3,
      smileBias: 0.34,
    },
  },
  {
    id: 'mercer-1885',
    name: 'Elijah Mercer',
    year: '1885',
    role: 'Foundry Machinist',
    plateNumber: 'Plate IX',
    portraitDataUrl: encodeSvgDataUrl(MERCER_SVG),
    seed: {
      widthBias: 1.07,
      browBias: 0.88,
      symmetryBias: 0.942,
      yawDeg: 4.8,
      pitchDeg: 3.4,
      smileBias: 0.04,
    },
  },
];
