import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ChevronDownIcon, MonitorIcon, MoonIcon, SunIcon } from './Icons'
import { THEME_OPTIONS, useTheme } from '../lib/theme'
import type { ThemeMode } from '../lib/theme'
import { cn } from '../lib/utils'

const ICONS: Record<ThemeMode, typeof SunIcon> = {
  light: SunIcon,
  dark: MoonIcon,
  system: MonitorIcon,
}

export default function ThemeToggle() {
  const { mode, setMode } = useTheme()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const current = THEME_OPTIONS.find((option) => option.value === mode) ?? THEME_OPTIONS[2]
  const CurrentIcon = ICONS[current.value]

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`切换主题，当前：${current.label}`}
        title={`主题：${current.label}`}
        className="flex h-9 items-center gap-1 rounded-full border border-zinc-200 px-2.5 text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
      >
        <CurrentIcon className="h-4 w-4" />
        <ChevronDownIcon
          className={cn('h-3.5 w-3.5 text-zinc-400 transition-transform dark:text-zinc-500', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="主题模式"
          className="absolute right-0 top-full z-50 mt-2 w-40 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl shadow-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/50"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = ICONS[option.value]
            const active = mode === option.value
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                title={option.hint}
                onClick={() => {
                  setMode(option.value)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors',
                  active
                    ? 'bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{option.label}</span>
                {active && <CheckIcon className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
