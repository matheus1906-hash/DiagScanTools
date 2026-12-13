import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCatalog } from './helpers.mjs';
import { search, understand } from '../src/DiagScanTools/wwwroot/js/data/query.js';
import { modelsInQuery } from '../src/DiagScanTools/wwwroot/js/data/models.js';
import { norm } from '../src/DiagScanTools/wwwroot/js/data/catalog.js';

loadCatalog();

test('a busca entende marca e sistema escritos do jeito do mecânico', () => {
  const Q = understand('esquema elétrico do arla do scania r540');
  assert.ok(Q.brands.includes('Scania'));
  assert.equal(Q.sys, 'arla');
  const res = search('esquema arla scania');
  assert.ok(res.length > 0);
  assert.ok(res.slice(0, 5).every((d) => d.brands.includes('Scania')), 'os primeiros resultados devem ser da Scania');
});

test('busca vazia devolve o acervo inteiro e filtro de marca restringe', () => {
  const all = search('');
  assert.ok(all.length > 1400);
  const volvo = search('', { brand: 'Volvo' });
  assert.ok(volvo.length > 0 && volvo.every((d) => d.brands.includes('Volvo')));
});

test('modelos e caixas Scania são reconhecidos na busca', () => {
  const line = (q) => modelsInQuery(norm(q), ['Scania']).map((m) => m.line).join(' | ');
  assert.match(line('dc13 173'), /Super/);
  assert.match(line('caixa g33'), /Opticruise/);
  assert.match(line('grso905'), /Opticruise/);
  assert.match(line('v8 770'), /V8/);
});

test('busca é rápida (média < 20 ms por consulta)', () => {
  const qs = ['esquema', 'arla scania', 'bomba cp3', 'codigo falha volvo fh', 'freio ebs', 'cambio zf'];
  const t = performance.now();
  for (let i = 0; i < 10; i++) for (const q of qs) search(q);
  const ms = (performance.now() - t) / (10 * qs.length);
  assert.ok(ms < 20, `${ms.toFixed(1)} ms`);
});
