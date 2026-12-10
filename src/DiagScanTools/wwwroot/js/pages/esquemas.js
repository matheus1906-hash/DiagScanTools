import { $, onPick } from '../core/dom.js';
import { go } from '../core/nav.js';
import { catalog, facets } from '../data/catalog.js';
import { pageHead, tabBar, chipRow, mountList } from '../ui/components.js';
import { renderDin, renderRelay, wireTools } from '../ui/tools.js';

const ELECTRIC = /eletric|diagram|modulo|sensor|rede|can/;
const schematics = () => catalog().docs.filter((d) => d.type === 'esquema' || (d.sys === 'eletrica' && ELECTRIC.test(d.nTitle)));

export function render(params) {
  const tab = params.get('tab') || 'docs', docs = schematics();
  const body = tab === 'din' ? renderDin() : tab === 'rele' ? renderRelay()
    : `${chipRow('schBrand', 'Todas', docs.length, facets(docs).brands)}<div id="schList" class="mt"></div>`;
  return `<div class="wrap">
    ${pageHead('schematic', '#FFB52E', 'Esquemas elétricos', 'Diagramas, pinagens de módulos e conectores do acervo — e referências interativas para ler qualquer esquema: numeração de terminais DIN 72552 e funcionamento do relé.')}
    ${tabBar([['docs', 'doc', `Diagramas do acervo (${docs.length})`], ['din', 'plug', 'Terminais DIN 72552'], ['rele', 'relay', 'Relé 5 pinos']], tab)}
    <div>${body}</div>
  </div>`;
}

export function wire(root, params) {
  $('#tabs', root).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go('esquemas', { tab: b.dataset.tab }); });
  if ((params.get('tab') || 'docs') !== 'docs') { wireTools(root); return; }
  const docs = schematics(), list = $('#schList', root);
  const show = (b) => mountList(list, b ? docs.filter((d) => d.brands.includes(b)) : docs);
  show('');
  onPick($('#schBrand', root), show);
}
