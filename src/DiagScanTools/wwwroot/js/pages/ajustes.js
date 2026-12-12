import { esc, icon, $, onPick, fmtBytes, plural } from '../core/dom.js';
import { prefs, store } from '../core/store.js';
import { native, call, on } from '../core/bridge.js';
import { catalog, loadCatalog } from '../data/catalog.js';
import { pageHead } from '../ui/components.js';
import { toast, toastError, confirmDlg } from '../ui/feedback.js';
import { setTheme, setMotion } from '../ui/theme.js';
import { downloadOffline, offlineButton } from '../ui/offline.js';
import { checkUpdate } from '../ui/update.js';

const REPO = 'https://github.com/matheus1906-hash/DiagScanTools';
const SECURITY = [
  'A interface fica dentro do .exe — não há arquivos de página no disco que possam ser adulterados.',
  'Política de conteúdo rígida: nenhum script externo, sem plugins, sem formulários, sem acesso a câmera, microfone ou localização.',
  'Downloads só de servidores do Google por HTTPS (TLS 1.2+), com limite de tamanho e conferência da assinatura do arquivo — um "PDF" falso é descartado.',
  'O app nunca executa arquivos baixados. Executáveis e scripts são ignorados no índice; documentos Office são lidos como texto e imagens, sem macros.',
  'Links externos só abrem para uma lista fechada de domínios oficiais (GitHub, portais das montadoras e órgãos citados na base técnica).',
  'Roda sem privilégios de administrador e guarda dados apenas na sua pasta de usuário.',
];

const seg = (id, current, opts) =>
  `<div class="seg" id="${id}">${opts.map(([v, l, ic]) => `<button data-v="${v}" aria-pressed="${current === v}">${ic ? icon(ic) : ''}${l}</button>`).join('')}</div>`;
const row = (title, text, control, id = '') =>
  `<div class="set-row"><div><b>${title}</b><p${id ? ` id="${id}"` : ''}>${text}</p></div>${control}</div>`;

export function render() {
  const C = catalog();
  const updated = new Date(C.generated + 'T12:00').toLocaleDateString('pt-BR');
  return `<div class="wrap">
    ${pageHead('gear', '#8794A6', 'Ajustes', 'Aparência, acervo, armazenamento e segurança.')}
    <section class="card"><h2 class="h-i">${icon('sun')} Aparência</h2>
      ${row('Tema', 'Escuro é mais confortável na oficina; claro para ambientes muito iluminados.', seg('sTheme', prefs.get('theme', 'dark'), [['dark', 'Escuro', 'moon'], ['light', 'Claro', 'sun'], ['auto', 'Sistema', 'gear']]))}
      ${row('Animações', 'Reduza se o computador for mais simples.', seg('sMotion', prefs.get('motion', 'auto'), [['auto', 'Automático', 'gauge'], ['on', 'Sempre', 'bolt'], ['off', 'Reduzidas', 'clock']]))}
    </section>
    <section class="card"><h2 class="h-i">${icon('library')} Acervo</h2>
      ${row('Índice do acervo', `${C.total} arquivos (${C.docs.length} únicos) · atualizado em ${esc(updated)}`, `<button class="btn" id="btnRefresh">${icon('refresh')} Atualizar acervo</button>`)}
    </section>
    <section class="card"><h2 class="h-i">${icon('offline')} Armazenamento offline</h2>
      ${row('Usar sem internet', 'A interface, a base técnica, as ferramentas e o índice já funcionam offline. Para ter também todos os documentos sem internet, baixe o acervo inteiro (ou só uma marca, na página dela). Documentos abertos uma vez ficam salvos automaticamente.', offlineButton(C.docs))}
      ${row('Documentos baixados', 'Calculando…', `<button class="btn danger" id="btnClear">${icon('trash')} Limpar downloads</button>`, 'cacheInfo')}
    </section>
    <section class="card"><h2 class="h-i">${icon('shield')} Segurança</h2>
      <ul class="sec-list mt">${SECURITY.map((s) => `<li>${icon('check')}<span>${esc(s)}</span></li>`).join('')}</ul>
    </section>
    <section class="card"><h2 class="h-i">${icon('info')} Sobre</h2><p class="muted mt" id="about">Diag Scan Tools</p>
      <div class="row mt"><button class="btn pri" id="btnUpd">${icon('refresh')} Procurar atualizações</button><button class="btn ghost" data-url="${REPO}">${icon('external')} Projeto no GitHub</button><span class="muted small">Atalhos: <kbd>Ctrl K</kbd> buscar · <kbd>F11</kbd> tela cheia · <kbd>Esc</kbd> fechar</span></div>
    </section>
  </div>`;
}

async function refreshCatalog(btn, rerender) {
  if (!native) return toast('Disponível no aplicativo para Windows.', 'bad');
  const label = btn.innerHTML;
  btn.disabled = true;
  const off = on('crawl', (m) => { btn.innerHTML = `<span class="ring ind xs"></span> ${m.files} arquivos…`; });
  try {
    const r = await call('catalog.refresh');
    await loadCatalog();
    toast(`Acervo atualizado: ${r.files} arquivos em ${r.folders} pastas.`, 'ok');
    rerender();
  } catch (e) { toastError(e); } finally { off(); btn.disabled = false; btn.innerHTML = label; }
}

export function wire(root, params, arg, rerender) {
  onPick($('#sTheme', root), setTheme);
  onPick($('#sMotion', root), setMotion);
  const cacheInfo = $('#cacheInfo', root);
  const info = () => {
    if (!native) { cacheInfo.textContent = 'Disponível no aplicativo para Windows.'; return; }
    call('app.info').then((i) => {
      cacheInfo.textContent = `${plural(i.cacheCount, 'arquivo')} · ${fmtBytes(i.cacheBytes)} em %LOCALAPPDATA%\\DiagScanTools`;
      $('#about', root).textContent = `Diag Scan Tools v${i.version} · WebView2 ${i.runtime}${i.userCatalog ? ' · índice atualizado pelo usuário' : ''}`;
    }).catch(() => { });
  };
  info();
  $('#btnClear', root).addEventListener('click', async () => {
    if (!await confirmDlg('Limpar downloads?', 'Todos os documentos salvos no computador serão apagados. Eles podem ser baixados de novo quando houver internet. Favoritos continuam marcados.', 'Limpar', true)) return;
    try { await call('cache.clear'); store.cached.clear(); toast('Downloads apagados.', 'ok'); info(); } catch (e) { toastError(e); }
  });
  $('#btnOffline', root).addEventListener('click', () => downloadOffline(catalog().docs, 'Acervo completo'));
  $('#btnUpd', root).addEventListener('click', () => checkUpdate(true));
  $('#btnRefresh', root).addEventListener('click', (e) => refreshCatalog(e.currentTarget, rerender));
}
