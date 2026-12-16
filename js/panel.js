/* Panel del proyecto: totales y vista por localidad y sector */
(function () {
  'use strict';
  const G = () => window.GSE, $ = s => document.querySelector(s);
  let filtro = '';
  function agrupar(R) {
    const g = new Map();
    R.f.forEach(o => { if (!g.has(o.l)) g.set(o.l, { l: o.l, reg: 0, unc: 0, kwh: 0, sec: [] }); const x = g.get(o.l); x.reg += o.reg; x.unc += o.unc; x.kwh += o.kwh; x.sec.push(o); });
    return [...g.values()];
  }
  function render() {
    const E = G(); if (!E) return; const D = E.D, fmt = E.fmt, esc = E.esc, R = E.resumenLoc();
    const conCoord = E.fotos.filter(f => f.lat != null).length;
    const neg = R.T.calc, nCd = new Set(D.regs.map(r => r.cd).filter(Boolean)).size;
    const q = filtro.trim().toLowerCase();
    const grupos = agrupar(R).map(x => ({ ...x, sec: x.sec.filter(s => !q || (x.l + ' ' + s.s).toLowerCase().includes(q)) })).filter(x => !q || x.sec.length);
    const filas = grupos.map(x => `<tr class="loc"><td>${esc(x.l)}</td><td class="r">${x.reg}</td><td class="r">${x.unc}</td><td class="r">${fmt(x.kwh, 0)}</td></tr>` + x.sec.map(s => `<tr class="sec"><td>${esc(s.s)}</td><td class="r">${s.reg}</td><td class="r">${s.unc}</td><td class="r">${fmt(s.kwh, 0)}</td></tr>`).join('')).join('');
    $('#panel').innerHTML = `<div class="ph"><div><small>GESTIÓN SOCIAL · CONTROL PÉRDIDAS SUR</small><h1>Panel del proyecto</h1></div><span class="sp"></span><input id="pBusca" class="w3" style="width:280px" type="search" placeholder="Buscar localidad, sector o RO" value="${esc(filtro)}"><button class="pri" id="pCarga">Cargar diagnóstico</button></div>
<div class="kpis" style="margin-bottom:16px"><div class="kpi w"><span class="big">${nCd}</span>CD diagnosticados</div><div class="kpi w"><span class="big">${D.regs.filter(r => r.tipo === 'UNC').length}</span>Predios UNC</div><div class="kpi w"><span class="big">${neg}</span>Con recuperación calculada</div><div class="kpi w"><span class="big">${conCoord}</span>Fotos con coordenadas</div></div>
<div class="pgrid"><div class="card"><h3>Diagnósticos por localidad y sector</h3><table><thead><tr><th>Localidad / sector</th><th class="r">Registros</th><th class="r">UNC</th><th class="r">kWh/mes estimados</th></tr></thead><tbody>${filas || '<tr><td colspan="4"></td></tr>'}</tbody></table></div>
<div class="pmapa"><canvas id="pCv" width="900" height="760"></canvas><span class="tag">Mapa de diagnósticos</span><button class="go" id="pReu">Vista de reunión</button></div></div>`;
    dibujar();
  }
  function dibujar() {
    const E = G(), cv = $('#pCv'); if (!cv) return; const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.fillStyle = '#3E4C54'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#55656D'; c.lineWidth = 8; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, H * i / 6); c.lineTo(W, H * i / 6 + 30 * (i % 2 ? 1 : -1)); c.stroke(); c.beginPath(); c.moveTo(W * i / 6, 0); c.lineTo(W * i / 6 + 20, H); c.stroke(); }
    const P = E.D.regs.filter(r => r.lat != null && r.lon != null); if (!P.length) return;
    const la = P.map(p => p.lat), lo = P.map(p => p.lon), mn = Math.min(...la), mx = Math.max(...la), nl = Math.min(...lo), xl = Math.max(...lo), pad = 70;
    const sx = Math.max(xl - nl, 1e-4), sy = Math.max(mx - mn, 1e-4), k = Math.min((W - 2 * pad) / sx, (H - 2 * pad) / sy);
    const ox = (W - sx * k) / 2, oy = (H - sy * k) / 2;
    P.forEach(p => { const x = ox + (p.lon - nl) * k, y = H - (oy + (p.lat - mn) * k); c.beginPath(); c.arc(x, y, 14, 0, 7); c.fillStyle = p.tipo === 'Estructura' ? '#79D1FF' : '#FF6600'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); });
  }
  document.addEventListener('input', e => { if (e.target.id === 'pBusca') { filtro = e.target.value; const p = e.target.selectionStart; render(); const i = $('#pBusca'); i.focus(); i.setSelectionRange(p, p); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'pCarga') { G().abrirTab('diag'); $('#btnZip').click(); }
    if (b.id === 'pReu') { G().abrirTab('fotos'); setTimeout(() => $('#btnPresentar').click(), 80); }
  });
  window.addEventListener('gse-tab', e => { if (e.detail === 'panel') render(); });
  window.addEventListener('gse-datos', () => { if ($('#panel').classList.contains('on')) render(); });
  window.GSPANEL = { render };
  setTimeout(render, 0);
})();
