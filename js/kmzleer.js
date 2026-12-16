/* Lee un KMZ/KML (por ejemplo el de un informe anterior) y devuelve sus puntos para verlos en el mapa. Solo lectura. */
(function (root) {
  'use strict';
  const kc = c => /^[0-9a-f]{8}$/i.test(c || '') ? '#' + c.slice(6, 8) + c.slice(4, 6) + c.slice(2, 4) : '#FF6600';
  const txt = (el, tag) => { const n = el && Array.from(el.children).find(x => x.localName === tag); return n ? n.textContent.trim() : ''; };
  async function leer(buf, JSZip) {
    const u = new Uint8Array(buf); let xml;
    if (u[0] === 0x50 && u[1] === 0x4B) {
      const z = await JSZip.loadAsync(buf), n = Object.keys(z.files).find(k => /\.kml$/i.test(k)); if (!n) throw new Error('El KMZ no trae un archivo KML');
      xml = await z.file(n).async('string');
    } else xml = new TextDecoder().decode(u);
    const d = new DOMParser().parseFromString(xml, 'application/xml');
    if (d.querySelector('parsererror')) throw new Error('El archivo KML no se pudo leer');
    const col = {}; Array.from(d.getElementsByTagName('Style')).forEach(s => { const c = s.getElementsByTagName('color')[0]; if (s.id && c) col[s.id] = kc(c.textContent.trim()); });
    const out = [];
    Array.from(d.getElementsByTagName('Placemark')).forEach(p => {
      const c = Array.from(p.getElementsByTagName('Point'))[0]; if (!c) return;
      const xy = c.getElementsByTagName('coordinates')[0].textContent.trim().split(',').map(parseFloat); if (!Number.isFinite(xy[0]) || !Number.isFinite(xy[1])) return;
      const ruta = []; for (let e = p.parentElement; e; e = e.parentElement) if (e.localName === 'Folder') ruta.unshift(txt(e, 'name'));
      const su = txt(p, 'styleUrl').replace('#', '');
      out.push({ nombre: txt(p, 'name'), desc: txt(p, 'description').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), lat: xy[1], lon: xy[0], ruta, color: col[su] || '#FF6600' });
    });
    return out;
  }
  const api = { leer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSKMZR = api;
})(typeof window !== 'undefined' ? window : globalThis);
