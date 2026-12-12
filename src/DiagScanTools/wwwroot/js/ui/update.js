// Atualização pelo próprio app: avisa quando há versão nova no GitHub e instala com um clique.
import { esc, icon, fmtBytes } from '../core/dom.js';
import { native, call, on } from '../core/bridge.js';
import { toast, toastError, leave } from './feedback.js';

const EVERY = 6 * 60 * 60 * 1000; // procura de novo a cada 6 h com o app aberto
let card = null, busy = false;

// Primeira linha útil das notas (sem markdown) como resumo.
const summary = (md) => (String(md || '').split('\n').map((l) => l.replace(/[*_#>`[\]]/g, '').replace(/\(http[^)]*\)/g, '').trim()).find((l) => l.length > 8) || '');

function show(info) {
  if (card || sessionStorage.getItem('dst.updLater') === info.version) return;
  card = document.createElement('div');
  card.className = 'upd';
  card.setAttribute('role', 'status');
  card.innerHTML = `
    <div class="upd-h">${icon('download')}<div><b>Nova versão disponível</b><span>Diag Scan Tools v${esc(info.version)} · você está na v${esc(info.current)}</span></div></div>
    ${summary(info.notes) ? `<p>${esc(summary(info.notes))}</p>` : ''}
    <div class="upd-bar" hidden><i></i></div>
    <div class="upd-a">
      <button class="btn pri" data-u="go">${icon('download')} Atualizar agora</button>
      <button class="btn ghost" data-u="notes">${icon('info')} Novidades</button>
      <button class="btn ghost" data-u="later">Depois</button>
    </div>`;
  card.addEventListener('click', (e) => {
    const b = e.target.closest('[data-u]');
    if (!b) return;
    if (b.dataset.u === 'later') { sessionStorage.setItem('dst.updLater', info.version); leave(card); card = null; }
    else if (b.dataset.u === 'notes') call('update.page').catch(toastError);
    else install(info);
  });
  document.body.append(card);
}

async function install(info) {
  if (busy) return;
  busy = true;
  const bar = card.querySelector('.upd-bar'), fill = bar.querySelector('i'), acts = card.querySelector('.upd-a'), sub = card.querySelector('.upd-h span');
  bar.hidden = false;
  acts.hidden = true;
  sub.textContent = 'Baixando…';
  const off = on('upd', (m) => {
    const p = m.total ? Math.round((m.done / m.total) * 100) : 0;
    fill.style.width = p + '%';
    sub.textContent = `Baixando ${p}% · ${fmtBytes(m.done)} de ${fmtBytes(m.total)}`;
  });
  try {
    await call('update.install');
    sub.textContent = `Pronto! Reiniciando na v${info.version}…`;
    localStorage.setItem('dst.updatedTo', info.version);
  } catch (e) {
    toastError(e);
    bar.hidden = true;
    acts.hidden = false;
    sub.textContent = `Diag Scan Tools v${info.version}`;
  } finally { off(); busy = false; }
}

/** Procura atualização. manual = true mostra o resultado mesmo quando já está atualizado. */
export async function checkUpdate(manual = false) {
  if (!native) { if (manual) toast('A atualização funciona no aplicativo para Windows.'); return; }
  if (!navigator.onLine) { if (manual) toast('Sem internet agora.', 'bad'); return; }
  try {
    const info = await call('update.check');
    if (info.available) { if (manual) sessionStorage.removeItem('dst.updLater'); show(info); }
    else if (manual) toast(`Você já está na versão mais recente (v${info.current}).`, 'ok');
  } catch (e) { if (manual) toastError(e); }
}

export function startUpdates() {
  if (!native) return;
  // Avisa uma vez quando acabou de atualizar.
  call('app.info').then((i) => {
    const to = localStorage.getItem('dst.updatedTo');
    if (to && i.version === to) { toast(`Atualizado para a v${to}. Veja as novidades em Ajustes › Sobre.`, 'ok'); localStorage.removeItem('dst.updatedTo'); }
  }).catch(() => { });
  setTimeout(() => checkUpdate(), 4000);
  setInterval(() => checkUpdate(), EVERY);
  addEventListener('online', () => checkUpdate());
}
