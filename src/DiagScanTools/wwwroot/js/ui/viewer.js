// Visualizador de documentos em tela cheia: PDF, imagens e Office (Word, PowerPoint, Excel, ODT) — tudo dentro do app.
import { esc, icon, $, fmtBytes } from '../core/dom.js';
import { store } from '../core/store.js';
import { native, call, on } from '../core/bridge.js';
import { SYSTEMS, TYPES } from '../data/catalog.js';
import { toast, toastError } from './feedback.js';
import { syncFav } from './components.js';

const KIND = { pdf: 'pdf', jpg: 'image', jpeg: 'image', png: 'image', doc: 'office', docx: 'office', ppt: 'office', pptx: 'office', xls: 'office', xlsx: 'office', odt: 'office' };

/** Tipos que o app sabe baixar e mostrar. */
// Arquivos sem extensão no nome (ou com extensão estranha) também entram: o acervo sabe o tipo real e o lado nativo decide.
export const canOpen = (d) => !!KIND[d.ext] || native;

let current = null;

const el = { root: $('#viewer'), body: $('#vwBody'), title: $('#vwTitle'), meta: $('#vwMeta'), fav: $('#viewer [data-v="fav"]') };

const panel = (ic, title, text, buttons = '') =>
  `<div class="vw-load">${icon(ic)}<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p>${buttons ? `<div class="row center">${buttons}</div>` : ''}</div>`;

function progressPanel(cached) {
  return `<div class="vw-load"><div class="ring${cached ? ' ind' : ''}" id="ring"><b id="ringTxt">${cached ? '' : '0%'}</b></div>
    <div><h2>${cached ? 'Abrindo…' : 'Baixando o documento…'}</h2><p class="muted small" id="ringSub">${cached ? 'Arquivo salvo no computador' : 'Na primeira vez o documento é baixado; depois abre na hora, mesmo offline.'}</p></div></div>`;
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

/** Documento Office convertido pelo lado nativo em blocos de texto, tabela e imagem (sem HTML vindo do arquivo). */
function officeHtml(blocks) {
  if (!blocks.length) return panel('doc', 'Documento sem texto', 'O arquivo não tem texto ou imagens que o app consiga mostrar.');
  const cell = (s) => esc(s).replace(/\n/g, '<br>');
  let html = '', list = false;
  for (const b of blocks) {
    if (list && b.t !== 'li') { html += '</ul>'; list = false; }
    if (b.t === 'h') html += `<h2>${esc(b.text)}</h2>`;
    else if (b.t === 'p') html += `<p>${cell(b.text)}</p>`;
    else if (b.t === 'li') { if (!list) { html += '<ul>'; list = true; } html += `<li>${cell(b.text)}</li>`; }
    else if (b.t === 'slide') html += `<div class="slide-n">Slide ${b.n}</div>`;
    else if (b.t === 'img' && /^data:image\/(png|jpeg|gif);base64,/.test(b.src)) html += `<img src="${b.src}" alt="">`;
    else if (b.t === 'table') html += `<div class="tbl-wrap"><table class="tbl">${b.rows.map((r, i) => `<tr>${r.map((c) => i ? `<td>${cell(c)}</td>` : `<th>${cell(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
  }
  return `<article class="office">${html}${list ? '</ul>' : ''}</article>`;
}

// Tenta o documento e, se ele não abrir, as cópias iguais (mesmo nome na mesma pasta, por exemplo vindas de outra importação).
export async function callDoc(method, d) {
  const ids = [d.id, ...(d.copies || [])];
  let err;
  for (const id of ids) {
    try { return await call(method, { id, name: d.name }); } catch (e) { err = err || e; }
  }
  throw err;
}

export async function openDoc(d) {
  if (!d) return;
  current = d;
  store.pushRecent(d.id);
  el.title.textContent = d.title;
  el.meta.textContent = ['Documento original, sem alteração', d.brand, SYSTEMS[d.sys].name, TYPES[d.type].name, d.folder].filter(Boolean).join(' · ');
  el.fav.classList.toggle('on', store.fav.has(d.id));
  el.root.classList.remove('out');
  el.root.hidden = false;

  if (!KIND[d.ext] && !native) {
    el.body.innerHTML = panel('shield', 'Tipo de arquivo não suportado', 'Por segurança, o app só abre PDF, imagens e documentos Office; este arquivo não tem um formato reconhecido.');
    return;
  }
  el.body.innerHTML = progressPanel(store.cached.has(d.id));
  try {
    if (!native) throw new Error('A visualização de documentos funciona no aplicativo para Windows.');
    const r = await callDoc('doc.get', d);
    store.cached.add(d.id);
    if (current !== d) return;
    const ext = r.ext || d.ext; // tipo real (pode ter sido convertido para PDF no acervo)
    if (r.kind === 'pdf' || r.kind === 'image') {
      const node = r.kind === 'pdf' ? document.createElement('iframe') : new Image();
      if (r.kind === 'pdf') { node.title = d.title; node.referrerPolicy = 'no-referrer'; node.src = r.url + '#view=FitH'; } else { node.alt = d.title; node.src = r.url; }
      el.body.replaceChildren(node);
    } else if (['doc', 'ppt', 'xls'].includes(ext)) {
      el.body.innerHTML = panel('doc', `Formato antigo do Office (.${ext})`, 'Este formato binário antigo não pode ser lido com segurança dentro do app. Salve uma cópia para abrir no seu editor.',
        `<button class="btn pri" data-v="save">${icon('download')} Salvar cópia</button>`);
    } else {
      const blocks = await callDoc('doc.office', d);
      if (current !== d) return;
      el.body.innerHTML = officeHtml(blocks);
    }
  } catch (e) {
    if (current !== d) return;
    el.body.innerHTML = panel('alert', 'Não foi possível abrir', e.message, `<button class="btn pri" data-v="retry">${icon('refresh')} Tentar de novo</button>`);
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


const ACTIONS = {
  close: closeViewer,
  fav: (d) => toggleFav(d.id),
  retry: (d) => openDoc(d),
  save: (d) => callDoc('doc.saveAs', d).then((ok) => ok && toast('Cópia salva.', 'ok')).catch(toastError),
  full: () => call('win.fullscreen').catch(() => { }),
};

el.root.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (b && current) ACTIONS[b.dataset.v]?.(current);
});
