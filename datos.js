const DB_KEY = 'MiAppGym_Pro_v2';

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
  tema: 'light',
  apneaPB: 30,
  rutinas: DEFAULT_RUTINAS,
  sesiones: [],
  videos: [],
  diario: [],
  agenda: [],
  biblioteca: [],
  pesos: [{ fecha: new Date().toISOString().slice(0, 10), kg: 84.0 }]
};

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function cargarDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      rutinas: parsed.rutinas && parsed.rutinas.length ? parsed.rutinas : DEFAULT_RUTINAS
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function guardarDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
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
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      guardarDB({ ...DEFAULT_STATE, ...parsed });
      alert('Copia de seguridad cargada con éxito.');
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

  const html = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'>
    <head><meta charset='utf-8'><title>Informe MiAppGym</title></head>
    <body style="font-family:Segoe UI, Arial, sans-serif;">
      <h1 style="color:#1d4ed8;">Informe Personal MiAppGym</h1>
      <p><strong>Periodo:</strong> ${desde} hasta ${hasta}</p>
      <p><strong>Sesiones:</strong> ${filtradas.length} &nbsp;|&nbsp; <strong>Tiempo total:</strong> ${totalMin} min &nbsp;|&nbsp; <strong>Volumen movido:</strong> ${Math.round(totalVol)} kg</p>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse; width:100%; font-size:12px;">
        <tr style="background:#eff6ff;"><th>Fecha</th><th>Disciplina</th><th>Actividad / Rutina</th><th>Min</th><th>Volumen (kg)</th><th>Notas</th></tr>
        ${filtradas.map(s => `
          <tr>
            <td>${s.fecha}</td><td>${s.disciplina}</td><td>${s.nombre}</td>
            <td>${s.minutos || 0}</td><td>${Math.round(s.volumen || 0)}</td><td>${s.notas || ''}</td>
          </tr>`).join('')}
      </table>
    </body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Informe_MiAppGym_${desde}_${hasta}.doc`;
  a.click();
}
// ==========================================
// SINCRONIZACIÓN AUTOMÁTICA EN LA NUBE (FIREBASE)
// ==========================================
const FIREBASE_URL = "https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app"; // Ej: https://miappgym-xxxxx-default-rtdb.europe-west1.firebasedatabase.app
const CLAVE_SECRETA = "1882";

// Envía tus datos a la nube cada vez que guardas algo
const guardarDBLocal = guardarDB;
guardarDB = function(db) {
  db._ultimaActualizacion = Date.now();
  guardarDBLocal(db);
  if (FIREBASE_URL.startsWith("http")) {
    fetch(`${FIREBASE_URL}/${CLAVE_SECRETA}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(db)
    }).catch(() => {});
  }
};

// Descarga la versión más reciente al abrir la app
async function sincronizarDesdeNube() {
  if (!FIREBASE_URL.startsWith("http")) return;
  try {
    const res = await fetch(`${FIREBASE_URL}/${CLAVE_SECRETA}.json`);
    const nube = await res.json();
    const local = cargarDB();
    if (nube && (!local._ultimaActualizacion || nube._ultimaActualizacion > local._ultimaActualizacion)) {
      guardarDBLocal({ ...DEFAULT_STATE, ...nube });
      if (typeof renderInicio === "function") renderInicio();
    } else if (local._ultimaActualizacion && (!nube || local._ultimaActualizacion > nube._ultimaActualizacion)) {
      guardarDB(local);
    }
  } catch (e) {}
}

window.addEventListener("load", sincronizarDesdeNube);
