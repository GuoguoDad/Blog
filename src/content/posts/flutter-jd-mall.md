---
title: "高仿某东商城flutter版本，个人学习flutter项目"
slug: "flutter-jd-mall"
date: "2023-05-17"
updated: "2023-06-27"
category: "Android"
tags: ["Flutter","Redux","Dart"]
brief: "前言 高仿某东商城flutter版本，个人学习flutter项目 使用flutter_redux状态管理 网络使用dio进行了简单的封装 使用node项目mock服务端接口(mock_server目录"
cover: ""
views: 1058
likes: 12
collects: 21
comments: 20
source: "https://juejin.cn/post/7233951543115579447"
---
# 前言

高仿某东商城flutter版本，个人学习flutter项目

1.  使用flutter\_redux状态管理
2.  网络使用dio进行了简单的封装
3.  使用node项目mock服务端接口(mock\_server目录)
4.  目前只实现了首页、分类、购物车、我的，商品详情、webview加载h5模块

- ### 同款Android Kotlin版本（ [github.com/GuoguoDad/j…](https://github.com/GuoguoDad/jd_mall.git) ）
    
- ### 参考学习书籍《Flutter实战·第二版》（ [book.flutterchina.club/](https://book.flutterchina.club/) ）
    

# flutter 简介

Flutter 是 Google 推出的一款开源的 UI 工具包，用于构建高性能、高保真度的移动、Web 和桌面应用程序。Flutter 使用自己的渲染引擎来绘制 UI，从而提供更快的性能和更好的用户体验。Flutter 还提供了丰富的构建工具、库和插件，使得开发者可以更快速地构建应用程序。

![flutter.png](/images/posts/flutter-jd-mall/01-751c0e8a.webp)

Flutter框架具有如下的一些特点：

1.  渲染引擎可以提供高性能的 UI 渲染，支持 60fps 的动画效果，据说，性能比原生都强。
2.  多端体验一致性强，因为他有自己的渲染引擎，脱离原生那套UI束缚。
3.  使用 Dart 语言，具有强类型、高效和易于学习的特点，基本上，你会写JS，这个上手很快。
4.  支持快速迭代和热重载，使得开发者可以更快速地进行开发，Ctrl+S马上就看到你的变更。
5.  支持跨平台开发，可以在 Android、iOS、Web 和桌面上运行，真正的全平台，可谓是一网打尽。
6.  提供了丰富的 UI 组件和插件，使得开发者可以更快速地构建应用程序。社区插件也非常丰富 ，pub.dev，基本上你能想到的所有插件他都有，就是算没有，自己懂Android和iOS开发，封装一个也非常简单，都有套路模版。

# flutter\_redux

![image](/images/posts/flutter-jd-mall/02-dee5fb85.webp) ![image](/images/posts/flutter-jd-mall/03-97326947.webp)

1.  封装需要共享的数据
2.  封装需要发送的消息（同时也有区分动作的作用）
3.  数据修改与分发
4.  声明 store
5.  接受与更新
6.  触发

# 启动mock\_server

1.  cd mock\_server
2.  执行 npm i 安装依赖
3.  npm run mock

# 效果

## 首页

![home1.gif](/images/posts/flutter-jd-mall/04-03348396.webp) |

![home5.gif](/images/posts/flutter-jd-mall/05-2793acf4.webp)

## 分类

![category2.gif](/images/posts/flutter-jd-mall/06-da37f03a.webp)

## 购物车

![cart.gif](/images/posts/flutter-jd-mall/07-c9160f3b.webp)

## 我的

![mine.gif](/images/posts/flutter-jd-mall/08-bf21f870.webp)

## 商品详情

![detail.gif](/images/posts/flutter-jd-mall/09-101b9c66.webp)

## webview加载h5

![webview.gif](/images/posts/flutter-jd-mall/10-c41ff5c7.webp)

# 第三方框架

| 库 | 功能 |
| --- | --- |
| **dio** | **网络框架** |
| **shared\_preferences** | **本地数据缓存** |
| **flutter\_redux** | **redux** |
| **device\_info** | **设备信息** |
| **connectivity** | **网络链接** |
| **json\_annotation** | **json模板** |
| **json\_serializable** | **json模板** |
| **photo\_view** | **图片预览** |
| **path\_provider** | **本地路径** |
| **cached\_network\_image** | **图片显示** |

# 项目源码

[github.com/GuoguoDad/j…](https://github.com/GuoguoDad/jd_mall_flutter.git)
