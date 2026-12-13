// Empacota a interface para o .exe: junta todos os módulos JS num arquivo só (uma requisição em vez de ~40,
// sem a cascata de imports), minifica JS e CSS e copia o resto como está.
// Uso: node tools/empacotar_ui.mjs <pasta de saída>   (o csproj embute a pasta indicada em UiDir)
import { build, transform } from 'esbuild';
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const SRC = resolve('src/DiagScanTools/wwwroot');
const OUT = resolve(process.argv[2] || 'build/wwwroot');
const TARGET = ['chrome120']; // WebView2 (Edge/Chromium) atual

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
// Tudo menos o código-fonte JS (vira um único arquivo) e o CSS (vai minificado).
await cp(SRC, OUT, { recursive: true, filter: (p) => !p.startsWith(join(SRC, 'js')) && p !== join(SRC, 'css', 'app.css') });

await build({
  entryPoints: [join(SRC, 'js', 'app.js')], outfile: join(OUT, 'js', 'app.js'),
  bundle: true, format: 'esm', minify: true, target: TARGET, legalComments: 'none', logLevel: 'warning',
});

const css = await transform(await readFile(join(SRC, 'css', 'app.css'), 'utf8'), { loader: 'css', minify: true, target: TARGET });
await mkdir(join(OUT, 'css'), { recursive: true });
await writeFile(join(OUT, 'css', 'app.css'), css.code);

const kb = async (p) => ((await stat(p)).size / 1024).toFixed(0) + ' KB';
console.log(`Interface empacotada em ${OUT}: js/app.js ${await kb(join(OUT, 'js', 'app.js'))}, css/app.css ${await kb(join(OUT, 'css', 'app.css'))}`);
