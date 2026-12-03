// ─────────────────────────────────────────────────────────────
//  All personal content lives here. Edit this file to update the site.
// ─────────────────────────────────────────────────────────────

const BASE = import.meta.env.BASE_URL

export const PROFILE = {
  name: 'Adrian Wong',
  initials: 'AW',
  handle: 'adwonghk',
  role: 'Problem solver & full-stack engineer.',
  bio: 'Turning ideas into reliable software — frontend, backend, and tooling.',
  status: 'open to new opportunities',
  email: 'adwonghk@proton.me',
  github: 'https://github.com/adwonghk',
}

export const STATS = [
  { value: '5+ yrs', label: 'Building software' },
  { value: '2', label: 'Founded' },
  { value: '5+', label: 'Shipped' },
]

export type ExperienceIconKind = 'studio' | 'ai' | 'rocket' | 'store' | 'grad' | 'mobile'

export interface Experience {
  id: string
  period: string
  role: string
  company: string
  icon: ExperienceIconKind
  href?: string
  summary: string
  tags: string[]
  terminal: string[]
}

export const EXPERIENCE: Experience[] = [
  {
    id: 'adrian-dev-studio',
    period: '2026 — Present',
    role: 'Founder',
    company: 'Adrian Dev Studio',
    icon: 'studio',
    summary: 'Independent studio crafting new software products — coming soon.',
    tags: ['Indie Studio', 'Full-Stack', 'Coming Soon'],
    terminal: [
      '$ cd ~/adrian-dev-studio && ls -la',
      '[ok] initialized Adrian Dev Studio (2026 -> present)',
      '$ cat roadmap.txt',
      '> role: Founder · crafting new products',
      '- status: building... coming soon',
    ],
  },
  {
    id: 'measurable',
    period: '2023 — 2026',
    role: 'Software Engineer',
    company: 'Measurable AI',
    icon: 'ai',
    href: 'https://measurable.ai',
    summary: 'Built scalable full-stack systems and tooling for AI-driven data products.',
    tags: ['Full-Stack', 'AI Products', 'Tooling'],
    terminal: [
      '$ ssh adrian@measurable.ai',
      '[ok] connected · tenure: 2023 -> 2026',
      '$ cat role.txt',
      '> Software Engineer · AI-driven products & tooling',
    ],
  },
  {
    id: 'cove',
    period: '2022 — 2024',
    role: 'Founder',
    company: 'Cove Innovative Limited',
    icon: 'rocket',
    href: 'https://coveinnovative.com/',
    summary: 'Co-founded a product studio turning ideas into launched mobile & web apps.',
    tags: ['Founder', 'Flutter', '0 → 1'],
    terminal: [
      '$ git log --author=adrian cove-innovative',
      'commit 2024  ship: ideas -> real-world products',
      'commit 2023  feat: launch be friend ok? v1.0',
      'commit 2022  init: co-found Cove Innovative Ltd.',
    ],
  },
  {
    id: 'shopline',
    period: '2021 — 2022',
    role: 'Software Engineer',
    company: 'SHOPLINE',
    icon: 'store',
    href: 'https://shopline.com/',
    summary: 'Architected high-traffic storefront apps and public OPEN-API integrations.',
    tags: ['OPEN-API', 'Storefront', 'E-Commerce'],
    terminal: [
      '$ curl -s api.shopline.com/v1/adrian | jq',
      '{ "role": "Software Engineer", "years": "2021-2022", "built": ["OPEN-API", "storefront"] }',
    ],
  },
  {
    id: 'hkust',
    period: '2021',
    role: 'Computer Engineering Graduate',
    company: 'HKUST',
    icon: 'grad',
    summary: 'BEng in Computer Engineering · Best FYP Video Awardee (Unity VR).',
    tags: ['Computer Engineering', 'Unity VR', 'Best FYP Video'],
    terminal: [
      '$ ./graduate --school HKUST --major CPEG',
      '[ok] final year project: VR game (Unity)',
      '[ok] award: Best FYP Video (class of 2021)',
    ],
  },
  {
    id: 'paititi',
    period: '2020',
    role: 'Software Engineer Intern',
    company: 'Paititi',
    icon: 'mobile',
    summary: 'Built a responsive cross-platform iOS & Android app with Flutter.',
    tags: ['Flutter', 'Dart', 'Mobile'],
    terminal: [
      '$ flutter run --release',
      'Launching lib/main.dart on ios + android...',
      '[ok] responsive cross-platform mobile app (2020)',
    ],
  },
]

