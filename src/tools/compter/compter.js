import { paginate, renderPages, rowBox } from '../../shared/sheets.js';
import { usableWidth } from '../../shared/page.js';
import { OBJECTS, OBJECT_BY_ID } from './objects.js';

export const MAX_NUMBER = 20;
const BOX = 18; // case de réponse (mm)
const GAP_X = 8; // espace entre deux exercices d'une même ligne
const ZONE_GAP = 5; // espace entre les objets et la case

/** Générateur pseudo-aléatoire déterministe : une même graine donne la même feuille. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mélange (Fisher-Yates) d'une copie de `list`. */
function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** `count` éléments tirés dans `pool` en les épuisant avant de recommencer, sans répétition immédiate. */
function cycle(pool, count, rand) {
  const out = [];
  let bag = [];
  while (out.length < count) {
    if (!bag.length) {
      bag = shuffle(pool, rand);
      if (pool.length > 1 && bag[bag.length - 1] === out[out.length - 1]) bag.reverse();
    }
    out.push(bag.pop());
  }
  return out;
}

/** Bornes valides : entiers entre 1 et 20, min ≤ max. */
export function clampRange(min, max) {
  const lo = Math.min(MAX_NUMBER, Math.max(1, Math.round(min) || 1));
  const hi = Math.min(MAX_NUMBER, Math.max(lo, Math.round(max) || lo));
  return [lo, hi];
}

/** Liste d'exercices `{ n, obj }` : nombres et objets variés, tirés de la graine. */
export function makeExercises(cfg) {
  const rand = rng(cfg.seed);
  const [lo, hi] = clampRange(cfg.min, cfg.max);
  const numbers = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const ids = cfg.objects.filter((id) => OBJECT_BY_ID[id]);
  const kinds = ids.length ? ids : [OBJECTS[0].id];
  const ns = cycle(numbers, cfg.count, rand);
  const os = cycle(kinds, cfg.count, rand);
  return ns.map((n, i) => ({ n, obj: os[i] }));
}

/** Dimensions communes à tous les exercices : largeur d'une cellule, zone des objets, taille et hauteur de ligne. */
export function geometry(cfg) {
  const W = usableWidth(cfg.page);
  const perRow = cfg.perRow === 1 ? 1 : 2;
  const cw = (W - GAP_X * (perRow - 1)) / perRow;
  const zoneW = cw - BOX - ZONE_GAP;
  const [, hi] = clampRange(cfg.min, cfg.max);
  const aligned = cfg.layout !== 'scatter';
  let size = Math.min(30, Math.max(6, cfg.size));
  let perLine = 5;
  let h;
  if (aligned) {
    perLine = perRow === 1 ? 10 : 5;
    size = Math.min(size, zoneW / perLine / 1.3); // 5 (ou 10) objets par ligne tiennent toujours
    const pitch = size * 1.3;
    h = Math.max(Math.ceil(hi / perLine) * pitch + 6, BOX + 6);
  } else {
    const pitch = size * 1.25;
    h = Math.max(BOX + 6, size * 3, (hi * pitch * pitch * 1.7) / zoneW);
    h = Math.min(h, 70);
  }
  return { W, cw, zoneW, size, perLine, h: Math.ceil(h), perRow, aligned };
}

