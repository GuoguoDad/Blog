---
title: "【CSS】分享纯CSS实现Rain效果"
slug: "css-rain-effect"
date: "2022-09-06"
updated: "2022-09-06"
category: "前端"
tags: ["SCSS","CSS","前端"]
brief: "效果 实现原理 循环增加n多个雨点，也可以写死 利用animation动画无限向下滚动雨点 实现代码 html scss 最后 点我预览"
cover: "/images/covers/css-rain-effect.jpg"
views: 580
likes: 3
collects: 2
comments: 3
source: "https://juejin.cn/post/7140189345683603486"
---
## 效果

![](/images/posts/css-rain-effect/01-760d6e31.gif)

## 实现原理

- 循环增加n多个雨点，也可以写死
- 利用animation动画无限向下滚动雨点

## 实现代码

### html

```javascript
  <div class="drop"></div>
  <div class="drop"></div>
  <div class="drop"></div>
  ...
```

### scss

```javascript
body {
  height: 100vh;
  background: radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%);
  overflow: hidden;
  filter: drop-shadow(0 0 10px white);
}

@function random_range($min, $max) {
  $rand: random();
  $random_range: $min + floor($rand * (($max - $min) + 1));
  @return $random_range;
}

.drop {
  $total: 528;
  background:-webkit-gradient(linear,0% 0%,0% 100%, from(rgba(13,52,58,1) ), to(rgba(255,255,255,0.6)));
  background: linear-gradient(top, rgba(13,52,58,1) 0%, rgba(255,255,255,.6) 100%);
   width:1px;
   height:89px;
   position: absolute;
   bottom:200px;
  animation: fall .63s linear infinite;
  
  @for $i from 1 through $total {
    $drop-left: random_range(0, 2600) * 1px;
    $drop-top: random_range(-1000, 1400) * 1px;
    
    &:nth-child(#{$i}) {
      left: $drop-left;
      top: $drop-top;
    }
  }
}

@keyframes fall {
  to { margin-top:900px; }
}
```

## 最后

[点我预览](https://codepen.io/GuoguoDad/pen/RwyPjzV)
