window.GS = window.GS || {};
/* catalogs.js · catálogos de GS DX y GS Asistente, ajustados a Bogotá */
(function (G) {
  const C = {};
  C.LOCALIDADES = ['Usaquén', 'Chapinero', 'Santa Fe', 'San Cristóbal', 'Usme', 'Tunjuelito', 'Bosa', 'Kennedy', 'Fontibón', 'Engativá', 'Suba', 'Barrios Unidos', 'Teusaquillo', 'Los Mártires', 'Antonio Nariño', 'Puente Aranda', 'La Candelaria', 'Rafael Uribe Uribe', 'Ciudad Bolívar', 'Sumapaz', 'Soacha'].sort((a, b) => a.localeCompare(b, 'es'));
  C.ZONAS = ['Urbana', 'Rural'];
  C.AREA_TYPES = ['Barrio', 'Sector', 'Vereda', 'UPZ', 'Urbanización', 'Otro'];

  /* ---- DX ---- */
  C.KVA = ['5', '10', '15', '25', '30', '45', '75', '112.5', '150', '225'];
  C.TIPO_NODO = ['Nodo BT', 'Nodo MT'];
  C.MATERIAL = ['Fibra de vidrio', 'Hormigón', 'Madera', 'Metálico'];
  C.TIPO_RED_BT = ['Abierta', 'Mixta', 'Trenzada'];
  const bt = ['8MX510KGF', '10MX510KGF', '10MX750KGF', '10MX1050KGF'];
  const mtF = ['12MX510KGF', '12MX750KGF', '12MX1050KGF', '14MX750KGF', '14MX1050KGF', '16MX750KGF', '16MX1050KGF'];
  const mtH = [...mtF, '14MX1350KGF', '16MX1350KGF'];
  C.CARACT = {
    'Nodo BT|Fibra de vidrio': bt, 'Nodo BT|Hormigón': bt, 'Nodo BT|Metálico': bt, 'Nodo BT|Madera': ['10M'],
    'Nodo MT|Fibra de vidrio': mtF, 'Nodo MT|Hormigón': mtH, 'Nodo MT|Metálico': mtH, 'Nodo MT|Madera': ['12M', '14M']
  };
  C.TIPO_ZONA = ['Rural', 'Urbana'];
  C.TIPO_MATERIAL = ['No perdurable', 'Perdurable'];
  C.TIPO_POBLACION = ['Discapacidad auditiva', 'Discapacidad auditiva/Mudez', 'Discapacidad sensorial (Mudez)', 'Habitante regular', 'Persona con diabetes', 'Persona oxigeno-dependiente', 'Persona tecnodependiente', 'Tercera edad con asistencia de adulto', 'Tercera edad sin asistencia de adulto'];
  C.UNC_ESTADO = ['Normalizado - requiere solo medidor', 'Requiere obra externa completa', 'Requiere obra externa parcial', 'Requiere obra interna completa', 'Requiere obra interna parcial', 'Requiere obras interna/externa completas', 'Requiere obras interna/externa parciales', 'Pendiente por inspección'];
  C.DOC_PROP = ['Certificado de libertad y tradición', 'Contrato de donación', 'Contrato de permuta', 'Contrato de sesión de bien inmueble', 'Contrato o promesa de compraventa', 'Declaración con fines extraprocesales', 'Declaración extrajuicio', 'Declaración juramentada', 'Declaración juramentada extraprocesal', 'Escritura pública', 'Matrícula inmobiliaria', 'No entrega documento', 'Sana posesión emitida por autoridad local'];
  /* casillas del UNC: [clave de registro, etiqueta, texto en observación, grupo] */
  C.UNC_DOCS = [['E1', 'Formato E1 Solicitud', 'FORMATO DE SOLICITUD E1'], ['AR', 'Aceptación de requisitos', 'ACEPTACIÓN DE REQUISITOS'], ['DJ', 'Declaración juramentada', 'DECLARACIÓN JURAMENTADA'], ['E6', 'Formato E6 RT', 'RECIBO TÉCNICO E6'], ['ECPart', 'EC Particular', 'ESQUEMA CONSTRUCTIVO PARTICULAR'], ['DocElectricista', 'Documentos electricista', 'DOCUMENTACIÓN DEL ELECTRICISTA'], ['RETIE', 'Declaración RETIE', 'DECLARACIÓN RETIE'], ['ECInmel', 'EC Inmel', 'ESQUEMA CONSTRUCTIVO INMEL']];
  C.PREDIO_CON = ['Predio en construcción, inhabitable - con servicio directo', 'Predio habitable con servicio directo - No se halla quien atienda', 'Predio habitado - Con servicio directo', 'Predio habitado, con servicio directo - Usuario no quiere ser vinculado al proceso'];
  C.PREDIO_SIN = ['Lote baldío', 'Predio en construcción, inhabitable - sin servicio directo', 'Predio habitable sin servicio directo - No se halla quien atienda', 'Predio habitado - Sin servicio directo', 'Predio habitado, sin servicio directo - Usuario no quiere ser vinculado al proceso'];
  /* registros guardados con las opciones anteriores */
  const PREDIO_ANTES = { 'Lote baldío, sin construcción': C.PREDIO_SIN[0], 'Predio en construcción, inhabitable – sin servicio directo': C.PREDIO_SIN[1], 'Predio en construcción, inhabitable – con servicio directo': C.PREDIO_CON[0], 'Predio habitable - No se halla quien atienda': C.PREDIO_CON[1], 'Predio habitado, usuario no quiere ser vinculado al proceso': C.PREDIO_CON[3] };
  C.predioActual = x => { const t = x.EstadoPredio || x.Motivo || x.Estado || ''; return PREDIO_ANTES[t] || t; };
  C.servicioDirecto = x => { const t = C.predioActual(x); return C.PREDIO_CON.includes(t) ? 'SÍ' : C.PREDIO_SIN.includes(t) ? 'NO' : ''; };
  C.pideDatos = t => [C.PREDIO_CON[2], C.PREDIO_SIN[3], 'Predio habitable ocupado'].includes(t);
  /* hoja del Excel y campos que no se habilitan según el estado del predio */
  C.grupoPredio = x => { const t = C.predioActual(x); if (t === C.PREDIO_SIN[0]) return 'baldio'; if ([C.PREDIO_CON[0], C.PREDIO_CON[1], C.PREDIO_CON[3]].includes(t)) return 'susp'; if ([C.PREDIO_SIN[1], C.PREDIO_SIN[2], C.PREDIO_SIN[4]].includes(t)) return 'seg'; return 'unc'; };
  C.camposPredio = t => { const g = C.grupoPredio({ EstadoPredio: t }), noQuiere = t === C.PREDIO_CON[3] || t === C.PREDIO_SIN[4]; return { poblacion: g === 'unc', documento: g === 'unc', norma: g === 'unc' || noQuiere }; };
  C.UNC_REQ = [['Medidor', 'Medidor', 'MEDIDOR'], ['AmpliacionRedes', 'Requiere ampliación/remodelación de redes', 'AMPLIACIÓN DE REDES'], ['RequiereMuro', 'Requiere construir muro', 'CONSTRUCCIÓN DE MURO'], ['RequiereArriostre', 'Requiere uso de arriostre', 'USO DE ARRIOSTRE'], ['Acometida', 'Acometida', 'ACOMETIDA'], ['Ducto', 'Ducto 1 pulgada galv.', 'DUCTO GALVANIZADO DE 1 PULGADA'], ['Celda', 'Celda', 'CELDA'], ['Interruptor', 'Interruptor', 'INTERRUPTOR'], ['SPT', 'SPT (tierra)', 'SISTEMA DE PUESTA A TIERRA'], ['InstalacionInterna', 'Instalación interna', 'INSTALACIÓN INTERNA']];
  C.MARCAS = ['@METER', 'ABB', 'ACTARIS', 'AEG', 'ALDANA', 'Car-1', 'CDM', 'CHINT', 'COMCORE', 'COMPLANT', 'ELGAMA', 'ELSTER', 'ENEL', 'ESTROM', 'GALILEO', 'GAUGETECH', 'GOMELONG', 'HEXCELL', 'HEXING', 'HIKING', 'HOLLEY', 'INHEMETER', 'ISKRA', 'ITRON', 'KRIZIK', 'LANDIS', 'METCOM', 'MICROSTAR', 'NANSEN', 'NINGBO', 'OSAKI', 'PAFAL', 'SCHLUMBERGER', 'SCORPION', 'SIEMENS', 'SKAITEKS', 'SUMMETER', 'SUNRISE', 'TECUN', 'TR-CEICA/ME-WINSKY', 'WASION', 'WINSKY'];
  C.FASES = ['Monofásico', 'Bifásico', 'Trifásico'];
  C.MEDIDOR_BUENO = 'Medidor en buen estado';
  C.MEDIDOR_ESTADOS = ['CC sin sellos/dañados', 'CM sin sellos/dañados', 'Disco frenado', 'Disco fuera de posición', 'Display apagado', 'LEDs no funcionan', 'Medidor con objeto extraño en mecanismo', 'Medidor en buen estado', 'Medidor perforado', 'Medidor puenteado', 'Predio con servicio directo', 'TP sin sellos/dañados', 'Visor opaco/requiere cambio'];
  /* estado de la estructura (lista de la app de alumbrado): selección múltiple que llena la observación */
  C.EST_SIN = 'Sin novedades visibles';
  C.EST_CD = ["Fuga visible de aceite del transformador", "Cuba del transformador con corrosión visible", "Aislador o boquilla del transformador fisurado, roto o desprendido", "Borne o conexión del transformador con signos visibles de sobrecalentamiento", "Sin sistema de puesta a tierra", "Sistema de puesta a tierra mal instalado o con conexión deficiente", "Conductor de puesta a tierra interrumpido, suelto o desprendido", "DPS ausente", "DPS en mal estado", "Cortacircuito sin portafusible", "Portafusible en mal estado", "Cortacircuito o elemento de protección con daño visible"];
  C.EST_COMUN = ["Inclinación visible respecto a la vertical", "Base con socavación visible", "Base con pérdida de material", "Empotramiento visiblemente deficiente", "Movimiento visible en la base de la estructura"];
  C.EST_MAT = {"Hormigón": ["Fisuras longitudinales visibles", "Fisuras transversales visibles", "Fisuras múltiples en el cuerpo del poste", "Descascaramiento del recubrimiento de hormigón", "Pérdida localizada de sección de hormigón", "Acero de refuerzo expuesto", "Acero de refuerzo con corrosión visible", "Fractura parcial del cuerpo del poste", "Rotura estructural visible"], "Metálico": ["Corrosión superficial", "Corrosión generalizada", "Corrosión avanzada con pérdida visible de material", "Perforación por corrosión", "Pérdida visible de sección metálica", "Deformación del cuerpo de la estructura", "Fisura en elemento metálico", "Rotura parcial del elemento metálico"], "Madera": ["Pudrición superficial", "Pudrición profunda visible", "Pérdida visible de sección de madera", "Fisura longitudinal", "Fisura transversal", "Fisuras múltiples", "Fractura parcial de la estructura", "Rotura visible del cuerpo del poste", "Perforaciones asociadas a ataque de insectos", "Galerías visibles en la madera"], "Fibra de vidrio": ["Fisura visible en la superficie", "Delaminación visible", "Fibras expuestas", "Desprendimiento de capas superficiales", "Rotura parcial", "Pérdida visible de material", "Deformación permanente del cuerpo de la estructura", "Aplastamiento localizado"]};
  C.EST_PROTEC = /DPS|cortacircuito|portafusible|protecci/i;
  C.USOS = ['Comercial', 'Industrial', 'Oficial', 'Residencial'];
  C.USOS_OPC = C.USOS.concat('Mixto');
  C.usoPct = r => C.USOS.map(u => [u, parseFloat(String((r || {})['UsoPct_' + u] || '').replace(',', '.')) || 0]).filter(x => x[1] > 0);
  C.usoDetalle = r => C.usoPct(r).map(([u, n]) => u + ' ' + n + '%').join('; ');
  C.usoLista = r => (r && r.Uso === 'Mixto') ? C.usoPct(r).map(x => x[0]) : String((r || {}).Uso || '').split('; ').filter(Boolean);
  C.usoTexto = r => (r && r.Uso === 'Mixto') ? 'Mixto (' + (C.usoDetalle(r) || 'sin porcentajes') + ')' : ((r || {}).Uso || '');
  C.MACRO_BUENO = 'Macromedidor en buen estado';
  C.MACRO_ESTADOS = ['Sin antena', 'Bajantes desconectados de los bornes', 'Bajantes fuera de los TC\'s', 'Bajantes recalentados', 'Cable multiconductor ausente', 'Caja abierta', 'Caja del macromedidor descolgada', 'Equipo sin conexión al sistema de puesta a tierra', 'Macromedidor en buen estado', 'Macromedidor instalado a más de 2 m de altura', 'Sin TC\'s', 'Visor opaco', 'Visor roto / Sin visor'];
  C.SUSP_MOTIVO = ['Riesgo eléctrico - No se halla quien atienda', 'Usuario se niega a ser vinculado al proceso de legalización'];
  C.BALDIO_ESTADO = ['LOTE BALDÍO, SIN CONSTRUCCIÓN', 'PREDIO EN CONSTRUCCIÓN, INHABITABLE – SIN SERVICIO DIRECTO', 'PREDIO EN CONSTRUCCIÓN, INHABITABLE – CON SERVICIO DIRECTO'];

  /* ---- Asistente ---- */
  C.CD_PROPIEDAD = ['ENEL', 'Comunidad', 'Particular', 'No determinada'];
  C.techGroups = {
    mt: { title: 'Tipo de red MT', items: ['MT abierta', 'MT compacta', 'MT subterránea'] },
    bt: { title: 'Tipo de red BT', items: ['BT abierta', 'BT trenzada', 'BT preensamblada', 'BT subterránea', 'No visible', 'No aplica'] },
    equipment: { title: 'Equipos identificados', items: ['Banco de condensadores', 'Ninguno', 'Reconectador', 'Regulador de tensión', 'Seccionador'] },
    networkState: { title: 'Estado de redes', items: ['Buen estado general', 'Condición operativa adecuada', 'Requiere mantenimiento preventivo', 'Requiere mantenimiento correctivo', 'Conductores deteriorados', 'Empalmes visibles', 'Empalmes artesanales', 'Flecha excesiva', 'Baja altura', 'Vegetación cercana', 'Cruce por predios privados', 'Cruce de vía pública', 'Riesgo de contacto', 'Red improvisada', 'Red normalizada', 'Red parcialmente normalizada'] },
    poleType: { title: 'Tipo de postería', items: ['Hormigón', 'Madera', 'Metálica', 'Fibra de vidrio', 'No visible'] },
    poleState: { title: 'Estado de postes', items: ['Buen estado', 'Inclinados', 'Fisuras', 'Corrosión', 'Pudrición', 'Base socavada', 'Cimentación expuesta', 'Riostras deficientes', 'Altura insuficiente', 'Requiere reemplazo', 'Sobrecarga de herrajes'] },
    transformerState: { title: 'Estado del transformador', items: ['Buen estado visual', 'Identificación legible', 'Placa ilegible', 'Fugas de aceite', 'Corrosión', 'Ruido anormal', 'Sobrecarga aparente', 'Puesta a tierra visible', 'Sin puesta a tierra visible', 'Requiere inspección especializada'] },
    construction: { title: 'Condición constructiva', items: ['Infraestructura comunitaria', 'Infraestructura particular', 'Construcción normalizada', 'Construcción parcialmente normalizada', 'Construcción artesanal'] },
    coverage: { title: 'Cobertura y necesidad técnica', items: ['Cobertura adecuada', 'Requiere extensión BT', 'Requiere nuevo transformador', 'Requiere aumento de capacidad', 'Requiere reubicación', 'Requiere normalización', 'Requiere replanteo', 'Requiere poda', 'Requiere mantenimiento', 'No aplica'] }
  };
  C.territoryGroups = {
    community: { title: 'Características de la comunidad', items: ['Comunidad campesina', 'Comunidad indígena', 'Comunidad afrodescendiente', 'Población migrante', 'Víctimas del conflicto', 'Comunidad organizada', 'JAC activa', 'Crecimiento reciente', 'Alta densificación', 'Vivienda dispersa'] },
    priority: { title: 'Población prioritaria', items: ['Usuarios tecnodependientes', 'Personas con discapacidad', 'Personas mayores', 'Niños, niñas y adolescentes', 'Mujeres cabeza de hogar', 'Población con tratamiento médico permanente'] },
    property: { title: 'Condición predial', items: ['Propiedad privada', 'Posesión', 'Invasión / ocupación informal', 'Bien fiscal', 'Zona de protección', 'Reserva ambiental', 'Sin información'] },
    risks: { title: 'Riesgos no eléctricos', items: ['Remoción en masa', 'Inundación', 'Riesgo geológico', 'Erosión', 'Caída de rocas', 'Riesgo biológico', 'Riesgo locativo', 'Orden público'] },
    access: { title: 'Tipo de acceso', items: ['Vía pavimentada', 'Placa huella', 'Vía en afirmado', 'Vía destapada', 'Camino veredal', 'Sendero peatonal', 'Acceso solo en moto', 'Acceso solo a pie', 'Sin acceso vehicular directo'] },
    road: { title: 'Estado de las vías', items: ['Buen estado', 'Transitable con precaución', 'Presencia de barro', 'Superficie deslizante', 'Mucha piedra', 'Huecos', 'Pérdida de banca', 'Pendiente pronunciada', 'Curvas cerradas', 'Paso angosto', 'Cruce de quebrada', 'Dificultad en temporada de lluvias', 'Ingreso difícil para vehículos pesados'] }
  };
  C.managementTopics = ['Alcance de la visita', 'Norma técnica', 'Redes internas', 'Redes externas', 'Tipos de predios susceptibles de normalización', 'Proceso previo de Redes', 'Etapas del proceso de normalización', 'Gestión documental futura', 'Responsabilidades de la comunidad', 'Atención de inquietudes'];
  C.RESPONSABLES = ['ENEL', 'Redes', 'Gestión Social', 'APPLUS+', 'Comunidad', 'Usuario', 'Otro'];
  C.PEND_ESTADOS = ['Abierto', 'En gestión', 'En espera', 'Cumplido', 'Cerrado'];
  C.glossary = {
    'UNC': 'Usuario No Cliente: predio que requiere o recibe el servicio de energía, pero no cuenta con una cuenta comercial activa asociada.',
    'BT': 'Baja Tensión: red destinada a la distribución final de energía hacia los usuarios.',
    'MT': 'Media Tensión: red que alimenta los transformadores de distribución.',
    'CD': 'Centro de Distribución: transformador y la infraestructura inmediata que soporta el tendido de red BT asociado.',
    'Servicio directo': 'Conexión al servicio de energía sin medición comercial normalizada.',
    'Placa huella': 'Estructura de concreto utilizada para mejorar la transitabilidad en vías rurales.',
    'Red artesanal': 'Infraestructura construida mediante soluciones improvisadas o sin evidencia de cumplimiento de criterios técnicos aplicables.',
    'Tecnodependiente': 'Persona que requiere equipos eléctricos de soporte para mantener funciones vitales o su tratamiento médico.',
    'Favorable': 'Clasificación aplicable únicamente a infraestructura ENEL que presenta condiciones técnicas adecuadas y sin requerimientos relevantes.',
    'Medio': 'Clasificación para infraestructura que requiere seguimiento o intervenciones puntuales; es el máximo estado para CD comunitarios o particulares.',
    'Crítico': 'Clasificación para infraestructura con riesgos, deterioro o limitaciones que requieren intervención prioritaria.'
  };
  C.HALLAZGO_CATS = ['Acceso y movilidad', 'Predial', 'Ambiental / Riesgo no eléctrico', 'Institucional', 'Documental', 'Social / Población prioritaria', 'Social / Comunitario', 'Infraestructura eléctrica', 'Seguridad / Orden público'];
  G.C = C;
})(window.GS);
