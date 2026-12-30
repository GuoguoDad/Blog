import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 开发 / 预览时把 /blog-api 代理到本机 NestJS 服务（server 默认 3002 端口）
const apiProxy = {
  '/blog-api': {
    target: 'http://127.0.0.1:3002',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/blog-api/, ''),
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    proxy: apiProxy,
  },
})
