// Proyector: las piezas a pantalla completa en WebGL. De una a otra no hay corte: la imagen se pliega como terciopelo
// (los pliegues verticales la desplazan, se abre en vetas y entra la siguiente con un leve corrimiento de color).
// Cada imagen respira (acercamiento lento) y se corre apenas con el puntero. ir(-1) = la sala a oscuras.

export interface Proyector { ir: (i: number) => void; luz: (b: number) => void; destruir: () => void; }

const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FS = `precision highp float;
uniform vec2 uRes, uM; uniform float uT, uP, uAA, uAB, uZA, uZB, uLuz;
uniform sampler2D tA, tB;
float hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hn(i), hn(i + vec2(1, 0)), f.x), mix(hn(i + vec2(0, 1)), hn(i + vec2(1, 1)), f.x), f.y); }
vec2 cover(vec2 q, float ia, float z){
  float sa = uRes.x / uRes.y; vec2 s = sa > ia ? vec2(1., ia / sa) : vec2(sa / ia, 1.);
  return (q - .5) * s / z + .5 + uM * .012;
}
vec3 grade(vec3 c){ float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, .9); c = (c - .5) * 1.05 + .5; return c; }
void main(){
  vec2 q = gl_FragCoord.xy / uRes; q.y = 1. - q.y;
  float p = uP, w = sin(p * 3.14159);
  // pliegues verticales, como la tela de un telón
  float fold = sin(q.x * 16. + vn(vec2(q.x * 3., uT * .2)) * 4.) * .5 + .5;
  float n = vn(vec2(q.x * 9., q.y * 1.4 + uT * .1)) * .6 + fold * .4;
  // la siguiente entra por vetas que avanzan de izquierda a derecha
  float edge = q.x * .55 + n * .45;
  float m = smoothstep(p * 1.3 - .25, p * 1.3 - .05, edge);   // 1 = todavía la anterior
  vec2 dA = vec2((fold - .5) * .08 * w + p * .04, (n - .5) * .03 * w);
  vec2 dB = vec2((fold - .5) * -.08 * w - (1. - p) * .04, (n - .5) * -.03 * w);
  vec2 uA = cover(q + dA, uAA, uZA), uB = cover(q + dB, uAB, uZB);
  float ca = .006 * w;
  vec3 A = vec3(texture2D(tA, uA + vec2(ca, 0.)).r, texture2D(tA, uA).g, texture2D(tA, uA - vec2(ca, 0.)).b);
  vec3 B = vec3(texture2D(tB, uB - vec2(ca, 0.)).r, texture2D(tB, uB).g, texture2D(tB, uB + vec2(ca, 0.)).b);
  vec3 col = mix(B, A, m);
  // el filo de la veta agarra luz (brillo del terciopelo)
  float filo = (1. - abs(m - .5) * 2.) * w;
  col += vec3(.95, .7, .55) * filo * .22;
  col = grade(col) * uLuz;
  vec2 v = q - .5; col *= 1. - dot(v, v) * .55;
  col += (hn(gl_FragCoord.xy + fract(uT) * 71.) - .5) * .02;
  gl_FragColor = vec4(col, 1.);
}`;

export function proyector(canvas: HTMLCanvasElement, srcs: string[], opts: { dur?: number } = {}): Proyector | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const uRes = U('uRes'), uM = U('uM'), uT = U('uT'), uP = U('uP'), uAA = U('uAA'), uAB = U('uAB'), uZA = U('uZA'), uZB = U('uZB'), uLuz = U('uLuz');
  gl.uniform1i(U('tA'), 0); gl.uniform1i(U('tB'), 1);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const DUR = reduce ? 1 : (opts.dur ?? 1150);

  // texturas: se cargan a pedido; la -1 es negro
  const mk = () => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const negro = mk(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const tex: { t: WebGLTexture; a: number }[] = [];
  const cargando: Promise<void>[] = [];
  const cargar = (i: number): Promise<void> => {
    if (i < 0) return Promise.resolve();
    if (cargando[i]) return cargando[i];
    cargando[i] = new Promise((ok) => { const im = new Image(); im.decoding = 'async';
      im.onload = () => { const t = mk(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        tex[i] = { t, a: im.naturalWidth / im.naturalHeight }; ok(); if (!raf) raf = requestAnimationFrame(draw); };
      im.onerror = () => ok(); im.src = srcs[i]; });
    return cargando[i];
  };
  const T = (i: number) => (i >= 0 && tex[i]) ? tex[i] : { t: negro, a: 1.6 };

  let W = 1, H = 1, raf = 0, alive = true, visible = true;
  const size = () => { const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    W = Math.max(1, Math.round(canvas.clientWidth * dpr)); H = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); } if (!raf) raf = requestAnimationFrame(draw); };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);

  let a = -1, b = -1, p = 1, tIni = 0, sinceA = 0, sinceB = 0, pedido = -1, luz = 1, luzObj = 1;
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const onMove = (e: PointerEvent) => { tmx = (e.clientX / innerWidth - .5) * 2; tmy = (e.clientY / innerHeight - .5) * 2; if (!raf) raf = requestAnimationFrame(draw); };
  if (!coarse) addEventListener('pointermove', onMove, { passive: true });

  const t0 = performance.now();
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
  io.observe(canvas);
  function draw(now: number) {
    raf = 0; if (!alive) return;
    if (p < 1) { p = Math.min(1, (now - tIni) / DUR); if (p >= 1) { a = b; sinceA = sinceB; } }
    mx += (tmx - mx) * .06; my += (tmy - my) * .06; luz += (luzObj - luz) * .08;
    const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const zoom = (s: number) => reduce ? 1.02 : 1.1 - .08 * Math.min(1, (now - s) / 9000);
    const A = T(p < 1 ? a : b), B = T(b);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, A.t);
    gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, B.t);
    gl!.uniform2f(uRes, W, H); gl!.uniform2f(uM, mx, my); gl!.uniform1f(uT, (now - t0) / 1000);
    gl!.uniform1f(uP, p < 1 ? e : 0);
    gl!.uniform1f(uAA, A.a); gl!.uniform1f(uAB, B.a);
    gl!.uniform1f(uZA, zoom(p < 1 ? sinceA : sinceB)); gl!.uniform1f(uZB, zoom(sinceB));
    gl!.uniform1f(uLuz, luz);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(draw); });

  const ir = (i: number) => {
    pedido = i; if (i === b) return;
    cargar(i).then(() => {
      if (pedido !== i || i === b) return;
      if (p < 1) { a = b; sinceA = sinceB; }          // si cambia en medio de una transición, parte de lo que se ve
      b = i; sinceB = performance.now(); tIni = performance.now(); p = reduce ? 1 : 0;
      if (reduce) { a = b; sinceA = sinceB; }
      [i + 1, i - 1].forEach((j) => { if (j >= 0 && j < srcs.length) cargar(j); });
      if (!raf) raf = requestAnimationFrame(draw);
    });
  };
  const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 1200));
  idle(() => srcs.forEach((_, i) => cargar(i)));
  return {
    ir,
    luz: (v: number) => { luzObj = v; if (!raf) raf = requestAnimationFrame(draw); },
    destruir: () => { alive = false; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', onMove); },
  };
}
