"""Procura logos candidatas no Wikidata (P154) e no Wikimedia Commons para as marcas sem logo.

Roda no GitHub Actions (workflow "Logos candidatas"). Grava candidates/<marca>/NN.<ext> + index.json,
para revisão humana antes de entrar no app (tools/install_logos.py).
"""
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

UA = 'DiagScanTools-logo-fetch/1.0 (bot de revisao de logos)'
BRANDS = {
    'scania': ['Scania AB', 'Scania'], 'massey-ferguson': ['Massey Ferguson'], 'bobcat': ['Bobcat Company', 'Bobcat'],
    'dynapac': ['Dynapac road construction', 'Dynapac'], 'perkins': ['Perkins Engines', 'Perkins'],
    'sinotruk': ['Sinotruk', 'China National Heavy Duty Truck'], 'delphi': ['Delphi Technologies', 'Delphi Automotive'],
    'mahindra': ['Mahindra Tractors', 'Mahindra & Mahindra'], 'fiatallis': ['Fiat-Allis', 'FiatAllis'],
    'stara': ['Stara agricultural machinery', 'Stara'], 'randon': ['Randon S.A.', 'Randon Implementos'],
    'cesab': ['Cesab forklift', 'CESAB'], 'jungheinrich': ['Jungheinrich'], 'denso': ['Denso'], 'xgma': ['XGMA', 'Xiamen XGMA'],
    'muller': ['Muller implementos'], 'santal': ['Santal equipamentos'], 'montana': ['Montana pulverizadores'],
}


def get(url, params):
    q = url + '?' + urllib.parse.urlencode({**params, 'format': 'json'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(q, headers={'User-Agent': UA}), timeout=40) as r:
                return json.load(r)
        except Exception as e:
            print('  erro', e, file=sys.stderr)
            time.sleep(3 * (attempt + 1))
    return {}


def wikidata_logos(term):
    out = []
    r = get('https://www.wikidata.org/w/api.php', {'action': 'wbsearchentities', 'search': term, 'language': 'en', 'limit': 5})
    ids = [x['id'] for x in r.get('search', [])]
    if not ids:
        return out
    e = get('https://www.wikidata.org/w/api.php', {'action': 'wbgetentities', 'ids': '|'.join(ids), 'props': 'claims|labels|descriptions', 'languages': 'en'})
    for qid in ids:
        ent = e.get('entities', {}).get(qid, {})
        desc = ent.get('descriptions', {}).get('en', {}).get('value', '')
        label = ent.get('labels', {}).get('en', {}).get('value', '')
        for c in ent.get('claims', {}).get('P154', []):
            v = c.get('mainsnak', {}).get('datavalue', {}).get('value')
            if v:
                out.append(('File:' + v, f'wikidata {qid} {label} — {desc}'))
    return out


def commons_search(term):
    r = get('https://commons.wikimedia.org/w/api.php', {'action': 'query', 'list': 'search', 'srnamespace': 6, 'srlimit': 8,
                                                         'srsearch': f'{term} logo'})
    return [(x['title'], 'busca commons') for x in r.get('query', {}).get('search', [])
            if x['title'].lower().endswith(('.svg', '.png'))]


def info(titles):
    r = get('https://commons.wikimedia.org/w/api.php', {'action': 'query', 'titles': '|'.join(titles), 'prop': 'imageinfo',
                                                         'iiprop': 'url|mime|size|extmetadata', 'iiurlwidth': 480})
    res = {}
    for pg in r.get('query', {}).get('pages', {}).values():
        ii = (pg.get('imageinfo') or [None])[0]
        if ii:
            meta = ii.get('extmetadata', {})
            res[pg['title']] = {'url': ii['url'], 'thumb': ii.get('thumburl'), 'mime': ii['mime'], 'page': ii.get('descriptionurl'),
                                'license': meta.get('LicenseShortName', {}).get('value', '')}
    return res


def main(out):
    out = pathlib.Path(out)
    for slug, terms in BRANDS.items():
        cands, seen = [], set()
        for t in terms:
            for title, why in wikidata_logos(t) + commons_search(t):
                if title not in seen:
                    seen.add(title)
                    cands.append((title, why))
        cands = cands[:10]
        meta = info([c[0] for c in cands]) if cands else {}
        d = out / slug
        d.mkdir(parents=True, exist_ok=True)
        idx = []
        for n, (title, why) in enumerate(cands):
            m = meta.get(title)
            if not m:
                continue
            ext = '.svg' if m['mime'] == 'image/svg+xml' else '.png'
            for kind, url in (('orig', m['url']), ('thumb', m['thumb'])):
                if not url:
                    continue
                try:
                    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                        data = r.read(8 * 1024 * 1024)
                    (d / f'{n:02d}{ext if kind == "orig" else ".thumb.png"}').write_bytes(data)
                except Exception as e:
                    print('  falhou', url, e, file=sys.stderr)
                time.sleep(.5)
            idx.append({'n': n, 'title': title, 'why': why, 'ext': ext, **m})
        (d / 'index.json').write_text(json.dumps(idx, ensure_ascii=False, indent=1), encoding='utf8')
        print(slug, len(idx), 'candidatas', flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
