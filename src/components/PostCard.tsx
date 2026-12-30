import { Link } from 'react-router-dom'
import Cover from './Cover'
import type { Post } from '../lib/types'

interface PostCardProps {
  post: Post
  index?: number
  from?: string
}

export default function PostCard({ post, index = 0, from = '' }: PostCardProps) {
  const state = from ? { from } : undefined

  return (
    <article
      className="card-enter group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_18px_40px_-24px_rgba(24,24,27,0.35)] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)]"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <Link
        to={`/posts/${post.slug}`}
        state={state}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/9] overflow-hidden bg-zinc-100 dark:bg-zinc-800"
      >
        <Cover post={post} />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-zinc-700 shadow-sm backdrop-blur dark:bg-zinc-900/90 dark:text-zinc-200">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <time dateTime={post.date}>{post.date}</time>
          <span className="text-zinc-300 dark:text-zinc-600">·</span>
          <span>{post.readingTime} 分钟阅读</span>
        </div>

        <h2 className="mt-2.5 line-clamp-2 text-[1.05rem] font-semibold leading-snug tracking-tight text-zinc-900 transition-colors group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
          <Link to={`/posts/${post.slug}`} state={state}>
            {post.title}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{post.brief}</p>

        <div className="mt-4 flex items-center gap-3 border-t border-zinc-100 pt-3.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {post.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
