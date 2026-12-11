"""Importa uma pasta local (arquivos soltos e .zip) para o acervo do Diag Scan Tools.

Roda UMA vez no computador onde a pasta está. Precisa de Python 3.10+ e do GitHub CLI (gh) logado
numa conta com acesso de escrita a matheus1906-hash/DiagScanTools-acervo.

O que faz:
  1. Percorre a pasta e abre os .zip (inclusive .zip dentro de .zip), sem extrair nada no disco.
  2. Aceita só documentos (PDF, imagens, Word/Excel/PowerPoint/ODT) e confere a assinatura de cada um.
  3. Tira repetidos (mesmo conteúdo = mesmo SHA-256) e o que já está no acervo.
  4. Junta os arquivos em pacotes acervo-NNN.bin (até ~1,9 GB) e envia para a release "acervo"
     do repositório DiagScanTools-acervo, atualizando o manifest.json a cada pacote (pode parar e retomar).
  5. Grava src/DiagScanTools/wwwroot/data/extra.json com nome e pasta de cada documento novo.

Depois: confira o relatório, faça commit de extra.json e envie (git push). O app mostra os novos documentos.

Uso (na raiz do repositório DiagScanTools):
  python -I tools/importar_pasta.py "C:\\Users\\VORTEX\\Desktop\\DiagScanTools BASE"
  python -I tools/importar_pasta.py "<pasta>" --simular      # só conta, não envia nada
"""
import argparse
import hashlib
import io
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import zipfile

REPO = 'matheus1906-hash/DiagScanTools-acervo'
TAG = 'acervo'
PACK_LIMIT = 1_900_000_000
MAX_FILE = 600 * 1024 * 1024
MAGIC = {
    '.pdf': [b'%PDF'], '.jpg': [b'\xff\xd8\xff'], '.jpeg': [b'\xff\xd8\xff'], '.png': [b'\x89PNG'],
    '.docx': [b'PK\x03\x04'], '.pptx': [b'PK\x03\x04'], '.xlsx': [b'PK\x03\x04'], '.odt': [b'PK\x03\x04'],
    '.doc': [b'\xd0\xcf\x11\xe0'], '.ppt': [b'\xd0\xcf\x11\xe0'], '.xls': [b'\xd0\xcf\x11\xe0'],
}
ROOT = pathlib.Path(__file__).resolve().parent.parent
EXTRA = ROOT / 'src' / 'DiagScanTools' / 'wwwroot' / 'data' / 'extra.json'


def magic_ok(ext, head):
    for m in MAGIC.get(ext, []):
        if ext == '.pdf':
            if 0 <= head.find(m) < 1024:
                return True
        elif head.startswith(m):
            return True
    return False


def gh(*args, check=True):
    return subprocess.run(['gh', *args, '-R', REPO], check=check, capture_output=True, text=True)


def walk(base, done=frozenset()):
    """Gera (pasta relativa, nome, função que devolve os bytes). Abre .zip recursivamente.
    Pula os arquivos do disco listados em done (caminho relativo) e anota em walk.processed os que leu."""
    skipped = []
    walk.processed = []

    def from_zip(zf, prefix, depth):
        for info in zf.infolist():
            if info.is_dir():
                continue
            name = info.filename.replace('\\', '/')
            try:
                name = name.encode('cp437').decode('utf-8') if not (info.flag_bits & 0x800) else name
            except UnicodeError:
                pass
            if '..' in name.split('/'):
                skipped.append((prefix + '/' + name, 'caminho inválido no zip'))
                continue
            folder, _, leaf = name.rpartition('/')
            ext = os.path.splitext(leaf)[1].lower()
            where = '/'.join(x for x in (prefix, folder) if x)
            if ext == '.zip' and depth < 3:
                try:
                    with zipfile.ZipFile(io.BytesIO(zf.read(info))) as inner:
                        yield from from_zip(inner, where + '/' + leaf[:-4], depth + 1)
                except (zipfile.BadZipFile, RuntimeError, NotImplementedError) as e:
                    skipped.append((where + '/' + leaf, f'zip ilegível: {e}'))
            elif ext in MAGIC:
                if info.file_size > MAX_FILE:
                    skipped.append((where + '/' + leaf, 'maior que 600 MB'))
                else:
                    yield where, leaf, (lambda zf=zf, info=info: zf.read(info))
            else:
                skipped.append((where + '/' + leaf, f'tipo não aceito ({ext or "sem extensão"})'))

    for dirpath, _, files in os.walk(base):
        rel = pathlib.Path(dirpath).relative_to(base).as_posix()
        rel = '' if rel == '.' else rel
        for f in sorted(files):
            full = pathlib.Path(dirpath) / f
            ext = full.suffix.lower()
            key = '/'.join(x for x in (rel, f) if x)
            if key in done or '.megatmp.' in f:
                continue
            walk.processed.append(key)
            if ext == '.zip':
                try:
                    with zipfile.ZipFile(full) as zf:
                        yield from from_zip(zf, '/'.join(x for x in (rel, f[:-4]) if x), 1)
                except (zipfile.BadZipFile, RuntimeError, NotImplementedError) as e:
                    skipped.append((f'{rel}/{f}', f'zip ilegível: {e}'))
            elif ext in MAGIC:
                if full.stat().st_size > MAX_FILE:
                    skipped.append((f'{rel}/{f}', 'maior que 600 MB'))
                else:
                    yield rel, f, full.read_bytes
            else:
                skipped.append((f'{rel}/{f}', f'tipo não aceito ({ext or "sem extensão"})'))
    walk.skipped = skipped


