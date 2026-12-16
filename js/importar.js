/* Importa el ZIP que exporta GS Diagnósticos: Excel (SpreadsheetML) + FOTOS/ */
(function (root) {
  'use strict';
  const un = s => s.replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  function hojas(xml) {
    const out = {};
    for (const m of xml.matchAll(/<Worksheet ss:Name="([^"]+)"><Table>([\s\S]*?)<\/Table>/g)) {
      const rows = [...m[2].matchAll(/<Row>([\s\S]*?)<\/Row>/g)].map(r => [...r[1].matchAll(/<Cell[^>]*?(?:\/>|>([\s\S]*?)<\/Cell>)/g)].map(c => { const d = (c[1] || '').match(/<Data[^>]*>([\s\S]*?)<\/Data>/); return d ? un(d[1]) : ''; }));
      if (!rows.length) { out[un(m[1])] = []; continue; }
      const h = rows[0]; out[un(m[1])] = rows.slice(1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
    }
    return out;
  }
  const num = x => { const v = parseFloat(x); return Number.isFinite(v) ? v : null; };
  const TIPOS = [['ESTRUCTURAS', 'Estructura'], ['CLIENTES', 'Cliente'], ['Suspensión', 'Suspensión'], ['Seguimiento', 'Seguimiento'], ['Baldíos', 'Baldío'], ['UNC', 'UNC']];
  /* Excel .xlsx (OOXML): lo convierte a la misma forma {hoja: [filas con encabezados]} */
  async function hojasXlsx(zip) {
    const rd = async n => { const f = zip.file(n); return f ? await f.async('string') : ''; };
    const attr = (s, k) => { const m = s.match(new RegExp(k + '="([^"]*)"')); return m ? un(m[1]) : ''; };
    const ss = [...(await rd('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => un([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('')));
    const wb = await rd('xl/workbook.xml'), rels = await rd('xl/_rels/workbook.xml.rels'), out = {};
    const col = r => { let n = 0; for (const c of r.replace(/\d/g, '')) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
    for (const m of wb.matchAll(/<sheet [^>]*>/g)) {
      const nombre = attr(m[0], 'name'), rid = attr(m[0], 'r:id'), rel = [...rels.matchAll(/<Relationship [^>]*>/g)].map(x => x[0]).find(x => attr(x, 'Id') === rid);
      const ruta = rel ? 'xl/' + attr(rel, 'Target').replace(/^\/?(xl\/)?/, '') : ''; const xml = ruta ? await rd(ruta) : ''; if (!xml) continue;
      const rows = [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(r => { const a = []; for (const c of r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) { const at = c[1], v = (c[2] || '').match(/<v>([\s\S]*?)<\/v>/), is = (c[2] || '').match(/<is>[\s\S]*?<t[^>]*>([\s\S]*?)<\/t>/); let x = ''; if (/t="s"/.test(at) && v) x = ss[+v[1]] ?? ''; else if (is) x = un(is[1]); else if (v) x = un(v[1]); a[col(attr('x ' + at, 'r'))] = x; } return a; });
      if (!rows.length) { out[nombre] = []; continue; }
      const h = rows[0].map(x => String(x ?? '')); out[nombre] = rows.slice(1).filter(r => r.some(x => x)).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
    }
    return out;
  }
  function desdeHojas(H) {
    const regs = [];
    TIPOS.forEach(([hoja, tipo]) => (H[hoja] || []).forEach((r, i) => regs.push({
      id: hoja + '|' + i, tipo, hoja, cd: r['Transformador (CD)'] || '', pf: r['Punto Físico'] || '', serie: r['Serie de medidor'] || '', ident: r['Identificación'] || '',
      estado: r['Estado del predio'] || r['Estado de medidor'] || r['Tipo Nodo'] || '', servicio: r['SERVICIO DIRECTO'] || '', uso: r['Uso del predio'] || '', usoPct: (/^Mixto/.test(r['Uso del predio'] || '') ? (String(r['Uso del predio']).match(/([A-Za-zÁÉÍÓÚáéíóú]+) (\d+(?:[.,]\d+)?)%/g) || []).map(t => { const m = t.match(/(.+) (\d+(?:[.,]\d+)?)%/); return [m[1], parseFloat(m[2].replace(',', '.'))]; }) : []),
      lat: num(r['Latitud (Y)']), lon: num(r['Longitud (X)']), fecha: r['FECHA_HORA'] || '', obs: r['Observaciones'] || '', locRaw: r['Localidad'] || ''
    })));
    /* Localidad y sector (barrio): vienen juntos como "LOCALIDAD - BARRIO"; los registros sin dato heredan los del CD */
    regs.forEach(r => { const p = String(r.locRaw || '').split(' - '); r.localidad = (p[0] || '').trim(); r.sector = p.slice(1).join(' - ').trim(); });
    const delCd = {}; regs.forEach(r => { if (r.localidad && !delCd[r.cd]) delCd[r.cd] = [r.localidad, r.sector]; });
    regs.forEach(r => { if (!r.localidad && delCd[r.cd]) { r.localidad = delCd[r.cd][0]; r.sector = r.sector || delCd[r.cd][1]; } });
    const cds = (H['CD y OS'] || []).map(r => ({ cd: r['CD'], os: r['OS'], kva: r['kVA'], est: r['Estr.'], cli: r['Cli.'], unc: r['UNC'], obs: (H['Observaciones CD'] || []).find(o => o.CD === r['CD'])?.Observaciones || '' }));
    return { regs, cds, fotos: [] };
  }
  /* JSON: diagnóstico {regs, cds} o registros con los campos de GS Diagnósticos (type E/C/U/S/B) */
  function desdeJson(d) {
    if (d && Array.isArray(d.regs)) return { regs: d.regs, cds: d.cds || [], fotos: [] };
    const lista = Array.isArray(d) ? d : (d && (d.records || d.registros)) || null; if (!lista) throw new Error('El JSON no trae registros');
    const Cc = (window.GS && window.GS.C) || null, regs = [];
    lista.filter(x => x && x.type && !x.borrador).forEach((x, i) => {
      const t = x.type, predio = ['U', 'S', 'B'].includes(t), est = x.EstadoPredio || x.Motivo || x.Estado || '';
      let tipo = t === 'E' ? 'Estructura' : t === 'C' ? 'Cliente' : 'UNC';
      if (predio && Cc) tipo = est === Cc.PREDIO_SIN[0] ? 'Baldío' : [Cc.PREDIO_CON[0], Cc.PREDIO_CON[1], Cc.PREDIO_CON[3]].includes(est) ? 'Suspensión' : [Cc.PREDIO_SIN[1], Cc.PREDIO_SIN[2], Cc.PREDIO_SIN[4]].includes(est) ? 'Seguimiento' : 'UNC';
      const pct = Cc ? Cc.usoPct(x) : [];
      regs.push({ id: 'JSON|' + i, tipo, hoja: tipo, f: x, cd: x.Transformador || '', pf: x.PuntoFisico || '', serie: x.SerieMedidor || '', ident: x.Identificacion || '', estado: predio ? est : t === 'C' ? x.EstadoMedidor || '' : x.TipoNodo || '', servicio: predio && Cc ? (Cc.PREDIO_CON.includes(est) ? 'SÍ' : 'NO') : '', uso: x.Uso || '', usoPct: pct, lat: num(x.Latitud), lon: num(x.Longitud), fecha: x.fechaISO || x.createdAt || '', obs: x.Observaciones || '', localidad: x.Localidad || '', sector: x.Barrio || '' });
    });
    const cds = [...new Set(regs.map(r => r.cd).filter(Boolean))].map(cd => { const rs = regs.filter(r => r.cd === cd); return { cd, os: (lista.find(x => x.Transformador === cd && x._os) || {})._os || '', kva: (lista.find(x => x.Transformador === cd && x.Capacidad_kVA) || {}).Capacidad_kVA || '', est: rs.filter(r => r.tipo === 'Estructura').length, cli: rs.filter(r => r.tipo === 'Cliente').length, unc: rs.filter(r => r.tipo !== 'Estructura' && r.tipo !== 'Cliente').length, obs: '' }; });
    return { regs, cds, fotos: [] };
  }
  async function leer(zip) {
    const xf = Object.keys(zip.files).find(n => /\.xls$/i.test(n)), xx = Object.keys(zip.files).find(n => /\.xlsx$/i.test(n));
    let r;
    if (xf) r = desdeHojas(hojas(await zip.file(xf).async('string')));
    else if (xx) r = desdeHojas(await hojasXlsx(await JSZip.loadAsync(await zip.file(xx).async('uint8array'))));
    else if (zip.file('xl/workbook.xml')) r = desdeHojas(await hojasXlsx(zip));
    else throw new Error('No encuentro el Excel');
    const { regs, cds } = r;
    /* fotos: FOTOS/<GRUPO>/<CD>_<clave>/foto_N.jpg */
    const fotos = [];
    for (const n of Object.keys(zip.files).filter(n => /^FOTOS\/.+\.jpe?g$/i.test(n)).sort()) {
      const p = n.split('/'), grupo = p[1], carpeta = p[2], cd = carpeta.split('_')[0], clave = carpeta.slice(cd.length + 1);
      let reg = null;
      if (grupo === 'ESTRUCTURAS') reg = regs.find(r => r.tipo === 'Estructura' && r.cd === cd && r.pf === clave);
      else if (grupo === 'CLIENTES') reg = regs.find(r => r.tipo === 'Cliente' && r.cd === cd && r.serie === clave);
      else { const [pf, k] = [clave.split('_')[0], clave.split('_').slice(1).join('_')]; reg = regs.find(r => ['Suspensión', 'Seguimiento', 'Baldío', 'UNC'].includes(r.tipo) && r.cd === cd && r.pf === pf && k && r.ident === k) || null;
        if (!reg) reg = regs.find(r => r.tipo === 'Estructura' && r.cd === cd && r.pf === pf) || null; }
      const blob = await zip.file(n).async('blob');
      fotos.push({ nombre: p.slice(1).join('/'), archivo: p.slice(1).join('_'), blob, cd, grupo, carpeta, lat: reg ? reg.lat : null, lon: reg ? reg.lon : null, fecha: reg ? reg.fecha.replace('T', ' ').slice(0, 19) : '', pie: '', key: 'zip:' + n });
    }
    return { regs, cds, fotos };
  }
  const api = { hojas, hojasXlsx, desdeHojas, desdeJson, leer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSIMP = api;
})(typeof window !== 'undefined' ? window : globalThis);
