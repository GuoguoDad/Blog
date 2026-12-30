import type { BlogArchive, BlogMeta, PostDetailResult, PostListResult, Profile } from './types'

/** 开发环境走 Vite 代理 /blog-api -> NestJS；生产环境通过 VITE_API_BASE 指定接口地址 */
const API_BASE = (import.meta.env.VITE_API_BASE || '/blog-api').replace(/\/$/, '')

interface ApiEnvelope<T> {
  code: number
  data: T
  message: string
  success: boolean
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...(init?.headers || {}) },
    })
  } catch {
    throw new ApiError('无法连接博客服务，请确认 NestJS 服务已启动', 0)
  }

  let body: ApiEnvelope<T> | null = null
  try {
    body = (await response.json()) as ApiEnvelope<T>
  } catch {
    body = null
  }

  if (!response.ok || !body || body.success === false) {
    throw new ApiError(body?.message || `请求失败（${response.status}）`, response.status)
  }

  return body.data
}

export interface PostListQuery {
  q?: string
  category?: string
  tag?: string
  page?: number
  pageSize?: number
}

export const blogApi = {
  getPosts(query: PostListQuery = {}): Promise<PostListResult> {
    const search = new URLSearchParams()
    if (query.q) search.set('q', query.q)
    if (query.category) search.set('category', query.category)
    if (query.tag) search.set('tag', query.tag)
    if (query.page) search.set('page', String(query.page))
    if (query.pageSize) search.set('pageSize', String(query.pageSize))
    const qs = search.toString()
    return request<PostListResult>(`/blog/posts${qs ? `?${qs}` : ''}`)
  },

  getPost(slug: string): Promise<PostDetailResult> {
    return request<PostDetailResult>(`/blog/posts/${encodeURIComponent(slug)}`)
  },

  getMeta(): Promise<BlogMeta> {
    return request<BlogMeta>('/blog/meta')
  },

  getArchive(): Promise<BlogArchive> {
    return request<BlogArchive>('/blog/archive')
  },

  getProfile(): Promise<Profile> {
    return request<Profile>('/blog/profile')
  },
}
