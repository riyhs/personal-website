export type ProjectDemo = 'digit' | 'taskbar'

export type Project = {
  slug: string
  title: string
  description: string
  year: string
  platform: string
  role?: string
  thumbnail: string
  stack: string[]
  links: { label: string; href: string }[]
  highlights?: string[]
  demo?: ProjectDemo
  featured?: boolean
}

// Shared by a project's thumbnail and its case-study hero, so the router's view transition
// morphs one into the other
export const projectShotTransition = (slug: string) => `project-shot-${slug}`

export const spotlightProjects: Project[] = [
  {
    slug: 'taskbar-stats',
    title: 'Taskbar Stats',
    description:
      'A Windows system monitor that lives inside the taskbar. CPU, GPU, memory, disk, and network in one compact strip, with a detail panel for a Pomodoro timer, task list, and appearance controls.',
    year: '2026',
    platform: 'Desktop',
    thumbnail: '/img/projects/TaskbarStats.webp',
    stack: ['Rust', 'Win32', 'Direct2D'],
    demo: 'taskbar',
    featured: true,
    links: [
      { label: 'GitHub', href: 'https://github.com/riyhs/taskbar-stats' },
      { label: 'Download', href: 'https://github.com/riyhs/taskbar-stats/releases/latest' },
    ],
    highlights: [
      'Lives inside the taskbar: CPU, GPU, memory, disk, and network in one compact strip that snaps into a free taskbar gap.',
      'Built on raw Win32 and Direct2D/DirectWrite with no UI framework — one executable, no administrator rights.',
      'Detail panel with Overview cards, a Pomodoro timer, a todo list, six themes, and three surface styles.',
      'Local only: no telemetry, no drivers, and no network listener.',
    ],
  },
  {
    slug: 'herdr-mods',
    title: 'Herdr Mods',
    description:
      'Two community mods for Herdr: a status bar that follows the active machine’s CPU, memory, disk, and ping, and a tool rail that opens panels in a side dock and remembers each space’s layout.',
    year: '2026',
    platform: 'Desktop',
    thumbnail: '/img/projects/HerdrMods.webp',
    stack: ['JavaScript', 'SVG', 'Herdr'],
    links: [
      { label: 'Bottom Bar Stats GitHub', href: 'https://github.com/riyhs/herdr-bottom-bar-stats' },
      { label: 'Tool Rail GitHub', href: 'https://github.com/riyhs/herdr-tool-rail' },
    ],
    highlights: [
      'Bottom Bar Stats: a 28px line with CPU, memory, disk, and ping that follows the active machine and turns amber at 75% and red at 90%.',
      'Tool Rail: a 40px icon stripe with independent top and bottom dock slots, drag-to-reorder icons, and per-space arrangements.',
      'Apache-2.0. Installed by handing the repo URL to the agent inside Herdr; mods disappear from the rail when switched off.',
    ],
  },
  {
    slug: 'semhas-notifier',
    title: 'Semhas Notifier',
    description:
      'Emails subscribers the moment a new thesis-defense schedule is posted, so nobody has to refresh the page by hand. Signup was hardened with CAPTCHA and rate limits after a mass-signup attack.',
    year: '2025',
    platform: 'Web',
    thumbnail: '/img/projects/SemhasNotifier.webp',
    stack: ['Python', 'Flask', 'SQLite', 'Docker'],
    links: [
      { label: 'Live site', href: 'https://semhas-notifier.riyaldi.dev' },
      { label: 'GitHub', href: 'https://github.com/riyhs/semhas-notifier' },
    ],
    highlights: [
      'Scrapes the schedule page every hour and only emails subscribers when a new slot appears.',
      'One-click unsubscribe with signed tokens; HTML and plain-text emails over SMTP.',
      'Flask + SQLite on Gunicorn, containerized with Docker.',
      'Hardened after a mass-signup attack: CAPTCHA on signup and rate limiting.',
    ],
  },
  {
    slug: 'digital-attendance',
    title: 'Digital Attendance',
    description:
      'A college group project: a role-based attendance system with a React 19 and TanStack Router front end, a Go (Gin) API, MariaDB, and Docker Compose behind nginx.',
    year: '2025',
    platform: 'Web',
    thumbnail: '/img/projects/DigitalAttendance.webp',
    stack: ['React', 'TanStack Router', 'Go', 'MariaDB', 'Docker'],
    links: [
      { label: 'GitHub', href: 'https://github.com/riyhs/digital-attendance-app' },
    ],
    highlights: [
      'Four roles — employee, supervisor, manager, admin — each with its own guards, views, and permissions.',
      'Check-in with a photo and office geofence; leave requests with an attachment; supervisor and manager validation workflows.',
      'Go API with JWT auth, GORM, Swagger docs, Excel exports, and cron jobs for absent marking and clock-in reminders.',
      'Docker Compose brings up a health-checked MariaDB, the API, the frontend, and nginx together.',
    ],
  },
  {
    slug: 'nutrivision',
    title: 'NutriVision Android App',
    description:
      'Native Android application built with Kotlin. Applied intermediate mobile development principles to create a seamless user experience.',
    year: '2025',
    platform: 'Android',
    thumbnail: '/img/projects/NutriVision.webp',
    stack: ['Kotlin', 'Android', 'Jetpack Compose', 'Firebase'],
    featured: true,
    links: [
      { label: 'GitHub', href: 'https://github.com/riyhs/nutrivision' },
    ],
  },
  {
    slug: 'bangkit-ml-capstone',
    title: 'Bangkit Machine Learning Capstone',
    description:
      'Selected as Google Bangkit Academy cohorts (10% Acceptance Rate). Developed a TensorFlow model for real-world application, collaborating with a cross-university team.',
    year: '2024',
    platform: 'Machine Learning',
    thumbnail: '/img/projects/AritmaPlay.webp',
    stack: ['Python', 'TensorFlow', 'Flask'],
    demo: 'digit',
    featured: true,
    links: [
      { label: 'Project GitHub', href: 'https://github.com/AritmaPlay' },
      { label: 'Model API GitHub', href: 'https://github.com/AritmaPlay/aritmaplay-ml-api' },
    ],
  },
  {
    slug: 'pingfest-2023',
    title: 'P!NGFEST 2023 Platform',
    description:
      'Led the web team and managed VPS infrastructure to support a national competitive programming event. Delivered 100% uptime for 70+ competing teams.',
    year: '2023',
    platform: 'Web',
    role: 'Lead of Website Development',
    thumbnail: '/img/projects/Pingfest.webp',
    stack: ['React', 'Laravel', 'DevOps'],
    featured: true,
    links: [
      { label: 'Frontend GitHub', href: 'https://github.com/riyhs/pingfest-fe' },
      { label: 'Backend GitHub', href: 'https://github.com/riyhs/pingfest-be' },
    ],
    highlights: [
      'Managed VPS infrastructure ensuring 100% uptime for 70+ competing teams.',
      'Led a team of 4 developers to align technical delivery with event goals.',
    ],
  },
]

export const featuredProjects = spotlightProjects.filter((project) => project.featured)
