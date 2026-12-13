// Teste de fumaça da interface no navegador (Chromium/Playwright): abre cada página do app,
// confere que renderiza sem erro de JavaScript e mede o tempo de abertura.
// Uso: npm run test:ui [pasta da interface]   (padrão: o código-fonte; passe build/wwwroot para testar o pacote)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = resolve(process.argv[2] || 'src/DiagScanTools/wwwroot');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' }).end(await readFile(path)); }
  catch { res.writeHead(404).end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/index.html`;

const ROUTES = ['inicio', 'marcas', 'marca/scania', 'acervo', 'acervo?q=esquema arla scania', 'esquemas', 'codigos', 'fichas', 'ficha/scania-super',
  'guias', 'guias?tab=din', 'guias?tab=rele', 'guias?tab=fmi&spn=3364', 'guias?tab=can', 'esquema/arla-scr', 'base', 'base?tab=modelos', 'ferramentas', 'salvos', 'ajustes'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
let failed = 0;
const t0 = Date.now();
await page.goto(base + '#/inicio');
await page.waitForSelector('.brand-big');
console.log(`abertura: ${Date.now() - t0} ms`);
for (const r of ROUTES) {
  const ms = await page.evaluate(async (r) => {
    const t = performance.now(); location.hash = '#/' + r;
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    return performance.now() - t;
  }, r);
  const h1 = await page.locator('#view h1').first().textContent().catch(() => '');
  const ok = !!h1 && !errors.length;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FALHA'} ${r.padEnd(30)} ${ms.toFixed(0).padStart(4)} ms  ${h1 || '(sem título)'}${errors.length ? '  ' + errors.splice(0).join(' | ') : ''}`);
}
await browser.close();
server.close();
if (failed) { console.error(`${failed} página(s) com problema`); process.exit(1); }
