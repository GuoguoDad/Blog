---
title: "【CSS】纯CSS绘制五星红旗 🇨🇳"
slug: "css-five-star-red-flag"
date: "2022-09-05"
updated: "2022-09-05"
category: "前端"
tags: ["CSS","SCSS"]
brief: "前言 还有二十多天就国庆了，给大家分享一个CSS纯前端绘制国旗的过程 🇨🇳 1、绘制五角星 1、绘制一个三角形 2、再利用伪元素绘制2个三角形 3、调整位置和角度 2、绘制国旗 1、绘制国旗背景，宽高"
cover: "/images/covers/css-five-star-red-flag.png"
views: 571
likes: 4
collects: 2
comments: 5
source: "https://juejin.cn/post/7139734187665260581"
---
## 前言

还有二十多天就国庆了，给大家分享一个CSS纯前端绘制国旗的过程

## 实现原理

- 首先要会画三角形，三角形是基础
- 利用3个三角形拼成五角星
- 一大四小5个五角星和一个矩形拼成五星红旗 🇨🇳

## 1、绘制五角星

### 1.1、绘制一个三角形

```javascript
 <div class="big-start"></div>
```

```javascript
 .big-start {
    position: relative;
    width: 0;
    height: 0;
    top: 120px;
    left: 60px;
    border-right: 80px solid transparent;
    border-left: 80px solid transparent;
    border-bottom: 56px solid #FFEC73;
  }
```

![](/images/posts/css-five-star-red-flag/01-ae6fdc72.webp)

### 1.2、再利用伪元素绘制2个三角形

```javascript
 <div class="big-start"></div>
```

```javascript
 .big-start {
    position: relative;
    width: 0;
    height: 0;
    top: 120px;
    left: 60px;
    border-right: 80px solid transparent;
    border-left: 80px solid transparent;
    border-bottom: 56px solid #FFEC73;
	
	&::before {
      position: absolute;
      width: 0;
      height: 0;
      content: "";
      border-right: 24px solid transparent;
      border-left: 24px solid transparent;
      border-bottom: 64px solid red;
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      content: "";
      border-right: 80px solid transparent;
      border-left: 80px solid transparent;
      border-bottom: 56px solid blue;
    }
  }
```

![](/images/posts/css-five-star-red-flag/02-c15f2be5.webp)

### 1.3、调整位置和角度

```javascript
 <div class="big-start"></div>
```

```javascript
 .big-start {
    position: relative;
    width: 0;
    height: 0;
    top: 120px;
    left: 60px;
    border-right: 80px solid transparent;
    border-left: 80px solid transparent;
    border-bottom: 56px solid #FFEC73;
	
	&::before {
      position: absolute;
      width: 0;
      height: 0;
      top: -44px;
      left: -54px;
      content: "";
      border-right: 24px solid transparent;
      border-left: 24px solid transparent;
      border-bottom: 64px solid red;
      transform: rotate(-35deg);
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      top: 3px;
      left: -85px;
      content: "";
      border-right: 80px solid transparent;
      border-left: 80px solid transparent;
      border-bottom: 56px solid blue;
      transform: rotate(-70deg);
    }
  }
```

![](/images/posts/css-five-star-red-flag/03-12706bd3.webp)

## 2、绘制国旗

### 2.1、绘制国旗背景，宽高3:2

```javascript
<div class="five-start-red-flag"></div>
```

```javascript
.five-start-red-flag {
  --flag-color: red;
   
  width: 780px;
  height: 520px;
  margin: 5% auto auto;
  background-color: var(--flag-color);
}
```

![](/images/posts/css-five-star-red-flag/04-b151b82b.webp)

### 2.2、绘制大小五角星

```javascript
<div class="five-start-red-flag">
  <div class="big-start"></div>
  <div class="samll-start-1"></div>
  <div class="samll-start-2"></div>
  <div class="samll-start-3"></div>
  <div class="samll-start-4"></div>
</div>

```

