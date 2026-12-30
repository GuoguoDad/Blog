---
title: "parseInt 的迷糊行为"
slug: "parseint-quirks"
date: "2022-07-26"
updated: "2022-08-01"
category: "前端"
tags: ["JavaScript"]
brief: "parseInt(0.0000005) 为啥这么出乎意料 parseInt() 第一个参数如何不是字符串，则先转换为字符串，我们看下转字符串 看到这里谜团已经解开"
cover: "/images/covers/parseint-quirks.png"
views: 213
likes: 3
collects: 3
comments: 3
source: "https://juejin.cn/post/7124580095368364040"
---
# 问题 parseInt(0.0000005) 为啥这么出乎意料

![image.png](/images/posts/parseint-quirks/01-da77f065.webp)

parseInt() 第一个参数如何不是字符串，则先转换为字符串，我们看下转字符串

![image.png](/images/posts/parseint-quirks/02-268dd2ed.webp) 看到这里谜团已经解开，parseInt() 总是建第一个参数转为字符串，而小于10负6次方的数会由科学计数法表示，然后parseInt会从科学计数法中取整。

![image.png](/images/posts/parseint-quirks/03-31430cfe.webp)

# parseInt(999999999999999999999)等于 ？

![image.png](/images/posts/parseint-quirks/04-9ba3fbb0.webp)

经测试发下 parseInt 21个以上的9 值始终为1，16到20个9，结果始终为1带上16~20零

![image.png](/images/posts/parseint-quirks/05-c7570dbb.webp) 其实都是String搞得鬼

![image.png](/images/posts/parseint-quirks/06-d2d331c4.webp)

15个9在number的最大值范围内，所以15个9没毛病，number的最大值 2的53次方即：9007199254740992

为啥 16~20个9 String 不用科学计数法表示 ？知道的请评论区留下答案
