// Base técnica do Diag Scan Tools.
// Conteúdo resumido com palavras próprias a partir de fontes oficiais (montadoras, SAE, ANP, CONAMA/IBAMA, ISO)
// e conferido em mais de uma fonte quando possível. Cada bloco cita de onde veio. Não há valores de torque ou
// calibração aqui: esses dados variam por número de chassi e devem vir sempre do manual do fabricante.
import { norm } from './catalog.js';

// ---------------- Fontes ----------------
export const SOURCES = {
  scaniaRmi: ['Scania — RMI / Diagnóstico', 'https://www.scania.com/group/en/home/products-and-services/services/rmi/diagnostics.html'],
  scaniaTis: ['Scania — Technical Information (TIS)', 'https://tis.scania.com'],
  scaniaBb: ['Scania Bodybuilder — BICT, SWS e SDP3', 'https://bodybuilder.scania.com/trucks/en/tools-and-services/electric-configuration.html'],
  scaniaCan: ['Scania — CAN Interface (motores industriais)', 'https://www.scania.com/content/dam/scanianoe/market/au/products-and-services/engines/electrical-system/CAN-Interface_Issue-6-3.pdf'],
  volvoPtt: ['Volvo Trucks — Premium Tech Tool', 'https://www.volvotrucks.us/parts-and-services/services/premium-tech-tool/'],
  mackPtt: ['Mack Trucks — Premium Tech Tool', 'https://www.macktrucks.com/parts-and-services/support/premium-tech-tool/'],
  dafDavie: ['DAF RMI — Ferramenta DAVIE4', 'https://rmi.daf.com/en/Standard-navigation/info-davie-4/Diagnostic-tool-DAVIE4'],
  dafRmi: ['DAF — Portal RMI', 'https://rmi.daf.com'],
  mbRmi: ['Mercedes-Benz Trucks — Service Info / RMI', 'https://service-info.mercedes-benz-trucks.com/za/en'],
  mbXentry: ['Mercedes-Benz B2B Connect — XENTRY Diagnosis', 'https://b2bconnect.mercedes-benz.com/ee/workshop-solutions/diagnosis/xentry-diagnosis-system'],
  manPortal: ['MAN — Workshop / Service Portal (RMI)', 'https://www.man.eu/uk/en/service/workshop-portal.html'],
  ivecoEasy: ['IVECO — Serviços técnicos e E.A.SY.', 'https://www.iveco.com/southafrica/services/pages/after-sales-services-technical.aspx'],
  ivecoDocs: ['IVECO — Publicações técnicas', 'https://www.iveco.com/africa-mideast-en/services/pages/technicalservices-technical-documents.aspx'],
  cumminsQsol: ['Cummins — QuickServe Online', 'https://qsol.cummins.com/info'],
  cumminsInsite: ['Cummins — INSITE', 'https://quickserve.cummins.com/info/qsol/products/infoandtools/insite.html'],
  cumminsTech: ['Cummins — Informação técnica', 'https://www.cummins.com/engines/technical-information'],
  catEt: ['Caterpillar — Cat Electronic Technician (ET)', 'https://www.cat.com/en_US/by-industry/oil-and-gas/learning/program/caterpillar-electronic-technician-cat-et-overview.html'],
  deereRepair: ['John Deere — Reparo e ferramentas de serviço', 'https://www.deere.com/repair'],
  nhEst: ['New Holland — Electronic Service Tool', 'https://agriculture.newholland.com/en-us/nar/services-and-solutions/self-repair/electronic-service-tool'],
  caseEst: ['Case IH — Electronic Service Tool', 'https://www.caseih.com/en-ca/canada/service-support/self-repair/electronic-service-tool'],
  komtrax: ['Komatsu — KOMTRAX', 'https://www.komatsu.com/en-br/services/komtrax'],
  garminJ1939: ['Garmin — Referência de PGN/SPN J1939', 'https://www8.garmin.com/manuals/webhelp/gpsmap8400-8600/EN-US/GUID-306ABD0D-9E94-498A-B4FA-50991FD78276.html'],
  nhtsaDd: ['NHTSA — Boletins técnicos Detroit (SPN 3364/4364)', 'https://static.nhtsa.gov/odi/tsbs/2015/SB-10074746-7690.pdf'],
  ibamaArla: ['IBAMA — Cartilha ARLA 32', 'https://www.gov.br/ibama/pt-br/assuntos/emissoes-e-residuos/emissoes/arquivos/cartilha-arla-32.pdf'],
  vdaAdblue: ['VDA — AdBlue', 'https://www.vda.de/en/topics/innovations/emission-reduction/adblue'],
  basfAdblue: ['BASF — Ficha técnica AdBlue', 'https://chemicals.basf.com/global/en/Monomers/adblue.html'],
  anp968: ['Resolução ANP nº 968/2024 (diesel)', 'https://www.normasbrasil.com.br/norma/resolucao-968-2024_460796.html'],
  conama490: ['Resolução CONAMA nº 490/2018 (PROCONVE P8)', 'https://www.legisweb.com.br/legislacao/?id=369514'],
  dieselnetBr: ['DieselNet — Brasil: motores pesados', 'https://dieselnet.com/standards/br/hd.php'],
  icctP7: ['ICCT — Briefing PROCONVE P-7', 'https://theicct.org/sites/default/files/Brazil%20P-7%20Briefing%20Paper%20revised_Final_PG.pdf'],
  icctP8: ['ICCT — Atualização PROCONVE P8', 'https://theicct.org/wp-content/uploads/2021/06/P8_emission_Brazil_policyupdate_20190227.pdf'],
};

