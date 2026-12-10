import { $ } from '../core/dom.js';
import { go } from '../core/nav.js';
import { catalog } from '../data/catalog.js';
import { pageHead, tabBar, mountList } from '../ui/components.js';
import { renderFmi, renderCan, wireTools } from '../ui/tools.js';

const codeDocs = () => catalog().docs.filter((d) => d.type === 'codigos');

export function render(params) {
  const tab = params.get('tab') || 'docs';
  return `<div class="wrap">
    ${pageHead('alert', '#FF6B6B', 'Códigos de falha', 'Tabelas de códigos por marca, decodificador SPN/FMI (SAE J1939) para entender o que a ECU está dizendo, e teste rápido da rede CAN.')}
    ${tabBar([['docs', 'doc', `Tabelas do acervo (${codeDocs().length})`], ['fmi', 'alert', 'Decodificar SPN / FMI'], ['can', 'network', 'Rede CAN']], tab)}
    <div>${tab === 'fmi' ? renderFmi() : tab === 'can' ? renderCan() : '<div id="codeList"></div>'}</div>
  </div>`;
}

export function wire(root, params) {
  $('#tabs', root).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go('codigos', { tab: b.dataset.tab }); });
  const tab = params.get('tab') || 'docs';
  if (tab === 'docs') { mountList($('#codeList', root), codeDocs()); return; }
  wireTools(root, { onSearch: (q) => go('acervo', { q }) });
  const spn = params.get('spn');
  if (spn && $('#spn', root)) { $('#spn', root).value = spn; $('#spn', root).dispatchEvent(new Event('input')); }
}
