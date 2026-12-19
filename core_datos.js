// ============================================================================
// CORE_DATOS.JS - Escuela y Biblioteca de Abdominales y Core (De Aprendiz a Maestro)
// 100% Sin material por defecto, con campo "equipo" preparado para futuro material.
// Referencias: Dorado et al. (Paidotribo), M. Geary, G. Steinburg, S. McGill y tus láminas.
// ============================================================================

const CORE_CAPAS_ANATOMIA = {
  transverso: {
    titulo: '🛡️ Capa Profunda: Transverso del Abdomen',
    funcion: 'Es tu cinturón natural de 360°. No dobla la columna: comprime las vísceras, estabiliza las vértebras lumbares y estrecha la cintura.',
    comoSentirlo: 'Suelta aire despacio y tensa suavemente el abdomen alrededor de toda la cintura como si fueras a recibir un toque suave en la barriga (bracing), sin hundir el pecho ni aguantar la respiración.',
    ejerciciosClave: 'Dead Bug, Plancha RKC, Vacío abdominal (Stomach Vacuum), Bird Dog.'
  },
  oblicuos: {
    titulo: '🔄 Capas Laterales: Oblicuo Interno y Externo',
    funcion: 'Fibras en diagonal que forman una «X» protectora. Controlan la rotación del tronco, impiden que te dobles de lado (anti-inclinación) y ayudan a llevar la pelvis a retroversión.',
    comoSentirlo: 'Imagina doblar una hoja de papel llevando un hombro hacia la cadera contraria (nunca tirando del codo ni del cuello), o resistiendo la gravedad en una plancha lateral.',
    ejerciciosClave: 'Plancha lateral, Side Plank Hip Dip, Plancha con toque de hombros, Crunch oblicuo lento.'
  },
  recto: {
    titulo: '🧱 Capa Frontal: Recto Mayor del Abdomen',
    funcion: 'Es un ÚNICO músculo largo (del esternón al pubis) que forma el «six-pack». Acerca las costillas a la pelvis (flexión) y lleva el pubis hacia el ombligo (retroversión pélvica).',
    comoSentirlo: 'Aunque no se puede aislar del todo «arriba» y «abajo», al enrollar la pelvis (retroversión) enfatizas la parte inferior, y al despegar solo escápulas (~30°) enfatizas la superior.',
    ejerciciosClave: 'McGill Curl-Up, Hollow Hold, Reverse Crunch (retroversión), Curl corto controlado.'
  },
  equilibrio: {
    titulo: '⚖️ El Equipo Invisible: Psoas, Lumbares y Glúteos',
    funcion: 'El «Síndrome Cruzado Pélvico»: pasar horas sentado acorta el psoas y tensa la lumbar, mientras debilita abdominales y glúteos. Eso arquea la espalda baja (anteversión).',
    comoSentirlo: 'Si al hacer abdominales se despega tu lumbar del suelo, está tirando el psoas, no tu abdomen. Fortalece abdomen + glúteo y aprende a mantener la pelvis neutra o en ligera retroversión.',
    ejerciciosClave: 'Puente de glúteo, Bird Dog, Dead Bug con lumbar pegada, Plancha con glúteos apretados.'
  }
};

