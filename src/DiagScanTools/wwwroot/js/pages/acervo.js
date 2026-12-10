import { esc, icon, $, perFrame, press, plural } from '../core/dom.js';
import { replace } from '../core/nav.js';
import { catalog, search, facets, norm, SYSTEMS, TYPES } from '../data/catalog.js';
import { pageHead, mountList } from '../ui/components.js';
import { openDoc } from '../ui/viewer.js';

const KEYS = ['area', 'brand', 'sys', 'type'];
const AREA_BTNS = [['', '', 'Tudo'], ['caminhoes', 'truck', 'Caminhões'], ['maquinas', 'excavator', 'Máquinas']];

export function render(params) {
  const q = params.get('q') || '', area = params.get('area') || '';
  return `<div class="wrap">
    ${pageHead('library', '#FFB52E', 'Acervo técnico', 'Todo o conteúdo do seu Drive, organizado automaticamente por marca, sistema e tipo de documento. Clique para abrir; os arquivos abertos ficam salvos para uso offline.')}
    <div class="toolbar">
      <div class="searchbox">${icon('search')}<input class="in" id="q" placeholder="Buscar por nome, marca, modelo, sistema… (Ex.: 'arla scania esquema')" autocomplete="off" value="${esc(q)}" aria-label="Buscar"><button class="btn ghost sm icon clear" id="qClear" aria-label="Limpar busca"${q ? '' : ' hidden'}>${icon('x')}</button></div>
      <div class="filters">
        <div class="seg" id="fArea" role="group" aria-label="Área">${AREA_BTNS.map(([v, ic, l]) => `<button data-v="${v}" aria-pressed="${area === v}">${ic ? icon(ic) + ' ' : ''}${l}</button>`).join('')}</div>
        <select class="in" id="fBrand" aria-label="Marca"></select>
        <select class="in" id="fSys" aria-label="Sistema"></select>
        <select class="in" id="fType" aria-label="Tipo de documento"></select>
        <button class="btn ghost sm" id="fReset">${icon('refresh')} Limpar filtros</button>
      </div>
      <div class="resinfo" id="resinfo" aria-live="polite"></div>
    </div>
    <div id="results"></div>
  </div>`;
}

const options = (all, entries, sel, label) =>
  `<option value="">${all}</option>` + entries.map(([k, n]) => `<option value="${esc(k)}"${k === sel ? ' selected' : ''}>${esc(label(k))} (${n})</option>`).join('');

export function wire(root, params) {
  const f = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']));
  const q = $('#q', root), area = $('#fArea', root), results = $('#results', root);
  const sel = { brand: $('#fBrand', root), sys: $('#fSys', root), type: $('#fType', root) };

  const fillSelects = () => {
    const F = facets(search('', { area: f.area }));
    sel.brand.innerHTML = options('Todas as marcas', F.brands, f.brand, (b) => b);
    sel.sys.innerHTML = options('Todos os sistemas', F.systems, f.sys, (s) => SYSTEMS[s].name);
    sel.type.innerHTML = options('Todos os tipos', F.types, f.type, (t) => TYPES[t].name);
  };

  const run = () => {
    const t0 = performance.now();
    const res = search(q.value, f);
    const ms = performance.now() - t0;
    $('#resinfo', root).innerHTML = `<b>${plural(res.length, 'documento')}</b> <span>· ${ms < 1 ? '<1' : ms.toFixed(0)} ms</span>`;
    mountList(results, res, { terms: norm(q.value).split(' ').filter(Boolean) });
    $('#qClear', root).hidden = !q.value;
    replace('acervo', { q: q.value, ...f });
  };

  fillSelects();
  run();
  q.addEventListener('input', perFrame(run));
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const first = $('.item', results);
    if (first) openDoc(catalog().byId.get(first.dataset.doc));
  });
  $('#qClear', root).addEventListener('click', () => { q.value = ''; run(); q.focus(); });
  area.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    press(area, b);
    f.area = b.dataset.v;
    fillSelects();
    run();
  });
  for (const [k, el] of Object.entries(sel)) el.addEventListener('change', () => { f[k] = el.value; run(); });
  $('#fReset', root).addEventListener('click', () => {
    KEYS.forEach((k) => (f[k] = ''));
    q.value = '';
    press(area, area.firstElementChild);
    fillSelects();
    run();
  });
  q.focus({ preventScroll: true });
}
