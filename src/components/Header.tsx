import { Link, useRouterState } from '@tanstack/react-router'
import {
  Menu,
  Moon,
  Sun,
  X
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useTheme } from './ThemeProvider'
import { Button } from './ui/button'
import { GithubIcon } from './ui/GithubIcon'
import { LinkedinIcon } from './ui/LinkedinIcon'
import { TwitterIcon } from './ui/TwitterIcon'
import { cn } from '../lib/utils'

const primaryLinks = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
]

const socials = [
  { 
    icon: GithubIcon, 
    href: 'https://github.com/riyhs', 
    label: 'GitHub' 
  },
  {
    icon: TwitterIcon,
    href: 'https://twitter.com/riyhs_',
    label: 'Twitter',
  },
  {
    icon: LinkedinIcon,
    href: 'https://www.linkedin.com/in/riyaldi',
    label: 'LinkedIn',
  },
]

// Keep the menu mounted through its 200ms CSS exit; navigation clicks skip it so the
// router captures the closed 73px bar for the view transition.
const MENU_ANIMATION_MS = 200

const iconButtonClasses =
  'rounded-full border border-[rgb(var(--foreground)/0.1)] bg-[rgb(var(--foreground)/0.05)] p-2 text-[rgb(var(--foreground)/0.8)] transition duration-150 hover:bg-[rgb(var(--foreground)/0.15)] active:scale-[0.97]'

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()

  // Both icons stay mounted and cross-fade via CSS so the swap matches the theme change
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Dark theme"
      aria-pressed={isDark}
      className={iconButtonClasses}
    >
      <span className="relative block h-4 w-4" aria-hidden="true">
        <Moon size={16} className="theme-icon theme-icon-moon" />
        <Sun size={16} className="theme-icon theme-icon-sun" />
      </span>
    </button>
  )
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [isShown, setIsShown] = useState(false)
  const closeTimerRef = useRef<number | null>(null)
  const activePath = useRouterState({ select: (state) => state.location.pathname })

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const openMenu = () => {
    clearCloseTimer()
    setIsOpen(true)
    setIsShown(false)
    setIsMounted(true)
  }

  // A nav-link click collapses the bar before the router captures the view transition,
  // or the tall open-menu bar is frozen in the `site-header` snapshot. Other closes keep
  // the menu mounted for the 200ms CSS exit.
  const closeMenu = (immediate = false) => {
    clearCloseTimer()
    setIsOpen(false)
    setIsShown(false)
    if (immediate) {
      setIsMounted(false)
      return
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      setIsMounted(false)
    }, MENU_ANIMATION_MS)
  }

  useEffect(() => {
    if (!isMounted || !isOpen) return
    // Two frames: the first paints the closed clip, the second starts its transition.
    let inner = 0
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => setIsShown(true))
    })
    return () => {
      window.cancelAnimationFrame(outer)
      window.cancelAnimationFrame(inner)
    }
  }, [isMounted, isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
    }
  }, [])


  const renderLinks = (variant: 'desktop' | 'mobile') => (
    <ul
      className={cn(
        'flex items-center gap-6 text-sm',
        variant === 'mobile' && 'flex-col gap-4 text-base',
      )}
    >
      {primaryLinks.map((link) => {
        const isActive =
          activePath === link.href || (link.href !== '/' && activePath.startsWith(`${link.href}/`))
        return (
          <li key={link.href}>
            <Link
              to={link.href}
              onClick={() => closeMenu(true)}
              className={cn(
                'px-2 py-1 text-[rgb(var(--foreground)/0.75)] transition-colors hover:text-[rgb(var(--foreground))] focus-visible:outline-none',
                isActive && 'text-[rgb(var(--foreground))]',
              )}
            >
              {link.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )

  return (
    <header className="site-header sticky top-0 z-50">
      <div
        className="site-header-bar absolute inset-x-0 top-0 w-full backdrop-blur-sm bg-[rgb(var(--background))]/55 border-b border-[rgb(var(--foreground)/0.1)] shadow-[var(--shadow-soft)]"
        data-menu-mounted={isMounted ? 'true' : undefined}
        data-menu-shown={isMounted && isShown ? 'true' : undefined}
      >
        <div className="site-header-row mx-auto flex max-w-4xl items-center justify-between px-5 pb-4 text-sm">
          <Link to="/" className="flex items-center gap-3" aria-label="Riyaldi home">
            <img src="/logo.svg" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
            <div>
              <p className="text-2xl font-semibold text-[rgb(var(--foreground))]">Riyaldi</p>
            </div>
          </Link>

          <div className="hidden lg:flex flex-1 justify-center">{renderLinks('desktop')}</div>

          <div className="hidden lg:flex items-center gap-3">
            {socials.map((social) => (
              <a
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className={iconButtonClasses}
              >
                <social.icon size={16} />
              </a>
            ))}
            <ThemeToggle />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-2xl"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              onClick={() => {
                if (isOpen) closeMenu()
                else openMenu()
              }}
            >
              <span className="relative block h-5 w-5" aria-hidden="true">
                <Menu size={20} className="nav-icon nav-icon-menu" />
                <X size={20} className="nav-icon nav-icon-close" />
              </span>
            </Button>
          </div>
        </div>

        {isMounted && (
          <div id="mobile-navigation" className="site-header-menu overflow-hidden lg:hidden">
            <div className="mx-auto max-w-4xl pt-2 pb-8 space-y-6 px-5">
              {renderLinks('mobile')}
              <div className="flex justify-center gap-4 pt-2">
                {socials.map((social) => (
                  <a
                    key={social.href}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className={iconButtonClasses}
                  >
                    <social.icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
