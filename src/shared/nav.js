import { TOOLS } from './tools.js';
import logo from '../assets/logo.svg?url';

/**
 * Remplit la barre de navigation `<nav id="topbar">` ; `current` est l'id de l'outil ouvert (ou 'accueil').
 * En mode mobile (CSS), les liens sont repliés derrière un bouton burger.
 */
export function initNav(current) {
  // dernier outil ouvert, gardé dans ce navigateur seulement (rien n'est envoyé) : l'accueil propose de reprendre
  if (TOOLS.some((t) => t.id === current)) {
    try {
      localStorage.setItem('practice-sheet:last', current);
    } catch {
      /* stockage indisponible : sans importance */
    }
  }
  const nav = document.getElementById('topbar');
  // lien d'évitement + titre de page (les outils n'en ont pas) pour clavier et lecteurs d'écran
  const target = document.querySelector('main') ?? document.querySelector('.app');
  if (target) {
    target.id ||= 'contenu';
    target.tabIndex = -1;
    const skip = document.createElement('a');
    skip.className = 'skip noprint';
    skip.href = `#${target.id}`;
    skip.textContent = 'Aller au contenu';
    nav.before(skip);
  }
  const tool = TOOLS.find((t) => t.id === current);
  if (tool && !document.querySelector('h1')) {
    const h1 = document.createElement('h1');
    h1.className = 'sr-only';
    h1.textContent = tool.title;
    nav.after(h1);
  }
  const links = [{ id: 'accueil', href: 'index.html', label: 'Accueil' }, ...TOOLS];
  nav.replaceChildren();
  nav.setAttribute('aria-label', 'Navigation principale');
  const brand = document.createElement('strong');
  const home = document.createElement('a');
  home.href = 'index.html';
  const mark = document.createElement('img');
  mark.src = logo;
  mark.alt = '';
  home.append(mark, 'Practice sheet');
  brand.append(home);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'burger';
  toggle.id = 'topbar-toggle';
  toggle.setAttribute('aria-label', 'Menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'topbar-links');
  toggle.innerHTML = '<span></span><span></span><span></span>';

  const list = document.createElement('div');
  list.className = 'topbar-links';
  list.id = 'topbar-links';
  for (const { id, href, label } of links) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (id === current) a.setAttribute('aria-current', 'page');
    list.append(a);
  }
  nav.append(brand, toggle, list);

  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}
