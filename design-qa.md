# Silver Ink · YangYuS8

[封面](https://yangyus8.top/) · [关于我](https://yangyus8.top/#about) · [项目进展](https://yangyus8.top/#projects) · [全部项目](https://yangyus8.top/projects/) · [最近文章](https://yangyus8.top/#blog)

## 封面和背页

- 点击 YangYuS8 切换本地翻牌钟。按住银墨或用空格、回车写出花押，松开复原。保留原字号和 760 px 内容栏。项目行用银线分隔，状态用冰蓝，直接点标题可核对原始事件。首页按事件时间排序，索引沿用原分组和全部 15 个入口。
- 从右下角向左上拖，短拖松手回落，超过屏幕对角线的 15%（上限 160 px，沿拖动轴计算）松手展开。也可轻触、键盘激活或点「关于我」。从左上角反拖、点「合上」或按 Esc 复原。背页可单独滚动，银线数量在「调整银线」里修改。介绍取自原关于资料，保留 X、技术博客和 GitHub。
- paper.ts 按拖动方向确定折轴，用弧长和端点反解切点。paper.frag 在 WebGL 2 内求斜向渐变半径圆柱与自由端第二段弧面的投影交点，按法线、离纸高度、边界生成纸背亮带、暗面、薄边和接触阴影。背页保持固定。卷曲层仅在操作、收放和尺寸变化时绘制，约 210 万像素封顶。
- 拖动时平面与弯曲区域共用一张起拖时生成的封面贴图，固定处的翻牌钟保留实时显示。按浏览器实际文字范围、基线、字距和颜色排印，句点单独取色。使用封面可用宽度和画布两轴实际像素数计算坐标，按像素覆盖率平滑纸边。低动态跳过过渡，无 WebGL 采用简化裁切，关闭脚本可通过 #about 访问自述。静态快照始终保留项目及文章链接。

投影使用解析近似，陡角细线仍可能有轻微锯齿。高像素密度大屏受像素上限影响，起拖时文字可能稍软。

## GitHub 自动进展

[仓库列表](https://docs.github.com/en/rest/repos/repos) 只接受 YangYuS8 名下明确公开且在名单中的仓库。仓库 pushed_at、updated_at 与 [PR 搜索](https://docs.github.com/en/rest/search/search) 仅用于发现变化。未授权请求不发送凭据，不跟随重定向，不保存原始响应。仅输出校验过的仓库路径、日期、状态及标题首行。拒绝跨源、模板合并、机器人噪声、纯哈希、明显凭据及本机路径，标题最多 80 个字符。客户端按文本写入。

每仓最多取最近 5 条[发布](https://docs.github.com/en/rest/releases/releases)、按更新排序的 30 条[拉取请求](https://docs.github.com/en/rest/pulls/pulls)和默认分支 15 条[提交](https://docs.github.com/en/rest/commits/commits)。正式与预发布均取 published_at，草稿剔除。只看目标为默认分支的 PR，合并取 merged_at，仍开放取 created_at，未合并关闭不入选。普通提交取 committer.date，跳过多父提交和已知合并 SHA。按 UTC 时间倒序取第一条，同秒优先发布、PR、提交。以下为验收时快照，今后点击原始链接可能看到更新的状态。

| 项目 | 日期 UTC | 状态 | 公开依据 |
| --- | --- | --- | --- |
| YangYuS8.github.io | 2026-12-25 | 未合并 | [重构：高冲击力深色作品集个人主页](https://github.com/YangYuS8/YangYuS8.github.io/pull/8) |
| monolith-crt | 2026-12-02 | 已合并 | [展厅通电交互：四页 CRT、麦克风示波器与 WebSerial 调试台](https://github.com/YangYuS8/monolith-crt/pull/8) |
| SteamWrapper | 2026-12-01 | 未合并 | [桌面产品化：识别汉化入口、托盘监控与本地游玩日历](https://github.com/YangYuS8/SteamWrapper/pull/39) |
| lwe | 2026-11-16 | 未合并 | [Support centered Scene parallax and Linux media events](https://github.com/YangYuS8/lwe/pull/126) |
| razers | 2026-09-04 | 预发布 | [v0.4.0](https://github.com/YangYuS8/razers/releases/tag/v0.4.0) |
| winenv | 2026-09-04 | 已发布 | [v0.16.1](https://github.com/YangYuS8/winenv/releases/tag/v0.16.1) |
| project-os-skills | 2026-07-07 | 已提交 | [Add full agent-first installation guide](https://github.com/YangYuS8/project-os-skills/commit/ead82c830657ef2a06bef3e31c3b1b4a619323c7) |
| OpsPulse | 2026-05-02 | 已提交 | [add health checks configuration and enhance UI with container management feat…](https://github.com/YangYuS8/OpsPulse/commit/3fa2686c6466f35f3fef485c047abd728d29f954) |
| steam-download-direct-rules | 2026-04-29 | 已提交 | [添加 MIT 许可证和项目文档，提供 Steam 下载直连规则的详细说明和使用示例](https://github.com/YangYuS8/steam-download-direct-rules/commit/ae3afed65778c330c9e51d2e5d019d16492b24bd) |

### 更新频率和边界

1. npm run build 自动同步两类快照。项目同步先读一页仓库列表，再逐仓串行核验，检查未满一小时且推送标记未变可复用。全量最多 28 次请求，上限 90 秒。失败项目保留原记录。手动更新源快照可运行 npm run sync:projects。
2. 静态页直接可读。仅在项目区可见且页面处于前台时检查，首页与索引共享同源 localStorage 的 silver-projects-v1。有效期一小时，重新进入视口、返回前台或再次访问才触发，页面一直停留不轮询。checked 是逐仓检查时间，retry 是下次允许检查的时间，页面只显示事件日期。
3. 到期先发两个批量请求（前 100 个公开仓库和限定名单的 50 条 PR 搜索结果）。每轮最多复核两个有变化的仓库，每仓追加三次请求。没有变化时轮换复核一个超过 24 小时未检查的仓库。每轮最多 8 次，单次上限 4.5 秒，总计 15 秒。没有变化信号的发布、窗口以外的 PR 或大量同步更新会延迟。不是实时推送。
4. 403、429、配额耗尽时停止追加请求，至少退避一小时并参考重置时间。离线、空结果、超时和部分失败沿用各仓有效记录。正常拒绝旧事件覆盖新事件，原开放 PR 明确关闭或改草稿后才允许替换为较早的有效进展。缺少有效替代时旧快照可能暂时落后。禁用存储时只能在当前页复用，并发标签页可能重复检查。
5. GitHub [匿名 REST 配额](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) 通常为每出口 IP 每小时 60 次，搜索另有限额。依据 [跨域说明](https://docs.github.com/en/rest/using-cors-and-jsonp-to-make-cross-origin-requests) 和 [请求建议](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api) 使用简单 GET 和批量探测，未假设匿名 304 免计费。无密钥、后台服务或定时任务。

## 最近文章与兼容

构建时从 [技术博客 RSS](https://blog.yangyus8.top/rss.xml) 按发布日期倒序去重并核验原页，失败保留整组快照。可运行 npm run sync:blog 后重新构建。浏览器无需请求订阅源。

- 2026-12-24　[1Panel Fail2ban 排查与 SSH 慢速扫描调优](https://blog.yangyus8.top/posts/1panel-fail2ban-slow-ssh-scan-tuning/)
- 2026-12-24　[Android KernelSU 下 EasyTier 模块与 Surfing TPROXY 共存与调优](https://blog.yangyus8.top/posts/android-kernelsu-easytier-surfing-tproxy/)
- 2026-12-24　[Docker 部署 EasyTier 中继与 Web 控制台实战](https://blog.yangyus8.top/posts/docker-easytier-relay-web-console/)

旧 /about 直达 /#about。/#notes 定位最近文章，/posts 指向[博客归档](https://blog.yangyus8.top/archive/)，/posts/rebuilding-my-personal-site 指向[旧站原文](https://github.com/YangYuS8/YangYuS8.github.io/blob/d453147e17e273679263961dcb8111c4d1a978ec/src/content/posts/rebuilding-my-personal-site.md)，原文未迁入博客。/rss.xml 提供订阅地址兼容提示，站点地图仅列首页和项目索引。
