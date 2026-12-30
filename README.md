# GuoguoDad 的个人博客

用 **Vite + React + TypeScript + Tailwind CSS** 写的前端博客，内容来自掘金账号 [GuoguoDad](https://juejin.cn/user/1636507895210350/posts)。
文章与作者信息统一存放在 PostgreSQL 中，由 `server/` 下的 **NestJS + TypeORM** 服务提供查询接口，前端运行时全部通过接口获取数据；`src/content/posts/*.md` 作为内容源文件保留，由导入脚本写入数据库，运行时不直接读取。

## 特性

- 首页：全站检索（标题 / 摘要 / 标签）、分类与标签筛选、默认按发布时间倒序、滚动到底自动加载更多
- 文章页：Markdown 渲染、代码高亮与一键复制、桌面端右侧吸顶目录（移动端折叠目录）、阅读进度条、图片灯箱、上一篇 / 下一篇、标签跳转
- 归档页：按年份整理全部文章
- 关于页：作者信息与技术方向
- 主题切换：浅色 / 深色 / 跟随系统三档，选择保存在 `localStorage`，跟随系统时会随系统外观实时切换，首屏有防闪烁内联脚本
- 响应式：手机、平板、桌面自适应，无横向溢出

## 快速开始

项目分为两部分：根目录是前端（Vite），`server/` 是 NestJS 接口服务（默认 `3002` 端口，数据库连接见 `server/config/dev.env`）。

```bash
# 1. 前端依赖
npm install
# 2. 后端依赖
pnpm --dir server install
# 3. 把 src/content/posts/*.md 与 profile.json 导入数据库（可重复执行，启动后端时会自动建表）
npm run import:posts
# 4. 启动后端接口（http://127.0.0.1:3002）
npm run dev:server
# 5. 另开终端启动前端（/blog-api 会代理到 127.0.0.1:3002）
npm run dev        # http://localhost:5173
```

其他命令：

```bash
npm run typecheck  # TypeScript 类型检查（tsc --noEmit，strict 模式）
npm run build      # 类型检查 + 生产构建，输出到 dist/
npm run preview    # 本地预览构建产物 http://localhost:4173（同样代理 /blog-api 到 3002）
npm run fetch      # 从掘金同步文章到本地 Markdown（增量，复用 .cache/juejin 缓存）
npm run fetch -- --fresh   # 忽略缓存，重新抓取全部文章与图片
```

> 提示：`npm run preview` 和 `npm run build` 的产物都依赖接口。开发/预览通过 Vite 代理访问 `/blog-api`；部署到静态托管时，设置环境变量 `VITE_API_BASE=https://你的接口地址` 重新构建即可。
>
> Vite 8 同一项目同时只允许运行一个 dev 进程。如果启动时报 `vite:command-lock` / `Found another Vite dev process for this project`，说明已经有一个 `npm run dev` 在运行，先关掉它即可；确实需要同时开第二个时用 `npm run dev -- --bypass-lock`。

## 内容同步机制

内容链路：掘金 -> 本地 Markdown -> 数据库 -> NestJS 接口 -> 前端。

1. `scripts/fetch-juejin.mjs` 调用掘金文章列表接口拉取作者全部文章（游标分页）
2. 逐篇请求文章页，从页面初始状态中取出 `mark_content`（老文章没有 Markdown 源时用渲染后的 HTML 经 Turndown 反推）
3. 正文外链图片下载到 `public/images/posts/<slug>/`，封面下载到 `public/images/covers/`，Markdown 中的图片地址改写为站内路径
4. 每篇文章输出一个 `src/content/posts/<slug>.md`，作者信息写入 `src/content/profile.json`
5. `npm run import:posts` 执行 `server/src/scripts/import-blog.ts`，解析 frontmatter、计算阅读时长/缩略图/渐变下标，按 slug 幂等写入数据库（删除文件中已不存在的文章）

### 新增文章

- 作者发布新文章后执行 `npm run fetch`，再执行 `npm run import:posts` 即可，正文、封面、统计数会一起更新。
- 新文章默认用文章 ID 作为 slug；想换成可读的英文路径，在 `scripts/fetch-juejin.mjs` 的 `SLUGS` 里加一条 `'文章ID': '英文-slug'` 再执行一次 `npm run fetch` 和 `npm run import:posts`。
- 已下线（或删除）的文章，会在下次抓取和导入时从 Markdown 目录和数据库中一并移除。

### 数据库表与接口

数据库为 PostgreSQL，表结构由 TypeORM `synchronize` 自动维护（实体见 `server/src/entity/blog-*.entity.ts`）：

| 表 | 说明 | 关键字段 |
| --- | --- | --- |
| `blog_posts` | 文章（一行对应一篇 Markdown） | `slug` 唯一、`title`、`date`、`updated`、`category_id`、`brief`、`cover`、`thumbnail`、`markdown`、`reading_time`、`views/likes/collects/comments`、`source`、`gradient_index` |
| `blog_categories` | 分类 | `name` 唯一、`sort` |
| `blog_tags` | 标签 | `name` 唯一 |
| `blog_post_tags` | 文章-标签多对多关联 | `post_id` + `tag_id` 联合主键，级联删除 |
| `blog_profile` | 作者信息（单行，`id = 1`） | `name`、`bio`、`job_title`、`avatar`、`juejin`、`article_count`、`followers`、`total_views`、`total_likes`、`updated_at` |

NestJS 接口（统一响应 `{ code, data, message, success }`，Swagger 见 `http://127.0.0.1:3002/api`）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/blog/posts` | 文章列表，支持 `q` / `category` / `tag` / `page` / `pageSize`（默认 9，最大 50），返回 `{ list, total, page, pageSize, hasMore }` |
| GET | `/blog/posts/:slug` | 文章详情，返回 `{ post, prev, next }`（含 Markdown 正文、上一篇 / 下一篇），不存在返回 404 |
| GET | `/blog/meta` | 站点元信息：`total`、`latestUpdated`、`profile`、`categories`、`tags`（含文章数） |
| GET | `/blog/archive` | 归档：`{ total, years: [{ year, posts }] }` |
| GET | `/blog/profile` | 作者信息 |

### Markdown 文件格式

```md
---
title: "文章标题"
slug: "css-heart-shape"
date: "2022-09-01"
updated: "2022-09-02"
category: "前端"
tags: ["CSS", "SCSS", "前端"]
brief: "文章摘要"
cover: "/images/covers/css-heart-shape.png"
views: 2941
likes: 8
collects: 18
comments: 11
source: "https://juejin.cn/post/7138295370265657375"
---

正文 Markdown……
```

字段说明：`cover` 为空时，卡片会自动使用正文第一张图；连正文图也没有时，会用按 slug 生成的渐变封面兜底。

## 目录结构

```
blog/
├─ public/
│  ├─ favicon.svg
│  └─ images/                # 本地化的头像、封面、正文图片
├─ scripts/
│  └─ fetch-juejin.mjs       # 掘金 -> Markdown 同步脚本（独立 Node 工具脚本）
├─ server/                   # NestJS + TypeORM 接口服务
│  ├─ config/dev.env         # 数据库等环境配置
│  ├─ src/
│  │  ├─ entity/blog-*.ts    # 博客实体（文章/分类/标签/作者）
│  │  ├─ controller/blog.controller.ts
│  │  ├─ service/blog.service.ts / blog-import.service.ts
│  │  ├─ scripts/import-blog.ts  # Markdown -> 数据库导入脚本
│  │  └─ ...
│  └─ package.json
├─ src/
│  ├─ components/            # Layout、PostCard、Cover、Toc、ThemeToggle、Icons（.tsx）
│  ├─ content/
│  │  ├─ posts/*.md          # 每篇文章一个 Markdown 文件（导入数据源）
│  │  └─ profile.json        # 作者信息与统计（导入数据源）
│  ├─ lib/
│  │  ├─ types.ts            # Post、PostDetail、Profile、BlogMeta 等公共类型
│  │  ├─ api.ts              # 接口请求封装（fetch + 统一响应解包）
│  │  ├─ blog-context.tsx    # 站点元信息全局上下文（BlogMetaProvider）
│  │  ├─ blog-hooks.ts       # usePostList / usePostDetail / useAsync
│  │  ├─ covers.ts           # 渐变封面配置
│  │  ├─ markdown.ts         # marked + highlight.js 渲染与标题锚点
│  │  ├─ theme.ts            # 主题模式读取/应用/监听（useTheme）
│  │  ├─ hooks.ts / utils.ts
│  ├─ pages/                 # 首页、文章、归档、关于、404（.tsx）
│  ├─ App.tsx
│  ├─ main.tsx
│  ├─ vite-env.d.ts
│  └─ index.css              # Tailwind 入口 + 正文排版样式
├─ index.html
├─ tsconfig.json             # strict 模式 + bundler 模块解析
├─ vite.config.ts
└─ package.json
```

## TypeScript 说明

- 前端源码全部为 TypeScript（`.ts` / `.tsx`），开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`verbatimModuleSyntax`。
- 数据结构集中在 `src/lib/types.ts`：`Post`、`PostDetail`、`Profile`、`BlogMeta`、`PostListResult` 等，与 NestJS 接口返回结构一一对应。
- `marked` 的自定义渲染器、`highlight.js` 语言包均有完整类型推导；接口响应在 `src/lib/api.ts` 中统一解包并做错误处理。
- `npm run build` 会先执行 `tsc --noEmit`，类型不通过不会产出构建结果。
- `scripts/fetch-juejin.mjs` 是不参与前端打包的独立 Node 工具脚本，因此保留 `.mjs`。

## 主题切换

- 页头右侧的按钮提供三档：**浅色**、**深色**、**跟随系统**（默认），菜单支持点击外部或 `Esc` 关闭。
- 实现见 `src/lib/theme.ts`：切换时给 `<html>` 加/移除 `dark` 类并同步 `color-scheme` 与 `theme-color`，选择写入 `localStorage` 的 `theme` 键（`light` / `dark` / `system`）。
- 跟随系统模式监听 `prefers-color-scheme` 变化，系统切换深浅色时页面实时跟随；多标签页之间通过 `storage` 事件同步。
- `index.html` 中有一段内联脚本在首屏渲染前先设置 `dark` 类，避免深色模式下刷新时白屏闪烁。
- 深色样式基于 Tailwind CSS 4 的 `@custom-variant dark`（`html.dark` 下生效），文章正文排版另有一套 `html.dark .prose-article` 规则在 `src/index.css`。

## 部署

`npm run build` 后把 `dist/` 部署到任意静态托管即可（接口地址通过 `VITE_API_BASE` 指定）。站点使用 `BrowserRouter`（history 路由），服务器需要把未知路径回退到 `index.html`：

- **Nginx**：`location / { try_files $uri $uri/ /index.html; }`
- **Vercel**：`vercel.json` 加 `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- **Netlify**：`public/_redirects` 写 `/* /index.html 200`
- **GitHub Pages**：不支持 history 回退，需把 `src/main.tsx` 里的 `BrowserRouter` 换成 `HashRouter`（或改用 404.html 方案）

## 技术栈

Vite 8 · React 19 · TypeScript 5.9 · React Router 7 · Tailwind CSS 4 · marked · highlight.js · turndown（抓取脚本使用）
