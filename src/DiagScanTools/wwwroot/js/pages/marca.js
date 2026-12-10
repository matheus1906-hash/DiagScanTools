import { esc, icon, $, onPick } from '../core/dom.js';
import { href } from '../core/nav.js';
import { catalog, facets, SYSTEMS, TYPES, slug } from '../data/catalog.js';
import { kbForBrand } from '../data/kb.js';
import { brandBadge, empty, chipRow, secTitle, mountList } from '../ui/components.js';
import { portalCard, engineTable } from '../ui/kbviews.js';
import { downloadOffline, offlineButton } from '../ui/offline.js';
import { modelsForBrand } from '../data/models.js';
import { SCHEMATICS } from '../data/schematics.js';
import { modelCard, schematicCard } from '../ui/answer.js';

const docsOf = (name) => catalog().docs.filter((d) => d.brands.includes(name));
const findBrand = (arg) => catalog().brands.find((b) => slug(b) === arg);

export function render(params, arg) {
  const name = findBrand(arg);
  if (!name) return `<div class="wrap">${empty('tag', 'Marca não encontrada')}<a class="btn" href="#/marcas">Voltar às marcas</a></div>`;
  const docs = docsOf(name), F = facets(docs), kb = kbForBrand(name), models = modelsForBrand(name);
  const sch = SCHEMATICS.filter((s) => F.systems.some(([k]) => k === s.sys) || s.sys === 'eletrica');
  const summary = F.types.slice(0, 3).map(([t, n]) => `${n} ${TYPES[t].name.toLowerCase()}`).join(' · ');
  return `<div class="wrap">
    <div class="pagehead">${brandBadge(name, 'lg')}<div><h1>${esc(name)}</h1><p>${docs.length} documentos · ${summary}</p></div>
      <div class="row">${offlineButton(docs)}<a class="btn" href="${href('acervo', { brand: name })}">${icon('filter')} Abrir no acervo</a></div></div>
    <div class="kv">${F.types.map(([t, n]) => `<div><small>${esc(TYPES[t].name)}</small><b>${n}</b></div>`).join('')}</div>
    ${models.length ? `<section>${secTitle('Linhas e modelos', 'Motores, injeção, eletrônica e pós-tratamento')}<div class="answer">${models.map(modelCard).join('')}</div><p class="muted small mt">Referência geral: confirme pela plaqueta do motor e pelo VIN.</p></section>` : ''}
    ${kb.portals.length ? `<section>${secTitle('Informação oficial', 'Software de diagnóstico e portal do fabricante')}<div class="tools-grid mt">${kb.portals.map(portalCard).join('')}</div></section>` : ''}
    ${kb.engines.length ? `<section>${secTitle('Motores', 'Famílias de motores e sistema de injeção')}${engineTable(kb.engines)}<p class="muted small mt">Confirme sempre pela plaqueta do motor e pelo VIN — a mesma família muda de injeção conforme a fase de emissões.</p></section>` : ''}
    <section>${secTitle('Esquemas de referência', 'Como funciona e como medir — desenhados no app')}<div class="answer">${sch.map(schematicCard).join('')}</div></section>
    <section>${secTitle('Acervo', 'Documentos da marca')}
      ${chipRow('brandSys', 'Todos', docs.length, F.systems, (s) => SYSTEMS[s].name)}
      <div id="brandList" class="mt"></div></section>
  </div>`;
}

export function wire(root, params, arg) {
  const name = findBrand(arg);
  if (!name) return;
  const docs = docsOf(name), list = $('#brandList', root);
  const show = (s) => mountList(list, s ? docs.filter((d) => d.sys === s) : docs);
  show('');
  onPick($('#brandSys', root), show);
  $('#btnOffline', root).addEventListener('click', () => downloadOffline(docs, name));
}
