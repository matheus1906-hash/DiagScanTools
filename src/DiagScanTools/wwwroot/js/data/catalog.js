// Catálogo: carrega o índice do Drive e classifica cada documento por área, marca, sistema e tipo.
// Tudo roda localmente, em memória, em poucos milissegundos.

export const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Corrige nomes "mojibake" (ex.: "EvoluÃ§Ã£o" -> "Evolução")
function fixMojibake(s) {
  if (!/Ã.|Â./.test(s)) return s;
  try { return decodeURIComponent(escape(s)); } catch { return s; }
}

export function cleanName(name) {
  let s = fixMojibake(name);
  s = s.replace(/\.(pdf|docx?|pptx?|xlsx?|odt|jpe?g|png)'?$/i, '');
  s = s.replace(/^c[óo]pia de\s+/i, '');
  s = s.replace(/^\d{6,}[-_ ]+/, '');          // ids numéricos de sites de apostilas
  s = s.replace(/\s*\(\d+\)\s*$/, '');          // " (1)"
  s = s.replace(/[-_ ]pdf\b/gi, ' ');
  s = s.replace(/[_]+/g, ' ').replace(/-+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (s === s.toLowerCase() && s.length > 3) s = s.charAt(0).toUpperCase() + s.slice(1);
  return s || name;
}

export const stripEmoji = (s) => s.replace(/[\p{Extended_Pictographic}➖️]/gu, '').replace(/\s{2,}/g, ' ').trim();

// ---------------- Marcas ----------------
// [nome, cor, padrões (regex sobre texto normalizado)]
export const BRANDS = [
  ['Scania', '#1F4E9D', /\bscania\b|\bdc ?(9|11|12|13|16)\b|\bgrs ?\d|\bopticruise\b/],
  ['Volvo', '#2A5CAA', /\bvolvo\b|\bfh ?(12|13|16)?\b|\bvm ?(220|260|270|330)?\b|\bd13\b|\bd11\b|\bi ?shift\b|\bvcu\b|\bb7r\b|\bmid ?\d/],
  ['DAF', '#C8102E', /\bdaf\b|\bpaccar\b|\bxf ?105\b|\bcf ?85\b/],
  ['Mercedes-Benz', '#5F6B7A', /\bmercedes\b|\bmbb?\b|\batego\b|\baxor\b|\bactros\b|\baccelo\b|\bsprinter\b|\bblue ?tec\b|\bom ?\d{3}|\b1620\b|\b366\b/],
  ['VW / MAN', '#0E5DA8', /\bvw\b|\bvolkswagen\b|\bconstell|\bdelivery\b|\bworker\b|\bman\b|\btgx\b|\btgs\b|\bd08\b|\bttc ?346\b/],
  ['Iveco', '#1A3F8F', /\biveco\b|\bdaily\b|\bstralis\b|\btector\b|\bcursor\b|\beuro ?cargo\b|\beuro ?tech\b|\bhi ?way\b/],
  ['Ford', '#1351A8', /\bford\b|\bcargo\b|\bf ?4000\b|\bf ?350\b/],
  ['Cummins', '#C8102E', /\bcummins\b|\bcumm?is\b|\bcumins\b|\bisf\b|\bisl\b|\bisb\b|\bisc\b|\bism\b|\bisx\b/],
  ['MWM', '#00843D', /\bmwm\b|\bacteon\b|\bsprint\b/],
  ['International / Maxion', '#B5121B', /\bmaxion\b|\binternational\b|\bnavistar\b/],
  ['Sinotruk', '#D52B1E', /\bsinotru|\bhowo\b|\bsitrak\b/],
  ['Agrale', '#E2231A', /\bagrale\b/],
  ['Hyundai', '#002C5F', /\bhyundai\b|\bhd ?(78|80)\b/],
  ['Mitsubishi', '#E60012', /\bmitsubishi\b|\bl ?200\b|\bcanter\b/],
  ['Toyota', '#EB0A1E', /\btoyota\b|\bbandeirante\b|\bhilux\b/],
  ['Randon', '#004A99', /\brandon\b/],
  // linha amarela / verde
  ['Caterpillar', '#E8A317', /\bcaterpill?ar\b|\bcatterpillar\b|(?<!bob )\bcat\b|\b(320|330|336|416|420|924|938|950|966|140|120)[a-z]?\b(?=.*\bcat)/],
  ['John Deere', '#367C2B', /\bjohn deere\b|\bjhon deere\b|\bdeere\b|\bjd\b/],
  ['Case', '#C8102E', /\bcase\b|\bpuma\b|\bmagnum\b|\bpatriot\b|\bfarmall\b/],
  ['New Holland', '#0052A5', /\bnew holland\b|\bnh\b/],
  ['Massey Ferguson', '#C8102E', /\bmassey\b|\bfergu/],
  ['Valtra', '#D61E2A', /\bvaltra\b|\bvalmet\b/],
  ['JCB', '#E0A400', /\bjcb\b/],
  ['Bobcat', '#E2582A', /\bbobcat\b/],
  ['Komatsu', '#1B3F8B', /\bkomatsu\b/],
  ['XCMG', '#F2A900', /\bxcmg\b/],
  ['Doosan', '#00539B', /\bdoosan\b|\bdaewoo\b/],
  ['Dynapac', '#E87722', /\bdynapac\b/],
  ['Bomag', '#E4A300', /\bbomag\b/],
  ['Hamm / Wirtgen', '#C9A400', /\bhamm\b|\bwirtgen\b/],
  ['Kubota', '#F28C00', /\bkubota\b/],
  ['Manitou', '#D52B1E', /\bmanitou\b/],
  ['Liebherr', '#E9B600', /\bliebherr\b/],
  ['Sany', '#D7000F', /\bsany\b/],
  ['LiuGong', '#004EA2', /\bliugong\b/],
  ['Lonking', '#E60012', /\blonking\b/],
  ['XGMA', '#E60012', /\bxgma\b/],
  ['Mahindra', '#C8102E', /\bmahindra\b/],
  ['Stara', '#E30613', /\bstara\b/],
  ['Montana', '#1B5E20', /\bmontana\b/],
  ['Muller', '#2E7D32', /\bmuller\b/],
  ['Santal', '#2E7D32', /\bsantal\b/],
  ['FiatAllis', '#D4A017', /\bfiat ?allis\b|\bfiatallis\b/],
  ['Hyster', '#E8A317', /\bhyster\b/],
  ['Yale', '#F2C200', /\byale\b/],
  ['Toyota Empilhadeiras', '#EB0A1E', /\btoyota empilhadeira/],
  ['Jungheinrich', '#F4A300', /\bjungheinrich\b/],
  ['Cesab', '#C8102E', /\bcesab\b/],
  ['Sandvik', '#00508C', /\bsandvik\b|\btamrock\b/],
  ['Perkins', '#00529B', /\bperkins\b/],
  // fornecedores de sistemas
  ['Bosch', '#E20015', /\bbosch\b|\bdenox ?tronic\b|\bcp ?[1-4]\b|\bedc ?\d/],
  ['Delphi', '#A6192E', /\bdelphi\b|\bdps\b|\bdp ?2\d\d\b|\bcav\b|\beui\b|\beup\b/],
  ['Denso', '#DC0032', /\bdenso\b/],
  ['ZF', '#00549F', /\bzf\b|\bastronic\b|\becosplit\b|\b16 ?s\b|\b9 ?s\b/],
  ['Eaton', '#005EB8', /\beaton\b|\bfuller\b|\bultra ?shift\b|\brto ?\d|\bfts ?\d|\bfs ?\d{4}/],
  ['Wabco / Knorr', '#00487A', /\bwabco\b|\bknorr\b|\bebs\b/],
];
const BRAND_COLOR = Object.fromEntries(BRANDS.map(([n, c]) => [n, c]));
export const brandColor = (n) => BRAND_COLOR[n] || '#64748B';

// Pastas que já indicam a marca diretamente
const FOLDER_BRAND = [
  [/^valtra|valmet/, 'Valtra'], [/john deere|jhon deere/, 'John Deere'], [/^cat$|caterpillar/, 'Caterpillar'],
  [/toyota empilhadeira/, 'Toyota Empilhadeiras'], [/yale/, 'Yale'], [/massey|fergu/, 'Massey Ferguson'],
  [/sandvik|tamrock/, 'Sandvik'], [/wirtgen|hamm/, 'Hamm / Wirtgen'], [/kubota/, 'Kubota'], [/jungheinrich/, 'Jungheinrich'],
  [/cesab/, 'Cesab'], [/^iveco$/, 'Iveco'], [/^maxion$/, 'International / Maxion'], [/^mwm$/, 'MWM'], [/^scania$/, 'Scania'],
  [/sinotruk/, 'Sinotruk'],
];

// ---------------- Sistemas ----------------
export const SYSTEMS = {
  arla:     { name: 'ARLA 32 / SCR', color: '#0EA5E9', icon: 'drop' },
  eletrica: { name: 'Elétrica e injeção', color: '#F5A524', icon: 'bolt' },
  injecao:  { name: 'Bombas e bicos', color: '#EF4444', icon: 'fuel' },
  motor:    { name: 'Motores', color: '#8B5CF6', icon: 'engine' },
  cambio:   { name: 'Câmbio e transmissão', color: '#10B981', icon: 'gear' },
  diferencial: { name: 'Diferencial e eixos', color: '#14B8A6', icon: 'axle' },
  freios:   { name: 'Freios e pneumática', color: '#F97316', icon: 'brake' },
  ar:       { name: 'Ar-condicionado', color: '#38BDF8', icon: 'snow' },
  hidraulica: { name: 'Hidráulica', color: '#6366F1', icon: 'hydraulic' },
  torque:   { name: 'Torque e regulagem', color: '#EAB308', icon: 'wrench' },
  geral:    { name: 'Geral / máquina completa', color: '#64748B', icon: 'book' },
};
const FOLDER_SYSTEM = [
  [/^ar condicionado/, 'ar'], [/^arla/, 'arla'], [/^bombas e bicos/, 'injecao'], [/^cambios/, 'cambio'],
  [/^diferencial/, 'diferencial'], [/^eletrica e injecao/, 'eletrica'], [/^motores/, 'motor'],
  [/^pneumatica|freios/, 'freios'], [/^torque e regulagem/, 'torque'],
];
const NAME_SYSTEM = [
  [/\barla\b|\bscr\b|\badblue\b|\bdenox|\bpos tratamento\b|\bdpf\b|\bblue ?tec/, 'arla'],
  [/\bhidraul|\bhydraul/, 'hidraulica'],
  [/\bfreio|\bpneumat|\bebs\b|\babs\b|\bbrake/, 'freios'],
  [/\bcambio|\bcaixa|\btransmiss|\bgearbox|\btransmission\b|\bpower ?shift/, 'cambio'],
  [/\bdiferencial|\beixo\b|\baxle/, 'diferencial'],
  [/\bbomba injetora|\bbico|\binjetor|\bcommon rail\b|\bunidade injetora/, 'injecao'],
  [/\beletric|\beletron|\besquema|\bdiagrama|\bwiring|\belectrical|\bpinagem|\bmodulo|\bsensor|\bcan\b|\brede\b/, 'eletrica'],
  [/\btorque|\bregulagem|\bvalvulas\b/, 'torque'],
  [/\bmotor|\bengine/, 'motor'],
  [/\bar condicionado|\bclimatiz/, 'ar'],
];

// ---------------- Tipos de documento ----------------
export const TYPES = {
  esquema:  { name: 'Esquema elétrico', color: '#F5A524', icon: 'schematic' },
  codigos:  { name: 'Códigos de falha', color: '#EF4444', icon: 'alert' },
  servico:  { name: 'Manual de serviço', color: '#3B82F6', icon: 'wrench' },
  operador: { name: 'Manual do operador', color: '#06B6D4', icon: 'book' },
  pecas:    { name: 'Catálogo de peças', color: '#10B981', icon: 'parts' },
  tabela:   { name: 'Tabelas e regulagem', color: '#EAB308', icon: 'table' },
  curso:    { name: 'Treinamento / apostila', color: '#8B5CF6', icon: 'cap' },
  doc:      { name: 'Documento técnico', color: '#64748B', icon: 'doc' },
};
const TYPE_RULES = [
  ['esquema', /\besquema|\bdiagrama|\bwiring|\bpinagem|\bpinos?\b|\bconector|\belectrical schematic|\bschematic/],
  ['codigos', /\bcodigo|\bcodigos|\bfalha|\bfault|\bdtc\b|\berro|\bblink/],
  ['pecas', /\bcatalogo|\bpecas\b|\bparts\b|\blista de pecas/],
  ['operador', /\boperacao|\boperador|\boperator|\bmanual do proprietario/],
  ['tabela', /\btabela|\btorque|\bregulagem|\bsincronismo|\bsincroniz|\bcalibra|\bpressao/],
  ['curso', /\btreinamento|\bapostila|\bcurso|\bebook|\bapresenta|\bpalestra|\bparticipante|\bteoria/],
  ['servico', /\bmanual|\bservice|\bservico|\boficina|\breparo|\brepair|\bdesmontagem|\bmontagem|\bdiagnos|\bteste/],
];

let DATA = null;
const collate = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true }).compare;

