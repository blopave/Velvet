// Tacto: terciopelo a pantalla completa con VELVET grabado a presión en la tela. El puntero (mouse o dedo) peina el pelo
// del terciopelo: deja huellas más claras o más oscuras según la dirección, que se borran despacio. Al llegar, la luz se
// enciende y la palabra se hunde en la tela.
// Campo del cepillado: un canvas 2D chico (r,g = dirección del pelo; 128 = sin tocar) que se sube como textura cada cuadro.

export interface Tacto { destruir: () => void; presion: (k: number) => void; }
// y = altura del centro de la palabra (0..1), alto = tope del tamaño respecto del alto, manual = la presión la maneja quien llama (presion(k))
export interface OpcionesTacto { y?: number; alto?: number; manual?: boolean }

const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FS = `precision highp float;
uniform vec2 uRes, uL, uE, uS; uniform float uT, uIn, uPress; uniform sampler2D uF, uM;
float hn(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hn(i), hn(i + vec2(1, 0)), f.x), mix(hn(i + vec2(0, 1)), hn(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; vec2 q = vec2(uv.x, 1. - uv.y);
  // todo se mide en proporción al ANCHO (la palabra ocupa el ancho): la tela, la luz y el relieve se ven iguales en celular y compu
  // (antes se medía con el alto: en el celular, angosto y alto, el foco iluminaba toda la tela y se veía plana)
  // la tela apoyada: ondulaciones anchas y lentas
  vec2 w = q * uRes / (sqrt(uRes.x * uRes.y) * .79) * 2.2;   // ondas redondas del mismo tamaño relativo en celular y compu (antes, en el celular, se estiraban en franjas)
  float h = vn(w + vec2(uT * .03, 0.)) * .6 + vn(w * 2.3 - vec2(0., uT * .02)) * .3;
  vec2 e = vec2(.004, 0.);
  float hx = (vn((w + e.xy * 220.) + vec2(uT * .03, 0.)) - vn((w - e.xy * 220.) + vec2(uT * .03, 0.)));
  float hy = (vn((w + e.yx * 220.) + vec2(uT * .03, 0.)) - vn((w - e.yx * 220.) + vec2(uT * .03, 0.)));
  vec3 n = normalize(vec3(-hx * 1.6, -hy * 1.6, 1.));
  // el pelo cepillado
  vec2 b = (texture2D(uF, q).rg - .5) * 2.;
  float bm = length(b);
  // la palabra prensada: máscara suave y su relieve
  float m = texture2D(uM, q).r * uPress;
  vec2 px = uE;   // el canto del grabado se mide en proporción a la letra: igual en celular y en compu
  float mx = texture2D(uM, q + vec2(px.x, 0.)).r - texture2D(uM, q - vec2(px.x, 0.)).r;
  float my = texture2D(uM, q + vec2(0., px.y)).r - texture2D(uM, q - vec2(0., px.y)).r;
  // luz: un foco cálido que sigue al puntero, con caída suave
  vec2 L2 = (uL - q) * uS;                       // dirección de la luz respecto de la palabra (el canto de las letras)
  float d = length((uL - q) * uRes) / (sqrt(uRes.x * uRes.y) * .79);   // el foco: un círculo que abarca la misma porción de pantalla en celular y compu
  float spot = exp(-d * d * 2.6) * 1.15 + .16;
  vec3 L = normalize(vec3(L2 * 1.4, .55));
  float ndl = max(dot(n, L), 0.);
  float sheen = pow(1. - n.z, 1.3) * 2.2 + .22;
  // el terciopelo cambia de tono con la dirección del pelo: a favor de la luz, claro; en contra, oscuro
  float nap = dot(b, normalize(L2 + 1e-4) * vec2(1., -1.)) * .9;
  vec3 base = vec3(.17, .035, .04);
  vec3 sh = mix(vec3(.66, .18, .15), vec3(.86, .68, .52), .3);
  vec3 col = base * (.55 + .8 * ndl) + sh * sheen * (.32 + .5 * bm) * (1. + nap);
  col *= spot;
  // dentro de las letras el pelo está aplastado: más oscuro y sin brillo; el canto del grabado agarra la luz
  float edgeLight = dot(vec2(mx, my) * vec2(1., -1.), normalize(L2 + 1e-4)) * 2.3;
  col = mix(col, base * .55 * spot + sh * .05 * spot, m * .9);
  col += sh * max(edgeLight, 0.) * .55 * spot * uPress;
  col -= base * max(-edgeLight, 0.) * .8 * uPress;
  // fibra
  col *= .92 + .16 * vn(gl_FragCoord.xy * vec2(.9, .25) + b * 30.);
  // viñeta y dobladillo
  vec2 vq = q - .5; col *= 1. - .55 * dot(vq, vq) * 1.6;
  col *= uIn;
  col += (hn(gl_FragCoord.xy + fract(uT) * 91.) - .5) * .016;
  gl_FragColor = vec4(max(col, 0.), 1.);
}`;

