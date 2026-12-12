// ============================================================================
// DATOS.JS - Configuración, Persistencia y Catálogos Precargados de MiAppGym v6
// ============================================================================

// ⚠️ MUY IMPORTANTE PARA NO PERDER TUS DATOS:
// Se mantienen intactos la clave local ('MiAppGym_Pro_v5') y la ruta de Firebase ('1882').
// ============================================================================
// DATOS.JS - Configuración, Persistencia y Catálogos Precargados de MiAppGym v6
// ============================================================================

// Mantenemos tu clave exacta 'MiAppGym_Pro_v6' y tu ruta en Firebase '1882'
const APP_CONFIG = {
  DB_KEY: 'MiAppGym_Pro_v6',
  FIREBASE_PATH: '1882',
  VERSION: '6.0'
};

// Tu enlace directo a Firebase Realtime Database
const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  databaseURL: "https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

const DISCIPLINAS = [
  'Hipertrofia',
  'Fuerza Funcional e Isométricos',
  'Movilidad',
  'Cardio / HIIT',
  'Yoga Facial',
  'BJJ'
];

const DEFAULT_EXERCISES = [
  {
    id: "ex_empuje_cadera_barra",
    nombre: "Empuje de cadera",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Glúteos", "Isquiotibiales"],
    equipo: "Barra de pesas",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Apoya la parte baja de los omóplatos en un banco estable, coloca la barra acolchada sobre el pliegue de la cadera y sitúa los pies a la anchura de los hombros.",
    ejecucion: [
      "Empuja el suelo con los talones y extiende la cadera hasta formar una línea recta desde las rodillas hasta los hombros.",
      "Mantén una pausa de 1 segundo apretando fuerte los glúteos arriba y baja de forma controlada."
    ],
    consejosClave: [
      "Mantén la barbilla ligeramente recogida mirando hacia delante para no hiperextender la zona lumbar.",
      "Las tibias deben quedar verticales en el punto más alto del movimiento.",
      "Exhala al subir la barra e inhala al bajar."
    ],
    nota: ""
  },
  {
    id: "ex_remo_inclinado_barra",
    nombre: "Remo inclinado",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Dorsal ancho", "Trapecio", "Romboides"],
    equipo: "Barra de pesas",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "De pie con los pies al ancho de caderas, flexiona ligeramente las rodillas e inclina el torso hacia delante manteniendo la espalda neutra.",
    ejecucion: [
      "Tira de la barra hacia el ombligo llevando los codos hacia atrás y juntando los omóplatos.",
      "Desciende la barra de forma controlada hasta estirar los brazos sin redondear la espalda."
    ],
    consejosClave: [
      "Evita dar tirones con la zona lumbar; el torso permanece estable.",
      "Piensa en tirar desde los codos, no desde las manos."
    ],
    nota: ""
  },
  {
    id: "ex_extension_piernas_maq",
    nombre: "Extensión de piernas",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Cuádriceps"],
    equipo: "Máquina",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Siéntate en la máquina ajustando el respaldo para que la rodilla coincida con el eje de giro y el rodillo quede justo sobre los tobillos.",
    ejecucion: [
      "Extiende ambas rodillas de forma fluida hasta casi bloquear por completo.",
      "Baja despacio reteniendo el peso durante 2-3 segundos."
    ],
    consejosClave: [
      "Sujeta fuerte los agarres laterales para mantener la cadera pegada al asiento.",
      "No patees con impulso al iniciar la subida."
    ],
    nota: ""
  },
  {
    id: "ex_press_landmine",
    nombre: "Press Landmine a una mano",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Deltoides", "Pectoral mayor", "Tríceps braquial"],
    equipo: "Barra Landmine",
    modo: "unilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Sujeta el extremo de la barra frente al hombro del mismo lado, con los pies estables y el abdomen firme.",
    ejecucion: [
      "Empuja la barra en diagonal hacia arriba y adelante extendiendo el brazo por completo.",
      "Al final del recorrido deja que el omóplato avance suavemente y regresa despacio al hombro."
    ],
    consejosClave: [
      "No arquees la espalda baja al empujar.",
      "Muy amigable para la salud del hombro y la activación del serrato anterior."
    ],
    nota: ""
  },
  {
    id: "ex_elevaciones_twy",
    nombre: "Elevaciones T-W-Y",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Deltoides", "Trapecio", "Romboides"],
    equipo: "Peso corporal",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Tumbado boca abajo en el suelo o sobre un banco inclinado, con la frente apoyada y los brazos extendidos.",
    ejecucion: [
      "Eleva los brazos dibujando una T (pulgares arriba), luego flexiona codos formando una W y finalmente estira en diagonal formando una Y.",
      "Mantén 2 segundos en cada letra antes de bajar suavemente."
    ],
    consejosClave: [
      "No encojas los hombros hacia las orejas.",
      "Prioriza el control escapular sobre la altura."
    ],
    nota: ""
  },
  {
    id: "ex_abd_brazos_largos",
    nombre: "Abdominales de brazos largos",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Recto abdominal"],
    equipo: "Peso corporal",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Túmbate de espaldas con las rodillas dobladas y los pies apoyados en el suelo ligeramente separados. Estira los brazos por encima de la cabeza y pon una mano encima de la otra.",
    ejecucion: [
      "Exhala y contrae los abdominales para levantar los hombros del suelo.",
      "Haz una pausa en la parte superior durante el tiempo establecido, inhala y vuelve a la posición inicial despacio y repite."
    ],
    consejosClave: [
      "No tenses ni tires del cuello.",
      "Mantén el tronco tenso durante el ejercicio.",
      "Exhala mientras contraes los abdominales para levantar los hombros del suelo.",
      "Inhala mientras vuelves lentamente a la posición inicial."
    ],
    nota: ""
  },
  {
    id: "ex_fondos_triceps_banco",
    nombre: "Extensiones de tríceps",
    disciplina: "Hipertrofia",
    zonaPrincipal: ["Tríceps braquial"],
    equipo: "Mancuernas / Banda",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "De pie o sentado con la espalda recta, sujeta la carga por encima de la cabeza manteniendo los codos cerca de las orejas.",
    ejecucion: [
      "Flexiona los codos bajando el peso por detrás de la nuca de forma controlada.",
      "Extiende los codos apretando los tríceps en la parte superior."
    ],
    consejosClave: [
      "Evita abrir demasiado los codos hacia fuera.",
      "Mantén las costillas abajo para no arquear la zona lumbar."
    ],
    nota: ""
  },
  {
    id: "ex_curl_tibial",
    nombre: "Elevación tibial",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Tibial anterior"],
    equipo: "Barra tibial / Peso corporal",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Sentado con las piernas estiradas sobre un banco dejando los tobillos libres (con barra tibial) o de pie apoyado contra la pared.",
    ejecucion: [
      "Lleva la punta de los pies hacia las espinillas con fuerza máxima.",
      "Haz una pausa de 1 segundo arriba y baja controladamente."
    ],
    consejosClave: [
      "Protege las rodillas y fortalece la mecánica del tobillo y el pie.",
      "Evita doblar las rodillas durante el movimiento."
    ],
    nota: ""
  },
  {
    id: "ex_iso_plancha_rkc",
    nombre: "Plancha frontal RKC (Alta tensión)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Recto abdominal", "Transverso del abdomen", "Glúteos"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 30,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Apoya los antebrazos ligeramente por delante de los hombros y coloca los pies juntos con el cuerpo en línea recta.",
    ejecucion: [
      "Contrae con fuerza glúteos, cuádriceps y abdomen al mismo tiempo.",
      "Tira mentalmente de los codos hacia los pies (sin moverlos) para multiplicar la tensión del core y aguanta el tiempo objetivo."
    ],
    consejosClave: [
      "Respira corto y controlado sin perder la tensión abdominal.",
      "Si cae la zona lumbar, detén la serie: prima la calidad sobre la duración."
    ],
    nota: ""
  },
  {
    id: "ex_iso_plancha_lateral",
    nombre: "Plancha lateral isométrica",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Oblicuos", "Glúteo medio"],
    equipo: "Peso corporal",
    modo: "unilateral_tiempo",
    duracionSugerida: 35,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Túmbate de lado con el codo justo debajo del hombro y los pies apilados o en tijera.",
    ejecucion: [
      "Eleva la cadera hasta alinear tobillos, pelvis y hombros.",
      "Mantén la posición firme durante el tiempo objetivo y repite con el lado contrario."
    ],
    consejosClave: [
      "Empuja el suelo con el antebrazo para activar el hombro y no hundirte.",
      "Registra ambos lados por separado para vigilar asimetrías."
    ],
    nota: ""
  },
  {
    id: "ex_iso_dead_bug",
    nombre: "Dead Bug isométrico",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Transverso del abdomen", "Recto abdominal"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 40,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Túmbate boca arriba, eleva rodillas a 90° y presiona con las palmas contra los muslos (o mantén brazo y pierna contraria extendidos).",
    ejecucion: [
      "Aplasta suavemente la zona lumbar contra el suelo y empuja mano contra rodilla generando tensión constante.",
      "Respira con fluidez sin que se despegue la espalda baja del suelo."
    ],
    consejosClave: [
      "Excelente para estabilidad lumbopélvica y transferencia a guardia en BJJ.",
      "No contengas la respiración."
    ],
    nota: ""
  },
  {
    id: "ex_iso_pallof",
    nombre: "Press Pallof isométrico (Anti-rotación)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Oblicuos", "Transverso del abdomen", "Glúteo medio"],
    equipo: "Banda / Polea / TRX",
    modo: "unilateral_tiempo",
    duracionSugerida: 30,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Colócate de lado a la banda o polea a la altura del pecho, sujeta el agarre con ambas manos y da un paso lateral para generar tensión.",
    ejecucion: [
      "Extiende los brazos frente al esternón y resiste la fuerza que intenta girar tu torso.",
      "Mantén la postura erguida y estable durante todo el tiempo de aguante."
    ],
    consejosClave: [
      "Alinea esternón, ombligo y pelvis sin inclinarte hacia los lados.",
      "Trabaja ambos perfiles por igual."
    ],
    nota: ""
  },
  {
    id: "ex_iso_wall_sit",
    nombre: "Sentadilla isométrica en pared (Wall Sit)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Cuádriceps", "Glúteos"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 45,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Apoya completamente la espalda contra una pared y deslízate hacia abajo hasta que las rodillas formen un ángulo de 90°.",
    ejecucion: [
      "Mantén el peso repartido en toda la planta del pie (sin despegar talones) y los brazos relajados a los lados.",
      "Aguanta la posición manteniendo una respiración constante."
    ],
    consejosClave: [
      "No apoyes las manos sobre los muslos.",
      "Excelente analgésico tendinoso para la rodilla (tendón rotuliano)."
    ],
    nota: ""
  },
  {
    id: "ex_iso_puente_gluteo_uni",
    nombre: "Puente de glúteo isométrico a una pierna",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Glúteos", "Glúteo medio", "Isquiotibiales"],
    equipo: "Peso corporal",
    modo: "unilateral_tiempo",
    duracionSugerida: 30,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Túmbate boca arriba con una rodilla doblada y el pie firme en el suelo; eleva la otra pierna hacia el pecho.",
    ejecucion: [
      "Empuja el suelo con el pie de apoyo para elevar la pelvis hasta quedar alineada.",
      "Mantén ambas caderas al mismo nivel sin que caiga el lado libre."
    ],
    consejosClave: [
      "Si sientes calambre en el isquiotibial, acerca un poco más el talón al glúteo.",
      "Mantén las costillas cerradas."
    ],
    nota: ""
  },
  {
    id: "ex_iso_soleo_talon",
    nombre: "Elevación de talón isométrica (Sóleo / Aquiles)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Sóleo", "Gastrocnemio"],
    equipo: "Peso corporal / Escalón",
    modo: "unilateral_tiempo",
    duracionSugerida: 40,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Apoya el antepié en el suelo o en un escalón con la rodilla ligeramente flexionada (para enfatizar el sóleo) o estirada (gastrocnemio).",
    ejecucion: [
      "Eleva el talón hasta una altura media-alta y sostén la posición de forma inmóvil.",
      "Siente el reparto de carga en el primer metatarsiano (base del dedo gordo)."
    ],
    consejosClave: [
      "Clave para la salud del tendón de Aquiles y la mecánica del arco plantar (mecanismo de Windlass).",
      "Controla que el tobillo no se vuelque hacia fuera."
    ],
    nota: ""
  },
  {
    id: "ex_iso_dead_hang",
    nombre: "Colgado en barra (Dead Hang)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Antebrazo / Flexores", "Dorsal ancho", "Trapecio"],
    equipo: "Barra de dominadas",
    modo: "tiempo",
    duracionSugerida: 45,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Agarra la barra con las manos al ancho de los hombros (agarre prono) y déjate colgar por completo.",
    ejecucion: [
      "Alterna entre colgado pasivo (descompresión vertebral y de hombros) o activo (bajando ligeramente las escápulas).",
      "Respira profundo y aguanta el tiempo programado."
    ],
    consejosClave: [
      "Refuerza el agarre de BJJ y mejora la salud del manguito rotador.",
      "Baja con control sin saltar bruscamente."
    ],
    nota: ""
  },
  {
    id: "ex_iso_flexion_media",
    nombre: "Isométrico de flexión a mitad de recorrido",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Pectoral mayor", "Tríceps braquial", "Serrato anterior"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 25,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Adopta posición de flexión con las manos debajo de los hombros y el cuerpo en bloque.",
    ejecucion: [
      "Baja hasta dejar el pecho a unos 5-8 cm del suelo con los codos a 45° respecto al torso.",
      "Sostén la posición con máxima estabilidad sin dejar caer la cadera."
    ],
    consejosClave: [
      "Mantén el cuello largo mirando un punto ligeramente por delante de las manos.",
      "Aprieta glúteos y abdomen todo el tiempo."
    ],
    nota: ""
  },
  {
    id: "ex_iso_cervical",
    nombre: "Isometría cervical suave (4 direcciones)",
    disciplina: "Fuerza Funcional e Isométricos",
    zonaPrincipal: ["Esternocleidomastoideo", "Trapecio"],
    equipo: "Peso corporal / Arnés cuello",
    modo: "tiempo",
    duracionSugerida: 20,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Sentado o de pie con la postura erguida y la mirada al frente.",
    ejecucion: [
      "Coloca la palma de la mano en la frente (luego en la nuca y en cada lateral) y aplica una resistencia moderada mientras la cabeza empuja sin moverse.",
      "Mantén cada dirección 10-20 segundos de forma progresiva."
    ],
    consejosClave: [
      "Nunca fuerces hasta el dolor; busca tensión firme y controlada.",
      "Fundamental para prevenir lesiones cervicales en grappling y BJJ."
    ],
    nota: ""
  },
  {
    id: "ex_mov_9090_cadera",
    nombre: "Transiciones 90/90 de cadera",
    disciplina: "Movilidad",
    zonaPrincipal: ["Piriforme", "Glúteo menor", "Glúteo medio"],
    equipo: "Peso corporal",
    modo: "bilateral",
    img1: "", img2: "", gifUrl: "",
    preparacion: "Siéntate en el suelo con ambas piernas dobladas a 90 grados (una en rotación externa delante y la otra en rotación interna al lado).",
    ejecucion: [
      "Manteniendo el pecho erguido, eleva lentamente las rodillas y gira ambas caderas hacia el lado contrario sin despegar los talones.",
      "Pausa 2 segundos en cada extremo buscando amplitud activa."
    ],
    consejosClave: [
      "Si necesitas apoyo, coloca las manos detrás ligeramente al principio.",
      "Trabaja de forma directa la rotación interna y externa de cadera."
    ],
    nota: ""
  },
  {
    id: "ex_mov_bear_crawl",
    nombre: "Bear Crawl / Cuadrupedia (Tigre)",
    disciplina: "Movilidad",
    zonaPrincipal: ["Deltoides", "Recto abdominal", "Cuádriceps"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 45,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Colócate a cuatro apoyos con las manos bajo los hombros, rodillas bajo las caderas y despega las rodillas 2 cm del suelo.",
    ejecucion: [
      "Desplázate adelante y atrás moviendo a la vez mano derecha con pie izquierdo y viceversa.",
      "Mantén la espalda completamente plana como si llevaras un vaso de agua encima."
    ],
    consejosClave: [
      "Pasos cortos y controlados, sin balancear las caderas.",
      "Gran transferencia a coordinación cruzada y agilidad en tatami."
    ],
    nota: ""
  },
  {
    id: "ex_hiit_burpees",
    nombre: "Burpees",
    disciplina: "Cardio / HIIT",
    zonaPrincipal: ["Cuádriceps", "Pectoral mayor", "Recto abdominal"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 20,
    img1: "", img2: "", gifUrl: "",
    preparacion: "De pie con los pies al ancho de los hombros.",
    ejecucion: [
      "Baja a sentadilla, apoya las manos en el suelo y lleva los pies atrás a posición de plancha o tocando con el pecho el suelo.",
      "Recoge los pies de un salto hacia las manos y salta verticalmente dando una palmada arriba."
    ],
    consejosClave: [
      "Mantén un ritmo respiratorio constante durante todo el intervalo.",
      "Aterriza suave flexionando ligeramente las rodillas."
    ],
    nota: ""
  },
  {
    id: "ex_hiit_kb_swing",
    nombre: "Kettlebell Swing",
    disciplina: "Cardio / HIIT",
    zonaPrincipal: ["Glúteos", "Isquiotibiales", "Erectores espinales"],
    equipo: "Kettlebell",
    modo: "tiempo",
    duracionSugerida: 20,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Pies algo más abiertos que los hombros, kettlebell un paso por delante; haz bisagra de cadera y agarra el asa con la espalda firme.",
    ejecucion: [
      "Lanza la pesa atrás entre las piernas y extiende explosivamente la cadera contrayendo glúteos para proyectarla a la altura del pecho.",
      "Deja caer la pesa por gravedad y absorbe con una nueva bisagra de cadera en el último momento."
    ],
    consejosClave: [
      "Es una bisagra de cadera, no una sentadilla.",
      "Los brazos solo actúan como cuerdas; la fuerza nace de la cadera."
    ],
    nota: ""
  },
  {
    id: "ex_hiit_mountain_climbers",
    nombre: "Escaladores (Mountain Climbers)",
    disciplina: "Cardio / HIIT",
    zonaPrincipal: ["Recto abdominal", "Psoas ilíaco", "Deltoides"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 20,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Posición de plancha alta con manos firmes bajo los hombros.",
    ejecucion: [
      "Lleva una rodilla hacia el pecho de forma ágil y alterna rápidamente con la otra pierna.",
      "Mantén la cadera baja y estable durante todo el intervalo."
    ],
    consejosClave: [
      "Empuja el suelo con las manos para no perder la postura de los hombros.",
      "Evita dar saltos altos con el glúteo."
    ],
    nota: ""
  },
  {
    id: "ex_hiit_jumping_jacks",
    nombre: "Jumping Jacks",
    disciplina: "Cardio / HIIT",
    zonaPrincipal: ["Gastrocnemio", "Deltoides", "Cuádriceps"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 20,
    img1: "", img2: "", gifUrl: "",
    preparacion: "De pie con pies juntos y brazos pegados al cuerpo.",
    ejecucion: [
      "Salta separando los pies a la vez que elevas los brazos por encima de la cabeza.",
      "Regresa con otro salto suave a la posición inicial manteniendo ritmo fluido."
    ],
    consejosClave: [
      "Amortigua el impacto sobre la parte delantera del pie.",
      "Ideal para calentar o combinar en bloques Tabata."
    ],
    nota: ""
  },
  {
    id: "ex_yf_mandibula",
    nombre: "Relajación de maseteros y mandíbula",
    disciplina: "Yoga Facial",
    zonaPrincipal: ["Esternocleidomastoideo"],
    equipo: "Peso corporal",
    modo: "tiempo",
    duracionSugerida: 60,
    img1: "", img2: "", gifUrl: "",
    preparacion: "Siéntate con el cuello largo, deja la lengua reposando suavemente en el paladar y separa ligeramente los dientes.",
    ejecucion: [
      "Con las yemas de los dedos realiza círculos lentos y profundos sobre el ángulo de la mandíbula (maseteros) mientras exhalas por la boca.",
      "Abre suavemente la mandíbula en forma de 'O' relajada durante 5 segundos y repite."
    ],
    consejosClave: [
      "No fuerces la apertura si notas chasquido articular.",
      "Muy útil antes de dormir para descargar la tensión del bruxismo."
    ],
    nota: ""
  }
];

const ANATOMIA_DB = [
  { id: "anat_piriforme", nombre: "Piriforme", nombreEn: "Piriformis", region: "Cadera", origen: "Cara anterior del sacro", insercion: "Borde superior del trocánter mayor del fémur", funcion: "Rotación externa, abducción y extensión de la cadera", palabrasClave: ["piriforme", "piriformis", "gluteos", "cadera"] },
  { id: "anat_gluteo_menor", nombre: "Glúteo menor", nombreEn: "Gluteus minimus", region: "Cadera", origen: "Superficie externa del ilion (entre líneas glúteas anterior e inferior)", insercion: "Trocánter mayor del fémur", funcion: "Abducción de cadera, rotación interna (fibras anteriores) y estabilidad en el plano frontal", palabrasClave: ["gluteo menor", "gluteus minimus", "gluteos", "cadera"] },
  { id: "anat_gluteo_medio", nombre: "Glúteo medio", nombreEn: "Gluteus medius", region: "Cadera", origen: "Superficie externa del ilion (cresta ilíaca y fosa glútea)", insercion: "Cara lateral del trocánter mayor del fémur", funcion: "Abducción de cadera y estabilización de la pelvis al caminar o apoyar una sola pierna", palabrasClave: ["gluteo medio", "gluteos", "cadera"] },
  { id: "anat_gluteo_mayor", nombre: "Glúteo mayor", nombreEn: "Gluteus maximus", region: "Cadera", origen: "Cresta ilíaca posterior, sacro y cóccix", insercion: "Tracto iliotibial y tuberosidad glútea del fémur", funcion: "Extensión potente de la cadera, rotación externa y estabilización pélvica", palabrasClave: ["gluteo mayor", "gluteos", "glúteos", "cadera"] },
  { id: "anat_psoas", nombre: "Psoas ilíaco", nombreEn: "Iliopsoas", region: "Cadera", origen: "Vértebras T12–L5 (psoas) y fosa ilíaca interna (ilíaco)", insercion: "Trocánter menor del fémur", funcion: "Flexión potente de la cadera y estabilización de la columna lumbar", palabrasClave: ["psoas", "psoas iliaco", "flexores de cadera", "cadera"] },
  { id: "anat_aductores", nombre: "Aductores de cadera", nombreEn: "Hip Adductors", region: "Cadera", origen: "Rama inferior del pubis e isquion", insercion: "Línea áspera del fémur y cóndilo medial", funcion: "Aducción de la pierna hacia la línea media y control de la guardia cerrada en BJJ", palabrasClave: ["aductores", "cadera", "pierna"] },
  { id: "anat_cuadriceps", nombre: "Cuádriceps", nombreEn: "Quadriceps femoris", region: "Pierna", origen: "Espina ilíaca anteroinferior (recto femoral) y diáfisis del fémur (vastos)", insercion: "Tuberosidad tibial a través del tendón rotuliano", funcion: "Extensión de la rodilla y flexión de cadera (recto femoral)", palabrasClave: ["cuadriceps", "cuádriceps", "piernas", "muslo"] },
  { id: "anat_isquios", nombre: "Isquiotibiales", nombreEn: "Hamstrings", region: "Pierna", origen: "Tuberosidad isquiática de la pelvis", insercion: "Cabeza del peroné y cara medial de la tibia", funcion: "Extensión de cadera y flexión de rodilla; desaceleración en carrera", palabrasClave: ["isquiotibiales", "isquios", "femorales", "piernas"] },
  { id: "anat_soleo", nombre: "Sóleo", nombreEn: "Soleus", region: "Pierna", origen: "Cara posterior de la tibia y cabeza del peroné", insercion: "Hueso calcáneo mediante el tendón de Aquiles", funcion: "Flexión plantar del tobillo (especialmente con rodilla doblada) y estabilidad postural", palabrasClave: ["soleo", "sóleo", "gemelos", "pantorrilla", "tobillo"] },
  { id: "anat_gastrocnemio", nombre: "Gastrocnemio (Gemelos)", nombreEn: "Gastrocnemius", region: "Pierna", origen: "Cóndilos medial y lateral del fémur", insercion: "Hueso calcáneo a través del tendón de Aquiles", funcion: "Flexión plantar potente del tobillo en saltos/carrera y asistencia a la flexión de rodilla", palabrasClave: ["gastrocnemio", "gemelos", "pantorrilla"] },
  { id: "anat_tibial_ant", nombre: "Tibial anterior", nombreEn: "Tibialis anterior", region: "Pierna", origen: "Cóndilo lateral y mitad superior lateral de la tibia", insercion: "Base del primer metatarsiano y cuneiforme medial", funcion: "Dorsiflexión e inversión del pie; absorbe el impacto del talón al caminar y protege la rodilla", palabrasClave: ["tibial", "tibial anterior", "espinilla", "tobillo"] },
  { id: "anat_pectoral_mayor", nombre: "Pectoral mayor", nombreEn: "Pectoralis major", region: "Hombro", origen: "Clavícula medial, esternón y cartílagos costales 1–6", insercion: "Cresta del tubérculo mayor del húmero", funcion: "Aducción horizontal, flexión y rotación interna del hombro (empujes y abrazos)", palabrasClave: ["pectoral", "pectoral mayor", "pecho"] },
  { id: "anat_dorsal_ancho", nombre: "Dorsal ancho", nombreEn: "Latissimus dorsi", region: "Espalda", origen: "Apófisis espinosas T7–L5, fascia toracolumbar y cresta ilíaca", insercion: "Surco intertubercular del húmero", funcion: "Extensión, aducción y rotación interna del hombro (tracciones y agarres)", palabrasClave: ["dorsal", "dorsal ancho", "espalda"] },
  { id: "anat_trapecio", nombre: "Trapecio", nombreEn: "Trapezius", region: "Espalda", origen: "Hueso occipital, ligamento nucal y apófisis espinosas C7–T12", insercion: "Clavícula lateral, acromion y espina de la escápula", funcion: "Elevación (fibras sup.), retracción (medias) y depresión/rotación superior de la escápula (inf.)", palabrasClave: ["trapecio", "trapecios", "espalda", "cuello"] },
  { id: "anat_romboides", nombre: "Romboides (Mayor y Menor)", nombreEn: "Rhomboids", region: "Espalda", origen: "Apófisis espinosas C7–T5", insercion: "Borde medial de la escápula", funcion: "Retracción, elevación y estabilización de las escápulas contra la caja torácica", palabrasClave: ["romboides", "espalda", "escapula"] },
  { id: "anat_deltoides", nombre: "Deltoides", nombreEn: "Deltoid", region: "Hombro", origen: "Clavícula lateral, acromion y espina de la escápula", insercion: "Tuberosidad deltoidea del húmero", funcion: "Abducción (medio), flexión (anterior) y extensión (posterior) del hombro", palabrasClave: ["deltoides", "hombro", "hombros"] },
  { id: "anat_manguito", nombre: "Manguito rotador (Supra/Infraespinoso)", nombreEn: "Rotator Cuff", region: "Hombro", origen: "Fosas supraespinosa, infraespinosa y subescapular de la escápula", insercion: "Tubérculos mayor y menor del húmero", funcion: "Estabilización dinámica de la cabeza humeral y rotación externa/interna del hombro", palabrasClave: ["manguito", "manguito rotador", "supraespinoso", "infraespinoso", "hombro"] },
  { id: "anat_serrato", nombre: "Serrato anterior", nombreEn: "Serratus anterior", region: "Hombro", origen: "Superficie externa de las costillas 1 a 8", insercion: "Borde medial anterior de la escápula", funcion: "Protracción y rotación superior de la escápula; evita la escápula alada", palabrasClave: ["serrato", "serrato anterior", "escapula", "hombro"] },
  { id: "anat_biceps", nombre: "Bíceps braquial", nombreEn: "Biceps brachii", region: "Brazo", origen: "Tubérculo supraglenoideo (cabeza larga) y apófisis coracoides (cabeza corta)", insercion: "Tuberosidad del radio y aponeurosis bicipital", funcion: "Flexión del codo, supinación potente del antebrazo y flexión del hombro", palabrasClave: ["biceps", "bíceps", "brazo", "brazos"] },
  { id: "anat_triceps", nombre: "Tríceps braquial", nombreEn: "Triceps brachii", region: "Brazo", origen: "Tubérculo infraglenoideo de la escápula (cabeza larga) y húmero posterior", insercion: "Olécranon del cúbito", funcion: "Extensión del codo y extensión/aducción del hombro (cabeza larga)", palabrasClave: ["triceps", "tríceps", "tríceps braquial", "brazo", "brazos"] },
  { id: "anat_antebrazo", nombre: "Antebrazo / Flexores de dedos", nombreEn: "Forearm Flexors", region: "Brazo", origen: "Epicóndilo medial del húmero, cúbito y radio", insercion: "Huesos del carpo y falanges de los dedos", funcion: "Flexión de muñeca y fuerza de agarre (crucial para kimono y barra)", palabrasClave: ["antebrazo", "agarre", "flexores", "muñeca"] },
  { id: "anat_recto_abd", nombre: "Recto abdominal", nombreEn: "Rectus abdominis", region: "Core", origen: "Sínfisis y cresta del pubis", insercion: "Apófisis xifoides del esternón y cartílagos costales 5–7", funcion: "Flexión de la columna vertebral y control anti-extensión de la pelvis", palabrasClave: ["recto abdominal", "abdominales", "abdomen", "core"] },
  { id: "anat_oblicuos", nombre: "Oblicuos (Externo e Interno)", nombreEn: "Obliques", region: "Core", origen: "Costillas inferiores (externo) y cresta ilíaca/fascia toracolumbar (interno)", insercion: "Línea alba, cresta ilíaca y costillas inferiores", funcion: "Rotación, flexión lateral y control anti-rotación del tronco", palabrasClave: ["oblicuos", "abdominales", "core"] },
  { id: "anat_transverso", nombre: "Transverso del abdomen", nombreEn: "Transversus abdominis", region: "Core", origen: "Cartílagos costales 7–12, fascia toracolumbar y cresta ilíaca", insercion: "Línea alba y cresta del pubis", funcion: "Faja natural profunda que estabiliza la columna lumbar y comprime las vísceras", palabrasClave: ["transverso", "transverso del abdomen", "core", "abdomen"] },
  { id: "anat_erectores", nombre: "Erectores espinales", nombreEn: "Erector spinae", region: "Espalda", origen: "Sacro, cresta ilíaca y apófisis espinosas lumbares", insercion: "Costillas, apófisis transversas/espinosas torácicas y cervicales", funcion: "Extensión de la columna y mantenimiento de la postura erguida", palabrasClave: ["erectores", "lumbar", "espalda baja", "espalda"] },
  { id: "anat_ecom", nombre: "Esternocleidomastoideo", nombreEn: "Sternocleidomastoid", region: "Cuello", origen: "Manubrio del esternón y tercio medial de la clavícula", insercion: "Apófisis mastoides del hueso temporal", funcion: "Flexión cervical bilateral; inclinación homolateral y rotación contralateral", palabrasClave: ["cuello", "cervical", "esternocleidomastoideo"] }
];

const BJJ_CURSOS_DEFAULT = [
  {
    id: "bjj_c1",
    titulo: "1. Los secretos de Jiu Jitsu, todo para pelear",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "Consideraciones generales", clases: ["Reglas de seguridad para luchar", "Qué esperar del curso"] },
      { titulo: "Cómo iniciar un sparring", clases: ["Grips", "Base, caderas elevadas son caderas raspables", "Reglas no escritas del sparring", "Cómo luchar relajado", "Proteger la espalda", "Diferentes maneras de hacer sparring", "Survivals", "Dilemas, trilemas", "Ciclos ofensivos vs ciclos defensivos", "Palancas, manivelas y cuñas", "Errores imperdonables al hacer sparring"] },
      { titulo: "Jiu Jitsu anti cintas blancas", clases: ["Jiu Jitsu para sobrevivir al nuevo", "Cómo lidiar con alguien que lucha sucio"] },
      { titulo: "Derribar Gi", clases: ["Reglas para pararse con Gi", "Romper grips", "Crear desequilibrios", "Combinar derribos"] },
      { titulo: "Derribes No-Gi", clases: ["Reglas para pararse No-Gi", "Grip fighting", "Cambiar nivel", "Buscar el costado y la espalda", "Snap downs"] },
      { titulo: "Pasar guardia - Pasador", clases: ["Los 5 pasos", "Grips Gi vs grips No-Gi", "Cómo iniciar el pasaje de manera segura", "Las 3 líneas", "Presión vs agilidad", "Buscar la tríada terrible", "Cambiar de dirección", "Cómo buscar sumisiones de manera segura al pasar"] },
      { titulo: "Pasar - Guardiero", clases: ["Cuándo extender y cuándo recoger los brazos", "Evitar la tríada terrible", "Guardia sentada, guardia supina, tortuga", "Retención y atacar", "Recuperación y atacar", "Ser ofensivo desde abajo", "Wrestle ups / Piernas / Espalda"] },
      { titulo: "Media Guardia", clases: ["Media Guardia Abajo", "Media Guardia Arriba"] },
      { titulo: "Controlar Monta / Espalda", clases: ["Los 5 pasos de la monta", "La estrategia de la vieja escuela de oro de la espalda", "Crear dilemas desde la monta", "La estrategia de la monta", "La estrategia de la espalda", "Los errores imperdonables desde la monta", "Los errores imperdonables desde la espalda"] },
      { titulo: "Controlar - Guardia", clases: ["ABC de la guardia cerrada", "Cuándo es una posición de control la GC", "Ciclo ofensivo vs ciclo defensivo de la guardia", "La estrategia de la guardia", "Los errores imperdonables desde la guardia"] },
      { titulo: "Controlar 100 kg y Knee on Belly", clases: ["Manejar la presión en 100 kg", "La tríada de posibilidades", "La estrategia de 100 kg", "KoB como posición híbrida", "La estrategia de KoB", "Los errores imperdonables de 100 kg", "Los errores imperdonables de KoB"] },
      { titulo: "Someter", clases: ["Fisiología del estrangulamiento", "La regla de oro al estrangular", "Estrangulamientos simples", "Estrangulamientos compuestos"] },
      { titulo: "Palancas y manivelas", clases: ["La biomecánica de las palancas", "La biomecánica de las manivelas", "La biomecánica de las dobles manivelas"] }
    ]
  },
  {
    id: "bjj_c2",
    titulo: "2. De Cinta Blanca a Cinta Azul",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "Bienvenido", clases: ["Léeme primero", "Manual escrito del curso", "Ejercicios específicos"] },
      { titulo: "Derribes", clases: ["Acinturamiento", "Single leg", "Escape de corredor", "Double leg", "Sprawl", "Derribe por la espalda", "O goshi", "Arm Drag a espalda y single leg", "Guillotina de pie", "Estrategia de lucha de pie"] },
      { titulo: "Jiu Jitsu de defensa personal", clases: ["Mantener distancia", "Base de pelea", "Pararse de guardia cerrada y media guardia", "Defensa de golpe mano fuerte", "Clinch", "Defensa de candado de cabeza", "Defensa de abrazo por la espalda", "Monta con golpes", "Bloqueo de golpes desde la guardia", "Estrategia de defensa personal"] },
      { titulo: "Monta", clases: ["Barra de brazo", "Americana", "Americana armbar", "Control de brazo envuelto", "Triángulo de brazo", "Cross Collar", "Escape de atrapar y rodar", "Escape de camarón", "Los 5 pasos de la monta", "Cómo mantener la monta", "Monta técnica a espalda"] },
      { titulo: "Espalda", clases: ["Mata león", "Barra de brazo desde la espalda", "Estrangulamiento de corbata", "Arco y flecha", "Escape de lado fuerte", "Escape de lado débil", "Pasar del lado fuerte al lado débil", "Retomar la espalda"] },
      { titulo: "Cien kilos", clases: ["Americana (100 kg)", "Kimura (100 kg)", "Barra de brazo recta", "Armbar giratorio", "Guillotina", "Darce y Guillotina/Darce", "Escape de camarón (100 kg)", "Escape de underhook", "Montar", "Pasar a norte sur"] },
      { titulo: "Guardia cerrada", clases: ["Barra de brazo de guardia ortodoxa y escalada", "Triángulo", "Cross collar (Guardia cerrada)", "Mata gigantes", "Tomar la espalda", "Kimura (Guardia cerrada)", "Escape parte troncos", "Mantener la postura y cómo pararse", "Estrategia para la guardia cerrada"] },
      { titulo: "Tortuga", clases: ["Escape de switch", "Control correcto de tortuga lateral", "Tomar la espalda (Tortuga)", "Estrangulamiento de reloj", "Guillotina (Tortuga)", "Darce (Tortuga)", "Moverse encima de tortuga"] },
      { titulo: "Escape de sumisiones y posiciones", clases: ["Escape de Armbar", "Escape de triángulo", "Escape de Kimura", "Escape de Cross collar", "Escape de Mata león", "Escape de Arco y flecha", "Escape de guillotina", "Escape de rodilla en abdomen", "Escape de norte sur"] },
      { titulo: "Pasaje de guardia", clases: ["Knee slice", "Back step", "Toreada", "Double underhook", "Over under", "Estrategia de pasaje de guardia"] },
      { titulo: "Raspadas", clases: ["Doble tobillo", "Tijera", "Elevador", "Péndulo", "Raspada de cadera"] },
      { titulo: "Recuperación, Guardia Sentada, Mariposa y Ashi Garami", clases: ["Las 3 etapas de la recuperación de guardia", "Guardia Sentada · Entrada a Ashi Garami", "Guardia mariposa · Sumi Gaeshi", "Guardia mariposa · Elevar al oponente", "Guardia mariposa · Barra de brazo recta", "Guardia mariposa · Armdrag a espalda y Ashi Garami", "Ashi Garami · Raspada", "Ashi Garami · Aquiles", "Guardia Sentada · Raspada de guardia sentada", "Guardia Sentada · Recuperación contra Knee Slice", "Guardia Sentada a Ashi Garami"] },
      { titulo: "Drills para aprender a luchar", clases: ["Drill 1", "Drill 2", "Drill 3"] },
      { titulo: "Otros y Despedida", clases: ["Figura 4", "Grips con lapel", "Cómo usar el kimono de mi oponente de manera ofensiva", "Reglas básicas para la lucha en la academia", "Cómo desplazarme en la lucha de pie", "Formato para darle a mi entrenamiento", "Cómo aprender a luchar desde cero", "Consejos de un cinta negra", "Vídeo de despedida"] }
    ]
  },
  {
    id: "bjj_c3",
    titulo: "3. De Cinta Azul a Cinta Morada",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "Derribes", clases: ["Single leg (Azul-Morada)", "SL con armdrag", "SL a double leg", "SL a columpio", "SL a high crotch", "Double leg con gancho", "Knee tap", "Tsuri Goshi", "Osoto Gari", "Sasae Tsuri Komi Ashi"] },
      { titulo: "Monta", clases: ["Cómo exponer brazo", "El head and arm", "Triángulo de brazo (Monta)", "Barra de brazo recta (Monta)", "Guillotina (Monta)", "Triángulo de monta", "Kipping / Teeping escape", "3 tipos de monta"] },
      { titulo: "Guardia Cerrada", clases: ["Péndulo", "Péndulo invertido", "Péndulo armbar", "Omoplata", "Armbar con lapel", "Control de lapel por la espalda", "Cross con lapel por la espalda", "Pararse en guardia cerrada"] },
      { titulo: "100 kilos", clases: ["Cómo exponer el brazo (100 kg)", "Tipos de control (100 kg)", "Lapel choke far side", "Baseball choke", "Cross collar invertido", "Triángulo (100 kg)", "Escape de stiff arm", "Transición a norte sur con kimura lado lejano"] },
      { titulo: "Norte Sur", clases: ["Kimura (Norte Sur)", "Armbar (Norte Sur)", "NS choke", "Conceptos de control (Norte Sur)", "Escape de norte sur"] },
      { titulo: "Espalda", clases: ["Palma a palma", "Ezequiel invertido", "Medio Nelson", "Toma desde monta", "Toma desde 100 kilos", "Toma desde guardia", "Escape de body triangle", "Transición a espalda modificada"] },
      { titulo: "Knee on Belly y Tortuga", clases: ["Escape de KoB", "Control de Knee on Belly", "Kimura cuando agarra rodilla", "Spinning Armbar", "Tortuga · Cross modificado", "Romper Tortuga", "Evitar giros", "Escape 2 a 1"] },
      { titulo: "Media Guardia", clases: ["Underhook y recuperación", "Underhook y raspada", "Pasar media guardia con Head and arm"] },
      { titulo: "Pasaje de guardia", clases: ["Long Step", "Leg Drag 1", "Leg Drag 2", "Guard Smash tradicional", "Papercut", "Pecho con pecho", "Head and arm", "Llegar a media guardia"] },
      { titulo: "Raspadas", clases: ["Mesero", "Mesero a omoplata", "Double Shin", "Dummy Sweep", "Doble Kouchi", "Trípode", "Tomahawk"] },
      { titulo: "Ashi Garami, Guardia X y Mariposa", clases: ["Ashi Garami · Super Aquiles", "Aquiles de Musumeci", "Transición a Outside Ashi", "Transición a Guardia X", "Guardia X · Raspada", "Guardia X · Pasaje", "Guardia Mariposa · Conceptos del Shoulder lock", "SLK a barra de brazo", "SLK a kimura", "SLK a judo Armbar", "Guillotina (Mariposa)", "Pasaje de No-Gi", "Pasaje de Gi 1", "Pasaje de Gi 2"] },
      { titulo: "Combinaciones de sumisiones", clases: ["Omoplata a Triángulo", "Armbar a Triángulo", "Triángulo a Armbar", "Triángulo a Omoplata", "Armbar · Omoplata · Triángulo · Armbar", "Armbar a Straight Armbar"] },
      { titulo: "Escape de sumisiones", clases: ["Hitch hiker escape", "3 etapas del escape de triángulo", "Escape de Darce", "Escape de Aquiles", "Escape de Baseball", "Escape de Omoplata", "Escape de 50/50", "Escape de Kesa Gatame"] },
      { titulo: "Drills y Vídeos Extras", clases: ["Drills de pasajes · Side to side", "Drills de pasajes · Gorillas", "Drills de pasajes · Back Steps", "Drills de sumisiones · Armbar", "Drills de sumisiones · Kimura", "Drills de sumisiones · Triángulo", "Qué significa ser cinta azul", "Cómo rolar con los nuevos", "Ser un buen hermano mayor", "El blue belt blues", "Competencias"] }
    ]
  },
  {
    id: "bjj_c4",
    titulo: "4. De Cinta Morada a Cinta Café",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "Monta", clases: ["Armbar Forzado", "Abrir el Armbar 1", "Abrir el Armbar 2", "Armbar a triángulo", "Arm in guillotine", "Triángulo a armbar", "Escape de sirena", "Kipping a heelhook", "Conceptos (Monta avanzada)"] },
      { titulo: "Guardia Cerrada", clases: ["Triángulo desde Hip bump", "Armbar invertido", "Darce con Gi", "Loop Choke", "Armbar a heelhook", "Escape agarrando la cinta", "Escape clásico", "Ventajas de pararse"] },
      { titulo: "100 kilos", clases: ["Baseball No-Gi", "Lapel Choke lado cerca", "Paper cut (100 kg)", "Triángulo de brazo (100 kg)", "Kimura de 1 mano", "Control de Braulio", "Meat hook", "Mano de vaca con pecho"] },
      { titulo: "Espalda y Truck", clases: ["Romper postura con media nelson", "Ganchos asimétricos", "Variación 1 de bow and arrow", "Super bow and arrow", "Armbar desde espalda versión belly down", "Entrada a truck", "Calf slicer", "Retomar la espalda (Morada-Café)"] },
      { titulo: "Tortuga y Knee on Belly", clases: ["Tortuga · Anaconda", "Tortuga · Peruvian Necktie", "Tortuga · Gerbi choke", "Tortuga · Escape de Marcelo", "KoB · Drill de Knee on Belly", "KoB · Guillotina con crucifijo", "KoB · Darce", "KoB · Armbar de empujón", "KoB · Tomar la espalda", "KoB · Escapar a un cuarto de guardia"] },
      { titulo: "Media guardia Arriba", clases: ["Conceptos de control (Media arriba)", "Head and Arm pass", "Inverted kesa pass", "Inverted Kesa a knee slice", "Kimura (Media arriba)", "Guillotina (Media arriba)", "Darce (Media arriba)", "Guillotina / Darce (Media arriba)"] },
      { titulo: "Media guardia Abajo", clases: ["Conceptos de Underhook", "Conceptos de frame", "Conceptos de Vectores", "Raspada de John 1", "Raspada de John 2", "Transición a espalda", "Recuperar Guardia", "Recuperar Control"] },
      { titulo: "Derribes", clases: ["Single leg con Gi", "Lapel drag y single leg", "Finta a jalar guardia y SL", "High crotch", "Double leg desde snap down", "Double leg con manos en el hombro", "Hip Check", "Deashi por la espalda", "Valley drop", "Manos al piso por la espalda", "Ouchi Gari", "Kouchi Gari", "De Ashi Barai", "Tai Otoshi", "Harai Goshi"] },
      { titulo: "Pasaje de Guardia", clases: ["Oponente Invertido", "Guard smash a back step", "Guard smash a monta", "Pasaje DLR invertido", "Pasaje Guardia Z"] },
      { titulo: "Guardia Abierta, Araña y Lasso", clases: ["Proto Guardia Abierta · Concepto de control", "Proto Guardia Abierta · Triángulo", "Proto Guardia Abierta · Omoplata", "Guardia Araña · Conceptos de control", "Guardia Araña · Triángulo", "Guardia Araña · Omoplata", "Guardia Araña · Raspada", "Guardia Araña · Escape de Pummel", "Lasso y Látigo · Entrada desde guardia araña", "Lasso y Látigo · Raspada básica 1", "Lasso y Látigo · Raspada básica 2", "Lasso y Látigo · Omoplata", "Lasso y Látigo · Escape"] },
      { titulo: "De la Riva y De la Riva Invertido", clases: ["Entrada a De la Riva", "Conceptos de control (DLR)", "Conceptos de raspada (DLR)", "Medio Berimbolo", "De la Riva a espalda", "Pasaje básico (DLR)", "DLR Invertido · Entrada desde combat stance", "DLR Invertido · Conceptos de control y elevar al oponente", "DLR Invertido · Recuperar el gancho externo", "DLR Invertido · Invertir a la pierna lejana"] },
      { titulo: "Leglocks (Outside Ashi, Russian Saddle y Honey Hole)", clases: ["Outside Ashi · Heelhook", "Outside Ashi · Knee Bar", "Outside Ashi · Toe Hold", "Outside Ashi a Russian Saddle", "Russian Saddle · Concepto", "Russian Saddle a Outside Ashi", "Russian Saddle a Honey Hole", "Russian Saddle · Mega Knee bar", "Honey Hole · Entrada a Ashi", "Honey Hole · Conceptos de control y medio triángulo", "Honey Hole · Leg lace", "Honey Hole · Heelhook invertido", "Honey Hole · Escape de Pummel"] },
      { titulo: "Pensamientos finales", clases: ["La importancia de saber enseñar", "No perderse en la complejidad de las técnicas", "Practicar lo básico", "Qué se espera de un cinta morada"] }
    ]
  },
  {
    id: "bjj_c5",
    titulo: "5. Jiu Jitsu con Dummy (Guía para entrenar en casa)",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "Calentamiento", clases: ["Ejercicios de movilidad"] },
      { titulo: "Monta (Dummy)", clases: ["Barra de brazo", "Americana", "Triángulo de brazo"] },
      { titulo: "100 kilos (Dummy)", clases: ["Americana 100 kilos", "Spinning armbar", "Kimura"] },
      { titulo: "Guardia cerrada (Dummy)", clases: ["Armbar de guardia cerrada", "Triángulo de guardia cerrada", "Cross Collar"] },
      { titulo: "Espalda (Dummy)", clases: ["Mata león", "Estrangulamiento de corbata", "Bow and Arrow", "Armbar"] },
      { titulo: "Ejercicios y Drills en casa", clases: ["100 kilos, monta, norte sur", "Drill de Knee on belly", "Armbar a Armbar opuesto", "Drill de toreada", "Drill de longstep", "Drill de knee slice", "Ejercicio de hombro en abdomen", "Ejercicio de elevar al oponente", "Drill del armbar perfecto"] }
    ]
  },
  {
    id: "bjj_c6",
    titulo: "6. Drills de movilidad y Berimbolo básico / De la Riva",
    profesor: "Niño de Rivera",
    modulos: [
      { titulo: "1. Movilidad y Berimbolo básico", clases: ["Drills de movilidad de Berimbolo", "Berimbolo básico"] },
      { titulo: "2. Jalar a guardia y entradas de pie", clases: ["2-1 Jalar a guardia sentada y Berimbolo", "2-2 Agarre de tobillo desde guardia sentada", "2-3 Jalón de collar y agarre de tobillo desde guardia sentada", "2-4 Berimbolo cuando defienden jalón de collar y agarre de tobillo", "2-5 Berimbolo desde guardia De La Riva", "2-6 Berimbolo con agarre contrario en el collar"] },
      { titulo: "3. Berimbolo y variantes", clases: ["3-1 Berimbolo variante cruzando piernas", "3-2 Toma de espalda cuando defienden berimbolo alejando cadera", "3-3 Raspada desde posición de berimbolo", "3-4 Berimbolo con transición a crab"] },
      { titulo: "4. Crab y variantes", clases: ["4-1 Toma de espalda desde crab", "4-2 Berimbolo desde crab", "4-3 Toma de espalda girando desde crab", "4-4 Toma de espalda desde crab usando una pierna como grapa", "4-5 Toma de espalda desde la variante de crab"] },
      { titulo: "5. De la Riva y control de collar", clases: ["5-1 Toma de espalda desde De La Riva desequilibrando la pierna", "5-2 Variante a leg drag desde De La Riva", "5-3 Raspada desde De La Riva cuando te pones de pie", "5-4 Toma de espalda desde De La Riva cuando te pones de pie", "5-5 Triángulo desde De La Riva"] },
      { titulo: "6. De la Riva y control de collar y manga", clases: ["6-1 Raspada desde De La Riva profunda con control de manga", "6-2 Llave de brazo desde De La Riva", "6-3 Raspada desde De La Riva con control de collar y manga"] },
      { titulo: "7 y 8. Control de cinta/pantalón y sin control superior", clases: ["7-1 Toma de espalda desde De La Riva con control de cinta", "8-1 Raspada de trípode", "8-2 Aquiles empezando desde De La Riva"] }
    ]
  }
];

