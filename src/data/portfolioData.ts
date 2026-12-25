export type ProjectVisualType =
  | 'vision'
  | 'keys'
  | 'luxury'
  | 'wellness'
  | 'crm'
  | 'studio'
  | 'mojito'
  | 'fitness'
  | 'hologram'
  | 'commerce';

export interface Project {
  id: string;
  num: string;
  title: string;
  year: string;
  category: 'brand' | 'commerce' | 'ai' | 'interactive';
  categoryLabel: string;
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  role: string;
  visualType: ProjectVisualType;
  techStack: string[];
  metrics: { label: string; value: string }[];
  highlights: string[];
  /** Leave out while the repository is private, so visitors never land on a 404. */
  githubUrl?: string;
  liveUrl?: string;
  previewImage?: string;
  embeddable?: boolean;
  featured?: boolean;
}

export interface FieldNote {
  slug: string;
  title: string;
  dek: string;
  date: string;
  readTime: string;
  topic: string;
  sections: {
    heading?: string;
    paragraphs: string[];
  }[];
}

export interface JourneyStep {
  period: string;
  title: string;
  org: string;
  location?: string;
  detail: string;
}

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export interface ServicePackage {
  id: string;
  index: string;
  title: string;
  priceRange: string;
  turnaround: string;
  idealFor: string;
  deliverables: string[];
}

export const DEVELOPER_PROFILE = {
  brand: 'Aayush.',
  name: 'Aayush Kumar',
  githubUser: 'Aayush-Ash',
  email: 'kashyapaayush3331@gmail.com',
  githubUrl: 'https://github.com/Aayush-Ash',
  linkedinUrl: 'https://www.linkedin.com/in/aayush-kumar-ash',
  role: 'Agentic AI & Full-Stack Engineer',
  location: 'Amritsar, India · IST (UTC +5:30)',
  availability: 'Taking on new projects · 2 Spots',
  headlineLead: 'Beyond the ordinary web.',
  bio: "I'm Aayush Kumar — an Agentic AI, computer vision, and full-stack software engineer studying Computer Science at Lovely Professional University. I love building end-to-end systems where backend reasoning, live hardware or browser sensors, and responsive interfaces work seamlessly together.",
  bioSecondary:
    "Outside engineering sprints, I'm training in the gym, crafting acoustic playlists, or refining interactive prototypes that make software feel tactile and alive.",
  stats: [
    { label: 'Live Deployments', value: '12+', detail: 'Production client & product sites on Vercel' },
    { label: 'Motion Frame Budget', value: '60 FPS', detail: 'Hardware-accelerated Three.js, GSAP & WebGL' },
    { label: 'API & Edge Speed', value: '< 25ms', detail: 'Server AI proxies, Razorpay APIs & FastAPI' },
    { label: 'Open Source Builds', value: '25+ Repos', detail: 'Full-stack, AI & commerce systems on GitHub' },
  ],
};