const CORE_TEORIA = [
  {
    id: 'ct-funciones',
    icono: '🎯',
    titulo: 'Los 4 trabajos reales del Core (mucho más que hacer crunches)',
    resumen: 'La misión principal del core no es doblar la columna, sino ESTABILIZARLA y transmitir fuerza.',
    contenido:
      '1. Anti-extensión: impedir que la espalda baja se arquee cuando tus brazos o piernas se alejan (ej. Plancha, Dead Bug, Hollow Hold).\n' +
      '2. Anti-rotación: evitar que tu cadera o tronco giren cuando pierdes un apoyo o recibes empuje (ej. Bird Dog, Plancha con toque de hombros).\n' +
      '3. Anti-inclinación lateral: resistir que el tronco se doble hacia un costado (ej. Plancha lateral, Plancha estrella).\n' +
      '4. Flexión y Retroversión controlada: acercar costillas y pubis sin tirones ni dolor lumbar (ej. Reverse Crunch, McGill Curl-Up).\n\n' +
      'Regla de maestro: dedica ~75% de tu tiempo a estabilidad (los «anti») y ~25% a flexión/rotación controlada.'
  },
  {
    id: 'ct-bracing',
    icono: '🌬️',
    titulo: 'Bracing (Bloqueo) vs. Vacío / Hipopresivos: ¿cuándo usar cada uno?',
    resumen: 'No son enemigos: se complementan si sabes cuándo usar cada herramienta.',
    contenido:
      '• Bracing (Bloqueo 360°): consiste en crear firmeza alrededor de toda la cintura (delante, lados y espalda) mientras sigues respirando corto por la nariz/boca. Es lo que necesitas en planchas, sentadillas, peso muerto o lucha (BJJ) para blindar la columna.\n' +
      '• Vacío abdominal / Hipopresivos: reduce la presión interna (succión) para reprogramar el tono de reposo de la faja y el suelo pélvico. Ideal en sesiones aparte o al final para descargar.\n\n' +
      'Regla práctica: nunca aguantes la respiración a lo bruto en una plancha; mantén el abdomen firme y respira fluido.'
  },
  {
    id: 'ct-semaforo',
    icono: '🚦',
    titulo: 'Semáforo de Seguridad (lo que SÍ y lo que NO hacer)',
    resumen: 'Basado en estudios biomecánicos de presión discal (Dorado et al., Geary y McGill).',
    contenido:
      '🟢 LUZ VERDE (Prioriza):\n' +
      '• Planchas cortas e intensas (calidad > tiempo eterno).\n' +
      '• Ejercicios de suelo con lumbar controlada (Dead Bug, Bird Dog, McGill Curl-Up).\n' +
      '• Retroversión pélvica suave sin balancear las piernas.\n\n' +
      '🔴 LUZ ROJA (Evita o revisa técnica):\n' +
      '• Sit-ups completos con pies enganchados (disparan la tensión del psoas y la presión en discos L3-L4).\n' +
      '• Bajar piernas totalmente rectas dejando que se arquee la espalda baja.\n' +
      '• Tirar de la nuca con las manos entrelazadas cerrando los codos.\n' +
      '• Giros rápidos de torso con palo o inercia brusca.'
  },
  {
    id: 'ct-dosis',
    icono: '⏱️',
    titulo: '¿Cuánto entrenar y cuándo se ven los abdominales?',
    resumen: '5 a 12 minutos bien hechos, 2-4 veces/semana, valen más que 300 crunches diarios.',
    contenido:
      '• Duración y frecuencia: 2 a 4 sesiones por semana de 6–12 minutos son suficientes. Si haces fuerza pesada (sentadilla/peso muerto), haz el core AL FINAL para no fatigar los estabilizadores antes de levantar peso (o haz una activación suave de 3 min como calentamiento).\n' +
      '• Progresión inteligente: cuando aguantes 45-60s perfectos en una plancha, no busques estar 5 minutos; pasa a una palanca más difícil (menos apoyos o más extensión).\n' +
      '• Visibilidad: el entrenamiento construye un core fuerte, sano y funcional; que se marque el «six-pack» depende sobre todo del porcentaje de grasa corporal (alimentación + fuerza global).'
  }
];

const CORE_QUIZ = [
  {
    pregunta: '1. ¿Cuál es la función PRINCIPAL del core para proteger tu espalda en el día a día y el deporte?',
    opciones: [
      'Hacer cientos de flexiones de columna (crunches) lo más rápido posible',
      'Estabilizar la columna resistiendo arqueos, giros e inclinaciones no deseadas',
      'Quemar la grasa localizada únicamente de la barriga'
    ],
    correcta: 1,
    explicacion: '¡Exacto! El core actúa como un puente rígido que protege la columna y transmite fuerza entre piernas y brazos.'
  },
  {
    pregunta: '2. Al hacer un ejercicio tumbado boca arriba (como Dead Bug o bajar piernas), ¿qué señal te indica que debes parar o acortar el recorrido?',
    opciones: [
      'Que notas tensión en los abdominales',
      'Que tu espalda baja (lumbar) se despega y se arquea del suelo',
      'Que respiras suavemente durante el movimiento'
    ],
    correcta: 1,
    explicacion: 'Correcto: si la lumbar se arquea, el psoas ha tomado el control y tus discos lumbares reciben compresión.'
  },
  {
    pregunta: '3. ¿Por qué los libros biomecánicos desaconsejan enganchar los pies al hacer abdominales clásicos (sit-ups)?',
    opciones: [
      'Porque activa en exceso los flexores de cadera (psoas) y dispara la presión lumbar',
      'Porque trabaja demasiado el transverso',
      'Porque los pies se cansan antes'
    ],
    correcta: 0,
    explicacion: 'Nivel maestro: fijar los pies convierte el ejercicio en un tirón del psoas con riesgo de hiperextensión lumbar.'
  },
  {
    pregunta: '4. ¿Cuáles son los «Big 3» (los 3 grandes) de Stuart McGill para blindar la espalda?',
    opciones: [
      'Sit-up, tijeras rápidas y giros con palo',
      'McGill Curl-Up, Plancha Lateral (Side Plank) y Bird Dog',
      'Burpees, Mountain Climbers y V-ups'
    ],
    correcta: 1,
    explicacion: '¡Clavado! Entrenan la cara anterior, los laterales y la cadena posterior manteniendo la columna neutra.'
  },
  {
    pregunta: '5. Si ya aguantas 60 segundos perfectos en una plancha de antebrazos, ¿qué es mejor hacer?',
    opciones: [
      'Intentar llegar a 5 minutos seguidos aunque tiemble la lumbar',
      'Aumentar la dificultad (tensión RKC, palanca más larga o quitar un apoyo)',
      'Dejar de entrenar el core'
    ],
    correcta: 1,
    explicacion: 'Exacto: en core, la calidad y la progresión mecánica siempre ganan al tiempo infinito.'
  }
];

