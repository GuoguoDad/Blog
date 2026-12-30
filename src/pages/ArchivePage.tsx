import { Link } from 'react-router-dom'
import { blogApi } from '../lib/api'
import { useAsync } from '../lib/blog-hooks'
import { usePageTitle } from '../lib/hooks'

export default function ArchivePage() {
  usePageTitle('归档')

  const { data, loading, error, reload } = useAsync(() => blogApi.getArchive(), [])
  const years = data?.years ?? []

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">Archive</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">文章归档</h1>
        <p className="mt-3 text-sm text-zinc-500 sm:text-base dark:text-zinc-400">
          {loading ? '正在加载…' : `共 ${data?.total ?? 0} 篇，按年份整理。`}
        </p>
      </header>

      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-24 text-sm text-zinc-400 dark:text-zinc-500">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-500 dark:border-zinc-700 dark:border-t-blue-400"
          />
          正在加载归档…
        </div>
      ) : error ? (
        <div className="mt-10 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-5 inline-flex items-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            重新加载
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {years.map(({ year, posts: items }) => (
            <section key={year}>
              <div className="flex items-baseline gap-3">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{year}</h2>
                <span className="text-sm text-zinc-400 dark:text-zinc-500">{items.length} 篇</span>
                <div className="h-px flex-1 bg-zinc-200/80 dark:bg-zinc-800" />
              </div>

              <ul className="mt-4">
                {items.map((post) => (
                  <li key={post.slug} className="border-b border-zinc-100 last:border-b-0 dark:border-zinc-800/70">
                    <Link to={`/posts/${post.slug}`} className="group flex items-center gap-3 py-3.5 sm:gap-4">
                      <time
                        dateTime={post.date}
                        className="w-11 shrink-0 font-mono text-xs text-zinc-400 sm:w-14 sm:text-sm dark:text-zinc-500"
                      >
                        {post.date.slice(5)}
                      </time>
                      <span className="line-clamp-2 min-w-0 flex-1 text-[15px] font-medium leading-snug text-zinc-800 transition-colors group-hover:text-blue-600 sm:line-clamp-1 dark:text-zinc-200 dark:group-hover:text-blue-400">
                        {post.title}
                      </span>
                      <span className="hidden shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] text-zinc-500 sm:inline-block dark:bg-zinc-800 dark:text-zinc-400">
                        {post.category}
                      </span>
                      <span className="hidden w-14 shrink-0 text-right font-mono text-xs text-zinc-400 md:inline-block dark:text-zinc-500">
                        {post.readingTime} 分钟
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
