// Ponto de entrada: tema, eventos globais, catálogo e primeira renderização.
import { esc, icon, $ } from './core/dom.js';
import { store } from './core/store.js';
import { native, call } from './core/bridge.js';
import { catalog, loadCatalog } from './data/catalog.js';
import { applyTheme, applyMotion, toggleTheme } from './ui/theme.js';
import { installRipple, toast, toastError } from './ui/feedback.js';
import { openDoc, closeViewer, toggleFav } from './ui/viewer.js';
import { openPalette } from './ui/palette.js';
import { render, currentPage } from './router.js';
import { startUpdates } from './ui/update.js';

const docFrom = (el) => catalog().byId.get(el.dataset.doc);

function onClick(e) {
  const t = e.target;
  const link = t.closest('[data-url]');
  if (link) {
    if (native) call('link.open', { url: link.dataset.url }).catch(toastError);
    else toast('Os links oficiais abrem no aplicativo para Windows.');
    return;
  }
  const item = t.closest('[data-doc]');
  if (!item) return;
  const act = t.closest('[data-act]');
  const d = docFrom(item);
  if (act?.dataset.act === 'fav') toggleFav(d.id);
  else openDoc(d);
}

function onKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (e.key === 'Escape' && !$('.ovl')) closeViewer();
  else if (e.key === 'Enter' && e.target.matches('.item')) openDoc(docFrom(e.target));
  else if (e.key === '/' && !e.target.matches('input, textarea, select')) { e.preventDefault(); openPalette(); }
}

function wireGlobals() {
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  $('#cmdk').addEventListener('click', openPalette);
  $('#themeBtn').addEventListener('click', toggleTheme);
  const net = () => { $('#netStatus').hidden = navigator.onLine; };
  addEventListener('online', net);
  addEventListener('offline', net);
  net();
  addEventListener('hashchange', render);
  // Páginas que mostram favoritos/baixados se atualizam quando o visualizador fecha.
  addEventListener('dst:viewer-closed', () => ['inicio', 'salvos'].includes(currentPage()) && render());
  addEventListener('dst:offline-changed', () => ['marca', 'ajustes', 'salvos', 'inicio'].includes(currentPage()) && render());
}

async function boot() {
  applyTheme();
  applyMotion();
  installRipple();
  wireGlobals();
  try {
    const [, cached] = await Promise.all([loadCatalog(), native ? call('doc.cached').catch(() => []) : []]);
    cached.forEach((id) => store.cached.add(id));
    render();
  } catch (e) {
    $('#view').innerHTML = `<div class="wrap"><div class="empty">${icon('alert')}<b>Falha ao carregar o acervo</b><span>${esc(e.message)}</span></div></div>`;
  }
  requestAnimationFrame(() => $('#boot').classList.add('done'));
  startUpdates();
}

boot();