// ============================================================================
// BIBLIOTECA DE 24 EJERCICIOS SIN MATERIAL (Con nombre de búsqueda para foto/GIF)
// Campo "equipo" preparado para futuras ampliaciones ('Pelota suiza', 'Mancuernas', 'Barra', 'TRX', 'Rueda')
// ============================================================================
const CORE_EJERCICIOS_BASE = [
  // --- 1. TRANSVERSO Y CONTROL PROFUNDO ---
  {
    id: 'core-deadbug',
    nombre: 'Bicho Muerto (Dead Bug)',
    buscarFoto: 'Dead Bug core exercise',
    zona: 'Transverso',
    funcion: 'Anti-extensión',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 35,
    repsDefecto: 8,
    img1: './assets/core/dead-bug-1.jpg',
    img2: './assets/core/dead-bug-2.jpg',
    comoHacerlo: 'Tumbado boca arriba, rodillas a 90° sobre las caderas y brazos al techo. Extiende lentamente brazo derecho atrás y pierna izquierda al frente manteniendo la lumbar pegada al suelo.',
    errores: 'Dejar que se haga un hueco debajo de la lumbar o mover las extremidades demasiado rápido.',
    respiracion: 'Exhala despacio mientras extiendes brazo y pierna; inhala al volver al centro.',
    progresion: 'Más fácil: mueve solo las piernas. Más difícil: extiende piernas más cerca del suelo con pausa de 2s.'
  },
  {
    id: 'core-vacuum',
    nombre: 'Vacío Abdominal (Stomach Vacuum)',
    buscarFoto: 'Stomach Vacuum exercise transverse abdominis',
    zona: 'Transverso',
    funcion: 'Estabilidad',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 20,
    repsDefecto: 5,
    img1: './assets/core/stomach-vacuum-1.jpg',
    img2: './assets/core/stomach-vacuum-2.jpg',
    comoHacerlo: 'En cuadrupedia o tumbado con rodillas dobladas, suelta todo el aire y recoge suavemente el ombligo hacia la columna activando el transverso sin encoger los hombros.',
    errores: 'Redondear la espalda o apretar la garganta en tensión.',
    respiracion: 'Exhala por completo, mantén 10-20s haciendo respiraciones nasales muy cortitas (o en apnea suave).',
    progresion: 'Empieza tumbado boca arriba → cuadrupedia → sentado → de pie.'
  },
  {
    id: 'core-bear-plank',
    nombre: 'Plancha de Oso (Bear Plank)',
    buscarFoto: 'Bear Plank hold exercise',
    zona: 'Transverso',
    funcion: 'Anti-extensión',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 30,
    repsDefecto: 1,
    img1: './assets/core/bear-plank-1.jpg',
    img2: './assets/core/bear-plank-2.jpg',
    comoHacerlo: 'A cuatro patas (manos bajo hombros, rodillas bajo caderas). Apoya puntas de los pies y despega las rodillas solo 2-3 cm del suelo manteniendo la espalda plana como una mesa.',
    errores: 'Subir demasiado las caderas o dejar caer la cabeza.',
    respiracion: 'Respiración nasal fluida manteniendo las costillas cerradas.',
    progresion: 'Más difícil: despega una mano o avanza caminando despacio (Bear Crawl).'
  },
  {
    id: 'core-plank',
    nombre: 'Plancha de Antebrazos (Elbow Plank)',
    buscarFoto: 'Forearm Plank proper form exercise',
    zona: 'Core Global',
    funcion: 'Anti-extensión',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 30,
    repsDefecto: 1,
    img1: './assets/core/elbow-plank-1.jpg',
    img2: './assets/core/elbow-plank-2.jpg',
    comoHacerlo: 'Codos justo debajo de los hombros, cuerpo recto de cabeza a talones. Aprieta glúteos, mete ligeramente la pelvis (retroversión) y empuja el suelo con los antebrazos.',
    errores: 'Hundir la zona lumbar (forma de banana) o subir el glúteo en pico.',
    respiracion: 'Respira corto y controlado manteniendo el abdomen duro 360° (bracing).',
    progresion: 'Más fácil: rodillas apoyadas. Más difícil: Plancha RKC (tira imaginariamente de codos hacia pies).'
  },
  {
    id: 'core-plank-rkc',
    nombre: 'Plancha RKC / Mecedora (Body Saw)',
    buscarFoto: 'Body Saw Plank RKC exercise',
    zona: 'Core Global',
    funcion: 'Anti-extensión',
    nivel: '3 - Maestro',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 25,
    repsDefecto: 10,
    img1: './assets/core/body-saw-plank-1.jpg',
    img2: './assets/core/body-saw-plank-2.jpg',
    comoHacerlo: 'En plancha de antebrazos, aprieta puños, glúteos y cuádriceps al máximo. Para la versión Mecedora (Body Saw), desplaza el cuerpo suavemente hacia atrás y adelante con los tobillos.',
    errores: 'Perder la retroversión pélvica cuando el cuerpo va hacia atrás.',
    respiracion: 'Exhalaciones cortas y enérgicas («tss-tss») manteniendo la tensión.',
    progresion: 'Empieza con 15s de tensión máxima antes de añadir el balanceo.'
  },
  {
    id: 'core-hollow-hold',
    nombre: 'Posición Hueca (Hollow Body Hold)',
    buscarFoto: 'Hollow Body Hold gymnastics core exercise',
    zona: 'Core Global',
    funcion: 'Anti-extensión',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 25,
    repsDefecto: 1,
    img1: './assets/core/hollow-hold-1.jpg',
    img2: './assets/core/hollow-hold-2.jpg',
    comoHacerlo: 'Tumbado boca arriba, aplasta la lumbar contra el suelo. Despega escápulas y piernas estiradas unos centímetros manteniendo el cuerpo como un plátano compacto.',
    errores: 'Si se despega la lumbar del suelo, dobla rodillas o sube más las piernas.',
    respiracion: 'Respiración torácica controlada sin soltar el bloqueo abdominal.',
    progresion: 'Nivel 1: rodillas dobladas (Tuck Hollow). Nivel 2: una pierna estirada. Nivel 3: brazos atrás y Hollow Rock.'
  },
  {
    id: 'core-hollow-rock',
    nombre: 'Balanceo Hueco (Hollow Rock)',
    buscarFoto: 'Hollow Body Rock exercise',
    zona: 'Core Global',
    funcion: 'Anti-extensión',
    nivel: '3 - Maestro',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 25,
    repsDefecto: 12,
    img1: './assets/core/hollow-rock-1.jpg',
    img2: './assets/core/hollow-rock-2.jpg',
    comoHacerlo: 'Desde Hollow Body Hold, balancéate suavemente adelante y atrás manteniendo la forma rígida como una mecedora sin flexionar cadera ni dar tirones.',
    errores: 'Patear con las piernas para coger impulso o golpear el suelo con la lumbar.',
    respiracion: 'Constante y rítmica acompañando el balanceo.',
    progresion: 'Domina primero 35s limpios de Hollow Hold estático.'
  },

  // --- 2. OBLICUOS, ANTI-INCLINACIÓN Y ANTI-ROTACIÓN ---
  {
    id: 'core-sideplank',
    nombre: 'Plancha Lateral (Side Plank)',
    buscarFoto: 'Side Plank core exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-inclinación',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 25,
    repsDefecto: 1,
    img1: './assets/core/side-plank-1.jpg',
    img2: './assets/core/side-plank-2.jpg',
    comoHacerlo: 'De lado, codo bajo el hombro y piernas extendidas (o rodillas dobladas para iniciar). Eleva la cadera formando una línea recta de cabeza a tobillos sin rotar hacia delante.',
    errores: 'Dejar caer la cadera hacia el suelo o encoger el hombro de apoyo.',
    respiracion: 'Respira calmado manteniendo costillas y pelvis alineadas.',
    progresion: 'Nivel 1: rodillas apoyadas. Nivel 2: pies en tijera. Nivel 3: pies apilados o pierna arriba (Star Plank).'
  },
  {
    id: 'core-sideplank-dip',
    nombre: 'Plancha Lateral con Bajada (Side Plank Hip Dip)',
    buscarFoto: 'Side Plank Hip Dip exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-inclinación',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 30,
    repsDefecto: 10,
    img1: './assets/core/side-plank-dip-1.jpg',
    img2: './assets/core/side-plank-dip-2.jpg',
    comoHacerlo: 'Desde plancha lateral, desciende la cadera con control hasta casi rozar el suelo y vuelve a empujar arriba apretando el oblicuo inferior.',
    errores: 'Dejar caer la cadera de golpe o girar el pecho hacia el suelo.',
    respiracion: 'Inhala al bajar cadera; exhala al subir.',
    progresion: 'Hazlo primero con rodillas apoyadas si molesta el hombro.'
  },
  {
    id: 'core-sideplank-rot',
    nombre: 'Plancha Lateral con Rotación (Thread the Needle)',
    buscarFoto: 'Side Plank Rotation Thread the Needle exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-rotación',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 30,
    repsDefecto: 8,
    img1: './assets/core/side-plank-rot-1.jpg',
    img2: './assets/core/side-plank-rot-2.jpg',
    comoHacerlo: 'En plancha lateral con brazo libre al techo, pasa ese brazo por debajo de tu tronco rotando la columna dorsal con control y vuelve a abrir al techo.',
    errores: 'Hundir la cadera al girar o hacer el giro demasiado rápido.',
    respiracion: 'Exhala al pasar el brazo por debajo; inhala al abrir el pecho.',
    progresion: 'Controla primero 30s de plancha lateral estática.'
  },
  {
    id: 'core-star-plank',
    nombre: 'Plancha Estrella (Star Plank)',
    buscarFoto: 'Star Side Plank exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-inclinación',
    nivel: '3 - Maestro',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 20,
    repsDefecto: 1,
    img1: './assets/core/star-plank-1.jpg',
    img2: './assets/core/star-plank-2.jpg',
    comoHacerlo: 'En plancha lateral (sobre mano o antebrazo), eleva la pierna superior y el brazo superior formando una estrella mientras tu tronco permanece inmóvil.',
    errores: 'Echar la cadera hacia atrás para compensar el equilibrio.',
    respiracion: 'Controlada y constante.',
    progresion: 'Empieza sobre antebrazo elevando solo unos centímetros la pierna.'
  },
  {
    id: 'core-shoulder-taps',
    nombre: 'Plancha con Toque de Hombros (Plank Shoulder Taps)',
    buscarFoto: 'Plank Shoulder Taps anti rotation exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-rotación',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 35,
    repsDefecto: 16,
    img1: './assets/core/shoulder-taps-1.jpg',
    img2: './assets/core/shoulder-taps-2.jpg',
    comoHacerlo: 'En plancha alta (manos bajo hombros, pies algo separados), lleva una mano a tocar el hombro contrario intentando que tus caderas NO se muevan ni un milímetro.',
    errores: 'Balancear la cadera de lado a lado (si ocurre, separa más los pies).',
    respiracion: 'Exhala suavemente en cada toque manteniendo el bracing.',
    progresion: 'Más fácil: rodillas apoyadas. Más difícil: pies juntos y pausa de 2s en cada toque.'
  },
  {
    id: 'core-oblique-crunch',
    nombre: 'Crunch Oblicuo Controlado (Cross-Body Crunch)',
    buscarFoto: 'Cross Body Oblique Crunch exercise',
    zona: 'Oblicuos',
    funcion: 'Flexión controlada',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 30,
    repsDefecto: 12,
    img1: './assets/core/oblique-crunch-1.jpg',
    img2: './assets/core/oblique-crunch-2.jpg',
    comoHacerlo: 'Tumbado boca arriba con rodillas flexionadas (45°). Una mano sujeta suavemente la cabeza (codo abierto), la otra apoyada en el suelo. Eleva ~20° y dirige el HOMBRO (no el codo) hacia la rodilla contraria.',
    errores: 'Cerrar el codo hacia la cara y tirar del cuello (regla clave del libro de Dorado).',
    respiracion: 'Exhala al girar y subir el hombro; inhala al bajar despacio.',
    progresion: 'Más difícil: piernas elevadas a 90° o pausa de 2s arriba.'
  },
  {
    id: 'core-bicycle',
    nombre: 'Bicicleta Lenta Controlada (Slow Bicycle Crunch)',
    buscarFoto: 'Slow Bicycle Crunch exercise',
    zona: 'Oblicuos',
    funcion: 'Flexión controlada',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 35,
    repsDefecto: 20,
    img1: './assets/core/bicycle-crunch-1.jpg',
    img2: './assets/core/bicycle-crunch-2.jpg',
    comoHacerlo: 'Rodillas y caderas a 90°, yemas a los lados de la cabeza. Lleva hombro izquierdo hacia rodilla derecha mientras extiendes la otra pierna (sin arquear lumbar). Hazlo LENTO y controlado.',
    errores: 'Pedalear rápido por inercia tirando de las cervicales.',
    respiracion: 'Exhala en cada cruce con pausa de 1 segundo.',
    progresion: 'Extiende la pierna más arriba (45°) si notas tensión lumbar.'
  },
  {
    id: 'core-wipers',
    nombre: 'Limpiaparabrisas en Suelo (Lying Windshield Wipers)',
    buscarFoto: 'Lying Bent Knee Windshield Wipers exercise',
    zona: 'Oblicuos',
    funcion: 'Anti-rotación',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 35,
    repsDefecto: 12,
    img1: './assets/core/windshield-wipers-1.jpg',
    img2: './assets/core/windshield-wipers-2.jpg',
    comoHacerlo: 'Boca arriba, brazos en cruz firmes en el suelo, piernas elevadas (rodillas dobladas a 90°). Inclina lentamente las piernas hacia un lado sin despegar el hombro contrario y vuelve al centro.',
    errores: 'Dejar caer las piernas por gravedad o despegar las escápulas del suelo.',
    respiracion: 'Inhala al bajar controlado; exhala al regresar al centro.',
    progresion: 'Nivel 1: rodillas dobladas (Half Wipers). Nivel 3: piernas estiradas.'
  },

  // --- 3. INFERIOR / RETROVERSIÓN PÉLVICA SEGURA (DORADO & GEARY) ---
  {
    id: 'core-pelvic-tilt',
    nombre: 'Retroversión Pélvica Básica (Pelvic Tilt)',
    buscarFoto: 'Supine Pelvic Tilt core exercise',
    zona: 'Inferior / Retroversión',
    funcion: 'Flexión controlada',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'bilateral',
    segDefecto: 35,
    repsDefecto: 12,
    img1: './assets/core/pelvic-tilt-1.jpg',
    img2: './assets/core/pelvic-tilt-2.jpg',
    comoHacerlo: 'Tumbado boca arriba, rodillas flexionadas a 45° y pies apoyados. Enrolla la pelvis acercando el pubis al ombligo hasta aplastar suavemente la lumbar contra el suelo y despegar un milímetro el coxis.',
    errores: 'Empujar con los pies para hacer un puente de glúteo en lugar de enroscar desde el abdomen.',
    respiracion: 'Exhala al hacer la retroversión y mantén 2 segundos; inhala al soltar.',
    progresion: 'Base obligatoria antes de pasar a Reverse Crunch.'
  },
  {
    id: 'core-reverse-crunch',
    nombre: 'Encogimiento Inverso (Reverse Crunch)',
    buscarFoto: 'Reverse Crunch pelvic tilt exercise',
    zona: 'Inferior / Retroversión',
    nivel: '2 - Intermedio',
    funcion: 'Flexión controlada',
    equipo: 'Sin material',
    modo: 'bilateral',
    segDefecto: 35,
    repsDefecto: 12,
    img1: './assets/core/reverse-crunch-1.jpg',
    img2: './assets/core/reverse-crunch-2.jpg',
    comoHacerlo: 'Boca arriba, caderas y rodillas a 90° (brazos relajados a los lados con palmas arriba para no hacer trampa). Enrolla la pelvis hacia el pecho despegando suavemente el sacro del suelo y baja muy lento.',
    errores: 'Lanzar las piernas con impulso o empujar fuerte el suelo con las manos.',
    respiracion: 'Exhala al enroscar la pelvis; inhala controlando el descenso.',
    progresion: 'Más fácil: palmas hacia abajo. Más difícil: piernas casi verticales (empuje de cadera controlado).'
  },
  {
    id: 'core-flutter-kicks',
    nombre: 'Patadas Alternas Controladas (Flutter Kicks)',
    buscarFoto: 'Flutter Kicks lower abs exercise',
    zona: 'Inferior / Retroversión',
    funcion: 'Anti-extensión',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 30,
    repsDefecto: 20,
    img1: './assets/core/flutter-kicks-1.jpg',
    img2: './assets/core/flutter-kicks-2.jpg',
    comoHacerlo: 'Boca arriba con la lumbar bien pegada al suelo (si hace falta, cabeza y escápulas ligeramente elevadas). Realiza patadas cortas alternas a un ángulo seguro (~45°) sin arquear la espalda.',
    errores: 'Bajar las piernas a ras de suelo si la lumbar se despega.',
    respiracion: 'Ritmo continuo sin contener el aire.',
    progresion: 'Sube el ángulo de las piernas para hacerlo más seguro; bájalo solo si la lumbar ni se inmuta.'
  },

  // --- 4. SUPERIOR / FLEXIÓN SEGURA (MCGILL & DORADO) ---
  {
    id: 'core-mcgill-curlup',
    nombre: 'Curl-Up de McGill (McGill Curl-Up)',
    buscarFoto: 'McGill Curl Up core exercise',
    zona: 'Superior / Flexión',
    funcion: 'Estabilidad',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 30,
    repsDefecto: 6,
    img1: './assets/core/mcgill-curl-up-1.jpg',
    img2: './assets/core/mcgill-curl-up-2.jpg',
    comoHacerlo: 'Boca arriba, una rodilla doblada y la otra pierna estirada. Coloca ambas manos debajo de tu arco lumbar natural. Eleva cabeza y hombros apenas unos centímetros en bloque (sin doblar el cuello) y aguanta 8-10s.',
    errores: 'Aplastar tus manos con la espalda o pegar la barbilla al pecho.',
    respiracion: 'Activa el bracing y respira suave durante los 8-10s de cada repetición. Alterna la pierna doblada.',
    progresion: 'Usa el esquema de McGill: bloques cortos de 8-10s (6-4-2 reps).'
  },
  {
    id: 'core-curl-90',
    nombre: 'Curl Corto a 90° (90-90 Bench Crunch)',
    buscarFoto: '90 90 Crunch legs up exercise',
    zona: 'Superior / Flexión',
    funcion: 'Flexión controlada',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'bilateral',
    segDefecto: 35,
    repsDefecto: 15,
    img1: './assets/core/crunch-90-1.jpg',
    img2: './assets/core/crunch-90-2.jpg',
    comoHacerlo: 'Caderas y rodillas a 90° (reduce ~50% la tensión del psoas). Manos detrás de la cabeza sin entrelazar, mirada al techo. Eleva escápulas máximo 30° doblando por la «bisagra del ombligo» y aguanta 2s arriba.',
    errores: 'Subir demasiado alto (sit-up) o tirar de la cabeza con los codos.',
    respiracion: 'Exhala fuerte arriba durante la pausa de 2s; inhala al bajar.',
    progresion: 'Más difícil: alarga los brazos extendidos junto a las orejas (palanca larga).'
  },

  // --- 5. ESPALDA, GLÚTEO Y DINÁMICOS FUNCIONALES ---
  {
    id: 'core-birddog',
    nombre: 'Perro Pájaro (Bird Dog)',
    buscarFoto: 'Bird Dog core stability exercise',
    zona: 'Espalda / Glúteo',
    funcion: 'Anti-rotación',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'unilateral',
    segDefecto: 30,
    repsDefecto: 8,
    img1: './assets/core/bird-dog-1.jpg',
    img2: './assets/core/bird-dog-2.jpg',
    comoHacerlo: 'A cuatro patas (manos bajo hombros, rodillas bajo caderas). Extiende brazo derecho al frente y pierna izquierda atrás a lo largo (no demasiado alto), imaginando un vaso de agua en tu lumbar.',
    errores: 'Arquear la lumbar al subir mucho el pie o rotar la cadera hacia un lado.',
    respiracion: 'Exhala al extender, mantén 3-5 segundos respirando corto e inhala al volver.',
    progresion: 'Nivel 1: solo pierna o solo brazo. Nivel 3: desde plancha alta (Bird Dog Plank).'
  },
  {
    id: 'core-glute-bridge',
    nombre: 'Puente de Glúteo (Glute Bridge)',
    buscarFoto: 'Glute Bridge pelvic stability exercise',
    zona: 'Espalda / Glúteo',
    funcion: 'Estabilidad',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'bilateral',
    segDefecto: 35,
    repsDefecto: 15,
    img1: './assets/core/glute-bridge-1.jpg',
    img2: './assets/core/glute-bridge-2.jpg',
    comoHacerlo: 'Boca arriba, rodillas dobladas y pies al ancho de caderas. Haz ligera retroversión pélvica y sube la cadera apretando glúteos hasta alinear rodillas, cadera y hombros (sin hiperextender la lumbar).',
    errores: 'Arquear las costillas hacia el techo cargando la espalda baja.',
    respiracion: 'Exhala al subir y apretar glúteos 2s; inhala al bajar vértebra a vértebra.',
    progresion: 'Más difícil: Puente de glúteo a una pierna (Single-Leg Glute Bridge).'
  },
  {
    id: 'core-climbers',
    nombre: 'Escaladores Lentos (Slow Mountain Climbers)',
    buscarFoto: 'Slow Mountain Climbers core exercise',
    zona: 'Core Global',
    funcion: 'Anti-extensión',
    nivel: '2 - Intermedio',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 35,
    repsDefecto: 16,
    img1: './assets/core/mountain-climbers-1.jpg',
    img2: './assets/core/mountain-climbers-2.jpg',
    comoHacerlo: 'En plancha alta firme, lleva una rodilla lentamente hacia el pecho (o hacia el codo contrario para enfatizar oblicuos) sin que suba ni baje la cadera.',
    errores: 'Rebotar con las caderas arriba y abajo sin control abdominal.',
    respiracion: 'Exhala cada vez que acercas la rodilla al pecho.',
    progresion: 'Lento con pausa de 1s (más core) o ritmo fluido (más metabólico).'
  },
  {
    id: 'core-commandos',
    nombre: 'Plancha Comando (Plank Up-Downs)',
    buscarFoto: 'Plank Up Downs Commando Plank exercise',
    zona: 'Core Global',
    funcion: 'Anti-rotación',
    nivel: '3 - Maestro',
    equipo: 'Sin material',
    modo: 'tiempo',
    segDefecto: 35,
    repsDefecto: 10,
    img1: './assets/core/plank-up-downs-1.jpg',
    img2: './assets/core/plank-up-downs-2.jpg',
    comoHacerlo: 'Empieza en plancha de antebrazos, sube mano a mano a plancha alta y vuelve a bajar antebrazo a antebrazo alternando el brazo líder y evitando que la cadera se balancee.',
    errores: 'Mover la pelvis de lado a lado como un péndulo.',
    respiracion: 'Exhala al subir a plancha alta; inhala al bajar.',
    progresion: 'Separa más los pies para mayor estabilidad; júntalos para máxima exigencia.'
  }
];

