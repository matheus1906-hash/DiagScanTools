// Fichas técnicas do Diag Scan Tools: escritas só com dados de fontes oficiais, cada uma com a lista de fontes.
// Valores copiados dos documentos originais (resoluções, normas e cartilhas). Revisão indicada em cada ficha.
// Estrutura: { id, cod, marca?, titulo, sub, icon, cor, rev, tags, resumo, secoes: [{ h, p?, itens?, tabela?: { cab, linhas, notas? }, alerta? }], fontes: [[nome, url]] }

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
  {
    id: 'scania-super', cod: 'DST-FT-004', marca: 'Scania', titulo: 'Scania Super — motor DC13 de 12,74 L e trem de força', sub: 'Nova geração 13 litros (DC13 173 / 174 / 175 / 176): motor, Twin SCR, freio CRB, eixo R756',
    icon: 'engine', cor: '#4DA3FF', rev: '12/2026', tags: 'scania super dc13 173 174 175 176 13 litros 420 460 500 560 twin scr crb freio motor compressao dohc r756 fou hvo fame ldf-5 ed-pto r4700d nova geracao',
    resumo: 'Versões, potência e torque do motor Super de 13 litros, o que mudou (DOHC, Twin SCR, freio de compressão CRB, unidade FOU) e o eixo R756 que completa o trem de força.',
    secoes: [
      { h: 'Versões do motor (Euro 6)', tabela: {
        cab: ['Motor', 'Potência máxima', 'Torque máximo', 'Controle de emissões'],
        linhas: [
          ['DC13 176 — 420 cv', '420 hp (309 kW) a 1.800 rpm', '2.300 Nm de 900 a 1.280 rpm', 'Twin SCR'],
          ['DC13 175 — 460 cv', '460 hp (338 kW) a 1.800 rpm', '2.500 Nm de 900 a 1.290 rpm', 'Twin SCR'],
          ['DC13 174 — 500 cv', '500 hp (368 kW) a 1.800 rpm', '2.650 Nm de 900 a 1.320 rpm', 'Twin SCR'],
          ['DC13 173 — 560 cv', '560 hp (412 kW) a 1.800 rpm', '2.800 Nm de 900 a 1.400 rpm', 'Twin SCR'],
        ],
        notas: ['Todos: 6 cilindros em linha, 12,74 litros. Torque máximo a partir de 900 rpm (filosofia de baixa rotação).', 'A potência em “cv” do nome comercial corresponde ao “hp” dos folhetos da Scania.'],
      } },
      { h: 'O que mudou em relação ao 13 litros anterior', itens: [
        'Cabeçote novo com duplo comando de válvulas no cabeçote (DOHC): melhor troca de gases e combustão.',
        'Twin SCR: dupla injeção de ARLA 32 (AdBlue) no pós-tratamento. É a solução de controle de emissões de todas as versões.',
        'Eficiência térmica de 50% no freio do motor e economia de combustível combinada de 8% no trem de força Super.',
        'Vida útil operacional 30% maior, segundo a Scania.',
        'Gerenciamento do motor integrado que controla bombas e injetores de combustível, a unidade FOU e conversa com o gerenciamento do câmbio.',
        'Óleo recomendado pela Scania no folheto: Scania LDF-5 (baixo atrito interno).',
      ] },
      { h: 'Freio auxiliar', itens: [
        'Freio de compressão integrado ao motor (CRB, compression release brake), opcional: pesa 7 kg e dá retardo de até 350 kW, com mistura de frenagem integrada.',
        'O CRB pode ser combinado com o retarder Scania R4700D, que tem torque máximo de frenagem de 4.700 Nm.',
      ] },
      { h: 'Combustível, ARLA e tomada de força', itens: [
        'Compatível com HVO em todas as versões; biodiesel/FAME nas versões de 460 e 500 cv (folheto do motor de 13 litros, 2021).',
        'Tanques de combustível de alumínio em forma de D de 165 a 910 litros. Tanques de SCR laterais de 123 e 150 litros, para relação de volume 1:1 entre diesel e ARLA.',
        'FOU (Fuel Optimisation Unit, unidade de otimização de combustível): fica junto ao tanque principal, aumenta o volume útil de diesel, monitora o desempenho da bomba e detecta entupimento precoce do filtro.',
        'Tomada de força acionada pelo motor (ED-PTO) de até 238 kW, com opções de interface para bombas hidráulicas.',
        'Silencioso compacto com saída de escape maior (menor velocidade dos gases) e várias direções de saída.',
      ] },
      { h: 'Eixo traseiro R756', itens: [
        'Eixo de redução simples, mais leve e com menos atrito interno, com intervalo de troca de óleo maior.',
        'Relações de 1,95 a 4,11. Indicado para operações de até 53 t de PBTC (página de especificações da Série R, Scania UK).',
      ] },
      { h: 'Na oficina', alerta: true, itens: [
        'O código do motor (DC13 173 a 176) está na plaqueta do motor e no cadastro do veículo: é ele que define peças, calibração e procedimento no SDP3.',
        'Na linha Super, ARLA fora de especificação afeta os dois pontos de dosagem do Twin SCR. Confira a qualidade do ARLA (ficha DST-FT-001) antes de trocar componentes.',
        'Valores de aperto, folgas e pressões: só pelo manual de oficina Scania do número de chassi.',
      ] },
    ],
    fontes: [
      ['Scania — Scania Super 13-litre engine (folheto, edição 2021.10)', 'https://www.scania.com/content/dam/www/market/master/campaigns/super-exp/downloads/brochures/Scania-Super-13-litre-engine-brochure.pdf'],
      ['Scania — Super Powertrain (folheto, edição 2025.02)', 'https://www.scania.com/content/dam/group/press-and-media/exhibitions---events/bauma-2025/super-powertrain-brochure.pdf'],
      ['Scania Ibérica — Super powertrain da Scania (catálogo em português)', 'https://www.scania.com/content/dam/www/market/pt/catalogos/SUPER_PT.pdf'],
      ['Scania UK — R-series specifications', 'https://scania.com/uk/en/home/products/trucks/r-series/r-series-specifications.html'],
    ],
  },
  {
    id: 'scania-opticruise-g33', cod: 'DST-FT-005', marca: 'Scania', titulo: 'Scania Opticruise G25 / G33 / G38 — a caixa nova', sub: 'Plataforma de câmbio da linha Super: 12 + super crawler + overdrive, até 8 ré, retarder de 4.700 Nm',
    icon: 'gear', cor: '#A78BFA', rev: '12/2026', tags: 'scania opticruise g25 g33 g38 g33cm g25cm caixa cambio transmissao grs905 grso905 grso935 retarder r4700d crawler overdrive re pto tomada de forca super',
    resumo: 'Capacidade de torque e aplicação de cada caixa, número de marchas, ré, retarder, tomada de força, peso em relação à GRS905/GRSO935 e o que muda na manutenção.',
    secoes: [
      { h: 'As três versões', tabela: {
        cab: ['Caixa', 'Motor indicado', 'Capacidade de torque', 'Peso em relação à antecessora'],
        linhas: [
          ['G25', 'Até 460 cv', '2.500 Nm', 'Até 75 kg mais leve que a GRS905'],
          ['G33', 'Acima de 460 cv', '3.300 Nm', 'Mais leve que a antecessora (60 kg no catálogo Super em português)'],
          ['G38 (pesada)', 'Acima de 460 cv', '3.800 Nm', 'Até 95 kg mais leve que a GRSO935'],
        ],
        notas: ['As três têm a mesma construção técnica e mudam só na capacidade de torque.', 'A G33CM está disponível para os motores 13 litros de 500 e 540 cv e para todos os V8 de 16 litros, exceto o de 770 cv (Scania UK, especificações da Série R).'],
      } },
      { h: 'Marchas', itens: [
        '14 marchas à frente: 12 marchas + super crawler (reduzida) + overdrive, de série.',
        'Ré: 4 marchas de ré com troca automatizada de série; opção de 8 marchas de ré. A ré usa engrenagem planetária.',
        'Escalonamento mais amplo que o da GRS905/GRSO905, para rodar em rotação mais baixa (filosofia Scania de baixa rotação).',
        'Embreagem com controle totalmente automatizado no Opticruise, para manobra de precisão.',
      ] },
      { h: 'Construção', itens: [
        'Carcaça nova de alumínio fundido, compacta: até 200 mm mais curta.',
        'Plataforma de câmbio mais silenciosa da Scania: 3,5 dB a menos.',
        'Volume de óleo variável e lubrificação por spray das engrenagens: perdas internas 50% menores.',
        'Sistema de gerenciamento novo, que se adapta à operação do veículo para trocas mais suaves.',
      ] },
      { h: 'Retarder e freio', itens: [
        'Retarder hidráulico melhorado, com mistura de frenagem: torque máximo de 4.700 Nm, com o eixo cardã abaixo de 600 rpm.',
        'Quando não está em uso, o retarder pode ser desacoplado para reduzir perdas.',
        'Combinável com o freio de compressão CRB do motor Super (ficha DST-FT-004).',
      ] },
      { h: 'Tomada de força (PTO)', itens: [
        'PTO acionada pela embreagem, mais potente, com menos ruído e peso; uma bomba e cinco interfaces de flange.',
        'Programa de PTO com nove degraus de desempenho (Scania UK).',
      ] },
      { h: 'Manutenção e diagnóstico', alerta: true, itens: [
        'Intervalo de troca de óleo maior, com filtros de óleo maiores e óleo de alta qualidade.',
        'Sensores de nível de óleo (detectam vazamento) e de temperatura do óleo, com função de monitoramento.',
        'Use somente o óleo e o intervalo indicados pela Scania para o número de chassi; a especificação muda em relação às caixas GRS/GRSO antigas.',
        'Calibração, aprendizado da embreagem e testes do câmbio: SDP3 com VCI no conector de diagnóstico.',
      ] },
    ],
    fontes: [
      ['Scania Austrália — Opticruise Gearbox G25 and G33 (edição 2022.03)', 'https://www.scania.com/content/dam/www/market/au/products/trucks/Opticruise-Gearbox-G25-and-G33.pdf'],
      ['Scania — Super Powertrain (folheto, edição 2025.02)', 'https://www.scania.com/content/dam/group/press-and-media/exhibitions---events/bauma-2025/super-powertrain-brochure.pdf'],
      ['Scania Ibérica — Super powertrain da Scania (catálogo em português)', 'https://www.scania.com/content/dam/www/market/pt/catalogos/SUPER_PT.pdf'],
      ['Scania UK — R-series specifications', 'https://scania.com/uk/en/home/products/trucks/r-series/r-series-specifications.html'],
    ],
  },
  {
    id: 'scania-v8', cod: 'DST-FT-006', marca: 'Scania', titulo: 'Scania V8 — motor DC16 de 16,4 L', sub: 'DC16 120 / 121 / 122 / 123 — 530, 590, 660 e 770 cv, só SCR',
    icon: 'bolt', cor: '#F59E0B', rev: '12/2026', tags: 'scania v8 dc16 120 121 122 123 530 590 660 770 620 16 litros scr g33 hvo r s',
    resumo: 'Potência, torque e faixa de rotação de cada V8 atual, código do motor e qual caixa aceita cada versão.',
    secoes: [
      { h: 'Versões atuais', tabela: {
        cab: ['Motor', 'Potência máxima', 'Torque máximo', 'Emissões'],
        linhas: [
          ['DC16 120 — 530 cv', '530 hp (390 kW) a 1.900 rpm', '2.800 Nm de 925 a 1.325 rpm', 'SCR'],
          ['DC16 121 — 590 cv', '590 hp (434 kW) a 1.900 rpm', '3.050 Nm de 925 a 1.350 rpm', 'SCR'],
          ['DC16 122 — 660 cv', '660 hp (485 kW) a 1.900 rpm', '3.300 Nm de 950 a 1.400 rpm', 'SCR'],
          ['DC16 123 — 770 cv', '770 hp (566 kW) a 1.800 rpm', '3.700 Nm de 1.000 a 1.450 rpm', 'SCR'],
        ],
        notas: ['V8, 16,4 litros. Combustíveis: diesel e HVO; a versão de 590 cv também biodiesel (Scania UK).', 'Códigos de motor conforme a tabela de especificações da Série R (Scania UK).'],
      } },
      { h: 'Caixa e trem de força', itens: [
        'Caixa Opticruise G33 (G33CM) disponível para todos os V8 até 660 cv; o de 770 cv não usa a G33CM (ficha DST-FT-005).',
        'Com a caixa Opticruise nova, a Scania indica economia de combustível de até 6% no trem de força V8.',
      ] },
      { h: 'Geração anterior no Brasil (2019)', tabela: {
        cab: ['Motor', 'Potência', 'Torque', 'Freio-motor', 'Cabine'],
        linhas: [['V8 16 litros — 620 cv', '620 hp (456 kW) a 1.900 rpm', '3.000 Nm de 950 a 1.400 rpm', '297 kW a 2.400 rpm', 'S']],
        notas: ['Motor Euro 5 (PROCONVE P7) com SCR, do folheto “Trem de força Scania”, Scania Brasil, edição 08/2019.'],
      } },
    ],
    fontes: [
      ['Scania — catálogo V8 (português)', 'https://www.scania.com/content/dam/www/market/pt/catalogos/Catalogo_V8_PT_13102020.pdf'],
      ['Scania — V8 truck brochure (2025)', 'https://www.scania.com/content/dam/group/press-and-media/exhibitions---events/bauma-2025/v8-truck-brochure.pdf'],
      ['Scania UK — R-series specifications', 'https://scania.com/uk/en/home/products/trucks/r-series/r-series-specifications.html'],
      ['Scania Brasil — Trem de força Scania (edição 08/2019)', 'https://www.scania.com/content/dam/www/market/br/pdfs1/especificacoes/caminhoes/00033-2019_Folheto_Powertrain_Scania_Low.pdf'],
    ],
  },
  {
    id: 'scania-ngs-br', cod: 'DST-FT-007', marca: 'Scania', titulo: 'Scania nova geração no Brasil (2019) — motores, câmbios e eixos', sub: 'Linha P / G / R / S Euro 5 (PROCONVE P7): DC07, DC09, DC13 e DC16 com SCR',
    icon: 'truck', cor: '#22D3EE', rev: '12/2026', tags: 'scania nova geracao ngs 2019 p g r s xt dc07 dc09 dc13 dc16 220 250 280 320 360 410 450 500 540 620 euro 5 p7 scr opticruise r780 r885 rb662 rp835 rbp735 rbp835 rbp900 diferencial relacao actcruise lay shaft brake',
    resumo: 'Tabela oficial de motores (potência, torque, freio-motor e cabine), caixas de câmbio, eixos com capacidade de tração e relações de diferencial da linha brasileira de 2019.',
    secoes: [
      { h: 'Motores Euro 5 (P7) — todos com SCR', tabela: {
        cab: ['Motor', 'Potência', 'Torque máximo', 'Freio-motor', 'Cabines'],
        linhas: [
          ['DC07 6 cil. 6,7 L — 220', '220 hp (162 kW) a 1.900 rpm', '1.000 Nm (1.050–1.500 rpm)', '88 kW a 2.500 rpm', 'P'],
          ['DC07 6 cil. 6,7 L — 250', '250 hp (184 kW) a 1.900 rpm', '1.100 Nm (1.050–1.550 rpm)', '88 kW a 2.500 rpm', 'P'],
          ['DC07 6 cil. 6,7 L — 280', '280 hp (206 kW) a 1.900 rpm', '1.200 Nm (1.050–1.600 rpm)', '88 kW a 2.500 rpm', 'P'],
          ['DC09 5 cil. 9,3 L — 280', '280 hp (206 kW) a 1.900 rpm', '1.400 Nm (1.000–1.350 rpm)', '190 kW a 2.400 rpm', 'P e G'],
          ['DC09 5 cil. 9,3 L — 320', '320 hp (235 kW) a 1.900 rpm', '1.600 Nm (1.050–1.350 rpm)', '190 kW a 2.400 rpm', 'P'],
          ['DC09 5 cil. 9,3 L — 360', '360 hp (265 kW) a 1.900 rpm', '1.700 Nm (1.050–1.350 rpm)', '190 kW a 2.400 rpm', 'P e G'],
          ['DC13 6 cil. 12,7 L — 410', '410 hp (302 kW) a 1.900 rpm', '2.150 Nm (1.000–1.300 rpm)', '256 kW a 2.400 rpm', 'P, G e R'],
          ['DC13 6 cil. 12,7 L — 450', '450 hp (331 kW) a 1.900 rpm', '2.350 Nm (1.000–1.300 rpm)', '256 kW a 2.400 rpm', 'G, R e S'],
          ['DC13 6 cil. 12,7 L — 500', '500 hp (368 kW) a 1.900 rpm', '2.550 Nm (1.000–1.300 rpm)', '256 kW a 2.400 rpm', 'G, R e S'],
          ['DC13 6 cil. 12,7 L — 540', '540 hp (397 kW) a 1.900 rpm', '2.700 Nm (1.000–1.350 rpm)', '256 kW a 2.400 rpm', 'G, R e S'],
          ['DC16 V8 16 L — 620', '620 hp (456 kW) a 1.900 rpm', '3.000 Nm (950–1.400 rpm)', '297 kW a 2.400 rpm', 'S'],
        ],
        notas: ['Injetores Scania XPI; a Scania indica até 8% de economia em relação à geração anterior.', 'Nos mercados europeus os mesmos níveis do DC13 aparecem com os códigos DC13 163 (410), 164 (450), 165 (500) e 166 (540) — Scania UK.'],
      } },
      { h: 'Caixas de câmbio', tabela: {
        cab: ['Caixa', 'Tipo', 'Opcionais'],
        linhas: [
          ['8 marchas (range change)', 'Leve: 4 marchas + seção planetária. Uso urbano.', 'Opticruise, Retarder'],
          ['12+2 marchas (range splitter)', 'Com 2 crawlers', 'Opticruise, Retarder'],
          ['12+2 marchas (range splitter)', 'Overdrive com 2 crawlers', 'Opticruise, Retarder'],
        ],
        notas: ['Lay Shaft Brake: freio no eixo secundário da caixa que deixa as trocas mais rápidas e suaves.'],
      } },
      { h: 'Eixos traseiros e relações de diferencial', tabela: {
        cab: ['Eixo', 'CMT', 'Relações disponíveis'],
        linhas: [
          ['R780', '66.000 kg (45 t no 7 litros B4x2 / B6x2 / B8x2)', '2,92 / 3,08 / 3,27 / 3,42 / 3,80 / 4,25 / 5,25'],
          ['R885', '78.000 kg', '3,07 / 3,23 / 3,42 / 3,64 / 4,30'],
          ['RB662 + R660', '78.000 kg', '2,92 / 3,07 / 3,42 / 3,80 / 4,22 / 4,88'],
          ['RP835 (redução nos cubos)', '80.000 kg', '3,80 / 4,09 / 4,38 / 4,65 / 4,72 / 4,93 / 5,36 / 5,68 / 6,23 / 7,18'],
          ['RBP735 + RBP735', '100.000 kg', '3,52 / 4,05 / 4,35 / 4,66 / 4,93'],
          ['RBP835 + RP835', '150.000 kg', '3,80 / 4,38 / 4,72 / 5,36 / 5,68 / 6,23 / 7,18'],
          ['RBP900 + RP900', '210.000 kg', '5,13 / 6,43 / 7,63'],
        ],
        notas: ['Todas as relações são oferecidas com trava do diferencial. Algumas relações dependem de estudo de pré-venda.'],
      } },
      { h: 'Actcruise (piloto automático com previsão)', itens: [
        'Usa GPS e mapa topográfico integrado ao Scania Communicator; prevê a rota 3 km à frente.',
        'Antes de declives pode reduzir a velocidade programada em até 8% (modo STD) ou 12% (modo ECO); usa o eco-roll para desacoplar motor e câmbio no início e no fim de declives.',
        'Memoriza o trajeto depois de três viagens na mesma rota; economia média de até 3%, conforme rota e peso.',
      ] },
    ],
    fontes: [
      ['Scania Brasil — Trem de força Scania (edição 08/2019)', 'https://www.scania.com/content/dam/www/market/br/pdfs1/especificacoes/caminhoes/00033-2019_Folheto_Powertrain_Scania_Low.pdf'],
      ['Scania Brasil — Caminhões Scania para longas distâncias (2019)', 'https://www.scania.com/content/dam/www/market/br/pdfs1/especificacoes/caminhoes/00033-2019_NGS_Rodoviarios_Low.pdf'],
      ['Scania UK — R-series specifications', 'https://scania.com/uk/en/home/products/trucks/r-series/r-series-specifications.html'],
    ],
  },
  {
    id: 'volvo-fh-d13', cod: 'DST-FT-008', marca: 'Volvo', titulo: 'Volvo FH — motor D13C e câmbio I-Shift', sub: 'Dados das fichas técnicas oficiais da Volvo Trucks (mercado argentino, Euro 5 com SCR)',
    icon: 'truck', cor: '#60A5FA', rev: '12/2026', tags: 'volvo fh 420 460 500 540 d13 d13c i-shift at2612f ulc crawler veb veb+ freio motor rts2370 rss1360 euro 5 scr',
    resumo: 'Potência e torque do D13C de 12,8 L, câmbio I-Shift AT2612F e versão ULC com marchas super-reduzidas, freio-motor VEB/VEB+ e diferenciais das fichas oficiais.',
    secoes: [
      { h: 'Motor D13C (Euro 5, SCR)', tabela: {
        cab: ['Versão', 'Potência', 'Torque'],
        linhas: [
          ['FH 460', '460 cv (1.400–1.900 rpm)', '2.300 Nm (1.000–1.400 rpm)'],
          ['FH 500', '500 cv (1.400–1.900 rpm)', '2.500 Nm (1.000–1.400 rpm)'],
          ['FH 540', '540 cv (1.400–1.900 rpm)', '2.600 Nm (1.000–1.400 rpm)'],
        ],
        notas: ['12,8 litros, 6 cilindros em linha, unidades injetoras individuais (injetor-bomba).', 'Fichas da Volvo Trucks Argentina; no Brasil os FH atuais são P8 (Euro 6): confirme a configuração pelo VIN.'],
      } },
      { h: 'Câmbio I-Shift', itens: [
        'Modelo Volvo I-Shift AT2612F: automatizado sem sincronizados, 12 marchas à frente.',
        'I-Shift ULC: 2 marchas super-reduzidas (relações 32,04:1 e 19,38:1). Opcional I-Shift de 14 marchas em algumas versões.',
      ] },
      { h: 'Freio auxiliar', itens: [
        'VEB (Volvo Engine Brake) por válvulas: 410 cv ou 510 cv de potência de frenagem, conforme a versão.',
        'VEB+ combinado com retarder: até 1.120 cv de potência de frenagem combinada (FH 540 6x4 Bitren).',
      ] },
      { h: 'Diferenciais citados nas fichas', itens: [
        'RTS2370A (6x4): relação 3,09:1, capacidade de tração 75 t; opcional com redução nos cubos.',
        'RTS 2370 sem redução nos cubos (6x4): relações de 3,09:1 a 4,50:1.',
        'RSS1360 (4x2): relação 2,85:1.',
      ] },
    ],
    fontes: [
      ['Volvo Trucks Argentina — Ficha técnica FH 6x4T Bitren Evolution Plus 540 cv', 'https://www.volvotrucks.com.ar/content/dam/volvo-trucks/markets/argentina/pdfs-fichas/Nuevo%20FH%20540%206x4T%20Bitren%20Evolution%20Plus.pdf'],
      ['Volvo Trucks Argentina — Ficha técnica FH 6x4T Evolution', 'https://www.volvotrucks.com.ar/content/dam/volvo-trucks/markets/argentina/pdfs-fichas/Nuevo%20FH%206x4T%20Evolution.pdf'],
      ['Volvo Trucks Argentina — Ficha técnica FH 4x2R Evolution Plus', 'https://www.volvotrucks.com.ar/content/dam/volvo-trucks/markets/argentina/pdfs-fichas/Nuevo%20FH%20500%204x2R%20Evolution%20Plus.pdf'],
    ],
  },
  {
    id: 'iveco-sway-cursor', cod: 'DST-FT-009', marca: 'Iveco', titulo: 'Iveco S-Way — motores Cursor e câmbio Hi-Tronix', sub: 'Cursor 9, 11 e 13 Euro 6 com HI-eSCR; XCursor 13 europeu',
    icon: 'truck', cor: '#F87171', rev: '12/2026', tags: 'iveco s-way sway cursor 9 11 13 xcursor hi-escr hi-tronix 12 16 marchas 360 460 530 550 580 euro 6 fpt',
    resumo: 'Potência, torque e cilindrada dos motores Cursor da linha S-Way, o pós-tratamento HI-eSCR e o câmbio automatizado Hi-Tronix.',
    secoes: [
      { h: 'Motores Cursor (Euro 6 Step E)', tabela: {
        cab: ['Motor', 'Cilindrada', 'Potência', 'Torque'],
        linhas: [
          ['Cursor 9', '8,7 L', '360 hp (265 kW) de 1.530 a 2.200 rpm', '1.650 Nm de 1.200 a 1.530 rpm'],
          ['Cursor 11', '11,1 L', '460 hp (338 kW) de 1.500 a 1.900 rpm', '2.150 Nm de 925 a 1.500 rpm'],
          ['Cursor 13', '12,9 L', '530 hp de 1.600 a 1.900 rpm', '2.400 Nm de 950 a 1.500 rpm'],
          ['Cursor 13', '12,9 L', '550 hp de 1.605 a 1.900 rpm', '2.500 Nm de 1.000 a 1.605 rpm'],
        ],
        notas: ['Folheto S-Way da Iveco Austrália. O mercado brasileiro tem calibrações próprias: confirme pelo VIN.'],
      } },
      { h: 'XCursor 13 (Europa, MY24)', itens: [
        'Até 580 cv e 2.800 Nm; versão a gás natural XCursor 13 com 500 cv e 2.200 Nm.',
        'Peso do motor 10% menor e durabilidade padrão de até 1,6 milhão de km (33% acima do antecessor), segundo a Iveco.',
      ] },
      { h: 'Pós-tratamento e câmbio', itens: [
        'HI-eSCR: sistema de pós-tratamento patenteado da Iveco, usado em todos os motores da linha.',
        'Câmbio automatizado Hi-Tronix de 12 ou 16 marchas, de tomada direta, com os modos “Rocking” (balanço para sair de atoleiro) e “Creeping” (anda em velocidade mínima ao soltar o freio).',
      ] },
    ],
    fontes: [
      ['Iveco Austrália — IVECO S-Way Brochure', 'https://www.iveco.com/au/-/media/IVECOdotcom/Australia/Products/S-Way/IVECO-S-Way-Brochure.pdf?rev=-1'],
      ['Iveco Espanha — IVECO S-WAY MY24 (folheto)', 'https://www.iveco.com/spain/-/media/IVECOdotcom/Spain/Products/MY24/Brochures/IVECO_S-WAY_ES.pdf?rev=-1'],
    ],
  },
  {
    id: 'daf-xf-mx', cod: 'DST-FT-010', marca: 'DAF', titulo: 'DAF XF — motores PACCAR MX-11 / MX-13 e câmbio TraXon', sub: 'Tabela de potência e torque (normal e “top gear”) do XF Euro 6',
    icon: 'truck', cor: '#2DD4BF', rev: '12/2026', tags: 'daf xf paccar mx-11 mx-13 mx11 mx13 315 330 355 390 428 449 483 530 traxon 12 16 marchas torque top gear euro 6 freio motor',
    resumo: 'Potência e torque de cada versão dos motores PACCAR MX-11 e MX-13 do DAF XF, o torque extra nas marchas mais altas e o câmbio TraXon.',
    secoes: [
      { h: 'Motores (Euro 6)', tabela: {
        cab: ['Motor', 'Potência', 'Torque', 'Torque nas marchas altas*'],
        linhas: [
          ['MX-11 330', '330 kW / 449 hp a 1.600 rpm', '2.200 Nm (900–1.400 rpm)', '2.300 Nm (900–1.125 rpm)'],
          ['MX-13 315', '315 kW / 428 hp a 1.600 rpm', '2.150 Nm (900–1.365 rpm)', '2.300 Nm (900–1.125 rpm)'],
          ['MX-13 355', '355 kW / 483 hp a 1.600 rpm', '2.350 Nm (900–1.365 rpm)', '2.500 Nm (900–1.125 rpm)'],
          ['MX-13 390', '390 kW / 530 hp a 1.675 rpm', '2.500 Nm (1.000–1.425 rpm)', '2.600 Nm (1.000–1.460 rpm)'],
        ],
        notas: ['* Torque extra disponível na marcha mais alta (caixas de tomada direta) ou nas duas mais altas (caixas com overdrive).', 'O número do motor (315, 355, 390) é a potência em kW. Folheto DAF XF MY2020 (Reino Unido): o mercado brasileiro tem versões e calibrações próprias — confirme pelo VIN.'],
      } },
      { h: 'Trem de força', itens: [
        'Câmbio automatizado TraXon de 12 ou 16 marchas de série na linha XF.',
        'O veículo pode rodar em cruzeiro a apenas 1.000 rpm; o TraXon tem escalonamento mais amplo e programas próprios para longa distância, transporte de líquidos, EcoCombi e fora de estrada.',
        'Freio-motor MX (MX engine brake) com grande potência de frenagem já em rotação mais baixa.',
        'Os MX-11 e MX-13 aceitam diesel parafínico (GTL, HVO e BTL), puro ou misturado ao diesel comum.',
      ] },
    ],
    fontes: [
      ['DAF Trucks UK — DAF XF brochure MY2020', 'https://www.daf.co.uk/-/media/files/document-library/brochures/modelrange-euro-6/xf-euro-6/daf-xf-brochure-my2020-hq-gb.pdf'],
    ],
  },
  {
    id: 'scania-can-ems', cod: 'DST-FT-011', marca: 'Scania', titulo: 'Scania EMS — rede CAN SAE J1939 do motor', sub: 'Motores DC09 / DC13 / DC16 (industriais) e DI09 / DI13 / DI16 (marítimos), geração E2011',
    icon: 'network', cor: '#818CF8', rev: '12/2026', tags: 'scania can j1939 iso 11898 250 kbit ems s6 s8 pde xpi dm1 pgn mensagens identificador eec1 tsc1 dln1 dln2 dln7 dln8 scr ureia kwp2000 diagnostico rede industrial maritimo dc09 dc13 dc16',
    resumo: 'Protocolo, velocidade e carga da rede, o que é EMS S6 e S8, quais mensagens o módulo do motor recebe e envia (com o identificador em hexadecimal) e quais mensagens obrigatórias geram código de falha se faltarem.',
    secoes: [
      { h: 'Regras da rede', itens: [
        'Protocolo baseado na SAE J1939, camada física ISO 11898.',
        'Velocidade de comunicação: 250 kbit/s.',
        'Carga da rede: como regra prática, não deve passar de 80%. Os módulos ligados precisam funcionar com até 100% de carga sem falhas.',
        'Mensagens obrigatórias para o módulo do motor: DLN1-Proprietary e Cruise Control/Vehicle Speed. Se não chegarem, o EMS gera códigos de falha.',
      ] },
      { h: 'Módulos de motor', tabela: {
        cab: ['Sigla', 'Significado'],
        linhas: [
          ['EMS', 'Engine Management System — módulo de gerenciamento do motor'],
          ['EMS S6', 'Módulo do motor para motores com injetor-bomba PDE'],
          ['EMS S8', 'Módulo do motor para motores com injeção XPI (common rail)'],
        ],
      } },
      { h: 'Mensagens que o motor recebe', tabela: {
        cab: ['Mensagem', 'Identificador (hex)', 'Para que serve'],
        linhas: [
          ['DLN1-Proprietary', '0C FF 80 27', 'Posição do acelerador, partida e parada de emergência, modo PTO e limite de torque'],
          ['Tacógrafo TCO1', '0C FE 6C EE', 'Velocidade do veículo'],
          ['CC/Vehicle Speed - K', '18 FE F1 27', 'Piloto automático, código de piscadas (twinkle code) e override de desligamento'],
          ['DLN6-Proprietary', '0C FF 89 27', 'Pedido de A/C, aquecimento rápido, limitador de velocidade'],
          ['TSC1-KE', '0C 00 00 27', 'Pedido de torque/rotação do coordenador'],
          ['TSC1-TE', '0C 00 00 03', 'Pedido de torque do câmbio'],
          ['TSC1-AE', '0C 00 00 0B', 'Pedido de torque do sistema de freios (normalmente não usado)'],
          ['TSC Proprietary', '0C FF F7 2E', 'Pedido de rotação da carroceria (motores all-speed)'],
          ['ETC1 / ETC2', '0C F0 02 03 / 18 F0 05 03', 'Troca de marcha; relação e marcha atual'],
          ['KWP2000', '18 DA 00 XX / 18 DB ZZ XX', 'Comandos de diagnóstico'],
        ],
      } },
      { h: 'Mensagens que o motor envia', tabela: {
        cab: ['Mensagem', 'Identificador (hex)', 'Conteúdo'],
        linhas: [
          ['Engine Temperature', '18 FE EE 00', 'Temperatura do líquido de arrefecimento'],
          ['Engine Fluid Level/Pressure', '18 FE EF 00', 'Pressão do óleo; nível do líquido de arrefecimento'],
          ['Inlet/Exhaust Conditions', '18 FE F6 00', 'Pressão do turbo'],
          ['DLN2-Proprietary', '0C FF 81 00', 'Lâmpadas de alerta: pressão baixa, temperatura alta e falhas'],
          ['DLN7-Proprietary', '18 FF 87 00', 'Nível de ureia (ARLA)'],
          ['DLN8', '18 FF 88 00', 'Falha do SCR'],
          ['EEC1', '0C F0 04 00', 'Torque real (%) e rotação do motor'],
          ['EEC2', '0C F0 03 00', 'Posição do acelerador e carga na rotação atual'],
          ['Fuel Economy / Fuel Consumption', '18 FE F2 00 / 18 FE E9 00', 'Consumo instantâneo / total de combustível'],
          ['Engine Hours', '18 FE E5 00', 'Horas totais de motor'],
          ['DM1 EMS', '18 FE CA 00', 'Códigos de falha do motor'],
          ['DM1 EEC3', '18 FE CA 3D', 'Códigos de falha do SCR'],
          ['General Purpose Message 1', '18 FF 60 00', 'Número do motor'],
        ],
        notas: ['Os dois últimos dígitos do identificador são o endereço de quem envia: 00 = motor (EMS), 3D = módulo que envia os códigos do SCR, 27 = coordenador, 03 = câmbio, 0B = freios, 2E = carroceria.', 'Mensagens válidas para a geração de motores E2011, fabricados a partir de 7 de setembro de 2010.'],
      } },
      { h: 'Na oficina', alerta: true, itens: [
        'Para ler a rede com um analisador CAN, configure 250 kbit/s e identificadores estendidos de 29 bits (padrão J1939; os identificadores desta ficha têm 4 bytes).',
        'Falta de DLN1 ou da mensagem de velocidade gera falha no EMS: em instalação industrial ou implemento, confira essas duas mensagens antes de trocar o módulo.',
        'Os códigos de falha do motor (DM1 EMS) e os do SCR (DM1 EEC3) vêm de endereços diferentes: verifique os dois.',
      ] },
    ],
    fontes: [
      ['Scania — Installation manual: CAN interface, industrial and marine engines (Issue 6.3)', 'https://www.scania.com/content/dam/scanianoe/market/au/products-and-services/engines/electrical-system/CAN-Interface_Issue-6-3.pdf'],
    ],
  },
];

export const fichaById = new Map(FICHAS.map((f) => [f.id, f]));
