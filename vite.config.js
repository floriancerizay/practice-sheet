import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { TOOLS } from './src/shared/tools.js';
import { THUMBS } from './src/shared/thumbs.js';

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Accueil rendu dans le HTML (cartes + liens de secours du menu) : la page fonctionne sans JavaScript.
const homeMarkup = {
  name: 'home-markup',
  transformIndexHtml: (html) =>
    html
      .replace(
        '<!--tool-cards-->',
        TOOLS.map(
          ({ id, href, title, description }) =>
            `<li><a class="tool-card" href="${href}"><span class="thumb">${THUMBS[id]()}</span>` +
            `<h2>${esc(title)}</h2><p>${esc(description)}</p></a></li>`,
        ).join(''),
      )
      .replace(
        '<!--topbar-links-->',
        [{ href: 'index.html', label: 'Accueil' }, ...TOOLS]
          .map(({ href, label }) => `<a href="${href}">${esc(label)}</a>`)
          .join(''),
      ),
};

// Site multi-pages dans src/ ; GitHub Pages : BASE_PATH=/<dépôt>/
export default defineConfig({
  root: 'src',
  base: process.env.BASE_PATH ?? './',
  publicDir: false,
  plugins: [homeMarkup],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // tout en fichiers (drapeaux, polices) : pas de données en base64 dans les scripts
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'src/index.html'),
        ecriture: resolve(import.meta.dirname, 'src/ecriture.html'),
        formes: resolve(import.meta.dirname, 'src/formes.html'),
        compter: resolve(import.meta.dirname, 'src/compter.html'),
        labyrinthe: resolve(import.meta.dirname, 'src/labyrinthe.html'),
        lecture: resolve(import.meta.dirname, 'src/lecture.html'),
        carte: resolve(import.meta.dirname, 'src/carte.html'),
        licences: resolve(import.meta.dirname, 'src/licences.html'),
      },
    },
  },
  test: {
    root: '.',
    include: ['tests/**/*.test.js'],
  },
});
