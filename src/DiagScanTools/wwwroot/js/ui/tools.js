// Ferramentas interativas da oficina. Fórmulas e tabelas de normas públicas (DIN 72552, SAE J1939-73, ISO 11898).
import { esc, icon, $, $$, perFrame } from '../core/dom.js';
import { norm } from '../data/catalog.js';
import { spnByNumber, SPN_GROUPS } from '../data/kb.js';

const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const fmt = (n, d = 2) => Number.isFinite(n) ? n.toLocaleString('pt-BR', { maximumFractionDigits: d }) : '—';

// ---------------- Calculadoras ----------------
const SECTIONS = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
const RHO_CU = 0.0178; // Ω·mm²/m, cobre a 20 °C

export function renderTools() {
  const card = (id, ic, color, title, sub, body) => `<section class="card tool" id="${id}"><div class="tool-h"><div class="mi" data-c="${color}">${icon(ic)}</div><div><h3>${title}</h3><p>${sub}</p></div></div>${body}</section>`;
  return `<div class="tools-grid">
    ${card('t-ohm', 'bolt', '#4DA3FF', 'Lei de Ohm e potência', 'Preencha dois campos quaisquer.', `
      <div class="form"><label class="f">Tensão (V)<input class="in" data-ohm="v" inputmode="decimal" placeholder="24"></label>
      <label class="f">Corrente (A)<input class="in" data-ohm="i" inputmode="decimal" placeholder="5"></label>
      <label class="f">Resistência (Ω)<input class="in" data-ohm="r" inputmode="decimal" placeholder=""></label></div>
      <div class="kv" id="ohmOut"><div><small>Tensão</small><b>—</b></div><div><small>Corrente</small><b>—</b></div><div><small>Resistência</small><b>—</b></div><div><small>Potência</small><b>—</b></div></div>`)}

    ${card('t-drop', 'plug', '#3BA7FF', 'Queda de tensão no chicote', 'Cabo de cobre. Ideal: até 3% (circuitos de potência até 5%).', `
      <div class="form"><label class="f">Sistema<select class="in" id="dV"><option value="12">12 V</option><option value="24" selected>24 V</option></select></label>
      <label class="f">Corrente (A)<input class="in" id="dI" inputmode="decimal" value="10"></label>
      <label class="f">Comprimento do cabo (m, só ida)<input class="in" id="dL" inputmode="decimal" value="8"></label>
      <label class="f">Seção (mm²)<select class="in" id="dS">${SECTIONS.map((s) => `<option ${s === 1.5 ? 'selected' : ''}>${String(s).replace('.', ',')}</option>`).join('')}</select></label></div>
      <div class="result" id="dOut"><b>—</b><span></span></div>`)}

    ${card('t-torque', 'wrench', '#A78BFA', 'Conversor de torque', 'Digite em qualquer unidade.', `
      <div class="form">${[['nm', 'N·m'], ['kgfm', 'kgf·m'], ['lbft', 'lbf·ft'], ['lbin', 'lbf·in']].map(([k, l]) => `<label class="f">${l}<input class="in" data-tq="${k}" inputmode="decimal"></label>`).join('')}</div>`)}

    ${card('t-press', 'gauge', '#34D399', 'Conversor de pressão', 'Pneus, ar dos freios, óleo, combustível, turbo.', `
      <div class="form">${[['bar', 'bar'], ['psi', 'psi (lbf/pol²)'], ['kpa', 'kPa'], ['kgf', 'kgf/cm²'], ['mpa', 'MPa'], ['atm', 'atm']].map(([k, l]) => `<label class="f">${l}<input class="in" data-pr="${k}" inputmode="decimal"></label>`).join('')}</div>`)}

    ${card('t-temp', 'thermo', '#FF6B6B', 'Temperatura', 'Celsius, Fahrenheit e Kelvin.', `
      <div class="form">${[['c', '°C'], ['f', '°F'], ['k', 'K']].map(([k, l]) => `<label class="f">${l}<input class="in" data-tp="${k}" inputmode="decimal"></label>`).join('')}</div>`)}

    ${card('t-bat', 'bolt', '#4DA3FF', 'Estado de carga da bateria', 'Chumbo-ácido, em repouso há 2 h ou mais, ~25 °C (valores aproximados).', `
      <div class="form"><label class="f">Sistema<select class="in" id="batSys"><option value="1">12 V (1 bateria)</option><option value="2" selected>24 V (2 em série)</option></select></label>
      <label class="f">Tensão medida (V)<input class="in" id="bV" inputmode="decimal" value="25,0"></label></div>
      <div class="result" id="bOut"><b>—</b><span></span></div>
      <div class="batbar" aria-hidden="true" data-c="#4DA3FF"><i id="bBar" data-w="0%"></i></div>`)}
  </div>`;
}

