export function createLimiter({ perHour = 12, total = 100, concurrent = 2 } = {}) {
  const history = new Map();
  let used = 0;
  let busy = 0;
  return {
    tryAcquire(key, now = Date.now()) {
      const recent = (history.get(key) || []).filter((ts) => now - ts < 60 * 60 * 1000);
      history.set(key, recent);
      if (used >= total) return { ok: false, status: 429, error: 'Limite total de consultas deste servidor atingido.' };
      if (recent.length >= perHour) return { ok: false, status: 429, error: 'Limite de consultas por hora atingido.' };
      if (busy >= concurrent) return { ok: false, status: 429, error: 'Servidor ocupado. Tente novamente mais tarde.' };
      used++;
      busy++;
      recent.push(now);
      history.set(key, recent);
      let released = false;
      return { ok: true, release() { if (!released) { busy--; released = true; } } };
    },
    snapshot() { return { used, busy }; }
  };
}
