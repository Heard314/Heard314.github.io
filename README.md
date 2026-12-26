# Exile‘s Echo

[打开网站](https://heard314.github.io/) · [新建手记](https://github.com/Heard314/Heard314.github.io/new/main/posts?filename=my-note.md&value=---%0Atitle%3A%20%22%E5%86%99%E4%B8%8B%E8%BF%99%E7%AF%87%E6%89%8B%E8%AE%B0%E7%9A%84%E6%A0%87%E9%A2%98%22%0Adate%3A%202026-12-26%0Acategory%3A%20%E5%AD%A6%E4%B9%A0%0Asummary%3A%20%22%E7%94%A8%E4%B8%80%E5%8F%A5%E8%AF%9D%E4%BB%8B%E7%BB%8D%E8%BF%99%E7%AF%87%E6%89%8B%E8%AE%B0%E3%80%82%22%0A---%0A%0A%E4%BB%8E%E8%BF%99%E9%87%8C%E5%BC%80%E5%A7%8B%E5%86%99%E6%AD%A3%E6%96%87%E3%80%82%0A) · [编辑已有文章](https://github.com/Heard314/Heard314.github.io/tree/main/posts)

## 发布第一篇手记

登录 GitHub 后点上面的「新建手记」。把文件名换成一个没用过的英文短名，例如 `my-first-week.md`。文件名决定网址，日后可以改标题，保留原文件名就能让旧链接继续生效。

填好标题、实际日期、分类和摘要，在第二条分隔线下面写正文。分类可以选 `学习`、`工作` 或 `生活`。标题里有冒号或井号时，请保留两侧的英文引号。

```markdown
---
title: "用 Python 读完第一份 CSV"
date: 2026-12-26
category: 学习
summary: "记下表头里的一个隐藏字符，以及定位它的过程。"
---

这里开始写正文。
```

在 GitHub 里点 **Commit changes**，提交到 `main`。打开 [发布记录](https://github.com/Heard314/Heard314.github.io/actions) 可以查看构建和部署结果。新文章上线后，首页、归档和搜索会一起更新。

开站时的六篇文章带有 `sample: true`。第一篇正式手记发布后，网站会自动收起所有示例。如果从一篇示例改起，请删掉这行标记。仓库是公开的，示例源文件和提交记录仍然可见。请把私人草稿留在自己的设备上。

## 封面和正文插图

省略 `cover` 时，网站会按分类选择封面。想用自己的图，可以将图片放在 [public/art](https://github.com/Heard314/Heard314.github.io/tree/main/public/art)，在文章头部添加 `cover: /art/my-photo.webp`。目录会等比显示整幅图。想和小鹿扉页搭配，可以用透明背景的手绘插画。正文插图可以写成 `![傍晚的海岸](/art/my-photo.webp)`。

## 本地预览

使用 Node.js 22.19 或同系列更新版本。在仓库根目录运行 `npm ci`，再运行 `npm run dev`。发布前用 `npm run verify` 检查类型、构建页面并测试文章入口和资源链接。静态输出目录为 `dist/`。

文章放在 `posts/`。站名、分类和默认封面集中在 `src/models/journal.ts`，自我介绍在 `src/pages/about.astro`。扉页和目录的插画在 `public/art/` 里。

站名用手写字标。每次发布时，`src/pages/fonts/garden-brush.woff2.js` 会从马善政字体中提取导航和手记标题用到的字，原字体缺少的字会用系统字体补齐。Phosphor 图标和字体的许可文件在 `public/fonts/`。