// ---------------- DIN 72552 ----------------
export const DIN = [
  ['30', '#E5484D', 'Positivo direto da bateria', 'Sempre energizado, mesmo com a chave desligada.'],
  ['15', '#F5A524', 'Positivo pós-chave (ignição)', 'Energizado com a chave ligada e durante a partida.'],
  ['31', '#5B6472', 'Massa / negativo', 'Retorno direto ao negativo da bateria ou chassi.'],
  ['31b', '#5B6472', 'Massa comutada', 'Negativo que passa por um interruptor ou relé.'],
  ['50', '#8B5CF6', 'Comando de partida', 'Aciona o solenoide/relé do motor de arranque.'],
  ['75', '#F59E0B', 'Acessórios', 'Rádio, tomada 12/24 V; desliga durante a partida.'],
  ['58', '#10B981', 'Lanternas / posição', 'Luzes de posição, placa e iluminação do painel.'],
  ['56', '#3B82F6', 'Farol', 'Alimentação do comutador de farol.'],
  ['56a', '#3B82F6', 'Farol alto', 'Saída para o facho alto.'],
  ['56b', '#3B82F6', 'Farol baixo', 'Saída para o facho baixo.'],
  ['54', '#EF4444', 'Luz de freio', 'Lâmpadas de freio (inclusive tomada da carreta).'],
  ['49', '#F97316', 'Relé de pisca — entrada', 'Positivo de alimentação do relé/módulo de pisca.'],
  ['49a', '#F97316', 'Relé de pisca — saída', 'Saída pulsante para o comutador de seta.'],
  ['53', '#06B6D4', 'Limpador', 'Motor do limpador do para-brisa (velocidade 1).'],
  ['61', '#E11D48', 'Lâmpada de carga', 'Luz de aviso do alternador no painel.'],
  ['D+', '#E11D48', 'Alternador — excitação', 'Saída D+ / lâmpada de carga; indica alternador gerando.'],
  ['B+', '#E5484D', 'Alternador — saída', 'Saída de potência do alternador para a bateria.'],
  ['W', '#14B8A6', 'Alternador — sinal W', 'Sinal de frequência (rotação) para tacômetro/ECU.'],
  ['85', '#64748B', 'Relé — bobina (saída)', 'Normalmente o lado negativo da bobina.'],
  ['86', '#0EA5E9', 'Relé — bobina (entrada)', 'Comando positivo da bobina.'],
  ['87', '#22C55E', 'Relé — contato NA', 'Recebe o 30 quando a bobina é energizada.'],
  ['87a', '#84CC16', 'Relé — contato NF', 'Ligado ao 30 com a bobina em repouso.'],
];

export function renderDin() {
  return `<div>
    <div class="note">${icon('info')}<span>A norma alemã <b>DIN 72552</b> numera os terminais elétricos de veículos — é a mesma numeração usada nos esquemas de Mercedes-Benz, Scania, Volvo, VW/MAN, Iveco e na maioria das máquinas. Clique em um terminal para destacar.</span></div>
    <div class="searchbox mt">${icon('search')}<input class="in" id="dinQ" placeholder="Filtrar: farol, relé, 15, pisca…" autocomplete="off"></div>
    <div class="term-grid mt" id="dinGrid">${DIN.map(([n, c, t, s]) => `<button class="term" data-c="${c}" data-term="${esc(n)}"><span class="num">${esc(n)}</span><span><b>${esc(t)}</b><span>${esc(s)}</span></span></button>`).join('')}</div>
  </div>`;
}

