export type ProjectStatus = '维护中' | '实验中' | '已归档';

export interface Project {
  name: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  url?: string;
  urlLabel?: string;
  image?: { src: string; alt: string; width: number; height: number };
  repo: string;
  featured: boolean;
}

/**
 * 项目列表由本文件单点驱动，新增或调整项目只需编辑下方数组：
 * {
 *   name: '项目名称',
 *   description: '一两句克制说明，写清楚解决什么问题。',
 *   status: '维护中', // 可选：'维护中' | '实验中' | '已归档'
 *   tags: ['TypeScript', 'CLI'],
 *   url: 'https://yangyus8.top/example/', // 可选，无独立主页可省略
 *   repo: 'https://github.com/YangYuS8/example',
 *   featured: false, // 设为 true 时会在首页「精选项目」中展示
 * }
 */
export const projects: Project[] = [
  {
    name: 'Monolith CRT · Layout 2A',
    description: '基于 ESP32-S3 的分体式桌面 AI 状态控制台：build123d 参数化零干涉 CAD（7 件可打印结构 + 180 项互检）、Blender 5.3 Cycles 棚拍渲染、Three.js 3D 交互展厅与 Windows 实时遥测仿真器，MIT 开源。',
    status: '维护中',
    tags: ['ESP32-S3', 'build123d', 'Blender 5.3', 'Three.js', 'MicroPython'],
    url: 'https://yangyus8.github.io/monolith-crt/',
    urlLabel: '3D 交互展厅',
    repo: 'https://github.com/YangYuS8/monolith-crt',
    image: {
      src: '/images/monolith-crt-hero.webp',
      alt: 'Monolith CRT 控制台的棚拍渲染，左侧透明机壳露出 ESP32-S3，右侧屏幕显示遥测波形。',
      width: 1600,
      height: 1200,
    },
    featured: true,
  },
  {
    name: 'lwe',
    description: 'Linux 桌面端 Wallpaper Engine 壁纸浏览、管理与应用工具，基于 Rust 与 Tauri 构建。',
    status: '维护中',
    tags: ['Rust', 'Tauri', 'Svelte', 'Linux'],
    url: 'https://yangyus8.top/lwe/',
    repo: 'https://github.com/YangYuS8/lwe',
    featured: true,
  },
  {
    name: 'YangYuS8.github.io',
    description: '当前个人站点源码，采用极简瑞士阅读排版，用于长期沉淀文章、项目与工具栈记录。',
    status: '维护中',
    tags: ['Astro', 'Tailwind CSS', 'TypeScript'],
    url: 'https://yangyus8.top',
    repo: 'https://github.com/YangYuS8/YangYuS8.github.io',
    featured: true,
  },
  {
    name: 'SteamWrapper',
    description: '让 Steam 正确统计汉化版或使用自定义启动器游戏游玩时长的轻量 Windows 包装工具。',
    status: '维护中',
    tags: ['C#', 'Windows', 'Steam'],
    url: 'https://yangyus8.top/SteamWrapper/',
    repo: 'https://github.com/YangYuS8/SteamWrapper',
    featured: true,
  },
  {
    name: 'winenv',
    description: '组合 WinGet、Scoop 与 mise 的 Windows 11 软件与开发环境管理工具。',
    status: '维护中',
    tags: ['PowerShell', 'WinGet', 'Scoop', 'mise'],
    url: 'https://yangyus8.top/winenv/',
    repo: 'https://github.com/YangYuS8/winenv',
    featured: true,
  },
  {
    name: 'steam-download-direct-rules',
    description: '面向 Mihomo / Clash 等客户端的可复用 Steam 下载直连覆写规则。',
    status: '维护中',
    tags: ['JavaScript', 'Mihomo', '规则'],
    repo: 'https://github.com/YangYuS8/steam-download-direct-rules',
    featured: false,
  },
  {
    name: 'razers',
    description: 'RazeRS：用 Rust 编写的跨平台用户态 Razer 外设控制实验基础库。',
    status: '实验中',
    tags: ['Rust', 'HID', '跨平台'],
    url: 'https://yangyus8.top/razers/',
    repo: 'https://github.com/YangYuS8/razers',
    featured: false,
  },
  {
    name: 'project-os-skills',
    description: '面向 AI Agent 的可复用工程技能包，用产品工程操作系统的方式组织开发流程。',
    status: '实验中',
    tags: ['AI Agent', 'Skills', 'Workflow'],
    repo: 'https://github.com/YangYuS8/project-os-skills',
    featured: false,
  },
  {
    name: 'OpsPulse',
    description: '终端优先的 Homelab 心跳监控控制台，由轻量 Go Agent 驱动。',
    status: '维护中',
    tags: ['Go', 'Homelab', 'CLI'],
    repo: 'https://github.com/YangYuS8/OpsPulse',
    featured: false,
  },
];
