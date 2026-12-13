// Blocos de "resposta" da busca: o que a busca entendeu, fichas de modelo e esquemas de referência do app.
import { esc, icon } from '../core/dom.js';
import { href } from '../core/nav.js';
import { SYSTEMS, TYPES, slug } from '../data/catalog.js';
import { schematicsFor, WIRE_LEGEND } from '../data/schematics.js';
import { brandBadge, mi, originTag } from './components.js';

/** Faixa "Entendi: Scania · ARLA 32 / SCR · Esquema elétrico · modelo R 540". */
export function understoodBar(Q) {
  const chips = [
    ...Q.brands.map((b) => `<a class="chip tint" href="#/marca/${slug(b)}">${icon('tag')} ${esc(b)}</a>`),
    ...Q.models.slice(0, 2).map((m) => `<span class="chip">${icon('truck')} ${esc(m.line)}</span>`),
    Q.sys ? `<span class="chip tint" data-c="${SYSTEMS[Q.sys].color}">${icon(SYSTEMS[Q.sys].icon)} ${esc(SYSTEMS[Q.sys].name)}</span>` : '',
    Q.type ? `<span class="chip">${icon(TYPES[Q.type].icon)} ${esc(TYPES[Q.type].name)}</span>` : '',
  ].filter(Boolean);
  const fix = Q.corrected.map(([a, b]) => `<span class="muted small">“${esc(a)}” → <b>${esc(b)}</b></span>`).join(' ');
  if (!chips.length && !fix) return '';
  return `<div class="understood">${icon('search')}<span class="muted small">Entendi:</span>${chips.join('')}${fix}</div>`;
}

export const modelCard = (m) => `<article class="card model">
  <div class="tool-h">${brandBadge(m.brand)}<div><small class="muted">${esc(m.brand)} · ${esc(m.seg)}</small><h3>${esc(m.line)}</h3></div></div>
  <dl class="facts">
    <dt>${icon('engine')} Motores</dt><dd>${esc(m.engines)}</dd>
    <dt>${icon('fuel')} Injeção</dt><dd>${esc(m.injection)}</dd>
    <dt>${icon('network')} Eletrônica e diagnóstico</dt><dd>${esc(m.electronics)}</dd>
    <dt>${icon('drop')} Pós-tratamento / notas</dt><dd>${esc(m.notes)}</dd>
  </dl>
  <a class="btn ghost sm" href="#/marca/${slug(m.brand)}">${icon('arrow')} Tudo de ${esc(m.brand)}</a>
</article>`;

export const schematicCard = (s) => `<a class="card sch-card" href="#/esquema/${s.id}" data-c="${SYSTEMS[s.sys].color}">
  ${mi(s.icon, SYSTEMS[s.sys].color)}<div><small class="muted">Esquema de referência · ${esc(SYSTEMS[s.sys].name)}</small><h3>${esc(s.title)}</h3><p class="muted small">${esc(s.summary)}</p></div>${icon('chev')}</a>`;

/** Bloco exibido acima dos documentos no acervo: o que foi entendido + atalhos compactos (ficha do modelo recolhida). */
export function answerBlock(Q) {
  const sch = schematicsFor(Q.terms.map((k) => k.t), Q.sys).slice(0, 2);
  const m = Q.models[0];
  const links = [
    m ? `<details class="ans-model"><summary>${brandBadge(m.brand)}<span><small class="muted">Ficha do modelo</small><b>${esc(m.brand)} ${esc(m.line)}</b></span>${icon('chev')}</summary>${modelCard(m)}</details>` : '',
    ...sch.map((s) => `<a class="ans-link" href="#/esquema/${s.id}">${mi(s.icon, SYSTEMS[s.sys].color)}<span><small class="muted">Esquema de referência</small><b>${esc(s.title)}</b></span>${icon('chev')}</a>`),
  ].filter(Boolean);
  return understoodBar(Q) + (links.length ? `<div class="ans-dst mt">${originTag('dst')}<div class="ans-row">${links.join('')}</div></div>` : '');
}

export const legend = (keys) => keys.length ? `<div class="legend">${keys.map((k) => `<span><i class="sw ${k}"></i>${esc(WIRE_LEGEND[k])}</span>`).join('')}</div>` : '';

export const schematicHref = (id) => href('esquema/' + id);