const getJson = async (url) => {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
};

export async function loadCatalog() {
  // Os dois índices são pedidos juntos. O extra.json (arquivos importados de fora do Drive) é opcional.
  const [raw, extra] = await Promise.all([
    getJson('data/catalog.json').catch((e) => { throw new Error('Índice do acervo indisponível (' + e.message + ').'); }),
    getJson('data/extra.json').catch(() => null),
  ]);
  if (extra) mergeExtra(raw, extra);
  return buildIndex(raw);
}

// Pastas importadas de .zip baixados do Google Drive: o zip ganha um sufixo de data ("-20261211T122455Z-1-001")
// e o "/" dos nomes vira "_". Aqui elas voltam a ter o mesmo caminho das pastas do acervo.
const ZIP_STAMP = /-\d{8}T\d{6}Z-\d+-\d{3}$/;
const TOP_FIX = { 'CAMINHÕES, ÔNIBUS & CARRETAS_': ['CAMINHÕES, ÔNIBUS & CARRETAS'], 'LINHA AMARELA_VERDE & TRATORES': ['MÁQUINAS & TRATORES', 'LINHA AMARELA', 'VERDE & TRATORES'] };
export function fixImportedPath(p) {
  const segs = String(p || '').split('/').filter((x, i) => !(i === 0 && x === 'DiagScanTools BASE') && !ZIP_STAMP.test(x.trim()));
  const out = [];
  for (const x of segs) {
    if (!out.length && TOP_FIX[x]) out.push(...TOP_FIX[x]);
    else out.push(x.replace(/_+$/, '').replace(/_/g, ' / '));
  }
  return out.join('/');
}

