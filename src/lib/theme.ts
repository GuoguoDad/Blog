import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'theme'
const MEDIA_QUERY = '(prefers-color-scheme: dark)'

export const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; hint: string }> = [
  { value: 'light', label: '浅色', hint: '始终使用浅色主题' },
  { value: 'dark', label: '深色', hint: '始终使用深色主题' },
  { value: 'system', label: '跟随系统', hint: '跟随系统外观自动切换' },
]

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function getStoredMode(): ThemeMode {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeMode(value) ? value : 'system'
  } catch {
    return 'system'
  }
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia(MEDIA_QUERY).matches ? 'dark' : 'light'
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  return mode === 'system' ? getSystemTheme() : mode
}

export function applyTheme(theme: ResolvedTheme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#09090b' : '#ffffff')
}

export interface ThemeState {
  mode: ThemeMode
  resolved: ResolvedTheme
  setMode: (mode: ThemeMode) => void
}

/**
 * 主题模式：light / dark / system
 * - 持久化到 localStorage（key: theme）
 * - system 模式下监听系统外观变化，实时切换
 * - 首次绘制前的 class 由 index.html 内联脚本提前设置，避免闪屏
 */
export function useTheme(): ThemeState {
  const [mode, setModeState] = useState<ThemeMode>(() => getStoredMode())
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveTheme(getStoredMode()))

  useEffect(() => {
    const sync = () => {
      const next = resolveTheme(mode)
      setResolved(next)
      applyTheme(next)
    }

    sync()

    if (mode !== 'system') return
    const media = window.matchMedia(MEDIA_QUERY)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [mode])

  // 多标签页之间同步主题设置
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) setModeState(getStoredMode())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      /* 忽略隐私模式下的存储异常 */
    }
  }, [])

  return { mode, resolved, setMode }
}