export const PROJECTS: Project[] = [
  {
    id: 'katyuri-jewels',
    num: '01',
    title: 'Katyuri Fine Jewels',
    year: '2026',
    category: 'commerce',
    categoryLabel: 'Luxury E-Commerce',
    tagline: 'Handcrafted 925 hallmarked Kumaoni silver jewellery storefront from Ranikhet',
    description:
      'Production luxury jewellery showcase for Shri Ganesh Jewellers featuring handcrafted 925 hallmarked Kumaoni chokers, chandbali jhumkas, kadas, and heirloom bridal pieces — engineered with complete technical SEO, legal & FAQ flows, and edge delivery.',
    problem:
      'Heritage jewellery houses struggle to translate tactile artisanal craftsmanship into a fast, trustworthy, search-ready digital storefront.',
    solution:
      'Built an editorial luxury catalog tuned for jewellery photography, smooth collection discovery, legal/FAQ compliance, and production analytics.',
    role: 'End-to-end build — visual architecture, SEO, analytics & Vercel deployment',
    visualType: 'luxury',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'SEO & Schema', 'Vercel'],
    metrics: [
      { label: 'Deployment', value: 'Live Edge' },
      { label: 'Hallmark Focus', value: '925 Silver' },
      { label: 'SEO & Legal', value: '100% Ready' },
    ],
    highlights: [
      'Editorial heritage presentation crafted for Ranikhet Kumaoni jewellery collections',
      'Complete pre-launch SEO metadata, FAQ, legal compliance, and analytics instrumentation',
      'Performance-tuned media loading and responsive mobile browsing',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/katyurijewels',
    liveUrl: 'https://katyurijewels-nu.vercel.app',
    previewImage: 'media/work/katyuri-jewels.webp',
    embeddable: true,
    featured: true,
  },
  {
    id: 'mugwort',
    num: '02',
    title: 'MORA · MORI®',
    year: '2026',
    category: 'commerce',
    categoryLabel: 'DTC Commerce & Payments',
    tagline: 'Herbal meridian tapping storefront with plug-and-play Razorpay checkout',
    description:
      'Direct-to-consumer wellness brand storefront for MORA · MORI® aged mugwort muscle tappers, featuring a complete plug-and-play Razorpay payment gateway with secure server-side order verification endpoints, tactile checkout UI, and handover guide.',
    problem:
      'DTC wellness brands need a serene ritual-driven storefront backed by rock-solid, tamper-proof Indian payment verification.',
    solution:
      'Engineered an atmospheric brand experience paired with Razorpay order creation, cryptographic verification, responsive cart UI, and turnkey handover docs.',
    role: 'Full-stack commerce — editorial UI, Razorpay gateway & server endpoints',
    visualType: 'commerce',
    techStack: ['React', 'TypeScript', 'Node.js', 'Razorpay API', 'Tailwind CSS'],
    metrics: [
      { label: 'Payments', value: 'Razorpay' },
      { label: 'Verification', value: 'Server HMAC' },
      { label: 'Status', value: 'Live Store' },
    ],
    highlights: [
      'Plug-and-play Razorpay order creation & cryptographic signature verification endpoints',
      'Sensory product storytelling paired with frictionless variant & cart drawer',
      'Production-ready deployment and complete merchant handover documentation',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/mugwort',
    liveUrl: 'https://mugwort.vercel.app',
    previewImage: 'media/work/mugwort.webp',
    embeddable: true,
    featured: true,
  },
  {
    id: 'my-deitician',
    num: '03',
    title: 'Nutrition by Lovneet',
    year: '2026',
    category: 'brand',
    categoryLabel: 'Clinical Wellness Brand',
    tagline: 'Calm clinical nutrition platform for worldwide consultations',
    description:
      'Refined clinical nutritionist web platform for Lovneet Batra serving PCOS, thyroid, diabetes, gut health, pregnancy, and family care clients worldwide — refactored with one unified palette, hero hierarchy, pre-launch SEO, and structured FAQs.',
    problem:
      'Healthcare and nutrition websites routinely overwhelm patients with fragmented forms and cold layouts, suppressing booking confidence for 1-on-1 clinical care.',
    solution:
      'Unified the entire platform under one calm visual system with clean hero hierarchy, WhatsApp/consultation CTAs, OpenGraph SEO, and comprehensive patient FAQs.',
    role: 'Lead frontend refactor — unified theme, hero layout, SEO & FAQ architecture',
    visualType: 'wellness',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Vercel'],
    metrics: [
      { label: 'Specialties', value: '6+ Programs' },
      { label: 'Reach', value: 'Global Care' },
      { label: 'Launch Audit', value: 'SEO & FAQ' },
    ],
    highlights: [
      'Patient-first specialty routing across PCOS, thyroid, gut health, and family nutrition',
      'Calm visual authority paired with clear consultation CTAs',
      'Complete pre-launch technical SEO, OpenGraph cards, and patient FAQ system',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/my-deitician',
    liveUrl: 'https://my-deitician.vercel.app',
    previewImage: 'media/work/my-deitician.webp',
    embeddable: true,
    featured: true,
  },
  {
    id: 'happy-ai',
    num: '04',
    title: 'HAPPY AI Voice Core',
    year: '2026',
    category: 'ai',
    categoryLabel: 'AI Voice & 3D Neural Core',
    tagline: 'JARVIS-inspired AI voice assistant with audio-reactive Three.js neural core',
    description:
      'Futuristic AI voice assistant combining an audio-reactive 3D Three.js neural core with Gemini reasoning via a secure server-side /api/gemini proxy — supporting live stock analysis, meeting notes, call intake, and daily morning briefings.',
    problem:
      'Exposing LLM keys on the browser is insecure, and flat chat boxes fail to convey the ambient presence of an executive voice companion.',
    solution:
      'Built a secure Express/Vercel /api/gemini proxy tuned for low-latency Gemini models synchronized with a real-time 3D Three.js visualizer.',
    role: 'Full-stack AI — Three.js neural visualizer, Gemini server proxy & voice UX',
    visualType: 'hologram',
    techStack: ['React', 'Three.js', 'Gemini API', 'Server Proxy', 'TypeScript'],
    metrics: [
      { label: 'Architecture', value: 'Server Proxy' },
      { label: 'Core Engine', value: '3D Audio' },
      { label: 'Workflows', value: '4 Modes' },
    ],
    highlights: [
      'Audio-reactive Three.js 3D neural core responding live to voice amplitude',
      'Secure server-side /api/gemini proxy keeping API credentials off the client',
      'Integrated morning briefings, stock intelligence, meeting notes, and call intake',
    ],
    liveUrl: 'https://happy-ai-iota.vercel.app',
    previewImage: 'media/work/happy-ai.webp',
    embeddable: false,
    featured: true,
  },
  {
    id: 'incubr-build',
    num: '05',
    title: 'Incubr Build Studio',
    year: '2026',
    category: 'brand',
    categoryLabel: 'Studio Flagship',
    tagline: 'Design & execution studio flagship engineered for incubr.com/build',
    description:
      'High-conviction studio flagship for Incubr Build (incubr.com/build) — a design and execution studio for ambitious companies. Configured with clean subpath routing, cohesive studio branding, conversion-focused sections, and edge deployment.',
    problem:
      'Subpath studio microsites frequently break asset resolution, canonical routing, or executive brand cohesion when mounted underneath a parent domain.',
    solution:
      'Delivered unified typography, orbital particle visual identity, clean /build subpath routing, and streamlined navigation from discovery to sprint application.',
    role: 'Studio engineering — subpath routing, branding alignment & UI build',
    visualType: 'studio',
    techStack: ['React', 'TypeScript', 'Vite', 'Subpath Routing', 'Tailwind CSS'],
    metrics: [
      { label: 'Mount Path', value: '/build' },
      { label: 'Rendering', value: '60 FPS' },
      { label: 'Status', value: 'Live Studio' },
    ],
    highlights: [
      'Clean subpath routing preserving assets and deep links for incubr.com/build',
      'High-contrast studio typography and editorial pacing built for executive buyers',
      'Cohesive brand header, sprint cadence breakdown, and conversion footer',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/incubr',
    liveUrl: 'https://incubr-six.vercel.app',
    previewImage: 'media/work/incubr-build.webp',
    embeddable: true,
    featured: true,
  },
  {
    id: 'incubr-crm',
    num: '06',
    title: 'Lead Desk — Incubr CRM',
    year: '2026',
    category: 'commerce',
    categoryLabel: 'SaaS & Pipeline Tool',
    tagline: 'High-contrast local-first CSV lead pipeline workspace with slide-over drawer',
    description:
      'Editorial CSV lead management workspace enabling sales operators to drop any CSV, score buyer intent, advance pipeline stages, inspect extended lead profiles inside a slide-over detail drawer, and export cleanly to Sheets.',
    problem:
      'Heavy enterprise CRMs slow down lean outbound teams who simply need instant CSV ingestion, fast stage triage, and clean exports without onboarding bloat.',
    solution:
      'Built RFC-4180 delimiter auto-detection, intent scoring, slide-over inspection drawers for extended CSV fields, and one-click Google Sheets / CSV export.',
    role: 'Product engineering — CSV engine, slide-over drawer UX & local-first state',
    visualType: 'crm',
    techStack: ['React', 'TypeScript', 'CSV Parser', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { label: 'Architecture', value: 'Local-First' },
      { label: 'Data Flow', value: 'CSV / Sheets' },
      { label: 'UI Speed', value: 'Instant' },
    ],
    highlights: [
      'Slide-over lead detail drawer supporting extended CSV fields cleanly',
      'Intent scoring and rapid seven-stage pipeline progression',
      'Zero-friction CSV import and clean round-trip export to spreadsheets',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/incubrcrm',
    liveUrl: 'https://incubrcrm.vercel.app',
    previewImage: 'media/work/incubr-crm.webp',
    embeddable: false,
    featured: false,
  },
  {
    id: 'akfit',
    num: '07',
    title: 'AKFitness',
    year: '2026',
    category: 'interactive',
    categoryLabel: 'Biomechanics & Fitness UI',
    tagline: 'Anatomical muscle lab, 7-day recovery waves, macros & drift-free HIIT timer',
    description:
      'Precision training laboratory featuring an interactive anatomical muscle explorer, 7-day muscular recovery wave modeling, 6-axis adaptation radar, daily macro calculator, and timestamp-calibrated HIIT interval timer.',
    problem:
      'Standard workout apps treat every session like a static spreadsheet, ignoring muscle-group fatigue curves and losing timer accuracy when mobile browsers throttle background tabs.',
    solution:
      'Engineered an interactive SVG anatomy explorer synced to weekly set volume, a 6-axis adaptation radar, macro engine, and browser-throttling-immune HIIT timing.',
    role: 'Solo build — interactive anatomy UI, recovery modeling & HIIT engine',
    visualType: 'fitness',
    techStack: ['React', 'TypeScript', 'Interactive SVG', 'Tailwind CSS', 'Vercel'],
    metrics: [
      { label: 'Recovery Model', value: '7-Day Wave' },
      { label: 'Timer Engine', value: 'Drift-Free' },
      { label: 'Core Modules', value: '5 Interactive' },
    ],
    highlights: [
      'Interactive anatomical muscle map synced with weekly set volume',
      '7-day recovery wave modeling and automated daily macro calculation',
      'Timestamp-calibrated HIIT interval timer immune to mobile tab throttling',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/AKFIT',
    liveUrl: 'https://akfit.vercel.app',
    previewImage: 'media/work/akfit.webp',
    embeddable: true,
    featured: false,
  },
  {
    id: 'sakurakeys',
    num: '08',
    title: 'SakuraKeys',
    year: '2026',
    category: 'interactive',
    categoryLabel: 'Interactive Web / 3D',
    tagline: 'Anime-inspired 3D typing trainer with real-time Web Audio switch synthesis',
    description:
      'Interactive typing trainer built around a live 3D mechanical keyboard and a procedural Web Audio API sound synthesizer — generating Linear, Tactile, and Clicky keystrokes in real time alongside WPM and accuracy telemetry.',
    problem:
      'Browser typing trainers rely on laggy pre-recorded audio samples and flat DOM keys that clip or overlap during high-WPM bursts.',
    solution:
      'Replaced audio sample files entirely with procedural Web Audio oscillator + filtered noise bursts triggered within < 10ms alongside reactive 3D keycaps.',
    role: 'Solo build — 3D keyboard scene, Web Audio synth & typing telemetry',
    visualType: 'keys',
    techStack: ['Next.js', 'React 19', 'TypeScript', 'Web Audio API', 'Three.js'],
    metrics: [
      { label: 'Audio Latency', value: '< 10ms' },
      { label: 'Frame Rate', value: '60+ FPS' },
      { label: 'Switch Profiles', value: '3 Acoustic' },
    ],
    highlights: [
      'Procedural Web Audio synthesis with zero pre-recorded MP3 files',
      'Reactive 3D mechanical keycaps with live WPM and accuracy tracking',
      'Interactive mini synth playable in the Craft Lab on the home page',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/sakura-keys',
    liveUrl: 'https://sakura-keys.vercel.app',
    previewImage: 'media/work/sakurakeys.webp',
    embeddable: true,
    featured: false,
  },
  {
    id: 'xtremis',
    num: '09',
    title: 'Xtremis Helmet HUD',
    year: '2025',
    category: 'ai',
    categoryLabel: 'AI / Computer Vision',
    tagline: 'Iron Man–inspired real-time YOLOv8 object tracking helmet HUD',
    description:
      'Edge computer vision pipeline layering YOLOv8 object detection, persistent IoU multi-object tracking, and single-camera focal distance estimation underneath a restrained, cinematic heads-up display.',
    problem:
      'Raw object detectors render jittery debug rectangles without distance calibration or target-lock hierarchy.',
    solution:
      'Tuned IoU tracking, pinhole focal-length estimation, and a deliberate target-lock reticle state machine running steadily at 45+ FPS.',
    role: 'Solo build — YOLOv8 pipeline, calibration & HUD renderer',
    visualType: 'vision',
    techStack: ['Python', 'YOLOv8', 'OpenCV', 'IoU Tracking', 'NumPy'],
    metrics: [
      { label: 'Inference Rate', value: '45+ FPS' },
      { label: 'Tracked Classes', value: '80+ Objects' },
      { label: 'Lock Stability', value: '96.2%' },
    ],
    highlights: [
      'Persistent IoU object tracking across brief camera occlusions',
      'Single-camera metric distance calibration with proximity threat tiers',
      'Interactive web simulation running live inside the Craft Lab',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/Xtremis',
    previewImage: 'media/work/xtremis.webp',
    featured: false,
  },
  {
    id: 'mojito',
    num: '10',
    title: 'Mojito Experience',
    year: '2025',
    category: 'interactive',
    categoryLabel: 'Creative Motion Web',
    tagline: 'Immersive digital cocktail story driven by GSAP liquid choreography',
    description:
      'Editorial interactive web experience turning mixology into scroll-choreographed liquid motion, floating ingredients, and crisp kinetic typography running smoothly across desktop and mobile.',
    problem:
      'Static beverage sites fail to convey tactile freshness, sensory pacing, or editorial storytelling.',
    solution:
      'Built scroll-scrubbed GSAP ScrollTrigger choreography locked to compositor properties with lean asset optimization (< 2.4 MB).',
    role: 'Solo build — motion direction, GSAP choreography & frontend engineering',
    visualType: 'mojito',
    techStack: ['React', 'GSAP', 'ScrollTrigger', 'Canvas API', 'Tailwind CSS'],
    metrics: [
      { label: 'Frame Rate', value: '60 FPS' },
      { label: 'Asset Weight', value: '< 2.4 MB' },
      { label: 'Deployment', value: 'Live Edge' },
    ],
    highlights: [
      'Scroll-linked GSAP choreography with fluid pouring transitions',
      'Spring-damped hover dynamics and responsive editorial layout',
      'Deployed live on Vercel edge network',
    ],
    githubUrl: 'https://github.com/Aayush-Ash/Mojito',
    liveUrl: 'https://mojito-kohl-one.vercel.app',
    previewImage: 'media/work/mojito.webp',
    embeddable: true,
    featured: false,
  },
];

/** The builds that rise out of the river, in order. Everything else waits behind "See more projects". */
const ON_THE_RIVER = ['incubr-build', 'xtremis', 'my-deitician', 'katyuri-jewels', 'mugwort'];
export const FEATURED = ON_THE_RIVER.map((id) => PROJECTS.find((p) => p.id === id)!);
export const MORE = PROJECTS.filter((p) => !ON_THE_RIVER.includes(p.id));

export const FIELD_NOTES: FieldNote[] = [
  {
    slug: 'building-a-helmet-hud-with-yolov8',
    title: 'Building a Helmet HUD with YOLOv8',
    dek: 'Notes on the gap between "the model works" and "it feels like Iron Man" — HUD restraint, scan lines, and deliberate target-lock state machines.',
    date: 'March 2025',
    readTime: '7 min read',
    topic: 'Computer Vision',
    sections: [
      {
        paragraphs: [
          'When I started Xtremis, I assumed the hard part would be the model. It was not. YOLOv8 out of the box detects objects fast and accurately enough for real-time video — the actual work was making the output feel like a helmet HUD instead of a debug overlay with boxes drawn on it.',
        ],
      },
      {
        heading: 'The detection pipeline is the easy 20%',
        paragraphs: [
          'Loading a pretrained YOLOv8 model, running inference per frame, and drawing bounding boxes took an afternoon. Confidence thresholds, non-max suppression, class filtering — all standard.',
          'The interesting engineering decisions started once I had raw detections and had to decide what a convincing heads-up display actually communicates at 30+ frames per second.',
        ],
      },
      {
        heading: 'HUD feel is about restraint, not detail',
        paragraphs: [
          'My first pass rendered every detection with a full label, confidence score, and a thick bounding box. It looked like a QA tool, not a helmet display. What actually sold the HUD feeling was doing less: thin corner brackets instead of full rectangles, a single reticle on the highest-confidence target, and telemetry text that appears only on lock.',
          'I also added a deliberate half-second state transition between "object detected" and "target locked" — a small state machine sitting on top of the real inference loop. That tiny delay is the difference between a static label and an interface that feels actively attentive.',
        ],
      },
      {
        heading: 'Frame rate beats marginal mAP',
        paragraphs: [
          'I spent time upgrading to a heavier YOLOv8 variant for a tiny accuracy gain and immediately reverted it once the HUD started stuttering. A lighter model locked to a steady frame cadence reads as real-time perception far better than a heavier model that drops frames.',
        ],
      },
    ],
  },
  {
    slug: 'realtime-audio-synthesis-in-sakurakeys',
    title: 'Zero-Sample Mechanical Switch Synthesis in the Browser',
    dek: 'Why procedural Web Audio API oscillators and filtered noise bursts beat MP3 audio packs for sub-10ms 3D typing interfaces.',
    date: 'February 2026',
    readTime: '5 min read',
    topic: 'Interactive Audio',
    sections: [
      {
        paragraphs: [
          'Most browser typing testers load a folder of MP3 files for keystroke sounds. At 110+ WPM, playing overlapping HTMLAudio elements clips, stutters, and introduces noticeable latency between keydown and acoustic feedback.',
        ],
      },
      {
        heading: 'Shaping thock & click mathematically',
        paragraphs: [
          'In SakuraKeys, every keystroke spawns a micro-envelope in the Web Audio API: a low-frequency sine/triangle pitch drop for the bottom-out thock paired with a short bandpass-filtered white-noise transient for tactile or clicky switch leaves.',
          'You can test this exact synthesis engine live in the Craft Lab on the home page.',
        ],
      },
    ],
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    period: '2022 — Present',
    title: 'B.Tech in Computer Science & Engineering',
    org: 'Lovely Professional University',
    location: 'Phagwara, Punjab',
    detail: 'Foundations in distributed systems, algorithms, machine perception, and software architecture.',
  },
  {
    period: 'Agentic AI & Inference',
    title: 'HAPPY AI Voice Core, LangGraph & RAG',
    org: 'AI Systems Engineering',
    detail: 'Server-proxied Gemini 3D voice assistants, stateful tool-calling graphs, and grounded retrieval workflows.',
  },
  {
    period: 'Edge Computer Vision',
    title: 'Xtremis HUD & Real-Time Tracking',
    org: 'Perception R&D',
    detail: 'YOLOv8 object pipelines, focal-length distance estimation, and real-time OpenCV telemetry interfaces.',
  },
  {
    period: 'Commerce & Interactive Craft',
    title: 'Katyuri Jewels, MORA·MORI®, Incubr & SakuraKeys',
    org: 'Independent Studio',
    detail: 'Shipped Razorpay-verified storefronts, subpath studio sites, local-first CRMs, and 3D Web Audio labs.',
  },
];

export const SKILL_GROUPS = [
  {
    index: '01',
    name: 'Agentic AI & LLMs',
    summary: 'Server-proxied reasoning workflows built with guardrails.',
    skills: [
      { name: 'Gemini API & Server Proxies', level: 'Specialized' },
      { name: 'LangGraph & LangChain', level: 'Specialized' },
      { name: 'Hybrid RAG & pgvector', level: 'Specialized' },
      { name: 'FastAPI & Python Services', level: 'Specialized' },
      { name: 'Tool Calling & Evals', level: 'Advanced' },
    ],
  },
  {
    index: '02',
    name: 'Computer Vision',
    summary: 'Real-time perception pipelines and tracking HUDs.',
    skills: [
      { name: 'YOLOv8 & OpenCV', level: 'Specialized' },
      { name: 'IoU Multi-Object Tracking', level: 'Specialized' },
      { name: 'MediaPipe Gesture Systems', level: 'Advanced' },
      { name: 'Focal Distance Calibration', level: 'Advanced' },
      { name: 'Edge Frame-Rate Tuning', level: 'Specialized' },
    ],
  },
  {
    index: '03',
    name: 'Full-Stack & Frontend 3D',
    summary: 'Editorial interfaces backed by 60 FPS interactive craft.',
    skills: [
      { name: 'React 19, Next.js & TypeScript', level: 'Specialized' },
      { name: 'Three.js, Motion & GSAP', level: 'Advanced' },
      { name: 'Web Audio API & Canvas', level: 'Advanced' },
      { name: 'Razorpay & Commerce APIs', level: 'Specialized' },
      { name: 'Tailwind CSS Design Systems', level: 'Specialized' },
    ],
  },
  {
    index: '04',
    name: 'Cloud & DevOps',
    summary: 'Observable infrastructure engineered to scale calmly.',
    skills: [
      { name: 'Node.js, Express & REST', level: 'Specialized' },
      { name: 'PostgreSQL & Redis', level: 'Advanced' },
      { name: 'Docker & Kubernetes', level: 'Advanced' },
      { name: 'Prometheus & Grafana', level: 'Advanced' },
      { name: 'Vercel Edge & GitHub CI/CD', level: 'Specialized' },
    ],
  },
];

export const FREELANCE_SERVICES: ServicePackage[] = [
  {
    id: 'flagship-web',
    index: '01',
    title: 'Brand Flagships & DTC Storefronts',
    priceRange: '$1,500 — $3,800',
    turnaround: '2 — 4 Weeks',
    idealFor: 'Luxury jewellery, wellness, clinical & studio brands demanding authority and sales.',
    deliverables: [
      'Bespoke React 19 / Next.js frontend with GSAP/Three.js motion & 60 FPS craft',
      'Plug-and-play Razorpay / Stripe server-verified checkout integration',
      'Full technical SEO, OpenGraph cards, legal/FAQ pages & analytics',
      '30-day post-launch warranty and turnkey handover documentation',
    ],
  },
  {
    id: 'agentic-systems',
    index: '02',
    title: 'Agentic AI & Voice Assistants',
    priceRange: '$2,500 — $5,500',
    turnaround: '3 — 6 Weeks',
    idealFor: 'Product teams shipping real Gemini/LLM assistants, RAG pipelines, or agent workflows.',
    deliverables: [
      'Secure server-side AI proxy endpoints with structured tool calling',
      'Audio-reactive Three.js or real-time streaming conversational interfaces',
      'Hybrid vector retrieval pipelines with citation guardrails & FastAPI',
      'Production deployment, latency profiling, and rate guards',
    ],
  },
  {
    id: 'saas-crm',
    index: '03',
    title: 'Internal Tools, CRMs & Product MVPs',
    priceRange: '$1,800 — $4,200',
    turnaround: '2 — 5 Weeks',
    idealFor: 'Founders needing fast CSV pipelines, operational dashboards, or interactive apps.',
    deliverables: [
      'High-contrast local-first or cloud-backed CRM and operational workspaces',
      'Slide-over inspection drawers, CSV import/export & custom calculators',
      'Interactive SVG / Canvas visualizations tuned for desktop & mobile',
      'Clean TypeScript architecture ready for internal teams to extend',
    ],
  },
  {
    id: 'vision-interactive',
    index: '04',
    title: 'Computer Vision & 3D Product Experiences',
    priceRange: '$2,000 — $4,500',
    turnaround: '2 — 5 Weeks',
    idealFor: 'Hardware startups, spatial products, and standout interactive launches.',
    deliverables: [
      'Real-time YOLOv8 tracking, MediaPipe gestures & calibrated HUD UIs',
      'Custom Three.js, WebGL shaders & Web Audio product stories',
      'Performance budgets locked to 60 FPS across mobile and desktop',
      'Weekly staging builds and async overlap across IST, EST & GMT',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Commissions & Roles',
    question: 'What types of freelance builds or engineering roles do you take on?',
    answer:
      'I partner with founders as an independent full-stack and AI engineer, shipping flagship 3D brand sites, Razorpay DTC stores, local-first CRMs, and Gemini/computer-vision products — and I am open to high-ownership AI or full-stack engineering roles.',
  },
  {
    category: 'Timeline',
    question: 'What is your typical turnaround and delivery cadence?',
    answer:
      'Focused landing pages, clinical platforms, and brand sites ship in 2 to 3 weeks. Full DTC storefronts with payment gateways, custom 3D builds, or AI applications typically span 4 to 6 weeks with weekly staging deployments.',
  },
  {
    category: 'Handover',
    question: 'Do you handle SEO, payments, subpath routing, and client handover?',
    answer:
      'Yes. Every production build includes technical SEO, OpenGraph metadata, subpath or custom domain Vercel routing, secure server-side payment or AI API proxies, and a clean handover guide plus 30 days of post-launch warranty.',
  },
  {
    category: 'Billing',
    question: 'How is freelance billing structured?',
    answer:
      'Fixed-scope commissions follow a transparent 50% kickoff / 50% launch milestone split, or weekly sprint retainers for active product teams.',
  },
  {
    category: 'Location',
    question: 'Where are you based, and do you work across time zones?',
    answer:
      'I am based in Amritsar, Punjab, India (IST / UTC +5:30) and work seamlessly with founders, studios, and product teams across India, the US (EST/PST), UK/Europe (GMT/CET), and APAC.',
  },
];
