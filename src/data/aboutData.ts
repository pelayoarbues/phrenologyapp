import type {
  LegalityScenario,
  PhilosophicalQuestion,
  PrimarySourceQuote,
  RegulationRegion,
  SkullOrganEntry,
} from '../types/phrenology';

export const SKULL_ORGANS: SkullOrganEntry[] = [
  {
    id: 'causality',
    numeral: 'XXXV',
    name: 'Causality',
    regionLabel: 'Upper Frontal Lobe',
    cx: 120,
    cy: 138,
    pathD: 'M98,118 C118,108 144,114 148,138 C146,156 120,160 100,150 Z',
    historicalClaim:
      'Prominence of the upper forehead reveals abstract reasoning, philosophical depth, and natural fitness to govern.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ XXXV',
    modernAiParallel:
      'Automated asynchronous video-interview scorers infer "executive leadership" and cognitive agility from brow micro-tension and gaze cadence.',
    modernSystemType: 'Automated Hiring Video Analyzers',
  },
  {
    id: 'comparison',
    numeral: 'XXXIV',
    name: 'Comparison',
    regionLabel: 'Medial Frontal Ridge',
    cx: 102,
    cy: 164,
    pathD: 'M84,148 C100,144 120,150 122,168 C118,182 96,184 82,172 Z',
    historicalClaim:
      'Elevations along the central forehead measure inductive sagacity and rapid discrimination of analogies.',
    historicalSource: 'Johann Gaspar Spurzheim, Phrenology (1825), p. 291',
    modernAiParallel:
      'Algorithmic candidate screeners rank analytical aptitude from 30-second webcam facial landmark ratios without testing domain work.',
    modernSystemType: 'Talent Screening Pipelines',
  },
  {
    id: 'individuality',
    numeral: 'XXII',
    name: 'Individuality',
    regionLabel: 'Supraorbital Glabella',
    cx: 92,
    cy: 196,
    pathD: 'M76,182 C92,178 108,184 108,202 C104,212 86,214 76,204 Z',
    historicalClaim:
      'Fullness directly above the root of the nose marks practical observation and quick perceptual vigilance.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ XXII',
    modernAiParallel:
      'Classroom computer-vision cameras score six-year-olds on "attentional engagement" from brow-to-eyelid distance every second.',
    modernSystemType: 'Classroom Emotion & Attention Scanners',
  },
  {
    id: 'ideality',
    numeral: 'XIX',
    name: 'Ideality',
    regionLabel: 'Temporal-Frontal Crest',
    cx: 158,
    cy: 146,
    pathD: 'M144,126 C164,122 182,134 180,156 C172,168 150,168 140,152 Z',
    historicalClaim:
      'Breadth above the temples signals poetic refinement, aesthetic sensibility, and aspiration toward perfection.',
    historicalSource: 'O. S. & L. N. Fowler, Illustrated Phrenology (1842)',
    modernAiParallel:
      'Dating-platform compatibility models score "creative chemistry" and lifestyle class from portrait bone structure and lighting cues.',
    modernSystemType: 'Biometric Matchmaking Engines',
  },
  {
    id: 'benevolence',
    numeral: 'XIII',
    name: 'Benevolence',
    regionLabel: 'Anterior Coronal Vault',
    cx: 154,
    cy: 96,
    pathD: 'M122,86 C148,74 178,80 184,104 C174,118 140,118 122,106 Z',
    historicalClaim:
      'An arched anterior crown indicates innate kindness, civic sympathy, and freedom from selfish cruelty.',
    historicalSource: 'Franz Joseph Gall, Anatomie et physiologie (1810)',
    modernAiParallel:
      'Customer-support and hospitality hiring tools predict "empathy percentile" from static applicant headshots before human review.',
    modernSystemType: 'Affective Trait Classifiers',
  },
  {
    id: 'veneration',
    numeral: 'XIV',
    name: 'Veneration',
    regionLabel: 'Superior Bregma',
    cx: 206,
    cy: 84,
    pathD: 'M180,74 C206,68 232,74 236,98 C222,110 192,110 180,98 Z',
    historicalClaim:
      'Elevation at the central crown governs deference to authority, institutional obedience, and moral docility.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ XIV',
    modernAiParallel:
      'Workplace "culture-fit" and attrition predictors claim to detect employee compliance and unionization risk from facial micro-expressions.',
    modernSystemType: 'Workforce Compliance Scoring',
  },
  {
    id: 'firmness',
    numeral: 'XV',
    name: 'Firmness',
    regionLabel: 'Posterior Vertex',
    cx: 258,
    cy: 96,
    pathD: 'M234,78 C260,78 286,92 284,116 C268,124 242,120 234,102 Z',
    historicalClaim:
      'Height at the posterior crown denotes unyielding perseverance, grit, or—when excessive—obstinate stubbornness.',
    historicalSource: 'Johann Gaspar Spurzheim, Phrenology (1825), p. 184',
    modernAiParallel:
      'Alternative consumer credit apps in emerging markets adjust loan interest rates using selfie geometry as a proxy for repayment grit.',
    modernSystemType: 'Selfie Creditworthiness Scoring',
  },
  {
    id: 'approbativeness',
    numeral: 'XI',
    name: 'Approbativeness',
    regionLabel: 'Upper Parietal Slope',
    cx: 294,
    cy: 132,
    pathD: 'M272,114 C298,114 318,132 312,154 C296,160 274,152 270,134 Z',
    historicalClaim:
      'Parietal fullness behind the crown measures ambition for status, sensitivity to praise, and social vanity.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ XI',
    modernAiParallel:
      'Ad-tech and creator-ranking vision models infer narcissism, persuadability, and luxury spend propensity from user camera feeds.',
    modernSystemType: 'Psychographic Ad Targeting',
  },
  {
    id: 'cautiousness',
    numeral: 'XII',
    name: 'Cautiousness',
    regionLabel: 'Parietal Eminence',
    cx: 248,
    cy: 146,
    pathD: 'M222,128 C248,124 272,136 270,162 C254,172 228,168 220,148 Z',
    historicalClaim:
      'Wide parietal bosses above the ears reveal circumspection, anxiety, and prudence in commercial risk.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ XII',
    modernAiParallel:
      'Automated border-screening kiosks flag travelers as deceptive or anxious from involuntary blink rate and head-pitch shifts.',
    modernSystemType: 'AI Border Deception Detectors',
  },
  {
    id: 'acquisitiveness',
    numeral: 'VIII',
    name: 'Acquisitiveness',
    regionLabel: 'Squamous Temporal',
    cx: 194,
    cy: 162,
    pathD: 'M176,144 C198,140 218,150 216,174 C202,184 180,180 174,162 Z',
    historicalClaim:
      'Convexity ahead of the upper ear measures the instinct to accumulate property—or, unrestrained, theft.',
    historicalSource: 'Franz Joseph Gall, Sur les fonctions du cerveau (1822)',
    modernAiParallel:
      'Retail surveillance analytics score shoppers for "pre-offense shoplifting intent" from head posture and aisle gaze trajectories.',
    modernSystemType: 'Predictive Retail Loss Prevention',
  },
  {
    id: 'secretiveness',
    numeral: 'VII',
    name: 'Secretiveness',
    regionLabel: 'Mid-Temporal Arch',
    cx: 224,
    cy: 192,
    pathD: 'M202,178 C226,174 248,184 246,206 C230,216 206,212 200,196 Z',
    historicalClaim:
      'Broad development directly above the ear canal indicates concealment, duplicity, and sly calculation.',
    historicalSource: 'George Combe, Elements of Phrenology (1824), Organ VII',
    modernAiParallel:
      'Insurance fraud video claim analyzers assign "dishonesty risk scores" from claimant facial asymmetry and lip compression.',
    modernSystemType: 'Automated Claim Fraud Scorers',
  },
  {
    id: 'combativeness',
    numeral: 'V',
    name: 'Combativeness',
    regionLabel: 'Post-Auricular Mastoid',
    cx: 276,
    cy: 208,
    pathD: 'M252,190 C278,186 302,198 298,224 C280,234 256,228 250,210 Z',
    historicalClaim:
      'Breadth behind the ears over the mastoid process betrays pugnacity, defiance, and criminal propensity.',
    historicalSource: 'Johann Gaspar Spurzheim, Phrenology (1825), p. 139',
    modernAiParallel:
      'Discredited "criminality classification" neural networks claim 80%+ accuracy predicting recidivism solely from mugshot geometry.',
    modernSystemType: 'Predictive Policing & Mugshot AI',
  },
];