// ---------------- Portais oficiais e softwares de diagnóstico ----------------
// [marca, ferramenta, o que faz, como obter, fontes]
export const PORTALS = [
  ['Scania', 'SDP3 (Scania Diagnos & Programmer 3) → SWS (Scania Workshop Suite)', 'Ferramenta principal de oficina da Scania: lê e apaga falhas, testa componentes, calibra e atualiza software de módulos após trocas. A Scania informa que o SWS, em nuvem, substituirá o SDP3.', 'Licença por tempo (1 hora a 365 dias) comprada no portal de informação técnica; ativação com chave de licença no primeiro uso. Interface VCI Scania.', ['scaniaRmi', 'scaniaTis', 'scaniaBb']],
  ['Volvo', 'Premium Tech Tool (PTT / Tech Tool)', 'Diagnosticar, testar, calibrar e programar caminhões Volvo (1998+), Mack e UD. A Volvo também oferece o Workshop Toolbox para veículos 2013+.', 'Assinatura anual pelo eMedia Center da Volvo; a montadora alerta que licenças vendidas em marketplaces podem ser fraudulentas. Não roda em Windows 7/8/8.1.', ['volvoPtt', 'mackPtt']],
  ['Mack', 'Premium Tech Tool (PTT)', 'Mesma plataforma da Volvo para veículos Mack (VMAC I, II, III e mais novos).', 'Assinatura anual pelo portal Mack.', ['mackPtt']],
  ['DAF', 'DAVIE4 (DAF Vehicle Investigation Equipment)', 'Diagnóstico e programação de veículos DAF Euro 3 a Euro 6 e gerações novas, com diagnóstico guiado e solução por sintoma.', 'Acesso por tempo, com cadastro no portal RMI da DAF e pedido pelo Support Center do PACCAR.net. Interface recomendada: DAVIE4+ VCI. Funciona só em veículos DAF.', ['dafDavie', 'dafRmi']],
  ['Mercedes-Benz', 'XENTRY → Daimler Truck Diagnostics (DTD)', 'O XENTRY dos caminhões migrou para o Daimler Truck Diagnostics entre dez/2023 e jan/2024. Há versão PassThru para oficinas independentes, usando interfaces de mercado.', 'Papéis de acesso pelo UMAS; funções de segurança exigem registro SERMI. Kit 3 descontinuado em 06/2025; Kit 4 sai de linha em 01/2026 (sucessor: Kit 5).', ['mbRmi', 'mbXentry']],
  ['MAN / VW', 'MAN-cats III', 'Software de diagnóstico da MAN: lê e apaga memória de falhas, testes e parametrização, com a interface VCI T200.', 'Informações de reparo (RMI Euro VI) no MAN Service Portal, com cadastro gratuito.', ['manPortal']],
  ['Iveco', 'E.A.SY. (Electronic Advanced System)', 'Diagnóstico das centrais eletrônicas com módulo de comunicação (ECI) e guia de reparo organizado por sintoma.', 'Pela rede IVECO; manuais de reparo vendidos como publicações técnicas.', ['ivecoEasy', 'ivecoDocs']],
  ['Cummins', 'INSITE + QuickServe Online', 'INSITE: diagnóstico e parâmetros de motores eletrônicos Cummins no PC. QuickServe Online: manuais, peças e procedimentos por número de série do motor (ESN).', 'INSITE pelos distribuidores Cummins; QuickServe com cadastro (parte do conteúdo é gratuita).', ['cumminsInsite', 'cumminsQsol', 'cumminsTech']],
  ['Caterpillar', 'Cat ET (Electronic Technician) + SIS 2.0', 'Cat ET comunica com motores e máquinas Cat, mostra falhas, eventos e parâmetros e faz calibrações. SIS 2.0 traz peças e informação de serviço em nuvem.', 'Licenças pelos revendedores Cat; versão básica do SIS 2.0 gratuita com conta parts.cat.com.', ['catEt']],
  ['John Deere', 'Service ADVISOR → Operations Center PRO Service', 'A Deere informa que o Service ADVISOR foi substituído pelo Operations Center PRO Service em 31/07/2025. O Service ADVISOR Remote permite ao concessionário ler falhas a distância.', 'Pelos concessionários John Deere.', ['deereRepair']],
  ['Case / New Holland', 'CNH EST (Electronic Service Tool)', 'Conecta na rede CAN da máquina por um adaptador de protocolo (DPA5): falhas, calibrações e configurações.', 'Assinatura pelo programa de auto-reparo da marca (MyCNH); Windows 10 64 bits.', ['nhEst', 'caseEst']],
  ['Komatsu', 'KOMTRAX (telemetria)', 'Monitoramento remoto de localização, horas, consumo e alertas. Não substitui o scanner de diagnóstico.', 'De série na maioria das máquinas Komatsu novas.', ['komtrax']],
];

