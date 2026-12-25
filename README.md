# YangYuS8.github.io (`yangyus8.top`)

基于 Astro + Tailwind CSS 的深色作品集风格个人站，托管于 GitHub Pages。

视觉方向：黑底、荧光绿强调、Clash Display / General Sans / JetBrains Mono 自托管字体、项目封面、滚动揭示与悬浮预览。字体文件在 `public/fonts/`，来源与许可见该目录 README。

## 本地开发

```bash
npm ci
npm run dev      # 启动本地开发服务器
npm run check    # Astro 与 TypeScript 静态检查
npm run build    # 构建生产站点到 dist/
npm run preview  # 本地预览 dist/
```

## 新增文章

在 `src/content/posts/` 下新建 `<slug>.md`（文件名即 URL 路径 `/posts/<slug>`）：

```markdown
---
title: '文章标题'
date: 2026-12-01
description: '一句话摘要'
tags: ['工作流', '笔记']
draft: false
---
```

## 维护项目

编辑 [src/data/projects.ts](src/data/projects.ts) 中的 `projects` 数组；将 `featured` 设为 `true` 即可展示在首页「精选项目」中。

## 自动部署

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动执行 `npm run build` 并部署到 `https://yangyus8.top`。