const RESPIRACION_CATALOGO = [
  {
    id: "resp_diafragmatica", categoria: "calma", nombre: "Respiración Diafragmática", subtitulo: "Relajación base · Ritmo 4-6",
    tipoMotor: "ciclos", inhalar: 4, mantener1: 0, exhalar: 6, mantener2: 0, ciclos: 12,
    queHace: "Inhalación nasal lenta expandiendo el abdomen (4s) seguida de una exhalación más larga y suave (6s), sin forzar.",
    porQue: "Alargar la exhalación respecto a la inhalación activa el freno parasimpático a través del nervio vago y reduce las pulsaciones.",
    queMejora: "Baja la tensión física y el cortisol, optimiza la recuperación tras entrenar y prepara el cuerpo para el descanso o la apnea."
  },
  {
    id: "resp_coherencia_calma", categoria: "calma", nombre: "Coherencia Cardíaca (Calma)", subtitulo: "Equilibrio vagal · Ritmo 5-5",
    tipoMotor: "ciclos", inhalar: 5, mantener1: 0, exhalar: 5, mantener2: 0, ciclos: 18,
    queHace: "Ciclos continuos y fluidos de 5 segundos inhalando y 5 segundos exhalando (6 respiraciones por minuto) sin pausas bruscas.",
    porQue: "Resuena con la frecuencia natural del sistema barorreflejo (~0.1 Hz), sincronizando respiración, presión arterial y ritmo cardíaco.",
    queMejora: "Aumenta la variabilidad de la frecuencia cardíaca (HRV), aporta serenidad emocional y equilibra el sistema nervioso autónomo."
  },
  {
    id: "resp_478", categoria: "calma", nombre: "Técnica 4-7-8 (Sueño profundo)", subtitulo: "Sedación suave · 4-7-8",
    tipoMotor: "ciclos", inhalar: 4, mantener1: 7, exhalar: 8, mantener2: 0, ciclos: 8,
    queHace: "Inhala por la nariz en 4 segundos, mantén el aire 7 segundos sin tensión y exhala despacio por la boca durante 8 segundos.",
    porQue: "La pausa larga aumenta suavemente el CO₂ y la exhalación de 8 segundos dispara una respuesta parasimpática profunda.",
    queMejora: "Facilita conciliar el sueño, apaga el ruido mental nocturno y reduce la agitación tras días intensos."
  },
  {
    id: "resp_alterna", categoria: "calma", nombre: "Respiración Alterna (Nadi Shodhana)", subtitulo: "Equilibrio nasal izquierdo/derecho",
    tipoMotor: "alterna", inhalar: 4, mantener1: 2, exhalar: 6, mantener2: 0, ciclos: 10,
    queHace: "Tapa fosa derecha e inhala por la izquierda; cambia el dedo y exhala por la derecha; vuelve a inhalar por la derecha y exhala por la izquierda.",
    porQue: "Alternar el flujo aéreo entre ambas fosas nasales modula de forma equilibrada las ramas simpática y parasimpática.",
    queMejora: "Aporta claridad mental calmada, reduce la ansiedad difusa y equilibra el foco antes o después de jornadas largas."
  },
  {
    id: "resp_abeja", categoria: "calma", nombre: "Respiración de Abeja (Bhramari)", subtitulo: "Zumbido vagal laríngeo",
    tipoMotor: "abeja", inhalar: 4, mantener1: 0, exhalar: 8, mantener2: 0, ciclos: 8,
    queHace: "Inhala profundo por la nariz y exhala lentamente con los labios cerrados emitiendo un zumbido grave y continuo ('mmmm').",
    porQue: "La vibración física en la garganta y senos paranasales estimula directamente el nervio vago y multiplica la producción de óxido nítrico nasal.",
    queMejora: "Alivia la tensión de mandíbula y cabeza, despeja el estrés agudo y calma el sistema nervioso en menos de 2 minutos."
  },
  {
    id: "resp_cuadrada", categoria: "foco", nombre: "Respiración Cuadrada (Box Breathing)", subtitulo: "Foco bajo presión · 4-4-4-4",
    tipoMotor: "ciclos", inhalar: 4, mantener1: 4, exhalar: 4, mantener2: 4, ciclos: 12,
    queHace: "Cuatro fases iguales: 4s inhalar, 4s mantener lleno, 4s exhalar y 4s mantener vacío.",
    porQue: "La simetría temporal y las pausas controladas estabilizan los niveles de CO₂ y cortan la rumiación o dispersión mental sin inducir sueño.",
    queMejora: "Deja la mente despejada y serena bajo presión; ideal antes de estudiar temas densos o entrar a un examen/combate."
  },
  {
    id: "resp_suspiro", categoria: "foco", nombre: "Suspiro Fisiológico (Reset Rápido)", subtitulo: "Doble inhalación + exhalación larga",
    tipoMotor: "suspiro", inhalar: 3, mantener1: 1, exhalar: 8, mantener2: 0, ciclos: 5,
    queHace: "Haz una inhalación profunda por la nariz (3s), añade un segundo toque corto extra de aire (1s) y suelta muy despacio por la boca (8s).",
    porQue: "La doble inhalación reabre alvéolos pulmonares colapsados optimizando el intercambio gaseoso, y la exhalación larga frena el corazón en segundos.",
    queMejora: "Es la herramienta más rápida para cortar un pico de agobio, nervios o bloqueo mental en medio del estudio (basta con 3 a 5 ciclos)."
  },
  {
    id: "resp_coherencia_foco", categoria: "foco", nombre: "Coherencia Cardíaca 5-5 (3 min)", subtitulo: "Preparación pre-estudio",
    tipoMotor: "ciclos", inhalar: 5, mantener1: 0, exhalar: 5, mantener2: 0, ciclos: 18,
    queHace: "Inhalación nasal suave de 5s y exhalación continua de 5s durante 3 minutos exactos (18 ciclos) antes de abrir los libros.",
    porQue: "Sincroniza el ritmo cardíaco con la corteza prefrontal, reduciendo el ruido simpático sin bajar el nivel de alerta.",
    queMejora: "Coloca el cerebro en estado óptimo de atención sostenida y retención de memoria antes de un bloque de estudio."
  },
  {
    id: "resp_activacion_suave", categoria: "foco", nombre: "Activación Suave 6-0-2-0 (Anti-pereza)", subtitulo: "Despeje sin hiperventilar",
    tipoMotor: "ciclos", inhalar: 6, mantener1: 0, exhalar: 2, mantener2: 0, ciclos: 12,
    queHace: "Inhalación amplia y llena de 6 segundos seguida de una exhalación corta, limpia y enérgica de 2 segundos, sin pausas.",
    porQue: "Al durar más la inhalación que la exhalación, eleva suavemente el tono simpático y la alerta cortical sin provocar mareo.",
    queMejora: "Quita la pesadez mental, la pereza al empezar o la somnolencia de sobremesa antes de ponerte a estudiar."
  },
  {
    id: "resp_kapalabhati", categoria: "energia", nombre: "Kapalabhati (Cráneo Brillante)", subtitulo: "Exhalaciones rápidas abdominales",
    tipoMotor: "rapida", bombeos: 30, rondas: 3, pausaSeg: 20, ritmoMs: 650,
    queHace: "Exhalaciones cortas, secas y activas metiendo el ombligo hacia dentro por la nariz; la inhalación sucede sola de forma pasiva.",
    porQue: "El bombeo diafragmático rápido activa el sistema nervioso simpático, despeja las vías respiratorias y aumenta la alerta.",
    queMejora: "Eleva la energía por la mañana o antes de entrenar, mejora la movilidad del diafragma y despeja la mente."
  },
  {
    id: "resp_fuego", categoria: "energia", nombre: "Respiración de Fuego (Bhastrika)", subtitulo: "Inhalación y exhalación vigorosas",
    tipoMotor: "rapida", bombeos: 25, rondas: 3, pausaSeg: 25, ritmoMs: 800,
    queHace: "Ciclos rápidos e iguales de inhalación profunda y exhalación vigorosa por la nariz, seguidos de una breve pausa de integración.",
    porQue: "Genera una descarga controlada de activación simpática, calor corporal y oxigenación dinámica.",
    queMejora: "Aumenta el vigor físico, el enfoque antes de series pesadas o combates y combate la fatiga."
  },
  {
    id: "resp_wimhof", categoria: "energia", nombre: "Método Wim Hof", subtitulo: "30 respiraciones + Retención vacío + 15s",
    tipoMotor: "wimhof", bombeos: 30, rondas: 3, recuperacionSeg: 15, ritmoMs: 1500,
    queHace: "30 respiraciones profundas (inhalar lleno, soltar sin forzar), exhalar y aguantar en vacío con cronómetro; después inhalar profundo y aguantar 15 segundos.",
    porQue: "Las 30 respiraciones reducen temporalmente el CO₂ en sangre retrasando el reflejo respiratorio y liberando adrenalina controlada.",
    queMejora: "Aumenta la tolerancia al malestar, la energía matutina y la capacidad de mantener la calma bajo estrés físico."
  }
];

