# [YangYuS8](https://yangyus8.top/)

<img src="public/brand/silver-ink.svg" alt="银墨花押" width="96">

Astro 静态个人站。封面右下角掀开可读「关于我」。首页列出最近有进展的三个项目和三篇文章，完整索引在 `/projects`。交互、数据依据、兼容链接及实测限制见 [design-qa.md](design-qa.md)。

## 中文和英文

[首页](https://yangyus8.top/) 和 [项目索引](https://yangyus8.top/projects/) 默认提供中文静态页。启用脚本时，优先使用手动选择，其次按浏览器语言列表匹配首个中文或英文。有语言但都不匹配时显示英文，无法检测时保留中文。[Home](https://yangyus8.top/en/) 和 [Projects](https://yangyus8.top/en/projects/) 始终显示英文。两种语言共用组件和数据快照。

只有点击 EN 或中文才写入本站的 `localStorage` 键 `silver-language`。切换保留查询和栏目，包括展开的 `#about`。禁用存储时，手动选中文会在站内链接携带 `__ys_lang=zh`，切换到英文时移除。自动匹配使用 `location.replace`，不会增加返回步骤。

新增项目时在 [语言数据](src/data/locale.mjs) 增加英文用途。项目状态与日期随页面语言显示，GitHub 原标题不翻译。技术博客仍发布中文原文，英文页的简短译名按原始标题匹配。未匹配时显示原题，链接始终指向原文。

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
