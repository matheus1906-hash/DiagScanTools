// Download em lote para uso offline: baixa vários documentos para o cache local, com progresso e cancelamento.
// Um só lote por vez; o indicador fica fixo no canto e continua visível ao trocar de página.
import { esc, icon, plural } from '../core/dom.js';
import { store } from '../core/store.js';
import { native, call } from '../core/bridge.js';
import { canOpen } from './viewer.js';
import { toast, confirmDlg, leave } from './feedback.js';

const PARALLEL = 3; // o lado nativo também limita a 3 downloads simultâneos
let job = null;

export const offlineJob = () => job;

/** Documentos de uma lista que ainda precisam ser baixados. */
export const pendingOf = (docs) => docs.filter((d) => canOpen(d) && !store.cached.has(d.id));

function pill() {
  const el = document.createElement('div');
  el.className = 'job';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="ring ind xs"></span><span class="job-t"></span><button class="btn ghost sm" data-job="cancel">${icon('x')} Cancelar</button>`;
  el.querySelector('[data-job]').addEventListener('click', () => { if (job) job.cancelled = true; });
  document.body.append(el);
  return el;
}

export async function downloadOffline(docs, label) {
  if (!native) return toast('O download para uso offline funciona no aplicativo para Windows.', 'bad');
  if (job) return toast('Já existe um download em andamento.');
  const todo = pendingOf(docs);
  if (!todo.length) return toast(`${label}: tudo já está disponível offline.`, 'ok');
  if (!navigator.onLine) return toast('Sem internet agora. Conecte para baixar.', 'bad');
  const ok = await confirmDlg(`Baixar ${label} para uso offline?`,
    `${plural(todo.length, 'documento')} serão baixados e guardados no computador; depois abrem sem internet. Pode levar um tempo e ocupar alguns GB; você pode cancelar a qualquer momento e continuar depois.`, 'Baixar');
  if (!ok) return;

  job = { cancelled: false, done: 0, failed: 0, total: todo.length };
  const el = pill(), text = el.querySelector('.job-t');
  const show = () => { text.innerHTML = `<b>${esc(label)}</b> ${job.done + job.failed} de ${job.total}${job.failed ? ` · ${job.failed} com erro` : ''}`; };
  show();
  let next = 0;
  const worker = async () => {
    while (!job.cancelled && next < todo.length) {
      const d = todo[next++];
      try { await call('doc.get', { id: d.id, name: d.name }); store.cached.add(d.id); job.done++; } catch { job.failed++; }
      show();
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  const { done, failed, cancelled } = job;
  job = null;
  leave(el);
  toast(cancelled ? `Download pausado: ${plural(done, 'documento')} salvo(s). Continue quando quiser.`
    : failed ? `${plural(done, 'documento')} salvo(s); ${failed} falharam (tente de novo depois).` : `${label}: ${plural(done, 'documento')} disponíveis offline.`, failed ? '' : 'ok');
  dispatchEvent(new Event('dst:offline-changed'));
}

/** Botão padrão "Baixar para offline" com contagem do que falta. */
export const offlineButton = (docs, id = 'btnOffline') => {
  const n = pendingOf(docs).length;
  return `<button class="btn${n ? '' : ' on'}" id="${id}"${n ? '' : ' disabled'}>${icon(n ? 'download' : 'check')} ${n ? `Baixar offline (${n})` : 'Tudo offline'}</button>`;
};