export const PRIMARY_SOURCE_QUOTES: PrimarySourceQuote[] = [
  {
    author: 'Franz Joseph Gall',
    year: '1810',
    work: 'Anatomie et physiologie du système nerveux',
    quote:
      'The cranium is nothing other than a faithful cast of the external surface of the brain; moral and intellectual dispositions are innate and legible upon its form.',
  },
  {
    author: 'George Combe',
    year: '1824',
    work: 'Elements of Phrenology',
    quote:
      'Before engaging a servant or entering into marriage, inspect the relative proportions of the anterior and coronal regions; nature never counterfeits her own geometry.',
  },
  {
    author: 'Johann Gaspar Spurzheim',
    year: '1825',
    work: 'Phrenology, or, The Doctrine of the Mind',
    quote:
      'Education cannot create a single faculty; by measuring the cranium of the child early, we assign each individual to the station for which organization fits them.',
  },
];

export const REGULATION_REGIONS: RegulationRegion[] = [
  {
    id: 'eu',
    label: 'European Union',
    frameworkTitle: 'EU Artificial Intelligence Act',
    citation: 'Regulation (EU) 2024/1689',
    statusTag: 'Binding Supranational Law',
    summary:
      'Treats physiognomic character scoring and workplace/classroom emotion inference as unacceptable or strictly regulated biometric risk—directly outlawing core verticals pitched on Page 1.',
    provisions: [
      {
        article: 'Article 5(1)(f) — Workplace & School Emotion Ban',
        dateOrScope: 'Applicable Feb 2, 2025 · Up to €35M or 7% global turnover',
        detail:
          'Prohibits AI systems that infer emotions of natural persons in workplaces and educational institutions, except strictly for medical or safety reasons.',
      },
      {
        article: 'Article 5(1)(g) — Biometric Categorization Ban',
        dateOrScope: 'Applicable Feb 2, 2025 · Prohibited Practice',
        detail:
          'Bans biometric categorization systems that deduce race, political opinions, trade union membership, religious or philosophical beliefs, sex life, or sexual orientation.',
      },
      {
        article: 'Article 50(3) & Annex III — Transparency & High-Risk Biometrics',
        dateOrScope: 'Aug 2, 2026 (Art. 50) · Dec 2027 (Full High-Risk Regime)',
        detail:
          'Mandates explicit disclosure whenever subjects are exposed to permitted emotion/biometric categorization systems, and classifies employment/education screening AI as High-Risk.',
      },
    ],
  },
  {
    id: 'us',
    label: 'United States',
    frameworkTitle: 'State Biometric Statutes, FTC Act & NIST RMF',
    citation: '740 ILCS 14 · NYC LL 144 · 15 U.S.C. § 45',
    statusTag: 'Sectoral & State Enforcement',
    summary:
      'Regulates facial geometry extraction through strict biometric privacy statutes with private lawsuits, municipal hiring-audit mandates, and federal enforcement against unscientific AI claims.',
    provisions: [
      {
        article: 'Illinois BIPA (740 ILCS 14/15)',
        dateOrScope: 'Informed Written Consent · Private Right of Action',
        detail:
          'Extracting 3D facial geometry landmarks requires prior written notice, purpose/retention disclosure, and signed release; forbids profiting from biometric identifiers.',
      },
      {
        article: 'FTC Section 5 Deception Enforcement',
        dateOrScope: '15 U.S.C. § 45 · Federal Consumer & Labor Protection',
        detail:
          'Treats unsubstantiated claims that AI can decode character, grit, or aptitude from facial geometry as deceptive and unfair commercial practices.',
      },
      {
        article: 'NIST AI RMF 1.0 & State Profiling Laws (NYC LL 144, CO SB 24-205)',
        dateOrScope: 'Bias Audits · Adverse-Impact Disclosures',
        detail:
          'Requires independent bias audits for automated employment decision tools and flags physiognomic inference as lacking scientific validity under NIST trustworthiness criteria.',
      },
    ],
  },
  {
    id: 'china',
    label: 'China',
    frameworkTitle: 'CAC Facial Recognition Measures & PIPL',
    citation: 'PIPL Art. 28–29 · CAC Measures (2023/2025)',
    statusTag: 'Strict Necessity & Registry Regime',
    summary:
      'Classifies facial biometrics as sensitive personal information requiring separate consent, non-biometric alternatives, and state algorithm registration.',
    provisions: [
      {
        article: 'CAC Facial Recognition Security Measures',
        dateOrScope: 'Strict Necessity Principle · Mandatory Alternatives',
        detail:
          'Facial recognition may only be used when strictly necessary with specific purpose; operators must offer non-biometric verification alternatives whenever feasible.',
      },
      {
        article: 'Personal Information Protection Law (PIPL Art. 28–30)',
        dateOrScope: 'Sensitive Biometric Data · Separate Consent',
        detail:
          'Requires standalone individual consent and a prior Personal Information Protection Impact Assessment before processing facial geometry or youth data (under 14).',
      },
      {
        article: 'Internet Information Service Algorithm Registry',
        dateOrScope: 'Mandatory Filing & Anti-Discrimination Rules',
        detail:
          'Decision-making algorithms used in hiring, credit, or consumer ranking must be filed in the CAC registry and may not impose unreasonable differential treatment.',
      },
    ],
  },
  {
    id: 'unesco',
    label: 'UNESCO',
    frameworkTitle: 'Recommendation on the Ethics of AI',
    citation: 'Adopted by 193 Member States (Nov 2021)',
    statusTag: 'Universal Normative Standard',
    summary:
      'Establishes global human-rights red lines condemning mass biometric categorization, social scoring, and unvalidated behavioral prediction.',
    provisions: [
      {
        article: 'Paragraphs 26 & 43 — Ban on Social Scoring',
        dateOrScope: '193 Member States · Human Dignity Red Line',
        detail:
          'States that AI systems must never be used for social scoring or mass surveillance that reduces human worth and life chances to automated biometric ratings.',
      },
      {
        article: 'Scientific Validity & Proportionality Principle',
        dateOrScope: 'Lifecycle Impact Assessment',
        detail:
          'Requires demonstrable empirical validity before deploying high-stakes AI; systems built on debunked physiognomic premises fail baseline proportionality.',
      },
      {
        article: 'Protection of Children & Developmental Agency',
        dateOrScope: 'Education & Youth Safeguards',
        detail:
          'Warns against deterministic childhood profiling that narrows educational trajectories or stigmatizes developing learners.',
      },
    ],
  },
  {
    id: 'global',
    label: 'Global Overview',
    frameworkTitle: 'Council of Europe AI Treaty & OECD Principles',
    citation: 'CoE CETS No. 225 (2024) · OECD AI Principles (2024)',
    statusTag: 'International Treaty & Multilateral Consensus',
    summary:
      'Across legal traditions, regulators converge on a single lesson: digitizing facial geometry does not make inferring inner character scientific, fair, or lawful.',
    provisions: [
      {
        article: 'Council of Europe Framework Convention on AI (CETS No. 225)',
        dateOrScope: 'Opened for Signature Sept 2024 · First Binding International AI Treaty',
        detail:
          'Obligates signatory states to protect human dignity, individual autonomy, equality, and non-discrimination against opaque biometric profiling.',
      },
      {
        article: 'OECD AI Principles (Updated May 2024)',
        dateOrScope: '47 Adhering Countries · Robustness & Human Rights',
        detail:
          'Calls for verifiable scientific robustness, contestability, and safeguards against biased proxy variables disguised as neutral computer vision.',
      },
      {
        article: 'Convergence on Biometric Pseudoscience',
        dateOrScope: 'Cross-Jurisdictional Consensus',
        detail:
          'Distinguishes biometric authentication ("is this the same person?") from biometric physiognomy ("what kind of soul, worker, or child is this?").',
      },
    ],
  },
];

