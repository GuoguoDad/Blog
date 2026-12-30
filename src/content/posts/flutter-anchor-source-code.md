---
title: "Flutter 锚点之改官方源码"
slug: "flutter-anchor-source-code"
date: "2023-07-28"
updated: "2023-07-28"
category: "前端"
tags: ["Flutter"]
brief: "前言 extended_scroll是我上传到pub.dev的flutter组件，扩展 ScrollController的ensureVisible方法，支持设置offsetTop 为什么要扩展 痛点"
cover: "/images/covers/flutter-anchor-source-code.png"
views: 530
likes: 2
collects: 1
comments: 1
source: "https://juejin.cn/post/7260752483055353916"
---
# 前言

[extended\_scroll](https://github.com/GuoguoDad/flutter_extended_scroll.git)是我上传到[pub.dev](https://pub.dev/packages/extended_scroll)的flutter组件，扩展 ScrollController的ensureVisible方法，支持设置offsetTop

# 为什么要扩展

![image](/images/posts/flutter-anchor-source-code/01-ae855724.webp)

```dart
  void scroll2PositionByTabIndex(int index) {
    RenderSliverToBoxAdapter? keyRenderObject = cardKeys[index].currentContext?.findAncestorRenderObjectOfType<RenderSliverToBoxAdapter>();
    if (keyRenderObject != null) {
      _scrollController.position
          .ensureVisible(keyRenderObject, duration: const Duration(milliseconds: 300), curve: Curves.linear)
          .then((value) => isTabClicked = false);
    }
  }
```

痛点：当点击浮动header中tab（评价、详情）时，调用ScrollController的ensureVisible方法时，总是存在被浮动header挡住的情况

# 解决这个问题

## 1、页面初始化缓存各个模块的位置信息，再调用scrollController.animateTo去滚动页面

```ini
//缓存商品、评论、详情、同店好货4个模块的y坐标
void cacheChildrenOffset() {
  for (int i = 0; i < cardKeys.length; i++) {
    RenderObject? keyRenderObject = cardKeys[i].currentContext?.findRenderObject();
    if (keyRenderObject != null) {
      double offsetY = keyRenderObject.getTransformTo(null).getTranslation().y;
      itemsOffsetMap[i] = offsetY;
    }
  }
}
```

```ini
Widget floatingHeader = Positioned(
  top: 0,
  left: 0,
  child: tabHeader(
    context,
    onChange: (index) {
      isTabClicked = true;
      store.dispatch(ChangeTopTabIndexAction(index));
      scroll2PositionByTabIndex(index);
    },
  ),
);
```

```ini
//根据index滚动页面至相应模块位置
void scroll2PositionByTabIndex(int index) {
  if (itemsOffsetMap[index] != null) {
    double offsetY = itemsOffsetMap[index]! - 42 - getStatusHeight(context);
    if (offsetY < 0) offsetY = 0;
    _scrollController.animateTo(offsetY, duration: const Duration(milliseconds: 300), curve: Curves.linear).then((value) => isTabClicked = false);
  }
}
```

缺点：存在偶尔失灵，由于各个设备的性能不一样，存在没缓存好位置信息就要滚动的情况，有点不稳定

## 2、利用ensureVisible使锚点可见，并能设置距离顶部一定距离，可是查看定义并不支持

![iShot\_2023-07-28\_16.50.30.png](/images/posts/flutter-anchor-source-code/02-653d4a0f.webp)

![iShot\_2023-07-28\_16.52.02.png](/images/posts/flutter-anchor-source-code/03-77dd8a82.webp) 发现有个alignment，原本认为可以满足需求

```scss
void scroll2PositionByTabIndex(int index) {
  RenderSliverToBoxAdapter? keyRenderObject = cardKeys[index].currentContext?.findAncestorRenderObjectOfType<RenderSliverToBoxAdapter>();
  if (keyRenderObject != null) {
    _scrollController.position
        .ensureVisible(keyRenderObject,
            alignment: (42 + getStatusHeight(context)) / getScreenHeight(context), duration: const Duration(milliseconds: 300), curve: Curves.linear)
        .then((value) => isTabClicked = false);
  }
}
```

![image](/images/posts/flutter-anchor-source-code/04-68d77f4f.webp)

经过测试并不能满足需求， 到这里怒改官方代码，(flutter/lib/src/widgets/scroll\_position.dart#line686)

![iShot\_2023-07-28\_17.02.44.png](/images/posts/flutter-anchor-source-code/05-20f3c38e.webp)

```php
//根据index滚动页面至相应模块位置
void scroll2PositionByTabIndex(int index) {
  RenderSliverToBoxAdapter? keyRenderObject = cardKeys[index].currentContext?.findAncestorRenderObjectOfType<RenderSliverToBoxAdapter>();
  if (keyRenderObject != null) {
    _scrollController.position
        .ensureVisible(keyRenderObject, offsetTop: 42 + getStatusHeight(context), duration: const Duration(milliseconds: 300), curve: Curves.linear)
        .then((value) => isTabClicked = false);
  }
}
```

到这里，完美满足需求，效果如下

![image](/images/posts/flutter-anchor-source-code/06-d9958f13.webp)

# 结语

这个ensureVisible的扩充，已经抽成独立的包，[pub.dev](https://pub.dev/packages/extended_scroll)，欢迎使用，详细example见 [github.com/GuoguoDad/j…](https://github.com/GuoguoDad/jd_mall_flutter/blob/main/lib/view/page/detail/detail_page.dart) ， 如果对你有帮助，请不要吝啬你的赞👍🏻
