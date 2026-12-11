import { esc, icon, $ } from '../core/dom.js';
import { store } from '../core/store.js';
import { go } from '../core/nav.js';
import { catalog, SYSTEMS, AREAS } from '../data/catalog.js';
import { SPNS, PORTALS } from '../data/kb.js';
import { docItem, brandCard, stat, secTitle, mi } from '../ui/components.js';

const SUPPLIERS = new Set(['Bosch', 'Delphi', 'Denso', 'ZF', 'Eaton', 'Wabco / Knorr']);
const QUICK = ['esquema elétrico', 'ARLA', 'códigos de falha', 'common rail', 'freio EBS', 'Scania', 'Volvo FH', 'Caterpillar'];
const AREA_LOOK = { maquinas: ['excavator', '#E8A317'], caminhoes: ['truck', '#3BA7FF'] };

const promo = (href, color, ic, title, text, cta) =>
  `<a class="promo" href="${href}" data-c="${color}"><svg class="art i"><use href="#i-${ic}"/></svg><div><h3>${title}</h3><p>${text}</p></div><span class="go">${cta} ${icon('arrow')}</span></a>`;

export function render() {
  const C = catalog(), F = C.facets;
  const recent = store.recent.map((id) => C.byId.get(id)).filter(Boolean).slice(0, 6);
  const sysMax = F.systems[0]?.[1] || 1;
  const esquemas = F.types.find(([t]) => t === 'esquema')?.[1] || 0;
  return `<div class="wrap">
    <section class="bento">
      <div class="hero">
        <span class="eyebrow"><i></i>Diag Scan Tools · v0.4</span>
        <h1>O acervo da oficina, <em>num clique.</em></h1>
        <p>Esquemas elétricos, manuais de serviço, códigos de falha e tabelas de ${F.brands.length} marcas — caminhões, ônibus, máquinas e tratores. Busque por marca, sistema, modelo ou sintoma.</p>
        <form class="hero-search" id="heroSearch" role="search">${icon('search')}<input id="heroQ" placeholder="Ex.: esquema ARLA Scania, código falha Volvo, câmbio ZF…" autocomplete="off" aria-label="Buscar no acervo"><button class="btn pri" type="submit">Buscar</button></form>
        <div class="hero-chips">${QUICK.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      </div>
      <div class="side-cards">
        ${promo('#/esquemas', '#2F7BFF', 'schematic', 'Esquemas elétricos', `${esquemas} diagramas e pinagens + terminais DIN e relé interativo.`, 'Abrir esquemas')}
        ${promo('#/base', '#3BA7FF', 'book', 'Base técnica', `${SPNS.length} SPNs J1939, ${PORTALS.length} portais oficiais, motores, emissões e glossário.`, 'Consultar')}
      </div>
      <div class="stats">
        ${stat('library', '#2F7BFF', C.docs.length, 'documentos únicos')}
        ${stat('tag', '#3BA7FF', F.brands.length, 'marcas')}
        ${stat('alert', '#FF6B6B', SPNS.length, 'SPNs explicados')}
        ${stat('offline', '#A78BFA', store.cached.size, 'salvos no computador')}
      </div>
    </section>
    ${recent.length ? `<section>${secTitle('Continuar', 'Abertos recentemente', `<a class="btn ghost sm" href="#/salvos">Ver salvos ${icon('chev')}</a>`)}<div class="list mt">${recent.map((d) => docItem(d)).join('')}</div></section>` : ''}
    <section>${secTitle('Por sistema', 'Onde está o defeito?', `<a class="btn ghost sm" href="#/acervo">Todo o acervo ${icon('chev')}</a>`)}
      <div class="grid mt">${F.systems.map(([s, n]) => {
        const S = SYSTEMS[s];
        return `<a class="tile" href="#/acervo?sys=${s}" data-c="${S.color}"><div class="row">${mi(S.icon, S.color)}<span class="spacer"></span><span class="count">${n}</span></div><h3>${esc(S.name)}</h3><div class="bar"><i data-w="${Math.round((n / sysMax) * 100)}%"></i></div></a>`;
      }).join('')}</div></section>
    <section>${secTitle('Montadoras', 'Marcas no acervo', `<a class="btn ghost sm" href="#/marcas">Todas as marcas ${icon('chev')}</a>`)}
      <div class="brand-strip mt">${F.brands.filter(([b]) => !SUPPLIERS.has(b)).slice(0, 14).map(([b, n]) => brandCard(b, n)).join('')}</div></section>
    <section>${secTitle('Área', 'Escolha o tipo de equipamento')}
      <div class="grid mt">
        ${F.areas.map(([a, n]) => { const [ic, c] = AREA_LOOK[a]; return `<a class="tile" href="#/acervo?area=${a}" data-c="${c}">${mi(ic, c)}<h3>${esc(AREAS[a])}</h3><p>${n} documentos</p></a>`; }).join('')}
        <a class="tile" href="#/ferramentas" data-c="#34D399">${mi('calc', '#34D399')}<h3>Calculadoras da oficina</h3><p>Ohm, queda de tensão, torque, pressão, bateria.</p></a>
      </div></section>
  </div>`;
}

export function wire(root) {
  const q = $('#heroQ', root);
  $('#heroSearch', root).addEventListener('submit', (e) => { e.preventDefault(); go('acervo', { q: q.value.trim() }); });
  $('.hero-chips', root).addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) go('acervo', { q: b.dataset.q }); });
  q.focus({ preventScroll: true });
}
