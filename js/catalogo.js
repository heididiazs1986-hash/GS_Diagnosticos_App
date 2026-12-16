/* GS Engineering · catálogo de negocios estándar (mediana, una máquina principal).
   Potencias: fichas técnicas citadas. Factores de utilización: ver fu_fuente (supuesto = criterio del proyecto, editable). */
(function (root) {
  'use strict';
  const S = {
    tederic: 'Tederic NEO T, ficha técnica (motor 20 kW, calefacción 9,5 kW)',
    sawa: 'Extrusora Sawa T-65, motor 37 kW y resistencias 3×5 kW + 4,2 kW',
    wittmann: 'Molino Wittmann G-Max 33, motor 3 kW',
    edb: 'Secador de tolva EDB34, potencia total instalada 6,35 kW; consumo medio a 80 °C 3,5 kW',
    chiller: 'Enfriadora Ecosys KCGI-C 040S, potencia frigorífica 34,5 kW, absorbida 10,2 kW',
    comp: 'Compresor de tornillo 15 kW (20 HP), series Abac Spinn 15 y Schulz SRP 3020'
  };
  S.cond = 'Unidad condensadora 5 HP R449A (Salvador Escoda, catálogo técnico R2-5L23,2X): potencia absorbida máx. 5.240 W';
  S.evap = 'Evaporador industrial de 2 ventiladores (Salvador Escoda): ventiladores 3.800 W, desescarche eléctrico 9.400 W';
  S.sold = 'Soldadora MIG/TIG 250 A (Truper): 11,6 kVA, 220 V, ciclo de trabajo 60 %';
  S.pul = 'Pulidora angular 7" (Makita GA7020 y Truper 14012): 2.200 W';
  S.compT = 'Compresor de pistón 2,2 kW con tanque de 200 L (ABAC)';
  const SUP = 'supuesto del proyecto';
  const eq = (nombre, kw, fu, fuente, fu_fuente, cantidad = 1, tipo = 'motor') => ({ nombre, tipo, unidad: 'kW', valor: kw, fases: 3, tension: 220, fp: '', ef: '', fu, cantidad, horas: 19, dias: 26, fuente, fu_fuente });
  const CAT = [
    { id: 'plastico_inyeccion', nombre: 'Plastiquera · inyección', uso: 'Industrial', horas: [18, 20], equipos: [
      eq('Inyectora (≈120 t)', 29.5, 0.5, S.tederic, SUP),
      eq('Molino triturador', 3, 0.3, S.wittmann, SUP),
      eq('Secador de resina', 6.35, 0.55, S.edb, 'consumo medio / potencia instalada de la misma ficha'),
      eq('Chiller (≈10 TR)', 10.2, 0.7, S.chiller, SUP),
      eq('Compresor de aire', 15, 0.6, S.comp, SUP)] },
    { id: 'plastico_extrusion', nombre: 'Plastiquera · extrusión', uso: 'Industrial', horas: [18, 20], equipos: [
      eq('Extrusora (husillo 65 mm)', 56.2, 0.7, S.sawa, SUP),
      eq('Molino triturador', 3, 0.3, S.wittmann, SUP),
      eq('Secador de resina', 6.35, 0.55, S.edb, 'consumo medio / potencia instalada de la misma ficha'),
      eq('Chiller (≈10 TR)', 10.2, 0.7, S.chiller, SUP),
      eq('Compresor de aire', 15, 0.6, S.comp, SUP)] }
  ];
  const eqx = (nombre, unidad, valor, tipo, fu, fuente, fu_fuente, cantidad = 1, fp = '') => ({ nombre, tipo, unidad, valor, fases: 3, tension: 220, fp, ef: '', fu, cantidad, horas: 19, dias: 26, fuente, fu_fuente });
  CAT.push(
    { id: 'cuarto_frio', nombre: 'Cuarto frío (embutidos y quesos)', uso: 'Industrial', horas: [24, 24], equipos: [
      eqx('Unidad condensadora 5 HP', 'kW', 5.24, 'motor', 0.6, S.cond, SUP),
      eqx('Evaporador · ventiladores', 'kW', 3.8, 'motor', 0.9, S.evap, SUP),
      eqx('Evaporador · desescarche eléctrico', 'kW', 9.4, 'resistivo', 0.05, S.evap, 'supuesto: unos 3 desescarches al día de unos 25 min') ] },
    { id: 'ornamentacion', nombre: 'Ornamentación y metalmecánica', uso: 'Industrial', horas: [8, 10], equipos: [
      eqx('Soldadora 250 A', 'kVA', 11.6, 'otro', 0.2, S.sold, 'supuesto: tiempo de arco frente al tiempo de jornada', 2, 0.9),
      eqx('Pulidora angular 7"', 'kW', 2.2, 'motor', 0.25, S.pul, SUP, 2),
      eqx('Compresor de aire', 'kW', 2.2, 'motor', 0.4, S.compT, SUP, 2) ] }
  );
  const TIPO = 'valor típico de referencia (editable); falta confirmar con ficha técnica';
  const tienda = [
    eqx('Iluminación LED', 'kW', 0.18, 'resistivo', 0.9, TIPO, SUP),
    eqx('Televisor o equipo de sonido', 'kW', 0.15, 'otro', 0.5, TIPO, SUP),
    eqx('Computador, datáfono y caja', 'kW', 0.1, 'otro', 0.6, TIPO, SUP),
    eqx('Ventilador', 'kW', 0.06, 'motor', 0.6, TIPO, SUP)];
  CAT.push(
    { id: 'tienda_sin_ref', nombre: 'Tienda sin refrigeración', uso: 'Comercial', horas: [10, 10], equipos: tienda.map(e => ({ ...e })) },
    { id: 'tienda_con_ref', nombre: 'Tienda con refrigeración', uso: 'Comercial', horas: [10, 10], equipos: tienda.map(e => ({ ...e })).concat([
      eqx('Vitrina refrigerada vertical', 'kW', 0.35, 'motor', 0.5, TIPO, 'supuesto: ciclo del compresor'),
      eqx('Congelador horizontal', 'kW', 0.3, 'motor', 0.5, TIPO, 'supuesto: ciclo del compresor')]) }
  );
  /* horas de operación por tipo de negocio (dadas por Heidi, 2026-12-16); los de máquinas pendientes aún no son seleccionables */
  const HORAS = { 'Plastiquera': [18, 20], 'Cuarto frío': [24, 24], 'Ornamentación': [8, 10], 'Tienda con congeladores': [10, 10], 'Supermercado': [10, 10], 'Solo iluminación, vitrinas y ropa': [8, 8], 'Lavadero de carros': [12, 12], 'Panadería': [10, 10], 'Taller de mecánica': [10, 10], 'Carpintería': [10, 10], 'Restaurante': [10, 10], 'Peluquería': [10, 10], 'Lavandería': [10, 10], 'Bodega': [10, 10], 'Gimnasio': [10, 10] };
  const PIE_RECUPERACION = 'Recuperación proyectada: estimación por perfil estándar de la industria, calculada para priorizar el presupuesto de normalización; no corresponde a un cobro.';
  const api = { CAT, HORAS, PIE_RECUPERACION, nuevaZona: id => { const c = CAT.find(x => x.id === id); if (!c) return null; const h = Math.round((c.horas[0] + c.horas[1]) / 2); return { nombre: c.nombre, uso: c.uso, area: 0, metodo: 'equipos', densidadWm2: 0, fu: 1, horas: h, dias: 26, fp: 0.9, fsim: 1, equipos: c.equipos.map(e => ({ ...e, horas: h })) }; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSCAT = api;
})(typeof window !== 'undefined' ? window : globalThis);
