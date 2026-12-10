import { esc, icon, $, onPick } from '../core/dom.js';
import { href } from '../core/nav.js';
import { catalog, facets, brandColor, SYSTEMS, TYPES, slug } from '../data/catalog.js';
import { kbForBrand } from '../data/kb.js';
import { monogram, empty, chipRow, secTitle, mountList } from '../ui/components.js';
import { portalCard, engineTable } from '../ui/kbviews.js';

const docsOf = (name) => catalog().docs.filter((d) => d.brands.includes(name));
const findBrand = (arg) => catalog().brands.find((b) => slug(b) === arg);

export function render(params, arg) {
  const name = findBrand(arg);
  if (!name) return `<div class="wrap">${empty('tag', 'Marca não encontrada')}<a class="btn" href="#/marcas">Voltar às marcas</a></div>`;
  const docs = docsOf(name), F = facets(docs), color = brandColor(name), kb = kbForBrand(name);
  const summary = F.types.slice(0, 3).map(([t, n]) => `${n} ${TYPES[t].name.toLowerCase()}`).join(' · ');
  return `<div class="wrap">
    <div class="pagehead"><div class="mono-badge lg" data-c="${color}">${esc(monogram(name))}</div><div><h1>${esc(name)}</h1><p>${docs.length} documentos · ${summary}</p></div>
      <a class="btn" href="${href('acervo', { brand: name })}">${icon('filter')} Abrir no acervo</a></div>
    <div class="kv">${F.types.map(([t, n]) => `<div><small>${esc(TYPES[t].name)}</small><b>${n}</b></div>`).join('')}</div>
    ${kb.portals.length ? `<section>${secTitle('Informação oficial', 'Software de diagnóstico e portal do fabricante')}<div class="tools-grid mt">${kb.portals.map(portalCard).join('')}</div></section>` : ''}
    ${kb.engines.length ? `<section>${secTitle('Motores', 'Famílias de motores e sistema de injeção')}${engineTable(kb.engines)}<p class="muted small mt">Confirme sempre pela plaqueta do motor e pelo VIN — a mesma família muda de injeção conforme a fase de emissões.</p></section>` : ''}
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
}
