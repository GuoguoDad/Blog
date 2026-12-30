import { useEffect, useState } from 'react'
import { COVER_GRADIENTS } from '../lib/covers'
import type { Post } from '../lib/types'
import { cn } from '../lib/utils'

interface CoverProps {
  post: Post
  className?: string
  eager?: boolean
}

/**
 * 文章封面：
 * 1. 优先显示本地化后的封面图（没有封面时用正文首图兜底）
 * 2. 图片加载失败或都没有时，用按 slug 生成的渐变封面兜底
 */
export default function Cover({ post, className, eager = false }: CoverProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [post.thumbnail])

  if (post.thumbnail && !failed) {
    return (
      <img
        src={post.thumbnail}
        alt={post.title}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className={cn(
          'h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.035]',
          className
        )}
      />
    )
  }

  const gradient = COVER_GRADIENTS[post.gradientIndex % COVER_GRADIENTS.length] ?? COVER_GRADIENTS[0]

  return (
    <div
      className={cn('relative flex h-full w-full flex-col justify-between overflow-hidden p-5', className)}
      style={{
        background: `linear-gradient(135deg, ${gradient.from} 0%, ${gradient.via} 54%, ${gradient.to} 100%)`,
      }}
    >
      <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-black/15 blur-2xl" />
      <div className="relative flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-white/90" />
        {post.category}
      </div>
      <div className="relative">
        <div className="font-mono text-2xl font-bold leading-none text-white/90 sm:text-3xl">{'</>'}</div>
        <div
          className="mt-2.5 line-clamp-2 text-base font-semibold leading-snug sm:text-lg"
          style={{ color: gradient.ink }}
        >
          {post.title}
        </div>
      </div>
    </div>
  )
}