// ---------------- SAE J1939: SPNs mais comuns ----------------
// [SPN, nome, grupo, dica de diagnóstico]
export const SPN_GROUPS = {
  motor: ['Motor e lubrificação', 'engine'], comb: ['Combustível e injeção', 'fuel'], ar: ['Admissão, turbo e EGR', 'gauge'],
  arref: ['Arrefecimento', 'thermo'], pos: ['Pós-tratamento (DPF/SCR/ARLA)', 'drop'], elet: ['Elétrica e rede', 'bolt'], veic: ['Veículo e transmissão', 'truck'],
};
export const SPNS = [
  [27, 'Posição da válvula EGR', 'ar', 'Compare posição comandada × medida; carbonização trava a válvula.'],
  [51, 'Posição da borboleta / válvula de admissão', 'ar', 'Em Euro 5/6 é usada na regeneração; verifique travamento.'],
  [84, 'Velocidade do veículo (rodas)', 'veic', 'Sensor do tacógrafo/ABS; confira a fonte da velocidade na parametrização.'],
  [91, 'Posição do pedal do acelerador 1', 'veic', 'Pedal com 2 sinais (ou sinal + chave de marcha lenta): os dois devem variar de forma coerente.'],
  [94, 'Pressão de alimentação de combustível (baixa)', 'comb', 'Filtros, pré-filtro, bomba alimentadora, ar na linha. Meça com manômetro.'],
  [96, 'Nível de combustível', 'veic', 'Boia/sensor do tanque; verifique massa do sensor.'],
  [97, 'Água no combustível', 'comb', 'Drene o separador; se persistir, teste o sensor do filtro.'],
  [98, 'Nível do óleo do motor', 'motor', 'Confira com a vareta, com o motor nivelado e parado.'],
  [100, 'Pressão do óleo do motor', 'motor', 'FMI 1/17/18 = pressão real baixa: confirme com manômetro antes de trocar o sensor.'],
  [101, 'Pressão do cárter (blow-by)', 'motor', 'Respiro entupido, separador de óleo ou desgaste interno.'],
  [102, 'Pressão de turbo / coletor de admissão', 'ar', 'Vazamento na linha de ar, intercooler, atuador do turbo VGT.'],
  [103, 'Rotação do turbo', 'ar', 'Sensor de rotação do turbo; desgaste de mancais.'],
  [105, 'Temperatura do ar no coletor de admissão', 'ar', 'Compare com a ambiente com o motor frio.'],
  [108, 'Pressão barométrica', 'ar', 'Normalmente dentro da ECU; compare com a pressão de turbo com o motor desligado.'],
  [110, 'Temperatura do líquido de arrefecimento', 'arref', 'Compare com termômetro infravermelho; FMI 0/15/16 = superaquecimento real.'],
  [111, 'Nível do líquido de arrefecimento', 'arref', 'Sensor no reservatório de expansão; procure vazamentos.'],
  [157, 'Pressão do rail (common rail)', 'comb', 'Falta de pressão: alimentação, válvula reguladora, retorno dos injetores, bomba de alta.'],
  [158, 'Tensão da chave (pós-chave, linha 15)', 'elet', 'Queda de tensão no circuito da ignição ou no relé.'],
  [164, 'Pressão de controle da injeção', 'comb', 'Sistemas de injeção com amplificação hidráulica.'],
  [167, 'Tensão do sistema de carga (alternador)', 'elet', 'Correia, regulador, cabos B+ e massa do alternador.'],
  [168, 'Tensão da bateria / alimentação da ECU', 'elet', 'Faça teste de queda de tensão nos cabos e massas da ECU com carga.'],
  [171, 'Temperatura do ar ambiente', 'veic', 'Sensor no para-choque/espelho.'],
  [172, 'Temperatura do ar na entrada do filtro', 'ar', 'Sensor antes do turbo.'],
  [173, 'Temperatura dos gases de escape', 'pos', 'Sonda térmica (termopar/PT200); verifique o chicote perto do escape.'],
  [174, 'Temperatura do combustível', 'comb', 'Combustível quente reduz potência; verifique retorno e resfriador.'],
  [175, 'Temperatura do óleo do motor', 'motor', 'Compare com a temperatura do líquido de arrefecimento.'],
  [177, 'Temperatura do óleo da transmissão', 'veic', 'Nível de óleo, trocador de calor, uso do retarder.'],
  [190, 'Rotação do motor', 'motor', 'Sensor do volante (indutivo ou Hall): folga, limpeza, dentes e resistência.'],
  [247, 'Horas totais do motor', 'motor', 'Informativo.'],
  [412, 'Temperatura do EGR', 'ar', 'Resfriador do EGR (vazamento interno de água gera fumaça branca).'],
  [512, 'Torque solicitado pelo motorista', 'veic', 'Informativo da rede.'],
  [513, 'Torque real do motor', 'veic', 'Informativo da rede.'],
  [597, 'Interruptor do freio', 'veic', 'Ajuste e alimentação do interruptor do pedal.'],
  [598, 'Interruptor da embreagem', 'veic', 'Ajuste do interruptor; influencia o piloto automático.'],
  [626, 'Relé de pré-aquecimento / partida a frio', 'elet', 'Relé e resistência do aquecedor de admissão (grade).'],
  [627, 'Alimentação de energia da ECU', 'elet', 'Fusíveis, relé principal e massa da ECU.'],
  [629, 'Controlador nº 1 (ECU)', 'elet', 'Falha interna, alimentação instável ou software. Verifique alimentação antes de condenar.'],
  [630, 'Memória de calibração', 'elet', 'Reprogramação/atualização necessária.'],
  [633, 'Atuador de combustível 1 (válvula reguladora)', 'comb', 'Resistência da bobina e comando PWM da ECU.'],
  [636, 'Sensor de posição do motor (comando de válvulas)', 'motor', 'Sinal de fase; folga, sujeira, chicote, sincronismo com o 190/637.'],
  [637, 'Sensor de sincronismo (virabrequim)', 'motor', 'Falha de sincronismo impede ou dificulta a partida.'],
  [639, 'Rede J1939 nº 1 (CAN principal)', 'elet', 'Meça ~60 Ω entre CAN-H e CAN-L com a bateria desligada (veja Códigos → Rede CAN).'],
  [641, 'Atuador do turbo de geometria variável (VGT)', 'ar', 'Atuador eletrônico/pneumático travado, carbonização das aletas.'],
  [647, 'Embreagem do ventilador (viscosa)', 'arref', 'Comando PWM da embreagem e sensor de rotação do ventilador.'],
  [651, 'Injetor — cilindro 1', 'comb', 'Resistência da bobina, chicote do cabeçote e conectores dos injetores.'],
  [652, 'Injetor — cilindro 2', 'comb', 'Idem SPN 651.'],
  [653, 'Injetor — cilindro 3', 'comb', 'Idem SPN 651.'],
  [654, 'Injetor — cilindro 4', 'comb', 'Idem SPN 651.'],
  [655, 'Injetor — cilindro 5', 'comb', 'Idem SPN 651.'],
  [656, 'Injetor — cilindro 6', 'comb', 'Idem SPN 651.'],
  [677, 'Relé do motor de partida', 'elet', 'Relé de partida e circuito do terminal 50.'],
  [723, 'Rotação do motor — sensor 2', 'motor', 'Segundo sensor de rotação (redundância).'],
  [1081, 'Lâmpada de espera para partida (pré-aquecimento)', 'elet', 'Lâmpada/saída do painel.'],
  [1127, 'Pressão de turbo 1', 'ar', 'Linhas e sensor de pressão do turbo.'],
  [1136, 'Temperatura interna da ECU', 'elet', 'ECU superaquecida (montada no motor) ou sensor interno.'],
  [1209, 'Pressão dos gases de escape', 'pos', 'Contrapressão: DPF entupido, freio-motor, sensor.'],
  [1347, 'Bomba de combustível / unidade dosadora', 'comb', 'Válvula de dosagem da bomba de alta.'],
  [1569, 'Redução de torque por proteção do motor', 'motor', 'Consequência de outra falha (temperatura, pressão, ARLA): trate a causa.'],
  [1761, 'Nível do tanque de ARLA 32', 'pos', 'Sensor de nível/temperatura do tanque (unidade combinada).'],
  [2630, 'Temperatura na saída do intercooler', 'ar', 'Intercooler sujo/obstruído ou sensor.'],
  [2659, 'Vazão mássica do EGR', 'ar', 'Venturi/sensores de pressão diferencial do EGR.'],
  [2791, 'Comando da válvula EGR', 'ar', 'Atuador e chicote da EGR.'],
  [3031, 'Temperatura do ARLA no tanque', 'pos', 'Sensor combinado do tanque; aquecimento do ARLA.'],
  [3216, 'NOx na entrada do pós-tratamento (sensor 1)', 'pos', 'Sensor NOx de entrada: alimentação, CAN própria do sensor, contaminação.'],
  [3226, 'NOx na saída do pós-tratamento (sensor 2)', 'pos', 'Sensor NOx de saída: usado para calcular a eficiência do SCR.'],
  [3242, 'Temperatura na entrada do DPF', 'pos', 'Sonda de temperatura; importante para a regeneração.'],
  [3246, 'Temperatura na saída do DPF', 'pos', 'Sonda de temperatura.'],
  [3251, 'Pressão diferencial do DPF', 'pos', 'Mangueiras do sensor trincadas/entupidas antes de condenar o filtro.'],
  [3361, 'Unidade dosadora de ARLA', 'pos', 'Bico dosador entupido/cristalizado, pressão da bomba de ARLA.'],
  [3363, 'Aquecimento do tanque de ARLA', 'pos', 'Válvula de água quente do tanque ou resistência elétrica.'],
  [3364, 'Qualidade do ARLA 32', 'pos', 'ARLA diluído ou contaminado: meça com refratômetro (32,5% ureia). Drene e lave o tanque se necessário.'],
  [3480, 'Pressão de combustível do pós-tratamento', 'pos', 'Sistema de injeção de diesel no escape (regeneração ativa).'],
  [3556, 'Dosador de hidrocarboneto (7º injetor)', 'pos', 'Bico de diesel no escape carbonizado ou travado.'],
  [3719, 'Carga de fuligem do DPF (%)', 'pos', 'Faça regeneração; se voltar rápido, procure a causa (injetor, EGR, turbo, uso só urbano).'],
  [3936, 'Sistema do filtro de partículas (DPF)', 'pos', 'Geral do DPF; veja os demais códigos associados.'],
  [4094, 'NOx acima do limite por qualidade do reagente', 'pos', 'Mesma linha do SPN 3364: confira o ARLA.'],
  [4334, 'Pressão do ARLA no dosador', 'pos', 'Bomba de ARLA, filtro, linhas congeladas ou entupidas.'],
  [4360, 'Temperatura na entrada do catalisador SCR', 'pos', 'Sonda de temperatura do SCR.'],
  [4363, 'Temperatura na saída do catalisador SCR', 'pos', 'Sonda de temperatura do SCR.'],
  [4364, 'Eficiência de conversão do SCR', 'pos', 'Fontes técnicas citam como causas: ARLA ruim, sensor NOx com desvio, depósitos de ureia e dosador. Verifique nessa ordem.'],
  [4765, 'Temperatura na entrada do DOC', 'pos', 'Sonda de temperatura do catalisador de oxidação.'],
  [5246, 'Indução do operador (severidade do SCR)', 'pos', 'É o aviso de redução de potência que acompanha outra falha do SCR/ARLA. Corrija a causa raiz.'],
];