function mergeExtra(raw, extra) {
  if (!Array.isArray(extra?.paths) || !Array.isArray(extra?.items)) return;
  const off = raw.paths.length;
  raw.paths = raw.paths.concat(extra.paths.map((x) => ({ ...x, p: fixImportedPath(x.p) })));
  raw.items = raw.items.concat(extra.items.map(([id, name, pidx, mod]) => [id, name, pidx + off, mod]));
}

const AREA_FOLDER = /^(maquinas( tratores)?|linha amarela( verde)?( tratores)?|verde tratores)$/;

/** Classificação que depende só da pasta: calculada uma vez por pasta, não por documento. */
function folderInfo(p) {
  const segs = p.p ? p.p.split('/') : [];
  const nsegs = segs.map((x) => norm(stripEmoji(x)));
  const top = nsegs[0] || '';
  let area = top.startsWith('maquinas') ? 'maquinas' : 'caminhoes';
  if (top.startsWith('torque') && /cat|valmet|valtra/.test(nsegs[1] || '')) area = 'maquinas';

  // Marcas da pasta, em ordem de prioridade.
  const brands = [];
  const add = (b) => { if (b && !brands.includes(b)) brands.push(b); };
  // Máquinas: a pasta da marca vem logo depois das pastas de área ("MÁQUINAS & TRATORES › LINHA AMARELA › VERDE & TRATORES").
  const bi = nsegs.findIndex((x, i) => i > 0 && !AREA_FOLDER.test(x));
  if (area === 'maquinas' && bi > 0) {
    const f = nsegs[bi];
    if (f === 'codigos de falhas') { const f2 = nsegs[bi + 1] || ''; for (const [re, b] of FOLDER_BRAND) if (re.test(f2)) add(b); if (/cat/.test(f2)) add('Caterpillar'); }
    else {
      for (const [re, b] of FOLDER_BRAND) if (re.test(f)) add(b);
      if (!brands.length) for (const [b, , re] of BRANDS) if (re.test(f)) { add(b); break; }
    }
  }
  for (const seg of nsegs.slice(1)) for (const [re, b] of FOLDER_BRAND) if (re.test(seg)) add(b);

  let sys = null;
  for (const seg of nsegs) { for (const [re, s] of FOLDER_SYSTEM) if (re.test(seg)) { sys = s; break; } if (sys) break; }
  const nFolder = nsegs.join(' ');
  return { ...p, segs, nsegs, nFolder, area, brands, sys, folder: segs.map(stripEmoji).join(' › ') };
}

