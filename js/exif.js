/* Lectura mínima de EXIF (GPS y fecha) de una foto JPEG */
(function (root) {
  'use strict';
  function leer(buf) {
    const v = new DataView(buf); if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
    let o = 2;
    while (o + 4 < v.byteLength) {
      if (v.getUint8(o) !== 0xFF) break;
      const m = v.getUint8(o + 1), len = v.getUint16(o + 2);
      if (m === 0xE1 && v.getUint32(o + 4) === 0x45786966) return tiff(v, o + 10);
      if (m === 0xDA) break; o += 2 + len;
    }
    return null;
  }
  function tiff(v, b) {
    const le = v.getUint16(b) === 0x4949, u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
    const sz = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    function ifd(off) {
      const out = {}; if (!off || b + off + 2 > v.byteLength) return out; const n = u16(b + off);
      for (let i = 0; i < n; i++) {
        const e = b + off + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4), s = (sz[type] || 1) * cnt;
        const p = s > 4 ? b + u32(e + 8) : e + 8; let val;
        if (type === 2) { let t = ''; for (let k = 0; k < cnt - 1; k++) t += String.fromCharCode(v.getUint8(p + k)); val = t; }
        else if (type === 5) { val = []; for (let k = 0; k < cnt; k++) { const d = u32(p + k * 8 + 4); val.push(d ? u32(p + k * 8) / d : 0); } }
        else if (type === 3) { val = []; for (let k = 0; k < cnt; k++) val.push(u16(p + k * 2)); }
        else if (type === 4) { val = []; for (let k = 0; k < cnt; k++) val.push(u32(p + k * 4)); }
        else continue;
        out[tag] = val;
      } return out;
    }
    const i0 = ifd(u32(b + 4)), ex = i0[0x8769] ? ifd(i0[0x8769][0]) : {}, gps = i0[0x8825] ? ifd(i0[0x8825][0]) : {};
    const dms = (a, r) => { if (!a || a.length < 3) return null; const x = a[0] + a[1] / 60 + a[2] / 3600; return (r === 'S' || r === 'W') ? -x : x; };
    const lat = dms(gps[2], gps[1]), lon = dms(gps[4], gps[3]);
    const f = ex[0x9003] || i0[0x0132] || '';
    const fecha = f ? f.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3') : '';
    return { lat, lon, alt: gps[6] ? gps[6][0] : null, fecha, rumbo: gps[17] ? gps[17][0] : null };
  }
  const api = { leer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSEXIF = api;
})(typeof window !== 'undefined' ? window : globalThis);