// ---------------- Famílias de motores ----------------
// [marca, família, configuração, injeção, aplicações típicas no Brasil]
export const ENGINES = [
  ['Scania', 'DC07', '6 cilindros em linha, 6,7 L — 220 / 250 / 280 cv', 'Common rail XPI', 'Série P (urbano e distribuição)'],
  ['Scania', 'DC09', '5 cilindros em linha, 9,3 L — 280 / 320 / 360 cv', 'Common rail XPI (Euro 5/6)', 'Série P/G, ônibus, motores industriais'],
  ['Scania', 'DC13 (163–166)', '6 cilindros em linha, 12,7 L (130 × 160 mm), ordem de ignição 1-5-3-6-2-4 — 410 / 450 / 500 / 540 cv', 'Common rail XPI (Euro 5/6); injetor-bomba (PDE) em gerações Euro 3', 'Séries P, G, R e S'],
  ['Scania', 'DC13 Super (173–176)', '6 cilindros em linha, 12,74 L, DOHC — 420 / 460 / 500 / 560 cv', 'Common rail XPI; Twin SCR', 'Linha Super (P/G/R/S/XT)'],
  ['Scania', 'DC16 (120–123)', 'V8, 16,4 L — 530 / 590 / 660 / 770 cv', 'Conforme a geração (PDE / XPI)', 'R/S V8'],
  ['Volvo', 'D11', '6 cilindros em linha, 10,8 L', 'Injetor-bomba eletrônico (EUI)', 'FM, FMX'],
  ['Volvo', 'D13 (D13C)', '6 cilindros em linha, 12,8 L — 420 a 540 cv (2.600 Nm no 540)', 'Injetor-bomba eletrônico (EUI)', 'FH, FM, FMX'],
  ['Mercedes-Benz', 'OM 924 LA / OM 926 LA', '4 cil. 4,8 L / 6 cil. 7,2 L', 'Bomba unitária (PLD) por cilindro', 'Accelo, Atego (Euro 3/5)'],
  ['Mercedes-Benz', 'OM 457 LA', '6 cilindros em linha, 12 L', 'Bomba unitária (PLD)', 'Axor, ônibus O 500'],
  ['Mercedes-Benz', 'OM 460 LA', '6 cilindros em linha, 12,8 L', 'Bomba unitária (PLD)', 'Axor e Actros (Euro 5)'],
  ['Mercedes-Benz', 'OM 470 / OM 471', '6 cilindros em linha, 10,7 L / 12,8 L', 'Common rail com amplificação de pressão (X-Pulse)', 'Actros e Arocs (P8 / Euro 6)'],
  ['MAN / VW', 'D08 (D0836)', '6 cilindros em linha, 6,9 L', 'Common rail', 'Constellation, Worker, TGM'],
  ['MAN', 'D26 (D2676)', '6 cilindros em linha, 12,4 L', 'Common rail', 'TGX, TGS'],
  ['Cummins', 'ISF 2.8 / 3.8', '4 cilindros em linha', 'Common rail Bosch', 'Leves e utilitários, Delivery'],
  ['Cummins', 'ISB 4.5 / 6.7', '4 ou 6 cilindros em linha', 'Common rail Bosch', 'Médios, ônibus, máquinas'],
  ['Cummins', 'ISL 8.9', '6 cilindros em linha, 8,9 L', 'Common rail', 'Constellation, ônibus rodoviários'],
  ['Cummins', 'ISX / X15', '6 cilindros em linha, 15 L', 'Common rail XPI', 'Pesados (exportação/norte-americanos)'],
  ['MWM', '4.12 / 6.12 / Acteon', '4 ou 6 cilindros em linha', 'Common rail Bosch (versões eletrônicas)', 'VW Delivery/Worker, Ford Cargo, máquinas agrícolas'],
  ['FPT (Iveco)', 'NEF 4 / NEF 6 (N45/N67)', '4 cil. 4,5 L / 6 cil. 6,7 L', 'Common rail Bosch', 'Tector, Case/New Holland'],
  ['FPT (Iveco)', 'Cursor 9 / 11 / 13', '6 cilindros em linha, 8,7 / 11,1 / 12,9 L (S-Way: 360 / 460 / 530–550 hp)', 'Common rail (Euro 5/6); injetor-bomba em Cursor Euro 3', 'Stralis, Hi-Way, S-Way, máquinas'],
  ['PACCAR (DAF)', 'MX-11 / MX-13', '6 cilindros em linha, 10,8 L / 12,9 L (XF Euro 6: 428 a 530 hp)', 'Alta pressão por common rail (Euro 6); MX-13 Euro 5 com injetor-bomba', 'DAF XF e CF'],
];

