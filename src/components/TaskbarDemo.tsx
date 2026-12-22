import { useEffect, useRef, useState } from 'react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
} from 'react'

import { useTheme } from './ThemeProvider'
import {
  DEFAULT_APPEARANCE,
  DEFAULT_SETTINGS,
  INITIAL_TASKBAR_SAMPLE,
  INITIAL_TODO_TASKS,
  POMODORO_BREAK_PRESETS,
  POMODORO_FOCUS_PRESETS,
  TASKBAR_ACCENTS,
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
  todoAdd,
  todoClearCompleted,
  todoOpenCount,
  todoPage,
  todoRemove,
  todoToggle,
  utilizationLevel,
} from '../lib/taskbarDemo'
import type {
  PomodoroState,
  TaskbarAppearance,
  TaskbarMetricLevel,
  TaskbarSample,
  TaskbarSettings,
  TaskbarTheme,
  TodoTask,
} from '../lib/taskbarDemo'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'pomodoro', label: 'Pomodoro' },
  { id: 'todo', label: 'Todo' },
  { id: 'settings', label: 'Settings' },
  { id: 'appearance', label: 'Appearance' },
] as const

type TabId = (typeof TABS)[number]['id']

const THEME_OPTIONS: { value: TaskbarTheme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'amoled', label: 'AMOLED' },
  { value: 'slate', label: 'Slate' },
  { value: 'sand', label: 'Sand' },
]

function clampPct(value: number) {
  return Math.min(100, Math.max(0, value))
}

