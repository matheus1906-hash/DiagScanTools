// Blocos visuais da base técnica, usados na página "Base técnica" e na página de cada marca.
import { esc, icon } from '../core/dom.js';
import { SOURCES, SPN_GROUPS } from '../data/kb.js';
import { brandColor } from '../data/catalog.js';
import { monogram } from './components.js';

/** Links de fonte: abrem no navegador padrão via ponte nativa (domínios conferidos no lado C#). */
export const sources = (keys) =>
  `<div class="srcs">${icon('book')}<span>Fontes:</span>${keys.map((k) => { const [label, url] = SOURCES[k]; return `<button class="src" data-url="${esc(url)}" title="${esc(url)}">${esc(label)}</button>`; }).join('')}</div>`;

export const portalCard = ([brand, tool, what, access, src]) => {
  const c = brandColor(brand.split(' /')[0]);
  return `<article class="card portal" data-c="${c}">
    <div class="tool-h"><div class="mono-badge" data-c="${c}">${esc(monogram(brand))}</div><div><small class="muted">${esc(brand)}</small><h3>${esc(tool)}</h3></div></div>
    <p>${esc(what)}</p>
    <p class="muted small"><b>Acesso:</b> ${esc(access)}</p>
    ${sources(src)}
  </article>`;
};

export const engineTable = (rows) => `<div class="tbl-wrap"><table class="tbl">
  <thead><tr><th>Marca</th><th>Família</th><th>Configuração</th><th>Injeção</th><th>Aplicações</th></tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === 1 ? ' class="strong"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;

export const spnRow = ([n, name, g, tip]) =>
  `<div class="spn" data-c="${groupColor[g]}"><span class="n mono">${n}</span><div><b>${esc(name)}</b><span>${esc(tip)}</span></div><span class="chip tint" data-c="${groupColor[g]}">${esc(SPN_GROUPS[g][0])}</span></div>`;

const groupColor = { motor: '#FFB52E', comb: '#F97316', ar: '#3BA7FF', arref: '#06B6D4', pos: '#34D399', elet: '#A78BFA', veic: '#8794A6' };
