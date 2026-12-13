// Roteador: desenha a página do hash atual dentro de #view. Cada página exporta render() e, se precisar, wire().
import { $, $$, paint, icon, esc } from './core/dom.js';
import { parse } from './core/nav.js';
import { countUp } from './ui/feedback.js';
import * as inicio from './pages/inicio.js';
import * as acervo from './pages/acervo.js';
import * as marcas from './pages/marcas.js';
import * as marca from './pages/marca.js';
import * as esquemas from './pages/esquemas.js';
import * as esquema from './pages/esquema.js';
import * as codigos from './pages/codigos.js';
import * as base from './pages/base.js';
import * as ferramentas from './pages/ferramentas.js';
import * as salvos from './pages/salvos.js';
import * as ajustes from './pages/ajustes.js';
import * as fichas from './pages/fichas.js';
import * as ficha from './pages/ficha.js';
import * as guias from './pages/guias.js';

const PAGES = { inicio, acervo, marcas, marca, esquemas, esquema, codigos, guias, base, fichas, ficha, ferramentas, salvos, ajustes };
const NAV_OF = { marca: 'marcas', esquema: 'guias', ficha: 'fichas' };
const view = $('#view');
let current = '';

export const currentPage = () => current;

export function render() {
  const route = parse();
  const name = PAGES[route.page] ? route.page : 'inicio';
  const page = PAGES[name];
  view.innerHTML = page.render(route.params, route.arg);
  const root = view.firstElementChild; // os ouvintes ficam presos à página e somem com ela
  root.classList.add('page-in');
  paint(root);
  page.wire?.(root, route.params, route.arg, render);
  countUp(root);
  const nav = NAV_OF[name] || name;
  for (const a of $$('[data-r]')) a.dataset.r === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  const crumb = $('#crumb'), link = $(`[data-r="${nav}"] span`);
  if (crumb) crumb.innerHTML = `<span>Diag Scan Tools</span>${icon('chev')}<b>${esc(link ? link.textContent : '')}</b>`;
  if (name !== current) view.scrollTop = 0;
  current = name;
}
