import { esc, icon, $ } from '../core/dom.js';
import { store } from '../core/store.js';
import { go } from '../core/nav.js';
import { catalog, SYSTEMS, AREAS } from '../data/catalog.js';
import { SPNS, PORTALS } from '../data/kb.js';
import { docItem, secTitle, mi, brandBadge } from '../ui/components.js';
import { brandColor, slug } from '../data/catalog.js';

const QUICK = ['esquema elétrico', 'ARLA', 'códigos de falha', 'common rail', 'freio EBS', 'Scania', 'Volvo FH', 'Caterpillar'];

// Marcas em destaque na tela inicial, na ordem em que o mecânico procura.
const TRUCKS = ['Scania', 'Volvo', 'Mercedes-Benz', 'VW / MAN', 'Iveco', 'Ford', 'DAF', 'Sinotruk'];
const MACHINES = ['Caterpillar', 'John Deere', 'Case', 'Massey Ferguson', 'New Holland', 'Valtra', 'JCB', 'Komatsu'];

const bigBrand = (b, n) =>
  `<a class="brand-big" href="#/marca/${slug(b)}" data-c="${brandColor(b)}">${brandBadge(b, 'big')}<b>${esc(b)}</b><span>${n} documento${n === 1 ? '' : 's'}</span></a>`;

export function render() {
  const C = catalog(), F = C.facets;
  const count = new Map(F.brands);
  const pick = (arr) => arr.filter((b) => count.has(b)).map((b) => bigBrand(b, count.get(b))).join('');
  const recent = store.recent.map((id) => C.byId.get(id)).filter(Boolean).slice(0, 6);
  const sysMax = F.systems[0]?.[1] || 1;
  return `<div class="wrap">
    <section class="hero hero-lite">
      <h1>O que você precisa <em>hoje?</em></h1>
      <form class="hero-search" id="heroSearch" role="search">${icon('search')}<input id="heroQ" placeholder="Ex.: esquema ARLA Scania, código falha Volvo, câmbio ZF…" autocomplete="off" aria-label="Buscar no acervo"><button class="btn pri" type="submit">${icon('search')} Buscar</button></form>
      <div class="hero-chips">${QUICK.map((q) => `<button type="button" data-q="${esc(q)}">${icon('search')}${esc(q)}</button>`).join('')}</div>
    </section>
    <section>${secTitle('Escolha a marca', `${icon('truck')} Caminhões e ônibus`, `<a class="btn sm" href="#/marcas">${icon('tag')} Todas as ${F.brands.length} marcas ${icon('chev')}</a>`)}
      <div class="brand-pick mt">${pick(TRUCKS)}</div></section>
    <section>${secTitle('Escolha a marca', `${icon('excavator')} Máquinas e tratores`)}
      <div class="brand-pick mt">${pick(MACHINES)}</div></section>
    ${recent.length ? `<section>${secTitle('Continuar', 'Abertos recentemente', `<a class="btn ghost sm" href="#/salvos">${icon('star')} Ver salvos ${icon('chev')}</a>`)}<div class="list mt">${recent.map((d) => docItem(d)).join('')}</div></section>` : ''}
    <section>${secTitle('Por sistema', 'Onde está o defeito?', `<a class="btn ghost sm" href="#/acervo">${icon('library')} Todo o acervo ${icon('chev')}</a>`)}
      <div class="grid mt">${F.systems.map(([s, n]) => {
        const S = SYSTEMS[s];
        return `<a class="tile" href="#/acervo?sys=${s}" data-c="${S.color}"><div class="row">${mi(S.icon, S.color)}<span class="spacer"></span><span class="count">${n}</span></div><h3>${esc(S.name)}</h3><div class="bar"><i data-w="${Math.round((n / sysMax) * 100)}%"></i></div></a>`;
      }).join('')}</div></section>
    <section>${secTitle('Atalhos', 'Mais usados')}
      <div class="grid mt">
        <a class="tile" href="#/esquemas" data-c="#4DA3FF">${mi('schematic', '#4DA3FF')}<h3>Esquemas elétricos</h3><p>Diagramas, pinagens, terminais DIN e relé.</p></a>
        <a class="tile" href="#/codigos" data-c="#FF6B6B">${mi('alert', '#FF6B6B')}<h3>Códigos de falha</h3><p>${SPNS.length} SPNs J1939 explicados.</p></a>
        <a class="tile" href="#/ferramentas" data-c="#34D399">${mi('calc', '#34D399')}<h3>Calculadoras</h3><p>Ohm, queda de tensão, torque, pressão, bateria.</p></a>
        <a class="tile" href="#/base" data-c="#3BA7FF">${mi('book', '#3BA7FF')}<h3>Base técnica</h3><p>${PORTALS.length} portais oficiais, motores e glossário.</p></a>
      </div></section>
  </div>`;
}

export function wire(root) {
  const q = $('#heroQ', root);
  $('#heroSearch', root).addEventListener('submit', (e) => { e.preventDefault(); go('acervo', { q: q.value.trim() }); });
  $('.hero-chips', root).addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) go('acervo', { q: b.dataset.q }); });
  q.focus({ preventScroll: true });
}