const N_SYS = Object.fromEntries(Object.entries(SYSTEMS).map(([k, v]) => [k, norm(v.name)]));
const N_TYPE = Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, norm(v.name)]));
const N_BRAND = new Map();
const nBrand = (b) => { let n = N_BRAND.get(b); if (n === undefined) N_BRAND.set(b, (n = norm(b))); return n; };
const firstMatch = (rules, text) => { for (const [re, v] of rules) if (re.test(text)) return v; return null; };

export function buildIndex(raw) {
  const paths = raw.paths.map(folderInfo);
  const docs = [];
  const seen = new Map();
  for (const [id, name, pidx, mod] of raw.items) {
    const P = paths[pidx] || paths[0];
    const title = cleanName(name);
    const ext = (name.match(/\.([a-z0-9]+)'?$/i)?.[1] || '').toLowerCase();
    const nName = norm(title);
    const { nFolder, area } = P;

    // Duplicata (mesmo nome limpo na mesma pasta; pastas importadas têm outro índice mas o mesmo caminho): vira cópia.
    const key = nFolder + '|' + nName;
    const dupOf = seen.get(key);
    if (dupOf) { dupOf.copies.push(id); continue; }

    // Marcas: as da pasta primeiro, depois as citadas no nome do arquivo.
    const brands = P.brands.slice();
    for (const [b, , re] of BRANDS) if (re.test(nName) && !brands.includes(b)) brands.push(b);

    // Sistema: o nome do arquivo vence a pasta (há arquivos guardados na pasta "errada" no Drive).
    const byName = firstMatch(NAME_SYSTEM, nName) || (area === 'maquinas' ? firstMatch(NAME_SYSTEM, nFolder) : null);
    const sys = P.sys === 'torque' ? 'torque' : (byName || P.sys || 'geral');

    // Tipo de documento pelo nome.
    let type = 'doc';
    for (const [t, re] of TYPE_RULES) if (re.test(nName)) { type = t; break; }
    if (type === 'doc' && sys === 'torque') type = 'tabela';

    const d = {
      id, name, title, ext, mod, pidx, folder: P.folder,
      folderId: P.id, area, brands, brand: brands[0] || null, sys, type, copies: [],
      hay: [nName, ...brands.map(nBrand), N_SYS[sys], N_TYPE[type], nFolder, ext].join(' '),
      nTitle: nName,
    };
    seen.set(key, d);
    docs.push(d);
  }
  docs.sort((a, b) => collate(a.title, b.title)); // ordem alfabética pronta: busca sem termos não precisa reordenar
  const byId = new Map(docs.map((d) => [d.id, d]));
  for (const d of docs) for (const c of d.copies) byId.set(c, d);
  const all = facets(docs);
  DATA = { paths, docs, byId, facets: all, brands: all.brands.map(([b]) => b), generated: raw.generated, root: raw.root, total: raw.items.length };
  return DATA;
}

export const catalog = () => DATA;

/** Recorte do catálogo calculado uma vez por versão do catálogo (refeito se o catálogo for recarregado). */
export function memoCatalog(fn) {
  const memo = new WeakMap();
  return () => { if (!memo.has(DATA)) memo.set(DATA, fn(DATA)); return memo.get(DATA); };
}

export function facets(list) {
  const brands = new Map(), systems = new Map(), types = new Map(), areas = new Map();
  for (const d of list) {
    for (const b of d.brands) brands.set(b, (brands.get(b) || 0) + 1);
    systems.set(d.sys, (systems.get(d.sys) || 0) + 1);
    types.set(d.type, (types.get(d.type) || 0) + 1);
    areas.set(d.area, (areas.get(d.area) || 0) + 1);
  }
  const sort = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]);
  return { brands: sort(brands), systems: sort(systems), types: sort(types), areas: sort(areas) };
}

export const slug = (s) => norm(s).replace(/ /g, '-');
