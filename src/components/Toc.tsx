import type { Heading } from '../lib/types'
import { cn } from '../lib/utils'

interface TocProps {
  headings: Heading[]
  activeId: string
  onNavigate?: (id: string) => void
}

export default function Toc({ headings, activeId, onNavigate }: TocProps) {
  if (!headings.length) return null

  const minDepth = Math.min(...headings.map((heading) => heading.depth))
  const visible = headings.filter((heading) => heading.depth <= minDepth + 2)

  return (
    <nav aria-label="文章目录">
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">目录</div>
      <ul className="mt-3 border-l border-zinc-200 text-sm dark:border-zinc-800">
        {visible.map((heading) => {
          const active = activeId === heading.id
          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  onNavigate?.(heading.id)
                }}
                style={{ paddingLeft: `${12 + (heading.depth - minDepth) * 12}px` }}
                className={cn(
                  '-ml-px block border-l-2 py-1.5 pr-2 leading-snug transition-colors',
                  active
                    ? 'border-blue-600 font-medium text-blue-600 dark:border-blue-400 dark:text-blue-400'
                    : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100'
                )}
              >
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
