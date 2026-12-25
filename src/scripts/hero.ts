const canvas = document.querySelector<HTMLCanvasElement>('#hero-canvas');
const hero = document.querySelector<HTMLElement>('.hero');

if (canvas && hero) {
  const context = canvas.getContext('2d');

  if (context) {
    interface GraphNode {
      label: string;
      x: number;
      y: number;
      radius: number;
      phase: number;
      speed: number;
    }

    const nodes: GraphNode[] = [
      { label: 'AI AGENTS', x: 0.56, y: 0.24, radius: 3.5, phase: 0.2, speed: 0.55 },
      { label: 'LWE', x: 0.7, y: 0.3, radius: 4, phase: 1.1, speed: 0.5 },
      { label: 'WINENV', x: 0.84, y: 0.38, radius: 3, phase: 2, speed: 0.62 },
      { label: 'MONOLITH', x: 0.64, y: 0.52, radius: 4.5, phase: 0.7, speed: 0.48 },
      { label: 'RAZERS', x: 0.78, y: 0.62, radius: 3, phase: 2.6, speed: 0.58 },
      { label: 'OPSPULSE', x: 0.9, y: 0.7, radius: 3, phase: 1.8, speed: 0.52 },
      { label: 'STEAMWRAPPER', x: 0.68, y: 0.8, radius: 3, phase: 0.4, speed: 0.6 },
      { label: 'LINUX', x: 0.92, y: 0.2, radius: 3, phase: 2.9, speed: 0.45 },
      { label: 'RUST', x: 0.52, y: 0.7, radius: 3, phase: 1.4, speed: 0.57 },
      { label: 'DOCKER', x: 0.47, y: 0.4, radius: 2.5, phase: 0.9, speed: 0.53 },
      { label: 'GITHUB', x: 0.94, y: 0.52, radius: 2.5, phase: 2.2, speed: 0.5 },
      { label: 'ASTRO', x: 0.44, y: 0.86, radius: 2.5, phase: 3.1, speed: 0.55 },
    ];

    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 10],
      [3, 4],
      [4, 5],
      [3, 6],
      [6, 7],
      [3, 8],
      [8, 9],
      [9, 10],
      [0, 9],
      [3, 10],
      [7, 10],
      [4, 8],
      [6, 5],
    ];

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    let mouseX = -9999;
    let mouseY = -9999;
    let mouseActive = false;

    const isNarrow = () => width < 720;

    const getPosition = (node: GraphNode, time: number) => {
      const driftX = Math.sin(time * node.speed + node.phase) * 0.012;
      const driftY = Math.cos(time * node.speed * 0.8 + node.phase) * 0.016;
      let normalizedX = node.x + driftX;
      const normalizedY = node.y + driftY;

      if (isNarrow()) {
        normalizedX = 0.08 + (normalizedX - 0.4) * 1.45;
      }

      let x = normalizedX * width;
      let y = normalizedY * height;

      if (mouseActive) {
        const dx = x - mouseX;
        const dy = y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 1 && distance < 140) {
          const force = (1 - distance / 140) * 24;
          x += (dx / distance) * force;
          y += (dy / distance) * force;
        }
      }

      return { x, y };
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const positions = nodes.map((node) => getPosition(node, time));
      const narrow = isNarrow();

      context.lineWidth = 1;

      for (const [from, to] of edges) {
        const start = positions[from];
        const end = positions[to];
        if (!start || !end) continue;

        const gradient = context.createLinearGradient(start.x, start.y, end.x, end.y);
        gradient.addColorStop(0, 'rgba(215, 255, 63, 0.02)');
        gradient.addColorStop(0.5, 'rgba(215, 255, 63, 0.16)');
        gradient.addColorStop(1, 'rgba(215, 255, 63, 0.02)');
        context.strokeStyle = gradient;
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);
        context.stroke();

        if ((from + to) % 3 === 0) {
          const progress = (time * 0.12 + from * 0.17) % 1;
          const packetX = start.x + (end.x - start.x) * progress;
          const packetY = start.y + (end.y - start.y) * progress;
          context.fillStyle = 'rgba(215, 255, 63, 0.72)';
          context.beginPath();
          context.arc(packetX, packetY, 1.6, 0, Math.PI * 2);
          context.fill();
        }
      }

      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const position = positions[index];
        if (!node || !position) continue;

        const glow = context.createRadialGradient(
          position.x,
          position.y,
          0,
          position.x,
          position.y,
          node.radius * 9,
        );
        glow.addColorStop(0, 'rgba(215, 255, 63, 0.22)');
        glow.addColorStop(1, 'rgba(215, 255, 63, 0)');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(position.x, position.y, node.radius * 9, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = 'rgba(215, 255, 63, 0.9)';
        context.beginPath();
        context.arc(position.x, position.y, node.radius, 0, Math.PI * 2);
        context.fill();

        if (!narrow || index % 3 === 0) {
          context.font = `${narrow ? 9 : 10}px "JetBrains Mono", ui-monospace, monospace`;
          context.fillStyle = narrow
            ? 'rgba(244, 244, 240, 0.32)'
            : 'rgba(244, 244, 240, 0.48)';
          context.fillText(
            node.label,
            position.x + node.radius + 7,
            position.y - node.radius - 4,
          );
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (reducedMotion) draw(0);
    };

    const loop = (now: number) => {
      if (!visible) {
        raf = 0;
        return;
      }
      draw(now / 1000);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reducedMotion || raf) return;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();

    if (reducedMotion) {
      draw(0);
    } else if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          visible = Boolean(entry?.isIntersecting);
          if (visible) start();
          else stop();
        },
        { threshold: 0.02 },
      );
      heroObserver.observe(hero);
      start();
    } else {
      start();
    }

    window.addEventListener('resize', resize);
    document.fonts?.ready.then(() => {
      if (reducedMotion) draw(0);
    });

    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;
      mouseActive = true;
      hero.style.setProperty('--mx', `${mouseX}px`);
      hero.style.setProperty('--my', `${mouseY}px`);
    });

    hero.addEventListener('pointerleave', () => {
      mouseActive = false;
    });
  }
}
