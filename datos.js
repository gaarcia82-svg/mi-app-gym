const DB_KEY = 'MiAppGym_Pro_v6';
const DB_KEY_PREV = 'MiAppGym_Pro_v5';
const FIREBASE_URL = "https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app";
const CLAVE_SECRETA = "1882";

const DEFAULT_GRUPOS = [
  'Empuje',
  'Tracción',
  'Pierna Anterior',
  'Cadena Posterior',
  'Glúteos',
  'Hombro',
  'Brazos',
  'Abdominales / Core',
  'Movilidad / Fascia',
  'Cuello / Facial'
];

const DEFAULT_EJERCICIOS = [
  {
    id: 'ej-1',
    nombre: 'Sentadilla · Barra de pesas',
    disciplina: 'Hipertrofia',
    musculo: 'Pierna Anterior',
    musculoPrincipal: 'Cuádriceps, Glúteos',
    equipo: 'Barra de pesas',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Coloca la barra sobre los trapecios, pies a la anchura de los hombros y puntas ligeramente abiertas.',
    ejecucion: 'Inhala, activa el abdomen y desciende llevando la cadera atrás y abajo.\nSube empujando el suelo con toda la planta del pie hasta extender caderas y rodillas.',
    consejos: 'Mantén la espalda neutra en todo momento.\nAlinea las rodillas en dirección a las puntas de los pies.\nControla la bajada sin rebotar abajo.',
    notas: ''
  },
  {
    id: 'ej-2',
    nombre: 'Press de banca · Barra de pesas',
    disciplina: 'Hipertrofia',
    musculo: 'Empuje',
    musculoPrincipal: 'Pectoral mayor, Tríceps',
    equipo: 'Barra de pesas y banco',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Túmbate en el banco con los ojos bajo la barra, pies firmes en el suelo y escápulas retraídas.',
    ejecucion: 'Desciende la barra de forma controlada hacia la parte media-baja del pecho.\nEmpuja hacia arriba y ligeramente atrás exhalando al subir.',
    consejos: 'Mantén los codos a unos 45 grados del torso.\nNo despegues los glúteos del banco.',
    notas: ''
  },
  {
    id: 'ej-3',
    nombre: 'Remo sentado (Agarre ancho) · Cable',
    disciplina: 'Hipertrofia',
    musculo: 'Tracción',
    musculoPrincipal: 'Dorsal ancho, Romboides, Trapecios',
    equipo: 'Polea / Cable',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Siéntate erguido con las rodillas ligeramente flexionadas y sujeta la barra con agarre ancho.',
    ejecucion: 'Lleva los codos hacia atrás juntando escápulas hasta acercar la barra al esternón.\nVuelve a extender los brazos despacio manteniendo tensión.',
    consejos: 'Evita balancear el torso hacia atrás.\nMantén los hombros lejos de las orejas.',
    notas: ''
  },
  {
    id: 'ej-4',
    nombre: 'Zancada · Mancuerna',
    disciplina: 'Hipertrofia',
    musculo: 'Pierna Anterior',
    musculoPrincipal: 'Cuádriceps, Glúteo mayor',
    equipo: 'Mancuernas',
    modo: 'repeticiones',
    porLado: true,
    img1: '',
    img2: '',
    preparacion: 'De pie con una mancuerna en cada mano y el torso erguido.',
    ejecucion: 'Da un paso firme hacia delante y flexiona ambas rodillas hasta cerca de 90 grados.\nEmpuja con el pie adelantado para volver a la posición inicial.',
    consejos: 'Mantén la rodilla estable sin que colapse hacia dentro.\nReparte el esfuerzo entre ambos lados por igual.',
    notas: ''
  },
  {
    id: 'ej-5',
    nombre: 'Extensión de tríceps · Polea',
    disciplina: 'Hipertrofia',
    musculo: 'Brazos',
    musculoPrincipal: 'Tríceps braquial',
    equipo: 'Polea / Cable',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'De pie frente a la polea alta, sujeta la cuerda o barra y pega los codos a los costados.',
    ejecucion: 'Extiende los antebrazos hacia abajo contrayendo fuerte el tríceps.\nRegresa de forma controlada sin mover los codos hacia delante.',
    consejos: 'Mantén los codos fijos junto al torso.\nHaz una pausa de 1 segundo en la extensión máxima.',
    notas: ''
  },
  {
    id: 'ej-6',
    nombre: 'Peso muerto rumano · Mancuernas',
    disciplina: 'Hipertrofia',
    musculo: 'Cadena Posterior',
    musculoPrincipal: 'Isquiotibiales, Glúteos',
    equipo: 'Mancuernas',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Sujeta las mancuernas delante de los muslos con rodillas semibloqueadas y pecho alto.',
    ejecucion: 'Desplaza la cadera hacia atrás deslizando las mancuernas pegadas a las piernas.\nCuando notes tensión en isquios, contrae glúteos para extender la cadera.',
    consejos: 'No redondees la zona lumbar.\nEl movimiento nace de la bisagra de cadera, no de doblar rodillas.',
    notas: ''
  },
  {
    id: 'ej-7',
    nombre: 'Plancha Isométrica',
    disciplina: 'Hipertrofia',
    musculo: 'Abdominales / Core',
    musculoPrincipal: 'Transverso abdominal, Recto abdominal',
    equipo: 'Peso corporal',
    modo: 'tiempo',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Apoya los antebrazos debajo de los hombros y extiende las piernas apoyando puntas de los pies.',
    ejecucion: 'Contrae abdomen y glúteos manteniendo el cuerpo en línea recta durante el tiempo establecido.',
    consejos: 'No hundas la zona lumbar.\nRespira de forma fluida sin bloquear el diafragma.',
    notas: ''
  },
  {
    id: 'ej-8',
    nombre: 'Abdominales de brazos largos',
    disciplina: 'Hipertrofia',
    musculo: 'Abdominales / Core',
    musculoPrincipal: 'Abdominales',
    equipo: 'Peso corporal',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Túmbate de espaldas con las rodillas dobladas y los pies apoyados en el suelo ligeramente separados. Estira los brazos por encima de la cabeza y pon una mano encima de la otra.',
    ejecucion: 'Exhala y contrae los abdominales para levantar los hombros del suelo.\nHaz una pausa en la parte superior, inhala y vuelve a la posición inicial despacio y repite.',
    consejos: 'No tenses ni tires del cuello.\nMantén el tronco tenso durante el ejercicio.\nExhala mientras contraes los abdominales para levantar los hombros del suelo.\nInhala mientras vuelves lentamente a la posición inicial.',
    notas: ''
  },
  {
    id: 'ej-9',
    nombre: '90/90 Movilidad de Cadera',
    disciplina: 'Movilidad y Estiramientos',
    musculo: 'Movilidad / Fascia',
    musculoPrincipal: 'Rotadores de cadera, Glúteo medio',
    equipo: 'Peso corporal',
    modo: 'tiempo',
    porLado: true,
    img1: '',
    img2: '',
    preparacion: 'Siéntate en el suelo con ambas piernas dobladas a 90 grados (una en rotación externa delante y otra interna detrás).',
    ejecucion: 'Mantén el pecho erguido e inclina ligeramente el tronco hacia la pierna delantera respirando profundo.\nCambia de lado de forma controlada.',
    consejos: 'Evita encorvar la espalda baja.\nAcompaña el estiramiento con exhalaciones largas.',
    notas: ''
  },
  {
    id: 'ej-10',
    nombre: 'Elevaciones T-W-Y',
    disciplina: 'Movilidad y Estiramientos',
    musculo: 'Hombro',
    musculoPrincipal: 'Deltoides posterior, Trapecio inferior',
    equipo: 'Peso corporal',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Tumbado boca abajo o inclinado hacia delante con la espalda neutra.',
    ejecucion: 'Eleva los brazos formando una T, luego una W retrayendo escápulas y finalmente una Y con pulgares arriba.',
    consejos: 'Prioriza el control escapular sobre la velocidad.\nNo encojas los hombros hacia las orejas.',
    notas: ''
  },
  {
    id: 'ej-11',
    nombre: 'Fortalecimiento de Cuello · Arnés',
    disciplina: 'BJJ',
    musculo: 'Cuello / Facial',
    musculoPrincipal: 'Esternocleidomastoideo, Esplenio',
    equipo: 'Arnés de cuello',
    modo: 'repeticiones',
    porLado: false,
    img1: '',
    img2: '',
    preparacion: 'Sentado en un banco con la espalda recta y el arnés ajustado con carga moderada.',
    ejecucion: 'Realiza flexiones o extensiones lentas y controladas sin tirones.',
    consejos: 'Usa peso progresivo y nunca fuerces el rango extremo.\nCalienta movilidad cervical antes de empezar.',
    notas: ''
  }
];