// ---------------- Emissões (PROCONVE pesados) ----------------
// [fase, equivalência, vigência, tecnologia típica, combustível, fonte]
export const PHASES = [
  ['P5', 'Euro III', '2006 → 2011', 'Gerenciamento eletrônico; geralmente sem pós-tratamento.', 'S500 / S1800', ['dieselnetBr', 'icctP7']],
  ['P6', 'Euro IV', 'Não implantada', 'Pulou-se para a P7 por falta de diesel de baixo enxofre na época.', '—', ['icctP7']],
  ['P7', 'Euro V', '2012 → 2022', 'SCR com ARLA 32 (maioria) ou EGR; OBD básico. Exige diesel S10 (S50 na transição).', 'S10', ['icctP7', 'dieselnetBr']],
  ['P8', 'Euro VI', 'Homologações 2022; todos os novos a partir de 01/01/2023', 'EGR + DOC + DPF + SCR com ARLA, sensores NOx, OBD ampliado e regeneração do DPF.', 'S10', ['conama490', 'icctP8']],
];

// ---------------- Fluidos ----------------
export const FLUIDS = [
  ['ARLA 32 (AdBlue)', [
    'Solução de 32,5% de ureia técnica de alta pureza em água desmineralizada, conforme ABNT NBR ISO 22241.',
    'Congela a cerca de −11 °C; ao descongelar pode ser usado de novo — o congelamento não estraga o produto.',
    'Medição em campo com refratômetro próprio para ARLA (32,5% de ureia ≈ 31,0 °Brix na escala de calibração).',
    'Nunca use ureia agrícola, água de torneira ou aditivos: contaminam o catalisador SCR e o dosador.',
    'Armazene em local fresco, longe do sol, em embalagem limpa e fechada; contaminação torna o produto impróprio.',
  ], ['ibamaArla', 'vdaAdblue', 'basfAdblue']],
  ['Diesel S10 e S500', [
    'S10: enxofre máximo de 10 mg/kg (ppm). Obrigatório para motores P7 e P8 com SCR/DPF.',
    'S500: enxofre máximo de 500 mg/kg. Uso restrito a veículos antigos e aplicações permitidas pela ANP.',
    'Diesel com enxofre alto em motor P7/P8 danifica catalisadores e sensores e aumenta a fuligem no DPF.',
    'A especificação vigente é a Resolução ANP nº 968/2024, que substituiu a Resolução ANP nº 50/2013.',
  ], ['anp968']],
];

