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
  /* ---- ampliación 2026-12-16: negocios y máquinas investigados (fichas citadas; lo marcado 'valor típico' falta confirmar). Fu de cada equipo queda como referencia; el cálculo usa el Fu por uso de Heidi. ---- */
  const eqn = (nombre, unidad, valor, tipo, fuEq, fuente, fu_fuente, cantidad, hq, dq) => ({ nombre, tipo, unidad, valor, fases: 3, tension: 220, fp: unidad === 'kVA' ? 0.9 : '', ef: '', fu: fuEq, fuEquipo: fuEq, cantidad, horas: 19, dias: 26, horasEq: hq || null, diasEq: dq || null, fuente, fu_fuente });
  const NUEVOS = [
    { id: "supermercado", nombre: "Supermercado", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Vitrina refrigerada vertical", "kW", 0.35, "motor", 0.5, "Vitrinas refrigeradas del catálogo hosteleria10: 912 a 1.360 kWh/año por unidad; 0,35 kW es un valor típico para ~300 L", "supuesto: ciclo del compresor", 4, 24, 30),
      eqn("Congelador vertical", "kW", 0.46, "motor", 0.57, "Congelador vertical CVL070PO (hosteleria10): 460 W y 6,3 kWh/24 h", "6,3 kWh/24 h ÷ (0,46 kW × 24 h) = 0,57", 2, 24, 30),
      eqn("Iluminación LED", "kW", 1, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Cajas registradoras y computadores", "kW", 0.1, "otro", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 3, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 4, null, null)] },
    { id: "panaderia", nombre: "Panadería", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Horno eléctrico 10 bandejas", "kW", 15.6, "resistivo", 0.5, "Horno de panadería Edenox HP-1064 H: 15.600 W, 400 V trifásico", "supuesto: ciclo del termostato", 1, null, null),
      eqn("Amasadora espiral 50 L", "kW", 3, "motor", 0.4, "Amasadora AMASA-50 (ficha técnica): 3.000 W, 220 V", "supuesto: amasado intermitente", 1, null, null),
      eqn("Batidora o amasadora pequeña 25 L", "kW", 0.75, "otro", 0.3, "Amasadora espiral 25 L Electrolux Professional: 750 W", "supuesto del proyecto", 1, null, null),
      eqn("Cámara de fermentación", "kW", 2, "otro", 0.4, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Vitrina refrigerada vertical", "kW", 0.35, "motor", 0.5, "Vitrinas refrigeradas del catálogo hosteleria10: 912 a 1.360 kWh/año por unidad; 0,35 kW es un valor típico para ~300 L", "supuesto: ciclo del compresor", 1, 24, 30),
      eqn("Iluminación LED", "kW", 0.4, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "taller_de_mecanica", nombre: "Taller de mecánica", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Elevador de 2 columnas (4 t)", "kW", 2.2, "motor", 0.1, "Elevador Corghi ERCO HC4002 SE: motor 2,2 kW (4 HP)", "supuesto: elevación de pocos minutos al día", 1, null, null),
      eqn("Compresor de aire", "kW", 2.2, "motor", 0.4, "Compresor de pistón 2,2 kW con tanque de 200 L (ABAC)", "supuesto del proyecto", 1, null, null),
      eqn("Soldadora 250 A", "kVA", 11.6, "otro", 0.2, "Soldadora MIG/TIG 250 A (Truper): 11,6 kVA, 220 V", "supuesto: tiempo de arco frente al tiempo de jornada", 1, null, null),
      eqn("Esmeril de banco 1/2 HP", "kW", 0.37, "motor", 0.3, "Esmeril de banco 6\" Truper: 1/2 HP (370 W), 220 V, 1,68 A", "supuesto del proyecto", 1, null, null),
      eqn("Pulidora angular 7\"", "kW", 2.2, "motor", 0.25, "Pulidora angular 7\" (Makita GA7020 y Truper 14012): 2.200 W", "supuesto del proyecto", 1, null, null),
      eqn("Iluminación LED", "kW", 0.3, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "carpinteria", nombre: "Carpintería", uso: "Industrial", horas: [10, 10], equipos: [
      eqn("Sierra circular de piso 10\" (3 HP)", "kW", 2.24, "motor", 0.4, "Sierra de piso Truper SME-10X-3: 3 HP (2.240 W), 220 V, 12,8 A", "supuesto: corte intermitente", 1, null, null),
      eqn("Cepilladora-regruesadora (3 HP)", "kW", 2.2, "motor", 0.4, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Lijadora de banda", "kW", 0.75, "motor", 0.4, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Aspiración de polvo (3 HP)", "kW", 2.2, "motor", 0.5, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto: trabaja junto con las máquinas", 1, null, null),
      eqn("Iluminación LED", "kW", 0.4, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "restaurante", nombre: "Restaurante", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Plancha eléctrica 600 mm", "kW", 4, "resistivo", 0.5, "Plancha eléctrica Fainca PLCE6100: 4 kW, 230 V", "supuesto: ciclo del termostato", 1, null, null),
      eqn("Freidora eléctrica 10 L", "kW", 9, "resistivo", 0.3, "Freidora eléctrica Lainox EFE 62110TP: 9 kW", "supuesto del proyecto", 1, null, null),
      eqn("Nevera bajomostrador 440 L", "kW", 0.3, "motor", 0.3, "Bajomostrador Electrolux Ecostore HP 440 L: 2,19 kWh/24 h (0,3 kW es mi estimación de la potencia eléctrica)", "2,19 kWh/24 h ÷ (0,3 kW × 24 h) = 0,30", 1, 24, 30),
      eqn("Congelador vertical", "kW", 0.46, "motor", 0.57, "Congelador vertical CVL070PO (hosteleria10): 460 W y 6,3 kWh/24 h", "6,3 kWh/24 h ÷ (0,46 kW × 24 h) = 0,57", 1, 24, 30),
      eqn("Licuadora industrial", "kW", 1.5, "motor", 0.2, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Campana extractora", "kW", 0.55, "motor", 0.8, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Iluminación LED", "kW", 0.4, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "peluqueria", nombre: "Peluquería", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Secador de cabello profesional", "kW", 2, "otro", 0.15, "Secador Philips HP4997/00: 2.000 W, 220-240 V", "supuesto: unos 10 min por servicio", 2, null, null),
      eqn("Plancha de cabello", "kW", 0.1, "resistivo", 0.3, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 2, null, null),
      eqn("Lavacabezas con calentador eléctrico", "kW", 4.5, "resistivo", 0.15, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto: uso por servicio", 1, null, null),
      eqn("Iluminación LED", "kW", 0.3, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "lavanderia", nombre: "Lavandería", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Lavadora industrial 20 kg · motor", "kW", 2.2, "motor", 0.5, "Lavadora extractora KS-W20 (20 kg): motor 2,2 kW", "supuesto del proyecto", 1, null, null),
      eqn("Lavadora · resistencia de calentamiento", "kW", 4.8, "otro", 0.3, "Lavadora Casfri CW-10 (10 kg): calefacción eléctrica 4,8 kW", "supuesto: agua caliente solo en parte de los ciclos", 1, null, null),
      eqn("Secadora industrial 20 kg", "kW", 10.2, "resistivo", 0.6, "Secadora KS-D20 (20 kg): calefacción eléctrica 10 kW + motor 0,2 kW", "supuesto: ciclo del termostato", 1, null, null),
      eqn("Plancha industrial", "kW", 1.8, "resistivo", 0.5, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Iluminación LED", "kW", 0.4, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "bodega", nombre: "Bodega", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Iluminación LED", "kW", 0.6, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Apilador eléctrico 1,5 t · motor de elevación", "kW", 3, "motor", 0.15, "Apilador EP ES15-15ES: motor de elevación 3 kW en régimen S3 15 %", "régimen S3 15 % de la ficha", 1, null, null),
      eqn("Carga de batería del apilador", "kW", 0.5, "otro", 0.6, "Batería 2×12 V/125 Ah ≈ 3 kWh por carga (ficha EP ES15-15ES); una carga por día", "3 kWh ÷ (0,5 kW × 10 h) = 0,6", 1, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 2, null, null)] },
    { id: "gimnasio", nombre: "Gimnasio", uso: "Comercial", horas: [10, 10], equipos: [
      eqn("Caminadora comercial 3 HP", "kW", 2.24, "motor", 0.4, "Caminadora Unifitness TZ PC: motor AC 3 HP, 220 V (otra de 3.000 W en ficha de Ripley)", "supuesto: uso intermitente", 3, null, null),
      eqn("Aire acondicionado 12.000 BTU", "kW", 1.09, "motor", 0.6, "Mini split LG SP122CM (12.000 BTU, 220 V): consumo 1.090 W", "supuesto: ciclo del compresor", 1, null, null),
      eqn("Iluminación LED", "kW", 0.8, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 4, null, null),
      eqn("Televisor o equipo de sonido", "kW", 0.3, "otro", 0.5, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "lavadero_de_carros", nombre: "Lavadero de carros", uso: "Comercial", horas: [12, 12], equipos: [
      eqn("Hidrolavadora 3 kW", "kW", 3, "motor", 0.5, "Hidrolavadora profesional BON-P-PW-E3.0KW: motor 3,0 kW (4 HP), 220 V", "supuesto: tiempo con el gatillo abierto", 1, null, null),
      eqn("Aspiradora industrial", "kW", 1.2, "motor", 0.3, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Compresor de aire", "kW", 2.2, "motor", 0.3, "Compresor de pistón 2,2 kW con tanque de 200 L (ABAC)", "supuesto del proyecto", 1, null, null),
      eqn("Bomba de agua (1 HP)", "kW", 0.75, "motor", 0.5, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Iluminación LED", "kW", 0.2, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "solo_iluminacion_vitrinas_y_ropa", nombre: "Solo iluminación, vitrinas y ropa", uso: "Comercial", horas: [8, 8], equipos: [
      eqn("Iluminación LED", "kW", 0.3, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Iluminación de vitrinas", "kW", 0.1, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "oficial_colegio", nombre: "Oficial · colegio", uso: "Oficial", horas: [8, 8], equipos: [
      eqn("Iluminación LED de aulas", "kW", 2, "resistivo", 0.8, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Computadores del aula de sistemas", "kW", 0.1, "otro", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 15, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 10, null, null),
      eqn("Bomba de agua (1 HP)", "kW", 0.75, "motor", 0.3, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)] },
    { id: "oficial_jardin_infantil", nombre: "Oficial · jardín infantil", uso: "Oficial", horas: [8, 8], equipos: [
      eqn("Iluminación LED", "kW", 0.8, "resistivo", 0.8, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Nevera", "kW", 0.1, "motor", 0.3, "Una nevera estándar gasta entre 0,6 y 1 kWh en 24 h (Beko); 0,1 kW × 0,3 × 24 h = 0,72 kWh", "supuesto: ciclo del compresor", 1, 24, 30),
      eqn("Microondas o licuadora", "kW", 1.2, "otro", 0.1, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Televisor o equipo de sonido", "kW", 0.15, "otro", 0.3, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 4, null, null)] },
    { id: "oficial_salon_comunal", nombre: "Oficial · salón comunal", uso: "Oficial", horas: [4, 4], equipos: [
      eqn("Iluminación LED", "kW", 0.6, "resistivo", 0.8, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Televisor o equipo de sonido", "kW", 0.3, "otro", 0.5, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null),
      eqn("Ventilador", "kW", 0.06, "motor", 0.6, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 4, null, null),
      eqn("Nevera", "kW", 0.1, "motor", 0.3, "Una nevera estándar gasta entre 0,6 y 1 kWh en 24 h (Beko)", "supuesto: ciclo del compresor", 1, 24, 30)] },
  ];
  const EXTRA = {
    "ornamentacion": [eqn("Esmeril de banco 1/2 HP", "kW", 0.37, "motor", 0.3, "Esmeril de banco 6\" Truper: 1/2 HP (370 W), 220 V, 1,68 A", "supuesto del proyecto", 1, null, null),
eqn("Sierra de corte de metal 16\"", "kW", 3, "motor", 0.2, "Sierra de corte 16\" Truper M-00610: 4 HP (3.000 W)", "supuesto: corte intermitente", 1, null, null),
eqn("Cizalla mecánica motorizada (3 HP)", "kW", 2.24, "motor", 0.2, "Cizalla JBS 1250/3: motor 3 HP (catálogo Interempresas)", "supuesto: corte intermitente", 1, null, null),
eqn("Taladro de columna (1 HP)", "kW", 0.75, "motor", 0.25, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, null, null)],
    "cuarto_frio": [eqn("Cutter industrial 40 L", "kW", 4.85, "motor", 0.2, "Cutter CUT-40: motor 6,5 HP, 220 V trifásico; 4 h al día", "supuesto: lotes de picado", 1, 4, null),
eqn("Embutidora hidráulica", "kW", 0.52, "motor", 0.4, "Embutidora OD15/VT (Trespade): motor 520 W, 380 V; 4 h al día", "supuesto del proyecto", 1, 4, null),
eqn("Selladora al vacío de cámara", "kW", 0.75, "otro", 0.3, "Envasadora Sammic Sensor 500: potencia total 750 W; 6 h al día", "supuesto del proyecto", 1, 6, null),
eqn("Iluminación LED", "kW", 0.3, "resistivo", 0.9, "valor típico de referencia (editable); falta confirmar con ficha técnica", "supuesto del proyecto", 1, 10, null)],
  };
  NUEVOS.forEach(c => CAT.push(c));
  Object.keys(EXTRA).forEach(id => { const c = CAT.find(x => x.id === id); if (c) c.equipos.push(...EXTRA[id]); });
  /* nevera y congelador de la tienda con refrigeración: 24 h al día, 30 días al mes (dicho por Heidi) */
  CAT.filter(c => c.id === 'tienda_con_ref').forEach(c => c.equipos.forEach(e => { if (/Vitrina refrigerada|Congelador/.test(e.nombre)) { e.horasEq = 24; e.diasEq = 30; } }));
  /* factor de utilización por uso (Heidi, 2026-12-16) */
  const FU_USO = { Residencial: 0.3, Comercial: 0.4, Industrial: 0.4, Oficial: 0.4 };
  /* horas de operación por tipo de negocio (dadas por Heidi, 2026-12-16); los de máquinas pendientes aún no son seleccionables */
  const HORAS = { 'Plastiquera': [18, 20], 'Cuarto frío': [24, 24], 'Ornamentación': [8, 10], 'Tienda con congeladores': [10, 10], 'Supermercado': [10, 10], 'Solo iluminación, vitrinas y ropa': [8, 8], 'Lavadero de carros': [12, 12], 'Panadería': [10, 10], 'Taller de mecánica': [10, 10], 'Carpintería': [10, 10], 'Restaurante': [10, 10], 'Peluquería': [10, 10], 'Lavandería': [10, 10], 'Bodega': [10, 10], 'Gimnasio': [10, 10] };
  const PIE_RECUPERACION = 'Recuperación proyectada: estimación por perfil estándar de la industria, calculada para priorizar el presupuesto de normalización; no corresponde a un cobro.';
  const api = { CAT, HORAS, FU_USO, PIE_RECUPERACION, nuevaZona: id => { const c = CAT.find(x => x.id === id); if (!c) return null; const h = Math.round((c.horas[0] + c.horas[1]) / 2); return { nombre: c.nombre, uso: c.uso, area: 0, metodo: 'equipos', densidadWm2: 0, fu: 1, horas: h, dias: 26, fp: 0.9, fsim: 1, equipos: c.equipos.map(e => ({ ...e, fu: FU_USO[c.uso] != null ? FU_USO[c.uso] : e.fu, fu_fuente: 'Factor de utilización por uso (Heidi, 16/12/2026)', horas: e.horasEq || h, dias: e.diasEq || 26 })) }; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSCAT = api;
})(typeof window !== 'undefined' ? window : globalThis);
