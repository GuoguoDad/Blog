import { Marked } from 'marked'
import type { Tokens } from 'marked'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import css from 'highlight.js/lib/languages/css'
import scss from 'highlight.js/lib/languages/scss'
import less from 'highlight.js/lib/languages/less'
import bash from 'highlight.js/lib/languages/bash'
import ini from 'highlight.js/lib/languages/ini'
import kotlin from 'highlight.js/lib/languages/kotlin'
import csharp from 'highlight.js/lib/languages/csharp'
import yaml from 'highlight.js/lib/languages/yaml'
import php from 'highlight.js/lib/languages/php'
import c from 'highlight.js/lib/languages/c'
import perl from 'highlight.js/lib/languages/perl'
import dart from 'highlight.js/lib/languages/dart'
import scala from 'highlight.js/lib/languages/scala'
import arduino from 'highlight.js/lib/languages/arduino'
import json from 'highlight.js/lib/languages/json'
import xml from 'highlight.js/lib/languages/xml'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'
import sql from 'highlight.js/lib/languages/sql'
import type { Heading } from './types'

// 文章里出现过的语言 + 几个常用补充，按需注册以减小打包体积
const LANGUAGES = {
  javascript,
  typescript,
  css,
  scss,
  less,
  bash,
  ini,
  kotlin,
  csharp,
  yaml,
  php,
  c,
  perl,
  dart,
  scala,
  arduino,
  json,
  xml,
  python,
  java,
  sql,
}

for (const [name, language] of Object.entries(LANGUAGES)) {
  hljs.registerLanguage(name, language)
}

const LANG_ALIAS: Record<string, string> = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  html: 'xml',
  vue: 'xml',
  yml: 'yaml',
  'c++': 'cpp',
  cs: 'csharp',
  kt: 'kotlin',
  py: 'python',
  rb: 'ruby',
}

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] ?? char)
}

/** 去掉行内 Markdown 标记，拿到目录里展示的纯文本 */
function plainInline(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function slugify(text: string, used: Set<string>): string {
  const base =
    plainInline(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/[\s-]+/g, '-') || 'section'
  let id = `h-${base}`
  let counter = 1
  while (used.has(id)) {
    id = `h-${base}-${counter++}`
  }
  used.add(id)
  return id
}

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function highlightCode(raw: string, lang: string): { html: string; language: string } {
  const resolved = LANG_ALIAS[lang] || lang
  if (resolved && hljs.getLanguage(resolved)) {
    try {
      return {
        html: hljs.highlight(raw, { language: resolved, ignoreIllegals: true }).value,
        language: resolved,
      }
    } catch {
      /* fallthrough */
    }
  }
  return { html: escapeHtml(raw), language: lang || 'text' }
}

export interface RenderResult {
  html: string
  headings: Heading[]
}

export interface RenderOptions {
  title?: string
}

/**
 * 把一篇 Markdown 渲染成 HTML，同时收集标题用于目录。
 * 每次调用创建独立实例，避免标题 id 在文章之间串扰。
 */
export function renderMarkdown(markdown: string, options: RenderOptions = {}): RenderResult {
  const { title = '' } = options
  let source = markdown.replace(/\r\n/g, '\n').trim()

  // 正文开头与页面标题重复的一级标题直接去掉，避免详情页标题出现两次
  const firstLine = source.split('\n')[0]
  if (firstLine.startsWith('# ') && normalize(firstLine.slice(2)) === normalize(title)) {
    source = source.slice(firstLine.length).trimStart()
  }

  const headings: Heading[] = []
  const usedIds = new Set<string>()

  const marked = new Marked({ gfm: true, breaks: false })
  marked.use({
    renderer: {
      heading(token: Tokens.Heading) {
        const inner = this.parser ? this.parser.parseInline(token.tokens) : escapeHtml(token.text)
        const id = slugify(token.text, usedIds)
        headings.push({ id, text: plainInline(token.text), depth: token.depth })
        return `<h${token.depth} id="${id}">${inner}<a class="heading-anchor" href="#${id}" aria-label="链接到本节">#</a></h${token.depth}>`
      },
      code(token: Tokens.Code) {
        const raw = token.text || ''
        const lang = (token.lang || '').trim().split(/\s+/)[0].toLowerCase()
        const { html, language } = highlightCode(raw, lang)
        return [
          `<div class="code-block">`,
          `<div class="code-block-head">`,
          `<span class="code-block-lang">${escapeHtml(language)}</span>`,
          `<button type="button" class="code-copy" data-copy aria-label="复制代码">复制</button>`,
          `</div>`,
          `<pre><code class="hljs${lang ? ` language-${escapeHtml(LANG_ALIAS[lang] || lang)}` : ''}">${html}</code></pre>`,
          `</div>`,
        ].join('')
      },
      link(token: Tokens.Link) {
        const href = token.href || ''
        const inner = this.parser ? this.parser.parseInline(token.tokens) : escapeHtml(token.text)
        const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : ''
        const external = /^https?:\/\//i.test(href)
        return `<a href="${escapeHtml(href)}"${titleAttr}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inner}</a>`
      },
      image(token: Tokens.Image) {
        const src = token.href || ''
        const alt = token.text || ''
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async" />`
      },
    },
  })

  let html = marked.parse(source, { async: false })

  // 表格在移动端允许横向滚动
  html = html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')

  return { html, headings }
}
