// Tabelas de códigos de falha originais do acervo, por marca.
import { $, onPick } from '../core/dom.js';
import { memoCatalog, facets } from '../data/catalog.js';
import { pageHead, chipRow, mountList } from '../ui/components.js';

const codeDocs = memoCatalog((C) => C.docs.filter((d) => d.type === 'codigos'));

export function render() {
  const docs = codeDocs();
  return `<div class="wrap">
    ${pageHead('alert', '#FF6B6B', 'Tabelas de códigos de falha', `${docs.length} tabelas de códigos originais dos fabricantes, abertas sem alteração. O decodificador SPN/FMI e o teste de rede CAN feitos pelo app ficam em <a href="#/guias?tab=fmi">Guias e esquemas do app</a>.`, '', 'orig')}
    ${chipRow('codeBrand', 'Todas', docs.length, facets(docs).brands)}
    <div id="codeList" class="mt"></div>
  </div>`;
}

export function wire(root) {
  const docs = codeDocs(), list = $('#codeList', root);
  const show = (b) => mountList(list, b ? docs.filter((d) => d.brands.includes(b)) : docs);
  show('');
  onPick($('#codeBrand', root), show);
}
