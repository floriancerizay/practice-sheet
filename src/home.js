import './styles/fonts.css';
import './styles/pico.css';
import './styles/panel.css';
import './styles/base.css';
import { initNav } from './shared/nav.js';
import { TOOLS } from './shared/tools.js';

// les cartes sont rendues dans le HTML au build (vite.config.js) ; ici seulement le menu
initNav('accueil');

// « Reprendre » : propose le dernier outil utilisé sur cet appareil
try {
  const last = TOOLS.find((t) => t.id === localStorage.getItem('practice-sheet:last'));
  const slot = document.getElementById('resume');
  if (last && slot) {
    const a = document.createElement('a');
    a.href = last.href;
    a.textContent = `Reprendre : ${last.title} →`;
    slot.replaceChildren(a);
  }
} catch {
  /* stockage indisponible */
}
