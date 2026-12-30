import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, blogApi } from './api'
import type { Post, PostDetail } from './types'

export interface UseAsyncResult<T> {
  data: T | null
  loading: boolean
  error: string
  reload: () => void
}

/** 通用请求 hook：deps 变化或手动 reload 时重新请求 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]): UseAsyncResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    loaderRef
      .current()
      .then((result) => {
        if (cancelled) return
        setData(result)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : '加载失败')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { data, loading, error, reload }
}

export interface PostListState {
  items: Post[]
  total: number
  loading: boolean
  loadingMore: boolean
  error: string
  hasMore: boolean
  loadMore: () => void
  reload: () => void
}

interface PostListFilter {
  q: string
  category: string
  tag: string
  pageSize: number
}

/**
 * 文章列表：筛选条件变化时重置为第一页（关键词输入做 250ms 防抖），
 * 滚动到底调用 loadMore 追加下一页，并丢弃过期请求的结果。
 */
export function usePostList({ q, category, tag, pageSize }: PostListFilter): PostListState {
  const [items, setItems] = useState<Post[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)

  const seqRef = useRef(0)
  const pageRef = useRef(0)
  const stateRef = useRef({ loading: true, loadingMore: false, hasMore: false })
  stateRef.current = { loading, loadingMore, hasMore }

  const queryRef = useRef({ q, category, tag, pageSize })
  queryRef.current = { q, category, tag, pageSize }

  const fetchPage = useCallback(async (page: number, mode: 'reset' | 'append') => {
    const current = stateRef.current
    if (mode === 'append' && (current.loading || current.loadingMore || !current.hasMore)) return

    const seq = seqRef.current
    // 下一次 reset 会自增 seqRef，旧请求回来时 seq 不一致即被丢弃
    if (mode === 'reset') {
      setItems([])
      setTotal(0)
      setHasMore(false)
    }
    if (mode === 'append') setLoadingMore(true)
    setError('')

    try {
      const result = await blogApi.getPosts({ ...queryRef.current, page })
      if (seq !== seqRef.current) return
      pageRef.current = page
      setTotal(result.total)
      setHasMore(result.hasMore)
      setItems((prev) => (mode === 'reset' ? result.list : [...prev, ...result.list]))
    } catch (err: unknown) {
      if (seq !== seqRef.current) return
      setError(err instanceof Error ? err.message : '文章加载失败')
      if (mode === 'reset') {
        setItems([])
        setTotal(0)
        setHasMore(false)
      }
    } finally {
      if (seq === seqRef.current) {
        if (mode === 'reset') setLoading(false)
        else setLoadingMore(false)
      }
    }
  }, [])

  useEffect(() => {
    const seq = ++seqRef.current
    pageRef.current = 0
    setItems([])
    setTotal(0)
    setHasMore(false)
    setError('')
    setLoadingMore(false)
    setLoading(true)

    const delay = q ? 250 : 0
    const timer = window.setTimeout(() => {
      if (seq !== seqRef.current) return
      void fetchPage(1, 'reset')
    }, delay)
    return () => window.clearTimeout(timer)
  }, [q, category, tag, fetchPage])

  const loadMore = useCallback(() => {
    void fetchPage(pageRef.current + 1, 'append')
  }, [fetchPage])

  const reload = useCallback(() => {
    seqRef.current += 1
    setLoadingMore(false)
    setLoading(true)
    void fetchPage(1, 'reset')
  }, [fetchPage])

  return { items, total, loading, loadingMore, error, hasMore, loadMore, reload }
}

export interface PostDetailState {
  post: PostDetail | null
  prev: Post | null
  next: Post | null
  loading: boolean
  error: string
  notFound: boolean
  reload: () => void
}

/** 文章详情：携带上一篇 / 下一篇，404 单独标记便于展示页面不存在 */
export function usePostDetail(slug: string | undefined): PostDetailState {
  const [state, setState] = useState<Omit<PostDetailState, 'reload'>>({
    post: null,
    prev: null,
    next: null,
    loading: true,
    error: '',
    notFound: false,
  })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!slug) {
      setState({ post: null, prev: null, next: null, loading: false, error: '', notFound: true })
      return
    }
    let cancelled = false
    setState((prev) => ({ ...prev, post: null, prev: null, next: null, loading: true, error: '', notFound: false }))

    blogApi
      .getPost(slug)
      .then((result) => {
        if (cancelled) return
        setState({
          post: result.post,
          prev: result.prev,
          next: result.next,
          loading: false,
          error: '',
          notFound: false,
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setState({
          post: null,
          prev: null,
          next: null,
          loading: false,
          error: err instanceof Error ? err.message : '文章加载失败',
          notFound: err instanceof ApiError && err.status === 404,
        })
      })

    return () => {
      cancelled = true
    }
  }, [slug, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { ...state, reload }
}
