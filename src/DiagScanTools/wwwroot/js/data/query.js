// Busca em linguagem natural ("esquema elétrico do arla do scania r540").
// 1) entende a frase: marcas, modelos, sistema e tipo de documento; ignora palavras de ligação;
// 2) cada palavra casa por radical (elétrico ≈ elétrica), por sinônimo/conceito e com tolerância a erro de digitação;
// 3) ordena por relevância (peso maior para palavras raras e para o título) em vez de exigir todas as palavras.
import { catalog, norm, BRANDS, SYSTEMS, TYPES } from './catalog.js';
import { modelsInQuery } from './models.js';

const STOP = new Set(('a o e as os um uma uns umas de da do das dos d em no na nos nas num numa para pra pro pros pras por pelo pela pelos pelas ' +
  'com sem sob que qual quais como onde quando ou se me eu meu minha meus minhas quero queria preciso precisava procuro procurando busco buscando ' +
  'buscar achar acho encontrar encontro ver mostrar mostra mostre tem tenho ter ha sobre algum alguma alguem isso isto esse essa este esta aquele aquela ' +
  'favor porfavor ai la of the for and to in on with is ja tipo coisa dele dela').split(' '));
const WEAK = new Set(['caminhao', 'caminhoes', 'veiculo', 'veiculos', 'maquina', 'maquinas', 'sistema', 'sistemas', 'completo', 'completa', 'modelo', 'linha', 'pdf', 'arquivo', 'documento', 'informacao', 'informacoes', 'geral']);
const SUPPLIERS = new Set(['Bosch', 'Delphi', 'Denso', 'ZF', 'Eaton', 'Wabco / Knorr']);

// palavra → sistema / tipo do acervo (casam pela classificação do documento, mesmo sem a palavra no nome)
const SYS_OF = [
  [/^(arla|scr|adblue|ureia|denox|nox|dosador|dpf|egr|catalisador)/, 'arla'],
  [/^(freio|pneumat|ebs|abs|tebs|lona|pastilha|valvula pedal)/, 'freios'],
  [/^(cambio|caixa|transmiss|marcha|embreag|opticruise|ishift|powershift|gearbox)/, 'cambio'],
  [/^(diferencia|eixo|cubo|reduc)/, 'diferencial'],
  [/^(bico|injetor|injecao|common|rail|bomba injet|unidade injet|pde|xpi|hpi)/, 'injecao'],
  [/^hidraul/, 'hidraulica'],
  [/^(climatiz|condicionado|evaporador|condensador)/, 'ar'],
  [/^(torque|aperto|sincronismo)/, 'torque'],
  [/^(motor|cabecote|pistao|biela|virabrequim|bloco|turbo)/, 'motor'],
  [/^(eletric|eletron|modulo|sensor|chicote|fiacao|rele|fusive|can|rede|bateria|alternador|partida|ecu|centralina)/, 'eletrica'],
];
const TYPE_OF = [
  [/^(esquema|diagrama|pinagem|chicote|fiacao|wiring|pino|conector|ligacao)/, 'esquema'],
  [/^(codigo|falha|dtc|erro|blink|piscada|fault|spn|fmi|defeito)/, 'codigos'],
  [/^(catalogo|peca|parts)/, 'pecas'],
  [/^(operador|operacao|proprietario)/, 'operador'],
  [/^(tabela|regul|calibra|sincroniz|folga)/, 'tabela'],
  [/^(curso|apostila|treinamento|aula)/, 'curso'],
  [/^(manual|servico|oficina|reparo|desmont|montagem|revisao)/, 'servico'],
];
const SYN = { adblue: 'arla', ureia: 'arla', denox: 'arla', bicos: 'bico', injetores: 'injetor', caixa: 'cambio', transmissao: 'cambio', diagrama: 'esquema', wiring: 'esquema', mb: 'mercedes', mbb: 'mercedes', vw: 'volkswagen', cat: 'caterpillar', jd: 'deere' };

