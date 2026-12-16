/* Informe de diagnóstico en el formato Enel: parte de plantilla/diagnostico.docx (portada, colores, encabezado y pie fijos) */
(function () {
  'use strict';
  const G = () => window.GSE, $ = s => document.querySelector(s);
  const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tc = s => String(s || '').toLowerCase().replace(/(^|[\s\-\/])([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase());
  const run = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/><w:bCs/>' : ''}${o.i ? '<w:i/><w:iCs/>' : ''}<w:color w:val="${o.c || '111827'}"/><w:sz w:val="${o.sz || 22}"/><w:szCs w:val="${o.sz || 22}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const BASE = '<w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>';
  const H1 = t => `<w:p><w:pPr><w:pStyle w:val="Prrafodelista"/><w:keepNext/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="3"/></w:numPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="3" w:color="FF6600"/></w:pBdr><w:spacing w:before="240" w:after="140"/>${BASE}</w:pPr>${run(t, { b: 1, sz: 32 })}</w:p>`;
  const SUB = t => `<w:p><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/>${BASE}</w:pPr>${run(t.toUpperCase(), { b: 1, c: 'B45309', sz: 24 })}</w:p>`;
  const PAR = t => `<w:p><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/><w:jc w:val="both"/>${BASE}</w:pPr>${run(t)}</w:p>`;
  const BUL = t => `<w:p><w:pPr><w:pStyle w:val="Prrafodelista"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:after="70"/><w:jc w:val="both"/>${BASE}</w:pPr>${run(t)}</w:p>`;
  const NOTE = t => `<w:p><w:pPr><w:spacing w:before="60" w:after="120" w:line="276" w:lineRule="auto"/>${BASE}</w:pPr>${run(t, { i: 1, c: '6B7280', sz: 16 })}</w:p>`;
  const EMPTY = '<w:p><w:pPr><w:spacing w:before="60" w:line="276" w:lineRule="auto"/>' + BASE + '</w:pPr></w:p>';
  const TBL = (grid, rows) => `<w:tbl><w:tblPr><w:tblW w:w="${grid.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="10" w:type="dxa"/><w:right w:w="10" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${grid.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
  const BRD = c => ['top', 'left', 'bottom', 'right'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="${c}"/>`).join('');
  const CELL = (w, inner, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:tcBorders>${o.kpi ? '<w:top w:val="single" w:sz="12" w:space="0" w:color="FF6600"/>' + BRD('D1D5DB').replace(/<w:top[^>]*>/, '') : BRD('D1D5DB')}</w:tcBorders>${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ''}<w:tcMar><w:top w:w="${o.kpi ? 100 : 50}" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="${o.kpi ? 100 : 50}" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
  const CP = (t, o = {}) => `<w:p><w:pPr>${o.sp ? '<w:spacing w:after="0"/>' : ''}${o.ctr ? '<w:jc w:val="center"/>' : ''}${BASE}</w:pPr>${run(t, o)}</w:p>`;
  function tabla(grid, cab, filas, centrar = []) {
    const h = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${cab.map((t, i) => CELL(grid[i], CP(t, { b: 1, c: 'FFFFFF', sz: 20, ctr: 1 }), { fill: '111827' })).join('')}</w:tr>`;
    return TBL(grid, h + filas.map(f => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${f.map((t, i) => CELL(grid[i], CP(String(t), { b: i === 0, sz: 20, ctr: centrar.includes(i) }))).join('')}</w:tr>`).join(''));
  }
  function kpi(items) {
    const w = Math.floor(9636 / items.length);
    return TBL(items.map(() => w), `<w:tr>${items.map(([n, t]) => CELL(w, `<w:p><w:pPr><w:jc w:val="center"/>${BASE}</w:pPr>${run(String(n), { b: 1, c: 'FF6600', sz: 44 })}</w:p><w:p><w:pPr><w:jc w:val="center"/>${BASE}</w:pPr>${run(t, { c: '6B7280', sz: 18 })}</w:p>`, { kpi: 1, fill: 'F3F4F6' })).join('')}</w:tr>`);
  }
  let did = 100;
  const IMG = (rid, cx, cy) => { did++; return `<w:r><w:rPr><w:noProof/>${BASE.slice(7, -8)}</w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${did}" name="Imagen ${did}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name=""/><pic:cNvPicPr><a:picLocks noChangeAspect="1" noChangeArrowheads="1"/></pic:cNvPicPr></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr bwMode="auto"><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
  const IMGP = (rid, cx, cy) => `<w:p><w:pPr><w:spacing w:before="120" w:after="80"/>${BASE}</w:pPr>${IMG(rid, cx, cy)}</w:p>`;
  function fotoGrid(items) { /* items: [{rid, cx, cy, pie}] de 3 en 3 */
    let rows = '';
    for (let i = 0; i < items.length; i += 3) {
      const fila = items.slice(i, i + 3); while (fila.length < 3) fila.push(null);
      rows += `<w:tr><w:trPr><w:cantSplit/></w:trPr>${fila.map(f => `<w:tc><w:tcPr><w:tcW w:w="3212" w:type="dxa"/><w:tcMar><w:top w:w="40" w:type="dxa"/><w:left w:w="60" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tcMar></w:tcPr>${f ? `<w:p><w:pPr><w:spacing w:after="40"/><w:jc w:val="center"/>${BASE}</w:pPr>${IMG(f.rid, f.cx, f.cy)}</w:p><w:p><w:pPr><w:spacing w:after="80"/><w:jc w:val="center"/>${BASE}</w:pPr>${run(f.pie, { c: '6B7280', sz: 16 })}</w:p>` : '<w:p/>'}</w:tc>`).join('')}</w:tr>`;
    }
    return TBL([3212, 3212, 3212], rows);
  }
  /* ---------- imágenes ---------- */
  const cargarImg = async blob => createImageBitmap(blob);
  const aBlob = (cv, tipo, q) => new Promise(ok => cv.toBlob(ok, tipo, q));
  async function fotoJpg(blob) {
    const b = await cargarImg(blob), k = Math.min(1, 1100 / Math.max(b.width, b.height)), cv = document.createElement('canvas'); cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k);
    cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height); return { blob: await aBlob(cv, 'image/jpeg', .85), w: cv.width, h: cv.height };
  }
  async function portada(base, l1, l2, fecha) {
    const b = await cargarImg(base), cv = document.createElement('canvas'); cv.width = b.width; cv.height = b.height; const c = cv.getContext('2d'); c.drawImage(b, 0, 0);
    const k = b.width / 700; c.fillStyle = '#fff'; c.fillRect(335 * k, 506 * k, 360 * k, 72 * k); c.fillRect(335 * k, 826 * k, 360 * k, 26 * k);
    const F = 'DejaVu Sans, Verdana, Arial, sans-serif', ajusta = (t, px, peso, ancho) => { let s = px; c.font = `${peso} ${s}px ${F}`; while (c.measureText(t).width > ancho && s > 18) { s -= 2; c.font = `${peso} ${s}px ${F}`; } };
    c.textBaseline = 'middle'; c.fillStyle = '#374151'; ajusta(l1, 21 * k, 'bold', 350 * k); c.fillText(l1, 343 * k, 527 * k);
    c.fillStyle = '#374151'; ajusta(l2, 18 * k, 'normal', 350 * k); c.fillText(l2, 343 * k, 556 * k);
    c.fillStyle = '#111827'; ajusta(fecha, 17 * k, 'normal', 350 * k); c.fillText(fecha, 343 * k, 840 * k);
    return aBlob(cv, 'image/png');
  }
  async function grafico(datos) { /* barras: predios UNC por CD */
    const cv = document.createElement('canvas'); cv.width = 1840; cv.height = 620; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 1840, 620);
    c.fillStyle = '#6B7280'; c.font = 'bold 30px Arial, sans-serif'; c.fillText('PREDIOS UNC POR CD', 20, 40);
    const mx = Math.max(1, ...datos.map(d => d[1])), n = datos.length || 1, bw = Math.min(150, 1600 / n - 30), x0 = 100, y0 = 500, hh = 380;
    c.strokeStyle = '#E5E7EB'; c.lineWidth = 2; for (let i = 0; i <= mx; i++) { const y = y0 - hh * i / mx; c.beginPath(); c.moveTo(x0, y); c.lineTo(1800, y); c.stroke(); c.fillStyle = '#6B7280'; c.font = '24px Arial'; c.fillText(String(i), 60, y + 8); }
    datos.forEach(([t, v], i) => { const x = x0 + 40 + i * (1700 / n), h = hh * v / mx; c.fillStyle = '#FF6600'; c.fillRect(x, y0 - h, bw, h); c.fillStyle = '#111827'; c.font = 'bold 28px Arial'; c.textAlign = 'center'; c.fillText(String(v), x + bw / 2, y0 - h - 10); c.font = '24px Arial'; c.fillText(t, x + bw / 2, y0 + 36); c.textAlign = 'left'; });
    return aBlob(cv, 'image/png');
  }
  async function mapa(regs) {
    const cv = document.createElement('canvas'); cv.width = 1840; cv.height = 1100; const c = cv.getContext('2d'); c.fillStyle = '#F3F4F6'; c.fillRect(0, 0, 1840, 1100);
    c.strokeStyle = '#E5E7EB'; c.lineWidth = 3; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(i * 153, 0); c.lineTo(i * 153, 1100); c.stroke(); c.beginPath(); c.moveTo(0, i * 92); c.lineTo(1840, i * 92); c.stroke(); }
    const P = regs.filter(r => r.lat != null && r.lon != null); if (!P.length) return null;
    const la = P.map(p => p.lat), lo = P.map(p => p.lon), mn = Math.min(...la), mxl = Math.max(...la), nl = Math.min(...lo), xl = Math.max(...lo), pad = 120, sx = Math.max(xl - nl, 1e-4), sy = Math.max(mxl - mn, 1e-4), k = Math.min((1840 - 2 * pad) / sx, (1100 - 2 * pad) / sy), ox = (1840 - sx * k) / 2, oy = (1100 - sy * k) / 2;
    const col = { Estructura: '#00506F', UNC: '#FF6600', Cliente: '#79D1FF', 'Suspensión': '#B34700', Seguimiento: '#FFB380', 'Baldío': '#9CA3AF' }, vistos = new Set();
    P.forEach(p => { const x = ox + (p.lon - nl) * k, y = 1100 - (oy + (p.lat - mn) * k); vistos.add(p.tipo); c.beginPath(); c.arc(x, y, 18, 0, 7); c.fillStyle = col[p.tipo] || '#6B7280'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); });
    let ly = 40; c.font = '28px Arial'; [...vistos].forEach(t => { c.fillStyle = col[t] || '#6B7280'; c.beginPath(); c.arc(50, ly, 12, 0, 7); c.fill(); c.fillStyle = '#111827'; c.fillText(t, 76, ly + 9); ly += 44; });
    return aBlob(cv, 'image/png');
  }
  /* ---------- contenido ---------- */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const lineas = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  const unicos = (a, E) => [...new Set(a.filter(Boolean))].sort(E.es);
  async function generar(opt) {
    const E = G(), D = E.D, fotos = E.fotos, fmt = E.fmt, inf = E.S.informe || {}; did = 100;
    if (!D.regs.length) throw new Error('Carga primero un diagnóstico (ZIP de GS Diagnósticos).');
    const regs = D.regs, locs = unicos(regs.map(r => r.localidad), E), secs = unicos(regs.map(r => r.sector), E);
    const fch = regs.map(r => (r.fecha || '').slice(0, 10)).filter(Boolean).sort().pop() || new Date().toISOString().slice(0, 10), [yy, mm, dd] = fch.split('-');
    const fechaC = `${dd}/${mm}/${yy}`, fechaL = `${+dd} de ${MESES[+mm - 1]} de ${yy}`;
    const loc = locs.map(tc).join(', ') || 'Sin localidad', sec = secs.map(tc).join(', ');
    const cdsN = unicos(regs.map(r => r.cd), E), uncR = regs.filter(r => r.tipo === 'UNC' || r.tipo === 'Suspensión'), sus = regs.filter(r => r.tipo === 'Suspensión').length;
    const sd = uncR.filter(r => String(r.servicio).toUpperCase().startsWith('S')).length, est = regs.filter(r => r.tipo === 'Estructura').length, cli = regs.filter(r => r.tipo === 'Cliente').length;
    const kvaDe = cd => (D.cds.find(c => c.cd === cd) || {}).kva || '';
    const porCd = cd => ({ est: regs.filter(r => r.cd === cd && r.tipo === 'Estructura'), unc: uncR.filter(r => r.cd === cd), cli: regs.filter(r => r.cd === cd && r.tipo === 'Cliente') });
    let b = '';
    /* 1. Resumen ejecutivo */
    b += H1('Resumen ejecutivo');
    b += PAR(`El ${fechaL} se realizó un recorrido de diagnóstico técnico-social${sec ? ' en ' + (secs.length > 1 ? 'los sectores ' : 'el sector ') + sec : ''}, ${locs.length > 1 ? 'localidades' : 'localidad'} de ${loc}, dentro del programa Energía Segura para Todos (ESPT). La visita comprendió predios atendidos por ${cdsN.length} ${cdsN.length === 1 ? 'centro' : 'centros'} de distribución (CD) de Enel. Durante la inspección se identificaron ${uncR.length} predios UNC${sd ? `, ${sd} de ellos con conexión directa a la red` : ''}.`);
    b += kpi([[cdsN.length, 'CD evaluados'], [est, 'Estructuras'], [uncR.length + (sus ? '*' : ''), 'Predios UNC'], [cli, 'Clientes']]);
    if (sus) b += NOTE('* El total de predios UNC incluye los registros clasificados como suspensiones, según los criterios de caracterización empleados.');
    /* energía */
    let RP = null;
    if (opt.energia) { RP = GSCALC.predio(E.S.predio && { ...E.S.predio, zonas: E.S.zonas }); if (!(RP.kwhMes > 0)) RP = null; }
    if (RP) {
      const items = [[fmt(RP.kwhMes, 0), 'Energía estimada (kWh/mes)'], [fmt(RP.recuperacionKwhTotal, 0), 'Recuperación proyectada (kWh)']];
      if (RP.valorCop > 0) items.push(['$ ' + fmt(RP.valorCop, 0), 'Valor de referencia']);
      b += EMPTY + kpi(items) + NOTE(GSCAT.PIE_RECUPERACION);
    }
    b += SUB('Aspectos relevantes del diagnóstico');
    const kv = {}; cdsN.forEach(cd => { const k = String(kvaDe(cd)).trim(); if (k) kv[k] = (kv[k] || 0) + 1; });
    b += BUL(`${cdsN.length === 1 ? 'Se revisó' : 'Se revisaron'} ${cdsN.length} CD${Object.keys(kv).length ? ' (' + Object.entries(kv).map(([k, n]) => `${n} de ${k} kVA`).join(', ') + ')' : ''}, asociados a ${est} estructuras.`);
    const cnt = cdsN.map(cd => [cd, porCd(cd).unc.length]).sort((a, c) => c[1] - a[1]);
    if (cnt.length && cnt[0][1]) b += BUL(`Los ${uncR.length} predios UNC se distribuyen entre ${cnt.filter(x => x[1]).length} CD; la mayor concentración es de ${cnt[0][1]} en el CD ${cnt[0][0]}.`);
    const usos = {}; uncR.forEach(r => { const u = (r.uso || 'Sin uso').replace(/^Mixto.*/, 'Mixto'); usos[u] = (usos[u] || 0) + 1; });
    if (Object.keys(usos).length) b += BUL('Uso del servicio en los predios UNC: ' + Object.entries(usos).sort((a, c) => E.es(a[0], c[0])).map(([u, n]) => `${u.toLowerCase()} ${n}`).join(', ') + '.');
    if (sd) b += BUL(`${sd} de los ${uncR.length} predios UNC presentan condición de servicio directo.`);
    /* 2. Infraestructura y territorio */
    b += H1('Infraestructura y territorio');
    b += tabla([1500, 800, 1500, 1300, 1200, 3338], ['CD', 'kVA', 'Estructuras', 'Predios UNC', 'Clientes', 'Condición del transformador'], cdsN.map(cd => { const p = porCd(cd), est = unicos(p.est.map(r => r.estado), E).join('; ') || '—'; return [cd, kvaDe(cd) || '—', p.est.length, p.unc.length, p.cli.length, est]; }), [1, 2, 3, 4]);
    b += EMPTY + SUB('Uso del servicio');
    b += tabla([4000, 2000, 3638], ['Uso', 'Predios UNC', 'Participación'], Object.entries(usos).sort((a, c) => E.es(a[0], c[0])).map(([u, n]) => [u, n, uncR.length ? Math.round(100 * n / uncR.length) + ' %' : '—']), [1, 2]);
    const det = uncR.filter(r => /^Mixto/.test(r.uso || '')).map(r => `${r.pf || r.cd}: ${r.uso}`); if (det.length) b += NOTE(det.join(' · '));
    const RL = E.resumenLoc();
    b += EMPTY + SUB('Resumen por localidad y sector');
    b += tabla([2800, 2800, 1200, 1100, 1738], ['Localidad', 'Sector', 'Registros', 'UNC', 'kWh/mes'], RL.f.map(o => [o.l, o.s, o.reg, o.unc, fmt(o.kwh, 0)]), [2, 3, 4]);
    const obs = lineas(inf.obs);
    if (opt.obs && obs.length) { b += EMPTY + SUB('Hallazgos identificados'); b += tabla([2600, 7038], ['Categoría', 'Hallazgo'], obs.map(l => { const m = l.match(/^([^:]{2,40}):\s*(.+)$/); return m ? [m[1], m[2]] : ['Observación', l]; })); }
    if (RP) {
      b += EMPTY + SUB('Energía estimada y recuperación proyectada');
      b += tabla([3200, 1900, 1500, 1500, 1538], ['Zona', 'Uso', 'Área (m²)', 'kW', 'kWh/mes'], RP.zonas.map(z => [z.nombre, z.uso, fmt(z.r.area, 0), fmt(z.r.demandaKw, 1), fmt(z.r.kwhMes, 0)]), [2, 3, 4]);
      b += NOTE(`Consumo registrado: ${fmt(RP.registradoKwhMes, 0)} kWh/mes · Meses: ${E.S.predio.meses || 0}.`);
    }
    const cdT = E.S.cd && +E.S.cd.kva > 0 ? GSCALC.transformador(E.S.cd) : null;
    if (opt.energia && cdT && cdT.noRegistradoKwhMes > 0) { b += SUB('Alternativa por capacidad del transformador'); b += tabla([3000, 2200, 2200, 2238], ['CD', 'Entra (kWh/mes)', 'No registrada (kWh/mes)', 'Recuperación (kWh)'], [[E.S.cd.nombre || '—', fmt(cdT.entraKwhMes, 0), fmt(cdT.noRegistradoKwhMes, 0), fmt(cdT.recuperacionKwhTotal, 0)]], [1, 2, 3]) + NOTE(GSCAT.PIE_RECUPERACION); }
    /* media */
    const media = [], relsX = []; let nm = 0;
    const addMedia = (blob, ext) => { nm++; const rid = 'rIdG' + nm, ruta = `media/g${nm}.${ext}`; media.push([ruta, blob]); relsX.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${ruta}"/>`); return rid; };
    if (cdsN.length) { const g = await grafico(cdsN.map(cd => [cd, porCd(cd).unc.length])); b += IMGP(addMedia(g, 'png'), 5429250, 1828800); }
    if (opt.mapa) { const m = await mapa(regs); if (m) { b += SUB('Ubicación de los registros') + IMGP(addMedia(m, 'png'), 5429250, 3249000) + NOTE('Esquema de ubicación de los registros con coordenadas; no incluye base cartográfica.'); } }
    /* 3. Registro fotográfico */
    if (opt.fotos && fotos.length) {
      b += H1('Registro fotográfico'); let n = 0;
      const grupos = unicos(fotos.map(f => f.cd || ''), E).concat(fotos.some(f => !f.cd) ? [] : []);
      for (const cd of [...new Set(fotos.map(f => f.cd || ''))].sort(E.es)) {
        const fl = fotos.filter(f => (f.cd || '') === cd).sort((a, c) => E.es(a.grupo || '', c.grupo || '') || E.es(a.nombre, c.nombre)); if (!fl.length) continue;
        b += SUB(cd ? 'CD ' + cd : 'Otras fotos'); const it = [];
        for (const f of fl) { const j = await fotoJpg(f.blob), cx = 1900000, cy = Math.min(2500000, Math.round(cx * j.h / j.w)); n++; it.push({ rid: addMedia(j.blob, 'jpg'), cx: Math.round(cy === 2500000 ? 2500000 * j.w / j.h : cx), cy, pie: `Foto ${n}. ${f.pie || [f.tipo || f.grupo || '', f.carpeta ? f.carpeta.split('_').slice(1).join(' ') : ''].filter(Boolean).join(' · ') || f.nombre}` }); }
        b += fotoGrid(it);
      }
    }
    /* 4. Gestión y conclusiones */
    b += H1('Gestión y conclusiones');
    b += PAR(`La jornada se concentró en el reconocimiento de la infraestructura y en la identificación de los predios con servicio directo${sd ? '' : ' y UNC'}. Se registraron ${regs.length} elementos entre estructuras, predios y clientes en ${cdsN.length} CD.`);
    b += SUB('Conclusiones');
    b += BUL(`Se identificaron ${uncR.length} predios UNC${sd ? `, ${sd} con servicio directo,` : ''} distribuidos en ${cdsN.length} ${cdsN.length === 1 ? 'centro' : 'centros'} de distribución de Enel.`);
    lineas(inf.concl).forEach(l => { b += BUL(l); });
    b += SUB('Recomendaciones');
    const recs = lineas(inf.recs); if (!recs.length && sd) recs.push('Realizar actividades de suspensión de los servicios directos identificados.'); if (!recs.length) recs.push('Continuar con las actividades de normalización de los predios identificados.');
    recs.forEach(l => { b += BUL(l); });
    b += EMPTY;
    /* ensamblar */
    const zip = await JSZip.loadAsync(await (await fetch('plantilla/diagnostico.docx')).arrayBuffer());
    const base = await zip.file('word/media/image1.png').async('blob');
    zip.file('word/media/image1.png', await portada(base, 'Bogotá D. C. · ' + tc(locs[0] || loc) + (locs.length > 1 ? ' y otras' : ''), sec ? (secs.length > 1 ? 'Sectores ' : 'Barrio ') + sec : '', fechaC));
    let doc = await zip.file('word/document.xml').async('string'); doc = doc.replace('<!--BODY-->', b); zip.file('word/document.xml', doc);
    let rels = await zip.file('word/_rels/document.xml.rels').async('string'); zip.file('word/_rels/document.xml.rels', rels.replace('</Relationships>', relsX.join('') + '</Relationships>'));
    media.forEach(([ruta, blob]) => zip.file('word/' + ruta, blob));
    const hd = 'Informe de diagnóstico ESPT · ' + (sec ? (secs.length > 1 ? 'Sectores ' : 'Barrio ') + sec + ', ' : '') + loc;
    zip.file('word/header1.xml', (await zip.file('word/header1.xml').async('string')).replace('{{HDR}}', X(hd)));
    zip.file('word/footer1.xml', (await zip.file('word/footer1.xml').async('string')).replace('{{FTR}}', 'Visita del ' + fechaC));
    return { blob: await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), nombre: `Diagnostico_ESPT_${(sec || loc).replace(/[^\wÁÉÍÓÚÑáéíóúñ\- ]/g, '').replace(/ +/g, '_')}_${fechaC.replace(/\//g, '-')}.docx`, resumen: { loc, sec, fechaC, cds: cdsN.length, unc: uncR.length, kwh: RP ? RP.kwhMes : 0, rec: RP ? RP.recuperacionKwhTotal : 0 } };
  }
  /* ---------- pantalla ---------- */
  let ultimo = null, estado = '';
  const OPT = { obs: true, fotos: true, energia: true, mapa: true };
  function render() {
    const E = G(), esc = E.esc, inf = E.S.informe || {}, R = E.resumenLoc();
    const RP = GSCALC.predio(E.S.predio && { ...E.S.predio, zonas: E.S.zonas }), chk = (k, t) => `<label><input type="checkbox" data-inf-opt="${k}" ${OPT[k] ? 'checked' : ''}> ${t}</label>`;
    $('#informes').innerHTML = `<div class="ph"><div><small>GESTIÓN SOCIAL · CONTROL PÉRDIDAS SUR</small><h1>Informes</h1></div></div>
<div class="pgrid"><div class="card"><h3>Informe de diagnóstico</h3><div class="kpis"><div class="kpi"><b>${E.D.regs.length ? new Set(E.D.regs.map(r => r.cd)).size : 0}</b>CD</div><div class="kpi"><b>${E.D.regs.filter(r => r.tipo === 'UNC').length}</b>Predios UNC</div><div class="kpi o"><b>${E.fmt(RP.kwhMes, 0)} kWh/mes</b>Energía estimada</div><div class="kpi o"><b>${E.fmt(RP.recuperacionKwhTotal, 0)} kWh</b>Recuperación proyectada</div></div>
<p class="muted" style="margin-top:8px"><i>${esc(GSCAT.PIE_RECUPERACION)}</i></p><p class="muted">${esc(estado)}</p></div>
<div class="card"><h3>Contenido</h3><div class="row" style="flex-direction:column;align-items:start;gap:6px"><label class="f">Formato<select disabled><option>Formato Enel</option></select></label>${chk('obs', 'Observaciones técnico-sociales')}${chk('fotos', 'Fotos con pie de imagen')}${chk('energia', 'Cálculo de energía')}${chk('mapa', 'Mapa de ubicación')}</div>
<label class="f" style="margin-top:8px">Observaciones técnico-sociales (una por línea; “Categoría: texto”)<textarea data-inf="obs" rows="4">${esc(inf.obs || '')}</textarea></label><label class="f" style="margin-top:6px">Conclusiones adicionales (una por línea)<textarea data-inf="concl" rows="3">${esc(inf.concl || '')}</textarea></label><label class="f" style="margin-top:6px">Recomendaciones (una por línea)<textarea data-inf="recs" rows="3">${esc(inf.recs || '')}</textarea></label>
<div class="bar" style="margin-top:10px"><button class="pri" id="iGen">Generar informe</button><button id="iDesc" ${ultimo ? '' : 'disabled'}>Descargar Word</button></div></div></div>`;
  }
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.inf; if (!k) return; const E = G(); E.S.informe = E.S.informe || {}; E.S.informe[k] = e.target.value; E.guardar(); });
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.infOpt; if (k) OPT[k] = e.target.checked; });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'iGen') { estado = 'Generando…'; b.disabled = true; try { ultimo = await generar(OPT); estado = 'Informe listo: ' + ultimo.nombre; } catch (x) { estado = x.message || 'No se pudo generar el informe.'; ultimo = null; } render(); }
    if (b.id === 'iDesc' && ultimo) G().bajar(ultimo.blob, ultimo.nombre);
  });
  window.addEventListener('gse-tab', e => { if (e.detail === 'informes') render(); });
  window.GSINF = { generar };
})();
