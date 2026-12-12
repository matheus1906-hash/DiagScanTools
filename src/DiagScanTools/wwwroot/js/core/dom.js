// Utilitários de DOM sem estado: escape, ícones, seletores e formatação.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const icon = (name, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** A CSP proíbe style="" inline: cores e larguras vêm de data-c / data-w e são aplicadas via CSSOM. */
const TONES = new Map();
/** Leva qualquer cor de categoria para a paleta do app (azul, ciano, índigo, aço e cinza; vermelho só para alerta). */
export function tone(hex) {
  let t = TONES.get(hex);
  if (t) return t;
  const m = /^#([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return hex;
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const sat = mx ? d / mx : 0;
  t = sat < .25 ? '#9AA7B8'
    : h < 16 || h >= 340 ? '#E5534B'
    : h < 70 ? '#93B4D8'
    : h < 175 ? '#4FB6C8'
    : h < 205 ? '#38BDF8'
    : h < 240 ? '#4DA3FF'
    : '#8B9BFF';
  TONES.set(hex, t);
  return t;
}

export function paint(root = document) {
  for (const el of root.querySelectorAll('[data-c]')) el.style.setProperty('--c', tone(el.dataset.c));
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
