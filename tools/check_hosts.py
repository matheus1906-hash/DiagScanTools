"""Confere se todo link citado na base técnica (kb.js) está na lista de domínios permitidos do app (Native.cs).

Uso: python -I tools/check_hosts.py
"""
import pathlib
import re
import sys
from urllib.parse import urlparse

root = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'DiagScanTools'
kb = (root / 'wwwroot' / 'js' / 'data' / 'kb.js').read_text(encoding='utf8')
native = (root / 'Native.cs').read_text(encoding='utf8')

allowed = set(re.findall(r'"([a-z0-9.-]+\.[a-z]{2,})"', native.split('AllowedHosts', 1)[1].split('};', 1)[0]))
urls = re.findall(r"'(https://[^']+)'", kb)
missing = sorted({urlparse(u).hostname for u in urls} - allowed)
bad = [u for u in urls if not u.startswith('https://')]

print(f'{len(urls)} links, {len(allowed)} domínios permitidos')
if missing or bad:
    print('Faltando na lista do Native.cs:', *missing, sep='\n  ')
    sys.exit(1)
print('OK')
