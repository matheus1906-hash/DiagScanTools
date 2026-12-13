import { pageHead } from '../ui/components.js';
import { renderTools, wireTools } from '../ui/tools.js';

export const render = () => `<div class="wrap">
  ${pageHead('tools', '#34D399', 'Ferramentas da oficina', 'Calculadoras rápidas para o dia a dia. Tudo calcula enquanto você digita, sem internet.', '', 'dst')}
  ${renderTools()}
</div>`;

export const wire = (root) => wireTools(root);
