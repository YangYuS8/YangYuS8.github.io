# [YangYuS8](https://yangyus8.top/)

<img src="public/brand/silver-ink.svg" alt="银墨花押" width="96">

Astro 静态个人站。封面右下角掀开可读「关于我」。首页列出最近有进展的三个项目和三篇文章，完整索引在 `/projects`。交互、数据依据、兼容链接及实测限制见 [design-qa.md](design-qa.md)。

## 本地开发

使用 Node.js 22 和 npm。推送到 main 后，[Pages 工作流](.github/workflows/deploy.yml) 自动构建并部署 dist。

```sh
npm ci
npm run dev
npm test
npm run check
npm run build
npm run preview
```

## 如何更新

- **项目进展**由 [同一套选择逻辑](src/data/activity.mjs) 生成。首次 HTML 使用 [静态快照](src/data/progress.json)，首页和索引在项目进入视口时[自动检查 GitHub](src/components/Activity.astro)，共用一小时本地缓存。访客无需手动重建。增删项目时同步调整 [仓库范围](src/data/catalog.json)、[名称、用途、分组和链接](src/data/projects.ts) 及测试。只读公开 API，不配置令牌。
- **最近文章**只在构建时同步。[脚本](scripts/sync-blog.mjs) 从 [RSS](https://blog.yangyus8.top/rss.xml) 取前三篇并核验直达页，仅保存[日期、标题与链接](src/data/blog.json)。发文不会触发自动构建。
- `npm run build` 先执行 `npm run sync:projects` 和 `npm run sync:blog`，也可单独执行这两条命令更新源快照。裸跑 `astro build` 跳过同步。手动同步后需重新构建才能改变 dist 中的静态版本。两种快照都需要随源码保留，远端不可用时供离线构建回退。
- PowerShell 离线构建可在当前终端设置 `$env:PROJECTS_OFFLINE='1'` 和 `$env:BLOG_OFFLINE='1'`，完成后用 `Remove-Item Env:PROJECTS_OFFLINE,Env:BLOG_OFFLINE` 恢复。这两个开关只影响构建。没有后台同步进程、定时任务或代理服务。
- [原文](archive/rebuilding-my-personal-site.md) 保留在源码中，不参与渲染。[旧路由映射](src/pages/%5B...legacy%5D.astro) 保留可点击的静态兼容页。
