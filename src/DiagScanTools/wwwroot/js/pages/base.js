// Base técnica: conhecimento de referência com fonte citada, disponível offline.
import { esc, icon, $, $$, perFrame, onPick, frag } from '../core/dom.js';
import { go, replace } from '../core/nav.js';
import { norm } from '../data/catalog.js';
import { PORTALS, SPNS, SPN_GROUPS, ENGINES, PHASES, FLUIDS, PROCEDURES, GLOSSARY } from '../data/kb.js';
import { pageHead, tabBar, empty } from '../ui/components.js';
import { portalCard, engineTable, spnRow, sources } from '../ui/kbviews.js';
import { MODELS } from '../data/models.js';
import { modelCard } from '../ui/answer.js';

const TABS = [
  ['portais', 'external', 'Portais oficiais'], ['modelos', 'truck', 'Modelos'], ['spn', 'alert', 'SPN J1939'], ['motores', 'engine', 'Motores'],
  ['emissoes', 'drop', 'Emissões e fluidos'], ['procedimentos', 'wrench', 'Procedimentos'], ['glossario', 'book', 'Glossário'],
];

const filterBox = (q, ph) =>
  `<div class="searchbox mt">${icon('search')}<input class="in" id="kbQ" placeholder="${esc(ph)}" autocomplete="off" value="${esc(q)}" aria-label="Filtrar"></div>`;

