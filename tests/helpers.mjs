// Carrega o catálogo do acervo como o app faz (catalog.json + extra.json), sem navegador.
import { readFileSync } from 'node:fs';
import { buildIndex, fixImportedPath } from '../src/DiagScanTools/wwwroot/js/data/catalog.js';

export const UI = new URL('../src/DiagScanTools/wwwroot/', import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, UI), 'utf8'));

export function rawCatalog() {
  const raw = json('data/catalog.json'), extra = json('data/extra.json');
  const off = raw.paths.length;
  raw.paths = raw.paths.concat(extra.paths.map((x) => ({ ...x, p: fixImportedPath(x.p) })));
  raw.items = raw.items.concat(extra.items.map(([id, name, p, mod]) => [id, name, p + off, mod]));
  return raw;
}

export const loadCatalog = () => buildIndex(rawCatalog());
