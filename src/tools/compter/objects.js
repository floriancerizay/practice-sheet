/** Objets à compter : dessins simples dans une boîte de 24 × 24, au trait noir, remplis de blanc ou de couleur. */

/** Étoile à 5 branches (tracé fermé). */
const star = () => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 4.6 : 10.5;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12.8 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')}Z`;
};

const STAR = star();

/** Chaque objet : `draw(fill)` renvoie le contenu SVG ; `fill` est la couleur de remplissage. */
export const OBJECTS = [
  {
    id: 'pomme',
    label: 'Pommes',
    color: '#e4574a',
    draw: (f) =>
      `<path d="M12 7.5C8 4.5 3 7.5 4 13.5C5 19.5 9 22.5 12 20.5C15 22.5 19 19.5 20 13.5C21 7.5 16 4.5 12 7.5Z" fill="${f}"/>` +
      `<path d="M12 7.5C12 5.5 13 3.5 15 2.5" fill="none"/><path d="M13.2 5C15.2 3 18.5 4 18.5 4C18.5 6.2 15.4 7.4 13.2 5Z" fill="${f === '#fff' ? '#fff' : '#5dac5a'}"/>`,
  },
  {
    id: 'etoile',
    label: 'Étoiles',
    color: '#f2c230',
    draw: (f) => `<path d="${STAR}" fill="${f}"/>`,
  },
  {
    id: 'ballon',
    label: 'Ballons',
    color: '#4a90d9',
    draw: (f) =>
      `<ellipse cx="12" cy="10" rx="7" ry="8.5" fill="${f}"/><path d="M12 18.5L10.4 21H13.6Z" fill="${f}"/>` +
      `<path d="M12 21C10 22 14 23 12 24" fill="none"/>`,
  },
  {
    id: 'fleur',
    label: 'Fleurs',
    color: '#e879a8',
    draw: (f) =>
      [0, 72, 144, 216, 288]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${(12 + 5.2 * Math.sin(r)).toFixed(2)}" cy="${(12 - 5.2 * Math.cos(r)).toFixed(2)}" r="3.6" fill="${f}"/>`;
        })
        .join('') + `<circle cx="12" cy="12" r="2.8" fill="${f === '#fff' ? '#fff' : '#f2c230'}"/>`,
  },
  {
    id: 'coeur',
    label: 'Cœurs',
    color: '#e4574a',
    draw: (f) =>
      `<path d="M12 21.5C4 15 2 11 2 8A5 5 0 0 1 12 6.5A5 5 0 0 1 22 8C22 11 20 15 12 21.5Z" fill="${f}"/>`,
  },
  {
    id: 'poisson',
    label: 'Poissons',
    color: '#f08a3c',
    draw: (f) =>
      `<ellipse cx="10" cy="12" rx="8" ry="5.5" fill="${f}"/><path d="M17 12L23 7.5V16.5Z" fill="${f}"/>` +
      `<circle cx="6" cy="10.8" r="0.9" fill="#24211c" stroke="none"/>`,
  },
  {
    id: 'soleil',
    label: 'Soleils',
    color: '#f2c230',
    draw: (f) =>
      [0, 45, 90, 135, 180, 225, 270, 315]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          const [s, e] = [7.2, 10.8];
          return `<line x1="${(12 + s * Math.sin(r)).toFixed(2)}" y1="${(12 - s * Math.cos(r)).toFixed(2)}" x2="${(12 + e * Math.sin(r)).toFixed(2)}" y2="${(12 - e * Math.cos(r)).toFixed(2)}"/>`;
        })
        .join('') + `<circle cx="12" cy="12" r="5" fill="${f}"/>`,
  },
  {
    id: 'feuille',
    label: 'Feuilles',
    color: '#5dac5a',
    draw: (f) =>
      `<path d="M4 20C4 10 10 4 21 3C20 14 14 20 4 20Z" fill="${f}"/><path d="M4 20L14 10" fill="none"/>`,
  },
];

export const OBJECT_BY_ID = Object.fromEntries(OBJECTS.map((o) => [o.id, o]));
