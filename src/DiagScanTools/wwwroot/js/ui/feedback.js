// Retorno visual: toasts, diálogos, ripple dos botões e números animados.
import { esc, icon, $ } from '../core/dom.js';
import { reducedMotion } from '../core/store.js';

/** Remove o elemento depois da animação de saída (com garantia caso a animação não rode). */
export function leave(el, ms = 300) {
  el.classList.add('out');
  const done = () => el.remove();
  el.addEventListener('animationend', done, { once: true });
  setTimeout(done, ms);
}

export function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.setAttribute('role', 'status');
  t.innerHTML = icon(kind === 'bad' ? 'alert' : kind === 'ok' ? 'check' : 'info') + `<span>${esc(msg)}</span>`;
  $('#toasts').append(t);
  setTimeout(() => leave(t), 3000);
}

/** Mostra o erro de uma promessa como toast. */
export const toastError = (e) => toast(e?.message || String(e), 'bad');

export function confirmDlg(title, text, okLabel = 'Confirmar', danger = false) {
  return new Promise((resolve) => {
    const ovl = document.createElement('div');
    ovl.className = 'ovl';
    ovl.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="dlg-h"><h2>${esc(title)}</h2><button class="btn ghost icon" data-a="0" aria-label="Fechar">${icon('x')}</button></div>
      <p class="muted">${esc(text)}</p>
      <div class="row end"><button class="btn" data-a="0">Cancelar</button><button class="btn pri ${danger ? 'danger' : ''}" data-a="1">${esc(okLabel)}</button></div>
    </div>`;
    const close = (v) => { document.removeEventListener('keydown', key, true); leave(ovl); resolve(v); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } };
    ovl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (b) close(b.dataset.a === '1'); else if (e.target === ovl) close(false);
    });
    document.addEventListener('keydown', key, true);
    document.body.append(ovl);
    ovl.querySelector('[data-a="1"]').focus();
  });
}

const RIPPLE = '.btn, .tile, .chip-btn, .item, .promo, .brand-card, .seg button';
export function installRipple() {
  document.addEventListener('pointerdown', (e) => {
    const el = e.button === 0 && e.target.closest(RIPPLE);
    if (!el || reducedMotion()) return;
    const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
    const rip = document.createElement('span');
    rip.className = 'ripple';
    rip.style.width = rip.style.height = s + 'px';
    rip.style.left = e.clientX - r.left - s / 2 + 'px';
    rip.style.top = e.clientY - r.top - s / 2 + 'px';
    el.append(rip);
    rip.addEventListener('animationend', () => rip.remove(), { once: true });
  }, { passive: true });
}

/** Números que sobem rapidamente (450 ms) nos cartões de estatística. */
export function countUp(root) {
  const els = root.querySelectorAll('[data-count]');
  if (!els.length) return;
  const show = (el, v) => (el.textContent = Math.round(v).toLocaleString('pt-BR'));
  if (reducedMotion()) { els.forEach((el) => show(el, +el.dataset.count)); return; }
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 450), k = 1 - (1 - p) ** 3;
    els.forEach((el) => show(el, +el.dataset.count * k));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
