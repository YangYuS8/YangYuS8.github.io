// Inline before styles and body. Only an explicit switch changes the preference.
(() => {
  const key = 'silver-language';
  const marker = '__ys_lang=zh';
  const { pathname, search, hash } = location;
  const unprefixed = pathname === '/' || /^\/projects\/?$/.test(pathname);

  function browserLanguage() {
    let languages;
    try { languages = navigator.languages; } catch {}
    if (!Array.isArray(languages) || !languages.some(tag => typeof tag === 'string' && tag.trim())) {
      try { languages = [navigator.language]; } catch { return; }
    }
    let fallback;
    for (const tag of languages) {
      if (typeof tag !== 'string' || !tag.trim()) continue;
      const first = tag.trim().toLowerCase().split(/[-_]/)[0];
      if (first === 'zh' || first === 'en') return first;
      fallback = 'en';
    }
    return fallback;
  }

  // Without writable storage the choice travels only on internal Chinese URLs.
  function carryChinese(link) {
    const url = new URL(link.href);
    if (!url.search.slice(1).split('&').includes(marker)) {
      url.search += (url.search ? '&' : '?') + marker;
      link.href = url.href;
    }
  }

  function remember(event) {
    if (event.defaultPrevented || event.button > 1) return;
    const link = event.target.closest?.('a.language');
    if (!link) return;
    const choice = link.hreflang === 'en' ? 'en' : 'zh';
    try {
      localStorage.setItem(key, choice);
      if (localStorage.getItem(key) === choice) return;
    } catch {}
    if (choice === 'zh') carryChinese(link);
  }
  document.addEventListener('click', remember);
  document.addEventListener('auxclick', remember);

  if (!unprefixed) return;
  if (search.slice(1).split('&').includes(marker)) {
    document.addEventListener('DOMContentLoaded', () => {
      for (const link of document.querySelectorAll('a[href^="/"]:not(.language)')) {
        if (link.origin === location.origin && ['/', '/projects/'].includes(link.pathname))
          carryChinese(link);
      }
    });
    return;
  }

  // Back and Forward must restore the entry even after a newer manual switch.
  if (performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward') return;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  if (choice !== 'en' && choice !== 'zh') choice = browserLanguage();
  if (choice !== 'en') return;
  const reveal = () => { document.documentElement.style.opacity = ''; };
  document.documentElement.style.opacity = '0';
  window.addEventListener('pageshow', e => { if (e.persisted) reveal(); });
  setTimeout(reveal, 2500);
  location.replace((pathname === '/' ? '/en/' : '/en/projects/') + search + hash);
})();
