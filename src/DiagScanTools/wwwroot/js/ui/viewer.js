// Visualizador de documentos em tela cheia (PDF e imagens dentro do app; Office no programa padrão).
import { esc, icon, $, fmtBytes } from '../core/dom.js';
import { store } from '../core/store.js';
import { native, call, on } from '../core/bridge.js';
import { SYSTEMS, TYPES } from '../data/catalog.js';
import { toast, toastError } from './feedback.js';
import { syncFav } from './components.js';

const KIND = { pdf: 'pdf', jpg: 'image', jpeg: 'image', png: 'image', doc: 'office', docx: 'office', ppt: 'office', pptx: 'office', xls: 'office', xlsx: 'office', odt: 'office' };

let current = null;
export const currentDoc = () => current;

const el = { root: $('#viewer'), body: $('#vwBody'), title: $('#vwTitle'), meta: $('#vwMeta'), fav: $('#viewer [data-v="fav"]') };

const panel = (ic, title, text, buttons = '') =>
  `<div class="vw-load">${icon(ic)}<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p>${buttons ? `<div class="row center">${buttons}</div>` : ''}</div>`;
const btnDrive = `<button class="btn" data-v="drive">${icon('external')} Abrir no Drive</button>`;

function progressPanel(cached) {
  return `<div class="vw-load"><div class="ring${cached ? ' ind' : ''}" id="ring"><b id="ringTxt">${cached ? '' : '0%'}</b></div>
    <div><h2>${cached ? 'Abrindo…' : 'Baixando do Drive…'}</h2><p class="muted small" id="ringSub">${cached ? 'Arquivo salvo no computador' : 'Na primeira vez o documento é baixado; depois abre na hora, mesmo offline.'}</p></div></div>`;
}

function onProgress(m) {
  const ring = $('#ring');
  if (!ring || m.id !== current?.id) return;
  const known = m.total > 0, p = known ? Math.round((m.done / m.total) * 100) : 0;
  ring.classList.toggle('ind', !known);
  if (known) ring.style.setProperty('--p', p);
  $('#ringTxt').textContent = known ? p + '%' : '';
  $('#ringSub').textContent = known ? `${fmtBytes(m.done)} de ${fmtBytes(m.total)}` : fmtBytes(m.done);
}
on('dl', onProgress);

export async function openDoc(d) {
  if (!d) return;
  current = d;
  store.pushRecent(d.id);
  el.title.textContent = d.title;
  el.meta.textContent = [d.brand, SYSTEMS[d.sys].name, TYPES[d.type].name, d.folder].filter(Boolean).join(' · ');
  el.fav.classList.toggle('on', store.fav.has(d.id));
  el.root.classList.remove('out');
  el.root.hidden = false;

  if (!KIND[d.ext]) {
    el.body.innerHTML = panel('shield', 'Tipo de arquivo não suportado no app', 'Por segurança, este arquivo só pode ser aberto direto no Google Drive.', btnDrive);
    return;
  }
  el.body.innerHTML = progressPanel(store.cached.has(d.id));
  try {
    if (!native) throw new Error('A visualização de documentos funciona no aplicativo para Windows.');
    const r = await call('doc.get', { id: d.id, name: d.name });
    store.cached.add(d.id);
    if (current !== d) return;
    if (r.kind === 'pdf' || r.kind === 'image') {
      const node = r.kind === 'pdf' ? document.createElement('iframe') : new Image();
      if (r.kind === 'pdf') { node.title = d.title; node.referrerPolicy = 'no-referrer'; node.src = r.url + '#view=FitH'; } else { node.alt = d.title; node.src = r.url; }
      el.body.replaceChildren(node);
    } else {
      el.body.innerHTML = panel('doc', `Documento ${d.ext.toUpperCase()} pronto`, 'Arquivos do Office abrem no programa instalado no seu computador (Word, PowerPoint, LibreOffice…).',
        `<button class="btn pri" data-v="external">${icon('external')} Abrir no programa padrão</button><button class="btn" data-v="save">${icon('download')} Salvar cópia</button>`);
    }
  } catch (e) {
    if (current !== d) return;
    el.body.innerHTML = panel('alert', 'Não foi possível abrir', e.message, `<button class="btn pri" data-v="retry">${icon('refresh')} Tentar de novo</button>${btnDrive}`);
  }
}

export function closeViewer() {
  if (el.root.hidden || el.root.classList.contains('out')) return;
  el.root.classList.add('out');
  const done = () => {
    if (!el.root.classList.contains('out')) return;
    el.root.hidden = true;
    el.body.replaceChildren();
    current = null;
    dispatchEvent(new Event('dst:viewer-closed'));
  };
  el.root.addEventListener('animationend', done, { once: true });
  setTimeout(done, 250);
}

export function toggleFav(id) {
  const fav = store.toggleFav(id);
  toast(fav ? 'Salvo nos favoritos.' : 'Removido dos salvos.', fav ? 'ok' : '');
  syncFav(id);
  if (current?.id === id) el.fav.classList.toggle('on', fav);
}

export const openInDrive = (id) => call('doc.openDrive', { id }).catch(toastError);

const ACTIONS = {
  close: closeViewer,
  fav: (d) => toggleFav(d.id),
  drive: (d) => openInDrive(d.id),
  retry: (d) => openDoc(d),
  external: (d) => call('doc.openExternal', { id: d.id, name: d.name }).catch(toastError),
  save: (d) => call('doc.saveAs', { id: d.id, name: d.name }).then((ok) => ok && toast('Cópia salva.', 'ok')).catch(toastError),
  full: () => call('win.fullscreen').catch(() => { }),
};

el.root.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (b && current) ACTIONS[b.dataset.v]?.(current);
});