// ============================================================================
// 7 RUTINAS PREDEFINIDAS POR OBJETIVO (100% SIN MATERIAL Y EDITABLES)
// ============================================================================
const CORE_RUTINAS_BASE = [
  {
    id: 'cr-transverso',
    nombre: '🛡️ Transverso y Faja Profunda',
    enfoque: 'Transverso',
    nivel: '1 - Aprendiz',
    desc: 'Despierta tu corsé natural profundo, mejora tu postura y protege la columna lumbar sin impacto.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-vacuum', 'core-deadbug', 'core-bear-plank', 'core-plank']
  },
  {
    id: 'cr-oblicuos',
    nombre: '🔄 Oblicuos y Cintura Fuerte',
    enfoque: 'Oblicuos',
    nivel: '2 - Intermedio',
    desc: 'Combina anti-inclinación lateral, anti-rotación y giro controlado sin dañar el cuello ni la lumbar.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-sideplank', 'core-shoulder-taps', 'core-sideplank-rot', 'core-oblique-crunch']
  },
  {
    id: 'cr-mcgill',
    nombre: '🧱 Espalda Blindada (Big 3 de McGill)',
    enfoque: 'Espalda Sana',
    nivel: '1 - Aprendiz',
    desc: 'El protocolo científico de Stuart McGill: resistencia postural de 360° en 10 minutos con carga mínima discal.',
    trabajoSeg: 25,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-mcgill-curlup', 'core-sideplank', 'core-birddog', 'core-glute-bridge']
  },
  {
    id: 'cr-inferior',
    nombre: '📐 Control Pélvico e Inferior (Dorado)',
    enfoque: 'Inferior / Retroversión',
    nivel: '2 - Intermedio',
    desc: 'Secuencia segura del libro biomecánico: primero retroversión inferior, luego oblicuos y al final superior.',
    trabajoSeg: 35,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-pelvic-tilt', 'core-reverse-crunch', 'core-oblique-crunch', 'core-curl-90']
  },
  {
    id: 'cr-completo',
    nombre: '🥋 Core Funcional Completo (Tatami / Fuerza)',
    enfoque: 'Core Global',
    nivel: '2 - Intermedio',
    desc: 'Los 4 patrones reales juntos para transferir fuerza a pesas, BJJ y deporte.',
    trabajoSeg: 35,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-hollow-hold', 'core-sideplank-dip', 'core-birddog', 'core-climbers', 'core-wipers']
  },
  {
    id: 'cr-aprendiz',
    nombre: '🌱 Nivel 1 · Escuela de Aprendiz',
    enfoque: 'Progresión',
    nivel: '1 - Aprendiz',
    desc: 'Tu puerta de entrada: aprende a pegar la lumbar, activar glúteos y respirar con el abdomen firme.',
    trabajoSeg: 25,
    descansoSeg: 20,
    rondas: 2,
    ejercicios: ['core-pelvic-tilt', 'core-deadbug', 'core-glute-bridge', 'core-birddog', 'core-plank']
  },
  {
    id: 'cr-maestro',
    nombre: '🔥 Nivel 3 · Desafío de Maestro',
    enfoque: 'Progresión',
    nivel: '3 - Maestro',
    desc: 'Máxima tensión y control corporal sin material: solo cuando domines los niveles anteriores sin arquear lumbar.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: ['core-plank-rkc', 'core-hollow-rock', 'core-star-plank', 'core-commandos', 'core-flutter-kicks']
  }
];
