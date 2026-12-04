import { $, createTool, num } from '../../shared/tool.js';
import { OBJECTS } from './objects.js';
import { renderSheets } from './compter.js';

let selected = new Set(['pomme', 'etoile', 'ballon', 'fleur']);

const box = $('objets');
for (const o of OBJECTS) {
  const l = document.createElement('label');
  l.className = 'check';
  l.innerHTML = `<input type="checkbox" data-obj="${o.id}"> ${o.label}`;
  box.append(l);
}
const syncBoxes = () =>
  document.querySelectorAll('[data-obj]').forEach((b) => (b.checked = selected.has(b.dataset.obj)));

const tool = createTool({
  id: 'compter',
  fields: ['min', 'max', 'count', 'seed', 'perRow', 'layout', 'answer', 'size'],
  checks: ['color'],
  state: {
    save: () => ({ objects: [...selected] }),
    share: () => ({ objects: [...selected].join(',') }),
    restore: (o, q) => q.has('objects') && (o.objects = q.get('objects').split(',')),
    apply: (o) => {
      if (Array.isArray(o.objects)) selected = new Set(o.objects);
      syncBoxes();
    },
  },
  render({ page, title, showName }) {
    renderSheets($('sheets'), {
      page,
      title,
      showName,
      min: num('min', 1),
      max: num('max', 10),
      count: Math.min(60, Math.max(1, Math.round(num('count', 12)))),
      seed: Math.round(num('seed', 1)),
      perRow: Number($('perRow').value) === 1 ? 1 : 2,
      layout: $('layout').value,
      answer: $('answer').value,
      size: num('size', 10),
      color: $('color').checked,
      objects: OBJECTS.map((o) => o.id).filter((id) => selected.has(id)),
    });
  },
});

document.addEventListener('change', (e) => {
  const b = e.target.closest('[data-obj]');
  if (!b) return;
  if (b.checked) selected.add(b.dataset.obj);
  else if (selected.size > 1) selected.delete(b.dataset.obj);
  else b.checked = true; // au moins un objet
  tool.draw();
});
document.querySelectorAll('[data-pick]').forEach((b) =>
  b.addEventListener('click', () => {
    selected = new Set(b.dataset.pick === 'all' ? OBJECTS.map((o) => o.id) : [OBJECTS[0].id]);
    syncBoxes();
    tool.draw();
  }),
);
$('renew').addEventListener('click', () => {
  $('seed').value = String(1 + Math.floor(Math.random() * 99999));
  tool.draw();
});
await tool.start();
