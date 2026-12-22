export const TASKBAR_ACCENT_DEFAULT = '#5B9CFF'

export const TASKBAR_ACCENTS = [
  { value: '#5B9CFF', name: 'Blue' },
  { value: '#4ADE80', name: 'Green' },
  { value: '#F5A524', name: 'Amber' },
  { value: '#F472B6', name: 'Pink' },
  { value: '#A78BFA', name: 'Violet' },
  { value: '#22D3EE', name: 'Cyan' },
] as const

export type TaskbarTheme = 'system' | 'dark' | 'light' | 'amoled' | 'slate' | 'sand'
export type TaskbarSurface = 'solid' | 'blur' | 'clear'
export type TaskbarStripSurface = 'match' | 'solid' | 'plain'
export type TaskbarTextSize = 'compact' | 'normal' | 'large'
export type TaskbarMetricLevel = 'normal' | 'warning' | 'danger'

export type TaskbarSettings = {
  position: 'left' | 'right'
  offset: number
  memoryMode: 'gb' | 'pct'
  diskMode: 'gb' | 'pct'
  refreshMs: 500 | 1000 | 2000
  hoverDelayMs: 0 | 150 | 220 | 400
  widgets: { cpu: boolean; mem: boolean; disk: boolean; net: boolean }
  gpus: { iris: boolean; mx350: boolean }
}

export type TaskbarAppearance = {
  theme: TaskbarTheme
  style: TaskbarSurface
  accent: string
  textSize: TaskbarTextSize
  stripStyle: TaskbarStripSurface
}

export const DEFAULT_SETTINGS: TaskbarSettings = {
  position: 'left',
  offset: 0,
  memoryMode: 'pct',
  diskMode: 'pct',
  refreshMs: 1000,
  hoverDelayMs: 220,
  widgets: { cpu: true, mem: true, disk: true, net: true },
  gpus: { iris: true, mx350: true },
}

export const DEFAULT_APPEARANCE: TaskbarAppearance = {
  theme: 'dark',
  style: 'solid',
  accent: TASKBAR_ACCENT_DEFAULT,
  textSize: 'normal',
  stripStyle: 'match',
}

export const TASKBAR_OFFSET_LIMIT = 40

export function adjustOffset(offset: number, direction: -1 | 1) {
  return clamp(offset + direction * 2, -TASKBAR_OFFSET_LIMIT, TASKBAR_OFFSET_LIMIT)
}

export type TaskbarGpuSample = {
  id: 'iris' | 'mx350'
  name: string
  loadPct: number
  tempC: number | null
}

export type TaskbarSample = {
  cpu: { loadPct: number; tempC: number | null; threads: number }
  memory: { usedGb: number; totalGb: number }
  disk: { usedPct: number; freeGb: number; tempC: number }
  gpus: TaskbarGpuSample[]
  net: { downKb: number; upKb: number }
}

