---
title: "vite3 + react18 + antd + redux toolkit + react-router6 搭建React项目"
slug: "vite-react-antd-template"
date: "2022-07-25"
updated: "2022-08-17"
category: "前端"
tags: ["前端"]
brief: "vite3 + react18 + router6 + antd 搭建react项目，配置 husky + lint-staged + prettier"
cover: "/images/covers/vite-react-antd-template.jpg"
views: 1341
likes: 7
collects: 10
comments: 3
source: "https://juejin.cn/post/7124230173716643876"
---
## 创建项目

```kotlin
npm init vite@latest vite-react-app -- --template react
```

## 安装依赖

```css
npm i react-router react-router-dom antd redux redux-react @reduxjs/toolkit -S
```

## vite配置

```css
import { ConfigEnv, defineConfig, loadEnv, UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import checker from 'vite-plugin-checker'
import legacy from '@vitejs/plugin-legacy'
import eslintPlugin from 'vite-plugin-eslint'
import { viteMockServe } from 'vite-plugin-mock'
import { createHtmlPlugin } from 'vite-plugin-html'
import { createStyleImportPlugin, AntdResolve } from 'vite-plugin-style-import'
import * as path from 'path'
import { wrapperEnv } from './src/kits/util/getEnv'

// https://vitejs.dev/config/
export default defineConfig( (mode: ConfigEnv): UserConfig => {
  const localEnabled = (process.env.useMock as unknown as boolean) || false
  const env = loadEnv(process.env.appEnv!, process.cwd(), 'APP_');
  const viteEnv = wrapperEnv(env)

  return  {
    plugins: [
      react(),
      legacy({
        targets: ['defaults', 'not IE 11']
      }),
      checker({
        typescript: true
      }),
      createHtmlPlugin({
        entry: './src/index.tsx',
        inject: {
          data: {
            title: viteEnv.APP_DOCUMENT_TITLE
          }
        }
      }),
      eslintPlugin(),
      createStyleImportPlugin({
        resolves: [AntdResolve()]
      }),
      viteMockServe({
        mockPath: 'mock',
        localEnabled,
        prodEnabled: false,
        watchFiles: true
      })
    ],
    resolve: {
      alias: {
        '~antd': path.resolve(__dirname, './node_modules/antd'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@comps': path.resolve(__dirname, './src/components'),
        '@http': path.resolve(__dirname, './src/http/fetch'),
        '@img': path.resolve(__dirname, './src/assets/images'),
        '@kits': path.resolve(__dirname, './src/kits'),
        '@store': path.resolve(__dirname, './src/store')
      }
    },
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          modifyVars: {
            '@primary-color': '#4377FE',//设置antd主题色
          }
        }
      }
    },
    envPrefix: 'APP_',
    server: {
      port: 3000,
      open: 'http://127.0.0.1:3000/#/user/list',
      cors: true
    },
    build: {
      outDir: "dist",
      rollupOptions: {
        output: {
          chunkFileNames: "assets/js/[name]-[hash].js",
          entryFileNames: "assets/js/[name]-[hash].js",
          assetFileNames: "assets/[ext]/[name]-[hash].[ext]"
        }
      }
    }
  }
})
```

注意：这里虽然用createStyleImportPlugin配置了AntdResolve， 但是antd依然样式有问题

![image.png](/images/posts/vite-react-antd-template/01-03013d42.webp) 解决办法：

```javascript
'~antd': path.resolve(__dirname, './node_modules/antd')
```

## husky + lint-staged + prettier 配置

```javascript
1、npx husky install

2、npx husky add .husky/pre-commit "yarn lint-staged --allow-empty"

3、 pageckage.json 中增加

"husky": {
  "hooks": {
    "pre-commit": "lint-staged"
  }
},
"lint-staged": {
  "src/**/*.{js,jsx,ts,tsx}": [
    "eslint --fix",
    "prettier --write --loglevel warn"
  ],
  "src/**/*.{less,postcss,css,scss}": [
    "stylelint --fix --custom-syntax postcss-less --cache --cache-location node_modules/.cache/stylelint/"
  ]
}
```

## 效果

![iShot\_2022-07-25\_17.02.18.png](/images/posts/vite-react-antd-template/02-705f165e.webp)

![iShot\_2022-07-25\_17.02.37.png](/images/posts/vite-react-antd-template/03-bf7acdc5.webp)

## 项目地址

[github.com/GuoguoDad/r…](https://github.com/GuoguoDad/react-template-vite)

## 结束语

- 👀 目前专注于前端
- ⚙️ 在react、react-native开发方面有丰富的经验
- 🔭 最近在学习安卓，有自己的开源安卓项目，集成react-native热更新功能
- 我❤️ 思考、学习、编码和健身
- 如果文章对您有帮助，三连支持一下～O(∩\_∩)O谢谢！
