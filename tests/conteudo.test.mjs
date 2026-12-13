// Integridade do conteúdo criado pelo app: fichas, modelos, motores e navegação.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FICHAS } from '../src/DiagScanTools/wwwroot/js/data/fichas.js';
import { MODELS } from '../src/DiagScanTools/wwwroot/js/data/models.js';
import { ENGINES, SPNS, SOURCES } from '../src/DiagScanTools/wwwroot/js/data/kb.js';
import { SCHEMATICS } from '../src/DiagScanTools/wwwroot/js/data/schematics.js';
import { NAV } from '../src/DiagScanTools/wwwroot/js/core/nav.js';
import { BRANDS } from '../src/DiagScanTools/wwwroot/js/data/catalog.js';
import { UI } from './helpers.mjs';

const brandNames = new Set(BRANDS.map(([b]) => b));

test('fichas: códigos e ids únicos, marca conhecida e fontes https', () => {
  const uniq = (k) => assert.equal(new Set(FICHAS.map((f) => f[k])).size, FICHAS.length, `${k} repetido`);
  uniq('id'); uniq('cod');
  for (const f of FICHAS) {
    assert.match(f.cod, /^DST-FT-\d{3}$/);
    if (f.marca) assert.ok(brandNames.has(f.marca), `marca desconhecida: ${f.marca}`);
    assert.ok(f.fontes.length > 0, `${f.cod} sem fonte`);
    for (const [nome, url] of f.fontes) { assert.ok(nome); assert.match(url, /^https:\/\//); }
  }
});

test('fichas: toda tabela tem o mesmo número de colunas em todas as linhas', () => {
  for (const f of FICHAS) for (const s of f.secoes) {
    assert.ok(s.h, `${f.cod}: seção sem título`);
    assert.ok(s.itens || s.tabela || s.p, `${f.cod}/${s.h}: seção vazia`);
    if (s.tabela) for (const l of s.tabela.linhas) assert.equal(l.length, s.tabela.cab.length, `${f.cod}/${s.h}: ${l[0]}`);
  }
});

test('modelos, motores e SPNs bem formados', () => {
  for (const m of MODELS) { assert.ok(brandNames.has(m.brand), m.brand); assert.ok(m.re instanceof RegExp); }
  for (const e of ENGINES) assert.equal(e.length, 5, e.join());
  assert.equal(new Set(SPNS.map((s) => s[0])).size, SPNS.length, 'SPN repetido');
  for (const s of Object.values(SOURCES)) assert.match(s[1], /^https:\/\//);
  assert.equal(new Set(SCHEMATICS.map((s) => s.id)).size, SCHEMATICS.length);
});

test('navegação: toda página do menu existe e está no menu lateral', () => {
  const html = readFileSync(new URL('index.html', UI), 'utf8');
  for (const [page] of NAV) {
    assert.ok(existsSync(new URL(`js/pages/${page}.js`, UI)), `página ${page} sem arquivo`);
    if (page !== 'ajustes') assert.ok(html.includes(`href="#/${page}"`), `página ${page} fora do menu`);
  }
});

test('logos referenciadas existem no app', () => {
  const src = readFileSync(new URL('js/data/logos.js', UI), 'utf8');
  for (const [, file] of src.matchAll(/"[^"]+": "([^"/]+\.(?:svg|png))"/g)) assert.ok(existsSync(new URL(`img/brands/${file}`, UI)), file);
});