function OptionChips<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
  className,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  selected: T
  onSelect: (value: T) => void
  className?: string
}) {
  return (
    <div className={className}>
      <div className="tbd-group-label">{label}</div>
      <div className="tbd-chips" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="tbd-chip"
            aria-pressed={selected === option.value}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function StripCell({
  label,
  aside,
  value,
  fill,
  level = 'normal',
}: {
  label: string
  aside?: string
  value: string
  fill?: number
  level?: TaskbarMetricLevel
}) {
  return (
    <span className="tbd-cell" data-level={level}>
      <span className="tbd-cell-label">{label}</span>
      {aside && <span className="tbd-cell-aside">{aside}</span>}
      <span className="tbd-cell-value">{value}</span>
      {fill !== undefined && (
        <span className="tbd-cell-track" aria-hidden="true">
          <span className="tbd-fill" style={{ width: `${clampPct(fill)}%` }} />
        </span>
      )}
    </span>
  )
}

function TaskbarStrip({
  sample,
  settings,
  expanded,
  onStripClick,
  onStripEnter,
  onStripLeave,
  onMiddleClick,
  stripRef,
}: {
  sample: TaskbarSample
  settings: TaskbarSettings
  expanded: boolean
  onStripClick: () => void
  onStripEnter: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onStripLeave: (event: ReactPointerEvent<HTMLButtonElement>) => void
  onMiddleClick: () => void
  stripRef: RefObject<HTMLButtonElement | null>
}) {
  const gpus = sample.gpus.filter((gpu) => settings.gpus[gpu.id])
  const cells: ReactNode[] = []

  if (settings.widgets.cpu) {
    cells.push(
      <StripCell
        key="cpu"
        label="CPU"
        aside={formatTemp(sample.cpu.tempC, '--°')}
        value={`${Math.round(sample.cpu.loadPct)}%`}
        fill={sample.cpu.loadPct}
        level={utilizationLevel(sample.cpu.loadPct)}
      />,
    )
  }

  for (const gpu of gpus) {
    cells.push(
      <StripCell
        key={gpu.id}
        label={gpu.name}
        aside={formatTemp(gpu.tempC, '--°')}
        value={`${Math.round(gpu.loadPct)}%`}
        fill={gpu.loadPct}
        level={utilizationLevel(gpu.loadPct)}
      />,
    )
  }

  if (settings.widgets.mem) {
    const memPct = memoryPct(sample)
    cells.push(
      <StripCell
        key="mem"
        label="MEM"
        value={memoryDisplay(sample, settings.memoryMode).value}
        fill={memPct}
        level={utilizationLevel(memPct)}
      />,
    )
  }

  if (settings.widgets.disk) {
    cells.push(
      <StripCell
        key="disk"
        label="DISK"
        value={diskDisplay(sample, settings.diskMode).value}
        fill={sample.disk.usedPct}
        level={utilizationLevel(sample.disk.usedPct)}
      />,
    )
  }

  if (settings.widgets.net) {
    cells.push(
      <StripCell
        key="net"
        label="NET"
        aside={`↑ ${formatRate(sample.net.upKb)}`}
        value={`↓ ${formatRate(sample.net.downKb)}`}
      />,
    )
  }

  return (
    <button
      ref={stripRef}
      type="button"
      className="tbd-strip"
      aria-label="Taskbar Stats strip"
      aria-expanded={expanded}
      aria-controls={expanded ? 'tbd-panel' : undefined}
      onClick={onStripClick}
      onPointerEnter={onStripEnter}
      onPointerLeave={onStripLeave}
      onAuxClick={(event) => {
        if (event.button === 1) {
          event.preventDefault()
          onMiddleClick()
        }
      }}
      style={{
        transform: `translateX(${settings.position === 'left' ? settings.offset : -settings.offset}px)`,
      }}
    >
      {cells}
    </button>
  )
}

function MetricCard({
  label,
  value,
  sub,
  fillPct,
  level = 'normal',
}: {
  label: string
  value: string
  sub?: string
  fillPct: number
  level?: TaskbarMetricLevel
}) {
  return (
    <div className="tbd-card" data-level={level}>
      <span className="tbd-card-label">{label}</span>
      <span className="tbd-card-value">{value}</span>
      {sub && <span className="tbd-card-sub">{sub}</span>}
      <div className="tbd-card-bar" aria-hidden="true">
        <div className="tbd-fill" style={{ width: `${clampPct(fillPct)}%` }} />
      </div>
    </div>
  )
}

function OverviewTab({
  sample,
  settings,
}: {
  sample: TaskbarSample
  settings: TaskbarSettings
}) {
  const gpus = sample.gpus.filter((gpu) => settings.gpus[gpu.id])
  const memPct = memoryPct(sample)
  const memory = memoryDisplay(sample, settings.memoryMode)
  const disk = diskDisplay(sample, settings.diskMode)
  const hasCards = settings.widgets.cpu || settings.widgets.mem || settings.widgets.disk || gpus.length > 0

  return (
    <div>
      {hasCards && (
        <div className="tbd-cards">
          {settings.widgets.cpu && (
            <MetricCard
              label="CPU"
              value={`${Math.round(sample.cpu.loadPct)}%`}
              sub={`temp ${formatTemp(sample.cpu.tempC)} · ${sample.cpu.threads} threads`}
              fillPct={sample.cpu.loadPct}
              level={utilizationLevel(sample.cpu.loadPct)}
            />
          )}
          {settings.widgets.mem && (
            <MetricCard
              label="Memory"
              value={memory.value}
              sub={memory.sub}
              fillPct={memPct}
              level={utilizationLevel(memPct)}
            />
          )}
          {settings.widgets.disk && (
            <MetricCard
              label="Disk"
              value={disk.value}
              sub={disk.sub}
              fillPct={sample.disk.usedPct}
              level={utilizationLevel(sample.disk.usedPct)}
            />
          )}
          {gpus.length === 1 && (
            <MetricCard
              label={gpus[0].name}
              value={`${Math.round(gpus[0].loadPct)}%`}
              sub={formatTemp(gpus[0].tempC, '--°')}
              fillPct={gpus[0].loadPct}
              level={utilizationLevel(gpus[0].loadPct)}
            />
          )}
          {gpus.length > 1 && (
            <div className="tbd-card">
              <span className="tbd-card-label">Graphics</span>
              <div className="tbd-gpu-rows">
                {gpus.map((gpu) => (
                  <div key={gpu.id} className="tbd-gpu-row">
                    <span className="tbd-gpu-name">{gpu.name}</span>
                    <span className="tbd-gpu-load">{Math.round(gpu.loadPct)}%</span>
                    <span className="tbd-gpu-temp">{formatTemp(gpu.tempC, '--°')}</span>
                    <span className="tbd-gpu-track" aria-hidden="true">
                      <span className="tbd-fill" style={{ width: `${clampPct(gpu.loadPct)}%` }} />
                    </span>
                  </div>
                ))}
              </div>
              <span className="tbd-card-footer">
                {gpus.length} adapters · max{' '}
                {Math.max(
                  ...gpus.map((gpu) => gpu.tempC ?? -Infinity),
                ) > -Infinity
                  ? `${Math.max(...gpus.map((gpu) => gpu.tempC ?? -Infinity))}°`
                  : '--'}
              </span>
            </div>
          )}
        </div>
      )}

      {settings.widgets.net && (
        <div className="tbd-net">
          <span className="tbd-net-label">Network</span>
          <span className="tbd-net-values">
            <span>↓ {formatRate(sample.net.downKb)}</span>
            <span>↑ {formatRate(sample.net.upKb)}</span>
          </span>
        </div>
      )}

      {!hasCards && !settings.widgets.net && (
        <p className="tbd-pomo-meta">Every widget is off. Turn them back on in Settings.</p>
      )}
    </div>
  )
}

function PomodoroTab({
  pomodoro,
  onToggle,
  onReset,
  onSkip,
  onSetFocus,
  onSetBreak,
}: {
  pomodoro: PomodoroState
  onToggle: () => void
  onReset: () => void
  onSkip: () => void
  onSetFocus: (minutes: 25 | 50) => void
  onSetBreak: (minutes: 5 | 10) => void
}) {
  const total = phaseLength(pomodoro)
  const progress = total > 0 ? ((total - pomodoro.remainingSec) / total) * 100 : 0

  return (
    <div>
      <div className="tbd-pomo-card">
        <div className="tbd-pomo-phase">{pomodoro.phase === 'focus' ? 'Focus' : 'Break'}</div>
        <div className="tbd-pomo-time" role="timer" aria-label="Pomodoro timer">
          {formatClock(pomodoro.remainingSec)}
        </div>
        <div className="tbd-pomo-status">{pomodoroStatusLabel(pomodoro)}</div>
      </div>

      <div className="tbd-pomo-progress" aria-hidden="true">
        <div className="tbd-fill" style={{ width: `${clampPct(progress)}%` }} />
      </div>

      <p className="tbd-pomo-meta">
        {pomodoro.completed} completed · {pomodoro.focusMin} min focus · {pomodoro.breakMin} min
        break
      </p>

      <div className="tbd-btn-row">
        <button type="button" className="tbd-btn" onClick={onToggle}>
          {pomodoro.running ? 'Pause' : 'Start'}
        </button>
        <button type="button" className="tbd-btn" onClick={onReset}>
          Reset
        </button>
        <button type="button" className="tbd-btn" onClick={onSkip}>
          Skip
        </button>
      </div>

      <div className="tbd-pomo-presets">
        <OptionChips
          label="Focus length"
          options={POMODORO_FOCUS_PRESETS.map((minutes) => ({
            value: minutes,
            label: `${minutes} min`,
          }))}
          selected={pomodoro.focusMin}
          onSelect={(minutes) => onSetFocus(minutes as 25 | 50)}
        />
      </div>
      <div className="tbd-pomo-presets">
        <OptionChips
          label="Break length"
          options={POMODORO_BREAK_PRESETS.map((minutes) => ({
            value: minutes,
            label: `${minutes} min`,
          }))}
          selected={pomodoro.breakMin}
          onSelect={(minutes) => onSetBreak(minutes as 5 | 10)}
        />
      </div>
    </div>
  )
}

function AddTaskDialog({
  onAdd,
  onCancel,
}: {
  onAdd: (text: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCancel()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = formRef.current?.querySelectorAll<HTMLElement>('input, button:not(:disabled)')
    if (!focusable || focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      className="tbd-dialog-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <form
        ref={formRef}
        className="tbd-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="New task"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) onAdd(text)
        }}
        onKeyDown={handleKeyDown}
      >
        <div className="tbd-dialog-label">New task</div>
        <input
          ref={inputRef}
          className="tbd-dialog-input"
          aria-label="Task text"
          value={text}
          maxLength={80}
          placeholder="What needs doing?"
          onChange={(event) => setText(event.target.value)}
        />
        <p className="tbd-dialog-hint">Up to {TODO_MAX_TASKS} tasks, {TODO_PAGE_SIZE} per page. Enter adds, Esc cancels.</p>
        <div className="tbd-dialog-actions">
          <button type="button" className="tbd-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="tbd-btn tbd-btn--primary" disabled={!text.trim()}>
            Add
          </button>
        </div>
      </form>
    </div>
  )
}

function TodoTab({
  tasks,
  pageIndex,
  onPageChange,
  onToggle,
  onRemove,
  onClearCompleted,
  onOpenDialog,
  addButtonRef,
  dialogOpen,
  onAdd,
  onCancelDialog,
}: {
  tasks: TodoTask[]
  pageIndex: number
  onPageChange: (page: number) => void
  onToggle: (id: number) => void
  onRemove: (id: number) => void
  onClearCompleted: () => void
  onOpenDialog: () => void
  addButtonRef: RefObject<HTMLButtonElement | null>
  dialogOpen: boolean
  onAdd: (text: string) => void
  onCancelDialog: () => void
}) {
  const { items, page, pageCount } = todoPage(tasks, pageIndex)
  const completed = tasks.length - todoOpenCount(tasks)
  const full = tasks.length >= TODO_MAX_TASKS

  return (
    <div>
      <div className="tbd-todo-head">
        <span className="tbd-group-label">Tasks</span>
        <span className="tbd-todo-count">
          {todoOpenCount(tasks)} open · {tasks.length} total
        </span>
      </div>

      <ul className="tbd-todo-list">
        {items.map((task) => (
          <li key={task.id} className="tbd-todo-row" data-done={task.done}>
            <input
              type="checkbox"
              checked={task.done}
              aria-label={`Mark ${task.text} ${task.done ? 'not done' : 'done'}`}
              onChange={() => onToggle(task.id)}
            />
            <span className="tbd-todo-text">{task.text}</span>
            <button
              type="button"
              className="tbd-todo-delete"
              aria-label={`Delete ${task.text}`}
              onClick={() => onRemove(task.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <div className="tbd-todo-pager">
          <button
            type="button"
            className="tbd-btn"
            aria-label="Previous page"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
          >
            ‹
          </button>
          <span className="tbd-todo-pager-label">
            {page + 1} / {pageCount}
          </span>
          <button
            type="button"
            className="tbd-btn"
            aria-label="Next page"
            disabled={page === pageCount - 1}
            onClick={() => onPageChange(page + 1)}
          >
            ›
          </button>
        </div>
      )}

      <div className="tbd-todo-actions">
        <button
          ref={addButtonRef}
          type="button"
          className="tbd-btn"
          disabled={full}
          onClick={onOpenDialog}
        >
          Add task
        </button>
        <button
          type="button"
          className="tbd-btn"
          disabled={completed === 0}
          onClick={onClearCompleted}
        >
          Clear completed
        </button>
      </div>

      {dialogOpen && <AddTaskDialog onAdd={onAdd} onCancel={onCancelDialog} />}
    </div>
  )
}

function SettingsTab({
  settings,
  onChange,
  onToggleWidget,
  onToggleGpu,
  onReset,
}: {
  settings: TaskbarSettings
  onChange: <K extends keyof TaskbarSettings>(key: K, value: TaskbarSettings[K]) => void
  onToggleWidget: (key: keyof TaskbarSettings['widgets']) => void
  onToggleGpu: (key: keyof TaskbarSettings['gpus']) => void
  onReset: () => void
}) {
  return (
    <div className="tbd-form">
      <OptionChips
        label="Position"
        options={[
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
        ]}
        selected={settings.position}
        onSelect={(value) => onChange('position', value)}
      />
      <div>
        <div className="tbd-group-label">Offset</div>
        <div className="tbd-offset">
          <button
            type="button"
            className="tbd-btn"
            aria-label="Decrease offset"
            onClick={() => onChange('offset', adjustOffset(settings.offset, -1))}
          >
            −
          </button>
          <span className="tbd-offset-value" aria-label="Offset in DIP">
            {settings.offset} DIP
          </span>
          <button
            type="button"
            className="tbd-btn"
            aria-label="Increase offset"
            onClick={() => onChange('offset', adjustOffset(settings.offset, 1))}
          >
            +
          </button>
        </div>
      </div>

      <OptionChips
        label="Memory"
        options={[
          { value: 'gb', label: 'GB' },
          { value: 'pct', label: '%' },
        ]}
        selected={settings.memoryMode}
        onSelect={(value) => onChange('memoryMode', value)}
      />
      <OptionChips
        label="Disk"
        options={[
          { value: 'gb', label: 'GB' },
          { value: 'pct', label: '%' },
        ]}
        selected={settings.diskMode}
        onSelect={(value) => onChange('diskMode', value)}
      />

      <OptionChips
        label="Refresh"
        options={[
          { value: 500 as const, label: '0.5s' },
          { value: 1000 as const, label: '1s' },
          { value: 2000 as const, label: '2s' },
        ]}
        selected={settings.refreshMs}
        onSelect={(value) => onChange('refreshMs', value)}
      />
      <OptionChips
        label="Hover delay"
        options={[
          { value: 0 as const, label: '0' },
          { value: 150 as const, label: '150' },
          { value: 220 as const, label: '220' },
          { value: 400 as const, label: '400' },
        ]}
        selected={settings.hoverDelayMs}
        onSelect={(value) => onChange('hoverDelayMs', value)}
      />

      <div className="tbd-field--wide">
        <div className="tbd-group-label">Widgets</div>
        <div className="tbd-chips" role="group" aria-label="Widgets">
          {(['cpu', 'mem', 'disk', 'net'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className="tbd-chip"
              aria-pressed={settings.widgets[key]}
              onClick={() => onToggleWidget(key)}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="tbd-field--wide">
        <div className="tbd-group-label">GPUs</div>
        <div className="tbd-chips" role="group" aria-label="GPUs">
          <button
            type="button"
            className="tbd-chip"
            aria-pressed={settings.gpus.iris}
            onClick={() => onToggleGpu('iris')}
          >
            Iris Plus
          </button>
          <button
            type="button"
            className="tbd-chip"
            aria-pressed={settings.gpus.mx350}
            onClick={() => onToggleGpu('mx350')}
          >
            MX350
          </button>
        </div>
      </div>

      <div className="tbd-field--wide tbd-form-footer">
        <span className="tbd-form-note">Windows-only auto-start and monitor picker are omitted.</span>
        <button type="button" className="tbd-btn" onClick={onReset}>
          Reset defaults
        </button>
      </div>
    </div>
  )
}

function AppearanceTab({
  appearance,
  onChange,
}: {
  appearance: TaskbarAppearance
  onChange: <K extends keyof TaskbarAppearance>(key: K, value: TaskbarAppearance[K]) => void
}) {
  return (
    <div className="tbd-form">
      <div className="tbd-field--wide tbd-theme-field">
        <OptionChips
          label="Theme"
          options={THEME_OPTIONS}
          selected={appearance.theme}
          onSelect={(value) => onChange('theme', value)}
        />
      </div>

      <OptionChips
        label="Style"
        className="tbd-field--mobile-wide"
        options={[
          { value: 'solid', label: 'Solid' },
          { value: 'blur', label: 'Blur' },
          { value: 'clear', label: 'Clear' },
        ]}
        selected={appearance.style}
        onSelect={(value) => onChange('style', value)}
      />

      <div className="tbd-field--mobile-wide">
        <div className="tbd-group-label">Accent</div>
        <div className="tbd-swatches" role="group" aria-label="Accent color">
          {TASKBAR_ACCENTS.map((accent) => (
            <button
              key={accent.value}
              type="button"
              className="tbd-swatch"
              style={{ background: accent.value }}
              aria-label={`${accent.name} accent`}
              aria-pressed={appearance.accent.toLowerCase() === accent.value.toLowerCase()}
              onClick={() => onChange('accent', accent.value)}
            />
          ))}
          <input
            type="color"
            className="tbd-swatch-custom"
            aria-label="Custom accent color"
            value={appearance.accent}
            onChange={(event) => onChange('accent', event.target.value)}
          />
        </div>
      </div>

      <div className="tbd-field--wide">
        <OptionChips
          label="Text size"
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'normal', label: 'Normal' },
            { value: 'large', label: 'Large' },
          ]}
          selected={appearance.textSize}
          onSelect={(value) => onChange('textSize', value)}
        />
      </div>

      <div className="tbd-field--wide">
        <OptionChips
          label="Strip surface"
          options={[
            { value: 'match', label: 'Match panel' },
            { value: 'solid', label: 'Solid' },
            { value: 'plain', label: 'Plain' },
          ]}
          selected={appearance.stripStyle}
          onSelect={(value) => onChange('stripStyle', value)}
        />
      </div>
    </div>
  )
}

export function TaskbarDemo() {
  const { theme: siteTheme } = useTheme()
  const [settings, setSettings] = useState<TaskbarSettings>(DEFAULT_SETTINGS)
  const [appearance, setAppearance] = useState<TaskbarAppearance>(DEFAULT_APPEARANCE)
  const [sample, setSample] = useState<TaskbarSample>(INITIAL_TASKBAR_SAMPLE)
  const [tab, setTab] = useState<TabId>('overview')
  const [panelOpen, setPanelOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [pomodoro, setPomodoro] = useState<PomodoroState>(createPomodoroState)
  const [todos, setTodos] = useState<TodoTask[]>(INITIAL_TODO_TASKS)
  const [todoPageIndex, setTodoPageIndex] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [clock, setClock] = useState<{ time: string; date: string } | null>(null)

  const stripRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const openTimerRef = useRef<number | null>(null)
  const hideTimerRef = useRef<number | null>(null)
  const nextTodoIdRef = useRef(INITIAL_TODO_TASKS.length + 1)

  const openSettingsPinned = () => {
    clearTimers()
    setTab('settings')
    setPanelOpen(true)
    setPinned(true)
  }

  // Live synthetic sensor feed
  useEffect(() => {
    const id = window.setInterval(() => {
      setSample((previous) => nextTaskbarSample(previous))
    }, settings.refreshMs)
    return () => window.clearInterval(id)
  }, [settings.refreshMs])

  // Pomodoro countdown (keeps running when the panel is closed)
  useEffect(() => {
    if (!pomodoro.running) return
    const id = window.setInterval(() => {
      setPomodoro((previous) => pomodoroTick(previous))
    }, 1000)
    return () => window.clearInterval(id)
  }, [pomodoro.running])

  // Tray clock
  useEffect(() => {
    const update = () => {
      const now = new Date()
      const pad = (value: number) => String(value).padStart(2, '0')
      setClock({
        time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
        date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      })
    }
    update()
    const id = window.setInterval(update, 30000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    return () => clearTimers()
  }, [])

  function clearTimers() {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }

  function scheduleOpen() {
    if (panelOpen) return
    clearTimers()
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null
      setPanelOpen(true)
      setPinned(false)
    }, settings.hoverDelayMs)
  }

  function scheduleHide() {
    if (pinned) return
    clearTimers()
    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null
      setPanelOpen(false)
      setPinned(false)
    }, 260)
  }

  function handleStripClick() {
    clearTimers()
    if (!panelOpen) {
      setPanelOpen(true)
      setPinned(true)
    } else if (!pinned) {
      setPinned(true)
    } else {
      setPanelOpen(false)
      setPinned(false)
    }
  }

  function handleStripEnter(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse') return
    clearTimers()
    scheduleOpen()
  }

  function handleStripLeave(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse') return
    scheduleHide()
  }

  function handlePanelEnter(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    clearTimers()
  }

  function handlePanelLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    scheduleHide()
  }

  function handleWrapperKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || !panelOpen) return
    event.stopPropagation()
    const focusInPanel = panelRef.current?.contains(document.activeElement) ?? false
    clearTimers()
    setPanelOpen(false)
    setPinned(false)
    if (focusInPanel) stripRef.current?.focus()
  }

  function handleTabListKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const currentIndex = TABS.findIndex((item) => item.id === tab)
    let nextIndex = currentIndex
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TABS.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = TABS.length - 1
    const nextTab = TABS[nextIndex]
    setTab(nextTab.id)
    document.getElementById(`tbd-tab-${nextTab.id}`)?.focus()
  }

  const updateSettings = <K extends keyof TaskbarSettings>(key: K, value: TaskbarSettings[K]) => {
    setSettings((previous) => ({ ...previous, [key]: value }))
  }

  const toggleWidget = (key: keyof TaskbarSettings['widgets']) => {
    setSettings((previous) => ({
      ...previous,
      widgets: { ...previous.widgets, [key]: !previous.widgets[key] },
    }))
  }

  const toggleGpu = (key: keyof TaskbarSettings['gpus']) => {
    setSettings((previous) => ({
      ...previous,
      gpus: { ...previous.gpus, [key]: !previous.gpus[key] },
    }))
  }

  const resetDefaults = () => {
    setSettings(DEFAULT_SETTINGS)
    setAppearance(DEFAULT_APPEARANCE)
  }

  const updateAppearance = <K extends keyof TaskbarAppearance>(
    key: K,
    value: TaskbarAppearance[K],
  ) => {
    setAppearance((previous) => ({ ...previous, [key]: value }))
  }

  const handleAddTask = (text: string) => {
    const id = nextTodoIdRef.current
    const next = todoAdd(todos, id, text)
    if (next !== todos) {
      nextTodoIdRef.current += 1
      setTodos(next)
      // Show the page the new task landed on
      setTodoPageIndex(Math.ceil(next.length / TODO_PAGE_SIZE) - 1)
    }
    setDialogOpen(false)
    addButtonRef.current?.focus()
  }

  const closeDialog = () => {
    setDialogOpen(false)
    addButtonRef.current?.focus()
  }

  const resolvedTheme = appearance.theme === 'system' ? siteTheme : appearance.theme
  const accentStyle = { '--tbd-accent': appearance.accent } as CSSProperties

  return (
    <section className="dashed-rule mt-16 pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">Try the app</h2>
        <span className="text-sm text-[rgb(var(--foreground)/0.6)]">Runs in your browser</span>
      </div>

      <p className="mt-3 text-base leading-relaxed text-[rgb(var(--reading-foreground))]">
        A mock Windows taskbar driven by synthetic sensor data. Hover (or tap) the strip to open the
        panel, click to pin it, and try every tab: overview cards, Pomodoro timer, task list, settings,
        and appearance controls all work in the page.
      </p>

      <div
        className="tbd mt-6"
        data-theme={resolvedTheme}
        data-style={appearance.style}
        data-strip={appearance.stripStyle}
        data-size={appearance.textSize}
        style={accentStyle}
        onKeyDown={handleWrapperKeyDown}
      >
        <div className="tbd-stage" data-position={settings.position}>
          <div className="tbd-desk">
            {!panelOpen && (
              <div className="tbd-hint">
                <p className="tbd-hint-title">
                  <span className="tbd-hint-hover">Hover the taskbar</span>
                  <span className="tbd-hint-tap">Tap the taskbar</span>
                </p>
                <p className="tbd-hint-copy">to open the detail panel</p>
              </div>
            )}

            {panelOpen && (
              <div
                ref={panelRef}
                className="tbd-panel"
                onPointerEnter={handlePanelEnter}
                onPointerLeave={handlePanelLeave}
              >
                <div
                  className="tbd-panel-body"
                  id="tbd-panel"
                  role="tabpanel"
                  aria-labelledby={`tbd-tab-${tab}`}
                >
                  {tab === 'overview' && <OverviewTab sample={sample} settings={settings} />}
                  {tab === 'pomodoro' && (
                    <PomodoroTab
                      pomodoro={pomodoro}
                      onToggle={() => setPomodoro((previous) => pomodoroToggle(previous))}
                      onReset={() => setPomodoro((previous) => pomodoroReset(previous))}
                      onSkip={() => setPomodoro((previous) => pomodoroSkip(previous))}
                      onSetFocus={(minutes) =>
                        setPomodoro((previous) => pomodoroSetFocus(previous, minutes))
                      }
                      onSetBreak={(minutes) =>
                        setPomodoro((previous) => pomodoroSetBreak(previous, minutes))
                      }
                    />
                  )}
                  {tab === 'todo' && (
                    <TodoTab
                      tasks={todos}
                      pageIndex={todoPageIndex}
                      onPageChange={setTodoPageIndex}
                      onToggle={(id) => setTodos((previous) => todoToggle(previous, id))}
                      onRemove={(id) => setTodos((previous) => todoRemove(previous, id))}
                      onClearCompleted={() => setTodos((previous) => todoClearCompleted(previous))}
                      onOpenDialog={() => setDialogOpen(true)}
                      addButtonRef={addButtonRef}
                      dialogOpen={dialogOpen}
                      onAdd={handleAddTask}
                      onCancelDialog={closeDialog}
                    />
                  )}
                  {tab === 'settings' && (
                    <SettingsTab
                      settings={settings}
                      onChange={updateSettings}
                      onToggleWidget={toggleWidget}
                      onToggleGpu={toggleGpu}
                      onReset={resetDefaults}
                    />
                  )}
                  {tab === 'appearance' && (
                    <AppearanceTab appearance={appearance} onChange={updateAppearance} />
                  )}
                </div>

                <div
                  className="tbd-tabs"
                  role="tablist"
                  aria-label="Taskbar Stats tabs"
                  onKeyDown={handleTabListKeyDown}
                >
                  {TABS.map((item) => (
                    <button
                      key={item.id}
                      id={`tbd-tab-${item.id}`}
                      type="button"
                      role="tab"
                      className="tbd-tab"
                      data-tab={item.id}
                      aria-selected={tab === item.id}
                      aria-controls="tbd-panel"
                      tabIndex={tab === item.id ? 0 : -1}
                      onClick={() => setTab(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                  <span className="tbd-version">v0.2.2</span>
                </div>
              </div>
            )}
          </div>

          <div className="tbd-taskbar" data-position={settings.position}>
            <span className="tbd-start" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>

            <TaskbarStrip
              sample={sample}
              settings={settings}
              expanded={panelOpen}
              onStripClick={handleStripClick}
              onStripEnter={handleStripEnter}
              onStripLeave={handleStripLeave}
              onMiddleClick={openSettingsPinned}
              stripRef={stripRef}
            />

            <span className="tbd-spacer" aria-hidden="true" />

            <span className="tbd-tray" aria-hidden="true">
              <span className="tbd-tray-time">{clock?.time ?? '--:--'}</span>
              <span className="tbd-tray-date">{clock?.date ?? ''}</span>
            </span>
          </div>
        </div>
      </div>

      <p className="tbd-note text-xs text-[rgb(var(--foreground)/0.6)]">
        Sample sensor data · hover or tap the strip to peek · click to pin · middle-click for settings
      </p>
    </section>
  )
}