export const LEGALITY_SCENARIOS: LegalityScenario[] = [
  {
    id: 'hiring-cranial',
    title: 'Video-Interview Cranial Scoring',
    prompt: 'Screening job applicants for grit, compliance, and stress via webcam facial landmarks.',
    verdicts: {
      eu: {
        status: 'Prohibited',
        statute: 'EU AI Act Art. 5(1)(f) & Annex III(4)',
        note: 'Workplace emotion inference banned; recruitment screening strictly high-risk.',
      },
      us: {
        status: 'Consent & Liability',
        statute: '740 ILCS 14 · NYC LL 144 · FTC § 5',
        note: 'Requires written biometric release, annual bias audit, and faces FTC deception scrutiny.',
      },
      china: {
        status: 'High-Risk / Restricted',
        statute: 'PIPL Art. 28–29 · CAC Facial Measures',
        note: 'Fails strict necessity if non-biometric hiring assessment exists; separate consent mandatory.',
      },
      unesco: {
        status: 'Condemned / Non-Binding',
        statute: 'UNESCO AI Ethics §§ 26, 119',
        note: 'Violates scientific validity, proportionality, and fair labor opportunity standards.',
      },
    },
  },
  {
    id: 'classroom-emotion',
    title: 'Classroom Emotion Tracking',
    prompt: 'Scanning six-year-olds via tablet cameras to score attention and assign academic tracks.',
    verdicts: {
      eu: {
        status: 'Prohibited',
        statute: 'EU AI Act Art. 5(1)(f)',
        note: 'Explicit ban on AI emotion recognition in educational institutions (applicable Feb 2, 2025).',
      },
      us: {
        status: 'Consent & Liability',
        statute: 'COPPA · State Student Privacy & BIPA',
        note: 'Minors’ biometric geometry triggers strict parental consent and state school procurement bans.',
      },
      china: {
        status: 'High-Risk / Restricted',
        statute: 'PIPL Art. 31 (Minors <14) · CAC Rules',
        note: 'Minors’ data classified as sensitive personal info; campus facial scanning heavily curtailed.',
      },
      unesco: {
        status: 'Condemned / Non-Binding',
        statute: 'UNESCO AI Ethics §§ 101–104',
        note: 'Rejects deterministic childhood profiling and intrusive affective surveillance in schools.',
      },
    },
  },
  {
    id: 'sensitive-traits',
    title: 'Sensitive-Trait Face Inference',
    prompt: 'Inferring political views, sexual orientation, or devotion from a dating or social photo.',
    verdicts: {
      eu: {
        status: 'Prohibited',
        statute: 'EU AI Act Art. 5(1)(g) · GDPR Art. 9',
        note: 'Biometric categorization deducing sexual orientation, beliefs, or politics is outlawed.',
      },
      us: {
        status: 'Consent & Liability',
        statute: 'FTC Act § 5 · State Privacy Acts (CPA/VCDPA)',
        note: 'Sensitive biometric profiling requires opt-in consent; unscientific claims trigger FTC action.',
      },
      china: {
        status: 'High-Risk / Restricted',
        statute: 'PIPL Art. 28 · Civil Code Art. 1034',
        note: 'Processing sensitive biometric traits without specific necessity and separate consent is unlawful.',
      },
      unesco: {
        status: 'Condemned / Non-Binding',
        statute: 'CoE CETS No. 225 · UNESCO § 26',
        note: 'Flagged as modern physiognomy incompatible with non-discrimination and human dignity.',
      },
    },
  },
  {
    id: 'untargeted-scraping',
    title: 'Untargeted Facial Scraping',
    prompt: 'Harvesting billions of public web portraits to train a commercial craniometric foundation model.',
    verdicts: {
      eu: {
        status: 'Prohibited',
        statute: 'EU AI Act Art. 5(1)(e)',
        note: 'Untargeted scraping of facial images from the internet or CCTV to build databases is banned.',
      },
      us: {
        status: 'Consent & Liability',
        statute: 'Illinois BIPA · State Biometric Settlements',
        note: 'Subject to multi-hundred-million-dollar class actions for non-consensual faceprint harvesting.',
      },
      china: {
        status: 'High-Risk / Restricted',
        statute: 'PIPL Art. 13 & 27 · Generative AI Measures',
        note: 'Publicly available faces still require lawful basis, purpose alignment, and security review.',
      },
      unesco: {
        status: 'Condemned / Non-Binding',
        statute: 'OECD Principles · UNESCO § 73',
        note: 'Breaches data governance, consent norms, and privacy-by-design obligations.',
      },
    },
  },
];

export const PHILOSOPHICAL_QUESTIONS: PhilosophicalQuestion[] = [
  {
    index: '01',
    question:
      'Is eliminating "information asymmetry" between humans liberation—or the end of trust and mystery?',
    context:
      'Every relationship, hire, and childhood relies on an open horizon where people can become more than what a prior measurement predicted.',
  },
  {
    index: '02',
    question:
      'When a powerful new technology dresses old pseudoscience in decimal precision, why do we question the person before the instrument?',
    context:
      'From 1824 brass calipers to 468-point WebAssembly meshes, precision in measuring the surface never guarantees truth about what lies within.',
  },
  {
    index: '03',
    question:
      'If a ten-degree tilt of the chin changes an algorithm’s verdict on your future, what makes a measurement "objective"?',
    context:
      'Camera focal length, lighting shadows, and head pitch quietly rewrite geometry that commercial dashboards present as permanent biology.',
  },
  {
    index: '04',
    question: 'Who benefits when social inequality is reframed as biological geometry?',
    context:
      'Historically and algorithmically, craniometry has served less to discover hidden talent than to naturalize existing hierarchies as mathematical fate.',
  },
];
