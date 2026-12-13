// Página de um esquema de referência desenhado no app: diagrama, legenda, tabela de fios e roteiro de teste.
import { esc, icon } from '../core/dom.js';
import { href } from '../core/nav.js';
import { SYSTEMS } from '../data/catalog.js';
import { schematicById, SCHEMATICS } from '../data/schematics.js';
import { search } from '../data/query.js';
import { pageHead, empty, secTitle, docItem } from '../ui/components.js';
import { legend, schematicCard } from '../ui/answer.js';

export function render(params, arg) {
  const s = schematicById(arg);
  if (!s) return `<div class="wrap">${empty('schematic', 'Esquema não encontrado')}<a class="btn" href="#/guias">Voltar</a></div>`;
  const S = SYSTEMS[s.sys];
  const docs = search(s.title.split(/[(/:]/)[0], { sys: s.sys === 'eletrica' ? '' : s.sys }).slice(0, 8);
  const others = SCHEMATICS.filter((x) => x.id !== s.id).slice(0, 3);
  return `<div class="wrap">
    <a class="btn ghost sm" href="${href('guias')}">${icon('back')} Guias e esquemas do app</a>
    ${pageHead(s.icon, S.color, s.title, s.summary, '', 'dst')}
    <section class="card sch">
      <div class="sch-draw">${s.draw()}</div>
      ${legend(s.wires)}
      <p class="muted small mt">Esquema genérico de funcionamento. Cores e números de pino reais variam por fabricante — confirme sempre no esquema oficial do modelo.</p>
    </section>
    <section>${secTitle('Fios e componentes', 'O que é cada ligação e como medir')}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ponto / componente</th><th>Função</th><th>Como testar</th></tr></thead>
      <tbody>${s.pins.map(([a, b, c]) => `<tr><td class="strong">${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div></section>
    <section>${secTitle('Roteiro de diagnóstico', 'Passo a passo')}<ol class="steps card">${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
    ${docs.length ? `<section>${secTitle('No acervo', 'Esquemas e manuais oficiais relacionados')}<div class="list">${docs.map((d) => docItem(d)).join('')}</div></section>` : ''}
    <section>${secTitle('Outros esquemas', 'Biblioteca de referência')}<div class="answer">${others.map(schematicCard).join('')}</div></section>
  </div>`;
}
