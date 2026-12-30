import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { DEFAULT_JUEJIN, useBlogMeta } from '../lib/blog-context'
import { cn } from '../lib/utils'
import { ArrowUpIcon, ArrowUpRightIcon } from './Icons'
import ThemeToggle from './ThemeToggle'

interface NavItem {
  to: string
  label: string
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: '首页', end: true },
  { to: '/archive', label: '归档' },
  { to: '/about', label: '关于' },
]

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      aria-label="回到顶部"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'fixed bottom-6 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-zinc-900/90 text-white shadow-lg shadow-zinc-900/20 backdrop-blur transition-all duration-300 hover:bg-zinc-900 sm:right-6 dark:border-zinc-700 dark:bg-zinc-100/90 dark:text-zinc-900 dark:shadow-black/40 dark:hover:bg-zinc-100',
        visible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      )}
    >
      <ArrowUpIcon className="h-5 w-5" />
    </button>
  )
}

function Header({ juejin }: { juejin: string }) {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/70 bg-white/95 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="GuoguoDad 首页">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900 text-sm font-bold text-white transition-colors group-hover:bg-blue-600 dark:bg-zinc-100 dark:text-zinc-900 dark:group-hover:bg-blue-500 dark:group-hover:text-white">
            G
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight text-zinc-900 min-[380px]:inline dark:text-zinc-100">
            GuoguoDad
            <span className="hidden text-zinc-400 sm:inline dark:text-zinc-500">.blog</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-2.5 py-1.5 text-sm transition-colors sm:px-3',
                    isActive
                      ? 'bg-zinc-100 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <ThemeToggle />

          <a
            href={juejin}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 hidden items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 md:inline-flex dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            掘金
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  )
}

function Footer({ juejin }: { juejin: string }) {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-zinc-200/70 bg-zinc-50/70 dark:border-zinc-800/80 dark:bg-zinc-900/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
          <Link className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" to="/">
            首页
          </Link>
          <Link className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" to="/archive">
            归档
          </Link>
          <Link className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100" to="/about">
            关于
          </Link>
          <a
            className="inline-flex items-center gap-1 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
            href={juejin}
            target="_blank"
            rel="noopener noreferrer"
          >
            掘金主页
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="border-t border-zinc-200/60 dark:border-zinc-800/60">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-zinc-400 sm:px-6 lg:px-8 dark:text-zinc-500">
          © {year} GuoguoDad · Built with Vite, React &amp; Tailwind CSS
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { meta } = useBlogMeta()
  const juejin = meta?.profile.juejin || DEFAULT_JUEJIN

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      <ScrollToTop />
      <Header juejin={juejin} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer juejin={juejin} />
      <BackToTop />
    </div>
  )
}
