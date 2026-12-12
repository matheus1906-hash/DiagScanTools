// Fichas técnicas do Diag Scan Tools: escritas só com dados de fontes oficiais, cada uma com a lista de fontes.
// Valores copiados dos documentos originais (resoluções, normas e cartilhas). Revisão indicada em cada ficha.
// Estrutura: { id, cod, titulo, sub, icon, cor, rev, tags, resumo, secoes: [{ h, p?, itens?, tabela?: { cab, linhas, notas? }, alerta? }], fontes: [[nome, url]] }

export const FICHAS = [
  {
    id: 'arla32', cod: 'DST-FT-001', titulo: 'ARLA 32 — especificação, fiscalização e OBD', sub: 'Agente Redutor Líquido de NOx Automotivo (AdBlue / DEF)',
    icon: 'drop', cor: '#38BDF8', rev: '12/2026', tags: 'arla arla32 adblue def ureia scr refratometro limitador torque lim obd p7 p8 multa fiscalizacao',
    resumo: 'O que é o ARLA 32, a concentração aceita na venda e na fiscalização, como é feito o teste em campo, quando o limitador de torque entra e quais são as penalidades.',
    secoes: [
      { h: 'Definição', itens: [
        'Solução aquosa de ureia técnica de alta pureza a 32,5% em água desmineralizada, conforme ABNT NBR ISO 22241.',
        'Usado nos motores diesel com catalisador SCR (Redução Catalítica Seletiva): é injetado no escapamento antes do SCR, vira amônia e reage com o NOx, gerando nitrogênio e vapor d’água.',
        'Não é combustível nem aditivo de combustível: vai em tanque próprio, identificado. Nunca misture com diesel nem abasteça o tanque de ARLA com diesel.',
        'Transparente, não tóxico, não inflamável e não explosivo; classificado como risco mínimo no transporte.',
        'Vendido em embalagens padronizadas de 10, 20, 200 ou 1.000 litros, ou a granel, sempre indicando conformidade com a NBR ISO 22241 e certificação do Inmetro (Portaria Inmetro nº 139, de 21/03/2011).',
      ] },
      { h: 'Concentração de ureia aceita', tabela: {
        cab: ['Situação', 'Limite inferior', 'Limite superior', 'Referência'],
        linhas: [
          ['Comercialização (produto novo)', '31,8%', '33,2%', 'NBR ISO 22241'],
          ['Fiscalização no veículo (tolerância adicional)', '30,0%', '35,0%', 'Cartilha ARLA 32 — IBAMA/AEA'],
          ['Valor nominal', '32,5%', '', 'NBR ISO 22241'],
        ],
        notas: ['Abaixo do especificado indica diluição; acima indica evaporação da água por baixa utilização do reagente — os dois casos são passíveis de autuação.'],
      } },
      { h: 'Teste em campo', itens: [
        'Concentração: refratômetro digital próprio para ARLA 32 — algumas gotas no prisma e a leitura da concentração de ureia sai em segundos.',
        'Adulteração (ureia agrícola/industrial ou água de torneira): reagente Negro de Eriocromo T, que identifica minerais não permitidos pela especificação.',
      ] },
      { h: 'OBD, LIM e limitador de torque (fase P7)', itens: [
        'Toda falha do OBD acende a LIM (Lâmpada Indicadora de Mau funcionamento) no painel.',
        'Se nenhum reparo for feito em até 48 h de funcionamento do motor com a LIM acesa, o limitador de torque é ativado, reduzindo em até 40% o torque máximo (quando o limite legal de NOx é ultrapassado).',
        'Tanque de ARLA vazio, ou NOx acima do limite sem falha específica identificada (tentativa de burla): o limitador entra sem contagem de tempo.',
        'Falhas confirmadas ficam gravadas na memória do veículo por 9.600 h ou 400 dias, sem possibilidade de apagar.',
        'No conector de diagnóstico: falha ativa = LIM piscando; falha pendente = LIM acesa contínua; falhas inativas ficam na memória não apagável.',
      ] },
      { h: 'Consequências do ARLA fora da especificação', itens: [
        'Sem ARLA ou com ARLA fora da norma, o NOx do motor pode subir até 5 vezes.',
        'Impurezas de água ou ureia inadequadas formam depósitos no injetor (dosador) de ARLA e no catalisador SCR, podendo exigir a troca dos dois.',
        'Aumento de consumo, perda de desempenho e acendimento da LIM.',
      ] },
      { h: 'Penalidades', alerta: true, itens: [
        'Decreto Federal nº 6.514/2008, artigos 68 e 71: multa de R$ 10.000,00 por veículo em cada artigo; o veículo pode ser apreendido e só é liberado com a irregularidade corrigida.',
        'Código de Trânsito Brasileiro, art. 230, inciso IX: infração grave, 5 pontos na CNH.',
        'Todo o sistema de tratamento de gases, incluindo o ARLA 32, é equipamento obrigatório.',
      ] },
    ],
    fontes: [
      ['IBAMA / AEA — Cartilha de conscientização pública do uso do ARLA 32', 'https://www.gov.br/ibama/pt-br/assuntos/emissoes-e-residuos/emissoes/arquivos/cartilha-arla-32.pdf'],
      ['ABNT NBR ISO 22241 — ARLA 32 (requisitos de qualidade)', 'https://www.iso.org/standard/66408.html'],
    ],
  },
  {
    id: 'proconve-p8', cod: 'DST-FT-002', titulo: 'PROCONVE P8 (Euro VI) — limites e exigências', sub: 'Resolução CONAMA nº 490/2018 — veículos pesados de uso rodoviário',
    icon: 'gauge', cor: '#34D399', rev: '12/2026', tags: 'proconve p8 euro 6 euro vi conama 490 limites nox mp particulas whsc whtc wnte obd iupr arla dpf scr emissoes',
    resumo: 'Datas de vigência, limites máximos de emissão por ciclo de ensaio, fatores de deterioração, limites do OBD e regras do limitador de torque da fase P8.',
    secoes: [
      { h: 'Vigência (art. 1º)', tabela: {
        cab: ['A partir de', 'Aplica-se a'],
        linhas: [
          ['1º de janeiro de 2022', 'Homologação de novos modelos (que nunca obtiveram LCVM)'],
          ['1º de janeiro de 2023', 'Todos os demais veículos abrangidos pela Resolução'],
        ],
      } },
      { h: 'Limites máximos de emissão — Tabela 1 do Anexo', tabela: {
        cab: ['Ciclo', 'CO (mg/kWh)', 'THC (mg/kWh)', 'NMHC (mg/kWh)', 'CH4 (mg/kWh)', 'NOx (mg/kWh)', 'NH3 (ppm)', 'MP massa (mg/kWh)', 'NP número (#/kWh)'],
        linhas: [
          ['WHSC (diesel)', '1.500', '130', '—', '—', '400', '10', '10', '8,0 × 10¹¹'],
          ['WHTC (diesel)', '4.000', '160', '—', '—', '460', '10', '10', '6,0 × 10¹¹'],
          ['WHTC (ignição por centelha)', '4.000', '—', '160', '500', '460', '10', '10', '—'],
          ['OCE (WNTE) (diesel)', '2.000', '220', '—', '—', '600', '—', '16', '—'],
          ['CR / ISC (tráfego real e vida útil)', '6.000', '240', '240', '750', '690', '—', '—', '—'],
        ],
        notas: ['NH3: aplicável a veículos com pós-tratamento por agente redutor (ARLA 32) ou abastecidos a gás.', 'Métodos de ensaio conforme Regulamento UN ECE R49.06 (ciclos WHTC, WHSC e WNTE) — art. 8º.'],
      } },
      { h: 'Fatores de deterioração — Tabela 2', tabela: {
        cab: ['Ciclo', 'CO', 'THC', 'NMHC', 'CH4', 'NOx', 'NH3', 'MP', 'NP'],
        linhas: [['WHSC / WHTC', '1,3', '1,3', '1,4', '1,4', '1,15', '1,0', '1,05', '1,0']],
      } },
      { h: 'Limites do OBD — Tabela 3 (todos os pesados P8)', tabela: {
        cab: ['IUPR', 'MP (mg/kWh)', 'NOx (mg/kWh)', 'CDmin do reagente — NOx (mg/kWh)', 'Diferença de consumo de reagente', 'Injetores de combustível'],
        linhas: [['≥ 0,1', '25', '1.200', '460', '50%', 'Controlar (mau funcionamento)']],
        notas: ['IUPR: índice de desempenho em uso. CDmin: limite de NOx em função da concentração de ARLA 32. Diferença de consumo: diferença percentual entre o consumo médio de reagente e o exigido pelo sistema.', 'Requisitos de OBD dos Anexos 9A, 9B, 9C, 11 e 14 do UN ECE R49.06 e Anexo XIII da EC 582/2011 (art. 10). O fabricante deve fornecer na homologação a tabela de códigos de falha do OBD relacionados a emissões.'],
      } },
      { h: 'Limitador de torque e velocidade (art. 11)', itens: [
        'Só veículos de aplicação específica reconhecidos pelo Ibama (bombeiros, polícias, resgate, ambulâncias, transporte de presos e militares) podem ter o limitador de torque e velocidade desativado, com registro na LCVM.',
        'A desativação permanente só pode ser feita pelo fabricante do motor ou do veículo.',
        'Se o veículo deixar a aplicação específica, o proprietário fica responsável por reativar o limitador.',
        'O estado desativado fica registrado no OBD, disponível para inspeção e fiscalização.',
      ] },
      { h: 'Outras exigências', itens: [
        'Medição de emissões em tráfego real (PEMS) na homologação, com os limites da Tabela 1 (art. 12).',
        'Comprovação de emissões durante a vida útil (In-Service Conformity — ISC), com plano de reparo da frota se os limites não forem atendidos (arts. 13 e 15).',
        'Declaração obrigatória de CO2 e consumo de combustível em g/kWh (método balanço de carbono).',
        'Gases de cárter de motores turboalimentados podem ir para a atmosfera, desde que somados ao escapamento atendam à Tabela 1 (art. 2º, parágrafo único).',
      ] },
    ],
    fontes: [
      ['Resolução CONAMA nº 490, de 16/11/2018 — Fase PROCONVE P8', 'https://www.legisweb.com.br/legislacao/?id=369514'],
      ['ICCT — Atualização de política: PROCONVE P8', 'https://theicct.org/wp-content/uploads/2021/06/P8_emission_Brazil_policyupdate_20190227.pdf'],
    ],
  },
  {
    id: 'diesel-anp', cod: 'DST-FT-003', titulo: 'Óleo diesel S10 e S500 — especificação ANP', sub: 'Resolução ANP nº 968/2024 — Tabela 1 (óleos diesel A, B e C)',
    icon: 'fuel', cor: '#F2A93B', rev: '12/2026', tags: 'diesel s10 s500 anp 968 especificacao enxofre cetano agua biodiesel combustivel ponto de fulgor viscosidade lubricidade',
    resumo: 'Principais limites de qualidade do diesel rodoviário: enxofre, número de cetano, massa específica, água, contaminação, lubricidade e cor.',
    secoes: [
      { h: 'Principais características — Tabela 1', tabela: {
        cab: ['Característica', 'Unidade', 'S10', 'S500'],
        linhas: [
          ['Aspecto', '—', 'Homogêneo, límpido e isento de material particulado', 'Idem'],
          ['Cor', '—', 'Incolor a amarelada (diesel B S10 pode puxar para marrom/alaranjado pelo biodiesel)', 'Vermelho (com corante)'],
          ['Enxofre total, máx.', 'mg/kg', '10', '500'],
          ['Massa específica a 20 °C (diesel A e C)', 'kg/m³', '815,0 a 850,0', '815,0 a 865,0'],
          ['Ponto de fulgor, mín.', '°C', '38,0', '38,0'],
          ['Viscosidade a 40 °C', 'mm²/s', '2,0 a 4,5', '2,0 a 4,5'],
          ['Destilação — 85% recuperados, máx.', '°C', '—', '360,0 (A) / 370,0 (B)'],
          ['Destilação — 95% recuperados, máx.', '°C', '370,0', '—'],
          ['Número de cetano, mín.', '—', '48', '42'],
          ['Estabilidade à oxidação, máx.', 'mg/100 mL', '2,5', 'ver Resolução'],
          ['Teor de água, máx.', 'mg/kg', '200', '250'],
          ['Contaminação total, máx.', 'mg/kg', '24', 'ver Resolução'],
          ['Hidrocarbonetos policíclicos aromáticos, máx.', '% massa', '8,0', 'ver Resolução'],
          ['Lubricidade (HFRR), máx.', 'μm', '460', 'ver Resolução'],
          ['Condutividade elétrica, mín.', 'pS/m', '25', 'ver Resolução'],
          ['Teor de biodiesel', '% volume', 'Conforme a legislação vigente', 'Idem'],
        ],
        notas: ['“ver Resolução”: a aplicação do limite ao S500 depende das notas da Tabela 1 — confira no texto oficial. Diesel C aplica-se ao diesel com enxofre máximo de 10 mg/kg. Ponto de entupimento de filtro a frio: conforme a Tabela 2 da Resolução (varia por região e mês).', 'A Resolução ANP nº 968/2024 substituiu a Resolução ANP nº 50/2013.'],
      } },
      { h: 'Na oficina', itens: [
        'Motores PROCONVE P7 e P8 (SCR, EGR, DPF) exigem diesel S10. O uso de S500 reduz a vida útil do EGR e do SCR, aumenta consumo de combustível e de óleo, reduz desempenho e eleva as emissões (Cartilha ARLA 32 — IBAMA/AEA).',
        'O diesel S500 é tingido de vermelho: cor vermelha no tanque de um veículo P7/P8 indica combustível inadequado.',
      ] },
    ],
    fontes: [
      ['Resolução ANP nº 968/2024 — especificação dos óleos diesel', 'https://www.normasbrasil.com.br/norma/resolucao-968-2024_460796.html'],
      ['IBAMA / AEA — Cartilha ARLA 32 (uso do S10 em motores P7)', 'https://www.gov.br/ibama/pt-br/assuntos/emissoes-e-residuos/emissoes/arquivos/cartilha-arla-32.pdf'],
    ],
  },
];

export const fichaById = new Map(FICHAS.map((f) => [f.id, f]));
