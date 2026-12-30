import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Toc from '../components/Toc'
import NotFoundPage from './NotFoundPage'
import { usePostDetail } from '../lib/blog-hooks'
import { renderMarkdown } from '../lib/markdown'
import { usePageTitle } from '../lib/hooks'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
} from '../components/Icons'

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 回退到 execCommand */
  }
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

export default function PostPage() {
  const { slug } = useParams()
  const location = useLocation()
  const from = location.state?.from || ''
  const { post, prev, next, loading, error, notFound, reload } = usePostDetail(slug)

  usePageTitle(post ? post.title : loading ? null : '页面不存在')

  const { html, headings } = useMemo(
    () => (post ? renderMarkdown(post.markdown, { title: post.title }) : { html: '', headings: [] }),
    [post]
  )
  const adjacent = { prev, next }

  const articleRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [activeId, setActiveId] = useState('')
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)

  // 切换文章时重置局部状态
  useEffect(() => {
    setLightbox(null)
    setActiveId('')
    setProgress(0)
  }, [slug])

  // 阅读进度 + 目录高亮
  useEffect(() => {
    if (!post) return
    let raf = 0

    const update = () => {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const y = window.scrollY
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0)

      const container = articleRef.current
      if (!container) return
      const nodes = container.querySelectorAll<HTMLElement>('h1[id], h2[id], h3[id], h4[id]')
      if (!nodes.length) {
        setActiveId('')
        return
      }
      let current = ''
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= 130) current = node.id
        else break
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [post, html])

  // 灯箱打开时锁定页面滚动 + Esc 关闭
  useEffect(() => {
    if (!lightbox) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightbox])

  const handleNavigate = useCallback((id: string) => {
    // 先收起移动端目录，避免其高度变化影响滚动落点
    document.querySelectorAll<HTMLDetailsElement>('details[data-toc]').forEach((details) => {
      details.open = false
    })
    setActiveId(id)
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  // 正文区域事件委托：代码复制 / 图片灯箱 / 标题锚点
  const handleArticleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target
    if (!(target instanceof Element)) return

    const copyBtn = target.closest<HTMLElement>('[data-copy]')
    if (copyBtn) {
      const code = copyBtn.closest('.code-block')?.querySelector<HTMLElement>('pre code')
      if (!code) return
      const button = copyBtn as HTMLElement & { _copyTimer?: ReturnType<typeof setTimeout> }
      copyText(code.innerText).then((ok) => {
        if (!ok) return
        button.textContent = '已复制'
        button.classList.add('is-copied')
        clearTimeout(button._copyTimer)
        button._copyTimer = setTimeout(() => {
          button.textContent = '复制'
          button.classList.remove('is-copied')
        }, 1600)
      })
      return
    }

    if (target.tagName === 'IMG' && articleRef.current?.contains(target)) {
      setLightbox({ src: target.getAttribute('src') ?? '', alt: target.getAttribute('alt') || '' })
      return
    }

    const anchor = target.closest<HTMLAnchorElement>('a.heading-anchor')
    if (anchor) {
      event.preventDefault()
      const href = anchor.getAttribute('href') || ''
      handleNavigate(decodeURIComponent(href.replace(/^#/, '')))
    }
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-32 text-sm text-zinc-400 dark:text-zinc-500">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-500 dark:border-zinc-700 dark:border-t-blue-400"
        />
        正在加载文章…
      </div>
    )
  }

  if (!post) {
    if (notFound) return <NotFoundPage embedded />
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-28 text-center sm:px-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{error || '文章加载失败'}</p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            重新加载
          </button>
          <Link
            to="/"
            className="rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
          >
            回首页
          </Link>
        </div>
      </div>
    )
  }

  const backTo = from ? `/${from}` : '/'
  const linkState = from ? { from } : undefined
  const showToc = headings.length > 1

  return (
    <>
      {/* 阅读进度条 */}
      <div
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-blue-600 transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />

      <article className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-10 lg:max-w-none lg:grid-cols-[minmax(0,48rem)_15rem] lg:justify-center lg:gap-10 xl:gap-12">
            <div className="min-w-0">
              <header>
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            返回文章列表
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <Link
              to={`/?category=${encodeURIComponent(post.category)}`}
              className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700 transition-colors hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
            >
              {post.category}
            </Link>
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
              >
                #{tag}
              </Link>
            ))}
          </div>

          <h1 className="mt-4 text-balance text-[1.65rem] font-bold leading-[1.28] tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl sm:leading-[1.25]">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-col gap-3 border-b border-zinc-200/80 pb-6 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="h-4 w-4" />
                <time dateTime={post.date}>{post.date}</time>
              </span>
              <span>{post.readingTime} 分钟阅读</span>
            </div>

            {post.source && (
              <a
                href={post.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
              >
                掘金原文
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {post.cover && (
            <div className="mt-7 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800">
              <img
                src={post.cover}
                alt=""
                loading="eager"
                className="aspect-[16/7] w-full object-cover"
              />
            </div>
          )}
              </header>

              {/* ---------- 正文 ---------- */}
              <div className="mt-8 sm:mt-10">
                {/* 移动端 / 平板：折叠目录 */}
            {showToc && (
              <details
                data-toc
                className="mb-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900 lg:hidden"
              >
                <summary className="toc-summary flex cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  <span>
                    本文目录
                    <span className="ml-1.5 text-xs font-normal text-zinc-400 dark:text-zinc-500">
                      {headings.length} 节
                    </span>
                  </span>
                  <ChevronDownIcon className="toc-chevron h-4 w-4 text-zinc-400 dark:text-zinc-500 transition-transform" />
                </summary>
                <div className="max-h-72 overflow-y-auto border-t border-zinc-200/70 px-4 py-3 dark:border-zinc-800">
                  <Toc headings={headings} activeId={activeId} onNavigate={handleNavigate} />
                </div>
              </details>
            )}

            <div
              ref={articleRef}
              className="prose-article"
              onClick={handleArticleClick}
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {post.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
                <span className="mr-1 text-xs font-medium text-zinc-400 dark:text-zinc-500">标签</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/?tag=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {(adjacent.prev || adjacent.next) && (
              <nav className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="上一篇与下一篇">
                {adjacent.prev ? (
                  <Link
                    to={`/posts/${adjacent.prev.slug}`}
                    state={linkState}
                    className="group rounded-2xl border border-zinc-200/80 p-5 transition duration-300 hover:border-blue-200 hover:bg-blue-50/30 dark:border-zinc-800 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                      <ArrowLeftIcon className="h-3.5 w-3.5" />
                      上一篇
                    </span>
                    <div className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                      {adjacent.prev.title}
                    </div>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {adjacent.next && (
                  <Link
                    to={`/posts/${adjacent.next.slug}`}
                    state={linkState}
                    className="group rounded-2xl border border-zinc-200/80 p-5 text-right transition duration-300 hover:border-blue-200 hover:bg-blue-50/30 dark:border-zinc-800 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                      下一篇
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </span>
                    <div className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                      {adjacent.next.title}
                    </div>
                  </Link>
                )}
              </nav>
            )}
              </div>
            </div>

            {/* 桌面端：右侧吸顶目录 */}
            {showToc && (
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-2">
                  <Toc headings={headings} activeId={activeId} onNavigate={handleNavigate} />
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {/* 图片灯箱 */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="查看大图"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[70] flex cursor-zoom-out items-center justify-center bg-zinc-950/90 p-4 backdrop-blur-sm sm:p-10"
        >
          <button
            type="button"
            aria-label="关闭大图"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  )
}
