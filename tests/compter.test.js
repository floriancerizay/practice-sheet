import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  buildPages,
  clampRange,
  geometry,
  layout,
  makeExercises,
  rng,
} from '../src/tools/compter/compter.js';
import { OBJECTS } from '../src/tools/compter/objects.js';

const page = { w: 210, h: 297, margin: 10 };
const base = {
  page,
  min: 1,
  max: 10,
  count: 12,
  seed: 3,
  perRow: 2,
  layout: 'aligned',
  answer: 'box',
  size: 10,
  color: false,
  objects: OBJECTS.map((o) => o.id),
};

test('bornes : entiers de 1 à 20, min ≤ max', () => {
  assert.deepEqual(clampRange(0, 99), [1, 20]);
  assert.deepEqual(clampRange(8, 3), [8, 8]);
  assert.deepEqual(clampRange('x', 'y'), [1, 1]);
});

test('exercices : nombres dans la plage, variés, déterministes', () => {
  const a = makeExercises({ ...base, min: 3, max: 6, count: 20 });
  assert.equal(a.length, 20);
  assert.ok(a.every((e) => e.n >= 3 && e.n <= 6));
  assert.ok(
    a.every((e, i) => i === 0 || e.n !== a[i - 1].n),
    'pas deux fois de suite le même nombre',
  );
  assert.deepEqual(a, makeExercises({ ...base, min: 3, max: 6, count: 20 }));
  assert.notDeepEqual(a, makeExercises({ ...base, min: 3, max: 6, count: 20, seed: 4 }));
});

test('exercices : un seul objet possible', () => {
  const a = makeExercises({ ...base, objects: ['coeur'] });
  assert.ok(a.every((e) => e.obj === 'coeur'));
});

test('alignés : 5 objets par ligne, dans la zone', () => {
  const g = geometry(base);
  const pts = layout(10, g, rng(1));
  assert.equal(pts.length, 10);
  assert.equal(new Set(pts.map(([, y]) => y)).size, 2);
  assert.ok(pts.every(([x, y]) => x > 0 && x < g.zoneW && y > 0 && y < g.h));
});

test('éparpillés : pas de chevauchement, dans la zone', () => {
  for (const seed of [1, 2, 3]) {
    const cfg = { ...base, layout: 'scatter', max: 20 };
    const g = geometry(cfg);
    const pts = layout(20, g, rng(seed));
    for (let i = 0; i < pts.length; i++) {
      assert.ok(pts[i][0] >= 0 && pts[i][0] <= g.zoneW && pts[i][1] >= 0 && pts[i][1] <= g.h);
      for (let j = i + 1; j < pts.length; j++)
        assert.ok(
          Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) >= g.size,
          `${seed}:${i}-${j}`,
        );
    }
  }
});

test('pages : tout tient, aucune valeur invalide dans le SVG', () => {
  for (const layoutKind of ['aligned', 'scatter'])
    for (const perRow of [1, 2]) {
      const pages = buildPages({
        ...base,
        layout: layoutKind,
        perRow,
        count: 40,
        max: 20,
        showName: true,
      });
      assert.ok(pages.length >= 1);
      assert.ok(!/NaN|undefined/.test(pages.flat().join('')));
    }
});
