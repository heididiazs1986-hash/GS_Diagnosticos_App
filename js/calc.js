/* GS Engineering · motor de cálculo de energía (sin dependencias del navegador) */
(function (root) {
  'use strict';
  const HP_KW = 0.7457, R3 = Math.sqrt(3);
  const num = (x, d = 0) => { const v = parseFloat(String(x).replace(',', '.')); return Number.isFinite(v) ? v : d; };

  /* Tipos de carga: valores de partida editables (no son valores normativos) */
  const TIPOS = {
    motor:      { nombre: 'Motor / maquinaria', fp: 0.85, ef: 0.90, fu: 0.75 },
    resistivo:  { nombre: 'Resistivo (calentamiento, hornos, resistencias)', fp: 1.00, ef: 1.00, fu: 0.80 },
    iluminacion:{ nombre: 'Iluminación', fp: 0.95, ef: 1.00, fu: 1.00 },
    otro:       { nombre: 'Otra carga', fp: 0.90, ef: 1.00, fu: 0.80 }
  };

  /* Potencia eléctrica activa absorbida a plena carga (kW) a partir del dato de placa */
  function potenciaElectricaKw(e) {
    const t = TIPOS[e.tipo] || TIPOS.otro;
    const fp = num(e.fp, t.fp), ef = num(e.ef, t.ef), v = num(e.tension, 0), val = num(e.valor, 0);
    const fases = num(e.fases, 3) === 1 ? 1 : 3;
    switch (e.unidad) {
      case 'kW_eje': return val / (ef || 1);                 // potencia mecánica en el eje / eficiencia
      case 'HP_eje': return val * HP_KW / (ef || 1);
      case 'kW': return val;                                  // potencia eléctrica activa de placa
      case 'kVA': return val * fp;
      case 'A': return (fases === 3 ? R3 : 1) * v * val * fp / 1000;   // P = √3·V·I·cosφ  |  P = V·I·cosφ
      default: return val;
    }
  }

  /* Un equipo: energía mensual estimada */
  function equipo(e) {
    const t = TIPOS[e.tipo] || TIPOS.otro;
    const cant = num(e.cantidad, 1), fu = num(e.fu, t.fu), hd = num(e.horas, 0), dm = num(e.dias, 30), fp = num(e.fp, t.fp);
    const pElec = potenciaElectricaKw(e);               // kW por equipo a plena carga
    const pReal = pElec * fu;                           // kW de operación
    const kwh = pReal * cant * hd * dm;
    const kvar = pReal * cant * Math.tan(Math.acos(Math.min(1, Math.max(0.01, fp))));
    return { pElecKw: pElec, pRealKw: pReal, demandaKw: pReal * cant, kwhMes: kwh, kvarMes: kvar * hd * dm, kvarDem: kvar };
  }

  /* Una zona del predio. metodo 'equipos' (lista) | 'densidad' (área × kW/m²) */
  function zona(z) {
    const area = num(z.area, 0);
    let items = [], demanda = 0, kwh = 0, kvarh = 0;
    if (z.metodo === 'fijo') {
      kwh = num(z.kwhFijo, 0); const hh = num(z.horas, 24) * num(z.dias, 30); demanda = hh ? kwh / hh : 0; kvarh = kwh * Math.tan(Math.acos(0.9));
    } else if (z.metodo === 'densidad') {
      const dens = num(z.densidadWm2, 0) / 1000, fu = num(z.fu, 1), hd = num(z.horas, 0), dm = num(z.dias, 30);
      demanda = area * dens * fu; kwh = demanda * hd * dm;
      const fp = num(z.fp, 0.9); kvarh = kwh * Math.tan(Math.acos(Math.min(1, Math.max(0.01, fp))));
    } else {
      const fsim = num(z.fsim, 1);
      items = (z.equipos || []).map(e => ({ ...e, r: equipo(e) }));
      demanda = items.reduce((s, i) => s + i.r.demandaKw, 0) * fsim;
      kwh = items.reduce((s, i) => s + i.r.kwhMes, 0) * fsim;
      kvarh = items.reduce((s, i) => s + i.r.kvarMes, 0) * fsim;
    }
    const pj = z.pct == null || z.pct === '' ? 1 : num(z.pct, 100) / 100;
    demanda *= pj; kwh *= pj; kvarh *= pj;
    return { items, area, demandaKw: demanda, kwhMes: kwh, kvarhMes: kvarh, densidadKwM2: area ? demanda / area : 0 };
  }

  /* Predio completo: suma por zonas, reparto por uso y recuperación proyectada */
  function predio(p) {
    const zonas = (p.zonas || []).map(z => ({ ...z, r: zona(z) }));
    const kwh = zonas.reduce((s, z) => s + z.r.kwhMes, 0);
    const dem = zonas.reduce((s, z) => s + z.r.demandaKw, 0);
    const kvarh = zonas.reduce((s, z) => s + z.r.kvarhMes, 0);
    const area = zonas.reduce((s, z) => s + z.r.area, 0);
    const porUso = {};
    zonas.forEach(z => { const u = z.uso || 'otro'; (porUso[u] = porUso[u] || { kwh: 0, area: 0 }); porUso[u].kwh += z.r.kwhMes; porUso[u].area += z.r.area; });
    Object.values(porUso).forEach(u => u.pct = kwh ? 100 * u.kwh / kwh : 0);
    const registrado = num(p.registradoKwhMes, 0), meses = num(p.meses, 0), tarifa = num(p.tarifa, 0);
    const difMes = Math.max(0, kwh - registrado);
    const fpProm = kwh ? Math.cos(Math.atan(kvarh / kwh)) : 0;
    return {
      zonas, areaM2: area, demandaKw: dem, kwhMes: kwh, kvarhMes: kvarh, fpPromedio: fpProm,
      kvaDemanda: fpProm ? dem / fpProm : 0, porUso, registradoKwhMes: registrado,
      recuperacionKwhMes: difMes, recuperacionKwhTotal: difMes * meses, valorCop: difMes * meses * tarifa
    };
  }
  /* Balance por transformador: entra (kVA·FP·FC·h) − pérdidas técnicas − facturado = no registrado. Todos los factores son editables. */
  function transformador(c) {
    const kva = num(c.kva, 0), fp = num(c.fp, 0.9), fc = num(c.fc, 0.5), h = num(c.horasMes, 730), pt = num(c.perdidasTecPct, 0) / 100;
    const fact = num(c.facturadoKwhMes, 0), meses = num(c.meses, 0), tarifa = num(c.tarifa, 0);
    const entra = kva * fp * fc * h, tec = entra * pt, noReg = Math.max(0, entra - tec - fact);
    return { entraKwhMes: entra, tecnicasKwhMes: tec, facturadoKwhMes: fact, noRegistradoKwhMes: noReg, recuperacionKwhTotal: noReg * meses, valorCop: noReg * meses * tarifa, demandaKw: kva * fp * fc };
  }
  const api = { transformador, TIPOS, HP_KW, potenciaElectricaKw, equipo, zona, predio };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSCALC = api;
})(typeof window !== 'undefined' ? window : globalThis);
