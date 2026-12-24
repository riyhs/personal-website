export type ProjectDemo = 'digit' | 'taskbar'

export type ProjectLink = {
  label: string
  href: string
  primary?: boolean
}

export type ProjectWriteup = {
  label: string
  slug: string
}

export type ProjectHighlight = {
  title: string
  text: string
}

export type ProjectMod = {
  name: string
  summary: string
  image: string
  imageAlt: string
  details: ProjectHighlight[]
}

export type Project = {
  slug: string
  title: string
  description: string
  year: string
  platform: string
  role?: string
  thumbnail: string
  stack: string[]
  links: ProjectLink[]
  writeup?: ProjectWriteup
  highlights?: ProjectHighlight[]
  mods?: ProjectMod[]
  modsNote?: string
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
      {
        label: 'Download',
        href: 'https://github.com/riyhs/taskbar-stats/releases/latest',
        primary: true,
      },
      { label: 'GitHub', href: 'https://github.com/riyhs/taskbar-stats' },
    ],
    highlights: [
      {
        title: 'Lives inside the taskbar',
        text: 'CPU, GPU, memory, disk, and network in one compact strip that snaps into a free taskbar gap.',
      },
      {
        title: 'Built on raw Win32',
        text: 'Direct2D and DirectWrite with no UI framework — one executable and no administrator rights.',
      },
      {
        title: 'A fuller control panel',
        text: 'Overview cards, a Pomodoro timer, a todo list, six themes, and three surface styles.',
      },
      {
        title: 'Local only',
        text: 'No telemetry, no drivers, and no network listener.',
      },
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
    mods: [
      {
        name: 'Bottom bar stats',
        summary:
          'A 28px status row that shows the active machine’s CPU, memory, disk, and ping in one line.',
        image: '/img/projects/herdr-bottom-bar-stats.webp',
        imageAlt:
          'Bottom bar stats preview showing the CPU, memory, disk, and ping bar inside a Herdr workspace',
        details: [
          {
            title: 'Follows the active space',
            text: 'Switching spaces re-probes the active machine and swaps the numbers without changing the layout; local spaces show “This computer”.',
          },
          {
            title: 'Colour-coded thresholds',
            text: 'CPU, memory, and disk turn amber at 75% and red at 90%; ping turns amber at 100ms and red at 250ms.',
          },
          {
            title: 'Live every few seconds',
            text: 'Stats refresh every 2 seconds and ping every 5 seconds. Tooltips explain each value, plus loading, offline, and probe-error states.',
          },
          {
            title: 'Cross-platform probes',
            text: 'Shell probes cover Windows, macOS, and Linux; remote machines go through Herdr, with a round-trip fallback when a direct ping fails.',
          },
        ],
      },
      {
        name: 'Tool rail',
        summary:
          'A 40px icon rail on the right edge that opens panels in a two-slot side dock.',
        image: '/img/projects/herdr-tool-rail.webp',
        imageAlt:
          'Tool rail preview showing the icon stripe and docked Mods and Files panels in a Herdr workspace',
        details: [
          {
            title: 'Two panels at once',
            text: 'The top and bottom groups drive independent dock slots, so Mods can stay open above Files; clicking an open icon closes only its slot.',
          },
          {
            title: 'Drag to arrange',
            text: 'Reorder icons or move one between the top and bottom groups. Each space remembers its own arrangement and open panels.',
          },
          {
            title: 'Mod-aware icons',
            text: 'Switching a mod off in the Mods menu hides its icon and closes its panel. The Settings icon shows a dot when a Herdr update is ready.',
          },
          {
            title: 'Nine bundled icons',
            text: 'Files, Changes, Mods, Graph, Insights, Machine, Notes, Servers, and Settings. Graph, Servers, Insights, and Notes open community mods installed separately.',
          },
        ],
      },
    ],
    modsNote:
      'Both mods are Apache-2.0 and install by handing the repo URL to the agent inside Herdr. Bottom Bar Stats needs a 28px status row; Tool Rail needs a 40px rail block and the dock ids.',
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
      { label: 'Live site', href: 'https://semhas-notifier.riyaldi.dev', primary: true },
      { label: 'GitHub', href: 'https://github.com/riyhs/semhas-notifier' },
    ],
    writeup: { label: 'Incident write-up', slug: 'semhas-notifier-incident' },
    highlights: [
      {
        title: 'Checks every hour',
        text: 'Scrapes the schedule page and only emails subscribers when a new slot appears.',
      },
      {
        title: 'One-click unsubscribe',
        text: 'Signed tokens and both HTML and plain-text emails over SMTP.',
      },
      {
        title: 'Small deployment',
        text: 'Flask and SQLite on Gunicorn, containerized with Docker.',
      },
      {
        title: 'Hardened after abuse',
        text: 'CAPTCHA on signup and rate limiting after a mass-signup attack.',
      },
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
      {
        title: 'Four roles, separate permissions',
        text: 'Employee, supervisor, manager, and admin each get their own guards, views, and permissions.',
      },
      {
        title: 'Attendance tied to a place',
        text: 'Photo check-in with an office geofence, leave requests with attachments, and supervisor and manager validation.',
      },
      {
        title: 'Go API with scheduled work',
        text: 'JWT auth, GORM, Swagger docs, Excel exports, and cron jobs for absent marking and clock-in reminders.',
      },
      {
        title: 'One Compose stack',
        text: 'A health-checked MariaDB, the API, the frontend, and nginx come up together.',
      },
    ],
  },
  {
    slug: 'nutrivision',
    title: 'NutriVision Android App',
    description:
      'An Android food scanner that reads a product barcode and pulls its ingredients and nutrition from Open Food Facts, with scan history, a BMI calculator, and Firebase sync.',
    year: '2025',
    platform: 'Android',
    thumbnail: '/img/projects/NutriVision.webp',
    stack: ['Kotlin', 'Android', 'Jetpack Compose', 'Firebase'],
    featured: true,
    links: [
      { label: 'GitHub', href: 'https://github.com/riyhs/nutrivision' },
    ],
    highlights: [
      {
        title: 'Scan a barcode',
        text: 'The phone camera reads a product barcode and fetches its name, image, brand, ingredients, and full nutrition breakdown from Open Food Facts.',
      },
      {
        title: 'History and BMI',
        text: 'Previously scanned products stay in a local history, and a built-in BMI calculator returns nutrition tips based on the result.',
      },
      {
        title: 'Firebase account sync',
        text: 'Firebase Authentication handles sign-up and login; Firestore stores profile and BMI data, and Cloudinary hosts profile images.',
      },
      {
        title: 'Compose, Hilt, Room',
        text: 'Jetpack Compose UI with Hilt, Retrofit 2, Room, Coroutines, and Compose Navigation, following MVVM and Clean Architecture.',
      },
    ],
  },
  {
    slug: 'bangkit-ml-capstone',
    title: 'Bangkit Machine Learning Capstone',
    description:
      'Selected for the Google Bangkit Academy cohort (10% acceptance rate). Built a TensorFlow digit-recognition model with a cross-university team and served it through a Flask API.',
    year: '2024',
    platform: 'Machine Learning',
    thumbnail: '/img/projects/AritmaPlay.webp',
    stack: ['Python', 'TensorFlow', 'Flask'],
    demo: 'digit',
    featured: true,
    links: [
      {
        label: 'Project GitHub',
        href: 'https://github.com/AritmaPlay',
        primary: true,
      },
      { label: 'Model API GitHub', href: 'https://github.com/AritmaPlay/aritmaplay-ml-api' },
    ],
    highlights: [
      {
        title: 'Digit recognition',
        text: 'A TensorFlow CNN classifies handwritten digits 0–9 and returns a probability for each digit.',
      },
      {
        title: 'Flask prediction API',
        text: 'A POST /predict endpoint accepts an image and returns the predicted digit with its probabilities.',
      },
      {
        title: 'Runs in the browser',
        text: 'The saved model scored 97.89% on the capstone test split and runs here on the same 20,954 weights, with no upload.',
      },
      {
        title: 'Cross-university team',
        text: 'Built with teammates from different universities through the Bangkit capstone program.',
      },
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
      {
        title: '100% uptime',
        text: 'Managed VPS infrastructure for 70+ competing teams throughout the event.',
      },
      {
        title: 'Led four developers',
        text: 'Aligned frontend and backend delivery with the event’s goals.',
      },
    ],
  },
]

export const featuredProjects = spotlightProjects.filter((project) => project.featured)
