import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { blogApi } from './api'
import type { BlogMeta } from './types'

/** 接口未返回时的兜底掘金主页 */
export const DEFAULT_JUEJIN = 'https://juejin.cn/user/1636507895210350/posts'

export interface BlogMetaContextValue {
  meta: BlogMeta | null
  loading: boolean
  error: string
  reload: () => void
}

const BlogMetaContext = createContext<BlogMetaContextValue | null>(null)

/** 站点级元信息（文章总数、分类、标签、作者信息）全局只请求一次 */
export function BlogMetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<BlogMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    blogApi
      .getMeta()
      .then((data) => {
        if (cancelled) return
        setMeta(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : '站点信息加载失败')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return (
    <BlogMetaContext.Provider value={{ meta, loading, error, reload }}>{children}</BlogMetaContext.Provider>
  )
}

export function useBlogMeta(): BlogMetaContextValue {
  const value = useContext(BlogMetaContext)
  if (!value) throw new Error('useBlogMeta 必须在 BlogMetaProvider 内使用')
  return value
}
