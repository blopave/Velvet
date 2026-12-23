// @ts-check
import { defineConfig } from 'astro/config';

import { existsSync, readdirSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// versiones en exploración (src/versiones/<slug>.astro): se sirven en /v/<slug> SÓLO en `astro dev`,
// junto con el comparador /ver (mobile + desktop lado a lado). El build de producción no incluye nada de esto.
const versionesDev = {
  name: 'versiones-dev',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command !== 'dev') return;
      injectRoute({ pattern: '/ver', entrypoint: './src/herramientas/ver.astro' });
      if (!existsSync('./src/versiones')) return;
      // la página de cada proyecto con el estilo de Tacto: /v/tacto/<slug>
      if (existsSync('./src/versiones/_proyecto/[slug].astro')) injectRoute({ pattern: '/v/tacto/[slug]', entrypoint: './src/versiones/_proyecto/[slug].astro' });
      for (const f of readdirSync('./src/versiones')) {
        if (!f.endsWith('.astro') || f.startsWith('_')) continue;
        injectRoute({ pattern: '/v/' + f.replace(/\.astro$/, ''), entrypoint: './src/versiones/' + f });
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://velvetcc.com',
  integrations: [versionesDev, sitemap({ filter: (p) => !p.includes('/v/') && !p.endsWith('/ver/') })],
  vite: {
    plugins: [tailwindcss()]
  }
});