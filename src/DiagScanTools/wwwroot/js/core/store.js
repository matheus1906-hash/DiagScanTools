// Estado do usuário (favoritos, histórico, cache offline) e preferências salvas no localStorage.

export const prefs = {
  get(k, d) { try { const v = localStorage.getItem('dst.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('dst.' + k, JSON.stringify(v)); } catch { /* armazenamento cheio ou bloqueado */ } },
};

export const reducedMotion = () => {
  const m = prefs.get('motion', 'auto');
  return m === 'off' || (m === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches);
};

const RECENT_MAX = 30;

export const store = {
  fav: new Set(prefs.get('fav', [])),
  recent: prefs.get('recent', []),
  cached: new Set(),

  /** Alterna favorito e devolve o novo estado. */
  toggleFav(id) {
    if (!this.fav.delete(id)) this.fav.add(id);
    prefs.set('fav', [...this.fav]);
    return this.fav.has(id);
  },
  pushRecent(id) {
    this.recent = [id, ...this.recent.filter((x) => x !== id)].slice(0, RECENT_MAX);
    prefs.set('recent', this.recent);
  },
  clearRecent() { this.recent = []; prefs.set('recent', []); },
};
