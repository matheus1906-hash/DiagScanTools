import { icon, $ } from '../core/dom.js';
import { store } from '../core/store.js';
import { catalog } from '../data/catalog.js';
import { pageHead, secTitle, empty, mountList } from '../ui/components.js';

function lists() {
  const C = catalog(), byId = (id) => C.byId.get(id);
  return {
    fav: [...store.fav].map(byId).filter(Boolean),
    off: C.docs.filter((d) => store.cached.has(d.id) && !store.fav.has(d.id)),
    recent: store.recent.map(byId).filter(Boolean),
  };
}

export function render() {
  const L = lists();
  return `<div class="wrap">
    ${pageHead('star', '#A78BFA', 'Salvos', 'Seus favoritos e tudo que já foi baixado — disponível mesmo sem internet.')}
    <section>${secTitle('Favoritos', `${icon('star')} Marcados com estrela (${L.fav.length})`)}<div id="sFav" class="mt"></div></section>
    <section>${secTitle('Offline', `Baixados no computador (${L.off.length})`)}<div id="sOff" class="mt"></div></section>
    <section>${secTitle('Histórico', `Abertos recentemente (${L.recent.length})`, L.recent.length ? '<button class="btn ghost sm" id="clrRecent">Limpar histórico</button>' : '')}<div id="sRec" class="mt"></div></section>
  </div>`;
}

export function wire(root, params, arg, rerender) {
  const L = lists();
  mountList($('#sFav', root), L.fav, { emptyHtml: empty('star', 'Nenhum favorito ainda', 'Clique na estrela de qualquer documento para guardá-lo aqui.') });
  mountList($('#sOff', root), L.off, { emptyHtml: empty('offline', 'Nada baixado ainda', 'Todo documento que você abre fica salvo aqui automaticamente.') });
  mountList($('#sRec', root), L.recent, { emptyHtml: empty('clock', 'Sem histórico') });
  $('#clrRecent', root)?.addEventListener('click', () => { store.clearRecent(); rerender(); });
}
