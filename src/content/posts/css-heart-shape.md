---
title: "【CSS】4步教你绘制爱心图案"
slug: "css-heart-shape"
date: "2022-09-01"
updated: "2022-09-02"
category: "前端"
tags: ["CSS","SCSS","前端"]
brief: "实现原理 所谓爱心是指同情怜悯之心态（包括相应的一定行动），它是一种奉献精神，更是关怀、爱护人的思想感情，包括于所有情感之中。今天就用CSS实现一个爱心图案。"
cover: "/images/covers/css-heart-shape.png"
views: 2941
likes: 8
collects: 18
comments: 11
source: "https://juejin.cn/post/7138295370265657375"
---
## 实现原理

所谓爱心是指同情怜悯之心态（包括相应的一定行动），它是一种奉献精神，更是关怀、爱护人的思想感情，包括于所有情感之中。今天就用CSS实现一个爱心图案。

- 绘制一个正方形
- 利用伪元素绘制2个圆形
- 利用transform移动2个圆形拼成爱心
- 还原正方形背景色并旋转45度

## 1、绘制一个正方形

```javascript
<div className="heart"></div>
```

```javascript
.heart {
  width: 400px;
  height: 400px;
  margin: 20% auto auto;
  background-color: #ff5d60;
}
```

![](/images/posts/css-heart-shape/01-b9799e39.webp)

## 2、利用伪元素绘制二个圆

```javascript
<div className="heart"></div>
```

```javascript
.heart {
  position: relative;
  width: 400px;
  height: 400px;
  margin: 20% auto auto;
  background-color: transparent;

  &::before,&::after {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    content: "";
    background-color: #ff5d60;
    border-radius: 100%;
  }
}

```

![](/images/posts/css-heart-shape/02-f11463d9.webp)

## 3、利用transform移动这2个圆

```javascript
<div className="heart"></div>
```

```javascript
.heart {
  position: relative;
  width: 400px;
  height: 400px;
  margin: 20% auto auto;
  background-color: transparent;

  &::before,&::after {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    content: "";
    background-color: #ff5d60;
    border-radius: 100%;
  }
  
  &::before {
    transform: translateX(-50%);
  }
  &::after {
    transform: translateY(-50%);
  }
}
```

![](/images/posts/css-heart-shape/03-3ce46457.webp)

## 4、还原正方形背景色并旋转45度

```javascript
<div className="heart"></div>
```

```javascript
.heart {
  position: relative;
  width: 400px;
  height: 400px;
  margin: 20% auto auto;
  
  &::before,&::after {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    content: "";
    background-color: #ff5d60;
    border-radius: 100%;
  }
  
  &::before {
    transform: translateX(-50%);
  }
  &::after {
    transform: translateY(-50%);
  }
  
  background-color: #ff5d60;
  transform: rotate(45deg);	
}

```

![](/images/posts/css-heart-shape/04-8289783f.webp) ![](/images/posts/css-heart-shape/05-29e8b468.webp)

## 在线预览

[点我预览](https://codepen.io/GuoguoDad/pen/YzLzpKb)
