import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '../components/Icons'
import { usePageTitle } from '../lib/hooks'

interface NotFoundPageProps {
  embedded?: boolean
}

export default function NotFoundPage({ embedded = false }: NotFoundPageProps) {
  usePageTitle(embedded ? null : '页面不存在')

  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32 lg:px-8">
      <div className="font-mono text-6xl font-bold tracking-tight text-zinc-200 sm:text-8xl dark:text-zinc-800">404</div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">这个页面走丢了</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
        可能是链接写错了，或者这篇文章已经下线。不如回首页看看别的？
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          回首页
        </Link>
        <Link
          to="/archive"
          className="rounded-full border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
        >
          看归档
        </Link>
      </div>
    </div>
  )
}
