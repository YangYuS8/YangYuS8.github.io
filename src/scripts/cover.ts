import { bindPaper } from './paper';
import { metal, lightweight } from './renderer';

export function mountCover(root: HTMLElement) {
  const en = document.documentElement.lang === 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sculpture = root.querySelector<HTMLButtonElement>('#sculpture')!;
  const caption = root.querySelector('p')!;
  const description = caption.textContent;
  const slider = root.querySelector<HTMLInputElement>('#strands')!;
  const output = root.querySelector('output')!;
  try {
    const saved = Number(sessionStorage.getItem('silver-strands'));
    if (Number.isInteger(saved) && saved >= +slider.min && saved <= +slider.max) {
      slider.value = String(saved);
      output.value = slider.value;
    }
  } catch {}
  let canvas = root.querySelector('canvas')!;
  let visible = true,
    held = false,
    progress = 0,
    raf = 0,
    start = 0,
    last = 0;
  let tilt = 0;
  let pointer: number | null = null;
  const weak = navigator.hardwareConcurrency <= 2;
  const gpu = weak ? undefined : metal(canvas);
  let render = gpu;
  function software() {
    const replacement = document.createElement('canvas');
    replacement.setAttribute('aria-hidden', 'true');
    canvas.replaceWith(replacement);
    canvas = replacement;
    render = lightweight(canvas);
    canvas.dataset.renderer = 'canvas';
    resize();
  }
  if (!gpu) software();
  else {
    canvas.dataset.renderer = 'webgl2';
    canvas.addEventListener('webglcontextlost', software, { once: true });
  }

  function frame(now: number) {
    raf = 0;
    if (!visible || document.hidden) return;
    const target = Number(held);
    const instant = reduced.matches || render !== gpu;
    const dt = Math.min(60, now - last);
    last = now;
    progress = instant ? target : Math.min(1, Math.max(0, progress + (held ? dt / 1720 : -dt / 1070)));
    const elapsed = now - start;
    const breathe = !instant && !held && elapsed < 6800;
    const breath = breathe ? Math.sin((Math.PI * elapsed) / 3400) : 0;
    render?.(progress, Number(slider.value), breath, instant ? 0 : tilt);
    canvas.dataset.pose = String(progress);
    if (progress !== target || breathe) raf = requestAnimationFrame(frame);
  }
  function wake() {
    cancelAnimationFrame(raf);
    start = last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(Math.max(1.5, devicePixelRatio), 2, Math.sqrt(2600000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    wake();
  }
  new ResizeObserver(resize).observe(sculpture);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      wake();
      if (timer) tick();
    } else release();
  }).observe(sculpture);
  reduced.addEventListener('change', wake);

  // Reuse the caption. Hover and keyboard focus are contextual. On a coarse
  // pointer offer one short hint per tab, only while the cover stays in view.
  let hintTimer = 0;
  function dismissHint() {
    clearTimeout(hintTimer);
    if (!held) caption.textContent = description;
  }
  function showHint() {
    if (held || progress || !visible || document.hidden || root.hasAttribute('data-open')) return;
    caption.textContent = en ? 'Hold to see my signature.' : '按住，看看我的签名。';
  }
  sculpture.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || held) return;
    dismissHint();
    hintTimer = window.setTimeout(showHint, 480);
  });
  sculpture.addEventListener('pointerleave', dismissHint);
  sculpture.addEventListener('focus', () => {
    if (sculpture.matches(':focus-visible')) showHint();
  });
  window.addEventListener('scroll', dismissHint, { passive: true });
  if (matchMedia('(pointer: coarse)').matches && !reduced.matches) {
    const key = 'silver-ink-hint';
    hintTimer = window.setTimeout(() => {
      if (scrollY || reduced.matches || !visible || document.hidden) return;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
      } catch {
        // When storage is unavailable the hint is limited to this page load.
      }
      showHint();
      hintTimer = window.setTimeout(dismissHint, 2600);
    }, 2600);
  }

  function hold(active: boolean) {
    dismissHint();
    if (held === active) return;
    held = active;
    caption.textContent = held ? (en ? 'Release to return to infinity.' : '松开，回到无限。') : description;
    sculpture.setAttribute('aria-pressed', String(held));
    wake();
  }
  function release() {
    pointer = null;
    hold(false);
  }
  sculpture.addEventListener('pointermove', (event) => {
    if (reduced.matches || render !== gpu || !event.isPrimary) return;
    tilt = Math.max(-1, Math.min(1, (2 * event.clientX) / root.clientWidth - 1));
    if (!raf) wake();
  });
  sculpture.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    sculpture.setPointerCapture(pointer);
    hold(true);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    sculpture.addEventListener(type, (e) => {
      if (pointer === e.pointerId) release();
    });
  }
  sculpture.addEventListener('contextmenu', (e) => e.preventDefault());
  sculpture.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) hold(true);
  });
  sculpture.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') release();
  });
  sculpture.addEventListener('blur', release);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release();
    else wake();
  });

  const clock = root.querySelector<HTMLButtonElement>('.flaps')!;
  const cards = [...clock.querySelectorAll('span')];
  const name = cards.map((card) => card.textContent).join('');
  let timer = 0;
  function tick() {
    const now = new Date();
    const value = timer ? now.toTimeString().slice(0, 8) : name;
    clock.setAttribute('aria-label', en
      ? (timer ? `Local time ${value}, show ${name}` : `${name}, show local time`)
      : timer ? `本地时间 ${value}，切换到 ${name}` : `${name}，切换到本地时间`);
    clock.setAttribute('aria-pressed', String(!!timer));
    cards.forEach((card, i) => {
      const letter = card.querySelector('b')!;
      if (letter.textContent === value[i]) return;
      card.querySelectorAll('i').forEach((flap) => flap.remove());
      const previous = letter.textContent;
      letter.textContent = value[i];
      if (reduced.matches) return;
      // Hide the new bottom half until the old top reaches the hinge.
      const flip = (text: string | null, top: boolean, from: number, to: number, delay: number) => {
        const half = document.createElement('i');
        half.textContent = text;
        half.style.clipPath = top ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)';
        card.append(half);
        const motion = half.animate(
          [
            { transform: `perspective(180px) rotateX(${from}deg)` },
            { transform: `perspective(180px) rotateX(${to}deg)` },
          ],
          { delay: 28 * i + delay, duration: 155, easing: top ? 'ease-in' : 'ease-out', fill: 'backwards' },
        );
        motion.onfinish = () => half.remove();
      };
      flip(previous, false, 0, 0, 0);
      flip(previous, true, 0, -90, 0);
      flip(value[i], false, 90, 0, 155);
    });
  }
  clock.addEventListener('click', () => {
    clearInterval(timer);
    timer = timer
      ? 0
      : window.setInterval(() => {
          if (visible && !document.hidden) tick();
        }, 1000);
    tick();
  });

  bindPaper(root, () => {
    release();
    dismissHint();
    cancelAnimationFrame(raf);
    raf = 0;
    progress = 0;
    canvas.dataset.pose = '0';
    render?.(0, Number(slider.value), 0, tilt);
    return canvas;
  });
  wake();
  function update() {
    try { sessionStorage.setItem('silver-strands', slider.value); } catch {}
    output.value = slider.value;
    wake();
  }
  slider.addEventListener('input', update);
  root.querySelector('.reset')!.addEventListener('click', () => {
    slider.value = slider.defaultValue;
    update();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') release(); });
}