const DEFAULT_RUTINAS = [
  {
    id: 'rut-gemini-a',
    nombre: 'Gemini A',
    completada: 0,
    kgTotales: 0,
    ejercicios: [
      { id: 'ej-1', nombre: 'Sentadilla · Barra de pesas', musculo: 'Pierna Anterior', modo: 'repeticiones', porLado: false, series: 3, reps: 8, peso: 70 },
      { id: 'ej-2', nombre: 'Press de banca · Barra de pesas', musculo: 'Empuje', modo: 'repeticiones', porLado: false, series: 3, reps: 8, peso: 70 },
      { id: 'ej-3', nombre: 'Remo sentado (Agarre ancho) · Cable', musculo: 'Tracción', modo: 'repeticiones', porLado: false, series: 3, reps: 8, peso: 55 },
      { id: 'ej-4', nombre: 'Zancada · Mancuerna', musculo: 'Pierna Anterior', modo: 'repeticiones', porLado: true, series: 3, reps: 8, peso: 16 },
      { id: 'ej-5', nombre: 'Extensión de tríceps · Polea', musculo: 'Brazos', modo: 'repeticiones', porLado: false, series: 3, reps: 12, peso: 25 },
      { id: 'ej-7', nombre: 'Plancha Isométrica', musculo: 'Abdominales / Core', modo: 'tiempo', porLado: false, series: 3, reps: 60, peso: 0 }
    ]
  }
];

