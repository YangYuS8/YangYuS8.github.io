export const projectStatuses = ['维护中', '实验中', '已归档'] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export interface Project {
  name: string;
  shortName?: string;
  summary: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  url?: string;
  urlLabel?: string;
  image?: { src: string; alt: string; width: number; height: number };
  repo: string;
}

export const projects: Project[] = [
  {
    name: 'Monolith CRT · Layout 2A',
    shortName: 'Monolith CRT',
    summary: '基于 ESP32-S3 的桌面 AI 状态控制台',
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
  },
  {
    name: 'SteamWrapper',
    summary: '让 Steam 记录自定义启动器的游戏时长',
    description: '让 Steam 正确统计汉化版或使用自定义启动器游戏游玩时长的轻量 Windows 包装工具。',
    status: '维护中',
    tags: ['C#', 'Windows', 'Steam'],
    url: 'https://yangyus8.top/SteamWrapper/',
    repo: 'https://github.com/YangYuS8/SteamWrapper',
  },
  {
    name: 'lwe',
    summary: '在 Linux 上管理 Wallpaper Engine 壁纸',
    description: 'Linux 桌面端 Wallpaper Engine 壁纸浏览、管理与应用工具，基于 Rust 与 Tauri 构建。',
    status: '维护中',
    tags: ['Rust', 'Tauri', 'Svelte', 'Linux'],
    url: 'https://yangyus8.top/lwe/',
    repo: 'https://github.com/YangYuS8/lwe',
  },
  {
    name: 'YangYuS8.github.io',
    summary: '个人网站源码',
    description: '个人项目、开发进展与技术博客近况。',
    status: '维护中',
    tags: ['Astro', 'Tailwind CSS', 'TypeScript'],
    url: 'https://yangyus8.top',
    repo: 'https://github.com/YangYuS8/YangYuS8.github.io',
  },
  {
    name: 'winenv',
    summary: '管理 Windows 11 软件与开发环境',
    description: '组合 WinGet、Scoop 与 mise 的 Windows 11 软件与开发环境管理工具。',
    status: '维护中',
    tags: ['PowerShell', 'WinGet', 'Scoop', 'mise'],
    url: 'https://yangyus8.top/winenv/',
    repo: 'https://github.com/YangYuS8/winenv',
  },
  {
    name: 'OpsPulse',
    summary: '在终端里查看家用服务器的心跳',
    description: '终端优先的 Homelab 心跳监控控制台，由轻量 Go Agent 驱动。',
    status: '维护中',
    tags: ['Go', 'Homelab', 'CLI'],
    repo: 'https://github.com/YangYuS8/OpsPulse',
  },
  {
    name: 'steam-download-direct-rules',
    summary: '让 Steam 下载走直连的配置规则',
    description: '面向 Mihomo / Clash 等客户端的可复用 Steam 下载直连覆写规则。',
    status: '维护中',
    tags: ['JavaScript', 'Mihomo', '规则'],
    repo: 'https://github.com/YangYuS8/steam-download-direct-rules',
  },
  {
    name: 'project-os-skills',
    summary: '面向编程助手的工程技能集',
    description: '面向 AI Agent 的可复用工程技能包，用产品工程操作系统的方式组织开发流程。',
    status: '实验中',
    tags: ['AI Agent', 'Skills', 'Workflow'],
    repo: 'https://github.com/YangYuS8/project-os-skills',
  },
  {
    name: 'razers',
    summary: '用 Rust 控制 Razer 外设',
    description: 'RazeRS：用 Rust 编写的跨平台用户态 Razer 外设控制实验基础库。',
    status: '实验中',
    tags: ['Rust', 'HID', '跨平台'],
    url: 'https://yangyus8.top/razers/',
    repo: 'https://github.com/YangYuS8/razers',
  },
];
