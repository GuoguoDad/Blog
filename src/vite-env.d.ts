/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 博客接口基础地址，默认 /blog-api（开发环境由 Vite 代理到 NestJS） */
  readonly VITE_API_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
