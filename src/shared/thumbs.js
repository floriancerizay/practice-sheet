/**
 * Miniatures des feuilles pour la page d'accueil : une page A4 (210 × 297) par outil, dessinée en SVG.
 * Chaînes pures (pas de DOM) : le build les insère dans index.html, la page fonctionne sans JavaScript.
 */
const INK = '#24211c';
const ACCENT = '#2c3a8c';
const GREY = '#cfc7b5';

/** Petit générateur pseudo-aléatoire déterministe (même miniature à chaque build). */
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Page blanche avec la ligne « Prénom » des vraies feuilles. */
const page = (body) =>
  `<svg viewBox="0 0 210 297" aria-hidden="true" focusable="false">` +
  `<rect width="210" height="297" fill="#fff"/>` +
  `<line x1="16" y1="26" x2="86" y2="26" stroke="${INK}" stroke-width=".7" opacity=".55"/>` +
  `<line x1="130" y1="26" x2="194" y2="26" stroke="${INK}" stroke-width=".7" opacity=".55"/>` +
  `${body}</svg>`;

function ecriture() {
  let g = '';
  for (let r = 0; r < 7; r++) {
    const y = 56 + r * 32;
    g += `<line x1="12" y1="${y}" x2="198" y2="${y}" stroke="${ACCENT}" stroke-width=".9" opacity=".6"/>`;
    for (const d of [8, 16, 24]) {
      g += `<line x1="12" y1="${y + d}" x2="198" y2="${y + d}" stroke="${ACCENT}" stroke-width=".35" opacity=".28"/>`;
    }
  }
  for (let x = 12; x <= 198; x += 24) {
    g += `<line x1="${x}" y1="56" x2="${x}" y2="248" stroke="${ACCENT}" stroke-width=".35" opacity=".2"/>`;
  }
  const words = ['a a a a', 'e e e e', 'lune', 'mur'];
  const text = words
    .map(
      (w, i) =>
        `<text x="16" y="${56 + i * 64 + 24}" font-family="'Playwrite FR Trad','Andika',sans-serif" font-size="25" ` +
        `fill="none" stroke="${INK}" stroke-width=".8" stroke-dasharray="1.2 2" letter-spacing="2">${w}</text>`,
    )
    .join('');
  return page(g + text);
}

function formes() {
  const dash = `fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="1 4.5" stroke-linecap="round" stroke-linejoin="round"`;
  const cells = [
    [58, 84, `<circle r="26" ${dash}/>`, [-26, 0]],
    [152, 84, `<path d="M0 -28 L28 22 L-28 22 Z" ${dash}/>`, [0, -28]],
    [58, 160, `<rect x="-26" y="-26" width="52" height="52" ${dash}/>`, [-26, -26]],
    [152, 160, `<path d="M-30 0 C-22 -26 -8 -26 0 0 S22 26 30 0" ${dash}/>`, [-30, 0]],
    [58, 236, `<path d="M-30 12 L-15 -14 L0 12 L15 -14 L30 12" ${dash}/>`, [-30, 12]],
    [
      152,
      236,
      `<path d="M-4 0 a3 3 0 0 1 6 0 a6 6 0 0 1 -12 0 a9 9 0 0 1 18 0 a12 12 0 0 1 -24 0 a15 15 0 0 1 30 0" ${dash}/>`,
      [-4, 0],
    ],
  ];
  return page(
    cells
      .map(
        ([x, y, shape, [sx, sy]]) =>
          `<g transform="translate(${x} ${y})">${shape}<circle cx="${sx}" cy="${sy}" r="3.4" fill="${ACCENT}"/></g>`,
      )
      .join(''),
  );
}