const DEFAULT_FACIAL = [
  {
    id: 'fac-menton',
    titulo: 'Eliminar Doble Mentón',
    color: 'grad-teal',
    desc: 'Tonifica la zona submentoniana y mejora el contorno mandibular.',
    ejercicios: [
      { nombre: 'Giro de lengua', seg: 60 },
      { nombre: 'Giro de lado a lado', seg: 60 },
      { nombre: 'Estiramiento de hioides', seg: 60 },
      { nombre: 'Empuje de barbilla', seg: 60 },
      { nombre: 'Cara de pez sonriente', seg: 60 },
      { nombre: 'Masaje de barbilla a orejas', seg: 60 },
      { nombre: 'Masaje de cuello', seg: 60 }
    ]
  },
  {
    id: 'fac-asimetria',
    titulo: 'Arregla tu Rostro Asimétrico',
    color: 'grad-sky',
    desc: 'Relajación muscular dirigida para equilibrar la tensión de ambos lados.',
    ejercicios: [
      { nombre: 'Masaje masetero (Lado tenso)', seg: 60 },
      { nombre: 'Elevación de mejilla unilateral', seg: 60 },
      { nombre: 'Estiramiento lateral de cuello', seg: 60 },
      { nombre: 'Relajación mandibular suave', seg: 60 }
    ]
  },
  {
    id: 'fac-frente',
    titulo: 'Frente y Entrecejo',
    color: 'grad-indigo',
    desc: 'Descarga tensión frontal y suaviza líneas de expresión.',
    ejercicios: [
      { nombre: 'Alisado de frente hacia sienes', seg: 60 },
      { nombre: 'Presión suave en entrecejo', seg: 60 },
      { nombre: 'Relajación orbicular de ojos', seg: 60 }
    ]
  }
];

