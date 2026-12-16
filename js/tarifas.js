/* Tarifas Enel: lee tarifas.json (se actualiza cada mes), guarda la última buena para trabajar sin señal */
(function (g) {
  const K = 'gse-tarifas';
  const leerCache = () => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } };
  const valida = d => d && Array.isArray(d.tarifas) && d.tarifas.length && d.tarifas.every(t => t.nombre && isFinite(t.valor) && t.valor > 0);
  async function cargar() {
    try {
      const r = await fetch('tarifas.json?t=' + Date.now(), { cache: 'no-store' });
      if (r.ok) { const d = await r.json(); if (valida(d)) { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} return d; } }
    } catch (e) {}
    const c = leerCache(); return valida(c) ? c : null;
  }
  g.GSTAR = { cargar };
})(typeof window !== 'undefined' ? window : globalThis);
