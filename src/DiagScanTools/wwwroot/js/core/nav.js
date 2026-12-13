// Navegação por hash (#/pagina/arg?param=valor) — sem dependências para evitar ciclos entre módulos.

export const NAV = [
  ['inicio', 'Início', 'home'],
  ['marcas', 'Marcas', 'tag'],
  ['acervo', 'Acervo (documentos originais)', 'library'],
  ['esquemas', 'Esquemas elétricos originais', 'schematic'],
  ['codigos', 'Tabelas de códigos originais', 'alert'],
  ['fichas', 'Fichas técnicas (Diag Scan Tools)', 'doc'],
  ['guias', 'Guias e esquemas do app', 'schematic'],
  ['base', 'Base técnica (Diag Scan Tools)', 'book'],
  ['ferramentas', 'Ferramentas', 'tools'],
  ['salvos', 'Salvos', 'star'],
  ['ajustes', 'Ajustes', 'gear'],
];

const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
  return p.size ? '?' + p : '';
};

export const href = (page, params = {}) => '#/' + page + qs(params);

export function go(page, params = {}) { location.hash = href(page, params); }

/** Atualiza a URL sem disparar nova renderização (filtros do acervo, abas). */
export function replace(page, params = {}) { history.replaceState(null, '', href(page, params)); }

export function parse() {
  const [path, query = ''] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('?');
  const [page, arg = ''] = path.split('/');
  return { page, arg: decodeURIComponent(arg), params: new URLSearchParams(query) };
}
