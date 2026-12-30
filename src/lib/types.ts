export interface Profile {
  name: string
  bio: string
  jobTitle: string
  avatar: string
  juejin: string
  articleCount: number
  followers: number
  totalViews: number
  totalLikes: number
  updatedAt: string
}

export interface Post {
  slug: string
  title: string
  date: string
  updated: string
  category: string
  tags: string[]
  brief: string
  cover: string
  thumbnail: string
  markdown?: string
  readingTime: number
  views: number
  likes: number
  collects: number
  comments: number
  source: string
  gradientIndex: number
}

export interface PostDetail extends Post {
  markdown: string
}

export interface PostListResult {
  list: Post[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface PostDetailResult {
  post: PostDetail
  prev: Post | null
  next: Post | null
}

export interface Heading {
  id: string
  text: string
  depth: number
}

export interface TagCount {
  name: string
  count: number
}

export interface ArchiveYear {
  year: string
  posts: Post[]
}

export interface BlogArchive {
  total: number
  years: ArchiveYear[]
}

export interface BlogMeta {
  total: number
  latestUpdated: string
  profile: Profile
  categories: TagCount[]
  tags: TagCount[]
}

export interface CoverGradient {
  from: string
  via: string
  to: string
  ink: string
}
