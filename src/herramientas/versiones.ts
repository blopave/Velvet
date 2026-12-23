// Versiones del home de Velvet, en src/versiones/<slug>.astro. Se sirven en /v/<slug> SÓLO en dev
// (integración en astro.config.mjs) para compararlas en /ver. Desde el 22 dic 2026 Pablo sacó la Original del comparador (el sitio publicado sigue intacto).
export interface Version { href: string; label: string; desc: string }

export const versiones: Version[] = [
  // 22 dic 2026 (noche): queda sólo Tacto; Función guardada en .versiones-guardadas/
  // 22 dic 2026: Pablo borró las primeras Tacto y Función; quedan sus segundas versiones, renumeradas
  { href: '/v/tacto', label: 'Tacto', desc: 'Tipografía Instrument Serif. VELVET grabado en terciopelo que se peina con el puntero; al bajar, la tela sube con el borde curvo; las piezas pasan con un pliegue de tela; los títulos van en contorno y el activo se llena con la película. Marcas con logos.' },
];
