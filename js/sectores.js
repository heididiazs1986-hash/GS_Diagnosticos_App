/* Estimación por sector: predios construidos + cantidad de negocios por tipo, sin editar predio por predio */
(function () {
  'use strict';
  const E = () => window.GSE, $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const es = (a, b) => a.localeCompare(b, 'es');
  const fmt = (x, d = 0) => Number.isFinite(x) ? x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';
  const KEY = 'gse-sectores-v1';
  let L = []; try { L = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { }
  const vacioLoad = s => !(+s.predios) && !(s.neg || []).length && (!s.g || JSON.stringify(s.g) === '{}' || (!(s.g.hall || []).length && !(s.g.pers || []).length && !(s.g.pend || []).length && !(s.g.topics || []).length && !s.g.terrObs && !s.g.gObs && !s.g.next && !s.g.estrato && !s.g.hab && !s.g.hog && !Object.values(s.g.terr || {}).some(l => l.length)));
  L = L.filter(s => !vacioLoad(s));
  const C = () => window.GS.C, OPEN = new Set(), uid = () => Math.random().toString(36).slice(2, 9);
  const gs = s => s.g = s.g || { terr: {}, terrObs: '', topics: [], meeting: 'No', gObs: '', next: '', hall: [], pers: [], pend: [], estrato: '', hab: '', hog: '' };
  const PEND = new Map(), nk = x => String(x || '').trim().toUpperCase();
  const guardar = () => { PEND.forEach((s, k) => { if (!vacio(s)) { if (!L.includes(s)) L.push(s); PEND.delete(k); } }); try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) { } };
  const cat = () => [...GSCAT.CAT].sort((a, b) => es(a.nombre, b.nombre));
  const kwhNeg = id => { try { const z = GSCAT.nuevaZona(id); return z ? GSCALC.zona(z).kwhMes : 0; } catch (e) { return 0; } };
  const nuevo = () => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 4), loc: '', sec: '', predios: 0, neg: [] });
  const gv = () => (E().S.predio = E().S.predio || {});
  const vacio = s => !(+s.predios) && !(s.neg || []).length && (!s.g || (!s.g.hall.length && !s.g.pers.length && !s.g.pend.length && !s.g.topics.length && !s.g.terrObs && !s.g.gObs && !s.g.next && !s.g.estrato && !s.g.hab && !s.g.hog && !Object.values(s.g.terr).some(l => l.length)));
  function calc(s) {
    const vv = +(E().S.predio && E().S.predio.viviendaKwh) || 150, nn = s.neg.reduce((t, n) => t + (+n.cant || 0), 0), res = Math.max(0, (+s.predios || 0) - nn);
    const filas = s.neg.map(n => { const c = kwhNeg(n.cat), q = +n.cant || 0; return { ...n, c, kwh: c * q }; });
    const kwh = res * vv + filas.reduce((t, f) => t + f.kwh, 0), rec = kwh * (+gv().meses || 0);
    return { vv, nn, res, filas, kwh, rec, val: rec * (+gv().tarifa || 0), exceso: nn > (+s.predios || 0) };
  }
  function tarSel() {
    const T = E().TAR; if (!T) return '';
    return `<label class="f w3">Tarifa Enel<select data-glob-t="1"><option value="">Elegir…</option>${[...T.tarifas].sort((a, b) => es(a.nombre, b.nombre)).map(x => `<option value="${x.valor}" ${+gv().tarifa === x.valor ? 'selected' : ''}>${esc(x.nombre)} · $ ${fmt(x.valor, 2)}</option>`).join('')}</select></label>`;
  }
  const num = (s, k, lab, c = '') => `<label class="f ${c}">${lab}<input type="number" step="any" min="0" data-s="${s.id}.${k}" value="${esc(s[k] || '')}"></label>`;
  function card(s) {
    const r = calc(s), G = E(), locs = [...new Set(G.D.regs.map(x => x.localidad).filter(Boolean))].sort(es), secs = [...new Set(G.D.regs.map(x => x.sector).filter(Boolean))].sort(es);
    const rows = r.filas.map((f, i) => `<tr><td><select data-sn="${s.id}.${i}">${cat().map(c => `<option value="${c.id}" ${c.id === f.cat ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></td><td><input type="number" min="0" step="1" style="width:84px" data-sq="${s.id}.${i}" value="${esc(f.cant)}"></td><td class="r">${fmt(f.c)}</td><td class="r" data-o="k.${s.id}.${i}">${fmt(f.kwh)}</td><td><button class="x" data-sdn="${s.id}.${i}">Quitar</button></td></tr>`).join('');
    const loc = s.manual ? `<label class="f w3">Localidad<input data-s="${s.id}.loc" list="dlL" value="${esc(s.loc)}"></label><label class="f w3">Sector (barrio)<input data-s="${s.id}.sec" list="dlS" value="${esc(s.sec)}"></label>` : '';
    return `<details class="card sec" data-sid="${s.id}" ${OPEN.has('s:' + s.id) ? 'open' : ''}><summary><b>${esc(s.sec || 'Sin sector')}</b> · ${esc(s.loc || 'Sin localidad')} <span class="muted" data-o="sum.${s.id}">— ${fmt(+s.predios || 0)} predios · ${fmt(r.kwh)} kWh/mes</span></summary><div class="row" style="margin-top:10px">${loc}${num(s, 'predios', 'Predios construidos')}<span class="sp"></span>${s.manual ? `<button class="x" data-sdel="${s.id}">Eliminar sector</button>` : ''}</div>
<div style="overflow:auto;margin-top:8px"><table><thead><tr><th>Negocio</th><th>Cantidad</th><th class="r">kWh/mes c/u</th><th class="r">kWh/mes</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="row" style="margin-top:8px"><button data-sadd="${s.id}">Agregar negocio</button><button data-sene="${s.id}">Agregar a Energía</button></div>
<div class="kpis" style="margin-top:10px" data-o="kp.${s.id}">${kp(s, r)}</div><datalist id="dlL">${locs.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="dlS">${secs.map(x => `<option value="${esc(x)}">`).join('')}</datalist></details>`;
  }
  const op = k => OPEN.has(k) ? ' open' : '';
  const fold = (s, k, t, inner, n) => `<details class="fold" data-gfold="${s.id}:${k}" ${op(s.id + ':' + k)}><summary>${t}${n ? ` <b>${n}</b>` : ''}</summary>${inner}</details>`;
  const cks = (id, campo, list, cur) => `<div class="checks">${list.map(x => `<label class="chk"><input type="checkbox" data-gc="${id}|${campo}" value="${esc(x)}" ${cur.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;
  const lsel = (id, l, i, k, v, list) => `<select data-gl="${id}|${l}|${i}|${k}"><option value=""></option>${[...list].sort(es).map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  function gest(s) {
    const g = gs(s), K = C(), id = s.id, T = K.territoryGroups;
    const hall = g.hall.map((h, i) => `<div class="row" style="margin-top:6px">${lsel(id, 'hall', i, 'cat', h.cat, K.HALLAZGO_CATS)}<textarea style="flex:1;min-width:260px" rows="2" data-gl="${id}|hall|${i}|txt">${esc(h.txt)}</textarea><button class="x" data-gdel="${id}|hall|${i}">Quitar</button></div>`).join('');
    const pers = g.pers.map((p, i) => `<div class="row" style="margin-top:6px"><input class="w3" placeholder="Nombre" data-gl="${id}|pers|${i}|name" value="${esc(p.name)}"><input class="w3" placeholder="Rol o relación" data-gl="${id}|pers|${i}|role" value="${esc(p.role)}"><input class="w2" inputmode="tel" placeholder="Teléfono" data-gl="${id}|pers|${i}|phone" value="${esc(p.phone)}"><input style="flex:1;min-width:200px" placeholder="Observaciones" data-gl="${id}|pers|${i}|notes" value="${esc(p.notes)}"><button class="x" data-gdel="${id}|pers|${i}">Quitar</button></div>`).join('');
    const pend = g.pend.map((p, i) => `<div class="row" style="margin-top:6px"><input style="flex:1;min-width:260px" data-gl="${id}|pend|${i}|text" value="${esc(p.text)}">${lsel(id, 'pend', i, 'resp', p.resp, K.RESPONSABLES)}${lsel(id, 'pend', i, 'status', p.status, K.PEND_ESTADOS)}<input type="date" data-gl="${id}|pend|${i}|date" value="${esc(p.date)}"><button class="x" data-gdel="${id}|pend|${i}">Quitar</button></div>`).join('');
    const nt = Object.values(g.terr).reduce((a, l) => a + l.length, 0);
    return `<div class="row" style="margin-top:12px"><label class="f"><span>Estrato</span><select data-gs="${id}|estrato"><option value=""></option>${[1, 2, 3, 4, 5, 6].map(x => `<option ${String(g.estrato) === String(x) ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="f"><span>Habitantes</span><input type="number" min="0" data-gs="${id}|hab" value="${esc(g.hab)}"></label><label class="f"><span>Hogares</span><input type="number" min="0" data-gs="${id}|hog" value="${esc(g.hog)}"></label></div>
${fold(s, 'hall', 'Hallazgos', hall + `<div class="row" style="margin-top:8px"><button data-gadd="${id}|hall">Agregar hallazgo</button></div>`, g.hall.length)}
${fold(s, 'terr', 'Territorio', Object.entries(T).map(([k, gr]) => `<b class="sub">${esc(gr.title)}</b>${cks(id, 'terr:' + k, [...gr.items].sort(es), g.terr[k] || [])}`).join('') + `<label class="f" style="margin-top:8px"><span>Observaciones del territorio</span><textarea rows="2" style="width:100%" data-gs="${id}|terrObs">${esc(g.terrObs)}</textarea></label>`, nt)}
${fold(s, 'ges', 'Gestión social', `<b class="sub">Temas socializados</b>${cks(id, 'topics', [...K.managementTopics].sort(es), g.topics)}<div style="margin-top:8px"><b class="sub">¿Hubo reunión con la comunidad?</b><div class="seg">${['No', 'Sí'].map(x => `<button type="button" class="${g.meeting === x ? 'on' : ''}" data-gm="${id}|${x}">${x}</button>`).join('')}</div></div><label class="f" style="margin-top:8px"><span>Observaciones de la gestión</span><textarea rows="2" style="width:100%" data-gs="${id}|gObs">${esc(g.gObs)}</textarea></label><label class="f"><span>Próxima gestión</span><input data-gs="${id}|next" value="${esc(g.next)}"></label>`, g.topics.length)}
${fold(s, 'per', 'Contactos', pers + `<div class="row" style="margin-top:8px"><button data-gadd="${id}|pers">Agregar contacto</button></div>`, g.pers.length)}
${fold(s, 'pen', 'Pendientes', pend + `<div class="row" style="margin-top:8px"><button data-gadd="${id}|pend">Agregar pendiente</button></div>`, g.pend.filter(p => p.status !== 'Cumplido' && p.status !== 'Cerrado').length)}`;
  }
  const kp = (s, r) => [['Residenciales', fmt(r.res) + ' × ' + fmt(r.vv) + ' kWh'], ['Negocios', fmt(r.nn)], ['Energía estimada a recuperar', fmt(r.kwh) + ' kWh/mes', 1], ['Valor estimado', r.val ? '$ ' + fmt(r.val) : '—']].map(k => `<div class="kpi ${k[2] ? 'o' : ''}"><b>${k[1]}</b><span>${k[0]}${r.exceso && k[0] === 'Negocios' ? ' · superan los predios' : ''}</span></div>`).join('');
  const tot = (LL = L) => { const T = LL.reduce((t, s) => { const r = calc(s); t.kwh += r.kwh; t.rec += r.rec; t.p += +s.predios || 0; t.n += r.nn; return t; }, { kwh: 0, rec: 0, p: 0, n: 0 }); return [[T.p, 'Predios construidos'], [T.n, 'Negocios'], [T.kwh, 'Energía estimada a recuperar (kWh/mes)']].map(k => `<div class="kpi w"><span class="big">${fmt(k[0])}</span><span>${k[1]}</span></div>`).join(''); };
  const lista = () => { (E().D.regs || []).forEach(r => { if (String(r.localidad || '').trim() && String(r.sector || '').trim()) asegura(r.localidad, r.sector); }); return [...L, ...[...PEND.values()].filter(s => !L.includes(s))].sort((a, b) => es(a.loc || '', b.loc || '') || es(a.sec || '', b.sec || '')); };
  const barra = () => `<div class="card"><div class="row"><label class="f">Meses a recuperar<input type="number" step="any" min="0" data-glob="meses" value="${esc(gv().meses || '')}"></label>${tarSel()}<label class="f">Tarifa ($/kWh)<input type="number" step="any" min="0" data-glob="tarifa" value="${esc(gv().tarifa || '')}"></label></div></div>`;
  function pinta() {
    const el = $('#sectores'); if (!el) return; const S = lista();
    el.innerHTML = `<div class="ph"><div><small>GESTIÓN SOCIAL · CONTROL PÉRDIDAS SUR</small><h1>Sectores</h1></div><span class="sp"></span><button class="pri" id="sNuevo">Nuevo sector</button><button id="sCsv">Descargar CSV</button></div>
<div class="kpis" style="margin-bottom:12px" id="sTot">${tot(S)}</div>${barra()}${S.map(card).join('')}<footer>Desarrollado por Heidi Díaz</footer>`;
  }
  const refrescaCard = s => { const tt = $('#sTot'); if (tt) tt.innerHTML = tot(lista()); const sm = $(`[data-o="sum.${s.id}"]`); if (sm) sm.textContent = `— ${fmt(+s.predios || 0)} predios · ${fmt(calc(s).kwh)} kWh/mes`; const r = calc(s), el = $(`[data-o="kp.${s.id}"]`); if (el) el.innerHTML = kp(s, r); r.filas.forEach((f, i) => { const c = $(`[data-o="k.${s.id}.${i}"]`); if (c) c.textContent = fmt(f.kwh); }); };
  const get = id => L.find(x => x.id === id) || [...PEND.values()].find(x => x.id === id);
  const asegura = (loc, sec) => { const k = nk(loc) + '|' + nk(sec); let s = L.find(x => nk(x.loc) + '|' + nk(x.sec) === k); if (!s) { s = PEND.get(k); if (!s) { s = Object.assign(nuevo(), { loc: String(loc).trim(), sec: String(sec).trim() }); PEND.set(k, s); } } return s; };
  const redibuja = el => { const b = el && el.closest && el.closest('.gest'); if (b) { const s = get(b.dataset.sid); if (s) b.innerHTML = gest(s); } else pinta(); };
  window.GSSEC = { html: (loc, sec) => { if (!String(loc || '').trim() || !String(sec || '').trim()) return ''; const s = asegura(loc, sec); return `<div class="gest" data-sid="${s.id}">${gest(s)}</div>`; } };
  const gset = (id, f, v) => { const s = get(id); if (s) { gs(s)[f] = v; guardar(); } };
  document.addEventListener('input', e => {
    const d = e.target.dataset || {};
    if (d.glob) { gv()[d.glob] = parseFloat(e.target.value) || 0; E().guardar(); return lista().forEach(refrescaCard); }
    if (d.gs) { const [id, f] = d.gs.split('|'); return gset(id, f, e.target.value); }
    if (d.gl) { const [id, l, i, k] = d.gl.split('|'), s = get(id); if (s) { gs(s)[l][+i][k] = e.target.value; guardar(); } return; }
    if (d.s) { const [id, k] = d.s.split('.'), s = get(id); if (!s) return; s[k] = ['loc', 'sec'].includes(k) ? e.target.value : parseFloat(e.target.value) || 0; guardar(); refrescaCard(s); }
    else if (d.sq) { const [id, i] = d.sq.split('.'), s = get(id); s.neg[+i].cant = parseFloat(e.target.value) || 0; guardar(); refrescaCard(s); }
  });
  document.addEventListener('change', e => {
    const d = e.target.dataset || {};
    if (d.gs) { const [id, f] = d.gs.split('|'); return gset(id, f, e.target.value); }
    if (d.gl) { const [id, l, i, k] = d.gl.split('|'), s = get(id); if (s) { gs(s)[l][+i][k] = e.target.value; guardar(); } return; }
    if (d.gc) { const [id, campo] = d.gc.split('|'), s = get(id), g = gs(s), v = e.target.value; const cur = campo === 'topics' ? g.topics : (g.terr[campo.split(':')[1]] = g.terr[campo.split(':')[1]] || []); const n = e.target.checked ? [...cur, v] : cur.filter(x => x !== v); if (campo === 'topics') g.topics = n; else g.terr[campo.split(':')[1]] = n; guardar(); return redibuja(e.target); }
    if (d.sn) { const [id, i] = d.sn.split('.'), s = get(id); s.neg[+i].cat = e.target.value; guardar(); pinta(); }
    else if (e.target.dataset.globT) { if (e.target.value) { gv().tarifa = +e.target.value; E().guardar(); pinta(); } }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.closest('#sectores, .gest')) return; const d = b.dataset, G = E();
    if (d.gm) { const [id, v] = d.gm.split('|'); gset(id, 'meeting', v); return redibuja(b); }
    if (d.gadd) { const [id, l] = d.gadd.split('|'), g = gs(get(id)); g[l].push(l === 'hall' ? { id: uid(), cat: '', txt: '' } : l === 'pers' ? { id: uid(), name: '', role: '', phone: '', notes: '' } : { id: uid(), text: '', resp: 'ENEL', status: 'Abierto', date: '' }); OPEN.add(id + ':' + l.replace('hall', 'hall').replace('pers', 'per').replace('pend', 'pen')); guardar(); return redibuja(b); }
    if (d.gdel) { const [id, l, i] = d.gdel.split('|'); gs(get(id))[l].splice(+i, 1); guardar(); return redibuja(b); }
    if (b.id === 'sNuevo') { const n = Object.assign(nuevo(), { manual: true }); L.push(n); OPEN.add('s:' + n.id); guardar(); pinta(); }
    else if (d.sdel) { if (confirm('¿Eliminar el sector?')) { L = L.filter(x => x.id !== d.sdel); guardar(); pinta(); } }
    else if (d.sadd) { const s = get(d.sadd); s.neg.push({ cat: cat()[0].id, cant: 0 }); guardar(); pinta(); }
    else if (d.sdn) { const [id, i] = d.sdn.split('.'), s = get(id); s.neg.splice(+i, 1); guardar(); pinta(); }
    else if (d.sene) {
      const s = get(d.sene), r = calc(s), nom = [s.sec, s.loc].filter(Boolean).join(' · ') || 'Sector', nz = [];
      if (r.res > 0) nz.push({ nombre: nom + ' · Residencial (' + fmt(r.res) + ')', uso: 'Residencial', area: 0, metodo: 'fijo', kwhFijo: r.res * r.vv, pct: null, horas: 24, dias: 30, fp: 0.9, fsim: 1, equipos: [] });
      r.filas.filter(f => f.cant > 0).forEach(f => { const c = GSCAT.CAT.find(x => x.id === f.cat); nz.push({ nombre: nom + ' · ' + c.nombre + ' ×' + f.cant, uso: c.uso, area: 0, metodo: 'fijo', kwhFijo: f.kwh, pct: null, horas: 24, dias: 30, fp: 0.9, fsim: 1, equipos: [] }); });
      if (!nz.length) return;
      if (G.S.zonas.length === 1 && !(+G.S.zonas[0].area) && G.S.zonas[0].metodo !== 'fijo' && G.S.zonas[0].equipos.every(q => !(+q.valor))) G.S.zonas = [];
      G.S.zonas.push(...nz); G.S.predio.nombre = G.S.predio.nombre || nom; G.guardar(); G.renderEnergia(); G.abrirTab('energia');
    }
    else if (b.id === 'sCsv') {
      const q = v => '"' + String(v).replace(/"/g, '""') + '"', f = [['Localidad', 'Sector', 'Predios construidos', 'Negocios', 'Energía estimada a recuperar (kWh/mes)', 'Valor', 'Estrato', 'Habitantes', 'Hogares', 'Hallazgos', 'Contactos', 'Pendientes abiertos']].concat(L.map(s => { const r = calc(s); return [s.loc, s.sec, s.predios, r.nn, Math.round(r.kwh), Math.round(r.val), gs(s).estrato, gs(s).hab, gs(s).hog, gs(s).hall.length, gs(s).pers.length, gs(s).pend.filter(p => p.status !== 'Cumplido' && p.status !== 'Cerrado').length]; }));
      G.bajar(new Blob(['\ufeff' + f.map(x => x.map(q).join(';')).join('\n')], { type: 'text/csv' }), G.nom() + '_sectores.csv');
    }
  });
  document.addEventListener('toggle', e => { const q = e.target.dataset && e.target.dataset.sid; if (q) e.target.open ? OPEN.add('s:' + q) : OPEN.delete('s:' + q); }, true);
  document.addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.gfold; if (k) e.target.open ? OPEN.add(k) : OPEN.delete(k); }, true);
  window.addEventListener('gse-tab', e => { if (e.detail === 'sectores') pinta(); });
  window.addEventListener('gse-tar', pinta);
})();