const VIEWS = {
  portais: (q) => `${filterBox(q, 'Filtrar por marca ou software: Scania, DAVIE, INSITE…')}
    <div class="note mt">${icon('info')}<span>Ferramentas originais e portais de informação de reparo (RMI) de cada fabricante. Compre licenças só pelos canais oficiais — as montadoras alertam que cópias vendidas em marketplaces podem ser fraudulentas e não funcionar.</span></div>
    <div class="tools-grid mt" data-filter>${PORTALS.map((p) => `<div data-hay="${esc(norm(p.join(' ')))}">${portalCard(p)}</div>`).join('')}</div>`,

  modelos: (q) => `${filterBox(q, 'Modelo, motor ou sistema: R540, Atego, D13, PowerTech, CP3…')}
    <div class="note mt">${icon('info')}<span>${MODELS.length} linhas de caminhões, ônibus, máquinas e sistemas com motor, injeção, eletrônica e software de diagnóstico de cada uma.</span></div>
    <div class="answer mt" data-filter>${MODELS.map((m, i) => `<div data-hay="${esc(m.hay + ' ' + norm(m.notes))}" data-m="${i}">${modelCard(m)}</div>`).join('')}</div>`,

  spn: (q) => `${filterBox(q, 'Número ou nome: 3364, pressão de óleo, NOx, injetor…')}
    <div class="chips scroll mt" id="spnGroup"><button class="chip chip-btn" data-v="" aria-pressed="true">Todos <span class="n">${SPNS.length}</span></button>${Object.entries(SPN_GROUPS).map(([k, [l]]) => `<button class="chip chip-btn" data-v="${k}" aria-pressed="false">${esc(l)} <span class="n">${SPNS.filter((s) => s[2] === k).length}</span></button>`).join('')}</div>
    <div class="note mt">${icon('info')}<span>O <b>SPN</b> diz <b>qual</b> componente; o <b>FMI</b> diz <b>que tipo</b> de defeito. Clique num SPN para abrir o decodificador com ele preenchido. Lista com os SPNs padrão SAE J1939 mais vistos na oficina — fabricantes também usam códigos próprios.</span></div>
    <div class="fmi-grid mt" data-filter>${SPNS.map((s) => `<div data-hay="${esc(norm(s[0] + ' ' + s[1] + ' ' + s[3]))}" data-g="${s[2]}" data-spn="${s[0]}">${spnRow(s)}</div>`).join('')}</div>
    ${sources(['garminJ1939', 'scaniaCan', 'nhtsaDd'])}`,

  motores: (q) => `${filterBox(q, 'Marca, família ou injeção: DC13, common rail, PLD…')}
    <div class="note mt">${icon('info')}<span>Famílias de motores diesel mais comuns no Brasil e o tipo de injeção. Útil para saber qual procedimento e qual software usar antes de abrir o manual.</span></div>
    <div class="mt" id="engHost">${engineTable(ENGINES)}</div>
    <p class="muted small mt">Dados gerais de catálogo das montadoras. Confirme pela plaqueta do motor/VIN: a mesma família muda de injeção conforme a fase de emissões.</p>`,

  emissoes: () => `<section class="card">
      <h2>PROCONVE para veículos pesados</h2>
      <div class="tbl-wrap mt"><table class="tbl"><thead><tr><th>Fase</th><th>Equivale a</th><th>Vigência</th><th>Tecnologia típica</th><th>Diesel</th></tr></thead>
        <tbody>${PHASES.map(([p, e, v, t, d]) => `<tr><td class="strong">${p}</td><td>${e}</td><td>${esc(v)}</td><td>${esc(t)}</td><td>${d}</td></tr>`).join('')}</tbody></table></div>
      ${sources([...new Set(PHASES.flatMap((p) => p[5]))])}
    </section>
    ${FLUIDS.map(([t, facts, src]) => `<section class="card mt"><h2>${esc(t)}</h2><ul class="sec-list mt">${facts.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>${sources(src)}</section>`).join('')}`,

  procedimentos: () => `<div class="note warn mt">${icon('wrench')}<span>Roteiros gerais de diagnóstico elétrico e de pós-tratamento. Valores exatos (resistências, pressões, torques) estão no manual do fabricante — use o acervo.</span></div>
    <div class="tools-grid mt">${PROCEDURES.map(([t, ic, steps]) => `<section class="card tool"><div class="tool-h"><div class="mi" data-c="#4DA3FF">${icon(ic)}</div><h3>${esc(t)}</h3></div><ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>`).join('')}</div>`,

  glossario: (q) => `${filterBox(q, 'Sigla ou termo: SCR, VGT, PLD…')}
    <div class="gl mt" data-filter>${GLOSSARY.map(([t, d]) => `<div data-hay="${esc(norm(t + ' ' + d))}"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}</div>`,
};

export function render(params) {
  const tab = VIEWS[params.get('tab')] ? params.get('tab') : 'portais';
  return `<div class="wrap">
    ${pageHead('book', '#3BA7FF', 'Base técnica', `Referência rápida para a linha diesel, com fonte oficial em cada bloco: ${PORTALS.length} portais e softwares de fábrica, ${MODELS.length} linhas de modelos, ${SPNS.length} SPNs J1939, ${ENGINES.length} famílias de motores, emissões, fluidos, procedimentos e glossário — escrita pelo app a partir das fontes citadas.`, '', 'dst')}
    ${tabBar(TABS, tab)}
    <div id="kbBody">${VIEWS[tab](params.get('q') || '')}</div>
  </div>`;
}

export function wire(root, params) {
  const tab = VIEWS[params.get('tab')] ? params.get('tab') : 'portais';
  $('#tabs', root).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go('base', { tab: b.dataset.tab }); });
  const input = $('#kbQ', root);
  if (!input) return;
  let group = '';

  const apply = () => {
    const terms = norm(input.value).split(' ').filter(Boolean);
    replace('base', { tab, q: input.value });
    if (tab === 'motores') {
      const rows = ENGINES.filter((r) => { const h = norm(r.join(' ')); return terms.every((t) => h.includes(t)); });
      $('#engHost', root).replaceChildren(frag(rows.length ? engineTable(rows) : empty('engine', 'Nenhum motor encontrado')));
      return;
    }
    for (const el of $$('[data-filter] > [data-hay]', root)) {
      const model = el.dataset.m && terms.length && MODELS[el.dataset.m].re.test(terms.join(' '));
      el.hidden = !(model || terms.every((t) => el.dataset.hay.includes(t))) || (!!group && el.dataset.g !== group);
    }
  };

  input.addEventListener('input', perFrame(apply));
  const groups = $('#spnGroup', root);
  if (groups) onPick(groups, (g) => { group = g; apply(); });
  root.addEventListener('click', (e) => { const s = e.target.closest('[data-spn]'); if (s) go('guias', { tab: 'fmi', spn: s.dataset.spn }); });
  if (input.value) apply();
}
