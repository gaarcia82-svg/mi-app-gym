const DB_KEY = 'MiAppGym_Pro_v5';
const FIREBASE_URL = "https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app";
const CLAVE_SECRETA = "1882";

const DEFAULT_GRUPOS = [
  'Empuje',
  'Tracción',
  'Pierna Anterior',
  'Cadena Posterior',
  'Core / Facial / Cuello',
  'General'
];

const DEFAULT_EJERCICIOS = [
  { id: 'ej-1', nombre: 'Sentadilla · Barra de pesas', disciplina: 'Hipertrofia', musculo: 'Pierna Anterior', modo: 'bilateral', notas: 'Espalda neutra, bajar controlado.', img1: '', img2: '' },
  { id: 'ej-2', nombre: 'Press de banca · Barra de pesas', disciplina: 'Hipertrofia', musculo: 'Empuje', modo: 'bilateral', notas: 'Escápulas retraídas.', img1: '', img2: '' },
  { id: 'ej-3', nombre: 'Remo sentado (Agarre ancho) · Cable', disciplina: 'Hipertrofia', musculo: 'Tracción', modo: 'bilateral', notas: 'Tirar hacia el esternón.', img1: '', img2: '' },
  { id: 'ej-4', nombre: 'Zancada · Mancuerna (Por lado)', disciplina: 'Hipertrofia', musculo: 'Pierna Anterior', modo: 'unilateral', notas: 'Rodilla estable, torso erguido.', img1: '', img2: '' },
  { id: 'ej-5', nombre: 'Tirón frontal · Cable', disciplina: 'Hipertrofia', musculo: 'Tracción', modo: 'bilateral', notas: 'Codos hacia abajo y atrás.', img1: '', img2: '' },
  { id: 'ej-6', nombre: 'Peso muerto rumano · Mancuernas', disciplina: 'Hipertrofia', musculo: 'Cadena Posterior', modo: 'bilateral', notas: 'Bisagra de cadera, tensión en isquios.', img1: '', img2: '' },
  { id: 'ej-7', nombre: 'Plancha Isométrica', disciplina: 'Hipertrofia', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: 'Abdomen activo sin hundir lumbar.', img1: '', img2: '' },
  { id: 'ej-8', nombre: '90/90 Cadera (Por lado)', disciplina: 'Movilidad y Estiramientos', musculo: 'General', modo: 'unilateral', notas: 'Rotación interna y externa suave.', img1: '', img2: '' },
  { id: 'ej-9', nombre: 'Rodillo Miofascial Dorsal y Lumbar', disciplina: 'Liberación Miofascial', musculo: 'Tracción', modo: 'tiempo', notas: 'Pasadas lentas respirando profundo.', img1: '', img2: '' },
  { id: 'ej-10', nombre: 'Giro de lengua y contorno mandibular', disciplina: 'Yoga y Estilismo Facial', musculo: 'Core / Facial / Cuello', modo: 'tiempo', notas: '10 giros a cada lado sin tensar cuello.', img1: '', img2: '' },
  { id: 'ej-11', nombre: 'Asalto Técnico / Sparring', disciplina: 'BJJ', musculo: 'General', modo: 'tiempo', notas: 'Control de respiración y postura.', img1: '', img2: '' }
];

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
      { nombre: 'Plancha Isométrica', musculo: 'Core / Facial / Cuello', modo: 'tiempo', series: 3, reps: 60, peso: 0 }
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

function hoyISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function cargarDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      gruposMusculares: Array.isArray(parsed.gruposMusculares) && parsed.gruposMusculares.length ? parsed.gruposMusculares : DEFAULT_GRUPOS,
      catalogoEjercicios: Array.isArray(parsed.catalogoEjercicios) && parsed.catalogoEjercicios.length ? parsed.catalogoEjercicios : DEFAULT_EJERCICIOS,
      rutinas: Array.isArray(parsed.rutinas) && parsed.rutinas.length ? parsed.rutinas : DEFAULT_RUTINAS,
      sesiones: Array.isArray(parsed.sesiones) ? parsed.sesiones : [],
      agenda: Array.isArray(parsed.agenda) ? parsed.agenda : [],
      diario: Array.isArray(parsed.diario) ? parsed.diario : [],
      biblioteca: Array.isArray(parsed.biblioteca) ? parsed.biblioteca : [],
      videos: Array.isArray(parsed.videos) ? parsed.videos : []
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