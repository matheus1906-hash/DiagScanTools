import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, SYSTEMS, TYPES, fixImportedPath, norm } from '../src/DiagScanTools/wwwroot/js/data/catalog.js';
import { loadCatalog, rawCatalog } from './helpers.mjs';

const C = loadCatalog();

test('o acervo tem documentos e todos têm sistema, tipo e área válidos', () => {
  assert.ok(C.docs.length > 1400, `só ${C.docs.length} documentos`);
  for (const d of C.docs) {
    assert.ok(SYSTEMS[d.sys], `sistema inválido em ${d.name}`);
    assert.ok(TYPES[d.type], `tipo inválido em ${d.name}`);
    assert.ok(['caminhoes', 'maquinas'].includes(d.area));
    assert.equal(d.brand, d.brands[0] ?? null);
  }
});

test('cópias (mesmo nome na mesma pasta) apontam para o documento principal', () => {
  const withCopies = C.docs.filter((d) => d.copies.length);
  assert.ok(withCopies.length > 0);
  for (const d of withCopies) for (const c of d.copies) assert.equal(C.byId.get(c), d);
  const ids = new Set(C.docs.map((d) => d.id));
  assert.equal(ids.size, C.docs.length, 'id repetido no índice');
});

test('documentos de máquinas herdam a marca da pasta da marca', () => {
  const machineNoBrand = C.docs.filter((d) => d.area === 'maquinas' && !d.brand && !/ › PLA$/.test(d.folder));
  assert.deepEqual(machineNoBrand.map((d) => d.folder), []);
  const hyd = C.docs.find((d) => d.name === '(002) Hydraulics.pdf');
  assert.equal(hyd?.brand, 'Case');
});

test('ordem alfabética pronta e facetas somam o total', () => {
  for (let i = 1; i < C.docs.length; i++) assert.ok(C.docs[i - 1].title.localeCompare(C.docs[i].title, 'pt-BR', { sensitivity: 'base', numeric: true }) <= 0);
  assert.equal(C.facets.systems.reduce((n, [, k]) => n + k, 0), C.docs.length);
});

test('montar o índice é rápido (menos de 150 ms)', () => {
  const raw = rawCatalog();
  const t = performance.now();
  for (let i = 0; i < 5; i++) buildIndex(structuredClone(raw));
  const ms = (performance.now() - t) / 5;
  assert.ok(ms < 150, `${ms.toFixed(0)} ms`);
});

test('caminhos importados de .zip voltam ao caminho do acervo', () => {
  assert.equal(fixImportedPath('DiagScanTools BASE/VERDE & TRATORES-20261211T133721Z-1-004/LINHA AMARELA_VERDE & TRATORES/VALTRA_VALMET'), 'MÁQUINAS & TRATORES/LINHA AMARELA/VERDE & TRATORES/VALTRA / VALMET');
  assert.equal(fixImportedPath('DiagScanTools BASE/CAMINHÕES, ÔNIBUS & CARRETAS -20261211T122455Z-1-003/CAMINHÕES, ÔNIBUS & CARRETAS_/MOTORES'), 'CAMINHÕES, ÔNIBUS & CARRETAS/MOTORES');
  assert.equal(norm('Pneumática (Freios)'), 'pneumatica freios');
});