const stem = (w) => {
  if (/\d/.test(w)) return w;
  if (w.length > 5 && w.endsWith('s')) w = w.slice(0, -1);
  if (w.length > 4 && /[aeo]$/.test(w)) w = w.slice(0, -1);
  return w;
};

function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// ---------- índice invertido (montado uma vez, na primeira busca) ----------
let IX = null;
function index() {
  const C = catalog();
  if (IX?.docs === C.docs) return IX;
  const vocab = new Map(); // palavra → Map(docIdx → 2 título | 1 metadados)
  C.docs.forEach((d, i) => {
    const put = (w, f) => {
      if (w.length < 2) return;
      let m = vocab.get(w);
      if (!m) vocab.set(w, (m = new Map()));
      if ((m.get(i) || 0) < f) m.set(i, f);
    };
    for (const w of d.hay.split(' ')) put(w, 1);
    for (const w of d.nTitle.split(' ')) put(w, 2);
  });
  IX = { docs: C.docs, vocab, words: [...vocab.keys()], cache: new Map() };
  return IX;
}

/** Palavras do índice que correspondem a um termo: [palavra, força, corrigida?] */
function expand(term) {
  const ix = index();
  if (ix.cache.has(term)) return ix.cache.get(term);
  const out = [];
  const s = stem(term), alt = SYN[term];
  for (const w of ix.words) {
    if (w === term || w === alt) out.push([w, 1]);
    else if (s.length >= 3 && !/\d/.test(s) && w.startsWith(s) && w.length - s.length <= 6) out.push([w, 0.9]);
    else if (/\d/.test(term) && term.length >= 3 && w.startsWith(term)) out.push([w, 0.85]);
  }
  if (!out.length && term.length >= 5 && !/\d/.test(term)) {
    const max = term.length >= 8 ? 2 : 1;
    for (const w of ix.words) if (Math.abs(w.length - term.length) <= max && w[0] === term[0] && editDistance(term, w, max) <= max) out.push([w, 0.75, true]);
  }
  ix.cache.set(term, out);
  return out;
}

const brandsOfToken = (t) => BRANDS.filter(([, , re]) => re.test(t)).map(([b]) => b);

/** Interpreta a frase: o que é marca, modelo, sistema, tipo e o que sobra como palavra livre. */
export function understand(query) {
  const nq = norm(query || '');
  const raw = nq ? nq.split(' ') : [];
  const brands = new Set(), soft = new Set(), terms = [], ignored = [];
  let sys = null, type = null;
  // marcas de duas palavras ("john deere", "new holland", "massey ferguson")
  const joined = ' ' + nq + ' ';
  for (const [b, , re] of BRANDS) if (/ /.test(norm(b)) && !SUPPLIERS.has(b) && re.test(joined) && b !== 'Toyota Empilhadeiras') brands.add(b);
  for (const t of raw) {
    if (STOP.has(t)) continue;
    const bs = brandsOfToken(t);
    const kind = { t, w: WEAK.has(t) ? 0.4 : null, sys: null, type: null, brand: bs.length > 0 };
    for (const b of bs) (SUPPLIERS.has(b) ? soft : brands).add(b);
    for (const [re, s] of SYS_OF) if (re.test(t)) { kind.sys = s; break; }
    for (const [re, k] of TYPE_OF) if (re.test(t)) { kind.type = k; break; }
    if (kind.sys && (!sys || sys === 'eletrica')) sys = kind.sys; // sistema específico (ARLA, freios…) vence o genérico "elétrico"
    if (kind.type && !type) type = kind.type;
    terms.push(kind);
  }
  // modelos (r540, fh 540, atego 1719…): reforçam a marca e não precisam aparecer no nome do arquivo
  const models = modelsInQuery(nq, [...brands]);
  const strong = models.filter((m) => { const x = m.re.exec(nq); return x && /[a-z]/.test(x[0]); });
  for (const m of strong) {
    const hit = m.re.exec(nq)[0];
    for (const k of terms) if (hit.includes(k.t)) { k.model = m; }
    if (!brands.size) soft.add(m.brand);
  }
  for (const k of terms) if (!k.brand && !k.model && !k.sys && !k.type && !expand(k.t).length) ignored.push(k.t);
  const corrected = terms.flatMap((k) => { const e = expand(k.t); return e.length && e.every((x) => x[2]) ? [[k.t, e[0][0]]] : []; });
  return { nq, brands: [...brands], soft: [...soft], sys, type, terms, models: brands.size ? models : strong, ignored, corrected };
}

