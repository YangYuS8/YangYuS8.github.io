import upRight from '@phosphor-icons/core/assets/regular/arrow-up-right.svg?raw';
import down from '@phosphor-icons/core/assets/regular/arrow-down.svg?raw';
import source from './paper.frag?raw';

function cylinder(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    depth: false,
    antialias: false,
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, text] of [
    [gl.FRAGMENT_SHADER, source],
    [
      gl.VERTEX_SHADER,
      `#version 300 es
    void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(2.*p-1.,0.,1.); }`,
    ],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const u = (name: string) => gl.getUniformLocation(program, name);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    texture(image: HTMLCanvasElement, x: number, y: number) {
      gl.uniform2f(u('clockEdge'), x, y);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    },
    draw(w: number, h: number, x: number, y: number, start: number, r: number, lean: number, free: number, moving: boolean) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('size'), w, h);
      gl.uniform2f(u('pixels'), canvas.width, canvas.height);
      gl.uniform1i(u('moving'), Number(moving));
      gl.uniform2f(u('axis'), x, y);
      for (const [key, value] of Object.entries({ start, radius: r, lean, free }))
        gl.uniform1f(u(key), value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export function bindPaper(root: HTMLElement, capture: () => HTMLCanvasElement) {
  const face = root.querySelector<HTMLElement>('.face')!;
  const paper = root.querySelector<HTMLElement>('#about')!;
  const knob = root.querySelector<HTMLButtonElement>('.peel')!;
  const openLabel = knob.getAttribute('aria-label')!;
  paper.inert = true;
  const close = root.querySelector<HTMLAnchorElement>('.return')!;
  const sheet = root.querySelector<HTMLCanvasElement>('.curl')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let roll = cylinder(sheet);
  let w = 0,
    h = 0,
    span = 0,
    rest = 0,
    angle = 0.75,
    distance = 0,
    open = false,
    raf = 0;
  let drag: { x: number; y: number; id: number; moved: boolean; from: number; angle: number } | undefined;
  let focus: HTMLElement = knob;
  root.addEventListener('pointerdown', () => root.setAttribute('data-pointer', ''));
  root.addEventListener('keydown', () => root.removeAttribute('data-pointer'));
  root.toggleAttribute('data-flat', !roll);
  const max = () => 2.15 * (w * Math.cos(angle) + h * Math.sin(angle));

  // One print for the flat and bent portions of the same line. Range uses
  // actual text boxes (not padded flex links or line-height rectangles).
  const arrows = [upRight, down].map(svg => new Path2D(/ d="([^"]+)"/.exec(svg)![1]));
  function print() {
    if (!roll) return;
    const image = document.createElement('canvas');
    image.width = sheet.width;
    image.height = sheet.height;
    const ctx = image.getContext('2d')!;
    ctx.scale(image.width / w, image.height / h);
    ctx.fillStyle = '#010409';
    ctx.fillRect(0, 0, w, h);
    const bounds = root.getBoundingClientRect();
    const ink = capture(),
      box = ink.getBoundingClientRect();
    ctx.drawImage(ink, box.left - bounds.left, box.top - bounds.top, box.width, box.height);
    const range = document.createRange();
    for (const el of face.querySelectorAll<HTMLElement>('nav a,.caption p,.read,h1,h1 span:not(.sr-only),.flaps b')) {
      const css = getComputedStyle(el);
      ctx.font = css.font || `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      ctx.fillStyle = css.color;
      ctx.letterSpacing = css.letterSpacing === 'normal' ? '0px' : css.letterSpacing;
      ctx.fontKerning = css.fontKerning as CanvasFontKerning;
      ctx.textBaseline = 'alphabetic';
      for (const node of el.childNodes) {
        if (!(node instanceof Text) || !node.data.trim()) continue;
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        const metrics = ctx.measureText(node.data);
        // The glyph run's font box starts at the DOM range top. Match the
        // measured advance even on engines with different kerning defaults.
        ctx.save();
        ctx.translate(rect.left - bounds.left, rect.top - bounds.top + metrics.fontBoundingBoxAscent);
        ctx.scale(rect.width / metrics.width, 1);
        ctx.fillText(node.data, 0, 0);
        ctx.restore();
      }
      if (el.matches('.read,nav [target]') && getComputedStyle(el, '::after').display !== 'none') {
        const rect = el.getBoundingClientRect();
        const border = parseFloat(css.borderBottomWidth);
        const side = parseFloat(css.fontSize);
        ctx.fillRect(rect.left - bounds.left, rect.bottom - bounds.top - border, rect.width, border);
        ctx.save();
        ctx.translate(rect.right - bounds.left - side, rect.top - bounds.top + (rect.height - side - border) / 2);
        ctx.scale(side / 256, side / 256);
        ctx.fill(arrows[Number(el.matches('.read'))]);
        ctx.restore();
      }
    }
    const clock = face.querySelector('.flaps')!.getBoundingClientRect();
    roll.texture(image, clock.right - bounds.left + 2, clock.bottom - bounds.top + 2);
  }
  function draw(d: number) {
    distance = d;
    const x = Math.cos(angle),
      y = Math.sin(angle);
    const amount = Math.min(1, d / span);
    const r = Math.min(0.154 * d, Math.min(w, h) * 0.19, 10 + Math.sqrt(d) * 4.5);
    const lean = 0.13 + 0.23 * (1 - amount);
    // Solve for the tangent point so the curled tip stays at the requested
    // distance even as the free end bows into a second, much wider arc.
    const arc = r * (Math.PI - lean),
      radius = 1.25 * d;
    let start = (d + arc) / 2;
    for (let i = 0; i < 4; i++) {
      const end = lean + (start - arc) / radius;
      const error = start - r * Math.sin(lean) + radius * (Math.sin(end) - Math.sin(lean)) - d;
      start -= error / (1 + Math.cos(end));
    }
    // Cut the flat DOM exactly where the tangent leaves the plane.
    const b = w * x + h * y - start;
    const cut = Math.max(0, b + (roll ? 2 : 0));
    face.style.clipPath = 'polygon(0 0,' + cut / x + 'px 0,0 ' + cut / y + 'px)';
    sheet.hidden = d >= max() - 0.01 || !roll;
    if (!sheet.hidden) roll?.draw(w, h, x, y, start, r, lean, radius, d > rest + 0.01);
    root.dataset.lift = String(Math.round((100 * d) / max()));
  }
  function resize() {
    w = root.clientWidth;
    h = root.clientHeight;
    span = Math.hypot(w, h);
    rest = Math.min(124, Math.max(65, w * 0.083));
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2100000 / (w * h)));
    sheet.width = Math.round(w * ratio);
    sheet.height = Math.round(h * ratio);
    angle = 0.74;
    if (!open) print();
    draw(open ? max() : rest);
  }
  function settle(next: boolean, instant = false, restore = true) {
    cancelAnimationFrame(raf);
    drag = undefined;
    if (!next && open) print();
    const from = distance,
      initial = angle;
    const wasOpen = open;
    open = next;
    root.toggleAttribute('data-open', open);
    root.setAttribute('data-turn', '');
    if (next) face.inert = true;
    else paper.inert = true;
    knob.setAttribute('aria-expanded', String(next));
    knob.setAttribute('aria-label', next ? close.getAttribute('aria-label')! : openLabel);
    const start = performance.now();
    function step(now: number) {
      const t =
        instant || reduced.matches
          ? 1
          : Math.min(
              1,
              (now - start) / (350 + 330 * Math.min(1, Math.abs((next ? max() : rest) - from) / span)),
            );
      const eased = 1 - (1 - t) ** 3 * (1 + 2.4 * t);
      angle = initial + (0.74 - initial) * eased;
      draw(from + ((next ? max() : rest) - from) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(step);
        return;
      }
      root.removeAttribute('data-turn');
      face.inert = next;
      paper.inert = !next;
      if (next) {
        if (!wasOpen) paper.querySelector('.paper')!.scrollTop = 0;
        paper.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
      } else if (restore) focus.focus({ preventScroll: true });
    }
    step(start);
  }
  function turn(next: boolean) {
    if (next) {
      if (!drag) print();
      if (location.hash !== '#about') history.pushState(null, '', '#about');
    } else if (location.hash === '#about')
      history.replaceState(null, '', location.pathname + location.search + '#cover');
    document.dispatchEvent(new Event('paperturn'));
    settle(next);
  }
  function cancel() {
    if (drag) settle(open);
  }
  knob.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button || drag) return;
    cancelAnimationFrame(raf);
    knob.setPointerCapture(e.pointerId);
    focus = knob;
    print();
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, from: distance, angle };
  });
  knob.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = drag.x - e.clientX,
      dy = drag.y - e.clientY;
    const delta = Math.hypot(dx, dy);
    if (delta < 5 && !drag.moved) return;
    drag.moved = true;
    root.setAttribute('data-turn', '');
    const sign = open ? -1 : 1;
    const direction = Math.atan2(Math.max(0, sign * dy), Math.max(0, sign * dx));
    const weight = Math.min(1, delta / (rest * 2));
    angle = drag.angle + (Math.max(0.14, Math.min(1.43, direction)) - drag.angle) * weight;
    const travel = dx * Math.cos(angle) + dy * Math.sin(angle);
    // Ease from the initial grip offset to a one-to-one corner drag.
    const bounds = root.getBoundingClientRect();
    const reach =
      (bounds.right - e.clientX) * Math.cos(angle) + (bounds.bottom - e.clientY) * Math.sin(angle);
    const d = open
      ? max() + travel * 1.85
      : Math.max(rest, (drag.from + travel) * (1 - weight) + reach * weight);
    if (!reduced.matches) draw(Math.max(rest, Math.min(max(), d)));
  });
  knob.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const travel = (drag.x - e.clientX) * Math.cos(angle) + (drag.y - e.clientY) * Math.sin(angle);
    const change = !drag.moved || (open ? -travel : travel) > Math.min(160, span * 0.15);
    if (change) turn(!open);
    else settle(open);
  });
  for (const type of ['pointercancel', 'lostpointercapture'] as const) knob.addEventListener(type, cancel);
  knob.addEventListener('contextmenu', (e) => e.preventDefault());
  knob.addEventListener('click', (e) => {
    if (!e.detail) {
      focus = knob;
      turn(!open);
    }
  });
  close.addEventListener('click', (e) => {
    e.preventDefault();
    turn(false);
  });
  root.querySelector<HTMLAnchorElement>('a[href="#about"]')!.addEventListener('click', (e) => {
    e.preventDefault();
    focus = e.currentTarget as HTMLElement;
    turn(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drag) cancel();
      else if (open) turn(false);
    }
  });
  window.addEventListener('blur', cancel);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancel();
  });
  window.addEventListener('hashchange', () => {
    const next = location.hash === '#about';
    if (next !== open) {
      if (next) print();
      settle(next, false, next || !location.hash || location.hash === '#cover');
    }
  });
  sheet.addEventListener('webglcontextlost', () => {
    roll = undefined;
    sheet.hidden = true;
    root.setAttribute('data-flat', '');
  });
  resize();
  new ResizeObserver(() => {
    if (root.clientWidth !== w || root.clientHeight !== h) {
      cancel();
      resize();
    }
  }).observe(root);
  if (location.hash === '#about') settle(true, true);
}
