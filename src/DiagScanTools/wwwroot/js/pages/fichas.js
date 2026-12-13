// Fichas técnicas do Diag Scan Tools: lista com busca.
import { esc, icon, $, $$ } from '../core/dom.js';
import { norm } from '../data/catalog.js';
import { FICHAS } from '../data/fichas.js';
import { pageHead, mi } from '../ui/components.js';

export const fichaCard = (f) => `<a class="ficha-card" href="#/ficha/${f.id}" data-c="${f.cor}" data-hay="${esc(norm(f.titulo + ' ' + f.sub + ' ' + f.tags))}">
  <div class="row">${mi(f.icon, f.cor)}<span class="spacer"></span><span class="ficha-cod">${esc(f.cod)}</span></div>
  <h3>${esc(f.titulo)}</h3><p>${esc(f.resumo)}</p>
  <span class="go">${icon('doc')} Abrir ficha ${icon('arrow')}</span></a>`;

export function render() {
  return `<div class="wrap">
    ${pageHead('doc', '#4DA3FF', 'Fichas técnicas', 'Fichas próprias do Diag Scan Tools, escritas só com dados de fontes oficiais (resoluções, normas, cartilhas e manuais públicos dos fabricantes). Cada ficha traz as fontes e pode ser salva em PDF.', '', 'dst')}
    <div class="searchbox">${icon('search')}<input class="in" id="fq" placeholder="Filtrar fichas: ARLA, P8, diesel, NOx…" autocomplete="off" aria-label="Filtrar fichas"></div>
    <div class="ficha-grid" id="fichaGrid">${FICHAS.map(fichaCard).join('')}</div>
    <div class="note">${icon('info')}<span>Novas fichas entram pelas atualizações do app. Valores de torque, pressão e regulagem de cada motor continuam valendo pelo manual do fabricante do número de chassi/motor.</span></div>
  </div>`;
}

export function wire(root) {
  const q = $('#fq', root);
  q.addEventListener('input', () => {
    const t = norm(q.value).split(' ').filter(Boolean);
    for (const el of $$('[data-hay]', root)) el.hidden = !t.every((w) => el.dataset.hay.includes(w));
  });
}
