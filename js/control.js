/* Control ESPT: biblioteca local de diagnósticos (IndexedDB), con estado y RO */
(function () {
  'use strict';
  const G = () => window.GSE, $ = s => document.querySelector(s);
  const DB = 'gse-control', ST = 'diagnosticos';
  const abrir = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (modo, f) => { const db = await abrir(); return new Promise((ok, no) => { const t = db.transaction(ST, modo), s = t.objectStore(ST), q = f(s); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
  const todos = () => tx('readonly', s => s.getAll());
  let filtro = '', msg = '';
  const ESTADOS = ['Completo', 'En borrador'];
  async function guardarActual(ro, estado) {
    const E = G(), D = E.D; if (!D.regs.length) { msg = 'Carga primero un diagnóstico.'; return render(); }
    const locs = [...new Set(D.regs.map(r => r.localidad).filter(Boolean))].sort(E.es), secs = [...new Set(D.regs.map(r => r.sector).filter(Boolean))].sort(E.es);
    const cds = [...new Set(D.regs.map(r => r.cd).filter(Boolean))].sort(E.es), fechas = D.regs.map(r => (r.fecha || '').slice(0, 10)).filter(Boolean).sort();
    const id = 'd' + Date.now();
    const rec = { id, ro, estado, creado: new Date().toISOString(), localidades: locs, sectores: secs, cds, fecha: fechas[fechas.length - 1] || '', S: JSON.parse(JSON.stringify(E.S)), D: JSON.parse(JSON.stringify(D)), unc: { ...E.uncCat }, uso: { ...E.uncUso }, informe: JSON.parse(JSON.stringify(E.S.informe || {})),
      fotos: E.fotos.map(f => { const { url, ...r } = f; return r; }) };
    await tx('readwrite', s => s.put(rec)); msg = 'Diagnóstico guardado en Control ESPT.'; render();
  }
  async function cargar(id) {
    const E = G(), r = (await todos()).find(x => x.id === id); if (!r) return;
    E.S = r.S; E.setD(r.D); Object.keys(E.uncCat).forEach(k => delete E.uncCat[k]); Object.assign(E.uncCat, r.unc || {}); Object.keys(E.uncUso).forEach(k => delete E.uncUso[k]); Object.assign(E.uncUso, r.uso || {}); try { localStorage.setItem('gse-uncuso', JSON.stringify(E.uncUso)); } catch (x) { }
    E.setFotos(r.fotos.map(f => ({ ...f, url: URL.createObjectURL(f.blob) }))); E.guardar();
    try { localStorage.setItem('gse-unccat', JSON.stringify(E.uncCat)); } catch (x) { }
    E.renderEnergia(); E.listaFotos(); E.initMap(); E.pintar(); E.renderDiag(); E.abrirTab('panel');
  }
  const nombre = r => [r.localidades.join(', '), r.sectores.join(', ')].filter(Boolean).join(' · ') || 'Sin localidad';
  async function render() {
    const E = G(); if (!E) return; const esc = E.esc, q = filtro.trim().toLowerCase();
    const l = (await todos()).sort((a, b) => b.creado.localeCompare(a.creado)).filter(r => !q || (nombre(r) + ' ' + r.ro + ' ' + r.cds.join(' ')).toLowerCase().includes(q));
    $('#control').innerHTML = `<div class="ph"><div><small>GESTIÓN SOCIAL · CONTROL PÉRDIDAS SUR</small><h1>Control ESPT</h1></div><span class="sp"></span><input id="cBusca" type="search" style="width:280px" placeholder="Buscar localidad, sector, CD o RO" value="${esc(filtro)}"></div>
<div class="card"><h3>Guardar el diagnóstico cargado</h3><div class="row"><label class="f">RO<input id="cRo" type="text" class="w2"></label><label class="f">Estado<select id="cEst">${ESTADOS.map(x => `<option>${x}</option>`).join('')}</select></label><button class="pri" id="cGuardar">Guardar en Control ESPT</button><span class="muted">${esc(msg)}</span></div></div>
<div class="card"><h3>Diagnósticos guardados</h3><table><thead><tr><th>Localidad / sector</th><th>CD</th><th>Fecha</th><th>Estado</th><th>RO</th><th></th></tr></thead><tbody>${l.map(r => `<tr><td><b>${esc(nombre(r))}</b></td><td>${esc(r.cds.join(', '))}</td><td>${esc(r.fecha)}</td><td><span class="est ${r.estado === 'Completo' ? '' : 'b'}">${esc(r.estado)}</span></td><td>${esc(r.ro)}</td><td><button data-abrir="${r.id}">Abrir</button><button class="x" data-quitar="${r.id}">Quitar</button></td></tr>`).join('') || '<tr><td colspan="6"></td></tr>'}</tbody></table>
<div class="bar noprint" style="margin-top:8px"><button id="cExp">Exportar todo (JSON)</button><button id="cImp">Importar</button><input id="cFile" type="file" accept=".json" hidden></div></div>`;
  }
  document.addEventListener('input', e => { if (e.target.id === 'cBusca') { filtro = e.target.value; const p = e.target.selectionStart; render().then(() => { const i = $('#cBusca'); i.focus(); i.setSelectionRange(p, p); }); } });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'cGuardar') guardarActual($('#cRo').value.trim(), $('#cEst').value);
    if (b.dataset.abrir) cargar(b.dataset.abrir);
    if (b.dataset.quitar && confirm('¿Quitar este diagnóstico de Control ESPT?')) { await tx('readwrite', s => s.delete(b.dataset.quitar)); render(); }
    if (b.id === 'cImp') $('#cFile').click();
    if (b.id === 'cExp') { const l = (await todos()).map(r => ({ ...r, fotos: r.fotos.map(({ blob, ...f }) => f) })); G().bajar(new Blob([JSON.stringify(l)], { type: 'application/json' }), 'Control_ESPT.json'); }
  });
  document.addEventListener('change', async e => {
    if (e.target.id !== 'cFile') return; const f = e.target.files[0]; if (!f) return;
    try { const l = JSON.parse(await f.text()); for (const r of l) { r.fotos = (r.fotos || []).filter(x => x.blob); await tx('readwrite', s => s.put(r)); } msg = 'Importado.'; } catch (x) { msg = 'Archivo no válido.'; }
    e.target.value = ''; render();
  });
  window.addEventListener('gse-tab', e => { if (e.detail === 'control') render(); });
})();
