// Componentes de interface reaproveitados pelas páginas.
import { esc, icon, $, frag } from '../core/dom.js';
import { store } from '../core/store.js';
import { brandColor, SYSTEMS, TYPES, slug } from '../data/catalog.js';
import { logoOf } from '../data/logos.js';

export const monogram = (n) =>
  n.replace(/[^A-Za-z0-9 /]/g, '').split(/[ /]+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase() || n.slice(0, 2).toUpperCase();

/** Logo oficial da marca (embutida no app, funciona offline) ou, se não houver, as iniciais na cor da marca. */
export function brandBadge(name, size = '') {
  const file = logoOf(name);
  const cls = 'mono-badge' + (size ? ' ' + size : '');
  return file
    ? `<div class="${cls} logo"><img src="img/brands/${file}" alt="${esc(name)}" decoding="async"></div>`
    : `<div class="${cls}" data-c="${brandColor(name)}">${esc(monogram(name))}</div>`;
}

/** Selo de origem: 'orig' = documento original (fabricante/terceiro, sem alteração); 'dst' = criado pelo Diag Scan Tools. */
export const ORIGIN = {
  orig: ['library', 'Documento original', 'Arquivo do fabricante ou de terceiros, aberto exatamente como foi publicado'],
  dst: ['logo', 'Criado pelo Diag Scan Tools', 'Conteúdo escrito ou desenhado pelo app, com as fontes citadas'],
};
export const originTag = (kind) => { const [ic, l, t] = ORIGIN[kind]; return `<span class="origin o-${kind}" title="${esc(t)}">${icon(ic)}${esc(l)}</span>`; };

export const mi = (ic, color) => `<div class="mi" data-c="${color}">${icon(ic)}</div>`;

export const pageHead = (ic, color, title, text, extra = '', kind = '') =>
  `<div class="pagehead">${mi(ic, color)}<div>${kind ? originTag(kind) : ''}<h1>${esc(title)}</h1><p>${text}</p></div>${extra}</div>`;

/** Título de bloco com o selo de origem (separa original × criado pelo app dentro da mesma página). */
export const originTitle = (kind, title, extra = '') =>
  `<div class="sec-t origin-t"><div>${originTag(kind)}<h2>${title}</h2></div>${extra}</div>`;

export const secTitle = (small, title, extra = '') =>
  `<div class="sec-t"><div><small>${esc(small)}</small><h2>${title}</h2></div>${extra}</div>`;

export const empty = (ic, title, text = '') =>
  `<div class="empty">${icon(ic)}<b>${esc(title)}</b>${text ? `<span>${esc(text)}</span>` : ''}</div>`;

export const stat = (ic, color, n, label) =>
  `<div class="stat">${mi(ic, color)}<div><b data-count="${n}">0</b><span>${esc(label)}</span></div></div>`;

export const brandCard = (b, n) => {
  const c = brandColor(b);
  return `<a class="brand-card" href="#/marca/${slug(b)}" data-c="${c}">${brandBadge(b, 'plate')}<div class="bc-t"><div><b>${esc(b)}</b><span>${n} documento${n > 1 ? 's' : ''}</span></div>${icon('arrow')}</div></a>`;
};

export const chipRow = (id, allLabel, total, entries, label = (k) => k) =>
  `<div class="chips scroll" id="${id}"><button class="chip chip-btn" data-v="" aria-pressed="true">${esc(allLabel)} <span class="n">${total}</span></button>${entries.map(([k, n]) => `<button class="chip chip-btn" data-v="${esc(k)}" aria-pressed="false">${esc(label(k))} <span class="n">${n}</span></button>`).join('')}</div>`;

export const tabBar = (tabs, active) =>
  `<div class="seg" id="tabs" role="tablist">${tabs.map(([k, ic, l]) => `<button data-tab="${k}" role="tab" aria-pressed="${k === active}">${icon(ic)} ${esc(l)}</button>`).join('')}</div>`;

/** Destaca os termos da busca no título ignorando acentos e maiúsculas. */
export function highlight(text, terms) {
  terms = terms.filter((t) => t.length > 1);
  if (!terms.length) return esc(text);
  let flat = '';
  const map = [];
  for (let i = 0; i < text.length; i++) {
    for (const ch of text[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()) { flat += /[a-z0-9]/.test(ch) ? ch : ' '; map.push(i); }
  }
  const hit = new Uint8Array(text.length);
  for (const t of terms) for (let p = flat.indexOf(t); p >= 0; p = flat.indexOf(t, p + t.length)) for (let k = p; k < p + t.length; k++) hit[map[k]] = 1;
  let out = '', open = false;
  for (let i = 0; i < text.length; i++) {
    if (hit[i] !== +open) { out += open ? '</mark>' : '<mark>'; open = !open; }
    out += esc(text[i]);
  }
  return open ? out + '</mark>' : out;
}

export function docItem(d, terms = []) {
  const T = TYPES[d.type], S = SYSTEMS[d.sys];
  const fav = store.fav.has(d.id);
  const favLabel = fav ? 'Remover dos salvos' : 'Salvar';
  return `<article class="item" data-doc="${esc(d.id)}" data-c="${T.color}" tabindex="0" role="button" aria-label="Abrir ${esc(d.title)}">
    <div class="fbadge" data-c="${T.color}">${icon(T.icon)}${esc((d.ext || 'arq').slice(0, 4))}${store.cached.has(d.id) ? `<span class="off" title="Disponível offline">${icon('check')}</span>` : ''}</div>
    <div class="t"><b title="${esc(d.name)}">${highlight(d.title, terms)}</b>
      <div class="meta">${d.brand ? `<span class="chip tint" data-c="${brandColor(d.brand)}">${esc(d.brand)}</span>` : ''}<span class="chip tint" data-c="${S.color}">${esc(S.name)}</span><span class="chip">${esc(T.name)}</span>${d.copies.length ? `<span class="chip" title="Cópias iguais no acervo">+${d.copies.length} cópia${d.copies.length > 1 ? 's' : ''}</span>` : ''}<span class="path">${icon('folder')} ${esc(d.folder)}</span></div>
    </div>
    <div class="acts">
      <button class="btn ghost sm icon${fav ? ' on' : ''}" data-act="fav" aria-label="${favLabel}" title="${favLabel}">${icon('star')}</button>

    </div>
  </article>`;
}

const PAGE = 40;
const lists = new WeakMap();

/**
 * Lista com carregamento progressivo: renderiza 40 itens e acrescenta mais conforme a rolagem chega perto do fim.
 * Só a primeira leva anima — o resto entra sem custo extra.
 */
export function mountList(host, docs, { terms = [], emptyHtml } = {}) {
  lists.get(host)?.disconnect();
  if (!docs.length) { host.innerHTML = emptyHtml || empty('search', 'Nada encontrado', 'Tente outro termo ou limpe os filtros.'); return; }
  const list = document.createElement('div');
  list.className = 'list anim';
  const sentinel = document.createElement('div');
  host.replaceChildren(list, sentinel);
  let shown = 0;
  const more = () => {
    list.append(frag(docs.slice(shown, shown + PAGE).map((d) => docItem(d, terms)).join('')));
    shown = Math.min(docs.length, shown + PAGE);
    if (shown >= docs.length) obs.disconnect();
  };
  const obs = new IntersectionObserver((e) => e[0].isIntersecting && more(), { root: $('#view'), rootMargin: '800px' });
  more();
  setTimeout(() => list.classList.remove('anim'), 220);
  if (shown < docs.length) { obs.observe(sentinel); lists.set(host, obs); }
}

/** Atualiza a estrela de um documento em todas as listas visíveis. */
export function syncFav(id) {
  const on = store.fav.has(id);
  for (const b of document.querySelectorAll(`[data-doc="${CSS.escape(id)}"] [data-act="fav"]`)) b.classList.toggle('on', on);
}
