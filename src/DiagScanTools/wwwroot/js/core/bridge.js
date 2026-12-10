// Ponte com o app nativo (C#). Fora do app (ex.: abrindo o HTML num navegador) tudo degrada com segurança.
const wv = window.chrome && window.chrome.webview;
export const native = !!wv;

let seq = 0;
const pending = new Map();
const listeners = new Map();

if (wv) {
  wv.addEventListener('message', (ev) => {
    const m = ev.data;
    if (!m || typeof m !== 'object') return;
    if (m.evt) { (listeners.get(m.evt) || []).forEach((fn) => fn(m)); return; }
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    m.ok ? p.resolve(m.data) : p.reject(new Error(m.error || 'Erro'));
  });
}

export function call(cmd, args = {}) {
  if (!wv) return Promise.reject(new Error('Disponível apenas no aplicativo para Windows.'));
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    wv.postMessage({ id, cmd, args });
  });
}

export function on(evt, fn) {
  if (!listeners.has(evt)) listeners.set(evt, []);
  listeners.get(evt).push(fn);
  return () => listeners.set(evt, listeners.get(evt).filter((f) => f !== fn));
}
