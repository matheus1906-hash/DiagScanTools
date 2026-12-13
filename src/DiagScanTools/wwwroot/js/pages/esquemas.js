// Esquemas elétricos originais do acervo (diagramas, pinagens e conectores dos fabricantes), filtráveis por marca.
import { $, onPick } from '../core/dom.js';
import { memoCatalog, facets } from '../data/catalog.js';
import { pageHead, chipRow, mountList } from '../ui/components.js';

const ELECTRIC = /eletric|diagram|modulo|sensor|rede|can/;
const schematics = memoCatalog((C) => C.docs.filter((d) => d.type === 'esquema' || (d.sys === 'eletrica' && ELECTRIC.test(d.nTitle))));

export function render() {
  const docs = schematics();
  return `<div class="wrap">
    ${pageHead('schematic', '#4DA3FF', 'Esquemas elétricos', `${docs.length} diagramas, pinagens de módulos e conectores originais dos fabricantes, abertos sem alteração. Os esquemas de funcionamento desenhados pelo app ficam em <a href="#/guias">Guias e esquemas do app</a>.`, '', 'orig')}
    ${chipRow('schBrand', 'Todas', docs.length, facets(docs).brands)}
    <div id="schList" class="mt"></div>
  </div>`;
}

export function wire(root) {
  const docs = schematics(), list = $('#schList', root);
  const show = (b) => mountList(list, b ? docs.filter((d) => d.brands.includes(b)) : docs);
  show('');
  onPick($('#schBrand', root), show);
}
