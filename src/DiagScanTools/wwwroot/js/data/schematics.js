// Biblioteca de esquemas de referência desenhados no próprio app (SVG), com tabela de fios e roteiro de teste.
// São esquemas genéricos de funcionamento, válidos para a maioria das marcas — a pinagem exata de cada
// veículo está no esquema oficial do modelo (acervo).
import { norm } from './catalog.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- primitivas de desenho ----------
const T = (x, y, s, c = 'wl') => `<text x="${x}" y="${y}" class="${c}">${esc(s)}</text>`;
function B(x, y, w, h, title, sub = '', c = '') {
  const lines = sub ? sub.split('|') : [];
  const top = y + h / 2 - (lines.length * 13) / 2 + (lines.length ? -2 : 4);
  return `<g class="sb ${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>${T(x + w / 2, top, title, 'bt')}${lines.map((l, i) => T(x + w / 2, top + 15 + i * 13, l, 'bs')).join('')}</g>`;
}
const W = (pts, c) => `<polyline class="w ${c}" points="${pts}"/>`;
const D = (x, y) => `<circle class="dot" cx="${x}" cy="${y}" r="3.2"/>`;
const R = (x, y, label, vertical = false) => vertical
  ? `<g class="res"><rect x="${x - 7}" y="${y}" width="14" height="34" rx="2"/>${T(x + 12, y + 21, label, 'wl l')}</g>`
  : `<g class="res"><rect x="${x}" y="${y - 7}" width="34" height="14" rx="2"/>${T(x + 17, y - 12, label, 'wl c')}</g>`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

export const WIRE_LEGEND = {
  pos: 'Positivo (+24 V / +12 V)', gnd: 'Massa (31)', sig: 'Sinal de sensor', ref: 'Referência 5 V', pwm: 'Comando PWM da ECU',
  canh: 'CAN-H', canl: 'CAN-L', fluid: 'Combustível / ARLA (baixa pressão)', hp: 'Alta pressão', ret: 'Retorno', air: 'Ar comprimido', exh: 'Gases de escape',
};

