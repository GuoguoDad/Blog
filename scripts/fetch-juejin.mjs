#!/usr/bin/env node
/**
 * 从掘金抓取作者全部文章，落地为本地 Markdown + 本地图片。
 *
 * 用法:
 *   node scripts/fetch-juejin.mjs            # 增量：已有缓存直接复用
 *   node scripts/fetch-juejin.mjs --fresh    # 忽略缓存，全部重新抓
 *
 * 数据来源:
 *   1. 列表: POST https://api.juejin.cn/content_api/v1/article/query_list (游标分页)
 *   2. 正文: 文章页 HTML 中 window.__NUXT__ 的 state.view.column.entry.article_info.mark_content
 *   3. 图片: 下载到 public/images/，正文中的外链改写为站内路径（掘金签名图床 URL 会过期）
 */
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const POSTS_DIR = path.join(ROOT, 'src/content/posts')
const PUBLIC_DIR = path.join(ROOT, 'public')
const CACHE_DIR = path.join(ROOT, '.cache/juejin')

const USER_ID = '1636507895210350'
const FRESH = process.argv.includes('--fresh')
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

/** 文章 slug（可读的英文路径），key 为 article_id。新文章未配置时回退为 article_id */
const SLUGS = {
  '7691265576568094763': 'workbuddy-imagekit-upload-tool',
  '7677961696516096035': 'harmony-tab-linkage',
  '7606236473278054426': 'harmony-learning-project',
  '7265310874487783485': 'flutter-jd-mall-performance',
  '7260752483055353916': 'flutter-anchor-source-code',
  '7233951543115579447': 'flutter-jd-mall',
  '7166063614133010440': 'pull-to-refresh-demo',
  '7156490882827419656': 'file-upload-issues',
  '7140189345683603486': 'css-rain-effect',
  '7139734187665260581': 'css-five-star-red-flag',
  '7138295370265657375': 'css-heart-shape',
  '7138222823775928333': 'react-card-slider',
  '7136080037622579208': 'react-native-sticky-header',
  '7134899224985993230': 'astro-blog-quickstart',
  '7133404245310570526': 'redux-toolkit-intro',
  '7132680499956285477': 'commander-cli-scaffold',
  '7132359802948157477': 'css-layout-basics',
  '7132344941316931621': 'mobile-h5-stack-router',
  '7131939016697446430': 'javascript-prototype-chain',
  '7130830775863214093': 'android-staggered-grid',
  '7129314721307557918': 'wechat-miniprogram-poster',
  '7125703564713787423': 'webpack-plugin-mock',
  '7124580095368364040': 'parseint-quirks',
  '7124230173716643876': 'vite-react-antd-template',
  '7124210133248262152': 'husky-lint-staged-commitlint',
  '7097143690883563528': 'android-jd-app-react-native-hot-update',
  '7077789733077647367': 'android-recyclerview-nested-click',
}

const md5 = (s) => crypto.createHash('md5').update(s).digest('hex')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchWithRetry(url, options = {}, retries = 3) {
  let lastErr
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: { 'User-Agent': UA, Referer: 'https://juejin.cn/', ...(options.headers || {}) },
        signal: AbortSignal.timeout(30000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res
    } catch (err) {
      lastErr = err
      await sleep(800 * (i + 1))
    }
  }
  throw lastErr
}

async function readCache(name) {
  if (FRESH) return null
  const file = path.join(CACHE_DIR, name)
  if (!existsSync(file)) return null
  return fs.readFile(file, 'utf8')
}

async function writeCache(name, content) {
  await fs.mkdir(CACHE_DIR, { recursive: true })
  await fs.writeFile(path.join(CACHE_DIR, name), content)
}

/** 拉取文章列表（游标分页） */
async function fetchArticleList() {
  const cached = await readCache('list.json')
  if (cached) return JSON.parse(cached)

  const all = []
  let cursor = '0'
  for (let page = 0; page < 50; page++) {
    const res = await fetchWithRetry('https://api.juejin.cn/content_api/v1/article/query_list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: USER_ID, cursor, sort_type: 2 }),
    })
    const json = await res.json()
    if (json.err_no !== 0) throw new Error(`列表接口错误: ${json.err_msg}`)
    all.push(...json.data)
    if (!json.has_more) break
    cursor = json.cursor
  }
  await writeCache('list.json', JSON.stringify(all))
  return all
}

/** 从文章页 HTML 中取出文章详情 */
async function fetchPostEntry(articleId) {
  const cacheName = `post-${articleId}.html`
  let html = await readCache(cacheName)
  if (!html) {
    const res = await fetchWithRetry(`https://juejin.cn/post/${articleId}`)
    html = await res.text()
    if (!html.includes('window.__NUXT__=')) throw new Error('页面中未找到 __NUXT__ 初始状态（可能触发风控）')
    await writeCache(cacheName, html)
  }
  const start = html.indexOf('<script>window.__NUXT__=')
  const end = html.indexOf('</script>', start)
  const code = html.slice(start + '<script>'.length, end)
  const sandbox = { window: {} }
  vm.createContext(sandbox)
  vm.runInContext(code, sandbox, { timeout: 5000 })
  const entry = sandbox.window.__NUXT__?.state?.view?.column?.entry
  if (!entry?.article_info) throw new Error('初始状态中未找到文章详情')
  return entry
}

