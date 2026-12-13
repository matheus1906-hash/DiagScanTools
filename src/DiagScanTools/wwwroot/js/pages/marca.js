import { esc, icon, $, onPick, perFrame, plural, paint } from '../core/dom.js';
import { href, go } from '../core/nav.js';
import { catalog, facets, SYSTEMS, TYPES, slug, norm } from '../data/catalog.js';
import { kbForBrand } from '../data/kb.js';
import { brandBadge, empty, chipRow, secTitle, originTitle, mountList } from '../ui/components.js';
import { portalCard, engineTable } from '../ui/kbviews.js';
import { downloadOffline, offlineButton } from '../ui/offline.js';
import { modelsForBrand } from '../data/models.js';
import { SCHEMATICS } from '../data/schematics.js';
import { modelCard, schematicCard, answerBlock } from '../ui/answer.js';
import { search, understand, highlightTerms } from '../data/query.js';
import { openDoc } from '../ui/viewer.js';
import { FICHAS } from '../data/fichas.js';
import { fichaCard } from './fichas.js';

const fichasOf = (name) => FICHAS.filter((f) => f.marca === name);
const fichaHay = (f) => norm(f.titulo + ' ' + f.sub + ' ' + f.tags);

const docsOf = (name) => catalog().docs.filter((d) => d.brands.includes(name));
const findBrand = (arg) => catalog().brands.find((b) => slug(b) === arg);

export function render(params, arg) {
  const name = findBrand(arg);
  if (!name) return `<div class="wrap">${empty('tag', 'Marca não encontrada')}<a class="btn" href="#/marcas">Voltar às marcas</a></div>`;
  const docs = docsOf(name), F = facets(docs), kb = kbForBrand(name), models = modelsForBrand(name);
  const sch = SCHEMATICS.filter((s) => F.systems.some(([k]) => k === s.sys) || s.sys === 'eletrica');
  const summary = F.types.slice(0, 3).map(([t, n]) => `${n} ${TYPES[t].name.toLowerCase()}`).join(' · ');
  return `<div class="wrap">
    <div class="pagehead">${brandBadge(name, 'lg')}<div><h1>${esc(name)}</h1><p>${docs.length} documentos · ${summary}</p></div>
      <div class="row">${offlineButton(docs)}<a class="btn" href="${href('acervo', { brand: name })}">${icon('filter')} Abrir no acervo</a></div></div>
    <div class="seg brand-tabs" id="brandTabs" role="tablist">
      <button data-tab="buscar" role="tab" aria-pressed="true">${icon('search')} Pesquisar em ${esc(name)}</button>
      <button data-tab="info" role="tab" aria-pressed="false">${icon('info')} Visão geral da marca</button>
    </div>
    <div id="tab-buscar">
      <div class="toolbar">
        <div class="searchbox big">${icon('search')}<input class="in" id="bq" placeholder="Pesquisar em ${esc(name)}: esquema ARLA, código de falha, câmbio, motor, modelo…" autocomplete="off" aria-label="Pesquisar dentro de ${esc(name)}"><button class="btn ghost sm icon clear" id="bqClear" aria-label="Limpar busca" hidden>${icon('x')}</button></div>
        ${chipRow('brandSys', 'Todos', docs.length, F.systems, (s) => SYSTEMS[s].name)}
        <div class="resinfo" id="bInfo" aria-live="polite"></div>
      </div>
      <section id="bDst">${originTitle('dst', 'Fichas, modelos e esquemas do app')}<div id="bFichas"></div><div id="bAnswer"></div></section>
      <section>${originTitle('orig', `Documentos originais de ${esc(name)}`)}<div id="brandList"></div></section>
    </div>
    <div id="tab-info" hidden>
    <section>${originTitle('orig', `Documentos originais — ${docs.length}`, `<a class="btn sm" href="${href('acervo', { brand: name })}">${icon('filter')} Ver no acervo</a>`)}
    <div class="kv mt">${F.types.map(([t, n]) => `<a href="${href('acervo', { brand: name, type: t })}"><small>${esc(TYPES[t].name)}</small><b>${n}</b></a>`).join('')}</div></section>
    <div class="origin-sep">${originTitle('dst', 'Criado pelo Diag Scan Tools', '<span class="muted small">Escrito ou desenhado pelo app, com as fontes oficiais citadas</span>')}</div>
    ${fichasOf(name).length ? `<section>${secTitle('Fichas técnicas', 'Fichas de ' + esc(name) + ' — salve em PDF')}<div class="ficha-grid">${fichasOf(name).map(fichaCard).join('')}</div></section>` : ''}
    ${models.length ? `<section>${secTitle('Linhas e modelos', 'Motores, injeção, eletrônica e pós-tratamento')}<div class="answer">${models.map(modelCard).join('')}</div><p class="muted small mt">Referência geral: confirme pela plaqueta do motor e pelo VIN.</p></section>` : ''}
    ${kb.portals.length ? `<section>${secTitle('Informação oficial', 'Software de diagnóstico e portal do fabricante')}<div class="tools-grid mt">${kb.portals.map(portalCard).join('')}</div></section>` : ''}
    ${kb.engines.length ? `<section>${secTitle('Motores', 'Famílias de motores e sistema de injeção')}${engineTable(kb.engines)}<p class="muted small mt">Confirme sempre pela plaqueta do motor e pelo VIN — a mesma família muda de injeção conforme a fase de emissões.</p></section>` : ''}
    <section>${secTitle('Esquemas de referência', 'Como funciona e como medir — desenhados no app')}<div class="answer">${sch.map(schematicCard).join('')}</div></section>
    </div>
  </div>`;
}

