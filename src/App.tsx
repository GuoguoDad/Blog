import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ArchivePage from './pages/ArchivePage'
import AboutPage from './pages/AboutPage'
import NotFoundPage from './pages/NotFoundPage'
import { BlogMetaProvider } from './lib/blog-context'

// 文章页需要 marked + highlight.js，按需加载，减小首页体积
const PostPage = lazy(() => import('./pages/PostPage'))

function PageLoading() {
  return (
    <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-32 text-sm text-zinc-400">
      正在加载…
    </div>
  )
}

export default function App() {
  return (
    <BlogMetaProvider>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts/:slug" element={<PostPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BlogMetaProvider>
  )
}
