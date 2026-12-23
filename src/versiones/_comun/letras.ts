// Prueba de tipografías sobre las versiones reales (solo dev): ?t=<clave> cambia la letra de títulos (--disp),
// la de texto (html) y, si corresponde, la mono. Sin ?t queda la letra propia de cada versión.
// El comparador (/ver) tiene la fila "Tipografía" que agrega este parámetro a las dos pantallas.
// tit = títulos de las piezas, cur = las cursivas (acentos), css = ajustes propios de la mezcla. Sin ellos, todo usa --disp.
export type Letra = { boton: string; nombre: string; disp?: string; txt?: string; mono?: string; tit?: string; cur?: string; css?: string; peso: number; q: string };

export const LETRAS: Record<string, Letra> = {
  // 22 dic 2026: Tacto quedó con el Mix 2 fijo (Gloock + Anton + Cormorant itálica + Inter). Única alternativa a comparar:
  // los títulos-afiche en Mona Sans angosta (más refinada que la Anton, misma idea).
  m2b: { boton: 'Mix 2 B', nombre: 'Igual, con los títulos en Mona Sans angosta en lugar de Anton', tit: "'Mona Sans'", peso: 400,
    css: `.credito .ti{font-stretch:75%;font-weight:700;letter-spacing:-.005em}.credito.on .ti,.credito:hover .ti{letter-spacing:.02em}`,
    q: 'family=Mona+Sans:wdth,wght@75,700' },
};

// Ojo: los títulos van en contorno; con letras variables el contorno muestra las líneas internas de cada letra.
// Por eso las sans de títulos se piden en pesos fijos (Google las entrega como letras estáticas, sin esas líneas).
// aplica la letra pedida en la URL; devuelve la familia de títulos (para dibujar en canvas) o null si no hay cambio
export function aplicarLetras(): Letra | null {
  const t = new URLSearchParams(location.search).get('t') || '';
  const L = LETRAS[t];
  if (!L) return null;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${L.q}&display=swap`;
  document.head.appendChild(link);
  const st = document.createElement('style');
  st.textContent = `html:root{${L.disp ? `--disp:${L.disp},'Times New Roman',serif;` : ''}${L.mono ? `--mono:${L.mono},ui-monospace,monospace;` : ''}${L.tit ? `--tit:${L.tit},sans-serif;` : ''}${L.cur ? `--cur:${L.cur},serif;` : ''}}
    ${L.txt ? `html{font-family:${L.txt},system-ui,sans-serif}` : ''}${L.css || ''}`;
  document.head.appendChild(st);
  // cuando llega la letra nueva, las versiones vuelven a medir (escuchan resize)
  link.onload = () => document.fonts.load(`${L.peso} 60px ${L.disp || L.tit}`).then(() => { dispatchEvent(new Event('letras')); dispatchEvent(new Event('resize')); }).catch(() => {});
  return L;
}