// Mirrors the sample machine in the README screenshots: 8 threads, 15.8 GB,
// Iris Plus + MX350, 61% CPU and an amber 87% disk.
export const INITIAL_TASKBAR_SAMPLE: TaskbarSample = {
  cpu: { loadPct: 61, tempC: null, threads: 8 },
  memory: { usedGb: 12.2, totalGb: 15.8 },
  disk: { usedPct: 87, freeGb: 103, tempC: 53 },
  gpus: [
    { id: 'iris', name: 'Iris Plus', loadPct: 3, tempC: null },
    { id: 'mx350', name: 'MX350', loadPct: 0, tempC: 51 },
  ],
  net: { downKb: 3.3, upKb: 1.9 },
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

function jitter(previous: number, spread: number, min: number, max: number, random: () => number) {
  return clamp(previous + (random() * 2 - 1) * spread, min, max)
}

export function nextTaskbarSample(
  previous: TaskbarSample,
  random: () => number = Math.random,
): TaskbarSample {
  const memoryUsed = round1(
    jitter(previous.memory.usedGb, 0.4, 3, previous.memory.totalGb - 0.6, random),
  )

  return {
    cpu: {
      ...previous.cpu,
      loadPct: Math.round(jitter(previous.cpu.loadPct, 7, 6, 96, random)),
    },
    memory: { ...previous.memory, usedGb: memoryUsed },
    disk: {
      ...previous.disk,
      usedPct: Math.round(jitter(previous.disk.usedPct, 0.8, 55, 97, random)),
      freeGb: Math.round(jitter(previous.disk.freeGb, 1.5, 36, 220, random)),
    },
    gpus: previous.gpus.map((gpu) => {
      const spread = gpu.id === 'mx350' && random() > 0.86 ? 24 : 4
      return {
        ...gpu,
        loadPct: Math.round(jitter(gpu.loadPct, spread, 0, 96, random)),
      }
    }),
    net: {
      downKb: round1(jitter(previous.net.downKb, 2.4, 0.2, 40, random)),
      upKb: round1(jitter(previous.net.upKb, 1.1, 0.1, 12, random)),
    },
  }
}

export function memoryPct(sample: TaskbarSample) {
  return Math.round((sample.memory.usedGb / sample.memory.totalGb) * 100)
}

export function utilizationLevel(pct: number): TaskbarMetricLevel {
  if (pct >= 95) return 'danger'
  if (pct >= 85) return 'warning'
  return 'normal'
}

export function temperatureLevel(celsius: number | null): TaskbarMetricLevel {
  if (celsius === null) return 'normal'
  if (celsius >= 90) return 'danger'
  if (celsius >= 80) return 'warning'
  return 'normal'
}

export function formatTemp(celsius: number | null, missing = '--') {
  return celsius === null ? missing : `${celsius}°`
}

export function formatRate(kb: number) {
  if (kb <= 0) return '0B'
  if (kb >= 1000) return `${round1(kb / 1000)}M`
  if (kb < 1) return `${Math.round(kb * 1000)}B`
  return `${round1(kb)}K`
}

export function memoryDisplay(sample: TaskbarSample, mode: TaskbarSettings['memoryMode']) {
  const pct = memoryPct(sample)
  const used = sample.memory.usedGb.toFixed(1)
  const total = sample.memory.totalGb.toFixed(1)
  return mode === 'gb'
    ? { value: `${used}G`, sub: `of ${total}G` }
    : { value: `${pct}%`, sub: `${used}G of ${total}G` }
}

export function diskDisplay(sample: TaskbarSample, mode: TaskbarSettings['diskMode']) {
  const { usedPct, freeGb, tempC } = sample.disk
  return mode === 'gb'
    ? { value: `${freeGb}G`, sub: `free · ${tempC}°C` }
    : { value: `${usedPct}%`, sub: `${freeGb}G free · ${tempC}°C` }
}

// ---------------------------------------------------------------- Pomodoro

export type PomodoroPhase = 'focus' | 'break'

export type PomodoroState = {
  phase: PomodoroPhase
  running: boolean
  remainingSec: number
  focusMin: 25 | 50
  breakMin: 5 | 10
  completed: number
}

export const POMODORO_FOCUS_PRESETS = [25, 50] as const
export const POMODORO_BREAK_PRESETS = [5, 10] as const

export function createPomodoroState(): PomodoroState {
  return {
    phase: 'focus',
    running: false,
    remainingSec: 25 * 60,
    focusMin: 25,
    breakMin: 5,
    completed: 0,
  }
}

export function phaseLength(state: PomodoroState, phase: PomodoroPhase = state.phase) {
  return (phase === 'focus' ? state.focusMin : state.breakMin) * 60
}

export function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function pomodoroToggle(state: PomodoroState): PomodoroState {
  return { ...state, running: !state.running }
}

export function pomodoroReset(state: PomodoroState): PomodoroState {
  return { ...state, phase: 'focus', running: false, remainingSec: state.focusMin * 60 }
}

export function pomodoroSkip(state: PomodoroState): PomodoroState {
  const phase: PomodoroPhase = state.phase === 'focus' ? 'break' : 'focus'
  return { ...state, phase, remainingSec: phaseLength(state, phase) }
}

export function pomodoroTick(state: PomodoroState): PomodoroState {
  if (!state.running) return state
  if (state.remainingSec > 1) {
    return { ...state, remainingSec: state.remainingSec - 1 }
  }
  if (state.phase === 'focus') {
    // The break starts automatically; the focus session counts as completed.
    return {
      ...state,
      phase: 'break',
      running: true,
      remainingSec: state.breakMin * 60,
      completed: state.completed + 1,
    }
  }
  return {
    ...state,
    phase: 'focus',
    running: false,
    remainingSec: state.focusMin * 60,
  }
}

export function pomodoroSetFocus(state: PomodoroState, focusMin: 25 | 50): PomodoroState {
  const next = { ...state, focusMin }
  return next.phase === 'focus' && !next.running ? { ...next, remainingSec: focusMin * 60 } : next
}

export function pomodoroSetBreak(state: PomodoroState, breakMin: 5 | 10): PomodoroState {
  const next = { ...state, breakMin }
  return next.phase === 'break' && !next.running ? { ...next, remainingSec: breakMin * 60 } : next
}

export function pomodoroStatusLabel(state: PomodoroState) {
  if (state.running) return state.phase === 'focus' ? 'Focusing' : 'On a break'
  if (state.remainingSec === phaseLength(state)) {
    return state.phase === 'focus' ? 'Ready when you are' : 'Break ready'
  }
  return 'Paused'
}

// -------------------------------------------------------------------- Todo

export type TodoTask = { id: number; text: string; done: boolean }

export const TODO_MAX_TASKS = 20
export const TODO_PAGE_SIZE = 5

export const INITIAL_TODO_TASKS: TodoTask[] = [
  { id: 1, text: 'Ship release', done: false },
  { id: 2, text: 'Review pull request', done: false },
  { id: 3, text: 'Update changelog', done: true },
]

export function todoAdd(tasks: TodoTask[], id: number, text: string): TodoTask[] {
  const trimmed = text.trim()
  if (!trimmed || tasks.length >= TODO_MAX_TASKS) return tasks
  return [...tasks, { id, text: trimmed, done: false }]
}

export function todoToggle(tasks: TodoTask[], id: number): TodoTask[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
}

export function todoRemove(tasks: TodoTask[], id: number): TodoTask[] {
  return tasks.filter((task) => task.id !== id)
}

export function todoClearCompleted(tasks: TodoTask[]): TodoTask[] {
  return tasks.filter((task) => !task.done)
}

export function todoOpenCount(tasks: TodoTask[]) {
  return tasks.filter((task) => !task.done).length
}

export function todoPageCount(tasks: TodoTask[]) {
  return Math.max(1, Math.ceil(tasks.length / TODO_PAGE_SIZE))
}

export function todoPage(tasks: TodoTask[], page: number) {
  const pageCount = todoPageCount(tasks)
  const current = Math.min(Math.max(page, 0), pageCount - 1)
  return {
    items: tasks.slice(current * TODO_PAGE_SIZE, (current + 1) * TODO_PAGE_SIZE),
    page: current,
    pageCount,
  }
}