export function wire(root, params, arg) {
  const name = findBrand(arg);
  if (!name) return;
  const docs = docsOf(name), list = $('#brandList', root), q = $('#bq', root), ans = $('#bAnswer', root);
  let sys = '';
  // Pesquisa inteligente só dentro da marca: entende sistema, tipo, modelo e código como na busca geral.
  const run = () => {
    const text = q.value.trim();
    const res = search(text, { brand: name, sys }, docs);
    const Q = understand(text);
    const a = text ? answerBlock(understand(name + ' ' + text)) : '';
    if (ans.dataset.v !== a) { ans.innerHTML = a; ans.dataset.v = a; paint(ans); }
    // Fichas da marca: todas com a busca vazia; com texto, as que batem com as palavras.
    const words = norm(text).split(' ').filter((w) => w.length > 1);
    const fs = fichasOf(name).filter((f) => !words.length || words.some((w) => fichaHay(f).includes(w)));
    const fh = fs.length ? `<div class="ficha-grid">${fs.map(fichaCard).join('')}</div>` : '';
    const fb = $('#bFichas', root);
    if (fb.dataset.v !== fh) { fb.innerHTML = fh; fb.dataset.v = fh; paint(fb); }
    $('#bInfo', root).innerHTML = `<b>${plural(res.length, 'documento')}</b>${text ? ` <span>· ${esc(name)}</span>` : ''}`;
    mountList(list, res, {
      terms: highlightTerms(Q),
      emptyHtml: `<div class="empty">${icon('search')}<h3>Nada em ${esc(name)} com esses termos</h3><p class="muted">Tente menos palavras (ex.: só o sistema ou o modelo) ou procure em todas as marcas.</p><button class="btn pri mt" id="bAll">${icon('library')} Procurar “${esc(text)}” em todo o acervo</button></div>`,
    });
    $('#bAll', root)?.addEventListener('click', () => go('acervo', { q: text }));
    $('#bqClear', root).hidden = !q.value;
  };
  run();
  q.addEventListener('input', perFrame(run));
  q.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const first = $('.item', list);
    if (first) openDoc(catalog().byId.get(first.dataset.doc));
  });
  $('#bqClear', root).addEventListener('click', () => { q.value = ''; run(); q.focus(); });
  onPick($('#brandSys', root), (s) => { sys = s; run(); });
  $('#brandTabs', root).addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    for (const x of $('#brandTabs', root).children) x.setAttribute('aria-pressed', String(x === b));
    $('#tab-buscar', root).hidden = b.dataset.tab !== 'buscar';
    $('#tab-info', root).hidden = b.dataset.tab !== 'info';
    if (b.dataset.tab === 'buscar') q.focus();
  });
  $('#btnOffline', root).addEventListener('click', () => downloadOffline(docs, name));
  q.focus({ preventScroll: true });
}