// ---------------- Relé ISO 5 pinos ----------------
const RELAY = {
  30: ['Entrada comum (positivo)', 'Alimentação que será chaveada. Em repouso vai para 87a; energizado vai para 87.'],
  87: ['Saída NA (normalmente aberta)', 'Recebe o positivo do 30 somente com a bobina energizada. Liga a carga (farol, buzina, ventoinha…).'],
  '87a': ['Saída NF (normalmente fechada)', 'Recebe o positivo do 30 com a bobina em repouso. Nem todo relé tem este pino.'],
  85: ['Bobina — negativo', 'Lado da bobina normalmente ligado à massa (ou à saída de massa da ECU).'],
  86: ['Bobina — positivo', 'Comando que energiza a bobina (interruptor ou saída da ECU). Bobina típica: 60–90 Ω em 12 V, 240–320 Ω em 24 V.'],
};
export function renderRelay() {
  const pin = (id, x, y, w = 46, h = 22) => `<g class="pin" data-pin="${id}" tabindex="0" role="button" aria-label="Pino ${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/><text x="${x + w / 2}" y="${y + h / 2 + 4.5}">${id}</text></g>`;
  return `<div class="card mt"><div class="relay-wrap">
    <svg class="relay-svg" id="relaySvg" viewBox="0 0 340 300" aria-label="Relé de 5 pinos">
      <rect class="body" x="40" y="20" width="260" height="210" rx="18"/>
      <path class="wire" d="M80 22V62M80 178V245"/>
      <path class="coil" id="coil" d="M80 62v14 q16 7 0 14 q16 7 0 14 q16 7 0 14 q16 7 0 14 q16 7 0 14v20"/>
      <path class="wire" id="w30" d="M170 245V150"/>
      <path class="wire" id="w87" d="M250 245V110H222"/>
      <path class="wire" id="w87a" d="M236 150h11"/>
      <line class="arm" x1="170" y1="150" x2="234" y2="150"/>
      <circle cx="170" cy="150" r="5" class="pivot"/>
      <circle cx="222" cy="110" r="3.5" class="contact"/><circle cx="236" cy="150" r="3.5" class="contact"/>
      ${pin('86', 57, 245)}${pin('85', 57, 0)}${pin('30', 147, 245)}${pin('87', 227, 245)}${pin('87a', 247, 140, 46)}
      <text x="80" y="200" class="lbl">bobina</text>
    </svg>
    <div class="relay-info">
      <div class="seg" id="relayMode"><button data-on="0" aria-pressed="true">${icon('relay')} Bobina em repouso</button><button data-on="1" aria-pressed="false">${icon('bolt')} Bobina energizada</button></div>
      <div><span class="big" id="rPin">30</span></div>
      <h3 id="rTitle">${esc(RELAY[30][0])}</h3>
      <p class="muted" id="rText">${esc(RELAY[30][1])}</p>
      <div class="note warn">${icon('wrench')}<span><b>Teste rápido:</b> com o relé fora, meça a bobina entre 85 e 86 (resistência), depois alimente 86 (+) e 85 (−): deve ouvir o clique e haver continuidade entre 30 e 87.</span></div>
    </div>
  </div></div>`;
}

