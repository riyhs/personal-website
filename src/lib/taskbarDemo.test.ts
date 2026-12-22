import { describe, expect, it } from 'vitest'

import {
  DEFAULT_APPEARANCE,
  DEFAULT_SETTINGS,
  INITIAL_TASKBAR_SAMPLE,
  INITIAL_TODO_TASKS,
  TASKBAR_OFFSET_LIMIT,
  TODO_MAX_TASKS,
  TODO_PAGE_SIZE,
  adjustOffset,
  createPomodoroState,
  diskDisplay,
  formatClock,
  formatRate,
  formatTemp,
  memoryDisplay,
  memoryPct,
  nextTaskbarSample,
  phaseLength,
  pomodoroReset,
  pomodoroSetBreak,
  pomodoroSetFocus,
  pomodoroSkip,
  pomodoroStatusLabel,
  pomodoroTick,
  pomodoroToggle,
  temperatureLevel,
  todoAdd,
  todoClearCompleted,
  todoOpenCount,
  todoPage,
  todoPageCount,
  todoRemove,
  todoToggle,
  utilizationLevel,
} from './taskbarDemo'

describe('taskbar thresholds', () => {
  it('matches the app utilization thresholds (85 warning, 95 bad)', () => {
    expect(utilizationLevel(0)).toBe('normal')
    expect(utilizationLevel(84)).toBe('normal')
    expect(utilizationLevel(85)).toBe('warning')
    expect(utilizationLevel(94)).toBe('warning')
    expect(utilizationLevel(95)).toBe('danger')
  })

  it('matches the app temperature thresholds (80 warning, 90 bad)', () => {
    expect(temperatureLevel(null)).toBe('normal')
    expect(temperatureLevel(79)).toBe('normal')
    expect(temperatureLevel(80)).toBe('warning')
    expect(temperatureLevel(89)).toBe('warning')
    expect(temperatureLevel(90)).toBe('danger')
  })
})

describe('taskbar sample formatting', () => {
  it('starts from the README sample machine', () => {
    expect(memoryPct(INITIAL_TASKBAR_SAMPLE)).toBe(77)
    expect(utilizationLevel(INITIAL_TASKBAR_SAMPLE.disk.usedPct)).toBe('warning')
    expect(memoryDisplay(INITIAL_TASKBAR_SAMPLE, 'pct')).toEqual({
      value: '77%',
      sub: '12.2G of 15.8G',
    })
    expect(memoryDisplay(INITIAL_TASKBAR_SAMPLE, 'gb')).toEqual({
      value: '12.2G',
      sub: 'of 15.8G',
    })
    expect(diskDisplay(INITIAL_TASKBAR_SAMPLE, 'pct')).toEqual({
      value: '87%',
      sub: '103G free · 53°C',
    })
    expect(diskDisplay(INITIAL_TASKBAR_SAMPLE, 'gb')).toEqual({
      value: '103G',
      sub: 'free · 53°C',
    })
  })

  it('formats temperatures and triggers rates the way the app does', () => {
    expect(formatTemp(null)).toBe('--')
    expect(formatTemp(null, '--°')).toBe('--°')
    expect(formatTemp(51)).toBe('51°')
    expect(formatRate(0)).toBe('0B')
    expect(formatRate(0.4)).toBe('400B')
    expect(formatRate(3.3)).toBe('3.3K')
    expect(formatRate(1234)).toBe('1.2M')
  })

  it('keeps samples in range across many ticks', () => {
    let seed = 7
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed / 2147483648
    }
    let sample = INITIAL_TASKBAR_SAMPLE
    for (let index = 0; index < 200; index += 1) {
      sample = nextTaskbarSample(sample, random)
      expect(sample.cpu.loadPct).toBeGreaterThanOrEqual(6)
      expect(sample.cpu.loadPct).toBeLessThanOrEqual(96)
      expect(sample.memory.usedGb).toBeGreaterThan(0)
      expect(sample.memory.usedGb).toBeLessThan(sample.memory.totalGb)
      expect(sample.disk.usedPct).toBeGreaterThanOrEqual(55)
      expect(sample.disk.usedPct).toBeLessThanOrEqual(97)
      expect(sample.net.downKb).toBeGreaterThan(0)
      for (const gpu of sample.gpus) {
        expect(gpu.loadPct).toBeGreaterThanOrEqual(0)
        expect(gpu.loadPct).toBeLessThanOrEqual(96)
      }
    }
  })

  it('returns the same reading when the random draw is neutral', () => {
    expect(nextTaskbarSample(INITIAL_TASKBAR_SAMPLE, () => 0.5)).toEqual(INITIAL_TASKBAR_SAMPLE)
  })

  it('clamps the offset in 2 DIP steps', () => {
    expect(adjustOffset(0, 1)).toBe(2)
    expect(adjustOffset(0, -1)).toBe(-2)
    expect(adjustOffset(TASKBAR_OFFSET_LIMIT, 1)).toBe(TASKBAR_OFFSET_LIMIT)
    expect(adjustOffset(-TASKBAR_OFFSET_LIMIT, -1)).toBe(-TASKBAR_OFFSET_LIMIT)
  })

  it('ships defaults for settings and appearance', () => {
    expect(DEFAULT_SETTINGS.refreshMs).toBe(1000)
    expect(DEFAULT_SETTINGS.position).toBe('left')
    expect(DEFAULT_SETTINGS.offset).toBe(0)
    expect(DEFAULT_APPEARANCE).toMatchObject({
      theme: 'dark',
      style: 'solid',
      textSize: 'normal',
      stripStyle: 'match',
    })
  })
})

