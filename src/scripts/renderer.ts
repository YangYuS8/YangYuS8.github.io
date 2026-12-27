import { rails, scale, strokes, travel } from './geometry';
import vertex from './metal.vert?raw';
import fragment from './metal.frag?raw';

type Draw = (pose: number, count: number, breath: number, tilt: number) => void;

function mesh(layer: number) {
  const vertices: number[] = [];
  const samples = 480;
  const arc = travel(layer, samples);
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const a = rails(layer, t, 0, arc[i]);
    const b = rails(layer, t, 1, arc[i]);
    const mid = [(a[2] + b[2]) * 0.5, (a[3] + b[3]) * 0.5];
    vertices.push(...a, t, 0, ...mid, arc[i], ...b, t, 1, ...mid, arc[i]);
  }
  return vertices;
}

export function metal(canvas: HTMLCanvasElement): Draw | undefined {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const vertices = strokes.flatMap((_, layer) => mesh(layer));
  const size = vertices.length / (strokes.length * 9);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (let i = 0; i < 5; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 4 ? 1 : 2, gl.FLOAT, false, 36, i * 8);
  }
  const u = (name: string) => gl.getUniformLocation(program, name);
  const frame = u('frame'),
    fit = u('scale'),
    progress = u('pose'),
    strands = u('strands'),
    time = u('breath'),
    layer = u('layer'),
    view = u('tilt');
  gl.clearColor(1 / 255, 4 / 255, 9 / 255, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  function draw(index: number) {
    gl!.uniform1i(layer, index);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, index * size, size);
  }
  return (pose, count, breath, tilt) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(frame, w, h);
    gl.uniform3fv(fit, scale(w, h));
    gl.uniform1f(progress, pose);
    gl.uniform1f(strands, count);
    gl.uniform1f(time, breath);
    gl.uniform1f(view, tilt);
    if (pose > 0) draw(7);
    draw(0);
    if (pose > 0) {
      draw(2);
      draw(4);
      draw(3);
      draw(5);
      draw(6);
    }
    draw(1);
  };
}

// Software fallback shares the same rest rails and uses the vector master on hold.
export function lightweight(canvas: HTMLCanvasElement): Draw {
  const ctx = canvas.getContext('2d')!;
  const mark = new Image();
  let active = false;
  mark.onload = () => {
    if (active) render(1, 0, 0, 0);
  };
  mark.src = '/brand/silver-ink.svg';
  const render: Draw = (pose, count) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const [sx, sy, s] = scale(w, h);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = '#010409';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    active = !!pose;
    if (active && mark.naturalWidth) {
      const shift = Math.min(50, Math.max(0, (s / sx - 1) * 85));
      ctx.drawImage(mark, (-366 - shift) * s, -378 * s, 830 * s, 755 * s);
      return;
    }
    for (const layer of [0, 1]) {
      const colors = layer
        ? ['#8997ae', '#f3f7ff', '#879ebf', '#dbeaff', '#8795ab']
        : ['#909eaf', '#f4f8ff', '#495668', '#fff', '#a4afc2'];
      const light = ctx.createLinearGradient(-w * 0.4, -h * 0.3, w * 0.4, h * 0.3);
      colors.forEach((color, i) => light.addColorStop(i / 4, color));
      for (let j = 0; j < count; j++) {
        const v = (j + 0.5) / count;
        ctx.beginPath();
        for (let i = 0; i <= 192; i++) {
          const a = rails(layer, i / 192, 0),
            b = rails(layer, i / 192, 1);
          ctx.lineTo((a[0] * (1 - v) + b[0] * v) * sx, (a[1] * (1 - v) + b[1] * v) * sy);
        }
        ctx.lineWidth = (102 * sy) / count;
        ctx.strokeStyle = layer ? '#202837' : '#4e5868';
        ctx.stroke();
        ctx.lineWidth *= layer ? 0.34 : 0.64;
        ctx.strokeStyle = layer && j === Math.floor(count / 2) ? '#8ac5ff' : light;
        ctx.stroke();
      }
    }
  };
  return render;
}
