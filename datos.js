// ============================================================================
// DATOS.JS - Configuración, Persistencia y Catálogos de MiAppGym v6
// Conserva tu clave local ('MiAppGym_Pro_v5') y tu Firebase ('/1882.json').
// ============================================================================

const DB_KEY = 'MiAppGym_Pro_v5';
const FIREBASE_URL = "https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app";
const CLAVE_SECRETA = "1882";

// --- 1. GRUPOS MUSCULARES ---
const DEFAULT_GRUPOS = [
  'Empuje',
  'Tracción',
  'Pierna Anterior',
  'Cadena Posterior',
  'Core / Facial / Cuello',
  'General'
];

// --- 2. CATÁLOGO BASE DE EJERCICIOS (Hipertrofia, Isométricos, Movilidad, HIIT) ---
const DEFAULT_EJERCICIOS = [
  {"id": "ej-1", "nombre": "Sentadilla · Barra de pesas", "disciplina": "Hipertrofia", "musculo": "Pierna Anterior", "modo": "bilateral", "notas": "Espalda neutra, bajar controlado.", "img1": "", "img2": ""},
  {"id": "ej-2", "nombre": "Press de banca · Barra de pesas", "disciplina": "Hipertrofia", "musculo": "Empuje", "modo": "bilateral", "notas": "Escápulas retraídas.", "img1": "", "img2": ""},
  {"id": "ej-3", "nombre": "Remo sentado (Agarre ancho) · Cable", "disciplina": "Hipertrofia", "musculo": "Tracción", "modo": "bilateral", "notas": "Tirar hacia el esternón.", "img1": "", "img2": ""},
  {"id": "ej-4", "nombre": "Zancada · Mancuerna (Por lado)", "disciplina": "Hipertrofia", "musculo": "Pierna Anterior", "modo": "unilateral", "notas": "Rodilla estable, torso erguido.", "img1": "", "img2": ""},
  {"id": "ej-5", "nombre": "Tirón frontal · Cable", "disciplina": "Hipertrofia", "musculo": "Tracción", "modo": "bilateral", "notas": "Codos hacia abajo y atrás.", "img1": "", "img2": ""},
  {"id": "ej-6", "nombre": "Peso muerto rumano · Mancuernas", "disciplina": "Hipertrofia", "musculo": "Cadena Posterior", "modo": "bilateral", "notas": "Bisagra de cadera, tensión en isquios.", "img1": "", "img2": ""},
  {"id": "ej-7", "nombre": "Plancha Isométrica RKC", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "Abdomen, glúteos y cuádriceps activos sin hundir lumbar.", "img1": "", "img2": ""},
  {"id": "ej-iso-lat", "nombre": "Plancha lateral isométrica (Por lado)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Core / Facial / Cuello", "modo": "unilateral", "notas": "Codo bajo el hombro, cadera alineada.", "img1": "", "img2": ""},
  {"id": "ej-iso-deadbug", "nombre": "Dead Bug isométrico", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "Presiona palmas contra muslos pegando lumbar al suelo.", "img1": "", "img2": ""},
  {"id": "ej-iso-pallof", "nombre": "Press Pallof isométrico (Anti-rotación)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Core / Facial / Cuello", "modo": "unilateral", "notas": "Brazos extendidos frente al esternón resistiendo el giro.", "img1": "", "img2": ""},
  {"id": "ej-iso-wallsit", "nombre": "Sentadilla isométrica en pared (Wall Sit)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Pierna Anterior", "modo": "tiempo", "notas": "Rodillas a 90°, espalda apoyada, sin manos en muslos.", "img1": "", "img2": ""},
  {"id": "ej-iso-gluteo", "nombre": "Puente de glúteo isométrico a una pierna", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Cadena Posterior", "modo": "unilateral", "notas": "Pelvis nivelada sin que caiga el lado libre.", "img1": "", "img2": ""},
  {"id": "ej-iso-soleo", "nombre": "Elevación de talón isométrica (Sóleo / Aquiles)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Cadena Posterior", "modo": "unilateral", "notas": "Rodilla ligeramente doblada cargando base del dedo gordo.", "img1": "", "img2": ""},
  {"id": "ej-iso-hang", "nombre": "Colgado en barra (Dead Hang)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Tracción", "modo": "tiempo", "notas": "Descompresión de hombros y fuerza de agarre BJJ.", "img1": "", "img2": ""},
  {"id": "ej-iso-cervical", "nombre": "Isometría cervical suave (4 direcciones)", "disciplina": "Fuerza Funcional e Isométricos", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "Resistencia manual progresiva sin dolor.", "img1": "", "img2": ""},
  {"id": "ej-8", "nombre": "90/90 Cadera (Por lado)", "disciplina": "Movilidad y Estiramientos", "musculo": "General", "modo": "unilateral", "notas": "Rotación interna y externa suave (Piriforme / Glúteo menor).", "img1": "", "img2": ""},
  {"id": "ej-bear", "nombre": "Bear Crawl / Cuadrupedia (Tigre)", "disciplina": "Movilidad y Estiramientos", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "Rodillas a 2 cm del suelo, espalda plana.", "img1": "", "img2": ""},
  {"id": "ej-9", "nombre": "Rodillo Miofascial Dorsal y Lumbar", "disciplina": "Liberación Miofascial", "musculo": "Tracción", "modo": "tiempo", "notas": "Pasadas lentas respirando profundo.", "img1": "", "img2": ""},
  {"id": "ej-10", "nombre": "Giro de lengua y contorno mandibular", "disciplina": "Yoga y Estilismo Facial", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "10 giros a cada lado sin tensar cuello.", "img1": "", "img2": ""},
  {"id": "ej-hiit-1", "nombre": "Burpees", "disciplina": "Cardio y HIIT", "musculo": "General", "modo": "tiempo", "notas": "Ritmo constante, aterrizaje suave.", "img1": "", "img2": ""},
  {"id": "ej-hiit-2", "nombre": "Kettlebell Swing", "disciplina": "Cardio y HIIT", "musculo": "Cadena Posterior", "modo": "tiempo", "notas": "Bisagra de cadera explosiva.", "img1": "", "img2": ""},
  {"id": "ej-hiit-3", "nombre": "Escaladores (Mountain Climbers)", "disciplina": "Cardio y HIIT", "musculo": "Core / Facial / Cuello", "modo": "tiempo", "notas": "Cadera estable, manos firmes.", "img1": "", "img2": ""},
  {"id": "ej-11", "nombre": "Asalto Técnico / Sparring", "disciplina": "BJJ", "musculo": "General", "modo": "tiempo", "notas": "Control de respiración y postura.", "img1": "", "img2": ""}
];

// --- 3. RUTINAS PREDEFINIDAS ---
const DEFAULT_RUTINAS = [
  {
    id: 'rut-gemini-a',
    nombre: 'Gemini A',
    completada: 0,
    kgTotales: 0,
    ejercicios: [
      { nombre: 'Sentadilla · Barra de pesas', musculo: 'Pierna Anterior', modo: 'bilateral', series: 3, reps: 8, peso: 70 },
      { nombre: 'Press de banca · Barra de pesas', musculo: 'Empuje', modo: 'bilateral', series: 3, reps: 8, peso: 70 },
      { nombre: 'Remo sentado (Agarre ancho) · Cable', musculo: 'Tracción', modo: 'bilateral', series: 3, reps: 8, peso: 55 },
      { nombre: 'Zancada · Mancuerna (Por lado)', musculo: 'Pierna Anterior', modo: 'unilateral', series: 3, reps: 8, peso: 16 },
      { nombre: 'Tirón frontal · Cable', musculo: 'Tracción', modo: 'bilateral', series: 3, reps: 12, peso: 45 },
      { nombre: 'Plancha Isométrica RKC', musculo: 'Core / Facial / Cuello', modo: 'tiempo', series: 3, reps: 40, peso: 0 }
    ]
  }
];

// --- 4. RUTINAS DE YOGA FACIAL ---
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

// --- 5. ATLAS ANATÓMICO EN ESPAÑOL (26 MÚSCULOS CON ORIGEN, INSERCIÓN Y FUNCIÓN) ---
const ANATOMIA_ES = [
  {"id": "anat_piriforme", "nombre": "Piriforme", "nombreEn": "Piriformis", "region": "Cadera", "grupoApp": "Cadena Posterior", "origen": "Cara anterior del sacro", "insercion": "Borde superior del trocánter mayor del fémur", "funcion": "Rotación externa, abducción y extensión de la cadera"},
  {"id": "anat_gluteo_menor", "nombre": "Glúteo menor", "nombreEn": "Gluteus minimus", "region": "Cadera", "grupoApp": "Cadena Posterior", "origen": "Superficie externa del ilion (entre líneas glúteas anterior e inferior)", "insercion": "Trocánter mayor del fémur", "funcion": "Abducción de cadera, rotación interna (fibras anteriores) y estabilidad en el plano frontal"},
  {"id": "anat_gluteo_medio", "nombre": "Glúteo medio", "nombreEn": "Gluteus medius", "region": "Cadera", "grupoApp": "Cadena Posterior", "origen": "Superficie externa del ilion (cresta ilíaca y fosa glútea)", "insercion": "Cara lateral del trocánter mayor del fémur", "funcion": "Abducción de cadera y estabilización de la pelvis al caminar o apoyar una pierna"},
  {"id": "anat_gluteo_mayor", "nombre": "Glúteo mayor", "nombreEn": "Gluteus maximus", "region": "Cadera", "grupoApp": "Cadena Posterior", "origen": "Cresta ilíaca posterior, sacro y cóccix", "insercion": "Tracto iliotibial y tuberosidad glútea del fémur", "funcion": "Extensión potente de la cadera y rotación externa"},
  {"id": "anat_psoas", "nombre": "Psoas ilíaco", "nombreEn": "Iliopsoas", "region": "Cadera", "grupoApp": "Pierna Anterior", "origen": "Vértebras T12–L5 y fosa ilíaca interna", "insercion": "Trocánter menor del fémur", "funcion": "Flexión potente de la cadera y estabilización lumbar"},
  {"id": "anat_aductores", "nombre": "Aductores de cadera", "nombreEn": "Hip Adductors", "region": "Cadera", "grupoApp": "Pierna Anterior", "origen": "Rama inferior del pubis e isquion", "insercion": "Línea áspera del fémur", "funcion": "Aducción de la pierna y control de la guardia cerrada en BJJ"},
  {"id": "anat_cuadriceps", "nombre": "Cuádriceps", "nombreEn": "Quadriceps femoris", "region": "Pierna", "grupoApp": "Pierna Anterior", "origen": "Espina ilíaca anteroinferior y diáfisis del fémur", "insercion": "Tuberosidad tibial mediante el tendón rotuliano", "funcion": "Extensión de la rodilla y flexión de cadera (recto femoral)"},
  {"id": "anat_isquios", "nombre": "Isquiotibiales", "nombreEn": "Hamstrings", "region": "Pierna", "grupoApp": "Cadena Posterior", "origen": "Tuberosidad isquiática de la pelvis", "insercion": "Cabeza del peroné y cara medial de la tibia", "funcion": "Extensión de cadera y flexión de rodilla"},
  {"id": "anat_soleo", "nombre": "Sóleo", "nombreEn": "Soleus", "region": "Pierna", "grupoApp": "Cadena Posterior", "origen": "Cara posterior de la tibia y cabeza del peroné", "insercion": "Calcáneo mediante el tendón de Aquiles", "funcion": "Flexión plantar del tobillo con rodilla flexionada y estabilidad postural"},
  {"id": "anat_gastrocnemio", "nombre": "Gastrocnemio (Gemelos)", "nombreEn": "Gastrocnemius", "region": "Pierna", "grupoApp": "Cadena Posterior", "origen": "Cóndilos medial y lateral del fémur", "insercion": "Calcáneo mediante el tendón de Aquiles", "funcion": "Flexión plantar potente del tobillo en carrera y saltos"},
  {"id": "anat_tibial", "nombre": "Tibial anterior", "nombreEn": "Tibialis anterior", "region": "Pierna", "grupoApp": "Pierna Anterior", "origen": "Cóndilo lateral y mitad superior de la tibia", "insercion": "Base del primer metatarsiano y cuneiforme medial", "funcion": "Dorsiflexión del pie y absorción de impacto al caminar"},
  {"id": "anat_pectoral", "nombre": "Pectoral mayor", "nombreEn": "Pectoralis major", "region": "Hombro y Pecho", "grupoApp": "Empuje", "origen": "Clavícula medial, esternón y cartílagos costales 1–6", "insercion": "Cresta del tubérculo mayor del húmero", "funcion": "Aducción horizontal, flexión y rotación interna del hombro"},
  {"id": "anat_deltoides", "nombre": "Deltoides", "nombreEn": "Deltoid", "region": "Hombro y Pecho", "grupoApp": "Empuje", "origen": "Clavícula lateral, acromion y espina de la escápula", "insercion": "Tuberosidad deltoidea del húmero", "funcion": "Abducción, flexión y extensión del hombro"},
  {"id": "anat_manguito", "nombre": "Manguito rotador", "nombreEn": "Rotator Cuff", "region": "Hombro y Pecho", "grupoApp": "Empuje", "origen": "Fosas supraespinosa, infraespinosa y subescapular", "insercion": "Tubérculos mayor y menor del húmero", "funcion": "Estabilización de la cabeza humeral y rotación externa/interna"},
  {"id": "anat_serrato", "nombre": "Serrato anterior", "nombreEn": "Serratus anterior", "region": "Hombro y Pecho", "grupoApp": "Empuje", "origen": "Superficie externa de costillas 1 a 8", "insercion": "Borde medial anterior de la escápula", "funcion": "Protracción y rotación superior de la escápula"},
  {"id": "anat_dorsal", "nombre": "Dorsal ancho", "nombreEn": "Latissimus dorsi", "region": "Espalda", "grupoApp": "Tracción", "origen": "Apófisis espinosas T7–L5, fascia toracolumbar y cresta ilíaca", "insercion": "Surco intertubercular del húmero", "funcion": "Extensión, aducción y rotación interna del hombro"},
  {"id": "anat_trapecio", "nombre": "Trapecio", "nombreEn": "Trapezius", "region": "Espalda", "grupoApp": "Tracción", "origen": "Hueso occipital, ligamento nucal y apófisis C7–T12", "insercion": "Clavícula lateral, acromion y espina de la escápula", "funcion": "Elevación, retracción y depresión escapular"},
  {"id": "anat_romboides", "nombre": "Romboides", "nombreEn": "Rhomboids", "region": "Espalda", "grupoApp": "Tracción", "origen": "Apófisis espinosas C7–T5", "insercion": "Borde medial de la escápula", "funcion": "Retracción y estabilización de las escápulas"},
  {"id": "anat_erectores", "nombre": "Erectores espinales", "nombreEn": "Erector spinae", "region": "Espalda", "grupoApp": "Cadena Posterior", "origen": "Sacro, cresta ilíaca y apófisis lumbares", "insercion": "Costillas y apófisis torácicas/cervicales", "funcion": "Extensión de la columna y postura erguida"},
  {"id": "anat_biceps", "nombre": "Bíceps braquial", "nombreEn": "Biceps brachii", "region": "Brazo", "grupoApp": "Tracción", "origen": "Tubérculo supraglenoideo y apófisis coracoides", "insercion": "Tuberosidad del radio", "funcion": "Flexión del codo y supinación del antebrazo"},
  {"id": "anat_triceps", "nombre": "Tríceps braquial", "nombreEn": "Triceps brachii", "region": "Brazo", "grupoApp": "Empuje", "origen": "Tubérculo infraglenoideo y húmero posterior", "insercion": "Olécranon del cúbito", "funcion": "Extensión del codo"},
  {"id": "anat_antebrazo", "nombre": "Flexores de antebrazo", "nombreEn": "Forearm Flexors", "region": "Brazo", "grupoApp": "Tracción", "origen": "Epicóndilo medial del húmero, cúbito y radio", "insercion": "Carpo y falanges de los dedos", "funcion": "Flexión de muñeca y fuerza de agarre (kimono/barra)"},
  {"id": "anat_recto", "nombre": "Recto abdominal", "nombreEn": "Rectus abdominis", "region": "Core y Cuello", "grupoApp": "Core / Facial / Cuello", "origen": "Sínfisis y cresta del pubis", "insercion": "Apófisis xifoides y cartílagos costales 5–7", "funcion": "Flexión de columna y control anti-extensión pélvica"},
  {"id": "anat_oblicuos", "nombre": "Oblicuos", "nombreEn": "Obliques", "region": "Core y Cuello", "grupoApp": "Core / Facial / Cuello", "origen": "Costillas inferiores y cresta ilíaca", "insercion": "Línea alba y cresta ilíaca", "funcion": "Rotación, inclinación y control anti-rotación del tronco"},
  {"id": "anat_transverso", "nombre": "Transverso del abdomen", "nombreEn": "Transversus abdominis", "region": "Core y Cuello", "grupoApp": "Core / Facial / Cuello", "origen": "Cartílagos costales 7–12, fascia toracolumbar y cresta ilíaca", "insercion": "Línea alba y cresta del pubis", "funcion": "Faja natural profunda de estabilización lumbar"},
  {"id": "anat_ecom", "nombre": "Esternocleidomastoideo", "nombreEn": "Sternocleidomastoid", "region": "Core y Cuello", "grupoApp": "Core / Facial / Cuello", "origen": "Manubrio del esternón y clavícula medial", "insercion": "Apófisis mastoides del hueso temporal", "funcion": "Flexión cervical bilateral y rotación contralateral"}
];

// --- 6. CATÁLOGO DE RESPIRACIÓN (CALMA / FOCO / ENERGÍA) ---
const RESPIRACION_ES = [
  {"id": "r_diaf", "cat": "calma", "color": "pastel-green", "simbolo": "🌿", "nombre": "Diafragmática (4-6)", "sub": "4s In · 6s Out · Nervio vago", "i": 4, "h1": 0, "o": 6, "h2": 0, "queHace": "Inhalación nasal lenta expandiendo el abdomen (4s) y exhalación suave más larga (6s).", "porQue": "Alargar la exhalación estimula el nervio vago y frena las pulsaciones.", "queMejora": "Reduce estrés, mejora la recuperación post-entreno y prepara para la apnea."},
  {"id": "r_coh", "cat": "calma", "color": "pastel-blue", "simbolo": "=", "nombre": "Coherencia Cardíaca (5-5)", "sub": "5s In · 5s Out · Equilibrio HRV", "i": 5, "h1": 0, "o": 5, "h2": 0, "queHace": "Ciclos continuos de 5s inhalando y 5s exhalando (6 respiraciones/min).", "porQue": "Sincroniza presión arterial, ritmo cardíaco y respiración (~0.1 Hz).", "queMejora": "Aumenta la variabilidad cardíaca (HRV) y aporta serenidad."},
  {"id": "r_478", "cat": "calma", "color": "pastel-peach", "simbolo": "◁", "nombre": "Técnica 4-7-8", "sub": "4s In · 7s Mantén · 8s Out", "i": 4, "h1": 7, "o": 8, "h2": 0, "queHace": "Inhala en 4s, retén suavemente 7s y suelta despacio en 8s.", "porQue": "La pausa más la exhalación de 8s dispara una respuesta parasimpática profunda.", "queMejora": "Facilita el sueño y apaga el ruido mental nocturno."},
  {"id": "r_abeja", "cat": "calma", "color": "pastel-rose", "simbolo": "🐝", "nombre": "Abeja / Alterna (4-8)", "sub": "Zumbido vagal · 4s In · 8s Out", "i": 4, "h1": 0, "o": 8, "h2": 0, "queHace": "Inhala 4s y exhala 8s con zumbido grave ('mmmm') o alternando fosas nasales.", "porQue": "La vibración laríngea estimula el nervio vago y libera óxido nítrico nasal.", "queMejora": "Alivia tensión mandibular y estrés agudo en 2 minutos."},
  {"id": "r_cuad", "cat": "foco", "color": "pastel-blue", "simbolo": "□", "nombre": "Respiración Cuadrada", "sub": "4-4-4-4 · Enfoque bajo presión", "i": 4, "h1": 4, "o": 4, "h2": 4, "queHace": "Cuatro fases iguales de 4 segundos: inhalar, mantener, exhalar y vacío.", "porQue": "Estabiliza el CO₂ y corta la dispersión mental sin inducir somnolencia.", "queMejora": "Claridad mental y calma alerta antes de estudiar o competir."},
  {"id": "r_susp", "cat": "foco", "color": "pastel-green", "simbolo": "⚡", "nombre": "Suspiro Fisiológico", "sub": "Doble inhala (3+1s) + 8s Out", "i": 3, "h1": 1, "o": 8, "h2": 0, "queHace": "Inhala profundo por nariz (3s), añade un toque corto extra (1s) y exhala lento (8s).", "porQue": "Reabre alvéolos colapsados y frena el ritmo cardíaco de inmediato.", "queMejora": "Reset rápido en 3-5 ciclos ante bloqueo mental o agobio estudiando."},
  {"id": "r_act_suave", "cat": "foco", "color": "pastel-peach", "simbolo": "🎯", "nombre": "Activación Suave (6-2)", "sub": "6s In · 2s Out · Anti-pereza", "i": 6, "h1": 0, "o": 2, "h2": 0, "queHace": "Inhalación amplia de 6s seguida de una exhalación corta y limpia de 2s.", "porQue": "Eleva suavemente el tono simpático y la alerta sin marear.", "queMejora": "Quita la somnolencia o pereza antes de abrir los apuntes."},
  {"id": "r_kapala", "cat": "energia", "color": "pastel-peach", "simbolo": "🔥", "nombre": "Kapalabhati / Fuego", "sub": "Bombeo rápido · 1s In · 1s Out", "i": 1, "h1": 0, "o": 1, "h2": 0, "queHace": "Exhalaciones abdominales rápidas y activas despejando vías respiratorias.", "porQue": "Activa el sistema simpático y aumenta el flujo sanguíneo cerebral.", "queMejora": "Energía inmediata por la mañana o antes de entrenar."},
  {"id": "r_wimhof", "cat": "energia", "color": "pastel-blue", "simbolo": "❄️", "nombre": "Método Wim Hof", "sub": "30 resp. + Retención + 15s", "i": 2, "h1": 0, "o": 2, "h2": 0, "queHace": "30 respiraciones profundas, retención en vacío con cronómetro y recuperación de 15s.", "porQue": "Reduce temporalmente el CO₂ y libera adrenalina controlada.", "queMejora": "Tolerancia al estrés físico, vigor y enfoque."}
];
// --- 7. LOS 6 CURSOS DE BJJ (NIÑO DE RIVERA - LOS SECRETOS DEL BJJ) ---
const BJJ_CURSOS_ES = [
  {"id": "bjj_c1", "titulo": "1. Los secretos de Jiu Jitsu, todo para pelear", "modulos": [{"titulo": "Consideraciones generales", "clases": ["Reglas de seguridad para luchar", "Qué esperar del curso"]}, {"titulo": "Cómo iniciar un sparring", "clases": ["Grips", "Base, caderas elevadas son caderas raspables", "Reglas no escritas del sparring", "Cómo luchar relajado", "Proteger la espalda", "Diferentes maneras de hacer sparring", "Survivals", "Dilemas, trilemas", "Ciclos ofensivos vs ciclos defensivos", "Palancas, manivelas y cuñas", "Errores imperdonables al hacer sparring"]}, {"titulo": "Jiu Jitsu anti cintas blancas", "clases": ["Jiu Jitsu para sobrevivir al nuevo", "Cómo lidiar con alguien que lucha sucio"]}, {"titulo": "Derribar Gi", "clases": ["Reglas para pararse con Gi", "Romper grips", "Crear desequilibrios", "Combinar derribos"]}, {"titulo": "Derribes No-Gi", "clases": ["Reglas para pararse No-Gi", "Grip fighting", "Cambiar nivel", "Buscar el costado y la espalda", "Snap downs"]}, {"titulo": "Pasar guardia - Pasador", "clases": ["Los 5 pasos", "Grips Gi vs grips No-Gi", "Cómo iniciar el pasaje de manera segura", "Las 3 líneas", "Presión vs agilidad", "Buscar la tríada terrible", "Cambiar de dirección", "Cómo buscar sumisiones de manera segura al pasar"]}, {"titulo": "Pasar - Guardiero", "clases": ["Cuándo extender y cuándo recoger los brazos", "Evitar la tríada terrible", "Guardia sentada, guardia supina, tortuga", "Retención y atacar", "Recuperación y atacar", "Ser ofensivo desde abajo", "Wrestle ups / Piernas / Espalda"]}, {"titulo": "Media Guardia", "clases": ["Media Guardia Abajo", "Media Guardia Arriba"]}, {"titulo": "Controlar Monta / Espalda", "clases": ["Los 5 pasos de la monta", "La estrategia de la vieja escuela de oro de la espalda", "Crear dilemas desde la monta", "La estrategia de la monta", "La estrategia de la espalda", "Los errores imperdonables desde la monta", "Los errores imperdonables desde la espalda"]}, {"titulo": "Controlar - Guardia", "clases": ["ABC de la guardia cerrada", "Cuándo es una posición de control la GC", "Ciclo ofensivo vs ciclo defensivo de la guardia", "La estrategia de la guardia", "Los errores imperdonables desde la guardia"]}, {"titulo": "Controlar 100 kg y Knee on Belly", "clases": ["Manejar la presión en 100 kg", "La tríada de posibilidades", "La estrategia de 100 kg", "KoB como posición híbrida", "La estrategia de KoB", "Los errores imperdonables de 100 kg", "Los errores imperdonables de KoB"]}, {"titulo": "Someter", "clases": ["Fisiología del estrangulamiento", "La regla de oro al estrangular", "Estrangulamientos simples", "Estrangulamientos compuestos"]}, {"titulo": "Palancas y manivelas", "clases": ["La biomecánica de las palancas", "La biomecánica de las manivelas", "La biomecánica de las dobles manivelas"]}]},
  {"id": "bjj_c2", "titulo": "2. De Cinta Blanca a Cinta Azul", "modulos": [{"titulo": "Bienvenido", "clases": ["Léeme primero", "Manual escrito del curso", "Ejercicios específicos"]}, {"titulo": "Derribes", "clases": ["Acinturamiento", "Single leg", "Escape de corredor", "Double leg", "Sprawl", "Derribe por la espalda", "O goshi", "Arm Drag a espalda y single leg", "Guillotina de pie", "Estrategia de lucha de pie"]}, {"titulo": "Jiu Jitsu de defensa personal", "clases": ["Mantener distancia", "Base de pelea", "Pararse de guardia cerrada y media guardia", "Defensa de golpe mano fuerte", "Clinch", "Defensa de candado de cabeza", "Defensa de abrazo por la espalda", "Monta con golpes", "Bloqueo de golpes desde la guardia", "Estrategia de defensa personal"]}, {"titulo": "Monta", "clases": ["Barra de brazo", "Americana", "Americana armbar", "Control de brazo envuelto", "Triángulo de brazo", "Cross Collar", "Escape de atrapar y rodar", "Escape de camarón", "Los 5 pasos de la monta", "Cómo mantener la monta", "Monta técnica a espalda"]}, {"titulo": "Espalda", "clases": ["Mata león", "Barra de brazo desde la espalda", "Estrangulamiento de corbata", "Arco y flecha", "Escape de lado fuerte", "Escape de lado débil", "Pasar del lado fuerte al lado débil", "Retomar la espalda"]}, {"titulo": "Cien kilos", "clases": ["Americana (100 kg)", "Kimura (100 kg)", "Barra de brazo recta", "Armbar giratorio", "Guillotina", "Darce y Guillotina/Darce", "Escape de camarón (100 kg)", "Escape de underhook", "Montar", "Pasar a norte sur"]}, {"titulo": "Guardia cerrada", "clases": ["Barra de brazo de guardia ortodoxa y escalada", "Triángulo", "Cross collar (Guardia cerrada)", "Mata gigantes", "Tomar la espalda", "Kimura (Guardia cerrada)", "Escape parte troncos", "Mantener la postura y cómo pararse", "Estrategia para la guardia cerrada"]}, {"titulo": "Tortuga", "clases": ["Escape de switch", "Control correcto de tortuga lateral", "Tomar la espalda (Tortuga)", "Estrangulamiento de reloj", "Guillotina (Tortuga)", "Darce (Tortuga)", "Moverse encima de tortuga"]}, {"titulo": "Escape de sumisiones y posiciones", "clases": ["Escape de Armbar", "Escape de triángulo", "Escape de Kimura", "Escape de Cross collar", "Escape de Mata león", "Escape de Arco y flecha", "Escape de guillotina", "Escape de rodilla en abdomen", "Escape de norte sur"]}, {"titulo": "Pasaje de guardia", "clases": ["Knee slice", "Back step", "Toreada", "Double underhook", "Over under", "Estrategia de pasaje de guardia"]}, {"titulo": "Raspadas", "clases": ["Doble tobillo", "Tijera", "Elevador", "Péndulo", "Raspada de cadera"]}, {"titulo": "Recuperación, Sentada, Mariposa y Ashi Garami", "clases": ["Las 3 etapas de la recuperación de guardia", "Guardia Sentada · Entrada a Ashi Garami", "Guardia mariposa · Sumi Gaeshi", "Guardia mariposa · Elevar al oponente", "Guardia mariposa · Barra de brazo recta", "Guardia mariposa · Armdrag a espalda y Ashi Garami", "Ashi Garami · Raspada", "Ashi Garami · Aquiles", "Guardia Sentada · Raspada de guardia sentada", "Guardia Sentada · Recuperación contra Knee Slice", "Guardia Sentada a Ashi Garami"]}, {"titulo": "Drills y Otros", "clases": ["Drill 1", "Drill 2", "Drill 3", "Figura 4", "Grips con lapel", "Cómo usar el kimono de mi oponente de manera ofensiva", "Reglas básicas para la lucha en la academia", "Cómo desplazarme en la lucha de pie", "Formato para darle a mi entrenamiento", "Cómo aprender a luchar desde cero", "Consejos de un cinta negra", "Vídeo de despedida"]}]},
  {"id": "bjj_c3", "titulo": "3. De Cinta Azul a Cinta Morada", "modulos": [{"titulo": "Derribes", "clases": ["Single leg (Azul-Morada)", "SL con armdrag", "SL a double leg", "SL a columpio", "SL a high crotch", "Double leg con gancho", "Knee tap", "Tsuri Goshi", "Osoto Gari", "Sasae Tsuri Komi Ashi"]}, {"titulo": "Monta", "clases": ["Cómo exponer brazo", "El head and arm", "Triángulo de brazo (Monta)", "Barra de brazo recta (Monta)", "Guillotina (Monta)", "Triángulo de monta", "Kipping / Teeping escape", "3 tipos de monta"]}, {"titulo": "Guardia Cerrada", "clases": ["Péndulo", "Péndulo invertido", "Péndulo armbar", "Omoplata", "Armbar con lapel", "Control de lapel por la espalda", "Cross con lapel por la espalda", "Pararse en guardia cerrada"]}, {"titulo": "100 kilos y Norte Sur", "clases": ["Cómo exponer el brazo (100 kg)", "Tipos de control (100 kg)", "Lapel choke far side", "Baseball choke", "Cross collar invertido", "Triángulo (100 kg)", "Escape de stiff arm", "Transición a norte sur con kimura lado lejano", "Kimura (Norte Sur)", "Armbar (Norte Sur)", "NS choke", "Conceptos de control (Norte Sur)", "Escape de norte sur"]}, {"titulo": "Espalda, KoB y Tortuga", "clases": ["Palma a palma", "Ezequiel invertido", "Medio Nelson", "Toma desde monta", "Toma desde 100 kilos", "Toma desde guardia", "Escape de body triangle", "Transición a espalda modificada", "Escape de KoB", "Control de Knee on Belly", "Kimura cuando agarra rodilla", "Spinning Armbar", "Tortuga · Cross modificado", "Romper Tortuga", "Evitar giros", "Escape 2 a 1"]}, {"titulo": "Media Guardia y Pasajes", "clases": ["Underhook y recuperación", "Underhook y raspada", "Pasar media guardia con Head and arm", "Long Step", "Leg Drag 1", "Leg Drag 2", "Guard Smash tradicional", "Papercut", "Pecho con pecho", "Head and arm", "Llegar a media guardia"]}, {"titulo": "Raspadas, Guardia X y Mariposa", "clases": ["Mesero", "Mesero a omoplata", "Double Shin", "Dummy Sweep", "Doble Kouchi", "Trípode", "Tomahawk", "Ashi Garami · Super Aquiles", "Aquiles de Musumeci", "Transición a Outside Ashi", "Transición a Guardia X", "Guardia X · Raspada", "Guardia X · Pasaje", "Guardia Mariposa · Conceptos del Shoulder lock", "SLK a barra de brazo", "SLK a kimura", "SLK a judo Armbar", "Guillotina (Mariposa)", "Pasaje de No-Gi", "Pasaje de Gi 1", "Pasaje de Gi 2"]}, {"titulo": "Combinaciones, Escapes y Extras", "clases": ["Omoplata a Triángulo", "Armbar a Triángulo", "Triángulo a Armbar", "Triángulo a Omoplata", "Armbar · Omoplata · Triángulo · Armbar", "Armbar a Straight Armbar", "Hitch hiker escape", "3 etapas del escape de triángulo", "Escape de Darce", "Escape de Aquiles", "Escape de Baseball", "Escape de Omoplata", "Escape de 50/50", "Escape de Kesa Gatame", "Drills de pasajes · Side to side", "Drills de pasajes · Gorillas", "Drills de pasajes · Back Steps", "Drills de sumisiones · Armbar", "Drills de sumisiones · Kimura", "Drills de sumisiones · Triángulo", "Qué significa ser cinta azul", "Cómo rolar con los nuevos", "Ser un buen hermano mayor", "El blue belt blues", "Competencias"]}]},
  {"id": "bjj_c4", "titulo": "4. De Cinta Morada a Cinta Café", "modulos": [{"titulo": "Monta y Guardia Cerrada", "clases": ["Armbar Forzado", "Abrir el Armbar 1", "Abrir el Armbar 2", "Armbar a triángulo", "Arm in guillotine", "Triángulo a armbar", "Escape de sirena", "Kipping a heelhook", "Conceptos (Monta avanzada)", "Triángulo desde Hip bump", "Armbar invertido", "Darce con Gi", "Loop Choke", "Armbar a heelhook", "Escape agarrando la cinta", "Escape clásico", "Ventajas de pararse"]}, {"titulo": "100 kilos, Espalda y Truck", "clases": ["Baseball No-Gi", "Lapel Choke lado cerca", "Paper cut (100 kg)", "Triángulo de brazo (100 kg)", "Kimura de 1 mano", "Control de Braulio", "Meat hook", "Mano de vaca con pecho", "Romper postura con media nelson", "Ganchos asimétricos", "Variación 1 de bow and arrow", "Super bow and arrow", "Armbar desde espalda versión belly down", "Entrada a truck", "Calf slicer", "Retomar la espalda (Morada-Café)"]}, {"titulo": "Tortuga, KoB y Media Guardia", "clases": ["Tortuga · Anaconda", "Tortuga · Peruvian Necktie", "Tortuga · Gerbi choke", "Tortuga · Escape de Marcelo", "KoB · Drill de Knee on Belly", "KoB · Guillotina con crucifijo", "KoB · Darce", "KoB · Armbar de empujón", "KoB · Tomar la espalda", "KoB · Escapar a un cuarto de guardia", "Media arriba · Conceptos de control", "Head and Arm pass", "Inverted kesa pass", "Inverted Kesa a knee slice", "Kimura (Media arriba)", "Guillotina (Media arriba)", "Darce (Media arriba)", "Media abajo · Conceptos de Underhook", "Conceptos de frame", "Conceptos de Vectores", "Raspada de John 1", "Raspada de John 2", "Transición a espalda", "Recuperar Guardia", "Recuperar Control"]}, {"titulo": "Derribes y Pasajes", "clases": ["Single leg con Gi", "Lapel drag y single leg", "Finta a jalar guardia y SL", "High crotch", "Double leg desde snap down", "Double leg con manos en el hombro", "Hip Check", "Deashi por la espalda", "Valley drop", "Manos al piso por la espalda", "Ouchi Gari", "Kouchi Gari", "De Ashi Barai", "Tai Otoshi", "Harai Goshi", "Oponente Invertido", "Guard smash a back step", "Guard smash a monta", "Pasaje DLR invertido", "Pasaje Guardia Z"]}, {"titulo": "Guardia Abierta, Araña, Lasso y De la Riva", "clases": ["Proto Guardia Abierta · Control", "Proto Guardia Abierta · Triángulo", "Proto Guardia Abierta · Omoplata", "Guardia Araña · Control", "Guardia Araña · Triángulo", "Guardia Araña · Omoplata", "Guardia Araña · Raspada", "Guardia Araña · Escape de Pummel", "Lasso · Entrada desde araña", "Lasso · Raspada básica 1", "Lasso · Raspada básica 2", "Lasso · Omoplata", "Lasso · Escape", "Entrada a De la Riva", "Conceptos de control (DLR)", "Conceptos de raspada (DLR)", "Medio Berimbolo", "De la Riva a espalda", "Pasaje básico (DLR)", "DLR Invertido · Combat stance", "DLR Invertido · Elevar al oponente", "DLR Invertido · Gancho externo", "DLR Invertido · Pierna lejana"]}, {"titulo": "Leglocks y Pensamientos Finales", "clases": ["Outside Ashi · Heelhook", "Outside Ashi · Knee Bar", "Outside Ashi · Toe Hold", "Outside Ashi a Russian Saddle", "Russian Saddle · Concepto", "Russian Saddle a Outside Ashi", "Russian Saddle a Honey Hole", "Russian Saddle · Mega Knee bar", "Honey Hole · Entrada a Ashi", "Honey Hole · Medio triángulo", "Honey Hole · Leg lace", "Honey Hole · Heelhook invertido", "Honey Hole · Escape de Pummel", "La importancia de saber enseñar", "No perderse en la complejidad", "Practicar lo básico", "Qué se espera de un cinta morada"]}]},
  {"id": "bjj_c5", "titulo": "5. Jiu Jitsu con Dummy (Guía en casa)", "modulos": [{"titulo": "Calentamiento y Posiciones", "clases": ["Ejercicios de movilidad", "Monta · Barra de brazo", "Monta · Americana", "Monta · Triángulo de brazo", "100 kilos · Americana", "100 kilos · Spinning armbar", "100 kilos · Kimura", "Guardia cerrada · Armbar", "Guardia cerrada · Triángulo", "Guardia cerrada · Cross Collar", "Espalda · Mata león", "Espalda · Corbata", "Espalda · Bow and Arrow", "Espalda · Armbar"]}, {"titulo": "Drills en casa", "clases": ["100 kilos, monta, norte sur", "Drill de Knee on belly", "Armbar a Armbar opuesto", "Drill de toreada", "Drill de longstep", "Drill de knee slice", "Ejercicio de hombro en abdomen", "Ejercicio de elevar al oponente", "Drill del armbar perfecto"]}]},
  {"id": "bjj_c6", "titulo": "6. Drills de movilidad y Berimbolo / De la Riva", "modulos": [{"titulo": "1 y 2. Movilidad y Jalar a guardia", "clases": ["Drills de movilidad de Berimbolo", "Berimbolo básico", "2-1 Jalar a guardia sentada y Berimbolo", "2-2 Agarre de tobillo desde guardia sentada", "2-3 Jalón de collar y agarre de tobillo", "2-4 Berimbolo cuando defienden jalón y tobillo", "2-5 Berimbolo desde De La Riva", "2-6 Berimbolo con agarre contrario en collar"]}, {"titulo": "3 y 4. Berimbolo y Crab", "clases": ["3-1 Berimbolo cruzando piernas", "3-2 Toma de espalda alejando cadera", "3-3 Raspada desde berimbolo", "3-4 Berimbolo con transición a crab", "4-1 Toma de espalda desde crab", "4-2 Berimbolo desde crab", "4-3 Toma de espalda girando desde crab", "4-4 Toma de espalda usando pierna como grapa", "4-5 Toma de espalda desde variante de crab"]}, {"titulo": "5 a 8. De la Riva avanzada", "clases": ["5-1 Toma de espalda desequilibrando pierna", "5-2 Variante a leg drag desde DLR", "5-3 Raspada desde DLR al ponerse de pie", "5-4 Toma de espalda desde DLR al ponerse de pie", "5-5 Triángulo desde De La Riva", "6-1 Raspada DLR profunda con manga", "6-2 Llave de brazo desde De La Riva", "6-3 Raspada DLR con collar y manga", "7-1 Toma de espalda DLR con control de cinta", "8-1 Raspada de trípode", "8-2 Aquiles empezando desde De La Riva"]}]}
];

// Músculos para importar GIFs desde la biblioteca abierta ExerciseGymGifsDB
const OPEN_LIB_MUSCLES = [
  { id: 'ALL', label: '🌐 Todos (Catálogo entero +1.300)' },
  { id: 'abs', label: 'Abdominales' },
  { id: 'biceps', label: 'Bíceps' },
  { id: 'calves', label: 'Gemelos / Sóleo' },
  { id: 'cardiovascular system', label: 'Cardio / HIIT' },
  { id: 'delts', label: 'Hombros (Deltoides)' },
  { id: 'forearms', label: 'Antebrazos' },
  { id: 'glutes', label: 'Glúteos' },
  { id: 'hamstrings', label: 'Isquiotibiales' },
  { id: 'lats', label: 'Dorsales' },
  { id: 'pectorals', label: 'Pectorales' },
  { id: 'quads', label: 'Cuádriceps' },
  { id: 'traps', label: 'Trapecios' },
  { id: 'triceps', label: 'Tríceps' }
];

// --- 8. ESTADO POR DEFECTO DE LA BASE DE DATOS ---
const DEFAULT_STATE = {
  _ultimaActualizacion: 0,
  tema: 'light',
  apneaPB: 90,
  gruposMusculares: DEFAULT_GRUPOS,
  catalogoEjercicios: DEFAULT_EJERCICIOS,
  rutinas: DEFAULT_RUTINAS,
  sesiones: [],
  videos: [],
  diario: [],
  agenda: [],
  biblioteca: [],
  pesos: [{ fecha: new Date().toISOString().slice(0, 10), kg: 84.0 }],
  // Nuevos bloques integrados sin tocar lo anterior:
  bjjData: { progreso: {}, zfight: [], reels: [], diario: [] },
  estudioHistorial: [],
  anatomiaFotos: {},
  fasciaData: { diario: [], favoritos: [], fotos: {}, ultimoTest: null },
  hipoData: { evaluaciones: [], enlaces: [], fotos: {}, customEjercicios: [], semanasHechas: {}, quizScore: null },
  coreData: { rutinasCustom: [], ejerciciosCustom: [], fotos: {}, enlaces: [], tests: [], quizScore: null }

};

// --- 9. UTILIDADES DE BÚSQUEDA Y FECHA/HORA ---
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

function hoyISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function horaActualHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// --- 10. LECTURA, GUARDADO Y SINCRONIZACIÓN CON FIREBASE (/1882.json) ---
function cargarDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    // Garantizar que si faltan ejercicios isométricos nuevos en una DB antigua, se añadan sin borrar los tuyos
    let cat = Array.isArray(parsed.catalogoEjercicios) && parsed.catalogoEjercicios.length ? parsed.catalogoEjercicios : DEFAULT_EJERCICIOS.slice();
    const ids = new Set(cat.map(x => x.id));
    DEFAULT_EJERCICIOS.forEach(d => { if (!ids.has(d.id) && d.id.startsWith('ej-iso-')) cat.push(d); });

    return {
      ...DEFAULT_STATE,
      ...parsed,
      gruposMusculares: Array.isArray(parsed.gruposMusculares) && parsed.gruposMusculares.length ? parsed.gruposMusculares : DEFAULT_GRUPOS,
      catalogoEjercicios: cat,
      rutinas: Array.isArray(parsed.rutinas) && parsed.rutinas.length ? parsed.rutinas : DEFAULT_RUTINAS,
      sesiones: Array.isArray(parsed.sesiones) ? parsed.sesiones : [],
      agenda: Array.isArray(parsed.agenda) ? parsed.agenda : [],
      diario: Array.isArray(parsed.diario) ? parsed.diario : [],
      biblioteca: Array.isArray(parsed.biblioteca) ? parsed.biblioteca : [],
      videos: Array.isArray(parsed.videos) ? parsed.videos : [],
      bjjData: Object.assign({ progreso: {}, zfight: [], reels: [], diario: [] }, parsed.bjjData || {}),
      estudioHistorial: Array.isArray(parsed.estudioHistorial) ? parsed.estudioHistorial : [],
      anatomiaFotos: parsed.anatomiaFotos || {},
      fasciaData: Object.assign({ diario: [], favoritos: [], fotos: {}, ultimoTest: null }, parsed.fasciaData || {}),
      hipoData: Object.assign({ evaluaciones: [], enlaces: [], fotos: {}, customEjercicios: [], semanasHechas: {}, quizScore: null }, parsed.hipoData || {}),
      coreData: Object.assign({ rutinasCustom: [], ejerciciosCustom: [], fotos: {}, enlaces: [], tests: [], quizScore: null }, parsed.coreData || {})


    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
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
        guardarDBLocal({ ...DEFAULT_STATE, ...nube });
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
    if (manual) alert('No se pudo conectar con Firebase. Revisa tus reglas en "' + CLAVE_SECRETA + '".');
  }
}