describe('pomodoro state', () => {
  it('starts as a paused 25 minute focus session', () => {
    const state = createPomodoroState()
    expect(state).toMatchObject({ phase: 'focus', running: false, remainingSec: 1500, completed: 0 })
    expect(formatClock(state.remainingSec)).toBe('25:00')
    expect(pomodoroStatusLabel(state)).toBe('Ready when you are')
  })

  it('counts down only while running', () => {
    const paused = createPomodoroState()
    expect(pomodoroTick(paused)).toBe(paused)

    let state = pomodoroToggle(paused)
    expect(state.running).toBe(true)
    expect(pomodoroStatusLabel(state)).toBe('Focusing')
    state = pomodoroTick(state)
    expect(state.remainingSec).toBe(1499)
    expect(formatClock(state.remainingSec)).toBe('24:59')
  })

  it('starts the break automatically and counts the finished focus session', () => {
    const finishing = { ...createPomodoroState(), running: true, remainingSec: 1 }
    const breakState = pomodoroTick(finishing)
    expect(breakState).toMatchObject({
      phase: 'break',
      running: true,
      remainingSec: 300,
      completed: 1,
    })
    expect(pomodoroStatusLabel(breakState)).toBe('On a break')

    const focusAgain = pomodoroTick({ ...breakState, remainingSec: 1 })
    expect(focusAgain).toMatchObject({
      phase: 'focus',
      running: false,
      remainingSec: 1500,
      completed: 1,
    })
    expect(pomodoroStatusLabel(focusAgain)).toBe('Ready when you are')
  })

  it('resets, skips, and changes presets without counting a skipped session', () => {
    let state = { ...createPomodoroState(), running: true, remainingSec: 40 }
    state = pomodoroSkip(state)
    expect(state).toMatchObject({ phase: 'break', running: true, remainingSec: 300, completed: 0 })

    state = pomodoroReset(state)
    expect(state).toMatchObject({ phase: 'focus', running: false, remainingSec: 1500 })

    state = pomodoroSetFocus(state, 50)
    expect(state.focusMin).toBe(50)
    expect(phaseLength(state)).toBe(3000)
    expect(state.remainingSec).toBe(3000)

    state = pomodoroSkip(state)
    state = pomodoroSetBreak(state, 10)
    expect(state.phase).toBe('break')
    expect(state.remainingSec).toBe(600)
    expect(state.focusMin).toBe(50)
  })

  it('keeps the running countdown when a preset changes mid-session', () => {
    const running = { ...createPomodoroState(), running: true, remainingSec: 700 }
    const next = pomodoroSetFocus(running, 50)
    expect(next.focusMin).toBe(50)
    expect(next.remainingSec).toBe(700)
  })
})

describe('todo list', () => {
  it('adds trimmed tasks, ignores empty text, and caps at 20', () => {
    expect(todoAdd(INITIAL_TODO_TASKS, 9, '   ')).toBe(INITIAL_TODO_TASKS)
    const added = todoAdd(INITIAL_TODO_TASKS, 9, '  Write notes  ')
    expect(added).toHaveLength(4)
    expect(added[3]).toEqual({ id: 9, text: 'Write notes', done: false })

    const tasks = Array.from({ length: TODO_MAX_TASKS }, (_, index) => ({
      id: index + 1,
      text: `Task ${index + 1}`,
      done: false,
    }))
    expect(todoAdd(tasks, 99, 'One more')).toBe(tasks)
  })

  it('toggles, removes, and clears completed tasks', () => {
    let tasks = todoToggle(INITIAL_TODO_TASKS, 1)
    expect(tasks.find((task) => task.id === 1)?.done).toBe(true)
    expect(todoOpenCount(tasks)).toBe(1)

    tasks = todoRemove(tasks, 2)
    expect(tasks.map((task) => task.id)).toEqual([1, 3])

    tasks = todoClearCompleted(tasks)
    expect(tasks).toEqual([])
  })

  it('pages five tasks at a time and clamps the page index', () => {
    expect(todoOpenCount(INITIAL_TODO_TASKS)).toBe(2)
    expect(todoPageCount(INITIAL_TODO_TASKS)).toBe(1)
    expect(todoPage(INITIAL_TODO_TASKS, 0).items).toHaveLength(3)

    const tasks = Array.from({ length: 7 }, (_, index) => ({
      id: index + 1,
      text: `Task ${index + 1}`,
      done: false,
    }))
    expect(TODO_PAGE_SIZE).toBe(5)
    expect(todoPageCount(tasks)).toBe(2)
    const second = todoPage(tasks, 1)
    expect(second.page).toBe(1)
    expect(second.items.map((task) => task.id)).toEqual([6, 7])
    const clamped = todoPage(tasks, 9)
    expect(clamped.page).toBe(1)
    expect(clamped.items.map((task) => task.id)).toEqual([6, 7])
  })
})
