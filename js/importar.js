/* Importa el ZIP que exporta GS Diagnósticos: Excel (SpreadsheetML) + FOTOS/ */
(function (root) {
  'use strict';
  const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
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
  async function leer(zip) {
    const xf = Object.keys(zip.files).find(n => /\.xls$/i.test(n)); if (!xf) throw new Error('El ZIP no trae el Excel');
    const H = hojas(await zip.file(xf).async('string'));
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
  const api = { hojas, leer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSIMP = api;
})(typeof window !== 'undefined' ? window : globalThis);