/** 下载单张图片，返回站内路径 */
async function downloadImage(url, destDir, baseName, { fallbackExt = '.png' } = {}) {
  const extFromType = (type) => {
    if (!type) return null
    if (type.includes('webp')) return '.webp'
    if (type.includes('png')) return '.png'
    if (type.includes('gif')) return '.gif'
    if (type.includes('svg')) return '.svg'
    if (type.includes('jpeg') || type.includes('jpg')) return '.jpg'
    return null
  }

  // 探测已存在文件（扩展名不确定，遍历一次）
  for (const ext of ['.webp', '.png', '.jpg', '.jpeg', '.gif', '.svg']) {
    if (existsSync(path.join(destDir, baseName + ext))) return baseName + ext
  }

  let res
  try {
    // CSDN 图床带掘金 Referer 会返回 403，这里不携带来源
    res = await fetchWithRetry(url, /csdnimg\.cn/.test(url) ? { headers: { Referer: '' } } : {})
  } catch (err) {
    console.warn(`  ! 图片下载失败 ${url.slice(0, 90)} (${err.message})`)
    return null
  }
  const type = res.headers.get('content-type') || ''
  if (!type.startsWith('image/')) {
    // 部分 CDN 返回 octet-stream，按 URL 推断
    if (type && type !== 'application/octet-stream') {
      console.warn(`  ! 非图片响应 ${type} ${url.slice(0, 90)}`)
      return null
    }
  }
  const buf = Buffer.from(await res.arrayBuffer())
  if (!buf.length) return null
  const urlExt = path.parse(new URL(url).pathname).ext.toLowerCase()
  const ext =
    extFromType(type) || (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(urlExt) ? urlExt : fallbackExt)
  const file = baseName + ext
  await fs.mkdir(destDir, { recursive: true })
  await fs.writeFile(path.join(destDir, file), buf)
  return file
}

const fmtDate = (sec) => new Date((Number(sec) + 8 * 3600) * 1000).toISOString().slice(0, 10)
const oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim()

/** 掘金新版文章只返回渲染后的 HTML（web_html_content），这里转回 Markdown */
function createTurndown() {
  const td = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    fence: '```',
    bulletListMarker: '-',
    emDelimiter: '*',
    strongDelimiter: '**',
    linkStyle: 'inlined',
  })
  td.use(gfm)

  // 掘金外链跳转 https://link.juejin.cn/?target=xxx → 还原真实地址
  td.addRule('juejinLink', {
    filter: (node) =>
      node.nodeName === 'A' && /link\.juejin\.cn\/?\?/.test(node.getAttribute('href') || ''),
    replacement: (content, node) => {
      const href = node.getAttribute('href') || ''
      try {
        const url = new URL(href)
        if (url.searchParams.get('target')) return `[${content}](${url.searchParams.get('target')})`
      } catch {
        /* ignore */
      }
      return content ? `[${content}](${href})` : ''
    },
  })

  // 去除残留的 <style> / 脚本
  td.remove(['style', 'script', 'noscript'])
  return td
}

/** 把 web_html_content 转成 Markdown */
function htmlToMarkdown(html) {
  const cleaned = String(html || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  let md = createTurndown().turndown(cleaned)
  md = md
    .replace(/\r\n/g, '\n')
    .replace(/^-\s{3}/gm, '- ') // 列表项多余空格
    .replace(/\n{3,}/g, '\n\n')
  return md.trim()
}

/** 取文章 Markdown 源：优先 mark_content，老文章用渲染后的 HTML 反推 */
function extractMarkdown(info) {
  if (info.mark_content && info.mark_content.trim()) return { md: info.mark_content.trim(), from: 'markdown' }
  if (info.web_html_content && info.web_html_content.trim()) {
    return { md: htmlToMarkdown(info.web_html_content), from: 'html' }
  }
  return { md: '', from: 'empty' }
}

function buildFrontmatter(data) {
  const lines = ['---']
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value) || typeof value === 'string') {
      lines.push(`${key}: ${JSON.stringify(value)}`)
    } else if (typeof value === 'number') {
      lines.push(`${key}: ${value}`)
    }
  }
  lines.push('---', '')
  return lines.join('\n')
}

