// Uma ficha técnica, em layout de documento (também usado para salvar em PDF).
import { esc, icon, $ } from '../core/dom.js';
import { native, call } from '../core/bridge.js';
import { fichaById } from '../data/fichas.js';
import { empty } from '../ui/components.js';
import { toast, toastError } from '../ui/feedback.js';

const table = (t) => `<div class="tbl-wrap"><table class="tbl ficha-tbl"><thead><tr>${t.cab.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
  <tbody>${t.linhas.map((l) => `<tr>${l.map((c, i) => `<td${i === 0 ? ' class="strong"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${(t.notas || []).map((n) => `<p class="ficha-nota">${esc(n)}</p>`).join('')}`;

const section = (s, i) => `<section class="ficha-sec${s.alerta ? ' alerta' : ''}"><h2><span>${i + 1}</span>${esc(s.h)}</h2>
  ${s.p ? `<p>${esc(s.p)}</p>` : ''}
  ${s.itens ? `<ul>${s.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  ${s.tabela ? table(s.tabela) : ''}</section>`;

export function render(params, arg) {
  const f = fichaById.get(arg);
  if (!f) return `<div class="wrap">${empty('doc', 'Ficha não encontrada')}<a class="btn" href="#/fichas">Voltar às fichas</a></div>`;
  return `<div class="wrap">
    <div class="row ficha-actions"><a class="btn ghost" href="#/fichas">${icon('back')} Todas as fichas</a><span class="spacer"></span>
      <button class="btn pri" id="btnPdf">${icon('download')} Salvar em PDF</button></div>
    <article class="ficha" data-c="${f.cor}">
      <header class="ficha-h">
        <div class="ficha-brand"><span class="ficha-logo" aria-hidden="true"></span><div><b>Diag Scan Tools</b><span>Ficha técnica</span></div></div>
        <div class="ficha-meta"><b>${esc(f.cod)}</b><span>Revisão ${esc(f.rev)}</span></div>
      </header>
      <div class="ficha-title"><h1>${esc(f.titulo)}</h1><p>${esc(f.sub)}</p></div>
      <p class="ficha-resumo">${esc(f.resumo)}</p>
      ${f.secoes.map(section).join('')}
      <footer class="ficha-f">
        <h2>Fontes oficiais</h2>
        <ol>${f.fontes.map(([n, u]) => `<li><button class="linklike" data-url="${esc(u)}">${esc(n)}</button><small>${esc(u)}</small></li>`).join('')}</ol>
        <p>Ficha elaborada pelo Diag Scan Tools a partir das fontes acima, sem alteração dos valores. Em caso de divergência, vale o texto oficial vigente e o manual do fabricante do veículo.</p>
      </footer>
    </article>
  </div>`;
}

export function wire(root, params, arg) {
  const f = fichaById.get(arg);
  if (!f) return;
  // Mesma marca do menu lateral no cabeçalho da ficha.
  const mark = $('.side-logo svg');
  if (mark) $('.ficha-logo', root).append(mark.cloneNode(true));
  $('#btnPdf', root).addEventListener('click', async () => {
    if (!native) { window.print(); return; }
    try { if (await call('print.pdf', { name: `${f.cod} ${f.titulo}` })) toast('PDF salvo.', 'ok'); } catch (e) { toastError(e); }
  });
}
