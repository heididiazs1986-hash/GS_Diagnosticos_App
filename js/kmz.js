/* KML/KMZ a partir de fotos con coordenadas y pies de imagen */
(function (root) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Íconos por tipo de registro (paleta GS). Color KML = aabbggrr */
  const TIPOS = { Estructura: ['est', '#00506F', 'Estructuras'], Cliente: ['cli', '#FF6600', 'Clientes'], UNC: ['unc', '#4DA3C7', 'UNC'], Suspensión: ['sus', '#7A7A7A', 'Suspensiones'], Seguimiento: ['seg', '#FFA866', 'Seguimientos'], Baldío: ['bal', '#B0B0B0', 'Baldíos'], Otros: ['otr', '#7A7A7A', 'Otras fotos'] };
  const GRUPOS = { ESTRUCTURAS: 'Estructura', CLIENTES: 'Cliente', UNC: 'UNC', SUSPENSIONES: 'Suspensión', SEGUIMIENTO: 'Seguimiento', BALDIOS: 'Baldío' };
  const kc = h => 'ff' + h.slice(5, 7) + h.slice(3, 5) + h.slice(1, 3);
  const estilos = () => Object.values(TIPOS).map(([id, c]) => `<Style id="${id}"><IconStyle><color>${kc(c)}</color><scale>1.1</scale><Icon><href>http://maps.google.com/mapfiles/kml/pushpin/wht-pushpin.png</href></Icon></IconStyle></Style>`).join('')
    + `<Style id="lin"><LineStyle><color>${kc('#FF6600')}</color><width>2</width></LineStyle></Style>`;
  const tipoDe = f => f.tipo || GRUPOS[String(f.grupo || '').toUpperCase()] || 'Otros';
  function kml(titulo, fotos, regs) {
    const con = fotos.filter(f => f.lat != null && f.lon != null);
    const pm = (f, i) => { const t = TIPOS[tipoDe(f)] || TIPOS.Otros;
      return `<Placemark><name>${esc(f.nombre || 'Foto ' + (i + 1))}</name><styleUrl>#${t[0]}</styleUrl><description><![CDATA[<img src="images/${esc(f.archivo)}" width="360"/><br/>${esc(f.pie || '')}<br/>${esc(f.fecha || '')}]]></description><Point><coordinates>${f.lon.toFixed(7)},${f.lat.toFixed(7)},0</coordinates></Point></Placemark>`; };
    const porCd = {}; con.forEach((f, i) => { const cd = f.cd || 'Sin CD', t = tipoDe(f); ((porCd[cd] = porCd[cd] || {})[t] = porCd[cd][t] || []).push(pm(f, i)); });
    const orden = Object.keys(TIPOS);
    const carpetas = Object.keys(porCd).sort().map(cd => `<Folder><name>${esc(cd)}</name>${Object.keys(porCd[cd]).sort((a, b) => orden.indexOf(a) - orden.indexOf(b)).map(t => `<Folder><name>${esc((TIPOS[t] || TIPOS.Otros)[2])}</name>${porCd[cd][t].join('')}</Folder>`).join('')}</Folder>`).join('');
    /* líneas: cada predio (cliente, UNC, suspensión, seguimiento, baldío) al punto físico de su estructura */
    const R = (regs || []).filter(r => r.lat != null && r.lon != null && r.lat === r.lat && r.lon === r.lon), est = {};
    R.filter(r => r.tipo === 'Estructura').forEach(r => { est[r.cd + '|' + r.pf] = r; });
    const lineas = {}; R.filter(r => r.tipo !== 'Estructura').forEach(r => { const e = est[r.cd + '|' + r.pf]; if (!e || (e.lat === r.lat && e.lon === r.lon)) return;
      (lineas[r.cd || 'Sin CD'] = lineas[r.cd || 'Sin CD'] || []).push(`<Placemark><name>${esc(r.tipo + ' ' + (r.pf || ''))}</name><styleUrl>#lin</styleUrl><LineString><tessellate>1</tessellate><coordinates>${r.lon.toFixed(7)},${r.lat.toFixed(7)},0 ${e.lon.toFixed(7)},${e.lat.toFixed(7)},0</coordinates></LineString></Placemark>`); });
    const fl = Object.keys(lineas).sort().length ? `<Folder><name>Líneas predio – punto físico</name>${Object.keys(lineas).sort().map(cd => `<Folder><name>${esc(cd)}</name>${lineas[cd].join('')}</Folder>`).join('')}</Folder>` : '';
    return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(titulo)}</name>${estilos()}${carpetas}${fl}</Document></kml>`;
  }
  async function kmz(titulo, fotos, JSZip, regs) {
    const z = new JSZip(); z.file('doc.kml', kml(titulo, fotos, regs));
    fotos.filter(f => f.lat != null && f.blob).forEach(f => z.file('images/' + f.archivo, f.blob));
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.google-earth.kmz' });
  }
  const api = { kml, kmz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSKMZ = api;
})(typeof window !== 'undefined' ? window : globalThis);
