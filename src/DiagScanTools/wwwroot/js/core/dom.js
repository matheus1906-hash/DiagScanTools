// Utilitários de DOM sem estado: escape, ícones, seletores e formatação.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const icon = (name, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** A CSP proíbe style="" inline: cores e larguras vêm de data-c / data-w e são aplicadas via CSSOM. */
export function paint(root = document) {
  for (const el of root.querySelectorAll('[data-c]')) el.style.setProperty('--c', el.dataset.c);
  for (const el of root.querySelectorAll('[data-w]')) el.style.setProperty('--w', el.dataset.w);
}

/** Converte HTML em fragmento já pintado. */
export function frag(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  paint(t.content);
  return t.content;
}

/** Junta várias chamadas no mesmo quadro de animação (mais leve que debounce com atraso fixo). */
export function perFrame(fn) {
  let id = 0, args;
  return (...a) => { args = a; if (!id) id = requestAnimationFrame(() => { id = 0; fn(...args); }); };
}

/** Marca um único botão como pressionado dentro de um grupo. */
export const press = (group, btn) => { for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn); };

/** Delegação de clique para grupos de botões (chips, segmentos, abas). */
export function onPick(group, fn) {
  group.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && group.contains(b)) { press(group, b); fn(b.dataset.v ?? '', b); }
  });
}

export const plural = (n, one, many = one + 's') => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;

export const fmtBytes = (b) =>
  b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : b < 1073741824 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1073741824).toFixed(2) + ' GB';