// ---------------- J1939 FMI ----------------
export const FMI = [
  [0, 'Dado válido, mas acima da faixa normal (mais grave)', 'Valor alto real: ex. temperatura/pressão muito alta.'],
  [1, 'Dado válido, mas abaixo da faixa normal (mais grave)', 'Valor baixo real: ex. pressão de óleo muito baixa.'],
  [2, 'Dado errático, intermitente ou incorreto', 'Sinal instável: mau contato, interferência, sensor defeituoso.'],
  [3, 'Tensão acima do normal ou em curto com positivo', 'Fio do sinal encostando em +, sensor aberto com pull-up.'],
  [4, 'Tensão abaixo do normal ou em curto com massa', 'Fio do sinal em curto com massa/chassi.'],
  [5, 'Corrente abaixo do normal ou circuito aberto', 'Fio rompido, conector solto, bobina/atuador aberto.'],
  [6, 'Corrente acima do normal ou circuito à massa', 'Atuador em curto, chicote prensado no chassi.'],
  [7, 'Sistema mecânico não responde ou fora de ajuste', 'Atuador travado, válvula presa, regulagem fora.'],
  [8, 'Frequência, largura de pulso ou período anormal', 'Sensores de rotação/velocidade, sinais PWM.'],
  [9, 'Taxa de atualização anormal', 'Mensagem chegando fora do tempo na rede.'],
  [10, 'Taxa de variação anormal', 'Valor mudando rápido demais para ser real.'],
  [11, 'Causa raiz desconhecida', 'Falha detectada sem modo específico — consulte o manual.'],
  [12, 'Dispositivo ou componente inteligente com defeito', 'Módulo/sensor inteligente com falha interna.'],
  [13, 'Fora de calibração', 'Necessita calibração/parametrização.'],
  [14, 'Instruções especiais', 'Ver procedimento específico do fabricante.'],
  [15, 'Dado válido, mas acima do normal (menos grave)', 'Alerta leve de valor alto.'],
  [16, 'Dado válido, mas acima do normal (moderadamente grave)', 'Alerta moderado de valor alto.'],
  [17, 'Dado válido, mas abaixo do normal (menos grave)', 'Alerta leve de valor baixo.'],
  [18, 'Dado válido, mas abaixo do normal (moderadamente grave)', 'Alerta moderado de valor baixo.'],
  [19, 'Dado de rede recebido com erro', 'Outro módulo enviou valor inválido pela CAN.'],
  [20, 'Dado com deriva para cima', 'Sensor perdendo precisão (lendo a mais).'],
  [21, 'Dado com deriva para baixo', 'Sensor perdendo precisão (lendo a menos).'],
  [31, 'Condição existe', 'Indica apenas que a condição está presente.'],
];
export function renderFmi() {
  return `<div class="card mt tool">
    <div class="note">${icon('info')}<span>Em caminhões e máquinas com rede <b>SAE J1939</b> (a maioria após Euro 3), cada falha vem como <b>SPN</b> (qual componente) + <b>FMI</b> (que tipo de defeito). O FMI é padronizado entre marcas; os SPNs mais comuns já estão na base do app, e o resto você procura nas tabelas do acervo.</span></div>
    <div class="form"><label class="f">SPN<input class="in" id="spn" inputmode="numeric" placeholder="ex.: 3364"></label>
      <label class="f">FMI<input class="in" id="fmi" inputmode="numeric" placeholder="0 a 31"></label></div>
    <div class="result" id="spnOut" hidden><b></b><span></span></div>
    <div class="result" id="fmiOut"><b>Digite o SPN e o FMI</b><span>O componente e o tipo de defeito aparecem aqui, com dicas de onde medir.</span></div>
    <div class="row"><button class="btn" id="spnSearch" disabled>${icon('search')} Procurar o SPN no acervo</button><a class="btn ghost" href="#/base?tab=spn">${icon('book')} Lista de SPNs</a></div>
  </div>
  <div class="fmi-grid mt" id="fmiGrid">${FMI.map(([n, t, s]) => `<div class="fmi" data-fmi="${n}"><span class="n">${n}</span><div><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`).join('')}</div>`;
}

// ---------------- CAN ----------------
export function renderCan() {
  return `<div class="tools-grid mt">
    <section class="card tool"><div class="tool-h"><div class="mi" data-c="#3BA7FF">${icon('network')}</div><div><h3>Resistência da rede CAN</h3><p>Bateria desligada. Meça entre CAN-H e CAN-L (ex.: pinos 6 e 14 da tomada OBD/diagnóstico).</p></div></div>
      <label class="f">Resistência medida (Ω)<input class="in" id="canR" inputmode="decimal" placeholder="60"></label>
      <div class="result" id="canOut"><b>—</b><span>Duas terminações de 120 Ω em paralelo resultam em ~60 Ω.</span></div></section>
    <section class="card tool"><div class="tool-h"><div class="mi" data-c="#34D399">${icon('bolt')}</div><div><h3>Tensões de referência</h3><p>Chave ligada, medindo cada fio contra a massa.</p></div></div>
      <div class="kv"><div><small>CAN-H (repouso)</small><b>≈ 2,5 V</b></div><div><small>CAN-L (repouso)</small><b>≈ 2,5 V</b></div><div><small>CAN-H (com tráfego)</small><b>2,5–3,5 V</b></div><div><small>CAN-L (com tráfego)</small><b>1,5–2,5 V</b></div></div>
      <p class="muted small">No multímetro, com a rede ativa, normalmente se lê CAN-H ≈ 2,6–3,0 V e CAN-L ≈ 2,0–2,4 V (média do sinal). CAN-H e CAN-L iguais a 0 V ou 24 V indicam curto.</p></section>
  </div>`;
}

