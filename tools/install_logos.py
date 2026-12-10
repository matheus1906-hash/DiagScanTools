"""Limpa as logos baixadas do Wikimedia Commons e instala no app (wwwroot/img/brands + js/data/logos.js).

Uso: python -I tools/install_logos.py <pasta com os arquivos baixados e sources.json>

Os SVGs são exibidos com <img> (o navegador não executa scripts nesse modo), mas mesmo assim removemos
scripts, eventos on*, foreignObject, links externos e metadados de editor, que só pesam.
"""
import json
import pathlib
import re
import sys

src = pathlib.Path(sys.argv[1])
root = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'DiagScanTools' / 'wwwroot'
out = root / 'img' / 'brands'
out.mkdir(parents=True, exist_ok=True)
sources = json.loads((src / 'sources.json').read_text(encoding='utf8'))

# Nome da marca no acervo/base técnica → arquivo (slug do catálogo).
ALIASES = {'man': 'vw-man', 'vw': 'vw-man', 'yale': 'hyster', 'toyota-empilhadeiras': 'toyota'}

def clean_svg(text: str) -> str:
    text = re.sub(r'<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--.*?-->', '', text, flags=re.S)
    for tag in ('script', 'foreignObject', 'metadata', 'sodipodi:namedview', 'title', 'desc'):
        text = re.sub(rf'<{tag}\b.*?</{tag}>|<{tag}\b[^>]*/>', '', text, flags=re.S | re.I)
    text = re.sub(r'\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\')', '', text, flags=re.I)
    text = re.sub(r'\s+(?:xlink:)?href\s*=\s*("(?!#|data:image/(?:png|jpeg);)[^"]*"|\'(?!#|data:image/(?:png|jpeg);)[^\']*\')', '', text, flags=re.I)  # só âncoras internas e imagens embutidas
    text = re.sub(r'\s+(?:inkscape|sodipodi):[\w-]+\s*=\s*("[^"]*"|\'[^\']*\')', '', text)
    text = re.sub(r'url\(\s*[\'"]?(?!#)[^)]*\)', 'none', text)  # nada de recurso externo em CSS
    text = re.sub(r'>\s+<', '><', text).strip()
    if '<svg' not in text[:400] or re.search(r'<script|javascript:', text, re.I):
        raise ValueError('SVG suspeito')
    return text

installed = {}
for slug, info in sorted(sources.items()):
    f = src / info['file']
    data = f.read_bytes()
    try:
        if f.suffix == '.svg':
            body = clean_svg(data.decode('utf8', 'replace')).encode('utf8')
        else:
            if data[:8] != b'\x89PNG\r\n\x1a\n':
                raise ValueError('PNG inválido')
            body = data
    except ValueError as e:
        print(f'pulado {slug}: {e}')
        continue
    if len(body) > 320_000:
        print(f'pulado {slug}: grande demais ({len(body) // 1024} KB)')
        continue
    (out / info['file']).write_bytes(body)
    installed[slug] = {'file': info['file'], 'commons': info['url']}
    print(f'ok {slug:22} {len(body) // 1024:>4} KB')

for k in list(ALIASES):
    if ALIASES[k] not in installed: ALIASES.pop(k)

logos = {k: v['file'] for k, v in installed.items()}
credits = {k: v['commons'] for k, v in installed.items()}
js = f"""// Gerado por tools/install_logos.py — não edite à mão.
// Logos das marcas, embutidas no app (funcionam offline). Fonte de cada arquivo: Wikimedia Commons (ver CREDITS).
// As marcas pertencem aos respectivos donos; são usadas só para identificar a marca de cada documento.
import {{ slug }} from './catalog.js';

const FILES = {json.dumps(logos, ensure_ascii=False, indent=1)};
const ALIASES = {json.dumps(ALIASES, ensure_ascii=False)};
export const CREDITS = {json.dumps(credits, ensure_ascii=False, indent=1)};

/** Arquivo da logo de uma marca ("VW / MAN", "MAN", "Scania"…) ou null. */
export function logoOf(name) {{
  const s = slug(name);
  return FILES[s] || FILES[ALIASES[s]] || null;
}}
"""
(root / 'js' / 'data' / 'logos.js').write_text(js, encoding='utf8', newline='\n')
print(f'{len(installed)} logos instaladas')