export type ProjectCategory = 'featured' | 'web' | 'vr-tools'

export interface Project {
  slug: string
  title: string
  kind: string
  category: ProjectCategory
  year: string
  presentation: 'phone' | 'browser' | 'vr' | 'installer'
  accent: string
  urlLabel: string
  ctaLabel: string
  href: string
  desc: string
  highlights: string[]
  tech: string[]
  image?: string
  previewMeta: string
}

export const PROJECTS: Project[] = [
  {
    slug: 'be-friend-ok',
    title: 'be friend ok?',
    kind: 'Featured',
    category: 'featured',
    year: '2023',
    presentation: 'phone',
    accent: '#ff8c6b',
    urlLabel: 'befriendok.com',
    ctaLabel: 'Visit app ↗',
    href: 'https://www.befriendok.com/',
    desc: 'An innovative dating app released in January 2023, built for real connections.',
    highlights: [
      'Built cross-platform mobile experience in Flutter & Dart with real-time Firebase backend.',
      'Designed playful activity cards and interest tags to spark genuine offline meetups.',
    ],
    tech: ['Flutter', 'Dart', 'Firebase'],
    image: `${BASE}img/projects/bfok.jpg`,
    previewMeta: 'Mobile App · Launched Jan 2023',
  },
  {
    slug: 'weed-out-wolves',
    title: 'Weed Out Wolves',
    kind: 'Featured',
    category: 'featured',
    year: '2023',
    presentation: 'browser',
    accent: '#d97bff',
    urlLabel: 'weedoutwolves.com',
    ctaLabel: 'Visit site ↗',
    href: 'https://www.weedoutwolves.com/',
    desc: 'Homepage for a board game and party room company located in Kwun Tong.',
    highlights: [
      'Interactive web homepage built with Flutter Web and deployed globally via Cloudflare.',
      'Showcases werewolf game rooms, self-service group matching, and instant booking.',
    ],
    tech: ['Flutter', 'Dart', 'Cloudflare'],
    image: `${BASE}img/projects/wolve.png`,
    previewMeta: 'Web Experience · Kwun Tong',
  },
  {
    slug: 'innate-fervor',
    title: 'Innate Fervor',
    kind: 'Freelance',
    category: 'web',
    year: '2022',
    presentation: 'browser',
    accent: '#5ee7ff',
    urlLabel: 'innatefervor.xyz',
    ctaLabel: 'Visit site ↗',
    href: 'https://www.innatefervor.xyz/',
    desc: 'A custom webpage crafted from scratch for a client with tailored interactions.',
    highlights: [
      'Hand-crafted responsive landing page built from scratch without off-the-shelf templates.',
      'Deployed and hosted on Google Cloud Platform with custom interactive animations.',
    ],
    tech: ['HTML/CSS', 'jQuery', 'GCP'],
    image: `${BASE}img/projects/if.png`,
    previewMeta: 'Client Website · Built from scratch',
  },
  {
    slug: 'fyp-vr',
    title: 'Final Year Project',
    kind: 'University',
    category: 'vr-tools',
    year: '2021',
    presentation: 'vr',
    accent: '#73ffa6',
    urlLabel: 'hkust.edu.hk/fyp/KWT3.mp4',
    ctaLabel: 'Watch VR demo ▶',
    href: 'https://cse.hkust.edu.hk/ug/fyp/posters/gallery/2020-2021/new/KWT3.mp4',
    desc: 'Best FYP Video Awardee at HKUST. An immersive VR game experience built with Unity.',
    highlights: [
      'Awarded Best Final Year Project Video in HKUST Computer Science & Engineering (2020–2021).',
      'Built custom 3D assets in Blender and interactive VR gameplay mechanics in Unity C#.',
    ],
    tech: ['Unity C#', 'Blender', 'VR'],
    previewMeta: 'Award Winner · Watch Demo Video',
  },
  {
    slug: 'mc-modpack',
    title: 'Minecraft Modpack Installer',
    kind: 'Tooling',
    category: 'vr-tools',
    year: '2020',
    presentation: 'installer',
    accent: '#ffd36b',
    urlLabel: 'github.com/adwonghk/minecraft-custom-modpack-installer',
    ctaLabel: 'View on GitHub ↗',
    href: 'https://github.com/adwonghk/minecraft-custom-modpack-installer',
    desc: 'Cross-platform desktop software that automates custom modpack installation for friends.',
    highlights: [
      'Replaced manual mod folder copying with a one-click Java Swing desktop utility.',
      'Automatically resolves .minecraft directories and syncs mod manifests across OSes.',
    ],
    tech: ['Java', 'Swing'],
    previewMeta: 'Open Source · Desktop Utility',
  },
]

