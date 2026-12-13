// Paleta de comandos (Ctrl K): documentos, marcas, tópicos da base técnica, ferramentas e páginas.
import { esc, icon, $, frag, perFrame } from '../core/dom.js';
import { store } from '../core/store.js';
import { NAV, go } from '../core/nav.js';
import { catalog, norm, TYPES, SYSTEMS, slug } from '../data/catalog.js';
import { search, understand, highlightTerms } from '../data/query.js';
import { searchKb } from '../data/kb.js';
import { schematicsFor } from '../data/schematics.js';
import { highlight, brandBadge, mi } from './components.js';
import { openDoc } from './viewer.js';
import { leave } from './feedback.js';
import { toggleTheme } from './theme.js';
import { FICHAS } from '../data/fichas.js';

const TOOLS = [
  ['Terminais DIN 72552', 'plug', () => go('guias', { tab: 'din' })],
  ['Relé 5 pinos interativo', 'relay', () => go('guias', { tab: 'rele' })],
  ['Decodificar SPN / FMI (J1939)', 'alert', () => go('guias', { tab: 'fmi' })],
  ['Teste de rede CAN', 'network', () => go('guias', { tab: 'can' })],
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
    const Q = understand(q), hl = nq ? highlightTerms(Q) : [];
    const docs = nq ? search(q).slice(0, 7) : store.recent.map((id) => C.byId.get(id)).filter(Boolean).slice(0, 5);
    group(nq ? 'Documentos originais' : 'Recentes (documentos originais)', docs.map((d) => ({
      ic: mi(TYPES[d.type].icon, TYPES[d.type].color), h: highlight(d.title, hl),
      sub: [d.brand, TYPES[d.type].name, d.folder].filter(Boolean).join(' · '), run: () => openDoc(d),
    })));
    if (nq) {
      group('Modelos', Q.models.slice(0, 2).map((m) => ({ ic: brandBadge(m.brand), h: esc(m.line), sub: `${m.brand} · ${m.engines}`, run: () => go('marca/' + slug(m.brand)) })));
      group('Esquemas do app (Diag Scan Tools)', schematicsFor(terms, Q.sys).slice(0, 3).map((s) => ({ ic: mi(s.icon, SYSTEMS[s.sys].color), h: esc(s.title), sub: 'Esquema desenhado no app', run: () => go('esquema/' + s.id) })));
      group('Marcas', C.brands.filter((b) => norm(b).includes(nq) || Q.brands.includes(b)).slice(0, 4).map((b) => ({
        ic: brandBadge(b), h: esc(b), sub: 'Marca', run: () => go('marca/' + slug(b)),
      })));
      const fw = nq.split(' ').filter(Boolean);
      group('Fichas técnicas (Diag Scan Tools)', FICHAS.filter((f) => { const h = norm(f.titulo + ' ' + f.sub + ' ' + f.tags); return fw.every((w) => h.includes(w)); }).slice(0, 3).map((f) => ({ ic: mi(f.icon, f.cor), h: esc(f.titulo), sub: `${f.cod} · Ficha técnica`, run: () => go('ficha/' + f.id) })));
      group('Base técnica (Diag Scan Tools)', searchKb(q).slice(0, 5).map((k) => ({ ic: mi(k.icon, '#3BA7FF'), h: esc(k.title), sub: k.sub, run: () => go('base', { tab: k.tab, q: k.q }) })));
      group('Ferramentas', TOOLS.filter(([l]) => norm(l).includes(nq)).map(([l, ic, fn]) => ({ ic: mi(ic, '#34D399'), h: esc(l), run: fn })));
    }
    group('Ir para', NAV.filter(([, l]) => !nq || norm(l).includes(nq)).map(([p, l, ic]) => ({ ic: mi(ic, '#8794A6'), h: esc(l), run: () => go(p) })));
    if (nq) group('Acervo', [{ ic: mi('search', '#4DA3FF'), h: `Ver todos os resultados para “${esc(q)}”`, run: () => go('acervo', { q }) }]);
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
