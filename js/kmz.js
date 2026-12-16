/* KML/KMZ a partir de fotos con coordenadas y pies de imagen */
(function (root) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function kml(titulo, fotos) {
    const pm = fotos.filter(f => f.lat != null && f.lon != null).map((f, i) =>
      `<Placemark><name>${esc(f.nombre || 'Foto ' + (i + 1))}</name><description><![CDATA[<img src="images/${esc(f.archivo)}" width="360"/><br/>${esc(f.pie || '')}<br/>${esc(f.fecha || '')}]]></description><Point><coordinates>${f.lon.toFixed(7)},${f.lat.toFixed(7)},0</coordinates></Point></Placemark>`).join('');
    return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(titulo)}</name>${pm}</Document></kml>`;
  }
  async function kmz(titulo, fotos, JSZip) {
    const z = new JSZip(); z.file('doc.kml', kml(titulo, fotos));
    fotos.filter(f => f.lat != null && f.blob).forEach(f => z.file('images/' + f.archivo, f.blob));
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.google-earth.kmz' });
  }
  const api = { kml, kmz };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSKMZ = api;
})(typeof window !== 'undefined' ? window : globalThis);
