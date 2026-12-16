/* Captura manual de diagnóstico: registros (estructura, cliente, predio) y CD sin ZIP, con fotos propias */
(function () {
  'use strict';
  const E = () => window.GSE, $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const es = (a, b) => a.localeCompare(b, 'es');
  const KEY = 'gse-manual-v1';
  const PRED_CON = ['Predio en construcción, inhabitable - con servicio directo', 'Predio habitable con servicio directo - No se halla quien atienda', 'Predio habitado - Con servicio directo', 'Predio habitado, con servicio directo - Usuario no quiere ser vinculado al proceso'];
  const PRED_SIN = ['Lote baldío', 'Predio en construcción, inhabitable - sin servicio directo', 'Predio habitable sin servicio directo - No se halla quien atienda', 'Predio habitado - Sin servicio directo', 'Predio habitado, sin servicio directo - Usuario no quiere ser vinculado al proceso'];
  const PREDIOS = [...PRED_CON, ...PRED_SIN].sort(es);
  const tipoPredio = t => t === PRED_SIN[0] ? 'Baldío' : [PRED_CON[0], PRED_CON[1], PRED_CON[3]].includes(t) ? 'Suspensión' : [PRED_SIN[1], PRED_SIN[2], PRED_SIN[4]].includes(t) ? 'Seguimiento' : 'UNC';
  const GRUPO = { Estructura: 'ESTRUCTURAS', Cliente: 'CLIENTES', UNC: 'UNC', 'Suspensión': 'Suspensión', Seguimiento: 'Seguimiento', 'Baldío': 'Baldíos' };
  const MEDIDOR = ['CC sin sellos/dañados', 'CM sin sellos/dañados', 'Disco frenado', 'Disco fuera de posición', 'Display apagado', 'LEDs no funcionan', 'Medidor con objeto extraño en mecanismo', 'Medidor en buen estado', 'Medidor perforado', 'Medidor puenteado', 'Predio con servicio directo', 'TP sin sellos/dañados', 'Visor opaco/requiere cambio'];
  const LOCALIDADES = ['Antonio Nariño', 'Barrios Unidos', 'Bosa', 'Chapinero', 'Ciudad Bolívar', 'Engativá', 'Fontibón', 'Kennedy', 'La Candelaria', 'Los Mártires', 'Puente Aranda', 'Rafael Uribe Uribe', 'San Cristóbal', 'Santa Fe', 'Soacha', 'Suba', 'Sumapaz', 'Teusaquillo', 'Tunjuelito', 'Usaquén', 'Usme'];
  const USOS = ['Comercial', 'Industrial', 'Mixto', 'Oficial', 'Residencial'], USOS_PCT = ['Comercial', 'Industrial', 'Oficial', 'Residencial'];
  const KVA = ['5', '10', '15', '25', '30', '45', '75', '112.5', '150', '225'];
  let F = null, err = '';
  const clave = r => r.id + r.fecha;
  const nuevoF = () => ({ clase: 'Predio', cd: '', cdN: '', os: '', kva: '', loc: '', sec: '', pf: '', ident: '', estado: PREDIOS[0], serie: '', estM: 'Medidor en buen estado', nodo: 'Nodo BT', uso: 'Residencial', pct: {}, lat: '', lon: '', obs: '', files: [] });

  /* ---- persistencia: registros en localStorage, fotos en IndexedDB ---- */
  const guardaRegs = () => { const D = E().D; try { localStorage.setItem(KEY, JSON.stringify({ regs: D.regs.filter(r => r.manual), cds: D.cds.filter(c => c.manual) })); } catch (e) { } };
  const idb = () => new Promise((ok, ko) => { const q = indexedDB.open('gse-manual', 1); q.onupgradeneeded = () => q.result.createObjectStore('fotos', { keyPath: 'key' }); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); });
  const tx = async (modo, fn) => { const d = await idb(); return new Promise((ok, ko) => { const t = d.transaction('fotos', modo), s = t.objectStore('fotos'), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }); };
  const todasIdb = () => tx('readonly', s => s.getAll());
  const regDe = f => { const D = E().D; return f.regId || (f.uncId ? (D.regs.find(r => r.manual && E().uncId(r) === f.uncId) || {}).id : null); };
  const guardados = new Set(); let listo = false;
  async function sync() {
    if (!listo) return; const G = E(), ids = new Set(G.D.regs.filter(r => r.manual).map(r => r.id));
    for (const f of G.fotos) { const rid = regDe(f); if (rid && ids.has(rid) && !guardados.has(f.key)) { guardados.add(f.key); await tx('readwrite', s => s.put({ key: f.key, regId: rid, nombre: f.nombre, archivo: f.archivo, blob: f.blob, cd: f.cd, grupo: f.grupo, tipo: f.tipo, uncId: f.uncId, lat: f.lat, lon: f.lon, fecha: f.fecha, pie: f.pie })); } }
    const vivos = new Set(G.fotos.map(f => f.key)); for (const k of [...guardados]) if (!vivos.has(k)) { guardados.delete(k); await tx('readwrite', s => s.delete(k)); }
    guardaRegs();
  }
  async function restaurar() {
    const G = E(); let m = {}; try { m = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
    let cambio = false;
    (m.cds || []).forEach(c => { if (!G.D.cds.some(x => x.cd === c.cd)) { G.D.cds.push(c); cambio = true; } });
    (m.regs || []).forEach(r => { if (!G.D.regs.some(x => x.id === r.id)) { G.D.regs.push(r); cambio = true; } });
    const ids = new Set(G.D.regs.filter(r => r.manual).map(r => r.id));
    try { for (const x of await todasIdb()) { if (!ids.has(x.regId) || G.fotos.some(f => f.key === x.key)) { guardados.add(x.key); continue; } guardados.add(x.key); G.fotos.push({ ...x, url: URL.createObjectURL(x.blob), pie: G.caps[x.key] || x.pie || '' }); cambio = true; } } catch (e) { }
    listo = true;
    if (cambio) { G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); }
  }
  let ocupado = false;
  window.addEventListener('gse-datos', async () => { if (ocupado) return; ocupado = true; try { await restaurar(); await sync(); } finally { ocupado = false; } });
  const setD0 = () => { const G = window.GSE, o = G.setD; G.setD = d => { o(d); guardaRegs(); }; };
  setTimeout(() => { setD0(); window.dispatchEvent(new Event('gse-datos')); }, 0);

  function deReg(r) {
    const G = E(), pred = ['UNC', 'Suspensión', 'Seguimiento', 'Baldío'].includes(r.tipo), mix = /^Mixto/.test(r.uso || '');
    return { ...nuevoF(), editId: r.id, clase: pred ? 'Predio' : r.tipo, cd: r.cd, loc: r.localidad || '', sec: r.sector || '', pf: r.pf || '', ident: r.ident || '', serie: r.serie || '', estado: pred ? r.estado : PREDIOS[0], estM: r.tipo === 'Cliente' ? r.estado : 'Medidor en buen estado', nodo: r.tipo === 'Estructura' ? r.estado : 'Nodo BT',
      uso: mix ? 'Mixto' : (r.uso || 'Residencial'), pct: Object.fromEntries((r.usoPct || []).map(x => [x[0], x[1]])), lat: r.lat ?? '', lon: r.lon ?? '', obs: G.obsEd[clave(r)] ?? r.obs ?? '' };
  }
  /* ---- formulario ---- */
  const opt = (l, v) => l.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const inp = (k, t, lab, o = {}) => `<label class="f ${o.c || ''}">${lab}<input data-m="${k}" type="${t}" ${t === 'number' ? 'step="any"' : ''} value="${esc(F[k])}" ${o.l ? `list="${o.l}"` : ''} ${o.ph ? `placeholder="${o.ph}"` : ''}></label>`;
  const sel = (k, lab, l, c = '') => `<label class="f ${c}">${lab}<select data-m="${k}">${opt(l, F[k])}</select></label>`;
  function pinta() {
    const el = $('#diagNuevo'); if (!F) { el.innerHTML = ''; return; }
    const G = E(), cds = [...new Set(G.D.cds.map(c => c.cd).concat(G.D.regs.map(r => r.cd)))].filter(Boolean).sort(es);
    const locs = [...new Set(LOCALIDADES.concat(G.D.regs.map(r => r.localidad).filter(Boolean)))].sort(es), secs = [...new Set(G.D.regs.map(r => r.sector).filter(Boolean))].sort(es);
    let h = `<div class="card"><h3>${F.editId ? 'Editar registro' : 'Nuevo registro'}</h3><div class="row">${sel('clase', 'Registro', ['Cliente', 'Estructura', 'Predio'])}
<label class="f w2">CD<select data-m="cd"><option value="__n" ${F.cd === '__n' ? 'selected' : ''}>Nuevo CD…</option>${cds.map(c => `<option ${c === F.cd ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`;
    if (F.cd === '__n' || (!cds.length)) h += `${inp('cdN', 'text', 'Código del CD', { c: 'w2' })}${inp('os', 'text', 'OS', { c: 'w2' })}<label class="f">kVA<select data-m="kva"><option value=""></option>${opt(KVA, F.kva)}</select></label>`;
    h += `${inp('loc', 'text', 'Localidad', { c: 'w3', l: 'dlLoc' })}${inp('sec', 'text', 'Sector (barrio)', { c: 'w3', l: 'dlSec' })}${inp('pf', 'text', 'Punto físico', { c: 'w2' })}</div><div class="row" style="margin-top:8px">`;
    if (F.clase === 'Predio') h += `${sel('estado', 'Estado del predio', PREDIOS, 'w3')}${inp('ident', 'text', 'Identificación', { c: 'w2' })}`;
    else if (F.clase === 'Cliente') h += `${inp('serie', 'text', 'Serie de medidor', { c: 'w2' })}${sel('estM', 'Estado de medidor', MEDIDOR, 'w3')}`;
    else h += sel('nodo', 'Tipo de nodo', ['Nodo BT', 'Nodo MT']);
    if (F.clase !== 'Estructura') { h += sel('uso', 'Uso del predio', USOS); if (F.uso === 'Mixto') h += USOS_PCT.map(u => `<label class="f">${u} %<input type="number" step="any" min="0" max="100" data-mp="${u}" value="${esc(F.pct[u] ?? '')}"></label>`).join(''); }
    h += `</div><div class="row" style="margin-top:8px">${inp('lat', 'number', 'Latitud (Y)', { c: 'w2' })}${inp('lon', 'number', 'Longitud (X)', { c: 'w2' })}<button id="mFotos">Fotos${F.files.length ? ' (' + F.files.length + ')' : ''}</button><input id="mFile" type="file" accept="image/*" multiple hidden></div>
<label class="f" style="margin-top:8px">Observación<textarea data-m="obs" rows="3" style="width:100%">${esc(F.obs)}</textarea></label>
<div class="row" style="margin-top:10px"><button class="pri" id="mAdd">${F.editId ? 'Guardar' : 'Agregar'}</button><button id="mCan">Cancelar</button><span class="err">${esc(err)}</span></div>
<datalist id="dlLoc">${locs.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="dlSec">${secs.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>`;
    el.innerHTML = h;
  }
  async function agregar() {
    const G = E(), cd = (F.cd === '__n' || !F.cd ? F.cdN : F.cd).trim();
    const dest = F.editId ? G.D.regs.find(x => x.id === F.editId) : null;
    if (!cd) { err = 'Falta el CD'; return pinta(); }
    if (F.clase !== 'Predio' && !F.pf.trim() && !F.serie.trim()) { err = 'Falta el punto físico'; return pinta(); }
    if (F.clase === 'Predio' && !F.pf.trim() && !F.ident.trim()) { err = 'Falta el punto físico o la identificación'; return pinta(); }
    if (F.cd === '__n' || !G.D.cds.some(c => c.cd === cd)) { if (!G.D.cds.some(c => c.cd === cd)) G.D.cds.push({ cd, os: F.os, kva: F.kva, est: 0, cli: 0, unc: 0, obs: '', manual: true }); }
    const tipo = F.clase === 'Predio' ? tipoPredio(F.estado) : F.clase, ahora = new Date().toISOString().slice(0, 19);
    const usoPct = F.uso === 'Mixto' ? USOS_PCT.map(u => [u, parseFloat(String(F.pct[u] || '').replace(',', '.')) || 0]).filter(x => x[1] > 0) : [];
    const r0 = { id: dest ? dest.id : 'MAN|' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), manual: true, tipo, hoja: GRUPO[tipo], cd, pf: F.pf.trim(), serie: F.serie.trim(), ident: F.ident.trim(),
      estado: F.clase === 'Predio' ? F.estado : F.clase === 'Cliente' ? F.estM : F.nodo, servicio: F.clase === 'Predio' ? (PRED_CON.includes(F.estado) ? 'SÍ' : 'NO') : '',
      uso: F.clase === 'Estructura' ? '' : F.uso === 'Mixto' ? 'Mixto (' + usoPct.map(x => x[0] + ' ' + x[1] + '%').join('; ') + ')' : F.uso, usoPct, lat: null, lon: null, fecha: dest ? dest.fecha : ahora, obs: F.obs.trim(), localidad: F.loc.trim(), sector: F.sec.trim() };
    const r = dest ? Object.assign(dest, r0) : r0, nf = [];
    for (const file of F.files) {
      const x = (file.type === 'image/jpeg' && window.GSEXIF && GSEXIF.leer(await file.arrayBuffer())) || {};
      nf.push({ nombre: file.name, archivo: GRUPO[tipo] + '_' + cd + '_' + (r.pf || r.serie || r.ident || 'sin') + '_' + (nf.length + 1) + '_' + file.name.replace(/[^\w.\-]/g, '_'), blob: file, url: URL.createObjectURL(file), cd, grupo: GRUPO[tipo], tipo, regId: r.id, uncId: tipo === 'UNC' ? G.uncId(r) : undefined, lat: x.lat ?? null, lon: x.lon ?? null, fecha: x.fecha || ahora, pie: '', key: 'man:' + r.id + ':' + file.name + file.size });
    }
    const la = parseFloat(String(F.lat).replace(',', '.')), lo = parseFloat(String(F.lon).replace(',', '.')), gps = nf.find(f => f.lat != null);
    r.lat = Number.isFinite(la) ? la : gps ? gps.lat : null; r.lon = Number.isFinite(lo) ? lo : gps ? gps.lon : null;
    nf.forEach(f => { if (f.lat == null) { f.lat = r.lat; f.lon = r.lon; } });
    if (!dest) G.D.regs.push(r); else G.fotos.forEach(f => { if (regDe(f) === r.id) { f.cd = cd; f.tipo = tipo; f.grupo = GRUPO[tipo]; } });
    G.obsEd[clave(r)] = r.obs; try { localStorage.setItem('gse-obs', JSON.stringify(G.obsEd)); } catch (e) { }
    G.fotos.push(...nf);
    if (F.srcKey) { const q = G.fotos.filter(f => f.key !== F.srcKey); G.fotos.length = 0; G.fotos.push(...q); }
    if (dest) { F = null; err = ''; G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); pinta(); guardaRegs(); window.dispatchEvent(new Event('gse-datos')); return; }
    const keep = { clase: F.clase, cd, loc: F.loc, sec: F.sec, uso: F.uso, estado: F.estado }; F = { ...nuevoF(), ...keep, cd }; err = '';
    G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); pinta(); guardaRegs(); window.dispatchEvent(new Event('gse-datos'));
  }
  document.addEventListener('DOMContentLoaded', () => { }, { once: true });
  const bar = $('#diag .bar'); if (bar) { const b = document.createElement('button'); b.id = 'btnNuevo'; b.textContent = 'Nuevo registro'; bar.insertBefore(b, bar.children[1] || null); const d = document.createElement('div'); d.id = 'diagNuevo'; bar.parentNode.insertBefore(d, $('#diagBody')); b.onclick = () => { F = F || nuevoF(); err = ''; pinta(); }; }
  document.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.m, p = e.target.dataset && e.target.dataset.mp; if (!F) return;
    if (p) F.pct[p] = e.target.value; else if (k && e.target.tagName !== 'SELECT') F[k] = e.target.value;
  });
  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.m; if (!F || !k) return;
    if (e.target.tagName === 'SELECT') { F[k] = e.target.value; if (['clase', 'cd', 'uso'].includes(k)) { err = ''; pinta(); } }
    if (e.target.id === 'mFile') return;
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'mCan') { F = null; pinta(); } else if (b.id === 'mAdd') agregar(); else if (b.id === 'mFotos') $('#mFile').click();
    else if (b.dataset.medit != null) { const r = E().D.regs[+b.dataset.medit]; if (!r || !r.manual) return; F = deReg(r); err = ''; pinta(); const el = $('#diagNuevo'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
    else if (b.dataset.reg != null) {
      const G = E(), f = G.fotos[+b.dataset.reg]; if (!f) return;
      F = { ...nuevoF(), cd: f.cd || '', lat: f.lat ?? '', lon: f.lon ?? '', files: [new File([f.blob], f.nombre, { type: f.blob.type || 'image/jpeg' })], srcKey: f.key }; err = ''; G.abrirTab('diag'); pinta();
    }
    else if (b.dataset.mdel != null) {
      const G = E(), r = G.D.regs[+b.dataset.mdel]; if (!r || !r.manual || !confirm('¿Eliminar este registro y sus fotos?')) return;
      G.D.regs.splice(+b.dataset.mdel, 1); const q = G.fotos.filter(f => regDe(f) !== r.id); G.fotos.length = 0; G.fotos.push(...q);
      G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); sync();
    }
  });
  document.addEventListener('change', e => { if (e.target.id === 'mFile' && F) { F.files = F.files.concat([...e.target.files]); e.target.value = ''; pinta(); } });
})();
