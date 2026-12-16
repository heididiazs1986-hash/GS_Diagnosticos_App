(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (x, d = 1) => Number.isFinite(x) ? x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
  const es = (a, b) => a.localeCompare(b, 'es');
  const KEY = 'gse-proyecto-v1';
  const TIPOS = Object.entries(GSCALC.TIPOS).sort((a, b) => es(a[1].nombre, b[1].nombre));
  const UNIDADES = [['A', 'A (corriente de placa)'], ['HP_eje', 'HP (eje)'], ['kVA', 'kVA'], ['kW', 'kW (eléctrica)'], ['kW_eje', 'kW (eje)']];
  const USOS = ['Comercial', 'Industrial', 'Residencial', 'Servicios'];
  const nuevoEquipo = () => ({ nombre: '', tipo: 'motor', unidad: 'kW_eje', valor: 0, fases: 3, tension: 220, fp: '', ef: '', fu: '', cantidad: 1, horas: 8, dias: 26 });
  const nuevaZona = () => ({ nombre: 'Zona ' + (S.zonas.length + 1), uso: 'Industrial', area: 0, metodo: 'equipos', densidadWm2: 0, fu: 1, horas: 8, dias: 26, fp: 0.9, fsim: 1, equipos: [nuevoEquipo()] });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (S && !S.cd) S.cd = { nombre: '', kva: 0, fp: 0.9, fc: 0.5, horasMes: 730, perdidasTecPct: 5, facturadoKwhMes: 0, meses: 0, tarifa: 0 };
  if (!S || !S.zonas) S = { cd: { nombre: '', kva: 0, fp: 0.9, fc: 0.5, horasMes: 730, perdidasTecPct: 5, facturadoKwhMes: 0, meses: 0, tarifa: 0 }, predio: { nombre: '', registradoKwhMes: 0, meses: 0, tarifa: 0, viviendaKwh: 150 }, zonas: [] };
  if (S.predio && S.predio.viviendaKwh == null) S.predio.viviendaKwh = 150;
  if (!S.zonas.length) S.zonas.push(nuevaZona());
  const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const getp = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  const setp = (o, p, v) => { const k = p.split('.'), l = k.pop(); getp(o, k.join('.') || '') ; k.reduce((a, x) => a[x], o)[l] = v; };

  /* ---------- Energía ---------- */
  const inp = (p, label, o = {}) => `<label class="f ${o.cls || ''}">${label}<input data-p="${p}" type="${o.t || 'number'}" step="any" value="${esc(getp(S, p) ?? '')}" ${o.ph ? `placeholder="${o.ph}"` : ''}></label>`;
  const sel = (p, label, opts, cls = '') => `<label class="f ${cls}">${label}<select data-p="${p}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(getp(S, p)) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  function equipoRow(zi, ei) {
    const b = `zonas.${zi}.equipos.${ei}.`, t = GSCALC.TIPOS[S.zonas[zi].equipos[ei].tipo] || GSCALC.TIPOS.otro;
    return `<tr data-eq="${zi}.${ei}"><td>${inp(b + 'nombre', '', { t: 'text', cls: 'w3', ph: 'Equipo' })}</td>
<td>${sel(b + 'tipo', '', TIPOS.map(([k, v]) => [k, v.nombre.split(' (')[0]]))}</td><td>${sel(b + 'unidad', '', UNIDADES)}</td><td>${inp(b + 'valor', '')}</td>
<td>${sel(b + 'fases', '', [[1, '1F'], [3, '3F']])}</td><td>${inp(b + 'tension', '')}</td><td>${inp(b + 'fp', '', { ph: t.fp })}</td><td>${inp(b + 'ef', '', { ph: t.ef })}</td><td>${inp(b + 'fu', '', { ph: t.fu })}</td>
<td>${inp(b + 'cantidad', '')}</td><td>${inp(b + 'horas', '')}</td><td>${inp(b + 'dias', '')}</td><td class="r" data-o="eq.${zi}.${ei}.kw"></td><td class="r" data-o="eq.${zi}.${ei}.kwh"></td><td><button class="x" data-del-eq="${zi}.${ei}">Quitar</button></td></tr>`;
  }
  function zonaHtml(z, zi) {
    const b = `zonas.${zi}.`;
    let h = `<div class="card zona ab${op('z' + zi)} ${z.uso === 'Industrial' ? 'industrial' : ''}"><div class="row">${inp(b + 'nombre', 'Zona', { t: 'text', cls: 'w3' })}${sel(b + 'uso', 'Uso', USOS.map(u => [u, u]))}${z.metodo === 'fijo' ? '' : inp(b + 'area', 'Área (m²)')}${sel(b + 'metodo', 'Método', [['densidad', 'Por área (W/m²)'], ['equipos', 'Por equipos'], ['fijo', 'Consumo fijo (kWh/mes)']])}${z.pct != null && z.pct !== '' ? inp(b + 'pct', '% del predio') : ''}<span class="sp"></span><span class="muted" data-o="z.${zi}.res"></span>${z.metodo === 'fijo' ? '' : advBtn('z' + zi)}<button class="x" data-del-z="${zi}">Quitar zona</button></div>`;
    if (z.metodo === 'fijo') h += `<div class="row" style="margin-top:8px">${inp(b + 'kwhFijo', 'Consumo (kWh/mes)')}</div>`;
    else if (z.metodo === 'densidad') h += `<div class="row" style="margin-top:8px">${inp(b + 'densidadWm2', 'Densidad (W/m²)')}${inp(b + 'horas', 'Horas/día')}</div><div class="row adv-box" style="margin-top:8px">${inp(b + 'fu', 'Factor de utilización')}${inp(b + 'fp', 'Factor de potencia')}${inp(b + 'dias', 'Días/mes')}</div>`;
    else h += `<div style="overflow:auto;margin-top:8px"><table class="zt"><thead><tr><th>Equipo</th><th>Tipo</th><th>Dato de placa</th><th>Valor</th><th>Fases</th><th>V</th><th>FP</th><th>Efic.</th><th>F. util.</th><th>Cant.</th><th>h/día</th><th>d/mes</th><th>kW</th><th>kWh/mes</th><th></th></tr></thead><tbody>${z.equipos.map((_, ei) => equipoRow(zi, ei)).join('')}</tbody></table><div class="row" style="margin-top:6px"><button data-add-eq="${zi}">Agregar equipo</button><span class="adv-box">${inp(b + 'fsim', 'Factor de simultaneidad')}</span></div></div>`;
    return h + '</div>';
  }
  const ADV = new Set(); const op = k => ADV.has(k) ? ' open' : '';
  const advBtn = k => `<button class="ghost adv" data-adv="${k}">Ajustes</button>`;
  let TAR = null;
  function selTar(p) {
    if (!TAR) return '';
    const l = [...TAR.tarifas].sort((a, b) => es(a.nombre, b.nombre));
    return `<label class="f w3">Tarifa Enel · ${esc(TAR.etiqueta)}<select data-tar="${p}"><option value="">Elegir…</option>${l.map(t => `<option value="${t.valor}"${+getp(S, p + '.tarifa') === t.valor ? ' selected' : ''}>${esc(t.nombre)} · $ ${fmt(t.valor, 2)}</option>`).join('')}</select></label>`;
  }
  function renderEnergia() {
    $('#energia').innerHTML = `<div class="card ab${op('p')}"><div class="row"><h3 style="margin:0">Predio</h3><span class="sp"></span>${advBtn('p')}</div><div class="row" style="margin-top:8px">${inp('predio.nombre', 'Nombre o referencia', { t: 'text', cls: 'w3' })}${inp('predio.registradoKwhMes', 'Consumo registrado (kWh/mes)')}${inp('predio.meses', 'Meses a recuperar')}${selTar('predio')}</div><div class="row adv-box" style="margin-top:8px">${inp('predio.viviendaKwh', 'Consumo estándar por vivienda (kWh/mes)')}${inp('predio.tarifa', 'Tarifa ($/kWh)')}</div></div>
<div id="zonas">${S.zonas.map(zonaHtml).join('')}</div><div class="bar noprint"><button id="addZona" class="pri">Agregar zona</button><select id="selCat">${[...GSCAT.CAT].sort((a, b) => es(a.nombre, b.nombre)).map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select><button id="addCat">Agregar negocio estándar</button><button id="btnImprimir">Imprimir memoria de cálculo</button></div>
<div class="card"><h3>Resultado</h3><div class="kpis" id="kpis"></div><div id="uso" style="margin-top:10px"></div></div><div class="card ab${op('cd')}"><div class="row"><h3 style="margin:0">Alternativa por transformador</h3><span class="sp"></span>${advBtn('cd')}</div><div class="row" style="margin-top:8px">${inp('cd.nombre', 'CD', { t: 'text' })}${inp('cd.kva', 'Capacidad (kVA)')}${inp('cd.facturadoKwhMes', 'Facturado del CD (kWh/mes)')}${inp('cd.meses', 'Meses a recuperar')}${selTar('cd')}</div><div class="row adv-box" style="margin-top:8px">${inp('cd.fp', 'Factor de potencia')}${inp('cd.fc', 'Factor de carga')}${inp('cd.horasMes', 'Horas al mes')}${inp('cd.perdidasTecPct', 'Pérdidas técnicas (%)')}${inp('cd.tarifa', 'Tarifa ($/kWh)')}</div><div class="kpis" id="kpisCd" style="margin-top:10px"></div></div><div class="card" id="memoria"><h3>Memoria de cálculo</h3><div id="memBody"></div></div>`;
    actualizar();
  }
  function actualizar() {
    const R = GSCALC.predio(S.predio && { ...S.predio, zonas: S.zonas });
    R.zonas.forEach((z, zi) => {
      z.r.items.forEach((it, ei) => { const a = $(`[data-o="eq.${zi}.${ei}.kw"]`), c = $(`[data-o="eq.${zi}.${ei}.kwh"]`); if (a) a.textContent = fmt(it.r.demandaKw, 2); if (c) c.textContent = fmt(it.r.kwhMes, 0); });
      const t = $(`[data-o="z.${zi}.res"]`); if (t) t.textContent = `${fmt(z.r.demandaKw, 1)} kW · ${fmt(z.r.kwhMes, 0)} kWh/mes`;
    });
    $('#kpis').innerHTML = [['Energía estimada a recuperar', fmt(R.recuperacionKwhMes, 0) + ' kWh/mes', 1], ['Demanda', fmt(R.demandaKw, 1) + ' kW'], ['Factor de potencia', R.kwhMes ? fmt(R.fpPromedio, 2) : '—'], ['Valor estimado', R.valorCop ? '$ ' + fmt(R.valorCop, 0) : '—']].map(k => `<div class="kpi ${k[2] ? 'o' : ''}"><b>${k[1]}</b><span>${k[0]}</span></div>`).join('');
    $('#uso').innerHTML = `<table><thead><tr><th>Uso</th><th>Área (m²)</th><th>kWh/mes</th><th>Participación</th></tr></thead><tbody>${Object.entries(R.porUso).sort((a, b) => b[1].kwh - a[1].kwh).map(([u, v]) => `<tr><td>${esc(u)}</td><td class="r">${fmt(v.area, 0)}</td><td class="r">${fmt(v.kwh, 0)}</td><td class="r">${fmt(v.pct, 1)} %</td></tr>`).join('')}</tbody></table>`;
    const T = GSCALC.transformador(S.cd); $('#kpisCd').innerHTML = [['Entra al circuito', fmt(T.entraKwhMes, 0) + ' kWh/mes'], ['Pérdidas técnicas', fmt(T.tecnicasKwhMes, 0) + ' kWh/mes'], ['Energía estimada a recuperar', fmt(T.noRegistradoKwhMes, 0) + ' kWh/mes', 1], ['Valor estimado', T.valorCop ? '$ ' + fmt(T.valorCop, 0) : '—']].map(k => `<div class="kpi ${k[2] ? 'o' : ''}"><b>${k[1]}</b><span>${k[0]}</span></div>`).join('');
    memoria(R);
  }
  function memoria(R) {
    let h = '';
    R.zonas.forEach(z => {
      h += `<p><b>${esc(z.nombre)}</b> · ${esc(z.uso)}${z.metodo === 'fijo' ? '' : ' · ' + fmt(z.r.area, 0) + ' m²'}${z.pct != null && z.pct !== '' ? ' · ' + z.pct + ' % del predio' : ''}</p>`;
      if (z.metodo === 'fijo') h += `<p class="muted">Consumo estándar por vivienda ${fmt(+S.predio.viviendaKwh, 0)} kWh/mes × porcentaje residencial = ${fmt(z.r.kwhMes, 0)} kWh/mes</p>`;
      else if (z.metodo === 'densidad') h += `<p class="muted">P = A × d × Fu = ${fmt(z.r.area, 0)} m² × ${fmt(+z.densidadWm2 / 1000, 4)} kW/m² × ${z.fu} = ${fmt(z.r.demandaKw, 2)} kW · E = P × h × d = ${fmt(z.r.demandaKw, 2)} × ${z.horas} × ${z.dias} = ${fmt(z.r.kwhMes, 0)} kWh/mes</p>`;
      else z.r.items.forEach(it => {
        const u = it.unidad, v = +it.valor || 0, t = GSCALC.TIPOS[it.tipo] || GSCALC.TIPOS.otro, fp = it.fp === '' ? t.fp : it.fp, ef = it.ef === '' ? t.ef : it.ef, fu = it.fu === '' ? t.fu : it.fu;
        const base = u === 'A' ? `P = ${+it.fases === 1 ? '' : '√3 × '}${it.tension} V × ${v} A × ${fp} / 1000` : u === 'kVA' ? `P = ${v} kVA × ${fp}` : u === 'HP_eje' ? `P = ${v} HP × 0,7457 / ${ef}` : u === 'kW_eje' ? `P = ${v} kW / ${ef}` : `P = ${v} kW`;
        h += `<p class="muted">${esc(it.nombre || 'Equipo')}: ${base} = ${fmt(it.r.pElecKw, 3)} kW · × Fu ${fu} × ${it.cantidad} u = ${fmt(it.r.demandaKw, 2)} kW · × ${it.horas} h/día × ${it.dias} d/mes = ${fmt(it.r.kwhMes, 0)} kWh/mes${it.fuente ? ` · Fuente: ${esc(it.fuente)}; factor de utilización: ${esc(it.fu_fuente || '')}` : ''}</p>`;
      });
    });
    h += `<p><b>Total:</b> ${fmt(R.kwhMes, 0)} kWh/mes − registrado ${fmt(R.registradoKwhMes, 0)} = ${fmt(R.recuperacionKwhMes, 0)} kWh/mes × ${S.predio.meses || 0} meses = <b>${fmt(R.recuperacionKwhTotal, 0)} kWh</b>${R.valorCop ? ` × $${fmt(+S.predio.tarifa, 2)} = <b>$ ${fmt(R.valorCop, 0)}</b>` : ''}</p>`;
    h += `<p class="pie"><i>${esc(GSCAT.PIE_RECUPERACION)}</i></p>`;
    $('#memBody').innerHTML = h;
  }
  document.addEventListener('change', e => {
    const t = e.target.dataset && e.target.dataset.tar; if (!t || e.target.value === '') return;
    setp(S, t + '.tarifa', parseFloat(e.target.value)); guardar(); renderEnergia();
  });
  document.addEventListener('input', e => {
    const p = e.target.dataset && e.target.dataset.p; if (!p) return;
    let v = e.target.value; if (e.target.type === 'number') v = v === '' ? '' : parseFloat(v);
    if (e.target.tagName === 'SELECT' && !isNaN(v) && v !== '') v = parseFloat(v) === +v && /fases|^$/.test(p) ? +v : v;
    setp(S, p, v); guardar();
    if (/\.(metodo|tipo|uso)$/.test(p)) renderEnergia(); else actualizar();
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'addZona') { S.zonas.push(nuevaZona()); guardar(); renderEnergia(); }
    else if (t.dataset.delZ != null) { if (S.zonas.length > 1) S.zonas.splice(+t.dataset.delZ, 1); guardar(); renderEnergia(); }
    else if (t.dataset.addEq != null) { S.zonas[+t.dataset.addEq].equipos.push(nuevoEquipo()); guardar(); renderEnergia(); }
    else if (t.dataset.delEq != null) { const [z, q] = t.dataset.delEq.split('.').map(Number); S.zonas[z].equipos.splice(q, 1); guardar(); renderEnergia(); }
    else if (t.id === 'addCat') { const z = GSCAT.nuevaZona($('#selCat').value); if (z) { if (S.zonas.length === 1 && !(+S.zonas[0].area) && S.zonas[0].equipos.every(e => !(+e.valor))) S.zonas = []; S.zonas.push(z); guardar(); renderEnergia(); } }
    else if (t.dataset.adv) { const k = t.dataset.adv; ADV.has(k) ? ADV.delete(k) : ADV.add(k); t.closest('.ab').classList.toggle('open', ADV.has(k)); }
    else if (t.id === 'btnImprimir') window.print();
  });

  /* ---------- Proyecto ---------- */
  $('#btnGuardar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...S, fotos: fotos.map(f => ({ archivo: f.archivo, pie: f.pie, lat: f.lat, lon: f.lon })) }, null, 1)], { type: 'application/json' })); a.download = 'GS_Engineering_' + (S.predio.nombre || 'proyecto').replace(/[^\w\- ]/g, '') + '.json'; a.click(); };
  $('#btnAbrir').onclick = () => $('#fileProy').click();
  $('#fileProy').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.zonas) { S = d; guardar(); renderEnergia(); } } catch (x) { alert('Archivo no válido'); } e.target.value = ''; };
  $$('#tabs button').forEach(b => b.onclick = () => { $$('#tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('.tab').forEach(t => t.classList.toggle('on', t.id === b.dataset.t)); window.dispatchEvent(new CustomEvent('gse-tab', { detail: b.dataset.t })); if (b.dataset.t === 'fotos') { initMap(); setTimeout(() => map && map.invalidateSize(), 50); } });

  /* ---------- Fotos y mapa ---------- */
  let fotos = [], map, capa, marcadores = {};
  const caps = JSON.parse(localStorage.getItem('gse-pies') || '{}');
  function initMap() {
    if (map || !window.L) return;
    map = L.map('map').setView([4.65, -74.1], 12);
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Esri' });
    const cal = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: 'OpenStreetMap' });
    sat.addTo(map); L.control.layers({ 'Satélite': sat, 'Calles': cal }).addTo(map); capa = L.layerGroup().addTo(map); pintar();
  }
  function pintar() {
    if (!map) return; capa.clearLayers(); marcadores = {}; const pts = [];
    fotos.forEach((f, i) => { if (f.lat == null) return; pts.push([f.lat, f.lon]); const m = L.marker([f.lat, f.lon]).addTo(capa).bindPopup(`<img src="${f.url}" width="220"><br>${esc(f.pie)}`); m.on('click', () => selFoto(i)); marcadores[i] = m; });
    if (pts.length) map.fitBounds(pts, { padding: [40, 40], maxZoom: 18 });
  }
  function selFoto(i) { $$('.foto').forEach(x => x.classList.toggle('sel', +x.dataset.i === i)); const el = $(`.foto[data-i="${i}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); }
  function listaFotos() {
    $('#lista').innerHTML = fotos.map((f, i) => `<div class="foto" data-i="${i}"><img src="${f.url}" alt=""><div><b>${esc(f.nombre)}</b> <span class="muted">${esc(f.fecha)}</span><br>${f.lat == null ? '<span class="sin">Sin coordenadas</span>' : `<span class="muted">${f.lat.toFixed(6)}, ${f.lon.toFixed(6)}</span>`}<textarea data-pie="${i}" placeholder="Pie de imagen">${esc(f.pie)}</textarea><div class="bar noprint" style="margin:4px 0 0"><button data-edit="${i}">Editar foto</button>${f.regId || f.uncId || /^zip:/.test(f.key) ? '' : `<button data-reg="${i}">Crear registro</button>`}${f.orig ? `<button data-rest="${i}">Restaurar original</button>` : ''}<button data-del="${i}">Quitar</button></div></div></div>`).join('');
    const c = fotos.filter(f => f.lat != null).length; $('#fotosInfo').textContent = fotos.length ? `${fotos.length} fotos · ${c} con coordenadas` : '';
  }
  $('#btnFotos').onclick = () => $('#fileFotos').click();
  $('#fileFotos').onchange = async e => {
    for (const file of e.target.files) {
      const buf = await file.arrayBuffer(); const x = GSEXIF.leer(buf) || {}; const k = file.name + file.size;
      fotos.push({ nombre: file.name, archivo: String(fotos.length + 1).padStart(3, '0') + '_' + file.name.replace(/[^\w.\-]/g, '_'), blob: file, url: URL.createObjectURL(file), lat: x.lat ?? null, lon: x.lon ?? null, fecha: x.fecha || '', pie: caps[k] || '', key: k });
    }
    e.target.value = ''; listaFotos(); initMap(); pintar();
  };
  $('#lista').addEventListener('input', e => { const i = e.target.dataset.pie; if (i == null) return; fotos[i].pie = e.target.value; caps[fotos[i].key] = e.target.value; try { localStorage.setItem('gse-pies', JSON.stringify(caps)); } catch (x) { } });
  async function editarFoto(i) { const f = fotos[i], b = await GSED.abrir(f.url); if (!b) return; if (!f.orig) f.orig = { blob: f.blob, url: f.url }; else URL.revokeObjectURL(f.url); f.blob = b; f.url = URL.createObjectURL(b); f.archivo = f.archivo.replace(/\.\w+$/, '') + '.jpg'; refrescarFotos(); }
  function restaurarFoto(i) { const f = fotos[i]; if (!f.orig) return; URL.revokeObjectURL(f.url); f.blob = f.orig.blob; f.url = f.orig.url; delete f.orig; refrescarFotos(); }
  function quitarFoto(i) { const f = fotos[i]; if (f.url) URL.revokeObjectURL(f.url); fotos.splice(i, 1); refrescarFotos(); }
  function refrescarFotos() { listaFotos(); initMap(); pintar(); renderDiag(); }
  const accionFoto = e => { const b = e.target.closest('button'); if (!b) return false; const d = b.dataset; if (d.edit != null) editarFoto(+d.edit); else if (d.rest != null) restaurarFoto(+d.rest); else if (d.del != null) quitarFoto(+d.del); else return false; return true; };
  $('#lista').addEventListener('click', e => { if (accionFoto(e)) return; const c = e.target.closest('.foto'); if (!c) return; const i = +c.dataset.i; selFoto(i); if (marcadores[i]) { map.setView(marcadores[i].getLatLng(), Math.max(map.getZoom(), 17)); marcadores[i].openPopup(); } });
  let kmzCapa = null;
  $('#btnAbrirKmz').onclick = () => $('#fileKmz').click();
  $('#fileKmz').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const pts = await GSKMZR.leer(await f.arrayBuffer(), JSZip); initMap();
      if (kmzCapa) map.removeLayer(kmzCapa); kmzCapa = L.layerGroup().addTo(map);
      pts.forEach(p => L.circleMarker([p.lat, p.lon], { radius: 7, color: '#fff', weight: 1.5, fillColor: p.color, fillOpacity: 1 }).addTo(kmzCapa).bindPopup(`<b>${esc(p.nombre)}</b><br><span class="muted">${esc(p.ruta.join(' › '))}</span><br>${esc(p.desc)}`));
      if (pts.length) map.fitBounds(pts.map(p => [p.lat, p.lon]), { padding: [40, 40], maxZoom: 19 });
      $('#fotosInfo').textContent = `KMZ abierto: ${pts.length} puntos` + (fotos.length ? ` · ${fotos.length} fotos` : '');
    } catch (x) { alert('No se pudo abrir el KMZ: ' + x.message); }
    e.target.value = '';
  };
  const bajar = (blob, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; a.click(); };
  const nom = () => 'GS_Engineering_' + (S.predio.nombre || 'fotos').replace(/[^\w\- ]/g, '');
  $('#btnKmz').onclick = async () => bajar(await GSKMZ.kmz(S.predio.nombre || 'Fotos', fotos, JSZip, D.regs), nom() + '.kmz');
  $('#btnKml').onclick = () => bajar(new Blob([GSKMZ.kml(S.predio.nombre || 'Fotos', fotos.map(f => ({ ...f, archivo: f.nombre })), D.regs)], { type: 'application/vnd.google-earth.kml+xml' }), nom() + '.kml');
  $('#btnPresentar').onclick = () => { document.body.classList.add('present'); setTimeout(() => map.invalidateSize(), 80); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('present')) { document.body.classList.remove('present'); setTimeout(() => map.invalidateSize(), 80); } });

  /* ---------- Diagnóstico (ZIP de GS Diagnósticos) ---------- */
  let D = { regs: [], cds: [] };
  const obsEd = JSON.parse(localStorage.getItem('gse-obs') || '{}');
  const uncCat = JSON.parse(localStorage.getItem('gse-unccat') || '{}');
  const uncId = r => r.id + r.fecha;
  const uncUso = JSON.parse(localStorage.getItem('gse-uncuso') || '{}');
  const guardaUso = () => { try { localStorage.setItem('gse-uncuso', JSON.stringify(uncUso)); localStorage.setItem('gse-unccat', JSON.stringify(uncCat)); } catch (e) { } };
  /* Uso del UNC: por defecto 100 % residencial, o lo que registró el técnico (ej. Industrial 30 %) */
  function usoUnc(r) {
    const g = uncUso[uncId(r)]; if (g) return g;
    const o = (r.usoPct || []).find(([n]) => n !== 'Residencial'); if (o) return { tipo: o[0], pct: o[1] };
    return ['Comercial', 'Industrial', 'Oficial'].includes(r.uso) ? { tipo: r.uso, pct: 100 } : { tipo: '', pct: 0 };
  }
  const kwhUnc = r => { const u = usoUnc(r), p = u.tipo ? Math.min(100, Math.max(0, +u.pct || 0)) : 0, z = u.tipo && uncCat[uncId(r)] && GSCAT.nuevaZona(uncCat[uncId(r)]); return { res: (+S.predio.viviendaKwh || 0) * (100 - p) / 100, neg: z ? GSCALC.zona(z).kwhMes * p / 100 : 0, hayNeg: !!z }; };
  function uncHtml(r, i) {
    const ids = fotos.map((f, k) => f.uncId === uncId(r) ? k : -1).filter(k => k >= 0);
    const th = ids.map(k => `<div><img src="${fotos[k].url}" alt=""><textarea data-pie="${k}" rows="2" placeholder="Pie de imagen">${esc(fotos[k].pie)}</textarea><button data-edit="${k}">Editar</button> <button data-del="${k}">Quitar</button></div>`).join('');
    const u = usoUnc(r), cat = [...GSCAT.CAT].filter(c => c.uso === u.tipo).sort((x, y) => es(x.nombre, y.nombre)), sel = uncCat[uncId(r)] || '';
    return `<div class="unc noprint"><b>Fotos del UNC</b> <button data-uadd="${i}" ${ids.length >= 3 ? 'disabled' : ''}>Agregar foto (${ids.length}/3)</button><div class="th">${th}</div><div class="row" style="margin-top:8px"><label class="f">Otro uso<select data-utipo="${i}"><option value="">Ninguno</option>${['Comercial', 'Industrial', 'Oficial'].map(t => `<option ${t === u.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${u.tipo ? `<label class="f">% del predio<input type="number" step="any" min="0" max="100" data-upct="${i}" value="${u.pct || ''}"></label><label class="f">¿Qué funciona?<select data-ucat="${i}"><option value="">Sin asignar</option>${cat.map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></label>` : ''}<span class="muted">Residencial ${fmt(100 - (u.tipo ? +u.pct || 0 : 0), 0)} %</span><button data-uzona="${i}">Agregar a Energía</button></div></div>`;
  }
  /* Resumen por localidad y sector: UNC con negocio estándar asignado → energía estimada y recuperación (consumo registrado = 0) */
  const FL = { loc: '', sec: '', cd: '' };
  const pasa = r => (!FL.loc || (r.localidad || 'Sin localidad') === FL.loc) && (!FL.sec || (r.sector || 'Sin sector') === FL.sec) && (!FL.cd || r.cd === FL.cd);
  function resumenLoc(fl) {
    const g = {}, meses = +(S.predio && S.predio.meses) || 0, tar = +(S.predio && S.predio.tarifa) || 0;
    D.regs.filter(r => !fl || pasa(r)).forEach(r => {
      const l = r.localidad || 'Sin localidad', s = r.sector || 'Sin sector', k = l + '|' + s, o = g[k] = g[k] || { l, s, reg: 0, unc: 0, sd: 0, neg: 0, calc: 0, kwh: 0 };
      o.reg++; if (r.tipo !== 'UNC') return; o.unc++; if (String(r.servicio).toUpperCase().startsWith('S')) o.sd++;
      const q = kwhUnc(r); o.calc = (o.calc || 0) + 1; if (q.hayNeg) o.neg++; o.kwh += q.res + q.neg;
    });
    const f = Object.values(g).sort((a, b) => es(a.l, b.l) || es(a.s, b.s)), T = f.reduce((t, o) => { for (const k of ['reg', 'unc', 'sd', 'neg', 'calc', 'kwh']) t[k] += o[k]; return t; }, { reg: 0, unc: 0, sd: 0, neg: 0, calc: 0, kwh: 0 });
    const tr = (o, b) => `<tr${b ? ' style="font-weight:700"' : ''}><td>${esc(o.l)}</td><td>${esc(o.s)}</td><td class="r">${o.reg}</td><td class="r">${o.unc}</td><td class="r">${o.sd}</td><td class="r">${o.neg}</td><td class="r">${fmt(o.kwh, 0)}</td><td class="r">${tar ? '$ ' + fmt(o.kwh * meses * tar, 0) : '—'}</td></tr>`;
    return { f, T, html: `<div class="card"><h3>Resumen por localidad y sector</h3><table><thead><tr><th>Localidad</th><th>Sector</th><th>Registros</th><th>UNC</th><th>Con servicio directo</th><th>Con negocio estándar</th><th>Energía estimada a recuperar (kWh/mes)</th><th>Valor</th></tr></thead><tbody>${f.map(o => tr(o)).join('')}${tr({ l: 'Total', s: '', ...T }, 1)}</tbody></table><div class="bar noprint" style="margin-top:8px"><button id="btnCsvLoc">Descargar CSV</button></div></div>` };
  }
  function renderDiag() {
    setTimeout(() => window.dispatchEvent(new Event('gse-datos')), 0);
    if (!D.regs.length) { $('#diagBody').innerHTML = ''; return; }
    const cdsU = [...new Map(D.cds.map(c => [c.cd, c])).values()].filter(c => !(FL.loc || FL.sec || FL.cd) || D.regs.some(r => r.cd === c.cd && pasa(r)));
    const opt = (l, v) => `<option value=""></option>${l.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}`;
    const ls = [...new Set(D.regs.map(r => r.localidad || 'Sin localidad'))].sort(es), ss = [...new Set(D.regs.filter(r => !FL.loc || (r.localidad || 'Sin localidad') === FL.loc).map(r => r.sector || 'Sin sector'))].sort(es), cs = [...new Set(D.regs.filter(r => (!FL.loc || (r.localidad || 'Sin localidad') === FL.loc) && (!FL.sec || (r.sector || 'Sin sector') === FL.sec)).map(r => r.cd).filter(Boolean))].sort(es);
    const filtro = `<div class="row noprint" style="margin-bottom:12px"><label class="f"><span>Localidad</span><select data-fl="loc">${opt(ls, FL.loc)}</select></label><label class="f"><span>Sector</span><select data-fl="sec">${opt(ss, FL.sec)}</select></label><label class="f"><span>CD</span><select data-fl="cd">${opt(cs, FL.cd)}</select></label><span class="muted">${D.regs.filter(pasa).length} de ${D.regs.length} registros</span><button id="btnCsvReg">Registros CSV</button></div>`;
    const cdh = cdsU.map(c => `<div class="kpi"><b>${esc(c.cd)}</b><span>${(+c.est || 0) + D.regs.filter(r => r.manual && r.cd === c.cd && r.tipo === 'Estructura').length} estructuras · ${(+c.cli || 0) + D.regs.filter(r => r.manual && r.cd === c.cd && r.tipo === 'Cliente').length} clientes · ${(+c.unc || 0) + D.regs.filter(r => r.manual && r.cd === c.cd && r.tipo === 'UNC').length} UNC · ${esc(c.kva)} kVA</span><button data-cd="${esc(c.cd)}" data-kva="${esc(c.kva)}" class="noprint">Usar en alternativa por transformador</button></div>`).join('');
    const rows = D.regs.map((r, i) => !pasa(r) ? '' : `<tr><td>${esc(r.tipo)}</td><td>${esc(r.cd)}</td><td>${esc(r.pf)}</td><td>${esc(r.estado)}${r.servicio ? ' · servicio directo ' + esc(r.servicio) : ''}${window.GSCAMPOS && GSCAMPOS.txt(r) ? '<br><span class="muted">' + GSCAMPOS.txt(r) + '</span>' : ''}${r.manual ? ` <button class="x noprint" data-medit="${i}">Editar</button><button class="x noprint" data-mdel="${i}">Eliminar</button>` : ''}${r.usoPct && r.usoPct.length ? `<br><span class="muted">Uso mixto: ${r.usoPct.map(x => esc(x[0]) + ' ' + x[1] + '%').join(', ')}</span> <button data-mix="${i}" class="noprint">Crear zonas</button>` : ''}</td><td><textarea data-obs="${i}" rows="3" style="width:100%">${esc(obsEd[r.id + r.fecha] ?? r.obs)}</textarea>${r.tipo === 'UNC' ? uncHtml(r, i) : ''}</td></tr>`).join('');
    $('#diagBody').innerHTML = `${filtro}<div class="kpis" style="margin-bottom:12px">${cdh}</div>${resumenLoc(true).html}<div class="card"><table><thead><tr><th>Tipo</th><th>CD</th><th>Punto físico</th><th>Estado</th><th style="width:55%">Observación técnico-social</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    $('#diagInfo').textContent = `${D.regs.length} registros · ${fotos.length} fotos`;
  }
  $('#btnZip').onclick = () => $('#fileZip').click();
  $('#fileZip').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const nm = f.name.toLowerCase();
    try {
      let r;
      if (/\.json$/.test(nm)) { const d = JSON.parse(await f.text()); if (d && d.zonas) { S = d; guardar(); renderEnergia(); e.target.value = ''; return; } r = GSIMP.desdeJson(d); }
      else if (/\.xlsx$/.test(nm)) r = GSIMP.desdeHojas(await GSIMP.hojasXlsx(await JSZip.loadAsync(f)));
      else if (/\.xls$/.test(nm)) { const tx = await f.text(); if (!/<Worksheet/.test(tx)) throw new Error('Guarda el Excel como .xlsx'); r = GSIMP.desdeHojas(GSIMP.hojas(tx)); }
      else r = await GSIMP.leer(await JSZip.loadAsync(f));
      D = r; FL.loc = FL.sec = FL.cd = '';
      r.fotos.forEach(x => { x.url = URL.createObjectURL(x.blob); x.pie = caps[x.key] || x.pie; });
      fotos = fotos.filter(x => !/^zip:/.test(x.key)).concat(r.fotos); listaFotos(); initMap(); pintar(); renderDiag();
    } catch (x) { alert('No se pudo leer el archivo: ' + x.message); }
    e.target.value = '';
  };
  $('#diagBody').addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.fl; if (!k) return; FL[k] = e.target.value; if (k === 'loc') FL.sec = FL.cd = ''; if (k === 'sec') FL.cd = ''; renderDiag(); });
  $('#diagBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'btnCsvReg') { const df = (window.GSCAMPOS ? GSCAMPOS.defs() : []), q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"', f = [['Tipo', 'CD', 'Punto físico', 'Localidad', 'Sector', 'Estado', 'Servicio directo', 'Uso', 'Latitud', 'Longitud', 'Fecha', 'Etiquetas', 'Observación'].concat(df.map(c => c.nombre))].concat(D.regs.filter(pasa).map(r => [r.tipo, r.cd, r.pf, r.localidad, r.sector, r.estado, r.servicio, r.uso, r.lat, r.lon, r.fecha, r.f && r.f.Etiquetas || '', obsEd[r.id + r.fecha] ?? r.obs].concat(df.map(c => GSCAMPOS.valor(r, c))))); bajar(new Blob(['\ufeff' + f.map(x => x.map(q).join(';')).join('\n')], { type: 'text/csv' }), nom() + '_registros.csv'); return; }
    if (b.id === 'btnCsvLoc') { const R = resumenLoc(), m = +(S.predio && S.predio.meses) || 0, q = v => '"' + String(v).replace(/"/g, '""') + '"'; const csv = [['Localidad', 'Sector', 'Registros', 'UNC', 'Con servicio directo', 'Con negocio estándar', 'Energía estimada a recuperar (kWh/mes)']].concat(R.f.map(o => [o.l, o.s, o.reg, o.unc, o.sd, o.neg, Math.round(o.kwh)])).map(x => x.map(q).join(';')).join('\n'); bajar(new Blob(['\ufeff' + csv], { type: 'text/csv' }), nom() + '_localidad_sector.csv'); return; }
    if (accionFoto(e)) return;
    if (b.dataset.uadd != null) { uncPend = +b.dataset.uadd; $('#fileUnc').click(); return; }
    if (b.dataset.uzona != null) {
      const r = D.regs[b.dataset.uzona], u = usoUnc(r), p = u.tipo ? Math.min(100, Math.max(0, +u.pct || 0)) : 0, nz = [], nom = r.pf || 'UNC';
      if (100 - p > 0) nz.push({ nombre: nom + ' · Residencial', uso: 'Residencial', area: 0, metodo: 'fijo', kwhFijo: (+S.predio.viviendaKwh || 0) * (100 - p) / 100, pct: null, horas: 24, dias: 30, fp: 0.9, fsim: 1, equipos: [] });
      const z = u.tipo && uncCat[uncId(r)] && GSCAT.nuevaZona(uncCat[uncId(r)]); if (z && p > 0) { z.nombre = nom + ' · ' + z.nombre; z.pct = p; nz.push(z); }
      if (!nz.length) return;
      if (S.zonas.length === 1 && !(+S.zonas[0].area) && S.zonas[0].metodo !== 'fijo' && S.zonas[0].equipos.every(q => !(+q.valor))) S.zonas = [];
      S.zonas.push(...nz); S.predio.nombre = S.predio.nombre || r.pf; guardar(); renderEnergia(); document.querySelector('#tabs button[data-t=energia]').click(); return;
    }
    if (b.dataset.cd != null) { S.cd.nombre = b.dataset.cd; S.cd.kva = parseFloat(String(b.dataset.kva).replace(',', '.')) || 0; guardar(); renderEnergia(); document.querySelector('#tabs button[data-t=energia]').click(); }
    else if (b.dataset.mix != null) {
      const r = D.regs[b.dataset.mix], tot = parseFloat(String(prompt('Área total del predio (m²)', '100') || '').replace(',', '.')); if (!tot) return;
      if (S.zonas.length === 1 && !(+S.zonas[0].area) && S.zonas[0].equipos.every(q => !(+q.valor))) S.zonas = [];
      r.usoPct.forEach(([u, n]) => S.zonas.push({ nombre: (r.pf || 'Predio') + ' · ' + u, uso: u, area: Math.round(tot * n) / 100, metodo: 'equipos', densidadWm2: 0, fu: 1, horas: 8, dias: 26, fp: 0.9, fsim: 1, equipos: [] }));
      S.predio.nombre = S.predio.nombre || r.pf; guardar(); renderEnergia(); document.querySelector('#tabs button[data-t=energia]').click();
    }
  });
  let uncPend = -1;
  const inputUnc = document.createElement('input'); inputUnc.type = 'file'; inputUnc.accept = 'image/*'; inputUnc.multiple = true; inputUnc.hidden = true; inputUnc.id = 'fileUnc'; document.body.appendChild(inputUnc);
  inputUnc.onchange = async e => {
    const r = D.regs[uncPend]; if (!r) return;
    for (const file of e.target.files) {
      if (fotos.filter(f => f.uncId === uncId(r)).length >= 3) break;
      const x = (file.type === 'image/jpeg' && GSEXIF.leer(await file.arrayBuffer())) || {};
      fotos.push({ nombre: file.name, archivo: 'UNC_' + (r.pf || '') + '_' + (fotos.length + 1) + '_' + file.name.replace(/[^\w.\-]/g, '_'), blob: file, url: URL.createObjectURL(file), cd: r.cd, grupo: 'UNC', tipo: 'UNC', uncId: uncId(r), lat: x.lat ?? r.lat ?? null, lon: x.lon ?? r.lon ?? null, fecha: x.fecha || r.fecha || '', pie: '', key: 'unc:' + uncId(r) + ':' + file.name + file.size });
    }
    e.target.value = ''; refrescarFotos();
  };
  $('#diagBody').addEventListener('change', e => {
    const d = e.target.dataset, i = d.ucat ?? d.utipo ?? d.upct; if (i == null) return; const r = D.regs[i], id = uncId(r);
    if (d.utipo != null) { uncUso[id] = { tipo: e.target.value, pct: (uncUso[id] || usoUnc(r)).pct || 0 }; delete uncCat[id]; }
    else if (d.upct != null) uncUso[id] = { ...usoUnc(r), pct: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)) };
    else { uncUso[id] = usoUnc(r); uncCat[id] = e.target.value; }
    guardaUso(); renderDiag();
  });
  $('#diagBody').addEventListener('input', e => { const p = e.target.dataset.pie; if (p != null) { fotos[p].pie = e.target.value; caps[fotos[p].key] = e.target.value; try { localStorage.setItem('gse-pies', JSON.stringify(caps)); } catch (x) { } return; } const i = e.target.dataset.obs; if (i == null) return; const r = D.regs[i]; obsEd[r.id + r.fecha] = e.target.value; try { localStorage.setItem('gse-obs', JSON.stringify(obsEd)); } catch (x) { } });
  window.GSE = { obsEd, get S() { return S; }, set S(v) { S = v; }, get D() { return D; }, get fotos() { return fotos; }, get TAR() { return TAR; }, get uncCat() { return uncCat; }, get uncUso() { return uncUso; }, uncId, resumenLoc, fmt, esc, es, bajar, nom, guardar, renderEnergia, renderDiag, listaFotos, pintar, initMap, caps,
    setFotos(f) { fotos = f; }, setD(d) { D = d; }, abrirTab(t) { const b = document.querySelector('#tabs button[data-t=' + t + ']'); if (b) b.click(); } };
  renderEnergia();
  if (window.GSTAR) GSTAR.cargar().then(d => { TAR = d; if (d) renderEnergia(); });
})();
