// Paleta de comandos (Ctrl K): documentos, marcas, tópicos da base técnica, ferramentas e páginas.
import { esc, icon, $, frag, perFrame } from '../core/dom.js';
import { store } from '../core/store.js';
import { NAV, go } from '../core/nav.js';
import { catalog, search, norm, brandColor, TYPES, slug } from '../data/catalog.js';
import { searchKb } from '../data/kb.js';
import { highlight, monogram, mi } from './components.js';
import { openDoc } from './viewer.js';
import { leave } from './feedback.js';
import { toggleTheme } from './theme.js';

const TOOLS = [
  ['Terminais DIN 72552', 'plug', () => go('esquemas', { tab: 'din' })],
  ['Relé 5 pinos interativo', 'relay', () => go('esquemas', { tab: 'rele' })],
  ['Decodificar SPN / FMI (J1939)', 'alert', () => go('codigos', { tab: 'fmi' })],
  ['Teste de rede CAN', 'network', () => go('codigos', { tab: 'can' })],
  ['Calculadoras da oficina', 'calc', () => go('ferramentas')],
  ['Alternar tema claro/escuro', 'sun', toggleTheme],
];

let open = false;

export function openPalette() {
  if (open) return;
  open = true;
  const C = catalog();
  const ovl = document.createElement('div');
  ovl.className = 'ovl';
  ovl.innerHTML = `<div class="dlg cmd" role="dialog" aria-modal="true" aria-label="Buscar">
    <div class="cmd-in">${icon('search')}<input placeholder="Buscar documentos, marcas, SPN, páginas…" autocomplete="off" aria-label="Buscar"><kbd>Esc</kbd></div>
    <div class="cmd-list" role="listbox"></div>
    <div class="cmd-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> fechar</span></div></div>`;
  const input = $('input', ovl), list = $('.cmd-list', ovl);
  let items = [], sel = 0;

  const close = () => {
    if (!open) return;
    open = false;
    document.removeEventListener('keydown', onKey, true);
    removeEventListener('hashchange', close);
    leave(ovl, 200);
  };
  const run = (i) => { const it = items[i]; if (it) { close(); it.run(); } };

  const mark = () => {
    for (const b of list.querySelectorAll('[data-k]')) b.setAttribute('aria-selected', +b.dataset.k === sel);
    list.querySelector(`[data-k="${sel}"]`)?.scrollIntoView({ block: 'nearest' });
  };

  const draw = () => {
    const q = input.value.trim(), nq = norm(q), terms = nq.split(' ').filter(Boolean);
    items = [];
    let html = '';
    const group = (title, arr) => {
      if (!arr.length) return;
      html += `<div class="grp">${esc(title)}</div>`;
      for (const it of arr) {
        html += `<button role="option" data-k="${items.length}">${it.ic}<span><b>${it.h}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${icon('arrow', 'i go')}</button>`;
        items.push(it);
      }
    };
    const docs = nq ? search(q).slice(0, 7) : store.recent.map((id) => C.byId.get(id)).filter(Boolean).slice(0, 5);
    group(nq ? 'Documentos' : 'Recentes', docs.map((d) => ({
      ic: mi(TYPES[d.type].icon, TYPES[d.type].color), h: highlight(d.title, terms),
      sub: [d.brand, TYPES[d.type].name, d.folder].filter(Boolean).join(' · '), run: () => openDoc(d),
    })));
    if (nq) {
      group('Marcas', C.brands.filter((b) => norm(b).includes(nq)).slice(0, 4).map((b) => ({
        ic: `<div class="mono-badge" data-c="${brandColor(b)}">${esc(monogram(b))}</div>`, h: esc(b), sub: 'Marca', run: () => go('marca/' + slug(b)),
      })));
      group('Base técnica', searchKb(q).slice(0, 5).map((k) => ({ ic: mi(k.icon, '#3BA7FF'), h: esc(k.title), sub: k.sub, run: () => go('base', { tab: k.tab, q: k.q }) })));
      group('Ferramentas', TOOLS.filter(([l]) => norm(l).includes(nq)).map(([l, ic, fn]) => ({ ic: mi(ic, '#34D399'), h: esc(l), run: fn })));
    }
    group('Ir para', NAV.filter(([, l]) => !nq || norm(l).includes(nq)).map(([p, l, ic]) => ({ ic: mi(ic, '#8794A6'), h: esc(l), run: () => go(p) })));
    if (nq) group('Acervo', [{ ic: mi('search', '#FFB52E'), h: `Ver todos os resultados para “${esc(q)}”`, run: () => go('acervo', { q }) }]);
    list.replaceChildren(frag(html || '<div class="empty">Nada encontrado</div>'));
    sel = 0;
    mark();
  };

  const onKey = (e) => {
    const k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(items.length - 1, sel + (k === 'ArrowDown' ? 1 : -1))); mark(); }
    else if (k === 'Enter') { e.preventDefault(); run(sel); }
  };

  input.addEventListener('input', perFrame(draw));
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) run(+b.dataset.k); });
  list.addEventListener('pointermove', (e) => { const b = e.target.closest('[data-k]'); if (b && +b.dataset.k !== sel) { sel = +b.dataset.k; mark(); } });
  ovl.addEventListener('pointerdown', (e) => e.target === ovl && close());
  document.addEventListener('keydown', onKey, true);
  addEventListener('hashchange', close);
  document.body.append(ovl);
  draw();
  input.focus();
}