// ---------------- Procedimentos gerais (boas práticas) ----------------
export const PROCEDURES = [
  ['Sensor de 3 fios (pressão/posição)', 'plug', [
    'Com a chave ligada e o conector desligado, meça a referência entre o fio de alimentação e a massa do sensor: deve dar ~5 V.',
    'Meça a massa do sensor contra a massa da bateria: menos de 0,1 V de diferença.',
    'Ligue o conector e meça o sinal (back-probe): deve variar de forma suave conforme a grandeza muda.',
    'FMI 3: sinal alto/aberto. FMI 4: sinal em curto com massa. Confira continuidade até a ECU com tudo desligado.',
  ]],
  ['Sensor de rotação indutivo (2 fios)', 'gauge', [
    'Meça a resistência da bobina (ver o manual: costuma ficar na casa das centenas a pouco mais de mil ohms).',
    'Dando partida, meça tensão alternada (VAC) entre os fios: deve aparecer sinal que aumenta com a rotação.',
    'Verifique folga ao volante, limpeza da ponta (limalha) e dentes danificados da roda fônica.',
  ]],
  ['Teste de queda de tensão (massas e positivos)', 'bolt', [
    'Meça com o circuito trabalhando (carga ligada ou motor de partida girando), nunca em vazio.',
    'Ponta vermelha no polo da bateria e preta no ponto de chegada (borne do componente).',
    'Referência prática: até ~0,2 V por conexão e ~0,5 V no circuito inteiro; mais que isso indica mau contato ou cabo fino.',
  ]],
  ['Rede CAN sem comunicação', 'network', [
    'Bateria desligada: resistência entre CAN-H e CAN-L ≈ 60 Ω (duas terminações de 120 Ω).',
    'Chave ligada: CAN-H e CAN-L em torno de 2,5 V em repouso; nunca 0 V ou tensão de bateria.',
    'Desligue os módulos um a um para achar o que derruba a rede.',
  ]],
  ['Regeneração do DPF', 'drop', [
    'Antes de forçar regeneração, corrija falhas que geram fuligem (injetor, EGR, turbo, sensores de pressão/temperatura).',
    'Inspecione as mangueiras do sensor de pressão diferencial (SPN 3251) — trincas causam leitura falsa.',
    'Regeneração parada: área ventilada, longe de materiais inflamáveis, seguindo o procedimento do fabricante no software oficial.',
  ]],
  ['Segurança na oficina', 'shield', [
    'Common rail trabalha com pressões acima de 1.600 bar: espere a pressão cair antes de abrir linhas de alta.',
    'Desligue a bateria antes de soldar no chassi e desconecte as ECUs conforme o manual.',
    'Torques e ajustes: use sempre o valor do manual do número de chassi/motor — nunca valores genéricos.',
  ]],
];