def release_json(name, default=None):
    url = f'https://github.com/{REPO}/releases/download/{TAG}/{name}'
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404 and default is not None:
            return default
        raise


def load_manifest():
    return release_json('manifest.json')


def main():
    global REPO
    ap = argparse.ArgumentParser()
    ap.add_argument('pasta')
    ap.add_argument('--simular', action='store_true', help='só lê e conta; não envia nada')
    ap.add_argument('--raiz', default='DiagScanTools BASE', help='nome da pasta raiz no app')
    ap.add_argument('--repo', help='repositório do acervo (dono/nome); padrão: ' + REPO)
    ap.add_argument('--na-release', action='store_true',
                    help='guarda extra.json e o progresso (importados.json) na release do acervo, em vez do repositório do app '
                         '(usado no GitHub Actions; cada execução continua de onde a anterior parou)')
    a = ap.parse_args()
    REPO = a.repo or REPO
    base = pathlib.Path(a.pasta)
    if not base.is_dir():
        sys.exit(f'Pasta não encontrada: {base}')
    if not a.simular and shutil.which('gh') is None:
        sys.exit('Instale o GitHub CLI (https://cli.github.com) e rode "gh auth login".')

    man = load_manifest()
    known = {f['h'] for f in man['files'].values()}
    empty = {'v': 1, 'paths': [], 'items': []}
    if a.na_release:
        extra = release_json('extra.json', empty)
        done = set(release_json('importados.json', []))
    else:
        extra = json.loads(EXTRA.read_text(encoding='utf8')) if EXTRA.exists() else empty
        done = set()
    path_idx = {p['p']: i for i, p in enumerate(extra['paths'])}
    have_ids = {it[0] for it in extra['items']}
    print(f'Acervo atual: {len(man["files"])} arquivos. Lendo {base} ...', flush=True)

    work = pathlib.Path(tempfile.mkdtemp(prefix='acervo-'))
    # Pacotes importados usam a faixa 500+ para não colidir com a cópia diária do Drive (001+).
    num = max([int(k[7:10]) for k in man['packs'] if int(k[7:10]) >= 500] or [499])
    pack, pack_h, pack_n, pending, new_items = None, None, 0, {}, []
    stats = {'lidos': 0, 'novos': 0, 'repetidos': 0, 'ja_no_acervo': 0, 'assinatura': 0, 'bytes': 0}
    bad = []

    def close_pack():
        nonlocal pack, pack_h, pack_n, pending, new_items
        if pack is None:
            return
        pack.close()
        name = pack.name
        if not a.simular:
            print(f'  enviando {pathlib.Path(name).name} ({pack_n / 1e6:.0f} MB, {len(pending)} arquivos)...', flush=True)
            for attempt in range(5):
                if gh('release', 'upload', TAG, name, '--clobber', check=False).returncode == 0:
                    break
                time.sleep(20 * (attempt + 1))
            else:
                sys.exit('Falha ao enviar o pacote. Rode o script de novo: ele continua de onde parou.')
            latest = load_manifest()          # mescla com a versão mais nova (a cópia diária pode ter rodado)
            latest['packs'][pathlib.Path(name).name] = {'size': pack_n, 'sha256': pack_h.hexdigest()}
            latest['files'].update(pending)
            man.clear()
            man.update(latest)
            man['updated'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
            mp = work / 'manifest.json'
            mp.write_text(json.dumps(man, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
            gh('release', 'upload', TAG, str(mp), '--clobber')
            # o índice do app só ganha o que já está no acervo
            for it in new_items:
                if it[0] not in have_ids:
                    extra['items'].append(it)
                    have_ids.add(it[0])
            if a.na_release:
                ep = work / 'extra.json'
                ep.write_text(json.dumps(extra, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
                gh('release', 'upload', TAG, str(ep), '--clobber')
            else:
                EXTRA.write_text(json.dumps(extra, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
        os.unlink(name)
        pack, pack_h, pack_n, pending, new_items = None, None, 0, {}, []

    seen = set()
    for folder, name, read in walk(base, done):
        stats['lidos'] += 1
        data = read()
        ext = os.path.splitext(name)[1].lower()
        if not magic_ok(ext, data[:2048]):
            stats['assinatura'] += 1
            bad.append((f'{folder}/{name}', 'conteúdo não confere com a extensão'))
            continue
        h = hashlib.sha256(data).hexdigest()
        if h in seen:
            stats['repetidos'] += 1
            continue
        seen.add(h)
        if h in known:
            stats['ja_no_acervo'] += 1
            continue
        fid = 'loc' + h[:40]                      # id estável pelo conteúdo (aceito pela regex do app)
        if a.simular:
            stats['novos'] += 1
            stats['bytes'] += len(data)
            continue
        if pack is not None and pack_n + len(data) > PACK_LIMIT:
            close_pack()
        if pack is None:
            num += 1
            pack = open(work / f'acervo-{num:03d}.bin', 'wb')
            pack_h, pack_n = hashlib.sha256(), 0
        pack.write(data)
        pack_h.update(data)
        pending[fid] = {'p': f'acervo-{num:03d}.bin', 'o': pack_n, 'n': len(data), 'h': h, 'e': ext}
        pack_n += len(data)
        p = '/'.join(x for x in (a.raiz, folder) if x)
        if p not in path_idx:
            path_idx[p] = len(extra['paths'])
            extra['paths'].append({'p': p, 'id': 'local'})
        new_items.append([fid, name, path_idx[p], time.strftime('%b %d')])
        stats['novos'] += 1
        stats['bytes'] += len(data)
        if stats['novos'] % 100 == 0:
            print(f'  {stats["novos"]} novos ({stats["bytes"] / 1e9:.2f} GB)', flush=True)
    close_pack()
    if a.na_release and not a.simular:
        # só chega aqui com todos os pacotes enviados: marca os arquivos lidos como importados
        dp = work / 'importados.json'
        dp.write_text(json.dumps(sorted(done | set(walk.processed)), ensure_ascii=False), encoding='utf8')
        gh('release', 'upload', TAG, str(dp), '--clobber')
    shutil.rmtree(work, ignore_errors=True)

    skipped = getattr(walk, 'skipped', []) + bad
    rep = ROOT / 'importacao-relatorio.txt'
    with open(rep, 'w', encoding='utf8') as f:
        f.write(json.dumps(stats, ensure_ascii=False) + '\n\nIgnorados:\n')
        for path, why in skipped:
            f.write(f'{why}\t{path}\n')
    print(f'\nLidos: {stats["lidos"]} | novos: {stats["novos"]} ({stats["bytes"] / 1e9:.2f} GB) | '
          f'repetidos: {stats["repetidos"]} | já no acervo: {stats["ja_no_acervo"]} | '
          f'assinatura errada: {stats["assinatura"]} | ignorados: {len(skipped)}')
    print(f'Relatório: {rep}')
    if a.simular:
        print('Simulação: nada foi enviado.')
    elif a.na_release:
        print('Índice e progresso guardados na release do acervo.')
    else:
        print('Agora faça commit de src/DiagScanTools/wwwroot/data/extra.json e git push.')


if __name__ == '__main__':
    main()
