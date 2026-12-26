---
title: 用 CSS 画一朵会飘的云
date: 2026-12-20
category: 学习
summary: 两个圆，一条圆角长条，再给风留一点时间。
sample: true
---

在纸上画云很快。笔尖绕几个圈，底下轻轻一横。换成 CSS，可以从最后那一横画起。

## 先画出云底

在页面里放一个空元素。它只是风景的一部分，读屏软件可以直接跳过。

```html
<!-- 装饰云朵不承载正文内容。 -->
<div class="cloud" aria-hidden="true"></div>
```

把长条的两个短边磨圆，再把两个大小不同的圆放到它上面。这里所有的长度都用 `em`，以后改动字号，整朵云就跟着缩放。

```css
/* 用长条和两个重叠的圆拼出云的轮廓。 */
.cloud {
  position: relative;
  width: 7em;
  height: 2em;
  margin: 4em;
  background: white;
  border-radius: 2em;
}

.cloud::before, .cloud::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 1em;
  width: 4em;
  height: 4em;
  background: inherit;
  border-radius: 50%;
}

.cloud::after {
  left: 3.5em;
  width: 2.7em;
  height: 2.7em;
}
```

还有一步容易忘。给背景铺一层天蓝色，白云才能显出来。

## 风吹多快合适

试着让云在两秒内走完一段路，眼睛会一直追着它跑。把时长拉到十二秒，再读旁边的一段文字，余光刚好能瞥见它动了一点。

```css
/* 仅在读者允许动效时，让云来回漂移。 */
@media (prefers-reduced-motion: no-preference) {
  .cloud { animation: drift 12s ease-in-out infinite alternate; }
}
@keyframes drift {
  to { transform: translateX(3em); }
}
```

再画一朵小一点的云，把它的动画延迟设成 `-5s`。页面刚打开，两朵云就已经各自走了一段。
