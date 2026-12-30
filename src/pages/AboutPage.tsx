import { Link } from 'react-router-dom'
import { ArrowUpRightIcon } from '../components/Icons'
import { DEFAULT_JUEJIN, useBlogMeta } from '../lib/blog-context'
import { formatCount } from '../lib/utils'
import { usePageTitle } from '../lib/hooks'

const STACK = ['React', 'React Native', 'Android', 'Flutter', 'HarmonyOS', 'ArkTS', '前端工程化']

export default function AboutPage() {
  usePageTitle('关于')

  const { meta, loading, error, reload } = useBlogMeta()
  const profile = meta?.profile ?? null

  const stats: Array<{ label: string; value: number | string }> = [
    { label: '篇文章', value: meta?.total ?? 0 },
    { label: '关注者', value: formatCount(profile?.followers ?? 0) },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">About</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl">关于我</h1>

      {!profile && loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 py-24 text-sm text-zinc-400 dark:text-zinc-500">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-blue-500 dark:border-zinc-700 dark:border-t-blue-400"
          />
          正在加载…
        </div>
      ) : !profile && error ? (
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
        <div className="mt-8 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-[0_24px_60px_-40px_rgba(24,24,27,0.35)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none">
          <div className="relative h-28 overflow-hidden bg-linear-to-r from-zinc-900 via-zinc-800 to-blue-700 dark:from-zinc-800 dark:via-zinc-800 dark:to-blue-900 sm:h-32">
            <div className="hero-dots absolute inset-0 opacity-40" aria-hidden="true" />
          </div>

          <div className="relative px-5 pb-7 sm:px-8">
            <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <img
                src={profile?.avatar || '/images/avatar.png'}
                alt={profile?.name || 'GuoguoDad'}
                className="h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-md dark:border-zinc-900 dark:bg-zinc-900"
              />
              <a
                href={profile?.juejin || DEFAULT_JUEJIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                掘金主页
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {profile?.name || 'GuoguoDad'}
                </h2>
                {profile?.jobTitle && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                    {profile.jobTitle}
                  </span>
                )}
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                平时做前端，也折腾 React Native、Android、Flutter 和鸿蒙。这里记录学习和项目里踩过的坑。
              </p>
            </div>

            <dl className="mt-6 grid max-w-md grid-cols-2 gap-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-800/40"
                >
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">关注的方向</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {STACK.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-5 text-sm leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">关于这个站点</div>
              <p className="mt-2">
                用 Vite + React + Tailwind CSS 搭建，文章与作者信息统一存放在数据库中，由 NestJS
                接口提供查询，图片已保存到本地，不依赖外链图床。想找文章可以直接去{' '}
                <Link to="/archive" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                  归档
                </Link>{' '}
                或{' '}
                <Link to="/" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                  首页
                </Link>{' '}
                搜索。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