// ---------- esquemas ----------
// pins: [ponto / fio, função, como medir]
const LIST = [
  {
    id: 'arla-scr', sys: 'arla', title: 'Sistema ARLA 32 / SCR', icon: 'drop',
    tags: 'arla scr adblue ureia denox denoxtronic dosador bomba arla sensor nox catalisador pos tratamento euro 5 p7 p8 reducao de potencia',
    summary: 'Como o ARLA sai do tanque, é pressurizado e dosado no escapamento, e quais sensores a ECU usa para corrigir a dosagem. Base: Bosch Denoxtronic 2.2 e similares (Scania, Mercedes BlueTec, VW/MAN, Iveco, Volvo, Ford/Cummins).',
    wires: ['canh', 'canl', 'pos', 'sig', 'pwm', 'fluid', 'ret', 'exh'],
    draw: () => svg(780, 430,
      W('40,118 760,118', 'exh') + T(48, 108, 'Escapamento (sentido dos gases →)') +
      B(250, 52, 120, 40, 'Sensor NOx', 'antes do SCR') + W('310,92 310,118', 'sig') +
      B(420, 52, 110, 40, 'Temp. gases', 'antes do SCR') + W('475,92 475,118', 'sig') +
      B(560, 92, 110, 52, 'Catalisador', 'SCR', 'hl') +
      B(660, 42, 110, 40, 'Sensor NOx', 'depois do SCR') + W('715,82 715,92', 'sig') +
      B(20, 190, 160, 120, 'ECU motor / DCU', 'controle do SCR|ou módulo ACM', 'ecu') +
      W('100,190 100,24 760,24', 'canh') + W('108,190 108,32 712,32', 'canl') + W('290,24 290,52', 'canh') + W('302,32 302,52', 'canl') + W('700,24 700,42', 'canh') + W('712,32 712,42', 'canl') + T(120, 18, 'Rede CAN dos sensores NOx') +
      B(390, 186, 110, 62, 'Dosador', 'injetor de ARLA') + W('445,186 445,118', 'fluid') +
      W('180,214 300,214 300,230 390,230', 'pwm') + T(200, 208, 'comando do dosador') +
      W('180,236 260,236 260,262 480,262 480,320', 'sig') + T(275, 256, 'bomba / pressão') +
      B(420, 320, 150, 80, 'Módulo bomba', 'bomba + sensor de pressão|válvula reversora + aquecedor') +
      B(200, 320, 160, 80, 'Tanque de ARLA', 'sensor de nível e temperatura|aquecimento por água') +
      W('180,280 220,280 220,320', 'sig') + T(186, 296, 'nível/temp') +
      W('360,348 420,348', 'fluid') + W('360,372 420,372', 'ret') + T(368, 342, 'sucção') + T(368, 392, 'retorno') +
      W('570,350 620,350 620,248 500,248 500,232', 'fluid') + T(626, 300, 'linha de pressão') +
      B(600, 360, 170, 54, 'Relés dos aquecedores', 'linhas aquecidas') + W('180,296 196,296 196,420 685,420 685,414', 'pos') +
      B(20, 340, 160, 56, 'Válvula de aquecimento', 'água do motor no tanque') + W('100,310 100,340', 'pwm')
    ),
    pins: [
      ['Sensor NOx (antes e depois)', '4 fios: +24 V, massa, CAN-H, CAN-L. O sensor só informa NOx depois de aquecido (alguns minutos com motor em temperatura).', 'Chave ligada: alimentação na faixa da bateria. Rede: CAN-H ≈ 2,6 V e CAN-L ≈ 2,4 V. Falha "sem comunicação" costuma ser alimentação/fusível ou conector oxidado.'],
      ['Dosador (injetor de ARLA)', '2 fios: comando da ECU (pulsos).', 'Resistência da bobina (compare com o manual). Teste de dosagem pelo scanner com proveta: volume medido × esperado. Bico cristalizado = dosagem baixa.'],
      ['Módulo bomba', 'Alimentação, massa, comando do motor da bomba, sensor de pressão (5 V, sinal, massa), válvula reversora, aquecedor.', 'Pressão de trabalho pelo scanner (Denoxtronic 2.2: em torno de 9 bar). Sem pressão: filtro, sucção entupida/cristalizada, bomba, válvula reversora.'],
      ['Sensor do tanque', 'Nível (boia/resistivo ou ultrassônico) + temperatura (NTC); alguns incluem sensor de qualidade.', 'Compare nível e temperatura no scanner com o real. NTC: resistência cai com o aumento de temperatura.'],
      ['Aquecedores das linhas', 'Resistências comandadas por relés (abaixo de ~-5 °C).', 'Resistência de cada linha (baixa, poucos ohms) e acionamento dos relés pelo scanner.'],
      ['Temperatura dos gases', '2 fios (termorresistência).', 'Resistência a frio e plausibilidade com motor quente. Dosagem só começa acima de ~200 °C.'],
      ['ARLA 32', 'Solução de ureia 32,5 %.', 'Refratômetro: 31,8 a 33,2 %. Fora disso: drenar, lavar e reabastecer.'],
    ],
    steps: [
      'Leia os códigos e anote os congelados (freeze frame); a redução de potência por SCR costuma ter contagem de horas.',
      'Confira qualidade e nível do ARLA (refratômetro) e se há cristais no tanque, filtro do módulo e dosador.',
      'Verifique alimentação e massa do módulo bomba, sensores NOx e relés (fusíveis, conectores, chicote no escapamento).',
      'Pelo scanner: teste de pressão do módulo bomba e teste de dosagem com proveta.',
      'Compare os sensores NOx: com dosagem correta, o NOx depois do SCR deve ser bem menor que o de antes.',
      'Apague os códigos, rode o veículo em temperatura e confirme que a falha não volta.',
    ],
  },
  {
    id: 'common-rail', sys: 'injecao', title: 'Injeção common rail', icon: 'fuel',
    tags: 'common rail injecao eletronica bomba alta pressao rail sensor pressao valvula reguladora mprop imv vcv injetor bico cp3 cp1 sensor rotacao fase sincronismo',
    summary: 'Circuito de combustível e elétrico do common rail (Bosch, Delphi, Denso): bomba de alta com válvula reguladora, rail com sensor de pressão e injetores comandados pela ECU.',
    wires: ['fluid', 'hp', 'ret', 'ref', 'sig', 'gnd', 'pwm'],
    draw: () => svg(780, 440,
      B(20, 40, 160, 150, 'ECU do motor', 'EDC / DCM / Denso', 'ecu') +
      B(300, 150, 440, 40, 'Rail (tubo distribuidor)', '', 'hl') +
      B(290, 70, 150, 44, 'Válvula limitadora', 'alívio de pressão') + W('365,114 365,150', 'hp') +
      B(620, 70, 140, 44, 'Sensor de pressão', 'do rail') + W('690,114 690,150', 'sig') +
      W('180,56 640,56 640,70', 'ref') + W('180,64 690,64 690,70', 'sig') + W('180,72 740,72 740,70', 'gnd') + T(470, 50, '5 V · sinal · massa') +
      [0, 1, 2, 3].map((i) => { const x = 330 + i * 110; return B(x, 232, 80, 36, 'Injetor ' + (i + 1)) + W(`${x + 25},190 ${x + 25},232`, 'hp') + W(`${x + 55},214 ${x + 55},232`, 'pwm'); }).join('') +
      W('180,150 230,150 230,214 715,214', 'pwm') + T(236, 208, 'comando dos injetores') +
      B(330, 320, 170, 90, 'Bomba de alta', 'CP1H / CP3 / CP4|+ bomba de transferência', 'hl') + W('420,320 420,190', 'hp') + T(426, 300, 'alta pressão') +
      B(196, 340, 120, 44, 'Válvula reguladora', 'MPROP / IMV / VCV') + W('316,362 330,362', 'pwm') + W('180,180 200,180 200,340', 'pwm') +
      B(540, 335, 90, 50, 'Filtro', 'separa água') + B(660, 330, 100, 60, 'Tanque') + W('660,360 630,360', 'fluid') + W('540,360 500,360', 'fluid') + T(560, 328, 'alimentação') +
      W('290,92 262,92 262,430 710,430 710,390', 'ret') + T(300, 424, 'retorno ao tanque') +
      B(20, 240, 78, 46, 'Rotação', 'virabrequim') + B(104, 240, 78, 46, 'Fase', 'comando') + W('59,190 59,240', 'sig') + W('143,190 143,240', 'sig')
    ),
    pins: [
      ['Sensor de pressão do rail', '3 fios: 5 V de referência, sinal e massa.', 'Com motor parado e sem pressão, sinal ≈ 0,5 V; sobe com a pressão até ~4,5 V. Compare a pressão real × especificada no scanner.'],
      ['Válvula reguladora (MPROP/IMV/VCV)', '2 fios: alimentação + comando PWM da ECU.', 'Resistência da bobina (alguns ohms, ver manual). Válvula travada = pressão alta ou baixa sem controle; sujeira/limalha é causa comum.'],
      ['Injetores', '2 fios cada; a ECU aplica pulsos de alta tensão.', 'Nunca teste com caneta/lâmpada. Resistência baixa (geralmente menor que 1 Ω nos solenoides; compare entre cilindros). Teste de retorno (débito) e de balanço/compressão pelo scanner. Após troca, grave o código de correção (IMA/QR) quando exigido.'],
      ['Sensor de rotação e fase', 'Indutivo (2 fios) ou Hall (3 fios).', 'Indutivo: resistência típica 0,5–2 kΩ e tensão CA na partida. Hall: 5 V/12 V de alimentação e sinal pulsando. Folga e limpeza da roda fônica.'],
      ['Baixa pressão', 'Sucção e filtro.', 'Vácuo/pressão da alimentação; ar no sistema é causa clássica de falha de partida.'],
    ],
    steps: [
      'Motor não pega: veja pelo scanner a pressão do rail na partida e se a ECU vê rotação (sensor de rotação/fase).',
      'Pressão baixa: filtro, ar na alimentação, retorno excessivo dos injetores (teste de retorno), válvula limitadora vazando, bomba gasta.',
      'Pressão instável: válvula reguladora suja, sensor de pressão com sinal falho (confira 5 V e massa).',
      'Fumaça/falha em um cilindro: teste de balanço/contribuição e troca cruzada de injetores.',
    ],
  },
  {
    id: 'can-j1939', sys: 'eletrica', title: 'Rede CAN / J1939', icon: 'network',
    tags: 'can j1939 rede comunicacao barramento terminacao resistor 120 60 ohm can h can l modulo sem comunicacao u0100 erro de rede',
    summary: 'Como os módulos conversam pela rede CAN (SAE J1939) e como medir a rede com multímetro: terminação de 120 Ω nas pontas, tensões de CAN-H/CAN-L e defeitos típicos.',
    wires: ['canh', 'canl'],
    draw: () => svg(780, 330,
      W('40,170 740,170', 'canh') + W('40,190 740,190', 'canl') + T(50, 160, 'CAN-H') + T(50, 210, 'CAN-L') +
      R(28, 163, '120 Ω', true) + T(10, 240, 'terminação', 'wl') + R(752, 163, '', true) + T(700, 240, '120 Ω · terminação') +
      [['ECU motor', 120], ['Câmbio (TCU)', 260], ['Painel', 400], ['ABS / EBS', 540]].map(([n, x]) => B(x - 50, 60, 120, 46, n, '', 'ecu') + W(`${x},106 ${x},170`, 'canh') + W(`${x + 12},106 ${x + 12},190`, 'canl') + D(x, 170) + D(x + 12, 190)).join('') +
      [['Tacógrafo', 190], ['Módulo veículo', 330], ['Conector diag.', 470]].map(([n, x]) => B(x - 50, 250, 120, 46, n) + W(`${x},250 ${x},170`, 'canh') + W(`${x + 12},250 ${x + 12},190`, 'canl') + D(x, 170) + D(x + 12, 190)).join('') +
      T(600, 290, 'Os módulos ficam em paralelo;') + T(600, 304, 'só as duas pontas têm 120 Ω.')
    ),
    pins: [
      ['Resistência entre CAN-H e CAN-L', 'Bateria desligada (chave geral aberta), medir no conector de diagnóstico.', '≈ 60 Ω: normal (dois resistores de 120 Ω). ≈ 120 Ω: falta uma terminação (fio rompido ou módulo da ponta desligado). ≈ 40 Ω: terminação a mais. ≈ 0 Ω: CAN-H e CAN-L em curto.'],
      ['Tensão CAN-H', 'Chave ligada, em relação à massa.', '≈ 2,5 a 3,0 V no multímetro (média com a rede ativa).'],
      ['Tensão CAN-L', 'Chave ligada, em relação à massa.', '≈ 2,0 a 2,5 V. A soma de CAN-H + CAN-L fica perto de 5 V.'],
      ['Curto ao positivo / massa', 'Medir cada fio contra massa e contra +24 V com bateria desligada.', 'Não deve haver continuidade. Um módulo em curto derruba a rede: desconecte um por um até a rede voltar.'],
      ['Fios', 'Par trançado, geralmente amarelo (H) e verde (L).', 'Emendas sem trança, chicote raspado em chassi e conectores oxidados são as causas mais comuns.'],
    ],
    steps: [
      'Veja quais módulos o scanner enxerga: se nenhum responde, comece pelo conector de diagnóstico (alimentação no pino de +24 V e massa).',
      'Bateria desligada: meça a resistência CAN-H × CAN-L (esperado ≈ 60 Ω).',
      'Chave ligada: meça as tensões de CAN-H e CAN-L em relação à massa.',
      'Com curto, desconecte os módulos um a um até a rede voltar ao normal.',
      'Confira alimentação e massa do módulo que não comunica antes de condená-lo.',
    ],
  },
  {
    id: 'conector-diagnostico', sys: 'eletrica', title: 'Conectores de diagnóstico (16 pinos e 9 pinos)', icon: 'plug',
    tags: 'conector diagnostico obd obd2 16 pinos 9 pinos deutsch j1939 j1962 scanner pinagem k line can tomada diagnostico sem comunicacao',
    summary: 'Pinagem do conector OBD de 16 pinos (SAE J1962, usado nos caminhões modernos) e do conector Deutsch de 9 pinos (SAE J1939, comum em máquinas e caminhões americanos).',
    wires: [],
    draw: () => {
      const pinsTop = [1, 2, 3, 4, 5, 6, 7, 8], pinsBot = [9, 10, 11, 12, 13, 14, 15, 16];
      const used = { 4: 'gnd', 5: 'gnd', 6: 'canh', 14: 'canl', 16: 'pos', 7: 'sig', 15: 'sig' };
      const pin = (n, x, y) => `<g class="pin ${used[n] || ''}"><circle cx="${x}" cy="${y}" r="13"/>${T(x, y + 4, String(n), 'pn')}</g>`;
      const deutsch = [['A', 'Massa', 'gnd'], ['B', '+ Bateria', 'pos'], ['C', 'CAN-H (J1939)', 'canh'], ['D', 'CAN-L (J1939)', 'canl'], ['E', 'Malha (CAN)', ''], ['F', 'J1708 +', 'sig'], ['G', 'J1708 −', 'sig'], ['H', 'CAN 2-H (OEM)', 'canh'], ['J', 'CAN 2-L (OEM)', 'canl']];
      return svg(780, 300,
        T(40, 30, 'OBD 16 pinos (J1962) — vista da face do conector do veículo', 'bt l') +
        `<path class="conn" d="M40 50 H400 L380 170 H60 Z"/>` +
        pinsTop.map((n, i) => pin(n, 80 + i * 42, 85)).join('') + pinsBot.map((n, i) => pin(n, 90 + i * 40, 135)).join('') +
        T(40, 200, '4/5 massa · 6 CAN-H · 14 CAN-L · 16 +bateria', 'wl l') + T(40, 216, '7/15 linha K/L (sistemas antigos) · demais: uso do fabricante', 'wl l') +
        T(450, 30, 'Deutsch 9 pinos (J1939)', 'bt l') +
        deutsch.map(([p, f, c], i) => `<g class="pin ${c}"><circle cx="470" cy="${58 + i * 26}" r="11"/>${T(470, 62 + i * 26, p, 'pn')}</g>${T(492, 62 + i * 26, f, 'wl l')}`).join('') +
        T(450, 296, 'Conector verde (Type II): 250 e 500 kbit/s · Type I: só 250 kbit/s', 'wl l')
      );
    },
    pins: [
      ['OBD 16 – pino 16', '+ bateria (12 ou 24 V) direto.', 'Sem tensão aqui o scanner não liga: confira o fusível do conector de diagnóstico.'],
      ['OBD 16 – pinos 4 e 5', 'Massa de chassi (4) e massa de sinal (5).', 'Continuidade com a massa; queda de tensão menor que 0,2 V.'],
      ['OBD 16 – pinos 6 e 14', 'CAN-H (6) e CAN-L (14).', '≈ 60 Ω entre 6 e 14 com bateria desligada.'],
      ['OBD 16 – pinos 7 e 15', 'Linha K e L (ISO 9141 / KWP2000).', 'Usados por módulos antigos ou de carroceria.'],
      ['OBD 16 – demais pinos', 'Livres para o fabricante (outras redes CAN, J1708, programação).', 'Consulte o esquema do veículo: Scania, Volvo, MB, DAF e MAN usam pinos extras para outras redes.'],
      ['Deutsch 9 – A e B', 'Massa (A) e + bateria (B).', 'Tensão da bateria entre A e B com chave geral ligada.'],
      ['Deutsch 9 – C e D', 'CAN-H (C) e CAN-L (D) da rede J1939.', '≈ 60 Ω entre C e D com bateria desligada.'],
      ['Deutsch 9 – F e G', 'J1708/J1587 (rede antiga, ex.: Volvo, Cat, Cummins antigos).', '—'],
    ],
    steps: [
      'Scanner não liga: meça + bateria e massa no conector (pinos 16 e 4/5 ou B e A).',
      'Scanner liga mas não comunica: meça ≈ 60 Ω entre CAN-H e CAN-L e confira a rede (esquema Rede CAN).',
      'Confira se o protocolo/fabricante selecionado no scanner corresponde ao veículo.',
    ],
  },
  {
    id: 'sensores', sys: 'eletrica', title: 'Sensores: como ligam e como medir', icon: 'thermo',
    tags: 'sensor ntc temperatura pressao hall indutivo rotacao velocidade 5v referencia sinal massa medir multimetro resistencia tensao sensor de posicao pedal acelerador',
    summary: 'Os quatro tipos de sensor mais comuns na linha diesel e o que medir em cada fio: NTC de temperatura, sensores de 3 fios (pressão, posição, pedal), Hall e indutivo.',
    wires: ['ref', 'sig', 'gnd', 'pos'],
    draw: () => {
      const panel = (x, y, title, body) => `<g><rect class="panel" x="${x}" y="${y}" width="370" height="185" rx="12"/>${T(x + 14, y + 24, title, 'bt l')}${body}</g>`;
      return svg(780, 400,
        panel(10, 10, 'NTC (temperatura) – 2 fios',
          B(30, 60, 110, 90, 'ECU', '5 V via resistor|interno', 'ecu') + B(250, 70, 110, 70, 'Sensor', 'NTC') +
          W('140,85 250,85', 'sig') + W('140,125 250,125', 'gnd') + T(150, 80, 'sinal (0,5–4,5 V)') + T(150, 145, 'massa do sensor')) +
        panel(400, 10, 'Pressão / posição / pedal – 3 fios',
          B(420, 60, 110, 100, 'ECU', '', 'ecu') + B(640, 70, 120, 80, 'Sensor', 'ativo') +
          W('530,80 640,80', 'ref') + W('530,110 640,110', 'sig') + W('530,140 640,140', 'gnd') + T(540, 75, '5 V referência') + T(540, 105, 'sinal 0,5–4,5 V') + T(540, 156, 'massa')) +
        panel(10, 205, 'Hall (rotação/velocidade) – 3 fios',
          B(30, 255, 110, 100, 'ECU', '', 'ecu') + B(250, 265, 110, 80, 'Sensor', 'Hall') +
          W('140,275 250,275', 'pos') + W('140,305 250,305', 'sig') + W('140,335 250,335', 'gnd') + T(150, 270, 'alimentação 5/12 V') + T(150, 300, 'pulsos 0–5 V') + T(150, 350, 'massa')) +
        panel(400, 205, 'Indutivo (rotação, ABS) – 2 fios',
          B(420, 255, 110, 100, 'ECU', '', 'ecu') + B(640, 265, 120, 80, 'Sensor', 'bobina + ímã') +
          W('530,285 640,285', 'sig') + W('530,325 640,325', 'sig') + T(540, 280, 'tensão CA gerada') + T(540, 345, 'sem alimentação'))
      );
    },
    pins: [
      ['NTC – temperatura', '2 fios: sinal e massa. A ECU alimenta por um resistor interno.', 'Conector solto, chave ligada: ≈ 5 V no fio de sinal. Resistência cai com o calor (ex.: alguns kΩ a 20 °C, poucas centenas de Ω a 80–90 °C — veja a tabela do sensor). Sensor em curto = temperatura muito alta; aberto = muito baixa.'],
      ['3 fios – pressão, posição, pedal', 'Referência 5 V, sinal e massa.', 'Referência 4,9–5,1 V. Sinal entre 0,5 e 4,5 V acompanhando a grandeza. Um curto na referência derruba todos os sensores ligados a ela (vários códigos juntos).'],
      ['Hall – 3 fios', 'Alimentação, sinal (onda quadrada) e massa.', 'Com o motor girando, o sinal alterna 0 V / 5 V (média ~2,5 V no multímetro). Use osciloscópio quando possível.'],
      ['Indutivo – 2 fios', 'Bobina com ímã: gera tensão alternada ao passar a roda fônica.', 'Resistência típica 0,5 a 2,5 kΩ (ABS ≈ 1–2,5 kΩ). Tensão CA aumenta com a rotação (centenas de mV na partida). Folga ao alvo é crítica.'],
    ],
    steps: [
      'Antes de trocar o sensor: confira alimentação/referência e massa no conector com chave ligada.',
      'Com o conector desligado, meça continuidade de cada fio até a ECU (resistência menor que 1 Ω).',
      'Compare o valor lido no scanner com o valor real (termômetro, manômetro).',
      'Vários sensores de 5 V com falha ao mesmo tempo: procure curto na linha de referência.',
    ],
  },
  {
    id: 'partida-carga', sys: 'eletrica', title: 'Partida e carga (24 V)', icon: 'bolt',
    tags: 'partida carga bateria alternador motor de partida arranque rele partida chave geral 24v 12v d+ b+ w luz bateria nao carrega nao pega queda de tensao',
    summary: 'Duas baterias de 12 V em série, chave geral, chave de ignição (terminais 30/15/50), relé de partida, motor de partida e alternador (B+, D+, W).',
    wires: ['pos', 'gnd', 'sig'],
    draw: () => svg(780, 410,
      B(20, 40, 90, 60, 'Bateria 1', '12 V') + B(20, 140, 90, 60, 'Bateria 2', '12 V') + W('65,100 65,140', 'pos') + T(72, 124, 'série') +
      W('110,70 160,70', 'pos') + B(160, 45, 110, 50, 'Chave geral') +
      W('270,70 770,70', 'pos') + T(290, 62, '30 (+24 V permanente)') + D(360, 70) + D(560, 70) + D(710, 70) +
      B(300, 120, 120, 60, 'Chave de ignição', '30 · 15 · 50') + W('360,70 360,120', 'pos') +
      W('420,140 470,140', 'pos') + T(432, 134, '15') +
      B(470, 112, 130, 52, 'Painel', 'lâmpada de carga') +
      W('600,138 625,138 625,214 650,214', 'sig') + T(630, 232, 'D+') +
      B(650, 180, 120, 80, 'Alternador', 'B+ · D+ · W') + W('710,70 710,180', 'pos') + T(716, 120, 'B+') +
      W('360,180 360,240', 'sig') + T(366, 214, '50 (partida)') +
      B(300, 240, 120, 50, 'Relé de partida') + W('420,265 500,265 500,300', 'sig') + T(426, 258, '50 do motor') +
      B(440, 300, 150, 70, 'Motor de partida', '30 · 50 · 31') + W('560,70 560,300', 'pos') + T(566, 200, 'cabo grosso (30)') +
      W('65,200 65,395 515,395 515,370', 'gnd') + W('710,260 710,395 515,395', 'gnd') + T(80, 388, 'massa (31): bateria, chassi, motor e alternador')
    ),
    pins: [
      ['Baterias', '2 × 12 V em série = 24 V.', 'Repouso (motor desligado há horas): ≈ 25,2–25,6 V com carga total. Cada bateria deve ter o mesmo valor (diferença indica bateria fraca).'],
      ['Carga do alternador', 'B+ (saída), D+ (excitação/lâmpada), W (sinal de rotação para tacógrafo/painel).', 'Motor acelerado: 27,6–28,6 V nas baterias. Acima de ~29 V: regulador com defeito.'],
      ['Queda de tensão na partida', 'Medir durante a partida entre o borne da bateria e o terminal 30 do motor de partida (e entre as massas).', 'Até ~0,5 V em cada lado. Mais que isso: cabo, terminal ou chave geral com mau contato.'],
      ['Terminal 50', 'Comando do solenoide do motor de partida (via relé).', 'Na partida deve chegar a tensão da bateria. Sem 50: chave, relé, intertravamento (neutro, embreagem, imobilizador).'],
      ['Tensão mínima na partida', 'Medida nas baterias.', 'Não deve cair abaixo de ~18–20 V (24 V). Queda maior: baterias fracas ou motor de partida em curto/travado.'],
    ],
    steps: [
      'Meça as baterias em repouso e com a partida acionada.',
      'Faça a queda de tensão no positivo e na massa durante a partida.',
      'Confira o sinal 50 chegando no motor de partida.',
      'Com motor funcionando, meça a carga em marcha lenta e acelerado e veja se a luz de carga apaga (D+).',
    ],
  },
  {
    id: 'alimentacao-modulo', sys: 'eletrica', title: 'Alimentação e massa de módulos (ECU)', icon: 'gauge',
    tags: 'alimentacao modulo ecu 30 15 31 massa fusivel rele queda de tensao modulo nao liga sem comunicacao reset ecu',
    summary: 'Todo módulo precisa de positivo permanente (30), pós-chave (15) e massa (31) firmes. A forma certa de testar é pela queda de tensão com carga, não só pela continuidade.',
    wires: ['pos', 'gnd', 'sig'],
    draw: () => svg(780, 330,
      B(20, 120, 100, 70, 'Baterias', '24 V') + W('120,140 200,140', 'pos') + R(200, 140, 'fusível 30') + W('234,140 520,140', 'pos') + T(300, 132, '30 permanente') + T(486, 162, '') +
      B(200, 40, 110, 46, 'Chave 15', '') + W('160,140 160,63 200,63', 'pos') + W('310,63 360,63', 'pos') + R(360, 63, 'fusível 15') + W('394,63 480,63 480,170 520,170', 'pos') + T(486, 110, '15 pós-chave') +
      B(520, 110, 180, 120, 'Módulo / ECU', '30 · 15 · 31', 'ecu') +
      W('610,230 610,290 70,290 70,190', 'gnd') + T(300, 284, '31 massa (ponto no chassi/motor)') +
      `<g class="probe">${T(250, 110, 'V1: queda no positivo (≤ 0,3 V)', 'wl hlt')}${T(250, 316, 'V2: queda na massa (≤ 0,2 V)', 'wl hlt')}</g>` +
      W('700,170 760,170', 'sig') + T(705, 162, 'CAN / sinais')
    ),
    pins: [
      ['30 – positivo permanente', 'Direto da bateria via fusível; mantém memória do módulo.', 'Tensão da bateria mesmo com chave desligada.'],
      ['15 – pós-chave', 'Acorda o módulo quando a chave é ligada.', 'Tensão da bateria só com chave ligada.'],
      ['31 – massa', 'Ponto de massa no chassi, motor ou barramento de massa.', 'Meça queda de tensão com o circuito funcionando: entre a massa do módulo e o negativo da bateria (≤ 0,2 V).'],
      ['Queda de tensão no positivo', 'Entre o + da bateria e o pino 30/15 do módulo, com o módulo ligado.', 'Até ~0,3 V. Mais que isso: fusível/relé/conector com mau contato.'],
    ],
    steps: [
      'Antes de condenar um módulo, meça 30, 15 e 31 no conector dele (não no fusível).',
      'Use a queda de tensão com o circuito em funcionamento: continuidade com o multímetro não revela um fio "fio de cabelo".',
      'Limpe e reaperte pontos de massa; oxidação é a causa nº 1 de falhas intermitentes.',
    ],
  },
  {
    id: 'reboque-abs', sys: 'freios', title: 'Reboque: ABS/EBS (ISO 7638) e iluminação (ISO 1185)', icon: 'brake',
    tags: 'reboque carreta semirreboque abs ebs tebs iso 7638 7 pinos tomada iluminacao iso 1185 24n wabco knorr sensor roda modulador luz abs reboque randon bitrem',
    summary: 'Ligação elétrica entre cavalo e reboque: conector de 7 pinos do ABS/EBS (ISO 7638) e tomada de iluminação de 7 pinos (ISO 1185, 24N). Inclui o circuito do ABS do reboque.',
    wires: ['pos', 'gnd', 'canh', 'canl', 'sig', 'air'],
    draw: () => {
      const strip = (x, title, rows) => T(x, 28, title, 'bt l') + rows.map(([p, f, c], i) => `<g class="pin ${c}"><circle cx="${x + 14}" cy="${54 + i * 28}" r="12"/>${T(x + 14, 58 + i * 28, p, 'pn')}</g>${T(x + 34, 58 + i * 28, f, 'wl l')}`).join('');
      return svg(780, 380,
        strip(20, 'ISO 7638 – ABS/EBS (7 pinos)', [['1', '+24 V válvulas', 'pos'], ['2', '+24 V eletrônica', 'pos'], ['3', 'Massa eletrônica', 'gnd'], ['4', 'Massa válvulas', 'gnd'], ['5', 'Lâmpada de aviso', 'sig'], ['6', 'CAN-H (ISO 11992)', 'canh'], ['7', 'CAN-L (ISO 11992)', 'canl']]) +
        strip(270, 'ISO 1185 (24N) – iluminação', [['1', '31 massa', 'gnd'], ['2', '58L lanterna esquerda', 'sig'], ['3', 'L seta esquerda', 'sig'], ['4', '54 luz de freio', 'sig'], ['5', 'R seta direita', 'sig'], ['6', '58R lanterna direita', 'sig'], ['7', '54G freio do reboque', 'sig']]) +
        B(540, 40, 220, 60, 'Módulo ABS/EBS do reboque', 'TEBS / VCS', 'ecu') +
        B(540, 140, 100, 44, 'Sensor roda', 'esquerdo') + B(660, 140, 100, 44, 'Sensor roda', 'direito') + W('590,100 590,140', 'sig') + W('710,100 710,140', 'sig') +
        B(540, 230, 220, 50, 'Moduladores / válvula relé', '') + W('650,100 650,230', 'sig') +
        W('560,330 760,330', 'air') + T(560, 320, 'linha de serviço (amarela) e emergência (vermelha)') + W('650,280 650,330', 'air')
      );
    },
    pins: [
      ['ISO 7638 pino 1 e 2', '+24 V das válvulas (1) e da eletrônica (2), com fusíveis próprios no cavalo.', 'Chave ligada: 24 V entre 1–4 e 2–3 no conector do cavalo.'],
      ['ISO 7638 pino 5', 'Lâmpada de aviso do ABS do reboque no painel.', 'Lâmpada acesa com o veículo em movimento = falha registrada no módulo do reboque.'],
      ['ISO 7638 pinos 6 e 7', 'CAN cavalo–reboque (ISO 11992). Reboques só ABS podem não usar.', 'Usado pelo EBS para comandar a frenagem do reboque.'],
      ['Sensores de roda do reboque', 'Indutivos de 2 fios.', 'Resistência ≈ 1–2,5 kΩ; tensão CA ao girar a roda (≥ 0,2 V a ~30 rpm). Ajuste empurrando o sensor contra a roda dentada.'],
      ['ISO 1185 (24N)', 'Iluminação do reboque.', 'Com a função acionada, 24 V no pino correspondente em relação ao pino 1 (massa). Massa ruim = luzes fracas ou acendendo juntas.'],
    ],
    steps: [
      'Luz do ABS do reboque acesa: confira 24 V e massas no ISO 7638 do cavalo e no cabo espiral.',
      'Leia o módulo do reboque (porta de diagnóstico do reboque ou pelo cavalo) e veja qual sensor/modulador está em falha.',
      'Meça resistência e sinal dos sensores e o ajuste à roda dentada.',
      'Iluminação: meça cada pino da tomada 24N com a função acionada e a massa (pino 1).',
    ],
  },
];

export const SCHEMATICS = LIST.map((s) => ({ ...s, hay: norm(s.title + ' ' + s.tags + ' ' + s.summary) }));
export const schematicById = (id) => SCHEMATICS.find((s) => s.id === id);

/** Esquemas de referência que combinam com uma busca (sistema detectado ou palavras). */
export function schematicsFor(terms, sys) {
  const bySys = sys && sys !== 'eletrica' ? SCHEMATICS.filter((s) => s.sys === sys) : [];
  if (bySys.length) return bySys;
  const words = terms.filter((t) => t.length > 2);
  return SCHEMATICS.map((s) => [words.filter((t) => s.hay.includes(t)).length + (s.sys === sys ? 0.5 : 0), s])
    .filter(([n]) => n >= 1).sort((a, b) => b[0] - a[0]).map(([, s]) => s);
}