async function processPost(listItem, index, total) {
  const articleId = listItem.article_id
  const listInfo = listItem.article_info
  const entry = await fetchPostEntry(articleId)
  const info = entry.article_info || listInfo
  const author = entry.author_user_info || {}
  const tags = (entry.tags || []).map((t) => t.tag_name).filter(Boolean)
  const category = entry.category?.category_name || ''
  const slug = SLUGS[articleId] || articleId
  const date = fmtDate(info.ctime)

  // ----- 图片本地化 -----
  const imgDir = path.join(PUBLIC_DIR, 'images/posts', slug)
  const imgUrlPrefix = `/images/posts/${slug}`
  let markdown = ''
  {
    const { md, from } = extractMarkdown(info)
    markdown = md
    if (from === 'empty') throw new Error('文章正文为空（mark_content 与 web_html_content 均无内容）')
  }
  let imageCount = 0

  const imageTasks = []
  markdown = markdown.replace(/(!\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g, (match, prefix, url, suffix) => {
    if (!/^https?:\/\//.test(url)) return match
    const baseName = `${String(imageTasks.length + 1).padStart(2, '0')}-${md5(url).slice(0, 8)}`
    imageTasks.push({ url, baseName, token: `__IMG_${imageTasks.length}__` })
    return `${prefix}__IMG_${imageTasks.length - 1}__${suffix}`
  })

  const results = []
  for (let i = 0; i < imageTasks.length; i += 4) {
    const batch = imageTasks.slice(i, i + 4)
    const files = await Promise.all(batch.map((t) => downloadImage(t.url, imgDir, t.baseName)))
    results.push(...files)
  }
  results.forEach((file, i) => {
    const token = `__IMG_${i}__`
    if (file) {
      markdown = markdown.replace(token, `${imgUrlPrefix}/${file}`)
      imageCount++
    } else {
      // 下载失败保留原外链
      markdown = markdown.replace(token, imageTasks[i].url)
    }
  })

  // ----- 封面本地化 -----
  let cover = ''
  const rawCover = info.cover_image || listInfo.cover_image || ''
  if (rawCover) {
    const coverFile = await downloadImage(rawCover, path.join(PUBLIC_DIR, 'images/covers'), slug, {
      fallbackExt: '.webp',
    })
    if (coverFile) cover = `/images/covers/${coverFile}`
  }

  // ----- 写入 Markdown -----
  const frontmatter = buildFrontmatter({
    title: oneLine(info.title),
    slug,
    date,
    updated: fmtDate(info.mtime || info.ctime),
    category,
    tags,
    brief: oneLine(info.brief_content).slice(0, 120),
    cover,
    views: Number(info.view_count) || 0,
    likes: Number(info.digg_count) || 0,
    collects: Number(info.collect_count) || 0,
    comments: Number(info.comment_count) || 0,
    source: `https://juejin.cn/post/${articleId}`,
  })

  const body = markdown.replace(/\r\n/g, '\n').trim() + '\n'
  await fs.writeFile(path.join(POSTS_DIR, `${slug}.md`), frontmatter + body)

  console.log(
    `[${index + 1}/${total}] ${date} ${slug}.md  (${(body.length / 1024).toFixed(1)}KB, 图片 ${imageCount}/${imageTasks.length})`
  )

  return { author, slug }
}

async function main() {
  await fs.mkdir(POSTS_DIR, { recursive: true })
  console.log('→ 拉取文章列表…')
  const list = await fetchArticleList()
  console.log(`→ 共 ${list.length} 篇文章`)

  // 清理已不存在文章的旧 markdown / 图片（防止改名后残留）
  const validSlugs = new Set(list.map((it) => SLUGS[it.article_id] || it.article_id))

  let author = null
  const failures = []
  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    try {
      const r = await processPost(item, i, list.length)
      if (!author && r.author?.user_name) author = r.author
    } catch (err) {
      failures.push({ id: item.article_id, title: item.article_info?.title, error: err.message })
      console.error(`[${i + 1}/${list.length}] 失败 ${item.article_id}: ${err.message}`)
    }
    await sleep(150)
  }

  for (const name of await fs.readdir(POSTS_DIR)) {
    if (name.endsWith('.md') && !validSlugs.has(name.replace(/\.md$/, ''))) {
      await fs.rm(path.join(POSTS_DIR, name))
      console.log(`- 移除已下线的文章 ${name}`)
    }
  }

  // ----- 作者信息 -----
  if (author) {
    const avatarFile = await downloadImage(author.avatar_large, path.join(PUBLIC_DIR, 'images'), 'avatar', {
      fallbackExt: '.jpg',
    })
    const totalViews = list.reduce((sum, it) => sum + (Number(it.article_info?.view_count) || 0), 0)
    const totalLikes = list.reduce((sum, it) => sum + (Number(it.article_info?.digg_count) || 0), 0)
    const profile = {
      name: author.user_name,
      bio: author.description || '',
      jobTitle: author.job_title || '',
      avatar: avatarFile ? `/images/${avatarFile}` : '',
      juejin: `https://juejin.cn/user/${USER_ID}/posts`,
      articleCount: list.length,
      followers: Number(author.follower_count) || 0,
      totalViews,
      totalLikes,
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    await fs.writeFile(path.join(ROOT, 'src/content/profile.json'), JSON.stringify(profile, null, 2) + '\n')
    console.log(`→ 作者信息已写入 src/content/profile.json（${profile.name}）`)
  }

  if (failures.length) {
    console.error(`\n完成，但有 ${failures.length} 篇失败:`)
    failures.forEach((f) => console.error(`  - ${f.id} ${f.title}: ${f.error}`))
    process.exitCode = 1
  } else {
    console.log('\n全部完成 ✓')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