// ---------------- Comportamento ----------------
export function wireTools(root, opts = {}) {
  // Ohm
  const ohm = $$('[data-ohm]', root);
  if (ohm.length) {
    const calc = () => {
      const g = (k) => num(root.querySelector(`[data-ohm="${k}"]`).value);
      let v = g('v'), i = g('i'), r = g('r');
      if (isNaN(v) && !isNaN(i) && !isNaN(r)) v = i * r;
      else if (isNaN(i) && !isNaN(v) && !isNaN(r) && r !== 0) i = v / r;
      else if (isNaN(r) && !isNaN(v) && !isNaN(i) && i !== 0) r = v / i;
      const p = v * i;
      const b = $$('#ohmOut b', root);
      [[v, ' V'], [i, ' A'], [r, ' Ω'], [p, ' W']].forEach(([x, u], k) => (b[k].textContent = Number.isFinite(x) ? fmt(x, 3) + u : '—'));
    };
    ohm.forEach((el) => el.addEventListener('input', calc));
  }
  // Queda de tensão
  if ($('#dI', root)) {
    const calc = () => {
      const V = num($('#dV', root).value), I = num($('#dI', root).value), L = num($('#dL', root).value), S = num($('#dS', root).value);
      const out = $('#dOut', root);
      if (![V, I, L, S].every(Number.isFinite) || S <= 0) { out.className = 'result'; out.querySelector('b').textContent = '—'; return; }
      const dv = (2 * L * I * RHO_CU) / S, pct = (dv / V) * 100;
      const need = (2 * L * I * RHO_CU) / (0.03 * V);
      const sug = SECTIONS.find((s) => s >= need);
      out.className = 'result ' + (pct <= 3 ? 'ok' : pct > 5 ? 'bad' : '');
      out.querySelector('b').textContent = `${fmt(dv, 2)} V  (${fmt(pct, 1)}%)`;
      out.querySelector('span').textContent = (pct <= 3 ? 'Dentro do recomendado. ' : pct <= 5 ? 'Aceitável só para circuitos de potência. ' : 'Queda alta: aquecimento e mau funcionamento. ') +
        `Seção mínima para 3%: ${sug ? String(sug).replace('.', ',') + ' mm²' : 'acima de 120 mm²'}. Chega à carga: ${fmt(V - dv, 2)} V.`;
    };
    ['#dV', '#dI', '#dL', '#dS'].forEach((s) => $(s, root).addEventListener('input', calc));
    calc();
  }
  // Conversores
  const conv = (attr, toBase, fromBase, dec = 3) => {
    const els = $$(`[${attr}]`, root);
    els.forEach((el) => el.addEventListener('input', () => {
      const v = num(el.value), k = el.getAttribute(attr);
      const base = Number.isFinite(v) ? toBase[k](v) : NaN;
      els.forEach((o) => { if (o !== el) o.value = Number.isFinite(base) ? fmt(fromBase[o.getAttribute(attr)](base), dec) : ''; });
    }));
  };
  conv('data-tq', { nm: (x) => x, kgfm: (x) => x * 9.80665, lbft: (x) => x * 1.3558179, lbin: (x) => x * 0.112984829 },
    { nm: (x) => x, kgfm: (x) => x / 9.80665, lbft: (x) => x / 1.3558179, lbin: (x) => x / 0.112984829 });
  conv('data-pr', { bar: (x) => x, psi: (x) => x / 14.5037738, kpa: (x) => x / 100, kgf: (x) => x * 0.980665, mpa: (x) => x * 10, atm: (x) => x * 1.01325 },
    { bar: (x) => x, psi: (x) => x * 14.5037738, kpa: (x) => x * 100, kgf: (x) => x / 0.980665, mpa: (x) => x / 10, atm: (x) => x / 1.01325 });
  conv('data-tp', { c: (x) => x, f: (x) => (x - 32) * 5 / 9, k: (x) => x - 273.15 }, { c: (x) => x, f: (x) => x * 9 / 5 + 32, k: (x) => x + 273.15 }, 2);
  // Bateria
  if ($('#bV', root)) {
    const pts = [[11.9, 0], [12.0, 10], [12.2, 25], [12.3, 50], [12.4, 60], [12.5, 75], [12.6, 90], [12.7, 100]];
    const calc = () => {
      const n = num($('#batSys', root).value), v = num($('#bV', root).value) / n;
      const out = $('#bOut', root);
      if (!Number.isFinite(v)) return;
      let soc;
      if (v <= pts[0][0]) soc = 0; else if (v >= 12.7) soc = 100;
      else for (let k = 1; k < pts.length; k++) if (v <= pts[k][0]) { const [v0, s0] = pts[k - 1], [v1, s1] = pts[k]; soc = s0 + (s1 - s0) * (v - v0) / (v1 - v0); break; }
      out.className = 'result ' + (soc >= 75 ? 'ok' : soc < 50 ? 'bad' : '');
      out.querySelector('b').textContent = `≈ ${Math.round(soc)}%`;
      out.querySelector('span').textContent = v > 13.0 ? 'Tensão acima de repouso: a bateria está sendo carregada ou ainda tem carga superficial.' :
        soc >= 75 ? 'Bateria carregada.' : soc >= 50 ? 'Recarregar em breve.' : 'Descarregada: recarregue e faça teste de carga (descarga) antes de condenar.';
      $('#bBar', root).style.setProperty('--w', Math.round(soc) + '%');
      $('#bBar', root).parentElement.dataset.c = soc >= 75 ? '#34D399' : soc < 50 ? '#FF6B6B' : '#FFB52E';
      $('#bBar', root).parentElement.style.setProperty('--c', $('#bBar', root).parentElement.dataset.c);
    };
    $('#batSys', root).addEventListener('input', () => { $('#bV', root).value = $('#batSys', root).value === '2' ? '25,0' : '12,5'; calc(); });
    $('#bV', root).addEventListener('input', calc);
    calc();
  }
  // DIN
  if ($('#dinGrid', root)) {
    const terms = $$('.term', root).map((t) => [t, norm(t.textContent)]);
    $('#dinQ', root).addEventListener('input', perFrame((e) => {
      const q = norm(e.target.value);
      for (const [t, text] of terms) t.hidden = !!q && !text.includes(q);
    }));
    $('#dinGrid', root).addEventListener('click', (e) => { const t = e.target.closest('.term'); if (!t) return; $$('.term', root).forEach((x) => x.classList.toggle('on', x === t && !t.classList.contains('on'))); });
  }
  // Relé
  if ($('#relaySvg', root)) {
    const svg = $('#relaySvg', root);
    let energ = false, sel = '30';
    const update = () => {
      svg.classList.toggle('energ', energ);
      $('#coil', root).classList.toggle('live', energ);
      $('#w30', root).classList.add('live');
      $('#w87', root).classList.toggle('live', energ);
      $('#w87a', root).classList.toggle('live', !energ);
      $$('.pin', svg).forEach((p) => p.classList.toggle('on', p.dataset.pin === sel));
      $('#rPin', root).textContent = sel;
      $('#rTitle', root).textContent = RELAY[sel][0];
      $('#rText', root).textContent = RELAY[sel][1];
    };
    svg.addEventListener('click', (e) => { const p = e.target.closest('.pin'); if (p) { sel = p.dataset.pin; update(); } });
    svg.addEventListener('keydown', (e) => { const p = e.target.closest('.pin'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel = p.dataset.pin; update(); } });
    $('#relayMode', root).addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      energ = b.dataset.on === '1';
      $$('#relayMode button', root).forEach((x) => x.setAttribute('aria-pressed', x === b));
      update();
    });
    update();
  }
  // FMI
  if ($('#fmi', root)) {
    const go = () => {
      const f = parseInt($('#fmi', root).value, 10), spn = $('#spn', root).value.replace(/\D/g, '');
      const row = FMI.find((x) => x[0] === f);
      const out = $('#fmiOut', root);
      $$('.fmi', root).forEach((el) => el.classList.toggle('on', +el.dataset.fmi === f));
      $('#spnSearch', root).disabled = !spn;
      const known = spn && spnByNumber.get(+spn), spnOut = $('#spnOut', root);
      spnOut.hidden = !spn;
      if (spn) {
        spnOut.querySelector('b').textContent = known ? `SPN ${spn}: ${known[1]}` : `SPN ${spn}`;
        spnOut.querySelector('span').textContent = known ? `${SPN_GROUPS[known[2]][0]}. ${known[3]}` : 'Fora da lista de SPNs mais comuns: procure no acervo ou no manual da marca (alguns fabricantes usam SPNs próprios, acima de 520192).';
      }
      if (!row) { out.querySelector('b').textContent = Number.isFinite(f) ? (f >= 22 && f <= 30 ? `FMI ${f}: reservado pela norma` : 'FMI inválido (0 a 31)') : 'Digite o FMI'; out.querySelector('span').textContent = ''; return; }
      out.querySelector('b').textContent = `${spn ? 'SPN ' + spn + ' · ' : ''}FMI ${f}`;
      const tip = [3, 4, 5, 6].includes(f) ? ' Meça alimentação (5 V de referência ou bateria), massa e continuidade do fio de sinal até a ECU, com o conector desligado.' :
        [0, 1, 15, 16, 17, 18].includes(f) ? ' A ECU leu um valor real fora da faixa: confirme com manômetro/termômetro antes de trocar o sensor.' :
        f === 2 || f === 8 ? ' Verifique conectores, oxidação, blindagem e folga do sensor (ex.: rotação).' :
        f === 7 ? ' Verifique mecanicamente o atuador/válvula e a regulagem.' :
        [9, 19].includes(f) ? ' Verifique a rede CAN e o módulo que envia a informação.' : '';
      out.querySelector('span').textContent = row[1] + '. ' + row[2] + tip;
      root.querySelector(`.fmi[data-fmi="${f}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#fmi', root).addEventListener('input', go);
    $('#spn', root).addEventListener('input', go);
    $('#spnSearch', root).addEventListener('click', () => opts.onSearch?.('spn ' + $('#spn', root).value.replace(/\D/g, '')));
    $('#fmiGrid', root).addEventListener('click', (e) => { const r = e.target.closest('.fmi'); if (r) { $('#fmi', root).value = r.dataset.fmi; go(); } });
  }
  // CAN
  if ($('#canR', root)) {
    $('#canR', root).addEventListener('input', (e) => {
      const r = num(e.target.value), out = $('#canOut', root);
      let cls = '', t = '—', s = 'Duas terminações de 120 Ω em paralelo resultam em ~60 Ω.';
      if (Number.isFinite(r)) {
        if (r < 3) { cls = 'bad'; t = 'Curto entre CAN-H e CAN-L'; s = 'Procure fio prensado/derretido ou módulo em curto (desconecte módulos um a um).'; }
        else if (r < 50) { cls = 'bad'; t = 'Resistência baixa demais'; s = 'Terminação a mais ou módulo com resistor interno indevido na rede.'; }
        else if (r <= 70) { cls = 'ok'; t = 'Rede OK (duas terminações)'; s = 'Valor esperado. Se ainda houver falha de comunicação, verifique tensões e conectores.'; }
        else if (r < 100) { cls = ''; t = 'Fora do esperado'; s = 'Possível mau contato/oxidação em um dos terminadores ou conectores.'; }
        else if (r <= 140) { cls = 'bad'; t = 'Uma terminação faltando ou fio rompido'; s = 'Só um resistor de 120 Ω está na medição: procure o trecho aberto ou o terminador ausente.'; }
        else { cls = 'bad'; t = 'Rede aberta'; s = 'Nenhuma terminação medida: fio rompido perto da tomada ou ponto de medição errado.'; }
      }
      out.className = 'result ' + cls; out.querySelector('b').textContent = t; out.querySelector('span').textContent = s;
    });
  }
}
