// @vitest-environment jsdom
import { act } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TaskbarDemo } from './TaskbarDemo'
import { ThemeProvider } from './ThemeProvider'

const renderDemo = () =>
  render(
    <ThemeProvider>
      <TaskbarDemo />
    </ThemeProvider>,
  )

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  window.localStorage.clear()
  delete document.documentElement.dataset.theme
})

function openPanel() {
  const strip = screen.getByRole('button', { name: 'Taskbar Stats strip' })
  if (strip.getAttribute('aria-expanded') !== 'true') {
    fireEvent.click(strip)
  }
  return strip
}

function openTab(name: string) {
  openPanel()
  fireEvent.click(screen.getByRole('tab', { name }))
}

describe('TaskbarDemo', () => {
  it('starts closed with a hover hint and opens on the Overview tab', () => {
    renderDemo()
    const strip = screen.getByRole('button', { name: 'Taskbar Stats strip' })
    expect(strip.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('tabpanel')).toBeNull()
    expect(screen.getByText('Hover the taskbar')).toBeTruthy()

    fireEvent.click(strip)
    expect(strip.getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByText('Hover the taskbar')).toBeNull()
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')

    expect(screen.getAllByText('61%').length).toBe(2)
    expect(screen.getByText('temp -- · 8 threads')).toBeTruthy()
    expect(screen.getAllByText('77%').length).toBeGreaterThan(0)
    expect(screen.getAllByText('87%').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Iris Plus').length).toBeGreaterThan(0)
    expect(screen.getAllByText('MX350').length).toBeGreaterThan(0)
    expect(screen.getByText('2 adapters · max 51°')).toBeTruthy()
    expect(screen.getByText('Network')).toBeTruthy()

    // Strip cells mirror the sample
    expect(within(strip).getByText('↓ 3.3K')).toBeTruthy()
  })

  it('opens the panel on hover after the delay and closes it on leave', () => {
    vi.useFakeTimers()
    renderDemo()
    const strip = screen.getByRole('button', { name: 'Taskbar Stats strip' })

    fireEvent.pointerEnter(strip, { pointerType: 'mouse' })
    expect(screen.queryByRole('tabpanel')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByRole('tabpanel')).toBeTruthy()
    expect(strip.getAttribute('aria-expanded')).toBe('true')

    fireEvent.pointerLeave(strip, { pointerType: 'mouse' })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(screen.queryByRole('tabpanel')).toBeNull()
  })

  it('toggles and pins the panel from the strip', () => {
    renderDemo()
    const strip = screen.getByRole('button', { name: 'Taskbar Stats strip' })

    fireEvent.click(strip)
    expect(screen.getByRole('tabpanel')).toBeTruthy()
    expect(strip.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(strip)
    expect(screen.queryByRole('tabpanel')).toBeNull()
    expect(strip.getAttribute('aria-expanded')).toBe('false')
  })

  it('closes the panel with Escape and returns focus to the strip', () => {
    renderDemo()
    openPanel()
    const pomodoroTab = screen.getByRole('tab', { name: 'Pomodoro' })
    pomodoroTab.focus()
    fireEvent.keyDown(pomodoroTab, { key: 'Escape' })
    expect(screen.queryByRole('tabpanel')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Taskbar Stats strip' }))
  })

  it('switches tabs with the keyboard', () => {
    renderDemo()
    openPanel()
    const overview = screen.getByRole('tab', { name: 'Overview' })
    overview.focus()
    fireEvent.keyDown(overview, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Pomodoro' }).getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Pomodoro' }))
    fireEvent.keyDown(document.activeElement as Element, { key: 'End' })
    expect(screen.getByRole('tab', { name: 'Appearance' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' })
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')
  })

  it('runs the Pomodoro countdown, skips, and switches presets', () => {
    vi.useFakeTimers()
    renderDemo()
    openTab('Pomodoro')
    expect(screen.getByText('25:00')).toBeTruthy()
    expect(screen.getByText('Ready when you are')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
    expect(screen.getByText('Focusing')).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText('24:59')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
    expect(screen.getByText('Break')).toBeTruthy()
    expect(screen.getByText('05:00')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByText('25:00')).toBeTruthy()
    expect(screen.getByText('Ready when you are')).toBeTruthy()

    const focusGroup = screen.getByRole('group', { name: 'Focus length' })
    fireEvent.click(within(focusGroup).getByRole('button', { name: '50 min' }))
    expect(screen.getByText('50:00')).toBeTruthy()
    expect(screen.getByText('0 completed · 50 min focus · 5 min break')).toBeTruthy()
  })

  it('adds, completes, deletes, and clears tasks in the Todo tab', () => {
    renderDemo()
    openTab('Todo')
    expect(screen.getByText('2 open · 3 total')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    const dialog = screen.getByRole('dialog', { name: 'New task' })
    const input = within(dialog).getByLabelText('Task text')
    expect(document.activeElement).toBe(input)

    fireEvent.change(input, { target: { value: 'Write release notes' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Write release notes')).toBeTruthy()
    expect(screen.getByText('3 open · 4 total')).toBeTruthy()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Mark Ship release done' }))
    expect(screen.getByText('2 open · 4 total')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Delete Review pull request' }))
    expect(screen.queryByText('Review pull request')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Clear completed' }))
    expect(screen.queryByText('Update changelog')).toBeNull()
    expect(screen.queryByText('Ship release')).toBeNull()
    expect(screen.getByText('Write release notes')).toBeTruthy()
  })

  it('cancels the add task dialog with Escape and keeps the text out of the list', () => {
    renderDemo()
    openTab('Todo')
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    const input = screen.getByLabelText('Task text')
    fireEvent.change(input, { target: { value: 'Never mind' } })
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Never mind')).toBeNull()
    expect(screen.getByText('2 open · 3 total')).toBeTruthy()
  })

  it('paginates past five tasks', () => {
    renderDemo()
    openTab('Todo')
    const addOne = (text: string) => {
      fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
      fireEvent.change(screen.getByLabelText('Task text'), { target: { value: text } })
      fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    }
    addOne('Task four')
    addOne('Task five')
    addOne('Task six')
    // New tasks land on the last page (page 2 of 2)
    expect(screen.getByText('2 / 2')).toBeTruthy()
    expect(screen.getByText('Task six')).toBeTruthy()
    expect(screen.queryByText('Ship release')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(screen.getByText('1 / 2')).toBeTruthy()
    expect(screen.getByText('Ship release')).toBeTruthy()
    expect(screen.queryByText('Task six')).toBeNull()
  })

  it('applies Settings changes to the strip and cards', () => {
    renderDemo()
    openTab('Settings')
    const strip = screen.getByRole('button', { name: 'Taskbar Stats strip' })
    expect(within(strip).getByText('CPU')).toBeTruthy()
    expect(within(strip).getByText('Iris Plus')).toBeTruthy()

    // Hide CPU and the MX350 adapter
    const widgets = screen.getByRole('group', { name: 'Widgets' })
    fireEvent.click(within(widgets).getByRole('button', { name: 'CPU' }))
    const gpus = screen.getByRole('group', { name: 'GPUs' })
    fireEvent.click(within(gpus).getByRole('button', { name: 'MX350' }))
    expect(within(strip).queryByText('CPU')).toBeNull()
    expect(within(strip).queryByText('MX350')).toBeNull()
    expect(within(strip).getByText('Iris Plus')).toBeTruthy()

    // Memory display switches to GB
    const memoryGroup = screen.getByRole('group', { name: 'Memory' })
    fireEvent.click(within(memoryGroup).getByRole('button', { name: 'GB' }))
    expect(within(strip).getByText('12.2G')).toBeTruthy()

    // Turning off the other GPU removes the GPU widget from the Overview
    fireEvent.click(within(gpus).getByRole('button', { name: 'Iris Plus' }))
    openTab('Overview')
    expect(screen.queryByText('Graphics')).toBeNull()
    expect(screen.queryByText('CPU')).toBeNull()
    expect(screen.getAllByText('12.2G').length).toBeGreaterThan(0)

    // Reset defaults restores everything
    openTab('Settings')
    fireEvent.click(screen.getByRole('button', { name: 'Reset defaults' }))
    openTab('Overview')
    expect(screen.getAllByText('61%').length).toBe(2)
    expect(screen.getByText('Graphics')).toBeTruthy()
  })

  it('shows a single adapter as its own card and updates the offset', () => {
    renderDemo()
    openTab('Settings')
    const gpus = screen.getByRole('group', { name: 'GPUs' })
    fireEvent.click(within(gpus).getByRole('button', { name: 'MX350' }))
    openTab('Overview')
    expect(screen.queryByText('Graphics')).toBeNull()
    const irisCards = screen.getAllByText('Iris Plus')
    expect(irisCards.length).toBeGreaterThan(1)
    expect(screen.getAllByText('3%').length).toBeGreaterThan(1)

    openTab('Settings')
    fireEvent.click(screen.getByRole('button', { name: 'Increase offset' }))
    expect(screen.getByLabelText('Offset in DIP').textContent).toBe('2 DIP')
    fireEvent.click(screen.getByRole('button', { name: 'Decrease offset' }))
    expect(screen.getByLabelText('Offset in DIP').textContent).toBe('0 DIP')
  })

  it('applies Appearance controls to the demo root', () => {
    renderDemo()
    openTab('Appearance')
    const root = document.querySelector('.tbd') as HTMLElement
    expect(root.dataset.theme).toBe('dark')
    expect(root.dataset.style).toBe('solid')
    expect(root.dataset.strip).toBe('match')

    fireEvent.click(screen.getByRole('button', { name: 'Light' }))
    expect(root.dataset.theme).toBe('light')

    fireEvent.click(screen.getByRole('button', { name: 'Blur' }))
    expect(root.dataset.style).toBe('blur')

    fireEvent.click(screen.getByRole('button', { name: 'Green accent' }))
    expect(root.style.getPropertyValue('--tbd-accent')).toBe('#4ADE80')

    fireEvent.click(screen.getByRole('button', { name: 'Compact' }))
    expect(root.dataset.size).toBe('compact')

    fireEvent.click(screen.getByRole('button', { name: 'Plain' }))
    expect(root.dataset.strip).toBe('plain')
  })

  it('resolves the System theme from the site theme', () => {
    renderDemo()
    openTab('Appearance')
    fireEvent.click(screen.getByRole('button', { name: 'System' }))
    expect((document.querySelector('.tbd') as HTMLElement).dataset.theme).toBe('dark')
  })
})
