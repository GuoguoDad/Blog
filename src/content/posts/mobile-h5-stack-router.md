---
title: "【项目路由】移动端h5项目，模拟移动端栈路由"
slug: "mobile-h5-stack-router"
date: "2022-08-16"
updated: "2022-08-18"
category: "前端"
tags: ["前端"]
brief: "效果 为什么不用react-router 移动端打开页面其实是栈的入栈操作，关闭页面是栈的出栈操作，而传统的h5路由，如react-router是不具备栈这个特性的，满足不了移动端的需求 栈路由 栈路"
cover: "/images/covers/mobile-h5-stack-router.png"
views: 2359
likes: 11
collects: 17
comments: 8
source: "https://juejin.cn/post/7132344941316931621"
---
# 移动端h5项目，模拟移动端栈路由

## 效果

![效果](/images/posts/mobile-h5-stack-router/01-08769ea6.gif)  

## 为什么不用react-router

移动端打开页面其实是栈的入栈操作，关闭页面是栈的出栈操作，而传统的h5路由，如react-router是不具备栈这个特性的，满足不了移动端的需求

## 栈路由

栈路由什么意思尼，其实app就是一个栈，栈遵循先进后出的原则，打开页面即入栈操作，关闭页面即出栈操作。

![效果](/images/posts/mobile-h5-stack-router/02-fa16b885.webp)

- 打开A页面的时候，就是A入栈，A页面在栈顶，app就显示A页面
- 又打开了B页面，B又入栈，B页面在栈顶，A页面在栈中并没有销毁，app显示B页面
- 再打开C页面，C又入栈， C页面在栈顶，AB页面在栈中并没有销毁， app显示C页面

  
![效果](/images/posts/mobile-h5-stack-router/03-08ac5ff9.webp)

- C页面关闭(出栈), B页面成为栈顶， app显示B页面
- B页面关闭(出栈), A页面成为栈顶，app显示A页面

## 实现

这里用的第三方的 @ionic/react-router 路由

```javascript
import React, { useEffect } from 'react'
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react'
import { IonReactHashRouter } from '@ionic/react-router'
import { Route, Redirect } from 'react-router-dom'
import loadable from '@loadable/component'

const MainTabs = loadable(() => import('@pages/main' /* webpackChunkName: 'MainTabs', webpackPrefetch: true */))
const ImgList = loadable(() => import('@pages/imgList' /* webpackChunkName: 'ImgList', webpackPrefetch: true */))
const ImgDetail = loadable(() => import('@pages/imgDetail' /* webpackChunkName: 'ImgDetail', webpackPrefetch: true */))

const App = () => {
  useEffect(() => {
    setupIonicReact({
      mode: 'ios'
    })
  }, [])

  return (
    <IonApp>
      <IonReactHashRouter>
        <IonRouterOutlet>
          <Route exact={true} path="/" render={() => <Redirect to="/main" />} />
          <Route path={'/main'} exact component={MainTabs} />
          <Route path={'/imgList'} exact component={ImgList} />
          <Route path={'/imgDetail'} exact component={ImgDetail} />
        </IonRouterOutlet>
      </IonReactHashRouter>
    </IonApp>
  )
}

export default App

```

## 分析如何实现

![效果](/images/posts/mobile-h5-stack-router/04-ef090fb3.webp)  
![效果](/images/posts/mobile-h5-stack-router/05-d19948e0.webp)  
![效果](/images/posts/mobile-h5-stack-router/06-2c4ee5d4.webp)  

- 打开第一个页面（入栈）document 增加一个class为ion-page的div，
- 打开第二个页面document 增加一个class为ion-page-can-go-back的div，同时把第一个div的class增加 ion-page-hidden
- 打开第三个页面document 增加一个class为ion-page-can-go-back的div, 同时把第二个页面的class增加 ion-page-hidden
- 总结： 通过隐藏与显示来模拟栈路由的操作，思想简单，易于实现

## 源码地址：

[github.com/GuoguoDad/r…](http://github.com/GuoguoDad/react-app-template)

## 结束语

- 👀 目前专注于前端
    
- ⚙️ 在react、react-native开发方面有丰富的经验
    
- 🔭 最近在学习安卓，有自己的开源安卓项目，集成react-native热更新功能
    
- 我❤️ 思考、学习、编码和健身
    
- 如果文章对您有帮助，三连支持一下～O(∩\_∩)O谢谢！
