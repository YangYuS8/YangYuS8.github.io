const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Header state */
const header = document.getElementById('site-header');
const syncHeader = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 16);
};
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

/* Scroll reveal */
const revealElements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('is-in'));
} else {
  document.documentElement.classList.add('reveal-ready');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );
  revealElements.forEach((element) => revealObserver.observe(element));
}

/* Animated stats */
const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
const animateCounter = (element: HTMLElement) => {
  const target = Number(element.dataset.count ?? 0);
  if (!Number.isFinite(target)) return;

  if (reducedMotion) {
    element.textContent = String(target);
    return;
  }

  const start = performance.now();
  const duration = 1200;
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if (counters.length && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animateCounter(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.4 },
  );
  counters.forEach((counter) => counterObserver.observe(counter));
}

/* Local time */
const timeElements = Array.from(document.querySelectorAll<HTMLElement>('[data-local-time]'));
const updateLocalTime = () => {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const value = formatter.format(new Date());
    timeElements.forEach((element) => {
      element.textContent = value;
    });
  } catch {
    // Keep the static placeholder when Intl time zones are unavailable.
  }
};
updateLocalTime();
window.setInterval(updateLocalTime, 30_000);

/* Command menu */
const menu = document.getElementById('command-menu');
const menuInput = document.getElementById('command-input') as HTMLInputElement | null;
const menuItems = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-command-item]'));
const menuGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-command-group]'));
const menuEmpty = document.getElementById('command-empty');
let lastFocused: HTMLElement | null = null;
let activeIndex = -1;

const visibleMenuItems = () => menuItems.filter((item) => !item.hidden);

const setActiveItem = (index: number) => {
  const items = visibleMenuItems();
  activeIndex = index;
  menuItems.forEach((item) => item.classList.remove('is-active'));
  const current = items[index];
  if (current) {
    current.classList.add('is-active');
    current.scrollIntoView({ block: 'nearest' });
  }
};

const filterMenu = (query: string) => {
  const normalized = query.trim().toLowerCase();
  let hasVisible = false;

  for (const item of menuItems) {
    const haystack = `${item.textContent ?? ''} ${item.dataset.keywords ?? ''} ${item.getAttribute('href') ?? ''}`.toLowerCase();
    const matches = !normalized || haystack.includes(normalized);
    item.hidden = !matches;
    if (matches) hasVisible = true;
  }

  for (const group of menuGroups) {
    const groupItems = Array.from(group.querySelectorAll<HTMLElement>('[data-command-item]'));
    group.hidden = !groupItems.some((item) => !item.hidden);
  }

  if (menuEmpty) menuEmpty.hidden = hasVisible;
  activeIndex = -1;
  menuItems.forEach((item) => item.classList.remove('is-active'));
};

const openMenu = () => {
  if (!menu || !menu.hidden) return;
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  menu.hidden = false;
  document.body.classList.add('menu-open');
  if (menuInput) menuInput.value = '';
  filterMenu('');
  requestAnimationFrame(() => menuInput?.focus());
};

const closeMenu = () => {
  if (!menu || menu.hidden) return;
  menu.hidden = true;
  document.body.classList.remove('menu-open');
  lastFocused?.focus();
};

document.querySelectorAll('[data-command-open]').forEach((button) => {
  button.addEventListener('click', openMenu);
});
document.querySelectorAll('[data-command-close]').forEach((button) => {
  button.addEventListener('click', closeMenu);
});
menuItems.forEach((item) => item.addEventListener('click', closeMenu));
menuInput?.addEventListener('input', () => filterMenu(menuInput.value));

document.addEventListener('keydown', (event) => {
  const isMenuOpen = Boolean(menu && !menu.hidden);

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (isMenuOpen) closeMenu();
    else openMenu();
    return;
  }

  if (!isMenuOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu();
    return;
  }

  const items = visibleMenuItems();

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (items.length) setActiveItem((activeIndex + 1) % items.length);
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (items.length) setActiveItem((activeIndex - 1 + items.length) % items.length);
    return;
  }

  if (event.key === 'Enter' && activeIndex >= 0) {
    const current = items[activeIndex];
    if (current) {
      event.preventDefault();
      current.click();
    }
    return;
  }

  if (event.key === 'Tab' && menu) {
    const focusable = Array.from(
      menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])'),
    ).filter((element) => !element.hidden && !element.closest('[hidden]'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

/* Floating work preview */
const workList = document.querySelector<HTMLElement>('[data-work-list]');
const workPreview = document.querySelector<HTMLElement>('[data-work-preview]');
const canHover = window.matchMedia('(hover: hover) and (min-width: 900px)').matches;

if (workList && workPreview && canHover) {
  const rows = Array.from(workList.querySelectorAll<HTMLElement>('[data-work-row]'));
  const previewImages = Array.from(workPreview.querySelectorAll<HTMLImageElement>('[data-work-image]'));
  let currentImage = -1;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;
  let visible = false;

  const renderPreview = () => {
    if (reducedMotion) {
      currentX = targetX;
      currentY = targetY;
    } else {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
    }
    workPreview.style.setProperty('--x', `${currentX}px`);
    workPreview.style.setProperty('--y', `${currentY}px`);
    if (visible) frame = requestAnimationFrame(renderPreview);
    else frame = 0;
  };

  const showPreview = (event: PointerEvent, index: number) => {
    visible = true;
    workPreview.classList.add('is-visible');
    if (currentImage !== index) {
      previewImages.forEach((image, imageIndex) => {
        image.classList.toggle('is-active', imageIndex === index);
      });
      currentImage = index;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    if (!frame) {
      currentX = targetX;
      currentY = targetY;
      frame = requestAnimationFrame(renderPreview);
    }
  };

  rows.forEach((row, index) => {
    row.addEventListener('pointerenter', (event) => showPreview(event, index));
    row.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) showPreview(event, index);
    });
    row.addEventListener('pointerleave', () => {
      visible = false;
      workPreview.classList.remove('is-visible');
    });
  });

  workList.addEventListener('pointerleave', () => {
    visible = false;
    workPreview.classList.remove('is-visible');
  });
}
