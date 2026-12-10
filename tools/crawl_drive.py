"""Gera o snapshot do catálogo (src/DiagScanTools/wwwroot/data/catalog.json) a partir
de uma pasta PÚBLICA do Google Drive. Só lê nomes/IDs: nenhum arquivo é baixado.

Uso:  python -I -X utf8 tools/crawl_drive.py <ID_DA_PASTA> <saida.json>
O mesmo formato é produzido pelo botão "Atualizar acervo" dentro do app (DriveCatalog.cs).
"""
import re, json, sys, html, datetime, urllib.request, concurrent.futures as cf

ID_RE = re.compile(r"^[A-Za-z0-9_-]{10,100}$")
ENTRY = re.compile(r'<div class="flip-entry" id="entry-([^"]+)".*?<a href="([^"]+)".*?'
                   r'flip-entry-title">([^<]*)</div>.*?flip-entry-last-modified"><div>([^<]*)', re.S)
BLOCKED = {".exe", ".msi", ".bat", ".cmd", ".com", ".scr", ".ps1", ".vbs", ".js", ".jar", ".dll", ".lnk", ".reg", ".hta"}

def fetch(fid):
    url = f"https://drive.google.com/embeddedfolderview?id={fid}"
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            return urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
        except Exception:
            pass
    raise RuntimeError(f"falha ao ler pasta {fid}")

def listing(fid):
    out = []
    for eid, href, title, mod in ENTRY.findall(fetch(fid)):
        if not ID_RE.match(eid):
            continue
        out.append((eid, html.unescape(title).strip(), "/folders/" in href, mod.strip()))
    return out

def main(root, out):
    paths = [{"p": "", "id": root}]          # índice 0 = raiz
    items = []
    with cf.ThreadPoolExecutor(12) as pool:
        pending = {pool.submit(listing, root): 0}
        while pending:
            done, _ = cf.wait(pending, return_when=cf.FIRST_COMPLETED)
            for f in done:
                pidx = pending.pop(f)
                base = paths[pidx]["p"]
                for eid, name, is_dir, mod in f.result():
                    if is_dir:
                        paths.append({"p": f"{base}/{name}" if base else name, "id": eid})
                        pending[pool.submit(listing, eid)] = len(paths) - 1
                    else:
                        ext = ("." + name.rsplit(".", 1)[-1].lower()) if "." in name else ""
                        if ext in BLOCKED:
                            continue
                        items.append([eid, name, pidx, mod])
    items.sort(key=lambda x: (paths[x[2]]["p"], x[1].lower()))
    data = {"v": 1, "root": root, "generated": datetime.date.today().isoformat(),
            "paths": paths, "items": items}
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(items)} arquivos, {len(paths)} pastas -> {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