const PACK_LOCAL_EXTRA = [
  {
    nombre: 'Empuje de cadera · Barra de pesas',
    disciplina: 'Hipertrofia',
    musculo: 'Glúteos',
    musculoPrincipal: 'Glúteo mayor',
    equipo: 'Barra de pesas y banco',
    modo: 'repeticiones',
    porLado: false,
    preparacion: 'Apoya la parte alta de la espalda en un banco, barra acolchada sobre la pelvis y pies planos en el suelo.',
    ejecucion: 'Empuja con los talones elevando la cadera hasta alinear hombros, cadera y rodillas.\nAprieta glúteos arriba 1 segundo y baja con control.',
    consejos: 'Mantén la barbilla ligeramente recogida.\nEvita hiperextender la zona lumbar.'
  },
  {
    nombre: 'Swing con Kettlebell',
    disciplina: 'Cardio y HIIT',
    musculo: 'Cadena Posterior',
    musculoPrincipal: 'Glúteos, Isquiotibiales, Core',
    equipo: 'Kettlebell',
    modo: 'repeticiones',
    porLado: false,
    preparacion: 'Pies algo más anchos que los hombros, kettlebell delante y espalda neutra.',
    ejecucion: 'Impulsa la pesa hacia atrás entre las piernas con bisagra de cadera.\nExtiende la cadera de forma explosiva proyectando la kettlebell a la altura del pecho.',
    consejos: 'Los brazos actúan como cuerdas, la fuerza sale de la cadera.\nNo hagas sentadilla; haz bisagra.'
  },
  {
    nombre: 'Press Landmine a una mano',
    disciplina: 'Hipertrofia',
    musculo: 'Hombro',
    musculoPrincipal: 'Deltoides anterior, Serrato, Tríceps',
    equipo: 'Barra Landmine',
    modo: 'repeticiones',
    porLado: true,
    preparacion: 'De pie o media rodilla sujetando el extremo de la barra a la altura del hombro.',
    ejecucion: 'Empuja hacia delante y arriba extendiendo el brazo sin rotar el torso.\nBaja controlado hasta el hombro.',
    consejos: 'Activa el abdomen para evitar inclinarte hacia atrás.\nIdeal para salud de hombro.'
  },
  {
    nombre: 'Elevación de Tibial · Barra Tibialis',
    disciplina: 'Hipertrofia',
    musculo: 'Pierna Anterior',
    musculoPrincipal: 'Tibial anterior',
    equipo: 'Barra Tibialis',
    modo: 'repeticiones',
    porLado: false,
    preparacion: 'Sentado con las pantorrillas apoyadas en un banco y los tobillos libres con la barra tibial colocada.',
    ejecucion: 'Lleva los empeines hacia las espinillas al máximo rango.\nDesciende lentamente hasta extender el tobillo.',
    consejos: 'Controla el descenso 2 segundos.\nFortalece la rodilla y el tobillo.'
  },
  {
    nombre: 'Remo en suspensión · TRX',
    disciplina: 'Hipertrofia',
    musculo: 'Tracción',
    musculoPrincipal: 'Dorsal, Trapecio medio, Bíceps',
    equipo: 'TRX',
    modo: 'repeticiones',
    porLado: false,
    preparacion: 'Inclina el cuerpo hacia atrás sujetando las asas del TRX con el cuerpo totalmente recto.',
    ejecucion: 'Tracciona llevando el pecho hacia las manos juntando escápulas.\nDesciende controladamente.',
    consejos: 'Cuanto más horizontales los pies, mayor dificultad.\nMantén glúteos y abdomen firmes.'
  },
  {
    nombre: 'Bear Crawl (Paso del Oso)',
    disciplina: 'Movilidad y Estiramientos',
    musculo: 'Abdominales / Core',
    musculoPrincipal: 'Core, Hombros, Cuádriceps',
    equipo: 'Peso corporal',
    modo: 'tiempo',
    porLado: false,
    preparacion: 'A cuatro apoyos con las manos bajo hombros y rodillas elevadas a 2 cm del suelo.',
    ejecucion: 'Avanza mano derecha y pie izquierdo simultáneamente con pasos cortos manteniendo la espalda plana.',
    consejos: 'Evita balancear las caderas.\nExcelente transferencia para BJJ y estabilidad.'
  }
];

