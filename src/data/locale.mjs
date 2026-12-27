export function language(path) {
  const en = /^\/en(?:\/|$)/.test(path);
  const index = /\/projects\/?$/.test(path);
  const home = en ? '/en/' : '/';
  const zhPath = index ? '/projects/' : '/';
  const enPath = '/en' + zhPath;
  return {
    en, home, zhPath, enPath,
    alternate: en ? zhPath : enPath,
    lang: en ? 'en' : 'zh-CN',
    projects: home + 'projects/',
  };
}

export function alternateHref(path, search, hash, section = '') {
  const { alternate, en } = language(path);
  if (!en && search) {
    const params = search.slice(1).split('&').filter(p => p !== '__ys_lang=zh');
    search = params.length ? '?' + params.join('&') : '';
  }
  const anchor = section === '#blog' && hash === '#notes' ? hash : section || hash;
  return alternate + search + anchor;
}

const englishDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export function dateText(iso, en) {
  return en ? englishDate.format(new Date(iso)) : iso.slice(0, 10).replaceAll('-', '.');
}

export const englishSummaries = {
  'monolith-crt': 'An ESP32-S3 desktop console for monitoring AI agents',
  SteamWrapper: 'Track playtime in Steam when using custom launchers',
  lwe: 'Manage Wallpaper Engine wallpapers on Linux',
  'YangYuS8.github.io': 'Source code for this site',
  winenv: 'Set up Windows 11 apps and development tools',
  OpsPulse: 'Monitor home servers from the terminal',
  'steam-download-direct-rules': 'Direct connection rules for Steam downloads',
  'project-os-skills': 'Engineering skills for coding assistants',
  razers: 'Control Razer devices with Rust',
};

export const projectSummary = (project, en) =>
  en ? englishSummaries[project.repo.split('/').pop()] : project.summary;

export const sourceLabel = (name, en) => en ? 'Source code for ' + name : name + ' 源码';

export const articleTitles = new Map([
  ['1Panel Fail2ban 排查与 SSH 慢速扫描调优', 'Tuning Fail2ban in 1Panel to catch slow SSH scans'],
  ['Android KernelSU 下 EasyTier 模块与 Surfing TPROXY 共存与调优', 'Running EasyTier alongside Surfing TPROXY on Android with KernelSU'],
  ['Docker 部署 EasyTier 中继与 Web 控制台实战', 'Deploying an EasyTier relay and web console with Docker'],
]);
