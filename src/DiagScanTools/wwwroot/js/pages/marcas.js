import { catalog } from '../data/catalog.js';
import { pageHead, secTitle, brandCard } from '../ui/components.js';

const SUPPLIERS = new Set(['Bosch', 'Delphi', 'Denso', 'ZF', 'Eaton', 'Wabco / Knorr', 'Cummins', 'MWM', 'Perkins', 'International / Maxion']);

const block = (title, sub, arr) =>
  arr.length ? `<section>${secTitle(sub, title)}<div class="grid sm mt">${arr.map(([b, n]) => brandCard(b, n)).join('')}</div></section>` : '';

export function render() {
  const C = catalog();
  // Uma passada pelo acervo conta quantos documentos de cada marca são de máquinas.
  const machineDocs = new Map();
  for (const d of C.docs) if (d.area === 'maquinas') for (const b of d.brands) machineDocs.set(b, (machineDocs.get(b) || 0) + 1);
  const trucks = [], machines = [], suppliers = [];
  for (const [b, n] of C.facets.brands) {
    if (SUPPLIERS.has(b)) suppliers.push([b, n]);
    else ((machineDocs.get(b) || 0) > n / 2 ? machines : trucks).push([b, n]);
  }
  return `<div class="wrap">
    ${pageHead('tag', '#3BA7FF', 'Marcas', 'Cada marca separa os documentos originais do fabricante e o conteúdo criado pelo Diag Scan Tools (fichas, modelos, motores e esquemas de referência).')}
    ${block('Caminhões, ônibus e utilitários', 'Montadoras', trucks)}
    ${block('Máquinas, tratores e empilhadeiras', 'Linha amarela e verde', machines)}
    ${block('Motores e sistemas', 'Fabricantes de componentes', suppliers)}
  </div>`;
}
