// Guias do app: esquemas de referência desenhados pelo Diag Scan Tools e ferramentas interativas de leitura (DIN, relé, SPN/FMI, CAN).
import { $ } from '../core/dom.js';
import { go } from '../core/nav.js';
import { pageHead, tabBar } from '../ui/components.js';
import { renderDin, renderRelay, renderFmi, renderCan, wireTools } from '../ui/tools.js';
import { SCHEMATICS } from '../data/schematics.js';
import { schematicCard } from '../ui/answer.js';

const TABS = [
  ['ref', 'schematic', `Esquemas de referência (${SCHEMATICS.length})`],
  ['din', 'plug', 'Terminais DIN 72552'],
  ['rele', 'relay', 'Relé 5 pinos'],
  ['fmi', 'alert', 'Decodificar SPN / FMI'],
  ['can', 'network', 'Rede CAN'],
];
const VIEWS = {
  ref: () => `<div class="answer mt">${SCHEMATICS.map(schematicCard).join('')}</div>`,
  din: renderDin, rele: renderRelay, fmi: renderFmi, can: renderCan,
};
const tabOf = (params) => (VIEWS[params.get('tab')] ? params.get('tab') : 'ref');

export function render(params) {
  const tab = tabOf(params);
  return `<div class="wrap">
    ${pageHead('schematic', '#A78BFA', 'Guias e esquemas do app', 'Esquemas de funcionamento desenhados pelo Diag Scan Tools (com tabela de fios e roteiro de teste) e ajudas interativas para ler esquemas e códigos. Para a pinagem exata de um veículo, use o diagrama original do fabricante no acervo.', '', 'dst')}
    ${tabBar(TABS, tab)}
    <div>${VIEWS[tab]()}</div>
  </div>`;
}

export function wire(root, params) {
  $('#tabs', root).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go('guias', { tab: b.dataset.tab }); });
  const tab = tabOf(params);
  if (tab === 'ref') return;
  wireTools(root, { onSearch: (q) => go('acervo', { q }) });
  const spn = params.get('spn');
  if (spn && $('#spn', root)) { $('#spn', root).value = spn; $('#spn', root).dispatchEvent(new Event('input')); }
}
