// Tema claro/escuro e nível de animação.
import { icon, $ } from '../core/dom.js';
import { prefs, reducedMotion } from '../core/store.js';
import { native, call } from '../core/bridge.js';

const darkQuery = matchMedia('(prefers-color-scheme: dark)');

export function applyTheme(mode = prefs.get('theme', 'dark')) {
  const dark = mode === 'dark' || (mode === 'auto' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#themeBtn').innerHTML = icon(dark ? 'sun' : 'moon');
  if (native) call('win.theme', { mode: dark ? 'dark' : 'light' }).catch(() => { });
}

export function setTheme(mode) { prefs.set('theme', mode); applyTheme(mode); }

export const toggleTheme = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

export function setMotion(mode) { prefs.set('motion', mode); applyMotion(); }

export const applyMotion = () => document.documentElement.classList.toggle('calm', reducedMotion());

darkQuery.addEventListener('change', () => prefs.get('theme', 'dark') === 'auto' && applyTheme('auto'));