// fuente: plantilla con FS donde va el tamaño, p. ej. "400 FSpx 'Instrument Serif', serif"
export function tacto(canvas: HTMLCanvasElement, palabra = 'VELVET', fuente = "800 FSpx Fraunces, 'Times New Roman', serif", ancho = .7, op: OpcionesTacto = {}): Tacto | null {
  let presionPedida = 0, presionActual = 0;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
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
  const uS = U('uS'), uE = U('uE'), uRes = U('uRes'), uL = U('uL'), uT = U('uT'), uIn = U('uIn'), uPress = U('uPress');
  gl.uniform1i(U('uF'), 0); gl.uniform1i(U('uM'), 1);
  const mkTex = (unit: number) => { const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const tF = mkTex(0), tM = mkTex(1);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  // campo del cepillado
  const F = document.createElement('canvas'); const fx = F.getContext('2d')!;
  // la palabra
  const M = document.createElement('canvas'); const mx = M.getContext('2d')!;
  let W = 1, H = 1;
  const drawMask = () => {
    // la palabra a la resolución real de la pantalla (antes el tope era 1400: en compu salía estirada y borrosa)
    // en pantallas chicas, al doble: el canto queda tan fino como en la compu
    const k = Math.min(2, 2880 / Math.max(W, H)); M.width = Math.round(W * k); M.height = Math.round(H * k);
    mx.fillStyle = '#000'; mx.fillRect(0, 0, M.width, M.height);
    const portrait = M.height > M.width;
    let fs = 100; mx.font = fuente.replace('FS', String(fs));
    const tw = mx.measureText(palabra).width; fs = fs * (M.width * (portrait ? .86 : ancho)) / tw;
    fs = Math.min(fs, M.height * (op.alto ?? .34));
    mx.font = fuente.replace('FS', String(fs));
    (mx as any).letterSpacing = `${-fs * .03}px`;
    const bl = Math.max(.8, fs * .0036);
    mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.filter = `blur(${bl}px)`;
    gl.uniform2f(uE, bl * 1.5 / M.width, bl * 1.5 / M.height);
    mx.fillStyle = '#fff'; mx.fillText(palabra, M.width / 2, M.height * (op.y ?? (portrait ? .46 : .5)));
    mx.filter = 'none';
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tM); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M);
  };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
    W = Math.max(1, Math.round(canvas.clientWidth * dpr)); H = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width === W && canvas.height === H) return;
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    F.width = 220; F.height = Math.max(1, Math.round(220 * H / W));
    fx.fillStyle = 'rgb(128,128,128)'; fx.fillRect(0, 0, F.width, F.height);
    drawMask();
  };
  size();
  document.fonts?.ready.then(() => drawMask());
  document.fonts?.load(fuente.replace('FS', '100')).then(() => drawMask()).catch(() => {});
  const ro = new ResizeObserver(size); ro.observe(canvas);
  addEventListener('letras', () => drawMask());   // llegó otra tipografía (prueba ?t=)

  // el puntero peina la tela
  let lx = .5, ly = .42, tlx = .5, tly = .42, px = -1, py = -1, last = performance.now(), idleT = 0;
  const brush = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;   // oculto: no peina
    const u = (x - r.left) / r.width, v = (y - r.top) / r.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) { px = -1; return; }
    tlx = u; tly = v; idleT = performance.now();
    if (px >= 0) {
      const dx = u - px, dy = v - py, len = Math.hypot(dx, dy);
      if (len > 1e-4) {
        const nx = dx / len, ny = dy / len, steps = Math.min(24, Math.ceil(len * F.width / 3));
        const R = F.width * (coarse ? .07 : .055);
        for (let s = 1; s <= steps; s++) {
          const cx = (px + dx * s / steps) * F.width, cy = (py + dy * s / steps) * F.height;
          const g = fx.createRadialGradient(cx, cy, 0, cx, cy, R);
          const c = `rgba(${Math.round(128 + nx * 127)},${Math.round(128 + ny * 127)},128,`;
          g.addColorStop(0, c + (coarse ? '0.8)' : '0.68)'));   // huella algo más marcada (antes .55): se lee también en pantallas oscuras g.addColorStop(1, c + '0)');
          fx.fillStyle = g; fx.fillRect(cx - R, cy - R, R * 2, R * 2);
        }
      }
    }
    px = u; py = v;
  };
  const onMove = (e: PointerEvent) => brush(e.clientX, e.clientY);
  const onLeave = () => { px = -1; };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  addEventListener('pointerup', onLeave, { passive: true });
  // en el celular el dedo también peina mientras la página baja (el navegador corta los pointermove al empezar el scroll; los touchmove siguen)
  const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) brush(t.clientX, t.clientY); };
  addEventListener('touchstart', (e) => { px = -1; onTouch(e); }, { passive: true });
  addEventListener('touchmove', onTouch, { passive: true });
  addEventListener('touchend', onLeave, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);

  const t0 = performance.now();
  let raf = 0, visible = true, alive = true;
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
  io.observe(canvas);
  function draw(now: number) {
    raf = 0; if (!alive) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    // sin puntero (o en el celular, quieto): la luz se pasea sola
    // (el recorrido vertical también se mide con el ancho: en el celular no se aleja de la palabra)
    if (now - idleT > 2500) { const sy = 1.6 * H / W, y0 = op.y ?? (H > W ? .46 : .5); tlx = .5 + Math.sin(t * .31) * .22; tly = y0 + (-.12 + Math.cos(t * .23) * .12) / sy; }
    lx += (tlx - lx) * Math.min(1, dt * 3); ly += (tly - ly) * Math.min(1, dt * 3);
    // el pelo vuelve despacio a su lugar
    fx.fillStyle = 'rgba(128,128,128,0.018)'; fx.fillRect(0, 0, F.width, F.height);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, tF);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, F);
    const ein = reduce ? 1 : Math.min(1, t / 1.4), e = 1 - Math.pow(1 - ein, 3);
    presionActual += (presionPedida - presionActual) * Math.min(1, dt * 4);
    const pin = op.manual ? presionActual : reduce ? 1 : Math.min(1, Math.max(0, (t - .5) / 1.3)), ep = pin * pin * (3 - 2 * pin);
    gl!.uniform2f(uRes, W, H); gl!.uniform2f(uS, 1.6, 1.6 * H / W); gl!.uniform2f(uL, lx, ly); gl!.uniform1f(uT, reduce ? 3 : t);
    gl!.uniform1f(uIn, e); gl!.uniform1f(uPress, ep);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(draw); });
  return { presion: (k: number) => { presionPedida = Math.max(0, Math.min(1, k)); if (!raf && visible) raf = requestAnimationFrame(draw); }, destruir: () => { alive = false; ro.disconnect(); io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('touchmove', onTouch); } };
}