/** Positions `[x, y, angle]` (mm, centre de l'objet) de `n` objets dans une zone `zoneW` × `h`. */
export function layout(n, g, rand) {
  const pts = [];
  if (g.aligned) {
    const pitch = g.size * 1.3;
    const lines = Math.ceil(n / g.perLine);
    const y0 = (g.h - lines * pitch) / 2 + pitch / 2;
    for (let k = 0; k < n; k++) {
      const row = Math.floor(k / g.perLine);
      pts.push([pitch / 2 + 1 + (k % g.perLine) * pitch, y0 + row * pitch, 0]);
    }
    return pts;
  }
  // éparpillés : tirage sans chevauchement, puis repli sur une grille décalée si la zone est trop pleine
  const min = g.size * 1.15;
  const m = g.size / 2 + 1;
  for (let k = 0; k < n; k++) {
    let placed = null;
    for (let t = 0; t < 400 && !placed; t++) {
      const x = m + rand() * (g.zoneW - 2 * m);
      const y = m + rand() * (g.h - 2 * m);
      if (pts.every(([px, py]) => Math.hypot(px - x, py - y) >= min))
        placed = [x, y, Math.round((rand() - 0.5) * 50)];
    }
    if (!placed) {
      const cols = Math.max(1, Math.floor(g.zoneW / min));
      placed = [m + (k % cols) * min, m + Math.floor(k / cols) * min, 0];
    }
    pts.push(placed);
  }
  return pts;
}

/** L'objet dessiné en (x, y), de côté `size`, avec une rotation `angle` en degrés. */
function item(kind, x, y, size, angle, color) {
  const o = OBJECT_BY_ID[kind];
  const s = size / 24;
  const fill = color ? o.color : '#fff';
  return (
    `<g transform="translate(${(x - size / 2).toFixed(2)} ${(y - size / 2).toFixed(2)}) scale(${s.toFixed(4)}) rotate(${angle} 12 12)" ` +
    `stroke="#24211c" stroke-width="${(0.55 / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${o.draw(fill)}</g>`
  );
}

/** La case de réponse : vide, chiffre en pointillés à repasser, ou chiffre du corrigé. */
function answerBox(n, x, y, mode) {
  let s = `<rect x="${x}" y="${y}" width="${BOX}" height="${BOX}" rx="2" fill="#fff" stroke="#24211c" stroke-width=".5"/>`;
  if (mode === 'dots' || mode === 'solution') {
    const attrs =
      mode === 'dots'
        ? 'fill="none" stroke="#666" stroke-width=".3" stroke-dasharray=".7 1"'
        : 'fill="#c0392b"';
    s += `<text x="${x + BOX / 2}" y="${y + BOX / 2 + 4.1}" text-anchor="middle" font-family="Andika, sans-serif" font-size="12" ${attrs}>${n}</text>`;
  }
  return s;
}

/** Une cellule : objets à gauche, case de réponse à droite, décalée de `ox` dans la ligne. */
export function cellSVG(ex, ox, g, cfg, rand) {
  const pts = layout(ex.n, g, rand);
  const objs = pts.map(([x, y, a]) => item(ex.obj, x, y, g.size, a, cfg.color)).join('');
  return (
    `<g transform="translate(${ox.toFixed(2)} 0)">${objs}` +
    answerBox(ex.n, g.cw - BOX, (g.h - BOX) / 2, cfg.answer) +
    '</g>'
  );
}

/** Lignes `{ h, svg }` : une ou deux cellules par ligne, filet pointillé sous chacune. */
export function buildRows(cfg) {
  const g = geometry(cfg);
  const rand = rng(cfg.seed ^ 0x51ed270b);
  const exs = makeExercises(cfg);
  const rows = [];
  for (let i = 0; i < exs.length; i += g.perRow) {
    let inner = '';
    for (let c = 0; c < g.perRow && exs[i + c]; c++)
      inner += cellSVG(exs[i + c], c * (g.cw + GAP_X), g, cfg, rand);
    inner += `<line x1="0" y1="${g.h - 0.3}" x2="${g.W}" y2="${g.h - 0.3}" stroke="#ccc" stroke-width=".25" stroke-dasharray="1 1.5"/>`;
    rows.push({ h: g.h, svg: rowBox(cfg.page, g.h, inner) });
  }
  return rows;
}

export function buildPages(cfg) {
  return paginate(cfg, buildRows(cfg));
}

export function renderSheets(target, cfg) {
  renderPages(
    target,
    cfg,
    buildPages(cfg).map((rows) => ({ html: rows.join('') })),
  );
}
