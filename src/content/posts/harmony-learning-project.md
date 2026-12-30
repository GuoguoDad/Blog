---
title: "外包归来，团队巨变：我的鸿蒙开发学习项目"
slug: "harmony-learning-project"
date: "2026-02-14"
updated: "2026-03-02"
category: "客户端"
tags: ["HarmonyOS","ArkTS","ArkUI"]
brief: "前言 在外包项目驻场半年后，我回到公司，惊讶地发现原先一起开发App的同事们已被优化或调离原岗。正当感慨时，新的App需求下达，而且必须支持鸿蒙系统。面对突如其来的挑战，我只好硬着头皮自学鸿蒙开发，于"
cover: "/images/covers/harmony-learning-project.webp"
views: 140
likes: 2
collects: 1
comments: 1
source: "https://juejin.cn/post/7606236473278054426"
---
## 前言

在外包项目驻场半年后，我回到公司，惊讶地发现原先一起开发App的同事们已被优化或调离原岗。正当感慨时，新的App需求下达，而且必须支持鸿蒙系统。面对突如其来的挑战，我只好硬着头皮自学鸿蒙开发，于是有了这个项目， 高仿某东商城harmony版本，个人学习harmony项目

1.  鸿蒙官方状态管理
2.  使用@hzw/zrouter路由管理
3.  网络使用@ohos/axios进行封装
4.  使用node项目mock服务端接口(mock\_server目录)
5.  目前实现了首页、分类、购物车、我的、商品详情

## 鸿蒙简介

鸿蒙系统（HarmonyOS）是华为公司自主研发的一款面向全场景的分布式操作系统。该系统基于微内核架构设计，其核心优势在于通过分布式软总线技术，打破单一设备局限，实现手机、平板、电脑、智能家居等多设备间的无缝协同和自由流转，为用户提供“万物互联”的智慧体验。纯血鸿蒙从底层内核到应用生态彻底摆脱对安卓的依赖，成为继苹果iOS和安卓之后的全球第三大移动操作系统。

## ArkTS

1.  ArkTS是一种设计用于构建高性能应用的编程语言。它在继承TypeScript语法的基础上进行了优化，以提供更高的性能和开发效率。
2.  TypeScript是在JavaScript基础上通过添加类型定义扩展而来的，ArkTS则是TypeScript的进一步扩展。
3.  ArkTS的一大特性是它专注于低运行时开销(强类型语言)。
4.  ArkTS提供与TypeScript和JavaScript的无缝互通。

## 开发环境

DevEco Studio 6.0.2 Release  
HarmonyOS 6.0.2  
mock\_server nodejs: v18.20.6

## 关于运行

1.  cd mock\_server
2.  npm i 安装依赖
3.  npm run mock
4.  修改 common -> EnvConstants -> EnvConfig -> baseUrl 改为本机ip

## 效果

| 首页 | 分类 | 购物车 |
| --- | --- | --- |
| ![](/images/posts/harmony-learning-project/01-d1f99abe.gif) | ![](/images/posts/harmony-learning-project/02-a9f03f98.webp) | ![](/images/posts/harmony-learning-project/03-1663ab57.webp) |

| 我的 | 商品详情 |
| --- | --- |
| ![](/images/posts/harmony-learning-project/04-f96c7548.webp) | ![转存失败，建议直接上传图片文件](/images/posts/harmony-learning-project/05-eb089452.webp) |

## 第三方框架

| 库 | 功能 |
| --- | --- |
| **@hzw/zrouter** | **路由管理** |
| **@ohos/axios** | **网络框架** |
| **@pura/harmony-utils** | **工具库** |
| **@ohos/imageknife** | **图片显示** |
| **@pura/harmony-dialog** | **弹窗组件** |

## 声明

⚠️本APP仅限于学习交流使用，请勿用于其它商业用途

⚠️项目中使用的图片及字体等资源如有侵权请联系作者删除

⚠️如使用本项目代码造成侵权与作者无关

## 项目地址

[github.com/GuoguoDad/j…](https://github.com/GuoguoDad/jdMall_Harmony)
