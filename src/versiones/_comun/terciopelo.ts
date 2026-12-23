// Terciopelo: la tela del telón, dibujada en vivo (WebGL). Pliegues verticales que se mecen, el brillo propio del terciopelo
// (claro donde el pliegue se da vuelta, no de frente), un foco cálido arriba y la fibra fina.
// modo 'tela': toda la superficie (para llenar letras). modo 'telon': dos paños que se abren con `abrir(0..1)`;
// lo que queda fuera de los paños es transparente (se ve lo que hay detrás en la página).

export interface Terciopelo { abrir: (k: number) => void; luz: (r: number, g: number, b: number, k: number) => void; destruir: () => void; }

const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FS = `precision highp float;
uniform vec2 uRes; uniform float uT, uOpen, uTelon, uGain, uSpill; uniform vec2 uM; uniform vec3 uTint;
float h1(float n){ return fract(sin(n * 91.345) * 47453.21); }
float hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hn(i), hn(i + vec2(1, 0)), f.x), mix(hn(i + vec2(0, 1)), hn(i + vec2(1, 1)), f.x), f.y); }
// altura de los pliegues a lo ancho del paño (u en px de tela), y = 0 arriba, 1 abajo
float folds(float u, float y){
  float s = sin(uT * .6 + y * 2.2) * (.25 + y * .9);   // el paño se mece más abajo
  return sin(u * .021 + s * .9) * 1.0 + sin(u * .047 + 1.7 + s * .5) * .45 + sin(u * .0093 + 4.1) * .8 + sin(u * .11 + 2.3) * .12;
}
void main(){
  vec2 p = gl_FragCoord.xy; float W = uRes.x, H = uRes.y;
  float y = 1. - p.y / H;
  float x = p.x;
  float u, edge = 1., uin = 0.;
  if (uTelon > .5) {
    // dos paños: el izquierdo cubre [0, hw], el derecho [W - hw, W]; al abrirse se juntan (los pliegues se aprietan)
    float hw = W * .5 * (1. - uOpen) + 2.;
    // el ruedo se recoge un poco más abajo (el paño se levanta al abrirse, como un telón a la italiana)
    hw *= 1. - uOpen * .25 * y * y;
    if (x < hw) { u = x / hw; }
    else if (x > W - hw) { u = (W - x) / hw; }
    else { gl_FragColor = vec4(0.); return; }
    edge = smoothstep(0., 10., (1. - u) * hw);           // el borde de cada paño, en sombra
    uin = u;
    u = pow(u, 1. + uOpen * 1.8) * W * .55;               // al abrirse, la tela se junta contra el costado
  } else { u = x; }
  float e = 2.;
  float hgt = folds(u, y), hx = (folds(u + e, y) - folds(u - e, y)) / (2. * e);
  vec3 n = normalize(vec3(-hx * 26., 0., 1.));
  vec3 L = normalize(vec3((uM.x - .5) * 1.2 - .25, .55, .8));
  float ndl = max(dot(n, L), 0.);
  float ndv = n.z;
  float sheen = pow(1. - ndv, 1.6);                         // terciopelo: brilla en el canto del pliegue
  float deep = .55 + .45 * smoothstep(-1.6, 1.6, hgt);      // el fondo del pliegue, más oscuro
  // foco cálido arriba (se pasea), más tenue hacia abajo
  vec2 sp = vec2(.5 + sin(uT * .23) * .18 + (uM.x - .5) * .25, .1);
  float spot = exp(-pow(length((vec2(p.x / W, y) - sp) * vec2(1.1, 1.6)), 2.) * 2.4);
  vec3 base = vec3(.15, .032, .036);
  vec3 col = base * (.35 + .9 * ndl) * deep;
  col += mix(vec3(.62, .17, .14), vec3(.83, .66, .5), .35) * sheen * (.35 + 1.1 * spot) * deep;
  col *= .5 + 1.05 * spot + .25 * (1. - y);
  // la fibra: brillo fino que corre con el pliegue
  float fib = vn(vec2(u * .9, y * 320.)) * vn(vec2(u * .23, y * 60.));
  col *= .9 + .22 * fib;
  // sombra de la galería arriba y del piso abajo
  col *= smoothstep(0., .08, y) * .7 + .3;
  col *= 1. - .45 * smoothstep(.7, 1., y);
  // la luz de la pantalla (centro) pega en el lado de adentro de cada paño, con el color de lo que se proyecta
  float spl = pow(uin, 5.) * uSpill * (.55 + .45 * (1. - y * .6));
  col += uTint * spl * (.18 + 1.1 * sheen) * deep;
  col *= edge;
  col *= uGain;
  col += (hn(p + fract(uT) * 77.) - .5) * .018;
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;

export function terciopelo(canvas: HTMLCanvasElement, modo: 'tela' | 'telon' = 'tela'): Terciopelo | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;   // sin tela: quien llama pone su respaldo
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const uRes = U('uRes'), uT = U('uT'), uOpen = U('uOpen'), uTelon = U('uTelon'), uM = U('uM');
  gl.uniform1f(uTelon, modo === 'telon' ? 1 : 0);
  // dentro de letras, sobre negro, la tela necesita más luz para leerse
  gl.uniform1f(U('uGain'), modo === 'telon' ? 1 : 2.4);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let tr = 1, tg = 1, tb = 1, tk = 0, cr = 1, cg = 1, cb = 1, ck = 0;
  let open = 0, mx = .5, my = .5, tmx = .5, tmy = .5, raf = 0, visible = true, alive = true;
  const size = () => { const k = Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * k)), h = Math.max(1, Math.round(canvas.clientHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
  io.observe(canvas);
  const onMove = (e: PointerEvent) => { tmx = e.clientX / innerWidth; tmy = e.clientY / innerHeight; };
  addEventListener('pointermove', onMove, { passive: true });
  const t0 = performance.now();
  function draw(now: number) {
    raf = 0; if (!alive) return;
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;
    size();
    gl!.uniform2f(uRes, canvas.width, canvas.height);
    gl!.uniform1f(uT, reduce ? 2 : (now - t0) / 1000);
    cr += (tr - cr) * .08; cg += (tg - cg) * .08; cb += (tb - cb) * .08; ck += (tk - ck) * .08;
    gl!.uniform1f(uOpen, open); gl!.uniform2f(uM, mx, my);
    gl!.uniform3f(U('uTint'), cr, cg, cb); gl!.uniform1f(U('uSpill'), ck);
    gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
    if (open < .999) gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (visible && !document.hidden && open < .999) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(draw); });
  return {
    abrir: (k: number) => { open = Math.max(0, Math.min(1, k)); if (!raf) raf = requestAnimationFrame(draw); },
    luz: (r: number, g: number, b: number, k: number) => { tr = r; tg = g; tb = b; tk = k; if (!raf) raf = requestAnimationFrame(draw); },
    destruir: () => { alive = false; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', onMove); },
  };
}