export interface CatSupervisor {
  pid: number
  src: string
  status: string
}

export const CATS: CatSupervisor[] = [
  { pid: 1001, src: `${BASE}img/cats/1.jpg`, status: 'reviewing pull request with extreme skepticism' },
  { pid: 1002, src: `${BASE}img/cats/2.jpg`, status: 'napping directly on the mechanical keyboard' },
  { pid: 1003, src: `${BASE}img/cats/3.jpg`, status: 'auditing production deployment logs' },
  { pid: 1004, src: `${BASE}img/cats/4.jpg`, status: 'demanding snacks before standup' },
  { pid: 1005, src: `${BASE}img/cats/5.jpg`, status: 'supervising architecture decisions from a box' },
  { pid: 1006, src: `${BASE}img/cats/6.jpg`, status: 'chasing cursor across dual monitors' },
  { pid: 1007, src: `${BASE}img/cats/7.jpg`, status: 'blocking merge until chin scratches are delivered' },
  { pid: 1008, src: `${BASE}img/cats/8.jpg`, status: 'uptime 99.9% · currently loafing' },
]

// ─────────────────────────────────────────────────────────────
//  Scenes: what the interactive terminal shows per section.
// ─────────────────────────────────────────────────────────────

export interface SceneDef {
  title: string
  lines: string[]
}

export const SCENES: Record<string, SceneDef> = {
  about: {
    title: '~/about',
    lines: [
      '$ whoami',
      '> adrian wong (adwonghk)',
      '$ cat bio.txt',
      '- problem solver & full-stack engineer',
      '- HKUST Computer Engineering',
      '$ echo "$STATUS"',
      `[ok] ${PROFILE.status}`,
    ],
  },
  ...Object.fromEntries(
    EXPERIENCE.map((e) => [`exp-${e.id}`, { title: `~/experience/${e.id}`, lines: e.terminal }])
  ),
  projects: {
    title: '~/projects',
    lines: [
      '$ ls -la ~/projects',
      ...PROJECTS.map((p) => `drwxr-xr-x  ${p.slug.padEnd(16)} ${p.tech.join(' ').toLowerCase()}`),
      '# hover a project card to preview',
    ],
  },
  cats: {
    title: '~/home/supervisors',
    lines: [
      '$ ps aux | grep supervisor',
      'cat  99.9  supervising adrian',
      'cat  87.0  napping on the keyboard',
      'cat  42.0  blocking production merges',
      '# click any supervisor to inspect',
    ],
  },
  contact: {
    title: '~/contact',
    lines: [
      '$ ./say-hello.sh',
      `> mail   : ${PROFILE.email}`,
      `> github : github.com/${PROFILE.handle}`,
      `> status : ${PROFILE.status}`,
      '[ok] type "email" to copy, or "help" for commands',
    ],
  },
}

export const SECTIONS = [
  { id: 'about', index: '00', label: 'About' },
  { id: 'experience', index: '01', label: 'Experience' },
  { id: 'projects', index: '02', label: 'Projects' },
  { id: 'cats', index: '03', label: 'Cats' },
  { id: 'contact', index: '04', label: 'Contact' },
] as const