/**
 * Busca no acervo. Com `query` vazia devolve a lista filtrada em ordem alfabética.
 * filters: { area, brand, sys, type, ids:Set }
 */
export function search(query, filters = {}, list) {
  const ix = index(), all = list || ix.docs;
  const pass = (d) => !(filters.area && d.area !== filters.area) && !(filters.sys && d.sys !== filters.sys) && !(filters.type && d.type !== filters.type)
    && !(filters.brand && !d.brands.includes(filters.brand)) && !(filters.ids && !filters.ids.has(d.id));
  const Q = understand(query);
  if (!Q.terms.length && !Q.brands.length) return all.filter(pass);

  const pos = new Map(ix.docs.map((d, i) => [d, i]));
  const N = ix.docs.length;
  const oem = Q.brands.filter((b) => !SUPPLIERS.has(b));
  const scored = [];
  // pesos e correspondências por termo (marcas puras são tratadas à parte)
  const parts = Q.terms.filter((k) => !(k.brand && !k.sys && !k.type) && !k.model).map((k) => {
    const words = expand(k.t);
    const df = new Set(words.flatMap(([w]) => [...ix.vocab.get(w).keys()])).size;
    let w = k.w ?? Math.min(4, 1 + Math.log(N / (1 + df)));
    if (k.sys || k.type) w = Math.max(w, 2);
    return { ...k, words, weight: w };
  });
  const modelTerms = Q.terms.filter((k) => k.model);
  const maxBase = parts.reduce((s, p) => s + p.weight, 0);

  for (const d of all) {
    if (!pass(d)) continue;
    const i = pos.get(d);
    let score = 0;
    for (const p of parts) {
      let m = 0;
      for (const [w, f] of p.words) { const fld = ix.vocab.get(w).get(i); if (fld) m = Math.max(m, f * (fld === 2 ? 1 : 0.6)); }
      if (p.sys && d.sys === p.sys) m = Math.max(m, 0.85);
      if (p.type && d.type === p.type) m = Math.max(m, 0.85);
      if (p.brand) for (const b of brandsOfToken(p.t)) if (d.brands.includes(b)) m = Math.max(m, 0.9);
      score += p.weight * m;
    }
    let max = maxBase;
    if (oem.length) {
      if (d.brands.some((b) => oem.includes(b))) { score += 3; max += 3; }
      else if (d.brands.some((b) => !SUPPLIERS.has(b))) continue; // documento de outra montadora
      else { max += 3; score *= 0.75; } // documento genérico (sem marca): pode ajudar, mas vem depois
    }
    for (const b of Q.soft) if (d.brands.includes(b)) score += 1.5;
    for (const k of modelTerms) if (ix.vocab.get(k.t)?.has(i)) score += 2;
    if (d.type === 'esquema' && Q.type === 'esquema') score += 0.3;
    scored.push([max ? score / max : 1, score, d]);
  }
  const cut = (min) => scored.filter((x) => x[0] >= min);
  let res = cut(0.5);
  if (res.length < 3) res = cut(0.3);
  res.sort((a, b) => b[1] - a[1]); // estável: empates ficam em ordem alfabética
  return res.map((x) => x[2]);
}

/** Palavras a destacar nos títulos (as que realmente casaram). */
export function highlightTerms(Q) {
  const out = new Set();
  for (const k of Q.terms) { out.add(k.t); for (const [w] of expand(k.t).slice(0, 6)) out.add(w); }
  return [...out].filter((w) => w.length > 1);
}

export const sysName = (s) => SYSTEMS[s]?.name;
export const typeName = (t) => TYPES[t]?.name;