// ---------------- Glossário ----------------
export const GLOSSARY = [
  ['ABS', 'Sistema antitravamento das rodas na frenagem.'],
  ['AMT', 'Câmbio manual automatizado (ex.: I-Shift, Opticruise, PowerShift, ZF TraXon).'],
  ['ARLA 32', 'Agente redutor líquido de NOx automotivo — no exterior, AdBlue/DEF.'],
  ['ASR', 'Controle de tração: evita patinar a roda motriz.'],
  ['Common rail', 'Injeção com uma galeria de combustível sob alta pressão constante e injetores comandados pela ECU.'],
  ['DEF', 'Diesel Exhaust Fluid — mesmo que ARLA 32.'],
  ['Derate / indução', 'Redução de potência imposta pela ECU para proteger o motor ou forçar reparo de emissões.'],
  ['DOC', 'Catalisador de oxidação: queima HC/CO e gera calor para a regeneração do DPF.'],
  ['DPF', 'Filtro de partículas diesel: retém fuligem e a queima na regeneração.'],
  ['DTC', 'Código de falha de diagnóstico.'],
  ['EBS', 'Freio com controle eletrônico (comando elétrico das válvulas de freio a ar).'],
  ['ECAS', 'Suspensão a ar controlada eletronicamente.'],
  ['ECU / ECM', 'Unidade de controle eletrônico (do motor, câmbio, freios…).'],
  ['EGR', 'Recirculação dos gases de escape para reduzir NOx.'],
  ['EUI / PDE', 'Injetor-bomba: bomba e injetor numa só peça, acionada pelo comando de válvulas.'],
  ['FMI', 'Failure Mode Identifier — o tipo de defeito no padrão J1939 (0 a 31).'],
  ['Freeze frame', 'Dados congelados no momento em que a falha foi registrada.'],
  ['J1939', 'Padrão SAE de comunicação CAN para veículos pesados e máquinas.'],
  ['MIL', 'Lâmpada indicadora de mau funcionamento (luz de injeção/emissões).'],
  ['NOx', 'Óxidos de nitrogênio: poluente reduzido pelo EGR e pelo SCR.'],
  ['OBD', 'Diagnóstico de bordo: monitora sistemas de emissões e registra falhas.'],
  ['PGN', 'Parameter Group Number — identifica a mensagem J1939 que carrega os SPNs.'],
  ['PLD / UP', 'Bomba unitária por cilindro ligada ao injetor por tubo curto (Mercedes-Benz e outros).'],
  ['PTO', 'Tomada de força para implementos.'],
  ['PWM', 'Sinal modulado por largura de pulso, usado para comandar atuadores.'],
  ['Retarder / Intarder', 'Freio auxiliar hidráulico na transmissão ou no cardã.'],
  ['RMI', 'Repair and Maintenance Information — acesso regulamentado à informação de reparo.'],
  ['SCR', 'Redução catalítica seletiva: usa ARLA 32 para converter NOx em nitrogênio e água.'],
  ['SERMI', 'Esquema europeu de credenciamento de oficinas para funções de segurança/antifurto.'],
  ['SPN', 'Suspect Parameter Number — qual componente/parâmetro está com falha (J1939).'],
  ['VCI', 'Interface de comunicação entre o computador e o veículo.'],
  ['VGT', 'Turbo de geometria variável.'],
];