// --- 11. EXPORTAR E IMPORTAR COPIAS (JSON Y WORD) ---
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
      await guardarDB({ ...DEFAULT_STATE, ...parsed });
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
    return `<tr><td>${s.fecha} ${s.hora || ''}</td><td>${s.disciplina}</td><td>${s.nombre}</td><td>${mins}</td><td>${vol}</td><td>${notas}</td></tr>`;
  }).join('');

  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
    <head><meta charset='utf-8'><title>Informe MiAppGym</title></head>
    <body style="font-family:Segoe UI, Arial, sans-serif;">
      <h1 style="color:#1d4ed8;">Informe Personal MiAppGym</h1>
      <p><strong>Periodo:</strong> ${desde} hasta ${hasta}</p>
      <p><strong>Sesiones:</strong> ${filtradas.length} &nbsp;|&nbsp; <strong>Tiempo total:</strong> ${totalMin} min &nbsp;|&nbsp; <strong>Volumen movido:</strong> ${Math.round(totalVol)} kg</p>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse; width:100%; font-size:12px;">
        <tr style="background:#eff6ff;"><th>Fecha/Hora</th><th>Disciplina</th><th>Actividad / Rutina</th><th>Min</th><th>Volumen (kg)</th><th>Notas</th></tr>
        ${filasHtml}
      </table>
    </body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Informe_MiAppGym_${desde}_${hasta}.doc`;
  a.click();
}