const APNEA_GUIA = {
  diafragmatica: "La respiración diafragmática previa (2 minutos a ritmo 4-6) reduce las pulsaciones en reposo, baja el consumo basal de oxígeno y calma el sistema nervioso. Regla de oro: si notas tensión, aceleración cardíaca o nerviosismo, cambia inmediatamente al ritmo 4-8 para activar el freno vagal antes de empezar las apneas.",
  diferencia: "Modo CO₂ (apneas fijas, descansos cada vez más cortos): acostumbra al cerebro a tolerar la acumulación de dióxido de carbono, que es lo que dispara las ganas de respirar y las contracciones del diafragma. Modo O₂ (descansos fijos, apneas cada vez más largas): expone al organismo de forma gradual a niveles más bajos de oxígeno partiendo siempre recuperado.",
  ajuste: "Empieza configurando tu Marca Personal (PB) real y cómoda. Para CO₂ usa entre el 40 % y 55 % de tu PB; para O₂ escala progresivamente desde el 45 % hasta el 75-80 % de tu PB. Si aparecen contracciones muy tempranas o tensión alta, reduce 5-10 segundos el objetivo y vuelve a priorizar exhalaciones largas (4-8).",
  seguridad: "Seguridad obligatoria: practica siempre en seco, sentado o tumbado en un lugar seguro. Nunca realices tablas de apnea ni Wim Hof en el agua, en la ducha ni conduciendo."
};