// ---------------- Consultas ----------------
export const spnByNumber = new Map(SPNS.map((s) => [s[0], s]));

// "MAN / VW", "FPT (Iveco)" e "Case / New Holland" → partes comparáveis com os nomes de marca do acervo.
const brandParts = (s) => s.split(/[/()]/).map((x) => norm(x)).filter(Boolean);

/** Portais e motores ligados a uma marca do acervo (ex.: "VW / MAN" encontra "MAN / VW" e "MAN"). */
export function kbForBrand(name) {
  const mine = new Set(brandParts(name));
  const hit = (b) => brandParts(b).some((p) => mine.has(p));
  return { portals: PORTALS.filter((p) => hit(p[0])), engines: ENGINES.filter((e) => hit(e[0])) };
}

const INDEX = [
  ...PORTALS.map(([b, t]) => ({ title: `${b}: ${t}`, sub: 'Portal oficial / software de diagnóstico', icon: 'external', tab: 'portais', q: b })),
  ...SPNS.map(([n, t]) => ({ title: `SPN ${n} — ${t}`, sub: 'SAE J1939', icon: 'alert', tab: 'spn', q: String(n) })),
  ...ENGINES.map(([b, f, , inj]) => ({ title: `${b} ${f}`, sub: inj, icon: 'engine', tab: 'motores', q: f })),
  ...PHASES.map(([p, e]) => ({ title: `PROCONVE ${p} (${e})`, sub: 'Emissões', icon: 'shield', tab: 'emissoes', q: '' })),
  ...FLUIDS.map(([t]) => ({ title: t, sub: 'Fluidos', icon: 'drop', tab: 'emissoes', q: '' })),
  ...PROCEDURES.map(([t]) => ({ title: t, sub: 'Procedimento de diagnóstico', icon: 'wrench', tab: 'procedimentos', q: '' })),
  ...GLOSSARY.map(([t, d]) => ({ title: t, sub: d, icon: 'book', tab: 'glossario', q: t })),
].map((e) => ({ ...e, hay: norm(e.title + ' ' + e.sub) }));

export function searchKb(query) {
  const terms = norm(query).split(' ').filter(Boolean);
  if (!terms.length) return [];
  return INDEX.filter((e) => terms.every((t) => e.hay.includes(t)));
}
