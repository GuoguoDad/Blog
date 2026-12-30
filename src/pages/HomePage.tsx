import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import PostCard from '../components/PostCard'
import { CloseIcon, HashIcon, SearchIcon } from '../components/Icons'
import { useBlogMeta } from '../lib/blog-context'
import { usePostList } from '../lib/blog-hooks'
import { cn } from '../lib/utils'
import { usePageTitle } from '../lib/hooks'

const PAGE_SIZE = 9

function LoadingBlock({ text }: { text: string }) {
  return (
    <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 py-24 text-sm text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-500 dark:border-zinc-700 dark:border-t-blue-400"
      />
      {text}
    </div>
  )
}

function ErrorBlock({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        重新加载
      </button>
    </div>
  )
}

export default function HomePage() {
  usePageTitle('')

  const { meta } = useBlogMeta()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const tag = searchParams.get('tag') || ''

  const categories = meta?.categories ?? []
  const tags = meta?.tags ?? []
  const allTotal = meta?.total ?? 0

  const { items, total, loading, loadingMore, error, hasMore, loadMore, reload } = usePostList({
    q,
    category,
    tag,
    pageSize: PAGE_SIZE,
  })

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (!value) next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('q')
    next.delete('category')
    next.delete('tag')
    setSearchParams(next, { replace: true })
  }

  const hasFilter = Boolean(q || category || tag)
  const from = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const sentinelRef = useRef<HTMLDivElement>(null)

  // 滚动到底部自动请求下一页
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore()
      },
      { rootMargin: '300px 0px' }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadMore, items.length])

  return (
    <>
      {/* ---------- 文章列表 ---------- */}
      <section id="posts" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-[1.75rem]">
            全部文章
          </h1>
        </div>

        {/* 筛选面板 */}
        <div className="mt-6 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_10px_30px_-24px_rgba(24,24,27,0.35)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-md">
              <span className="sr-only">搜索文章</span>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <input
                type="search"
                value={q}
                onChange={(event) => updateParam('q', event.target.value)}
                placeholder="搜索标题、摘要或标签…"
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-10 pr-10 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-blue-500 dark:focus:bg-zinc-800 dark:focus:ring-blue-500/15"
              />
              {q && (
                <button
                  type="button"
                  aria-label="清空搜索"
                  onClick={() => updateParam('q', '')}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              )}
            </label>
          </div>

          {/* 分类 */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => updateParam('category', '')}
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-3.5 py-1.5 text-sm transition-colors',
                category === ''
                  ? 'bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'bg-zinc-100/80 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100'
              )}
            >
              全部
              <span className="ml-1 text-xs opacity-60">{allTotal}</span>
            </button>
            {categories.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => updateParam('category', item.name)}
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-3.5 py-1.5 text-sm transition-colors',
                  category === item.name
                    ? 'bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-zinc-100/80 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100'
                )}
              >
                {item.name}
                <span className="ml-1 text-xs opacity-60">{item.count}</span>
              </button>
            ))}
          </div>

          {/* 标签 */}
          <div className="mt-3 flex items-start gap-2">
            <span className="mt-1.5 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400 dark:text-zinc-500">
              <HashIcon className="h-3.5 w-3.5" />
              标签
            </span>
            <div className="no-scrollbar flex min-w-0 flex-1 flex-wrap items-center gap-2 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:pb-1">
              {tags.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={tag === item.name}
                  onClick={() => updateParam('tag', tag === item.name ? '' : item.name)}
                  className={cn(
                    'shrink-0 rounded-full border px-2.5 py-1 text-xs transition',
                    tag === item.name
                      ? 'border-blue-200 bg-blue-50 font-medium text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300'
                      : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100'
                  )}
                >
                  {item.name}
                  <span className="ml-1 text-[10px] opacity-55">{item.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 结果统计 */}
        <div className="mt-5 flex items-center justify-between gap-3 text-sm text-zinc-500 dark:text-zinc-400">
          <span>
            {loading
              ? '正在加载…'
              : hasFilter
                ? `找到 ${total} 篇相关文章`
                : `按时间倒序 · 共 ${total} 篇`}
          </span>
          {hasFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              清空筛选
            </button>
          )}
        </div>

        {loading ? (
          <LoadingBlock text="正在加载文章…" />
        ) : error && items.length === 0 ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : items.length > 0 ? (
          <>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {items.map((post, index) => (
                <PostCard key={post.slug} post={post} index={index % PAGE_SIZE} from={from} />
              ))}
            </div>

            {hasMore ? (
              <div
                ref={sentinelRef}
                role="status"
                aria-live="polite"
                className="mt-10 flex items-center justify-center gap-2 py-2 text-xs text-zinc-400 dark:text-zinc-500"
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-500 dark:border-zinc-700 dark:border-t-blue-400"
                />
                {loadingMore ? '正在加载更多…' : '加载更多'}
              </div>
            ) : (
              items.length > PAGE_SIZE && (
                <p className="mt-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  已经到底了 · 共 {total} 篇
                </p>
              )
            )}

            {error && (
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-red-500 dark:text-red-400">
                <span>{error}</span>
                <button type="button" onClick={reload} className="font-medium underline underline-offset-2">
                  重试
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-zinc-400 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-500 dark:ring-zinc-700">
              <SearchIcon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100">没有找到匹配的文章</h3>
            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">换个关键词，或者清空筛选条件再看看。</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              清空筛选
            </button>
          </div>
        )}
      </section>
    </>
  )
}