const DEFAULT_STATE = {
  _ultimaActualizacion: 0,
  tema: 'light',
  apneaPB: 30,
  gruposMusculares: DEFAULT_GRUPOS,
  catalogoEjercicios: DEFAULT_EJERCICIOS,
  rutinas: DEFAULT_RUTINAS,
  sesiones: [],
  videos: [],
  diario: [],
  agenda: [],
  biblioteca: [],
  pesos: [{ fecha: new Date().toISOString().slice(0, 10), kg: 84.0 }]
};

function normalizarTexto(txt) {
  return String(txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function coincideBusqueda(textoObjetivo, consulta) {
  const q = normalizarTexto(consulta);
  if (!q) return true;
  const target = normalizarTexto(textoObjetivo);
  return q.split(/\s+/).every(palabra => target.includes(palabra));
}

function obtenerIniciales(nombre) {
  const palabras = String(nombre || 'EJ').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase();
  return (palabras[0] || 'EJ').slice(0, 2).toUpperCase();
}

function hoyISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizarEjercicio(e) {
  const esTiempo = e.modo === 'tiempo';
  const esUniAntiguo = e.modo === 'unilateral';
  return {
    id: e.id || ('ej-' + Date.now() + Math.random().toString(36).slice(2, 6)),
    nombre: e.nombre || 'Ejercicio',
    disciplina: e.disciplina || 'Hipertrofia',
    musculo: e.musculo || 'General',
    musculoPrincipal: e.musculoPrincipal || e.musculo || '',
    equipo: e.equipo || 'Peso corporal',
    modo: esTiempo ? 'tiempo' : 'repeticiones',
    porLado: typeof e.porLado === 'boolean' ? e.porLado : esUniAntiguo,
    img1: e.img1 || '',
    img2: e.img2 || '',
    preparacion: e.preparacion || '',
    ejecucion: e.ejecucion || '',
    consejos: e.consejos || '',
    notas: e.notas || ''
  };
}

function normalizarDB(parsed) {
  const base = {
    ...DEFAULT_STATE,
    ...(parsed || {})
  };
  base.gruposMusculares = Array.isArray(base.gruposMusculares) && base.gruposMusculares.length ? base.gruposMusculares : [...DEFAULT_GRUPOS];
  base.catalogoEjercicios = Array.isArray(base.catalogoEjercicios) && base.catalogoEjercicios.length
    ? base.catalogoEjercicios.map(normalizarEjercicio)
    : DEFAULT_EJERCICIOS.map(normalizarEjercicio);
  base.rutinas = Array.isArray(base.rutinas) && base.rutinas.length ? base.rutinas : JSON.parse(JSON.stringify(DEFAULT_RUTINAS));
  base.sesiones = Array.isArray(base.sesiones) ? base.sesiones : [];
  base.agenda = Array.isArray(base.agenda) ? base.agenda : [];
  base.diario = Array.isArray(base.diario) ? base.diario : [];
  base.biblioteca = Array.isArray(base.biblioteca) ? base.biblioteca : [];
  base.videos = Array.isArray(base.videos) ? base.videos : [];
  base.pesos = Array.isArray(base.pesos) && base.pesos.length ? base.pesos : [{ fecha: hoyISO(), kg: 84.0 }];
  return base;
}

function cargarDB() {
  try {
    let raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const prev = localStorage.getItem(DB_KEY_PREV);
      if (prev) raw = prev;
    }
    if (!raw) return normalizarDB(JSON.parse(JSON.stringify(DEFAULT_STATE)));
    return normalizarDB(JSON.parse(raw));
  } catch (e) {
    return normalizarDB(JSON.parse(JSON.stringify(DEFAULT_STATE)));
  }
}

function guardarDBLocal(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function setSyncBadge(estado, texto) {
  const el = document.getElementById('sync-status');
  if (!el) return;
  el.textContent = texto;
  el.className = `sync-pill sync-${estado}`;
}

async function guardarDB(db) {
  db._ultimaActualizacion = Date.now();
  guardarDBLocal(db);
  setSyncBadge('saving', '🟡 Guardando...');
  try {
    const res = await fetch(`${FIREBASE_URL}/${CLAVE_SECRETA}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(db)
    });
    if (!res.ok) throw new Error('Permiso denegado en Firebase');
    setSyncBadge('ok', '🟢 Nube OK');
  } catch (err) {
    setSyncBadge('err', '🔴 Error Nube');
    console.error('Error guardando en Firebase:', err);
  }
}

async function sincronizarDesdeNube(manual = false) {
  setSyncBadge('saving', '🟡 Sincronizando...');
  try {
    const res = await fetch(`${FIREBASE_URL}/${CLAVE_SECRETA}.json?t=${Date.now()}`);
    if (!res.ok) throw new Error('Error lectura Firebase');
    const nube = await res.json();
    const local = cargarDB();

    if (nube && typeof nube === 'object') {
      const tsNube = nube._ultimaActualizacion || 0;
      const tsLocal = local._ultimaActualizacion || 0;
      if (tsNube >= tsLocal) {
        guardarDBLocal(normalizarDB(nube));
      } else if (tsLocal > 0) {
        await guardarDB(local);
      }
    } else if (local._ultimaActualizacion > 0) {
      await guardarDB(local);
    }
    setSyncBadge('ok', '🟢 Nube OK');
    if (typeof refrescarVistaActual === 'function') refrescarVistaActual();
    if (manual) alert('Sincronización completada con éxito.');
  } catch (e) {
    setSyncBadge('err', '🔴 Sin conexión / Reglas');
    if (manual) alert('No se pudo conectar con Firebase. Revisa que las Reglas en Firebase tengan la clave "' + CLAVE_SECRETA + '" con .read y .write en true.');
  }
}

function exportarJSON() {
  const db = cargarDB();
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `MiAppGym_Backup_${hoyISO()}.json`;
  a.click();
}

function importarJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      await guardarDB(normalizarDB(parsed));
      alert('Copia de seguridad cargada y subida a la nube.');
      location.reload();
    } catch {
      alert('El archivo seleccionado no es un JSON válido.');
    }
  };
  reader.readAsText(file);
}

function exportarWord() {
  const db = cargarDB();
  const desde = document.getElementById('rep-desde').value || '2000-01-01';
  const hasta = document.getElementById('rep-hasta').value || '2099-12-31';
  const filtradas = db.sesiones.filter(s => s.fecha >= desde && s.fecha <= hasta);
  const totalMin = filtradas.reduce((a, b) => a + (Number(b.minutos) || 0), 0);
  const totalVol = filtradas.reduce((a, b) => a + (Number(b.volumen) || 0), 0);

  const filasHtml = filtradas.map(s => {
    const mins = Number(s.minutos) || 0;
    const vol = Math.round(Number(s.volumen) || 0);
    const notas = s.notas || '';
    return `<tr><td>${s.fecha}</td><td>${s.disciplina}</td><td>${s.nombre}</td><td>${mins}</td><td>${vol}</td><td>${notas}</td></tr>`;
  }).join('');

  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
    <head><meta charset='utf-8'><title>Informe MiAppGym</title></head>
    <body style="font-family:Segoe UI, Arial, sans-serif;">
      <h1 style="color:#1d4ed8;">Informe Personal MiAppGym</h1>
      <p><strong>Periodo:</strong> ${desde} hasta ${hasta}</p>
      <p><strong>Sesiones:</strong> ${filtradas.length} &nbsp;|&nbsp; <strong>Tiempo total:</strong> ${totalMin} min &nbsp;|&nbsp; <strong>Volumen movido:</strong> ${Math.round(totalVol)} kg</p>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse; width:100%; font-size:12px;">
        <tr style="background:#eff6ff;"><th>Fecha</th><th>Disciplina</th><th>Actividad / Rutina</th><th>Min</th><th>Volumen (kg)</th><th>Notas</th></tr>
        ${filasHtml}
      </table>
    </body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Informe_MiAppGym_${desde}_${hasta}.doc`;
  a.click();
}