function labyrinthe() {
  const cols = 9;
  const rows = 12;
  const cell = 16;
  const ox = 33;
  const oy = 56;
  const rand = rng(7);
  const seen = new Set(['0,0']);
  const open = new Set(); // passages creusés : "x,y>x,y"
  const stack = [[0, 0]];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const next = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].filter(
      ([nx, ny]) => nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(`${nx},${ny}`),
    );
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [nx, ny] = next[Math.floor(rand() * next.length)];
    seen.add(`${nx},${ny}`);
    open.add(`${x},${y}>${nx},${ny}`).add(`${nx},${ny}>${x},${y}`);
    stack.push([nx, ny]);
  }
  let d = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = ox + x * cell;
      const py = oy + y * cell;
      if (x < cols - 1 && !open.has(`${x},${y}>${x + 1},${y}`)) d += `M${px + cell} ${py}v${cell}`;
      if (y < rows - 1 && !open.has(`${x},${y}>${x},${y + 1}`)) d += `M${px} ${py + cell}h${cell}`;
    }
  }
  // cadre extérieur, ouvert à l'entrée (haut gauche) et à la sortie (bas droite)
  const w = cols * cell;
  const h = rows * cell;
  d += `M${ox + cell} ${oy}h${w - cell}v${h}`; // haut (sauf entrée) puis droite
  d += `M${ox + w - cell} ${oy + h}H${ox}V${oy}`; // bas (sauf sortie) puis gauche
  return page(
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="${ox + cell / 2}" cy="${oy + cell / 2}" r="3.2" fill="${ACCENT}"/>`,
  );
}

function lecture() {
  const rand = rng(21);
  const colors = ['#c0392b', ACCENT, '#2f7d4f'];
  let g = '';
  for (let r = 0; r < 11; r++) {
    const y = 56 + r * 20;
    let x = 18;
    const end = r % 4 === 3 ? 120 : 192;
    while (x < end - 14) {
      const w = Math.min(14 + Math.floor(rand() * 30), end - x);
      const hot = rand() < 0.3;
      g += hot
        ? `<rect x="${x}" y="${y}" width="${w}" height="8" rx="2" fill="${colors[Math.floor(rand() * 3)]}"/>`
        : `<rect x="${x}" y="${y}" width="${w}" height="8" rx="2" fill="${GREY}"/>`;
      x += w + 6;
    }
  }
  return page(g);
}

function carte() {
  const cx = 105;
  const cy = 160;
  const r = 78;
  const blobs = [
    [
      '#e8b04b',
      'M52 118 C70 96 98 100 104 116 C110 134 92 140 96 160 C88 176 70 168 62 150 C50 142 46 128 52 118Z',
    ],
    [
      '#7fb8a4',
      'M112 104 C134 92 160 104 158 128 C170 146 150 170 134 160 C120 170 108 150 116 134 C104 124 104 112 112 104Z',
    ],
    ['#d9826b', 'M80 182 C96 174 114 184 112 204 C108 224 90 232 78 218 C70 204 70 190 80 182Z'],
    [
      '#8fa6d9',
      'M130 180 C146 176 164 188 158 206 C150 216 134 212 128 200 C124 192 124 184 130 180Z',
    ],
  ];
  return page(
    `<defs><clipPath id="thumb-globe"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#cfe0f5"/>` +
      `<g clip-path="url(#thumb-globe)">${blobs
        .map(
          ([c, p]) =>
            `<path d="${p}" fill="${c}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`,
        )
        .join('')}</g>` +
      `<g fill="none" stroke="${INK}" stroke-width=".6" opacity=".35">` +
      `<ellipse cx="${cx}" cy="${cy}" rx="30" ry="${r}"/><ellipse cx="${cx}" cy="${cy}" rx="56" ry="${r}"/>` +
      `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}"/>` +
      `<ellipse cx="${cx}" cy="${cy - 40}" rx="67" ry="9"/><ellipse cx="${cx}" cy="${cy + 40}" rx="67" ry="9"/></g>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
  );
}

function compter() {
  const star = (cx, cy, r) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = (Math.PI * i) / 5 - Math.PI / 2;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return `<path d="M${pts.join(' L')}Z" fill="#fff" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
  };
  const counts = [3, 5, 2, 4, 6, 1];
  const rand = rng(5);
  let g = '';
  counts.forEach((n, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ox = 14 + col * 94;
    const oy = 52 + row * 76;
    for (let k = 0; k < n; k++)
      g += star(ox + 9 + (k % 3) * 17 + rand() * 3, oy + 11 + Math.floor(k / 3) * 19, 7);
    g += `<rect x="${ox + 56}" y="${oy + 6}" width="24" height="24" rx="3" fill="#fff" stroke="${INK}" stroke-width="1"/>`;
    if (i < 2)
      g += `<text x="${ox + 68}" y="${oy + 24}" text-anchor="middle" font-family="Andika,sans-serif" font-size="17" fill="none" stroke="${INK}" stroke-width=".7" stroke-dasharray="1 1.6">${n}</text>`;
    g += `<line x1="${ox - 2}" y1="${oy + 50}" x2="${ox + 84}" y2="${oy + 50}" stroke="${GREY}" stroke-width=".8" stroke-dasharray="2 3"/>`;
  });
  return page(g);
}

export const THUMBS = { ecriture, formes, compter, labyrinthe, lecture, carte };
