// Versiones del sitio para comparar en /ver (sólo dev). Cada una en src/versiones/<slug>.astro → /v/<slug>.
// Desde el 23 dic 2026 el sitio oficial es el ex "Tacto" (src/pages): la 1 es siempre la Original = el sitio actual.
// Las versiones nuevas importan lo común de src/lib (tacto.ts, proyector.ts) y src/components (Marcas, Cabeza).
export interface Version { href: string; label: string; desc: string }

export const versiones: Version[] = [
  { href: '/', label: 'Original', desc: 'El sitio actual: VELVET grabado en terciopelo, índice de trabajos con la película en las letras, vuelta al rojo con marcas, lo que hacemos y el cierre.' },
];
