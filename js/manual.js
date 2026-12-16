/* Captura manual de diagnóstico con los mismos campos y catálogos de GS Diagnósticos (estructura, cliente, predio) */
(function () {
  'use strict';
  const E = () => window.GSE, $ = (s, r = document) => r.querySelector(s), C = window.GS.C;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const es = (a, b) => a.localeCompare(b, 'es');
  const KEY = 'gse-manual-v1';
  const tipoPredio = t => t === C.PREDIO_SIN[0] ? 'Baldío' : [C.PREDIO_CON[0], C.PREDIO_CON[1], C.PREDIO_CON[3]].includes(t) ? 'Suspensión' : [C.PREDIO_SIN[1], C.PREDIO_SIN[2], C.PREDIO_SIN[4]].includes(t) ? 'Seguimiento' : 'UNC';
  const GRUPO = { Estructura: 'ESTRUCTURAS', Cliente: 'CLIENTES', UNC: 'UNC', 'Suspensión': 'Suspensión', Seguimiento: 'Seguimiento', 'Baldío': 'Baldíos' };
  const CDK = ['mt', 'equipment', 'construction', 'coverage'], split = x => String(x || '').split('; ').filter(Boolean);
  const clave = r => r.id + r.fecha;
  let F = null, M = null;
  const nuevoM = clase => ({ clase, cd: '', cdN: '', os: '', kva: '', editId: null, srcKey: null, files: [], open: new Set(), tocada: false, lenManual: false, err: '', forzar: false });
  const nuevoF = clase => {
    const d = { Transformador: '', Localidad: '', Barrio: '', PuntoFisico: '', Latitud: '', Longitud: '', LongitudNodo: '', Observaciones: '' };
    if (clase === 'Estructura') Object.assign(d, { Luminarias: '0', Novedades: '', Macro: '', MacroEstados: '' });
    if (clase === 'Cliente') Object.assign(d, { EstadoMedidor: C.MEDIDOR_BUENO, ReqInspeccion: 'No', Uso: '' });
    if (clase === 'Predio') { Object.assign(d, { Uso: '' }); C.UNC_REQ.forEach(x => d[x[0]] = 'No'); }
    return d;
  };
  /* ---- persistencia: registros en localStorage, fotos en IndexedDB ---- */
  const guardaRegs = () => { const D = E().D; try { localStorage.setItem(KEY, JSON.stringify({ regs: D.regs.filter(r => r.manual), cds: D.cds.filter(c => c.manual) })); } catch (e) { } };
  const idb = () => new Promise((ok, ko) => { const q = indexedDB.open('gse-manual', 1); q.onupgradeneeded = () => q.result.createObjectStore('fotos', { keyPath: 'key' }); q.onsuccess = () => ok(q.result); q.onerror = () => ko(q.error); });
  const tx = async (modo, fn) => { const d = await idb(); return new Promise((ok, ko) => { const t = d.transaction('fotos', modo), s = t.objectStore('fotos'), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }); };
  const todasIdb = () => tx('readonly', s => s.getAll());
  const regDe = f => { const D = E().D; return f.regId || (f.uncId ? (D.regs.find(r => r.manual && E().uncId(r) === f.uncId) || {}).id : null); };
  const guardados = new Set(); let listo = false;
  async function sync() {
    if (!listo) return; const G = E(), ids = new Set(G.D.regs.filter(r => r.manual).map(r => r.id));
    for (const f of G.fotos) { const rid = regDe(f); if (rid && ids.has(rid) && !guardados.has(f.key)) { guardados.add(f.key); await tx('readwrite', s => s.put({ key: f.key, regId: rid, nombre: f.nombre, archivo: f.archivo, blob: f.blob, cd: f.cd, grupo: f.grupo, tipo: f.tipo, uncId: f.uncId, lat: f.lat, lon: f.lon, fecha: f.fecha, pie: f.pie })); } }
    const vivos = new Set(G.fotos.map(f => f.key)); for (const k of [...guardados]) if (!vivos.has(k)) { guardados.delete(k); await tx('readwrite', s => s.delete(k)); }
    guardaRegs();
  }
  async function restaurar() {
    const G = E(); let m = {}; try { m = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
    let cambio = false;
    (m.cds || []).forEach(c => { if (!G.D.cds.some(x => x.cd === c.cd)) { G.D.cds.push(c); cambio = true; } });
    (m.regs || []).forEach(r => { if (!G.D.regs.some(x => x.id === r.id)) { G.D.regs.push(r); cambio = true; } });
    const ids = new Set(G.D.regs.filter(r => r.manual).map(r => r.id));
    try { for (const x of await todasIdb()) { if (!ids.has(x.regId) || G.fotos.some(f => f.key === x.key)) { guardados.add(x.key); continue; } guardados.add(x.key); G.fotos.push({ ...x, url: URL.createObjectURL(x.blob), pie: G.caps[x.key] || x.pie || '' }); cambio = true; } } catch (e) { }
    listo = true;
    if (cambio) { G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); }
  }
  let ocupado = false;
  window.addEventListener('gse-datos', async () => { if (ocupado) return; ocupado = true; try { await restaurar(); await sync(); } finally { ocupado = false; } });
  const setD0 = () => { const G = window.GSE, o = G.setD; G.setD = d => { o(d); guardaRegs(); }; };
  setTimeout(() => { setD0(); window.dispatchEvent(new Event('gse-datos')); }, 0);


  /* ---- reglas e inferencias (iguales a las del celular) ---- */
  const estructurasCd = cd => E().D.regs.filter(r => r.tipo === 'Estructura' && r.cd === cd);
  const esPrimera = () => { const l = estructurasCd(F.Transformador).filter(r => r.id !== M.editId); return !l.length; };
  const pfList = () => [...new Set(estructurasCd(F.Transformador).map(r => r.pf).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  const rad = x => x * Math.PI / 180, hav = (a, b, c, d) => { const R = 6371000, dl = rad(c - a), dn = rad(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  function calcLen() {
    if (F == null || M.clase === 'Estructura' || M.lenManual) return;
    const la = parseFloat(F.Latitud), lo = parseFloat(F.Longitud), e = estructurasCd(F.Transformador).find(r => r.pf === F.PuntoFisico && r.lat != null && r.lon != null);
    F.LongitudNodo = (Number.isFinite(la) && Number.isFinite(lo) && e) ? String(Math.round(hav(la, lo, e.lat, e.lon) * 10) / 10) : F.LongitudNodo;
  }
  /* etiquetas rápidas y campos propios (guardados en este navegador) */
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  let ETQ = ld('gse-etiq-v1', []), CAMPOS = ld('gse-campos-v1', []);
  const etqLista = () => [...new Set(C.HALLAZGO_CATS.concat(ETQ))].sort(es), etqTxt = () => split(F.Etiquetas).map(x => String(x).toUpperCase());
  window.GSCAMPOS = { defs: () => CAMPOS, valor: (r, c) => (r.f && r.f['x_' + c.id]) || '', txt: r => CAMPOS.map(c => ({ c, v: r.f && r.f['x_' + c.id] })).filter(x => x.v).map(x => esc(x.c.nombre) + ': ' + esc(x.v)).join(' · ') };
  const L = a => a.join(' | ');
  function obsFor() {
    const d = F, pf = d.PuntoFisico, f = [], U = x => String(x).toUpperCase(), uso = () => d.Uso === 'Mixto' ? `USO MIXTO DEL PREDIO: ${L(C.usoPct(d).map(([u, n]) => `${U(u)} (${n}% DEL ÁREA)`))}.` : `USO DEL PREDIO: ${U(d.Uso)}.`;
    if (M.clase === 'Predio') {
      const req = C.UNC_REQ.filter(x => d[x[0]] === 'Sí').map(x => x[2]);
      f.push(`DURANTE LA VISITA SE CARACTERIZA USUARIO NO CLIENTE${pf ? ' ASOCIADO AL PUNTO FÍSICO ' + pf : ''}.`);
      if (d.EstadoPredio) f.push(`CONDICIÓN IDENTIFICADA: ${U(d.EstadoPredio)}.`);
      if (d.TipoMaterial) f.push(`EL PREDIO PRESENTA MATERIALIDAD ${U(d.TipoMaterial)}.`);
      if (d.Uso) f.push(uso());
      if (d.DocPropiedad) f.push(`DOCUMENTO DE SOPORTE REPORTADO: ${U(d.DocPropiedad)}.`);
      if (req.length) f.push(`SEGÚN REVISIÓN DE NORMA TÉCNICA, SE REQUIERE ${L(req)}.`);
    } else if (M.clase === 'Cliente') {
      const est = split(d.EstadoMedidor);
      f.push(`DURANTE LA VISITA SE REGISTRA CLIENTE${pf ? ' ASOCIADO AL PUNTO FÍSICO ' + pf : ''}${d.SerieMedidor ? ', CON MEDIDOR SERIE ' + d.SerieMedidor : ''}.`);
      if (d.MarcaMedidor || d.Fases) f.push(`MEDIDOR ${U(d.MarcaMedidor || 'SIN MARCA REPORTADA')} DE CONFIGURACIÓN ${U(d.Fases || 'NO REPORTADA')}.`);
      if (d.Uso) f.push(uso());
      if (est.length) f.push(`ESTADO DE MEDIDOR: ${L(est.map(U))}.`);
      if (d.ReqInspeccion === 'Sí') f.push('SE REQUIERE INSPECCIÓN Y/O CAMBIO DEL EQUIPO DE MEDIDA, SEGÚN CONDICIÓN REGISTRADA EN CAMPO.');
    } else {
      f.push(U(`ESTRUCTURA ${d.TipoNodo || ''} ${d.MaterialNodo || ''} ${d.CaracteristicasNodo || ''}${pf ? ', PUNTO FÍSICO ' + pf : ''}.`).replace(/\s+/g, ' ').replace(' ,', ','));
      if (d.TipoRedBT) f.push(`RED BT ${U(d.TipoRedBT)}.`);
      if (d.Novedades) f.push(d.Novedades === C.EST_SIN ? 'ESTRUCTURA SIN NOVEDADES VISIBLES.' : `NOVEDADES DE LA ESTRUCTURA: ${L(split(d.Novedades).map(U))}.`);
      if (d.Macro) f.push(d.Macro === 'Sí' ? `MACROMEDIDOR INSTALADO${d.MacroEstados ? ' | ESTADO DEL MACROMEDIDOR: ' + L(split(d.MacroEstados).map(U)) : ''}` : 'SIN MACROMEDIDOR');
      if (+d.Luminarias > 0) f.push(`${d.Luminarias} LUMINARIA(S) DE ALUMBRADO PÚBLICO.`);
    }
    return f.map(x => x.replace(/\.$/, '')).concat(etqTxt()).join(' | ');
  }
  const refreshObs = () => { if (M.tocada) return; F.Observaciones = obsFor(); const ta = $('[data-f=Observaciones]'); if (ta) ta.value = F.Observaciones; };
  function faltan() {
    const out = [], need = (k, l) => { if (!String(F[k] ?? '').trim()) out.push(l); }, cl = M.clase;
    const cd = M.cd === '__n' || !M.cd ? M.cdN.trim() : M.cd; if (!cd) out.push('CD');
    if (cl === 'Estructura') { need('TipoNodo', 'Tipo de nodo'); need('MaterialNodo', 'Material'); need('CaracteristicasNodo', 'Características'); need('PuntoFisico', 'Punto físico'); need('TipoRedBT', 'Tipo de red BT'); need('Novedades', 'Estado de la estructura'); if (esPrimera()) need('Macro', 'Macromedidor'); }
    if (cl === 'Cliente') [['PuntoFisico', 'Punto físico'], ['SerieMedidor', 'Serie del medidor'], ['MarcaMedidor', 'Marca'], ['Fases', 'No. de fases'], ['EstadoMedidor', 'Estado del medidor'], ['Uso', 'Uso del predio']].forEach(x => need(...x));
    if (cl === 'Predio') { need('EstadoPredio', 'Estado del predio'); need('PuntoFisico', 'Punto físico'); need('Localidad', 'Localidad'); need('Barrio', 'Barrio'); if (C.pideDatos(F.EstadoPredio)) [['Nombres', 'Nombres'], ['Identificacion', 'Identificación'], ['Contacto', 'Contacto'], ['TipoMaterial', 'Tipo de material'], ['DocPropiedad', 'Documento de propiedad'], ['Uso', 'Uso del predio']].forEach(x => need(...x)); }
    if (F.Uso === 'Mixto') { const p = C.usoPct(F); if (p.length < 2 || Math.abs(p.reduce((a, x) => a + x[1], 0) - 100) > 0.01) out.push('Uso mixto: al menos dos usos que sumen 100 %'); }
    const G = E(), n = F2fotos(); if (n < 3) out.push('Fotos (mínimo 3, hay ' + n + ')');
    if (cl === 'Cliente' && F.SerieMedidor && G.D.regs.some(r => r.tipo === 'Cliente' && r.id !== M.editId && r.serie === F.SerieMedidor)) out.push('La serie ' + F.SerieMedidor + ' ya existe');
    if (cl === 'Estructura' && F.PuntoFisico && estructurasCd(cd).some(r => r.id !== M.editId && r.pf === F.PuntoFisico.toUpperCase())) out.push('Ya existe la estructura ' + F.PuntoFisico + ' en el CD');
    return out;
  }
  const F2fotos = () => M.files.length + (M.editId ? E().fotos.filter(f => regDe(f) === M.editId).length : 0);

  /* ---- interfaz ---- */
  const opt = (l, v) => l.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
  const rq = r => r ? ' <span class="req">*</span>' : '';
  const sel = (k, lab, l, o = {}) => `<label class="f ${o.c || ''}"><span>${lab}${rq(o.req)}</span><select data-f="${k}"><option value=""></option>${opt([...l].sort(es), F[k])}</select></label>`;
  const txt = (k, lab, o = {}) => `<label class="f ${o.c || ''}"><span>${lab}${rq(o.req)}</span><input data-f="${k}" value="${esc(F[k] || '')}" ${o.l ? `list="${o.l}"` : ''} ${o.m ? `inputmode="${o.m}"` : ''} autocomplete="off"></label>`;
  const cks = (campo, list, cur) => `<div class="checks">${list.map(x => `<label class="chk"><input type="checkbox" data-ck="${campo}" value="${esc(x)}" ${cur.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;
  const fold = (key, titulo, inner, n) => `<details class="fold" data-fold="${key}" ${M.open.has(key) ? 'open' : ''}><summary>${titulo}${n ? ` <b>${n}</b>` : ''}</summary>${inner}</details>`;
  function cuerpo() {
    const G = E(), cds = [...new Set(G.D.cds.map(c => c.cd).concat(G.D.regs.map(r => r.cd)))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const locs = [...new Set(C.LOCALIDADES.concat(G.D.regs.map(r => r.localidad).filter(Boolean)))].sort(es), secs = [...new Set(G.D.regs.map(r => r.sector).filter(Boolean))].sort(es);
    let h = `<div class="row"><label class="f">Registro<select data-m="clase">${opt(['Cliente', 'Estructura', 'Predio'], M.clase)}</select></label>
<label class="f w2">CD<select data-m="cd"><option value="__n" ${M.cd === '__n' ? 'selected' : ''}>Nuevo CD…</option>${cds.map(c => `<option ${c === M.cd ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`;
    if (M.cd === '__n' || !cds.length) h += `<label class="f w2">Código del CD<input data-m="cdN" value="${esc(M.cdN)}"></label><label class="f w2">OS<input data-m="os" value="${esc(M.os)}"></label><label class="f">kVA<select data-m="kva"><option value=""></option>${opt(['5', '10', '15', '25', '30', '45', '75', '112.5', '150', '225'], M.kva)}</select></label>`;
    h += `<label class="f w3"><span>Localidad${rq(M.clase === 'Predio')}</span><input data-f="Localidad" list="dlLoc" value="${esc(F.Localidad)}" autocomplete="off"></label><label class="f w3"><span>Barrio${rq(M.clase === 'Predio')}</span><input data-f="Barrio" list="dlSec" value="${esc(F.Barrio)}" autocomplete="off"></label></div><div class="stack">`;
    const nota = () => `<label class="f" style="margin-top:10px"><span>Nota de campo</span><textarea data-f="Observaciones" rows="3" style="width:100%" placeholder="Escribe lo que viste">${esc(F.Observaciones)}</textarea></label><div class="chips" style="margin-top:6px">${etqLista().map(x => `<button type="button" class="chip ${split(F.Etiquetas).includes(x) ? 'on' : ''}" data-etq="${esc(x)}">${esc(x)}</button>`).join('')}<span class="row" style="gap:4px"><input id="etqNew" placeholder="Nueva etiqueta" style="width:150px"><button type="button" data-etqadd="1">Agregar</button></span></div>`;
    const propios = () => `<div style="margin-top:12px"><b class="sub">Campos propios</b><div class="row" style="margin-top:6px">${CAMPOS.map(c => c.tipo === 'lista' ? `<label class="f"><span>${esc(c.nombre)} <button type="button" class="x" data-cdel="${c.id}">Quitar</button></span><select data-f="x_${c.id}"><option value=""></option>${opt([...c.opc].sort(es), F['x_' + c.id])}</select></label>` : `<label class="f"><span>${esc(c.nombre)} <button type="button" class="x" data-cdel="${c.id}">Quitar</button></span><input data-f="x_${c.id}" ${c.tipo === 'número' ? 'type="number" step="any"' : ''} value="${esc(F['x_' + c.id] || '')}" autocomplete="off"></label>`).join('')}${M.nc ? `<label class="f"><span>Nombre</span><input id="ncN"></label><label class="f"><span>Tipo</span><select id="ncT"><option>texto</option><option>número</option><option>lista</option></select></label><label class="f w2"><span>Opciones de la lista (separadas por coma)</span><input id="ncO"></label><button type="button" class="pri" data-ncok="1">Crear campo</button><button type="button" data-ncno="1">Cancelar</button>` : `<button type="button" data-ncnew="1">+ Campo</button>`}</div></div>`;
    const pf = M.clase === 'Estructura' ? txt('PuntoFisico', 'Punto físico (nodo)', { req: 1, c: 'w2' }) : `<label class="f w2"><span>Punto físico (estructura del CD)${rq(1)}</span><input data-f="PuntoFisico" list="dlPf" value="${esc(F.PuntoFisico)}" autocomplete="off"></label>`;
    const usoPct = () => F.Uso !== 'Mixto' ? '' : `<div class="row" style="margin-top:6px">${C.USOS.map(u => `<label class="f">% ${u}<input type="number" step="any" min="0" max="100" data-f="UsoPct_${u}" value="${esc(F['UsoPct_' + u] || '')}"></label>`).join('')}</div>`;
    h += nota();
    if (M.clase === 'Estructura') {
      const nv = split(F.Novedades), ma = split(F.MacroEstados), prim = esPrimera();
      h += `<div class="row">${sel('TipoNodo', 'Tipo de nodo', C.TIPO_NODO, { req: 1 })}${sel('MaterialNodo', 'Material', C.MATERIAL, { req: 1 })}${sel('CaracteristicasNodo', 'Características', C.CARACT[(F.TipoNodo || '') + '|' + (F.MaterialNodo || '')] || [], { req: 1, c: 'w2' })}${pf}${sel('TipoRedBT', 'Tipo de red BT', C.TIPO_RED_BT, { req: 1 })}${txt('Luminarias', 'Luminarias (AP)', { m: 'numeric', c: 'w2' })}</div>`;
      h += `<div style="margin-top:8px"><b class="sub">Estado de la estructura${rq(1)}</b>${cks('Novedades', [C.EST_SIN], nv)}</div>`;
      const lEst = [...C.EST_COMUN, ...(C.EST_MAT[F.MaterialNodo] || [])].sort(es), lTr = [...C.EST_CD].sort(es), cn = l => l.filter(x => nv.includes(x)).length;
      if (prim) h += fold('tr', 'Transformador', cks('Novedades', lTr, nv), cn(lTr));
      h += fold('es', 'Estructura', cks('Novedades', lEst, nv), cn(lEst));
      if (prim) {
        CDK.forEach(k => { const g = C.techGroups[k], cur = split(F['cd_' + k]); h += fold('cd' + k, g.title, cks('cd_' + k, [...g.items].sort(es), cur), cur.length); });
        h += `<div style="margin-top:8px"><b class="sub">Macromedida${rq(1)}</b><div class="seg">${['No', 'Sí'].map(x => `<button type="button" class="${F.Macro === x ? 'on' : ''}" data-mac="${x}">${x === 'Sí' ? 'Tiene macromedidor' : 'No tiene'}</button>`).join('')}</div></div>`;
        if (F.Macro === 'Sí') h += fold('ma', 'Estado del macromedidor', cks('MacroEstados', [...C.MACRO_ESTADOS].sort(es), ma), ma.length);
      }
    }
    if (M.clase === 'Cliente') {
      const em = split(F.EstadoMedidor);
      h += `<div class="row">${pf}${txt('SerieMedidor', 'Serie del medidor', { req: 1, m: 'numeric', c: 'w2' })}${sel('MarcaMedidor', 'Marca', C.MARCAS, { req: 1 })}${sel('Fases', 'No. de fases', C.FASES, { req: 1 })}${sel('Uso', 'Uso del predio', C.USOS_OPC, { req: 1 })}</div>${usoPct()}`;
      h += fold('em', `Estado del medidor${rq(1)}`, cks('EstadoMedidor', [...C.MEDIDOR_ESTADOS].sort(es), em), em.length);
      h += `<div class="row" style="margin-top:6px"><span class="est ${F.ReqInspeccion === 'Sí' ? 'b' : ''}">${F.ReqInspeccion === 'Sí' ? 'Requiere inspección / cambio' : 'No requiere inspección'}</span></div>`;
    }
    if (M.clase === 'Predio') {
      const grp = (t, l) => `<optgroup label="${t}">${[...l].sort(es).map(x => `<option ${F.EstadoPredio === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</optgroup>`;
      h += `<div class="row"><label class="f w3"><span>Estado del predio${rq(1)}</span><select data-f="EstadoPredio"><option value=""></option>${grp('UNC con servicio directo', C.PREDIO_CON)}${grp('UNC sin servicio directo', C.PREDIO_SIN)}</select></label>`;
      if (F.EstadoPredio) {
        const full = C.pideDatos(F.EstadoPredio), ve = C.camposPredio(F.EstadoPredio);
        h += pf;
        if (full) h += txt('Nombres', 'Nombres', { req: 1, c: 'w3' }) + txt('Identificacion', 'Identificación', { req: 1, m: 'numeric', c: 'w2' }) + txt('Contacto', 'Contacto', { req: 1, m: 'tel', c: 'w2' });
        h += `${sel('TipoMaterial', 'Tipo de material', C.TIPO_MATERIAL, { req: full })}${ve.poblacion ? sel('TipoPoblacion', 'Tipo de población', C.TIPO_POBLACION, { c: 'w3' }) : ''}${ve.documento ? sel('DocPropiedad', 'Documento de propiedad', C.DOC_PROP, { req: full, c: 'w3' }) : ''}${sel('Uso', 'Uso del predio', C.USOS_OPC, { req: full })}</div>${usoPct()}`;
        if (ve.norma) { const n = C.UNC_REQ.filter(x => F[x[0]] === 'Sí').length; h += fold('rq', 'Según la norma técnica requiere', `<div class="checks">${[...C.UNC_REQ].sort((a, b) => es(a[1], b[1])).map(x => `<label class="chk"><input type="checkbox" data-rq="${x[0]}" ${F[x[0]] === 'Sí' ? 'checked' : ''}><span>${esc(x[1])}</span></label>`).join('')}</div>`, n); }
      } else h += '</div>';
    }
    h += `</div><div class="row" style="margin-top:10px">${txt('Latitud', 'Latitud (Y)', { m: 'decimal', c: 'w2' })}${txt('Longitud', 'Longitud (X)', { m: 'decimal', c: 'w2' })}${M.clase !== 'Estructura' ? txt('LongitudNodo', 'Longitud al nodo (m)', { m: 'decimal', c: 'w2' }) : ''}<button id="mFotos">Fotos (${F2fotos()})</button><input id="mFile" type="file" accept="image/*" multiple hidden>${M.files.map((f, i) => `<span class="est">${esc(f.name)} <button class="x" data-mfx="${i}">✕</button></span>`).join('')}</div>
${propios()}
<div id="mGest" style="margin-top:12px">${gestHtml()}</div>
<div class="row" style="margin-top:10px"><button class="pri" id="mAdd">${M.editId ? 'Guardar cambios' : M.forzar ? 'Guardar incompleto' : 'Guardar registro'}</button><button id="mCan">Cancelar</button><span class="err">${esc(M.err)}</span></div>
<datalist id="dlLoc">${locs.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="dlSec">${secs.map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="dlPf">${pfList().map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
    return h;
  }
  const gestHtml = () => { const h = window.GSSEC && F ? window.GSSEC.html(F.Localidad, F.Barrio) : ''; return h ? `<b class="sub">Gestión del sector · ${esc(F.Barrio)}, ${esc(F.Localidad)}</b>` + h : '<b class="sub">Gestión del sector</b>'; };
  function pinta() {
    const el = $('#diagNuevo'); if (!el) return; if (!F) { el.innerHTML = ''; return; }
    const y = window.scrollY; el.innerHTML = `<div class="card"><h3>${M.editId ? 'Editar registro' : 'Nuevo registro'}</h3>${cuerpo()}</div>`; window.scrollTo(0, y);
  }
  function etqToggle(x) {
    const cur = split(F.Etiquetas), on = cur.includes(x), X = x.toUpperCase(); F.Etiquetas = (on ? cur.filter(y => y !== x) : [...cur, x]).join('; ');
    if (!M.tocada) refreshObs();
    else if (on) F.Observaciones = String(F.Observaciones || '').split(' | ').filter(y => y.trim().toUpperCase() !== X).join(' | ');
    else F.Observaciones = (F.Observaciones ? F.Observaciones + ' | ' : '') + X;
    pinta();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'etqNew') { e.preventDefault(); const b = $('[data-etqadd]'); if (b) b.click(); } });
  const alUsar = (cd) => { F.Transformador = cd; };
  async function agregar() {
    const G = E(), cd = (M.cd === '__n' || !M.cd ? M.cdN : M.cd).trim(), mal = faltan();
    if (mal.length && !M.forzar) { M.err = 'Falta: ' + mal.join(' · '); M.forzar = true; return pinta(); }
    F.Transformador = cd; calcLen();
    ['PuntoFisico', 'Nombres', 'Barrio'].forEach(k => { if (F[k]) F[k] = String(F[k]).trim().toUpperCase(); });
    if (!G.D.cds.some(c => c.cd === cd)) G.D.cds.push({ cd, os: M.os, kva: M.kva, est: 0, cli: 0, unc: 0, obs: '', manual: true });
    const dest = M.editId ? G.D.regs.find(x => x.id === M.editId) : null, predio = M.clase === 'Predio';
    const tipo = predio ? tipoPredio(F.EstadoPredio || '') : M.clase, ahora = new Date().toISOString().slice(0, 19);
    const usoPct = F.Uso === 'Mixto' ? C.usoPct(F) : [], usoTxt = F.Uso === 'Mixto' ? 'Mixto (' + usoPct.map(x => x[0] + ' ' + x[1] + '%').join('; ') + ')' : (F.Uso || '');
    const r0 = { id: dest ? dest.id : 'MAN|' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), manual: true, f: { ...F }, clase: M.clase, tipo, hoja: GRUPO[tipo], cd, pf: F.PuntoFisico || '', serie: F.SerieMedidor || '', ident: F.Identificacion || '',
      estado: predio ? (F.EstadoPredio || '') : M.clase === 'Cliente' ? F.EstadoMedidor : (F.TipoNodo || ''), servicio: predio ? (C.PREDIO_CON.includes(F.EstadoPredio) ? 'SÍ' : 'NO') : '', uso: M.clase === 'Estructura' ? '' : usoTxt, usoPct,
      lat: null, lon: null, fecha: dest ? dest.fecha : ahora, obs: F.Observaciones || '', localidad: F.Localidad || '', sector: F.Barrio || '' };
    const r = dest ? Object.assign(dest, r0) : r0, nf = [];
    for (const file of M.files) {
      const x = (file.type === 'image/jpeg' && window.GSEXIF && GSEXIF.leer(await file.arrayBuffer())) || {};
      nf.push({ nombre: file.name, archivo: GRUPO[tipo] + '_' + cd + '_' + (r.pf || r.serie || r.ident || 'sin') + '_' + (nf.length + 1) + '_' + file.name.replace(/[^\w.\-]/g, '_'), blob: file, url: URL.createObjectURL(file), cd, grupo: GRUPO[tipo], tipo, regId: r.id, uncId: tipo === 'UNC' ? G.uncId(r) : undefined, lat: x.lat ?? null, lon: x.lon ?? null, fecha: x.fecha || ahora, pie: '', key: 'man:' + r.id + ':' + file.name + file.size });
    }
    const la = parseFloat(String(F.Latitud).replace(',', '.')), lo = parseFloat(String(F.Longitud).replace(',', '.')), gps = nf.find(f => f.lat != null);
    r.lat = Number.isFinite(la) ? la : gps ? gps.lat : null; r.lon = Number.isFinite(lo) ? lo : gps ? gps.lon : null;
    if (r.lat != null) { r.f.Latitud = String(r.lat); r.f.Longitud = String(r.lon); }
    nf.forEach(f => { if (f.lat == null) { f.lat = r.lat; f.lon = r.lon; } });
    if (!dest) G.D.regs.push(r); else G.fotos.forEach(f => { if (regDe(f) === r.id) { f.cd = cd; f.tipo = tipo; f.grupo = GRUPO[tipo]; } });
    G.obsEd[clave(r)] = r.obs; try { localStorage.setItem('gse-obs', JSON.stringify(G.obsEd)); } catch (e) { }
    G.fotos.push(...nf);
    if (M.srcKey) { const q = G.fotos.filter(f => f.key !== M.srcKey); G.fotos.length = 0; G.fotos.push(...q); }
    const clase = M.clase, edit = !!dest, loc = F.Localidad, bar = F.Barrio;
    if (edit) { F = null; M = null; } else { const prev = M; M = nuevoM(clase); M.cd = cd; F = nuevoF(clase); F.Transformador = cd; F.Localidad = loc; F.Barrio = bar; M.open = prev.open; }
    G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); pinta(); guardaRegs(); window.dispatchEvent(new Event('gse-datos'));
  }
  function deReg(r) {
    const f = r.f ? { ...r.f } : Object.assign(nuevoF(r.clase || (['UNC', 'Suspensión', 'Seguimiento', 'Baldío'].includes(r.tipo) ? 'Predio' : r.tipo)), { PuntoFisico: r.pf, SerieMedidor: r.serie, Identificacion: r.ident, Localidad: r.localidad, Barrio: r.sector, Uso: /^Mixto/.test(r.uso || '') ? 'Mixto' : r.uso, Latitud: r.lat ?? '', Longitud: r.lon ?? '', Observaciones: r.obs, EstadoPredio: r.estado, TipoNodo: r.estado, EstadoMedidor: r.estado });
    const m = nuevoM(r.clase || (['UNC', 'Suspensión', 'Seguimiento', 'Baldío'].includes(r.tipo) ? 'Predio' : r.tipo)); m.editId = r.id; m.cd = r.cd; m.tocada = true; m.lenManual = !!f.LongitudNodo; f.Transformador = r.cd; f.Observaciones = E().obsEd[clave(r)] ?? r.obs ?? f.Observaciones ?? '';
    F = f; M = m;
  }
  function abrir(clase) { M = nuevoM(clase); F = nuevoF(clase); const G = E(), d = G.D.cds[0]; if (d) { M.cd = d.cd; F.Transformador = d.cd; } pinta(); }

  const bar = $('#diag .bar'); if (bar) { const b = document.createElement('button'); b.id = 'btnNuevo'; b.textContent = 'Nuevo registro'; bar.insertBefore(b, bar.children[1] || null); const d = document.createElement('div'); d.id = 'diagNuevo'; bar.parentNode.insertBefore(d, $('#diagBody')); b.onclick = () => { if (!F) abrir('Predio'); else pinta(); }; }
  const root = () => $('#diagNuevo');
  document.addEventListener('input', e => {
    if (!F || !root() || !root().contains(e.target)) return; const t = e.target, k = t.dataset.f, m = t.dataset.m;
    if (m) { M[m] = t.value; return; }
    if (!k) return;
    F[k] = t.value;
    if (k === 'Observaciones') { M.tocada = true; return; }
    if (k === 'LongitudNodo') M.lenManual = true;
    if (['Latitud', 'Longitud', 'PuntoFisico'].includes(k) && M.clase !== 'Estructura') { calcLen(); const el = $('[data-f=LongitudNodo]'); if (el && !M.lenManual) el.value = F.LongitudNodo; }
    refreshObs();
  });
  document.addEventListener('change', e => {
    if (!F || !root() || !root().contains(e.target)) return; const t = e.target, k = t.dataset.f, m = t.dataset.m;
    if (t.id === 'mFile') { M.files = M.files.concat([...t.files]); t.value = ''; return pinta(); }
    if (m === 'clase') { const cd = M.cd, o = M.open; M = nuevoM(t.value); M.cd = cd; M.open = o; const keep = { Localidad: F.Localidad, Barrio: F.Barrio, Transformador: F.Transformador, Latitud: F.Latitud, Longitud: F.Longitud }; F = Object.assign(nuevoF(t.value), keep); return pinta(); }
    if (m === 'cd') { M.cd = t.value; F.Transformador = t.value === '__n' ? '' : t.value; return pinta(); }
    if (m) { M[m] = t.value; return; }
    if (t.dataset.ck) {
      const c = t.dataset.ck, cur = split(F[c]), v = t.value; let n = t.checked ? [...cur, v] : cur.filter(x => x !== v);
      if (c === 'Novedades') { if (t.checked && v === C.EST_SIN) n = [v]; else if (t.checked) n = n.filter(x => x !== C.EST_SIN); }
      F[c] = n.join('; '); if (c === 'EstadoMedidor') F.ReqInspeccion = n.length && n.some(x => x !== C.MEDIDOR_BUENO) ? 'Sí' : 'No';
      refreshObs(); return pinta();
    }
    if (t.dataset.rq) { F[t.dataset.rq] = t.checked ? 'Sí' : 'No'; refreshObs(); return pinta(); }
    if (!k) return;
    F[k] = t.value;
    if (k === 'Localidad' || k === 'Barrio') { const g = $('#mGest'); if (g) g.innerHTML = gestHtml(); }
    if (k === 'EstadoPredio') { const full = C.pideDatos(F.EstadoPredio), ve = C.camposPredio(F.EstadoPredio); if (!full) F.Nombres = F.Identificacion = F.Contacto = ''; if (!ve.poblacion) F.TipoPoblacion = ''; if (!ve.documento) F.DocPropiedad = ''; C.UNC_REQ.forEach(x => F[x[0]] = ve.norma ? F[x[0]] || 'No' : 'No'); M.tocada = false; refreshObs(); return pinta(); }
    if (k === 'TipoNodo' || k === 'MaterialNodo') { F.CaracteristicasNodo = ''; const ok = [C.EST_SIN, ...C.EST_COMUN, ...(C.EST_MAT[F.MaterialNodo] || []), ...C.EST_CD]; F.Novedades = split(F.Novedades).filter(x => ok.includes(x)).join('; '); refreshObs(); return pinta(); }
    if (k === 'Uso') { refreshObs(); return pinta(); }
    refreshObs(); if (k === 'PuntoFisico' || k === 'Latitud' || k === 'Longitud') calcLen();
  });
  document.addEventListener('toggle', e => { if (F && e.target.dataset && e.target.dataset.fold) { e.target.open ? M.open.add(e.target.dataset.fold) : M.open.delete(e.target.dataset.fold); } }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (F && b.dataset.etq != null) return etqToggle(b.dataset.etq);
    if (F && b.dataset.etqadd) { const i = $('#etqNew'), v = i ? i.value.trim() : ''; if (!v) return; if (!etqLista().some(x => x.toLowerCase() === v.toLowerCase())) { ETQ.push(v); sv('gse-etiq-v1', ETQ); } if (!split(F.Etiquetas).includes(v)) etqToggle(v); else pinta(); return; }
    if (F && b.dataset.ncnew) { M.nc = true; return pinta(); }
    if (F && b.dataset.ncno) { M.nc = false; return pinta(); }
    if (F && b.dataset.ncok) { const n = ($('#ncN').value || '').trim(), t = $('#ncT').value, o = ($('#ncO').value || '').split(',').map(x => x.trim()).filter(Boolean); if (!n) return; CAMPOS.push({ id: 'c' + Date.now().toString(36), nombre: n, tipo: t, opc: o }); sv('gse-campos-v1', CAMPOS); M.nc = false; return pinta(); }
    if (F && b.dataset.cdel) { CAMPOS = CAMPOS.filter(c => c.id !== b.dataset.cdel); sv('gse-campos-v1', CAMPOS); return pinta(); }
    if (b.dataset.mac && F) { F.Macro = b.dataset.mac; if (F.Macro === 'No') F.MacroEstados = ''; refreshObs(); return pinta(); }
    if (b.dataset.mfx != null && F) { M.files.splice(+b.dataset.mfx, 1); return pinta(); }
    if (b.id === 'mCan') { F = null; M = null; pinta(); } else if (b.id === 'mAdd') agregar(); else if (b.id === 'mFotos') $('#mFile').click();
    else if (b.dataset.medit != null) { const r = E().D.regs[+b.dataset.medit]; if (!r || !r.manual) return; deReg(r); pinta(); const el = $('#diagNuevo'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
    else if (b.dataset.reg != null) {
      const G = E(), f = G.fotos[+b.dataset.reg]; if (!f) return;
      abrir('Predio'); F.Latitud = f.lat ?? ''; F.Longitud = f.lon ?? ''; if (f.cd) { M.cd = f.cd; F.Transformador = f.cd; } M.files = [new File([f.blob], f.nombre, { type: f.blob.type || 'image/jpeg' })]; M.srcKey = f.key; G.abrirTab('diag'); pinta();
    }
    else if (b.dataset.mdel != null) {
      const G = E(), r = G.D.regs[+b.dataset.mdel]; if (!r || !r.manual || !confirm('¿Eliminar este registro y sus fotos?')) return;
      G.D.regs.splice(+b.dataset.mdel, 1); const q = G.fotos.filter(f => regDe(f) !== r.id); G.fotos.length = 0; G.fotos.push(...q);
      G.listaFotos(); G.initMap(); G.pintar(); G.renderDiag(); sync();
    }
  });
})();