```javascript

.five-start-red-flag {
  --start-color: #FFEC73;
  --flag-color: red;
   
  position: relative;
  width: 780px;
  height: 520px;
  margin: 5% auto auto;
  background-color: var(--flag-color);
  
  .big-start {
    position: relative;
    width: 0;
    height: 0;
   
    border-right: 80px solid transparent;
    border-left: 80px solid transparent;
    border-bottom: 56px solid var(--start-color);

    &::before {
      position: absolute;
      width: 0;
      height: 0;
      top: -44px;
      left: -54px;
      content: "";
      border-right: 24px solid transparent;
      border-left: 24px solid transparent;
      border-bottom: 64px solid var(--start-color);
      transform: rotate(-35deg);
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      top: 3px;
      left: -85px;
      content: "";
      border-right: 80px solid transparent;
      border-left: 80px solid transparent;
      border-bottom: 56px solid var(--start-color);
      transform: rotate(-70deg);
    }

    transform: rotate(35deg);
  }
  
  
   .samll-start-1, .samll-start-2, .samll-start-3, .samll-start-4 {
    position: relative;
    width: 0;
    height: 0;
    top: -10px;
    left: 260px;
    border-right: 26px solid transparent;
    border-left: 26px solid transparent;
    border-bottom: 18px solid var(--start-color);

    &::before {
      position: absolute;
      width: 0;
      height: 0;
      top: -12px;
      left: -17px;
      content: "";
      border-right: 8px solid transparent;
      border-left: 8px solid transparent;
      border-bottom: 21px solid var(--start-color);
      transform: rotate(-35deg);
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      top: 1px;
      left: -27px;
      content: "";
      border-right: 26px solid transparent;
      border-left: 26px solid transparent;
      border-bottom: 18px solid var(--start-color);
      transform: rotate(-70deg);
    }
  }
}
```

![](/images/posts/css-five-star-red-flag/05-e872f8b7.webp)

### 2.3、调整大小五角星位置和角度

```javascript
.five-start-red-flag {
  --start-color: #FFEC73;
  --flag-color: red;
   
  position: relative;
  width: 780px;
  height: 520px;
  margin: 5% auto auto;
  background-color: var(--flag-color);
  
  .big-start {
    position: relative;
    width: 0;
    height: 0;
    top: 120px;
    left: 60px;
    border-right: 80px solid transparent;
    border-left: 80px solid transparent;
    border-bottom: 56px solid var(--start-color);

    &::before {
      position: absolute;
      width: 0;
      height: 0;
      top: -44px;
      left: -54px;
      content: "";
      border-right: 24px solid transparent;
      border-left: 24px solid transparent;
      border-bottom: 64px solid var(--start-color);
      transform: rotate(-35deg);
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      top: 3px;
      left: -85px;
      content: "";
      border-right: 80px solid transparent;
      border-left: 80px solid transparent;
      border-bottom: 56px solid var(--start-color);
      transform: rotate(-70deg);
    }
    transform: rotate(35deg);
  }
  
  
   .samll-start-1, .samll-start-2, .samll-start-3, .samll-start-4 {
    position: relative;
    width: 0;
    height: 0;
    top: -10px;
    left: 260px;
    border-right: 26px solid transparent;
    border-left: 26px solid transparent;
    border-bottom: 18px solid var(--start-color);

    &::before {
      position: absolute;
      width: 0;
      height: 0;
      top: -12px;
      left: -17px;
      content: "";
      border-right: 8px solid transparent;
      border-left: 8px solid transparent;
      border-bottom: 21px solid var(--start-color);
      transform: rotate(-35deg);
    }

    &::after {
      position: absolute;
      width: 0;
      height: 0;
      top: 1px;
      left: -27px;
      content: "";
      border-right: 26px solid transparent;
      border-left: 26px solid transparent;
      border-bottom: 18px solid var(--start-color);
      transform: rotate(-70deg);
    }
  }
  
  .samll-start-1 {
    transform: rotate(-20deg);
  }
  
  .samll-start-2 {
    top: 35px;
    left: 320px;
    transform: rotate(10deg)
  }
  .samll-start-3 {
    top: 100px;
    left: 320px;
    transform: rotate(30deg);
  }
  
  .samll-start-4 {
    top: 140px;
    transform: rotate(45deg);
  }
}
```

![](/images/posts/css-five-star-red-flag/06-1edc1fcf.webp)

## 最后

- [点我预览](https://codepen.io/GuoguoDad/pen/poVvrvM)
- 您的鼓励（点赞、关注、收藏）是我持续创作的动力，如果对你有帮助，支持一下，Thanks♪(･ω･)ﾉ