const DEFAULT_RUTINAS = [
  { id: "rut_hipertrofia_base", nombre: "Fuerza / Hipertrofia Base", disciplina: "Hipertrofia", ejercicios: ["ex_empuje_cadera_barra", "ex_remo_inclinado_barra", "ex_press_landmine", "ex_abd_brazos_largos"] },
  { id: "rut_estabilidad_iso", nombre: "Estabilidad, Core e Isométricos", disciplina: "Fuerza Funcional e Isométricos", ejercicios: ["ex_iso_plancha_rkc", "ex_iso_plancha_lateral", "ex_iso_dead_bug", "ex_iso_wall_sit", "ex_iso_soleo_talon", "ex_iso_dead_hang"] },
  { id: "rut_movilidad_bjj", nombre: "Movilidad Cadera y Cuadrupedia", disciplina: "Movilidad", ejercicios: ["ex_mov_9090_cadera", "ex_mov_bear_crawl", "ex_elevaciones_twy", "ex_curl_tibial"] }
];

const HIIT_PRESETS = [
  { id: "hiit_tabata_burpees", nombre: "Tabata 1 Ejercicio (Burpees)", trabajo: 20, descanso: 10, rondas: 8, ejercicios: ["ex_hiit_burpees"] },
  { id: "hiit_tabata_kb", nombre: "Tabata 1 Ejercicio (Kettlebell Swing)", trabajo: 20, descanso: 10, rondas: 8, ejercicios: ["ex_hiit_kb_swing"] },
  { id: "hiit_circuito_4", nombre: "Circuito Combinado 4 Ejercicios (x2 vueltas)", trabajo: 30, descanso: 15, rondas: 8, ejercicios: ["ex_hiit_burpees", "ex_hiit_kb_swing", "ex_hiit_mountain_climbers", "ex_hiit_jumping_jacks"] }
];

const OPEN_LIB_MUSCLES_ES = [
  { id: 'abductors', label: 'Abductores' },
  { id: 'abs', label: 'Abdominales' },
  { id: 'adductors', label: 'Aductores' },
  { id: 'biceps', label: 'Bíceps' },
  { id: 'calves', label: 'Gemelos / Sóleo' },
  { id: 'cardiovascular system', label: 'Cardio' },
  { id: 'delts', label: 'Hombros (Deltoides)' },
  { id: 'forearms', label: 'Antebrazos' },
  { id: 'glutes', label: 'Glúteos' },
  { id: 'hamstrings', label: 'Isquiotibiales' },
  { id: 'lats', label: 'Dorsales' },
  { id: 'pectorals', label: 'Pectorales' },
  { id: 'quads', label: 'Cuádriceps' },
  { id: 'serratus anterior', label: 'Serrato anterior' },
  { id: 'spine', label: 'Espalda baja / Erectores' },
  { id: 'traps', label: 'Trapecios' },
  { id: 'triceps', label: 'Tríceps' },
  { id: 'upper back', label: 'Espalda alta' }
];