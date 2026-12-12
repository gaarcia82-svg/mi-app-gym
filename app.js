// ==========================================
// ESTADO GLOBAL
// ==========================================
let vistaActual = 'inicio';
let rutinaActivaId = 'rut-gemini-a';
let entrenoVivo = null;
let liveClockInt = null;
let liveSeconds = 0;
let restTimerInt = null;
let restSeconds = 0;

let ejercicioSeleccionadoId = null;

let disciplinaActual = '';
let tipoDisciplinaActual = 'general';

let facialActual = null;
let facialEjIdx = 0;
let facialSegRest = 60;
let facialInt = null;

let qtInt = null;
let qtRunning = false;
let qtPhase = 'work';
let qtSec = 180;
let qtRound = 1;

let breathRunning = false;
let breathRaf = null;
let breathStartTs = 0;

let whEstado = 'idle';
let whCount = 0;
let whRonda = 1;
let whTimerInt = null;
let whHoldSec = 0;
let whRondas = [];

let apneaInt = null;
let apneaGanas = [];

let fechaAgendaSel = hoyISO();
let mesAgendaVista = new Date();

let audioCtx = null;

function beep(freq = 520, dur = 0.14) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {}
  if (navigator.vibrate) navigator.vibrate(60);
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function parseTiempoASeg(str) {
  if (!str) return null;
  if (str.includes(':')) {
    const [m, s] = str.split(':').map(Number);
    return (m || 0) * 60 + (s || 0);
  }
  return Number(str) || 0;
}

// ==========================================
// TEMA Y NAVEGACIÓN
// ==========================================
function aplicarTema() {
  const db = cargarDB();
  document.documentElement.setAttribute('data-theme', db.tema || 'light');
  document.getElementById('btn-theme').textContent = db.tema === 'dark' ? '☀️' : '🌙';
}

function toggleTema() {
  const db = cargarDB();
  db.tema = db.tema === 'dark' ? 'light' : 'dark';
  guardarDB(db);
  aplicarTema();
}

function poblarSelectoresGrupos() {
  const db = cargarDB();
  const grupos = db.gruposMusculares || DEFAULT_GRUPOS;

  const filtro = document.getElementById('cat-filtro-musculo');
  if (filtro) {
    const valAnt = filtro.value;
    filtro.innerHTML = `<option value="">Todos los grupos / zonas</option>` +
      grupos.map(g => `<option value="${g}">${g}</option>`).join('');
    filtro.value = valAnt;
  }

  ['cat-ej-musculo', 'ej-musculo'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) {
      const valAnt = sel.value;
      sel.innerHTML = grupos.map(g => `<option value="${g}">${g}</option>`).join('');
      if (grupos.includes(valAnt)) sel.value = valAnt;
    }
  });
}

function refrescarVistaActual() {
  poblarSelectoresGrupos();
  if (vistaActual === 'inicio') renderInicio();
  if (vistaActual === 'rutina-detalle') abrirRutinaDetalle(rutinaActivaId);
  if (vistaActual === 'catalogo-ejercicios') { renderCatalogoEjercicios(); renderGruposMusculares(); }
  if (vistaActual === 'diario') { renderCalendarioAgenda(); renderAgenda(); renderResumenDiaCompleto(); renderDiario(); renderBiblioteca(); }
  if (vistaActual === 'informe') renderInforme();
}

function navegar(vista) {
  vistaActual = vista;
  poblarSelectoresGrupos();
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(`view-${vista}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  const navBtn = document.getElementById(`nav-${vista}`);
  if (navBtn) navBtn.classList.add('active');

  if (vista === 'inicio') renderInicio();
  if (vista === 'respiracion') { dibujarGraficoLinea(0); actualizarVistaPB(); }
  if (vista === 'diario') { renderCalendarioAgenda(); renderAgenda(); renderResumenDiaCompleto(); renderDiario(); renderBiblioteca(); }
  if (vista === 'informe') renderInforme();
  window.scrollTo(0, 0);
}

function renderInicio() {
  const db = cargarDB();
  const totalMin = db.sesiones.reduce((a, s) => a + (Number(s.minutos) || 0), 0);
  const totalVol = db.sesiones.reduce((a, s) => a + (Number(s.volumen) || 0), 0);
  document.getElementById('hero-stats').innerHTML = `
    <div><strong>${db.sesiones.length}</strong><span>Asientos</span></div>
    <div><strong>${totalMin} min</strong><span>Tiempo</span></div>
    <div><strong>${totalVol > 1000 ? (totalVol / 1000).toFixed(1) + 'K' : Math.round(totalVol)} kg</strong><span>Volumen</span></div>
  `;
}

// ==========================================
// CATÁLOGO DE EJERCICIOS (2 FOTOS, REALIZAR SUELTO, GRUPOS EDITABLES)
// ==========================================
function abrirCatalogoEjercicios() {
  poblarSelectoresGrupos();
  navegar('catalogo-ejercicios');
  cambiarSubtabCatalogo('ej');
  renderCatalogoEjercicios();
  renderGruposMusculares();
}

function cambiarSubtabCatalogo(tab) {
  document.getElementById('cat-panel-ej').style.display = tab === 'ej' ? 'block' : 'none';
  document.getElementById('cat-panel-grupos').style.display = tab === 'grupos' ? 'block' : 'none';
  document.getElementById('cat-tab-ej').classList.toggle('active', tab === 'ej');
  document.getElementById('cat-tab-grupos').classList.toggle('active', tab === 'grupos');
}

function renderGruposMusculares() {
  const db = cargarDB();
  const grupos = db.gruposMusculares || [];
  document.getElementById('grupos-lista').innerHTML = grupos.map((g, idx) => `
    <div class="item-row">
      <strong>${g}</strong>
      <div style="display:flex; gap:0.35rem;">
        <button class="btn-ghost-sm" onclick="editarGrupoMuscular(${idx})">✎ Renombrar</button>
        <button class="btn-ghost-sm" onclick="eliminarGrupoMuscular(${idx})">🗑</button>
      </div>
    </div>`).join('');
}

function anadirGrupoMuscular() {
  const input = document.getElementById('nuevo-grupo-nombre');
  const nombre = input.value.trim();
  if (!nombre) return alert('Escribe el nombre del grupo muscular.');
  const db = cargarDB();
  if (db.gruposMusculares.some(g => normalizarTexto(g) === normalizarTexto(nombre))) {
    return alert('Ese grupo muscular ya existe.');
  }
  db.gruposMusculares.push(nombre);
  guardarDB(db);
  input.value = '';
  poblarSelectoresGrupos();
  renderGruposMusculares();
}

function editarGrupoMuscular(idx) {
  const db = cargarDB();
  const actual = db.gruposMusculares[idx];
  const nuevo = prompt('Nuevo nombre para el grupo muscular:', actual);
  if (!nuevo || !nuevo.trim() || nuevo.trim() === actual) return;
  const limpio = nuevo.trim();
  db.gruposMusculares[idx] = limpio;
  // Actualizar ejercicios y rutinas que usaban el nombre anterior
  db.catalogoEjercicios.forEach(e => { if (e.musculo === actual) e.musculo = limpio; });
  db.rutinas.forEach(r => r.ejercicios.forEach(e => { if (e.musculo === actual) e.musculo = limpio; }));
  guardarDB(db);
  poblarSelectoresGrupos();
  renderGruposMusculares();
  renderCatalogoEjercicios();
}

function eliminarGrupoMuscular(idx) {
  const db = cargarDB();
  if (db.gruposMusculares.length <= 1) return alert('Debe quedar al menos un grupo.');
  if (!confirm(`¿Eliminar el grupo "${db.gruposMusculares[idx]}"?`)) return;
  db.gruposMusculares.splice(idx, 1);
  guardarDB(db);
  poblarSelectoresGrupos();
  renderGruposMusculares();
}

function renderCatalogoEjercicios() {
  const db = cargarDB();
  const q = document.getElementById('cat-buscar')?.value || '';
  const musc = document.getElementById('cat-filtro-musculo')?.value || '';

  const filtrados = db.catalogoEjercicios.filter(e =>
    coincideBusqueda(`${e.nombre} ${e.disciplina || ''} ${e.musculo || ''} ${e.notas || ''}`, q) &&
    (!musc || e.musculo === musc)
  );

  document.getElementById('catalogo-lista').innerHTML = filtrados.length
    ? filtrados.map(e => `
      <div class="item-row">
        <div onclick="abrirModalRealizarEjercicio('${e.id}')" style="cursor:pointer; flex:1; display:flex; align-items:center; gap:0.65rem;">
          ${(e.img1 || e.img2) ? `
            <div class="ej-thumb-pair">
              ${e.img1 ? `<img src="${e.img1}" alt="img1" />` : ''}
              ${e.img2 ? `<img src="${e.img2}" alt="img2" />` : ''}
            </div>` : ''}
          <div>
            <strong>${e.nombre}</strong>
            <div class="muted">${e.disciplina} · ${e.musculo} · ${e.modo}</div>
            <small style="color:var(--primary); font-weight:600;">▶ Pulsa para realizar</small>
          </div>
        </div>
        <div style="display:flex; gap:0.35rem;">
          <button class="btn-ghost-sm" onclick="abrirModalEjercicio('${e.id}')">✎</button>
          <button class="btn-ghost-sm" onclick="eliminarEjercicioCatalogo('${e.id}')">🗑</button>
        </div>
      </div>`).join('')
    : '<p class="muted">No hay ejercicios coincidentes. Pulsa "+ Nuevo Ejercicio" arriba para añadirlo.</p>';
}

// --- REALIZAR EJERCICIO SUELTO AL PULSAR EN ÉL ---
function abrirModalRealizarEjercicio(id) {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  if (!ej) return;
  ejercicioSeleccionadoId = id;

  document.getElementById('real-ej-titulo').textContent = ej.nombre;
  document.getElementById('real-ej-meta').textContent = `${ej.disciplina} · ${ej.musculo} · Modo: ${ej.modo}`;
  document.getElementById('real-ej-notas-tecnicas').textContent = ej.notas || 'Sin notas técnicas adicionales.';
  document.getElementById('real-ej-notas-tecnicas').style.display = ej.notas ? 'block' : 'none';

  const imgsBox = document.getElementById('real-ej-imagenes');
  if (ej.img1 || ej.img2) {
    imgsBox.style.display = 'grid';
    imgsBox.innerHTML = `
      ${ej.img1 ? `<img src="${ej.img1}" alt="Imagen 1" />` : ''}
      ${ej.img2 ? `<img src="${ej.img2}" alt="Imagen 2" />` : ''}
    `;
  } else {
    imgsBox.style.display = 'none';
    imgsBox.innerHTML = '';
  }

  document.getElementById('real-reps-label').firstChild.textContent = ej.modo === 'tiempo' ? 'Segundos' : 'Repeticiones';
  document.getElementById('real-reps').value = ej.modo === 'tiempo' ? 45 : 10;
  document.getElementById('real-series').value = 3;
  document.getElementById('real-peso').value = 0;
  document.getElementById('real-min').value = 5;
  document.getElementById('real-nota-hoy').value = '';

  document.getElementById('modal-realizar-ejercicio').style.display = 'flex';
}

function abrirModalEjercicioDesdeRealizar() {
  document.getElementById('modal-realizar-ejercicio').style.display = 'none';
  if (ejercicioSeleccionadoId) abrirModalEjercicio(ejercicioSeleccionadoId);
}

function confirmarEjercicioRealizado() {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === ejercicioSeleccionadoId);
  if (!ej) return;

  const series = Number(document.getElementById('real-series').value) || 1;
  const reps = Number(document.getElementById('real-reps').value) || 1;
  const peso = Number(document.getElementById('real-peso').value) || 0;
  const minutos = Number(document.getElementById('real-min').value) || 5;
  const notaHoy = document.getElementById('real-nota-hoy').value.trim();

  const mult = ej.modo === 'unilateral' ? 2 : 1;
  const volumen = ej.modo === 'tiempo' ? 0 : (series * reps * peso * mult);

  db.sesiones.unshift({
    id: Date.now(),
    fecha: hoyISO(),
    disciplina: ej.disciplina || 'Ejercicio Realizado',
    nombre: ej.nombre,
    minutos,
    volumen,
    musculos: { [ej.musculo]: series },
    notas: `${ej.modo} · ${series}x${reps}${peso ? ' · ' + peso + 'kg' : ''}${notaHoy ? ' · ' + notaHoy : ''}`
  });

  guardarDB(db);
  beep(740, 0.18);
  document.getElementById('modal-realizar-ejercicio').style.display = 'none';
  renderInicio();
  alert(`✔ "${ej.nombre}" guardado como ejercicio realizado.`);
}

// --- CREAR / EDITAR EJERCICIO CON 2 IMÁGENES COMPRIMIDAS ---
function cargarImagenEjercicio(event, num) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 480;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const comprimida = canvas.toDataURL('image/jpeg', 0.72);
      document.getElementById(`cat-ej-img${num}`).value = comprimida;
      actualizarPreviewImgs();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function actualizarPreviewImgs() {
  [1, 2].forEach(n => {
    const val = document.getElementById(`cat-ej-img${n}`).value.trim();
    const prev = document.getElementById(`prev-img-${n}`);
    if (val) { prev.src = val; prev.style.display = 'block'; }
    else { prev.style.display = 'none'; }
  });
}

function abrirModalEjercicio(id) {
  poblarSelectoresGrupos();
  const db = cargarDB();
  const ej = id ? db.catalogoEjercicios.find(x => x.id === id) : null;
  document.getElementById('cat-modal-title').textContent = ej ? 'Modificar Ejercicio' : 'Nuevo Ejercicio';
  document.getElementById('cat-edit-id').value = ej ? ej.id : '';
  document.getElementById('cat-ej-nombre').value = ej ? ej.nombre : '';
  document.getElementById('cat-ej-disc').value = ej ? ej.disciplina : 'Hipertrofia';
  document.getElementById('cat-ej-musculo').value = ej ? ej.musculo : (db.gruposMusculares[0] || 'Empuje');
  document.getElementById('cat-ej-modo').value = ej ? ej.modo : 'bilateral';
  document.getElementById('cat-ej-img1').value = ej ? (ej.img1 || '') : '';
  document.getElementById('cat-ej-img2').value = ej ? (ej.img2 || '') : '';
  document.getElementById('cat-ej-notas').value = ej ? (ej.notas || '') : '';
  actualizarPreviewImgs();
  document.getElementById('modal-ejercicio-cat').style.display = 'flex';
}

function guardarEjercicioCatalogo() {
  const nombre = document.getElementById('cat-ej-nombre').value.trim();
  if (!nombre) return alert('Escribe un nombre para el ejercicio.');
  const editId = document.getElementById('cat-edit-id').value;
  const db = cargarDB();

  const item = {
    id: editId || 'ej-' + Date.now(),
    nombre,
    disciplina: document.getElementById('cat-ej-disc').value,
    musculo: document.getElementById('cat-ej-musculo').value,
    modo: document.getElementById('cat-ej-modo').value,
    img1: document.getElementById('cat-ej-img1').value.trim(),
    img2: document.getElementById('cat-ej-img2').value.trim(),
    notas: document.getElementById('cat-ej-notas').value.trim()
  };

  if (editId) {
    const idx = db.catalogoEjercicios.findIndex(x => x.id === editId);
    if (idx >= 0) db.catalogoEjercicios[idx] = item;
  } else {
    db.catalogoEjercicios.unshift(item);
  }

  guardarDB(db);
  document.getElementById('modal-ejercicio-cat').style.display = 'none';
  renderCatalogoEjercicios();
}

function eliminarEjercicioCatalogo(id) {
  if (!confirm('¿Eliminar este ejercicio de tu lista?')) return;
  const db = cargarDB();
  db.catalogoEjercicios = db.catalogoEjercicios.filter(x => x.id !== id);
  guardarDB(db);
  renderCatalogoEjercicios();
}

// ==========================================
// BORRAR ASIENTOS DE EJERCICIOS REALIZADOS
// ==========================================
function borrarAsientoSesion(id) {
  if (!confirm('¿Borrar este asiento de ejercicio realizado?')) return;
  const db = cargarDB();
  db.sesiones = db.sesiones.filter(s => s.id !== id);
  guardarDB(db);
  refrescarVistaActual();
  if (vistaActual === 'disciplina') renderDisciplina();
}

function borrarTodosAsientos() {
  if (!confirm('¿Seguro que quieres borrar TODOS los asientos de ejercicios realizados? Esta acción no se puede deshacer.')) return;
  const db = cargarDB();
  db.sesiones = [];
  guardarDB(db);
  refrescarVistaActual();
}

// ==========================================
// RUTINAS DE HIPERTROFIA Y MODO EN VIVO
// ==========================================
function abrirRutinaDetalle(id) {
  const db = cargarDB();
  if (id) rutinaActivaId = id;
  const sel = document.getElementById('selector-rutinas');
  sel.innerHTML = db.rutinas.map(r => `<option value="${r.id}" ${r.id === rutinaActivaId ? 'selected' : ''}>${r.nombre}</option>`).join('');
  const rut = db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0];
  rutinaActivaId = rut.id;

  document.getElementById('rut-titulo').textContent = rut.nombre;
  document.getElementById('rut-resumen').textContent = `${rut.completada || 0} veces terminado | ${Math.round(rut.kgTotales || 0)} kg levantado en total`;

  document.getElementById('rut-lista-ejercicios').innerHTML = rut.ejercicios.map(ej => {
    const modoTag = ej.modo === 'unilateral' ? 'Por lado' : (ej.modo === 'tiempo' ? 'Tiempo' : 'Bilateral');
    const esquema = ej.modo === 'tiempo' ? `${ej.series} Sets × ${ej.reps} seg` : `${ej.series} Sets × ${ej.reps} Reps`;
    return `
      <div class="item-row">
        <div>
          <strong>${ej.nombre}</strong><br/>
          <small class="muted">${esquema} · ${modoTag}</small>
        </div>
        <span class="badge-blue">${ej.musculo}</span>
      </div>`;
  }).join('');

  navegar('rutina-detalle');
}

function seleccionarRutina(id) { abrirRutinaDetalle(id); }

function iniciarEntrenoVivo() {
  const db = cargarDB();
  const rut = db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0];
  entrenoVivo = {
    rutinaId: rut.id,
    nombre: rut.nombre,
    ejercicios: rut.ejercicios.map(e => ({
      ...e,
      sets: Array.from({ length: e.series }, () => ({ done: false, peso: e.peso, reps: e.reps }))
    }))
  };
  liveSeconds = 0;
  clearInterval(liveClockInt);
  liveClockInt = setInterval(() => {
    liveSeconds++;
    document.getElementById('live-stopwatch').textContent = fmtMMSS(liveSeconds);
  }, 1000);

  document.getElementById('live-rut-nombre').textContent = rut.nombre;
  renderEntrenoVivo();
  navegar('entreno-vivo');
}

function renderEntrenoVivo() {
  if (!entrenoVivo) return;
  document.getElementById('live-ejercicios-container').innerHTML = entrenoVivo.ejercicios.map((ej, ei) => {
    const hechos = ej.sets.filter(s => s.done).length;
    const uLabel = ej.modo === 'tiempo' ? 'Seg' : (ej.modo === 'unilateral' ? 'Izq/Der' : 'Reps');
    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div>
            <strong>${ej.nombre}</strong>
            <div class="muted">${hechos}/${ej.sets.length} terminado · ${ej.modo.toUpperCase()}</div>
          </div>
          ${ej.modo === 'tiempo' ? `<button class="btn-timer-pill" onclick="iniciarTimerDescanso(${ej.reps})">⏱ ${ej.reps}s</button>` : ''}
        </div>
        <div class="list-stack">
          ${ej.sets.map((s, si) => `
            <div class="set-row ${s.done ? 'done' : ''}">
              <button class="set-check" onclick="toggleSerie(${ei},${si})">${s.done ? '✓' : ''}</button>
              <strong>${si + 1}</strong>
              <div class="set-input-wrap">
                <input type="number" value="${s.peso}" onchange="actualizarValorSerie(${ei},${si},'peso',this.value)" />
                <span>KG</span>
              </div>
              <div class="set-input-wrap">
                <input type="number" value="${s.reps}" onchange="actualizarValorSerie(${ei},${si},'reps',this.value)" />
                <span>${uLabel}</span>
              </div>
            </div>`).join('')}
        </div>
        <button class="btn-ghost-sm mt-1" style="width:100%;" onclick="anadirSerieViva(${ei})">+ Añadir una serie</button>
      </div>`;
  }).join('');
}

function toggleSerie(ei, si) {
  entrenoVivo.ejercicios[ei].sets[si].done = !entrenoVivo.ejercicios[ei].sets[si].done;
  if (entrenoVivo.ejercicios[ei].sets[si].done) beep(660, 0.1);
  renderEntrenoVivo();
}
function actualizarValorSerie(ei, si, campo, val) { entrenoVivo.ejercicios[ei].sets[si][campo] = Number(val) || 0; }
function anadirSerieViva(ei) {
  const ref = entrenoVivo.ejercicios[ei].sets[0] || { peso: 0, reps: 10 };
  entrenoVivo.ejercicios[ei].sets.push({ done: false, peso: ref.peso, reps: ref.reps });
  renderEntrenoVivo();
}
function registrarSiguienteSerie() {
  for (let ei = 0; ei < entrenoVivo.ejercicios.length; ei++) {
    for (let si = 0; si < entrenoVivo.ejercicios[ei].sets.length; si++) {
      if (!entrenoVivo.ejercicios[ei].sets[si].done) {
        entrenoVivo.ejercicios[ei].sets[si].done = true;
        beep(720, 0.12);
        renderEntrenoVivo();
        return;
      }
    }
  }
  alert('¡Todas las series marcadas! Pulsa FIN para guardar.');
}
function marcarTodosVivos() {
  entrenoVivo.ejercicios.forEach(e => e.sets.forEach(s => s.done = true));
  renderEntrenoVivo();
}

function iniciarTimerDescanso(seg) {
  restSeconds = seg;
  document.getElementById('rest-timer-bar').style.display = 'flex';
  clearInterval(restTimerInt);
  document.getElementById('rest-bar-label').innerHTML = `⏳ Temporizador: <strong>${fmtMMSS(restSeconds)}</strong>`;
  restTimerInt = setInterval(() => {
    restSeconds--;
    document.getElementById('rest-bar-label').innerHTML = `⏳ Temporizador: <strong>${fmtMMSS(restSeconds)}</strong>`;
    if (restSeconds <= 0) {
      clearInterval(restTimerInt);
      beep(880, 0.35);
      document.getElementById('rest-bar-label').innerHTML = `✅ ¡Tiempo completado!`;
    }
  }, 1000);
}
function ajustarTimerDescanso(delta) { restSeconds += delta; }
function detenerTimerDescanso() { clearInterval(restTimerInt); document.getElementById('rest-timer-bar').style.display = 'none'; }

function cancelarEntrenoVivo() {
  if (confirm('¿Salir sin guardar?')) {
    clearInterval(liveClockInt);
    detenerTimerDescanso();
    navegar('rutina-detalle');
  }
}

function finalizarEntrenoVivo() {
  clearInterval(liveClockInt);
  detenerTimerDescanso();
  const db = cargarDB();
  let volTotal = 0;
  const musculosHechos = {};

  entrenoVivo.ejercicios.forEach(ej => {
    ej.sets.forEach(s => {
      if (s.done) {
        const mult = ej.modo === 'unilateral' ? 2 : 1;
        volTotal += ej.modo === 'tiempo' ? 0 : (s.peso * s.reps * mult);
        musculosHechos[ej.musculo] = (musculosHechos[ej.musculo] || 0) + 1;
      }
    });
  });

  const rut = db.rutinas.find(r => r.id === entrenoVivo.rutinaId);
  if (rut) {
    rut.completada = (rut.completada || 0) + 1;
    rut.kgTotales = (rut.kgTotales || 0) + volTotal;
  }

  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Hipertrofia',
    nombre: entrenoVivo.nombre, minutos: Math.max(1, Math.round(liveSeconds / 60)),
    volumen: volTotal, musculos: musculosHechos,
    notas: `Sesión en vivo (${fmtMMSS(liveSeconds)})`
  });
  guardarDB(db);
  alert(`¡Entrenamiento guardado! Volumen movido: ${Math.round(volTotal)} kg.`);
  abrirRutinaDetalle(rutinaActivaId);
}

// --- EDITOR DE RUTINAS CON BÚSQUEDA COINCIDENTE SIN MAYÚSCULAS NI TILDES ---
let editandoNueva = false;
function abrirEditorRutina(esNueva) {
  editandoNueva = esNueva;
  const db = cargarDB();
  const rut = esNueva ? { nombre: '', ejercicios: [] } : (db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0]);

  document.getElementById('ed-rut-titulo-modal').textContent = esNueva ? 'Nueva Rutina' : `Editar ${rut.nombre}`;
  document.getElementById('ed-rut-nombre').value = rut.nombre;
  document.getElementById('ed-buscar-coincidente').value = '';
  filtrarPickerRutina();

  const cont = document.getElementById('ed-rut-ejercicios');
  cont.innerHTML = '';
  rut.ejercicios.forEach(ej => agregarFilaEditor(ej));
  document.getElementById('modal-rutina-editor').style.display = 'flex';
}

function filtrarPickerRutina() {
  const db = cargarDB();
  const q = document.getElementById('ed-buscar-coincidente').value;
  const box = document.getElementById('ed-coincidencias-box');
  const matches = db.catalogoEjercicios.filter(e => coincideBusqueda(`${e.nombre} ${e.musculo}`, q)).slice(0, 12);
  box.innerHTML = matches.map(e => `
    <button type="button" class="coincidencia-chip" onclick="agregarEjercicioPorId('${e.id}')">+ ${e.nombre}</button>
  `).join('');
}

function agregarEjercicioPorId(id) {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  if (ej) agregarFilaEditor({ nombre: ej.nombre, musculo: ej.musculo, modo: ej.modo, series: 3, reps: ej.modo === 'tiempo' ? 45 : 10, peso: 20 });
}

function agregarFilaEditor(ej = { nombre: '', musculo: 'General', modo: 'bilateral', series: 3, reps: 10, peso: 0 }) {
  const db = cargarDB();
  const grupos = db.gruposMusculares || DEFAULT_GRUPOS;
  const div = document.createElement('div');
  div.className = 'card ed-fila';
  div.style.padding = '0.7rem';
  div.innerHTML = `
    <div class="flex-between">
      <input class="ed-n" placeholder="Ejercicio" value="${ej.nombre}" />
      <button type="button" class="btn-ghost-sm" onclick="this.closest('.ed-fila').remove()">✕</button>
    </div>
    <div class="form-grid mt-1" style="margin-bottom:0;">
      <select class="ed-m">
        ${grupos.map(g => `<option value="${g}" ${ej.musculo === g ? 'selected' : ''}>${g}</option>`).join('')}
      </select>
      <select class="ed-modo">
        <option value="bilateral" ${ej.modo === 'bilateral' ? 'selected' : ''}>Bilateral</option>
        <option value="unilateral" ${ej.modo === 'unilateral' ? 'selected' : ''}>Por Lado</option>
        <option value="tiempo" ${ej.modo === 'tiempo' ? 'selected' : ''}>Por Tiempo (seg)</option>
      </select>
      <input type="number" class="ed-s" value="${ej.series}" placeholder="Series" />
      <input type="number" class="ed-r" value="${ej.reps}" placeholder="Reps/Seg" />
      <input type="number" class="ed-p" value="${ej.peso}" placeholder="Kg" />
    </div>`;
  document.getElementById('ed-rut-ejercicios').appendChild(div);
}

function cerrarModalEditor() { document.getElementById('modal-rutina-editor').style.display = 'none'; }

function guardarRutinaEditada() {
  const nombre = document.getElementById('ed-rut-nombre').value.trim();
  if (!nombre) return alert('Ponle un nombre a la rutina.');
  const ejercicios = [...document.querySelectorAll('.ed-fila')].map(f => ({
    nombre: f.querySelector('.ed-n').value.trim(),
    musculo: f.querySelector('.ed-m').value,
    modo: f.querySelector('.ed-modo').value,
    series: Number(f.querySelector('.ed-s').value) || 3,
    reps: Number(f.querySelector('.ed-r').value) || 10,
    peso: Number(f.querySelector('.ed-p').value) || 0
  })).filter(e => e.nombre);

  const db = cargarDB();
  if (editandoNueva) {
    const nueva = { id: 'rut-' + Date.now(), nombre, completada: 0, kgTotales: 0, ejercicios };
    db.rutinas.push(nueva);
    rutinaActivaId = nueva.id;
  } else {
    const idx = db.rutinas.findIndex(r => r.id === rutinaActivaId);
    if (idx >= 0) { db.rutinas[idx].nombre = nombre; db.rutinas[idx].ejercicios = ejercicios; }
  }
  guardarDB(db);
  cerrarModalEditor();
  abrirRutinaDetalle(rutinaActivaId);
}

// ==========================================
// DISCIPLINAS, YOGA FACIAL Y VÍDEOS
// ==========================================
function abrirDisciplina(nombre, tipo = 'general') {
  disciplinaActual = nombre;
  tipoDisciplinaActual = tipo;
  poblarSelectoresGrupos();
  document.getElementById('disc-titulo').textContent = nombre;
  cambiarSubtabDisc('entreno');

  const db = cargarDB();
  const dl = document.getElementById('datalist-ejercicios');
  if (dl) {
    dl.innerHTML = db.catalogoEjercicios.map(e => `<option value="${e.nombre}"></option>`).join('');
  }

  document.getElementById('bloque-facial').style.display = tipo === 'facial' ? 'block' : 'none';
  document.getElementById('bloque-timer-rapido').style.display =
    ['combate', 'cardio', 'meditacion', 'hipopresivos', 'vago'].includes(tipo) ? 'block' : 'none';

  if (tipo === 'facial') renderTarjetasFaciales();
  if (tipo === 'hipopresivos') {
    document.getElementById('qt-work').value = 20;
    document.getElementById('qt-rest').value = 15;
    document.getElementById('qt-rounds').value = 6;
    resetQuickTimer();
  }
  renderDisciplina();
  navegar('disciplina');
}

function autocompletarEjercicioPorNombre(texto) {
  if (!texto || texto.length < 3) return;
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => normalizarTexto(x.nombre) === normalizarTexto(texto));
  if (!ej) return;
  document.getElementById('ej-modo').value = ej.modo;
  document.getElementById('ej-musculo').value = ej.musculo;
  if (!document.getElementById('ej-notas').value) document.getElementById('ej-notas').value = ej.notas || '';
}

function cambiarSubtabDisc(tab) {
  document.getElementById('disc-panel-entreno').style.display = tab === 'entreno' ? 'block' : 'none';
  document.getElementById('disc-panel-aprender').style.display = tab === 'aprender' ? 'block' : 'none';
  document.getElementById('tab-entreno').classList.toggle('active', tab === 'entreno');
  document.getElementById('tab-aprender').classList.toggle('active', tab === 'aprender');
}

function renderTarjetasFaciales() {
  document.getElementById('facial-cards').innerHTML = DEFAULT_FACIAL.map((f, idx) => `
    <div class="visual-card ${f.color}" onclick="iniciarFacialGuiado(${idx})">
      <div>
        <span class="badge-pill">${f.ejercicios.length} min</span>
        <h4>${f.titulo}</h4>
        <p>${f.desc}</p>
      </div>
      <div class="card-arrow">Comenzar →</div>
    </div>`).join('');
}

function iniciarFacialGuiado(idx) {
  facialActual = DEFAULT_FACIAL[idx];
  facialEjIdx = 0;
  clearInterval(facialInt);
  facialInt = null;
  document.getElementById('facial-runner').style.display = 'block';
  document.getElementById('fac-run-titulo').textContent = facialActual.titulo;
  document.getElementById('fac-run-desc').textContent = facialActual.desc;
  cargarPasoFacial();
}

function cargarPasoFacial() {
  const ej = facialActual.ejercicios[facialEjIdx];
  facialSegRest = ej.seg;
  document.getElementById('fac-ej-actual').textContent = `${facialEjIdx + 1}. ${ej.nombre}`;
  document.getElementById('fac-timer').textContent = fmtMMSS(facialSegRest);
  document.getElementById('btn-fac-play').textContent = '▶ Comenzar';
  document.getElementById('fac-lista-ej').innerHTML = facialActual.ejercicios.map((e, i) => `
    <div class="item-row" onclick="facialEjIdx=${i}; cargarPasoFacial();" style="cursor:pointer; ${i === facialEjIdx ? 'border-color:var(--primary);' : ''}">
      <strong>${i + 1}. ${e.nombre}</strong>
      <span class="muted">${fmtMMSS(e.seg)}</span>
    </div>`).join('');
}

function toggleTimerFacial() {
  if (facialInt) {
    clearInterval(facialInt); facialInt = null;
    document.getElementById('btn-fac-play').textContent = '▶ Reanudar';
    return;
  }
  document.getElementById('btn-fac-play').textContent = '⏸ Pausar';
  facialInt = setInterval(() => {
    facialSegRest--;
    document.getElementById('fac-timer').textContent = fmtMMSS(facialSegRest);
    if (facialSegRest <= 0) {
      beep(780, 0.25);
      if (facialEjIdx < facialActual.ejercicios.length - 1) {
        facialEjIdx++;
        cargarPasoFacial();
      } else {
        clearInterval(facialInt); facialInt = null;
        alert('¡Rutina facial completada! Valórala abajo para guardarla.');
      }
    }
  }, 1000);
}

function repetirEjercicioFacial() {
  clearInterval(facialInt); facialInt = null;
  cargarPasoFacial();
  toggleTimerFacial();
}

function guardarSesionFacial() {
  if (!facialActual) return;
  const db = cargarDB();
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Yoga y Estilismo Facial',
    nombre: facialActual.titulo, minutos: facialActual.ejercicios.length, volumen: 0,
    musculos: { 'Core / Facial / Cuello': facialActual.ejercicios.length },
    valoracion: document.getElementById('fac-stars').value,
    notas: document.getElementById('fac-nota').value.trim()
  });
  guardarDB(db);
  alert('Rutina facial guardada.');
  renderDisciplina();
}

function resetQuickTimer() {
  clearInterval(qtInt); qtRunning = false; qtPhase = 'work'; qtRound = 1;
  qtSec = Number(document.getElementById('qt-work').value) || 60;
  actualizarUIQuickTimer();
}

function actualizarUIQuickTimer() {
  const totalR = Number(document.getElementById('qt-rounds').value) || 5;
  document.getElementById('qt-phase').textContent = qtPhase === 'work' ? '🔥 TRABAJO' : '🧊 DESCANSO';
  document.getElementById('qt-clock').textContent = fmtMMSS(qtSec);
  document.getElementById('qt-round-info').textContent = `Ronda ${qtRound} / ${totalR}`;
  document.getElementById('btn-qt-toggle').textContent = qtRunning ? '⏸ Pausar' : '▶ Iniciar';
}

function toggleQuickTimer() {
  if (qtRunning) { clearInterval(qtInt); qtRunning = false; actualizarUIQuickTimer(); return; }
  qtRunning = true;
  actualizarUIQuickTimer();
  qtInt = setInterval(() => {
    qtSec--;
    if (qtSec <= 0) {
      beep(qtPhase === 'work' ? 440 : 820, 0.25);
      const totalR = Number(document.getElementById('qt-rounds').value) || 5;
      if (qtPhase === 'work') { qtPhase = 'rest'; qtSec = Number(document.getElementById('qt-rest').value) || 30; }
      else {
        if (qtRound >= totalR) { clearInterval(qtInt); qtRunning = false; alert('¡Intervalos terminados!'); return; }
        qtRound++; qtPhase = 'work'; qtSec = Number(document.getElementById('qt-work').value) || 60;
      }
    }
    actualizarUIQuickTimer();
  }, 1000);
}

function guardarSesionDisciplina() {
  const nombre = document.getElementById('ej-nombre').value.trim();
  if (!nombre) return alert('Escribe o selecciona un ejercicio.');
  const series = Number(document.getElementById('ej-series').value) || 1;
  const reps = Number(document.getElementById('ej-reps').value) || 1;
  const peso = Number(document.getElementById('ej-peso').value) || 0;
  const modo = document.getElementById('ej-modo').value;
  const musculo = document.getElementById('ej-musculo').value;

  const db = cargarDB();
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: disciplinaActual, nombre,
    minutos: Number(document.getElementById('ej-minutos').value) || 10,
    volumen: modo === 'tiempo' ? 0 : series * reps * peso * (modo === 'unilateral' ? 2 : 1),
    musculos: { [musculo]: series },
    valoracion: document.getElementById('ej-valoracion').value,
    notas: `${modo} · ${series}x${reps} · ${document.getElementById('ej-notas').value.trim()}`
  });
  guardarDB(db);
  document.getElementById('ej-nombre').value = '';
  document.getElementById('ej-notas').value = '';
  renderDisciplina();
}

function guardarRecursoVideo() {
  const titulo = document.getElementById('vid-titulo').value.trim();
  const ruta = document.getElementById('vid-ruta').value.trim();
  if (!titulo || !ruta) return alert('Indica título y ruta/URL.');
  const db = cargarDB();
  db.videos.unshift({
    id: Date.now(), disciplina: disciplinaActual, titulo,
    materia: document.getElementById('vid-materia').value.trim() || 'General',
    ruta, inicio: document.getElementById('vid-inicio').value.trim(),
    fin: document.getElementById('vid-fin').value.trim(),
    notas: document.getElementById('vid-notas').value.trim(), visto: false
  });
  guardarDB(db);
  document.getElementById('vid-titulo').value = '';
  document.getElementById('vid-notas').value = '';
  renderDisciplina();
}

function reproducirClip(id) {
  const db = cargarDB();
  const v = db.videos.find(x => x.id === id);
  if (!v) return;
  if (v.ruta.startsWith('http')) { window.open(v.ruta, '_blank'); return; }
  const card = document.getElementById('clip-player-card');
  const player = document.getElementById('video-player');
  card.style.display = 'block';
  document.getElementById('clip-player-title').textContent = `[${v.materia}] ${v.titulo}`;
  document.getElementById('clip-player-meta').textContent = v.inicio ? `Tramo: ${v.inicio} → ${v.fin || 'fin'} · ${v.notas}` : v.notas;
  player.src = v.ruta;
  const startSec = parseTiempoASeg(v.inicio) || 0;
  const endSec = parseTiempoASeg(v.fin);
  player.onloadedmetadata = () => { player.currentTime = startSec; player.play(); };
  player.ontimeupdate = () => { if (endSec && player.currentTime >= endSec) { player.pause(); player.currentTime = startSec; } };
}
function cerrarReproductorClip() { document.getElementById('video-player').pause(); document.getElementById('clip-player-card').style.display = 'none'; }
function toggleVideoVisto(id) {
  const db = cargarDB();
  const v = db.videos.find(x => x.id === id);
  if (v) v.visto = !v.visto;
  guardarDB(db);
  renderDisciplina();
}

function renderDisciplina() {
  const db = cargarDB();
  const sesiones = db.sesiones.filter(s => s.disciplina === disciplinaActual);
  document.getElementById('disc-historial').innerHTML = sesiones.length
    ? sesiones.slice(0, 15).map(s => `
      <div class="item-row">
        <div>
          <strong>${s.nombre}</strong> <span class="muted">(${s.fecha})</span><br/>
          <small class="muted">${s.minutos} min ${s.valoracion ? '· ' + '⭐'.repeat(Number(s.valoracion)) : ''} ${s.notas ? '· ' + s.notas : ''}</small>
        </div>
        <button class="btn-ghost-sm" onclick="borrarAsientoSesion(${s.id})" title="Borrar asiento">🗑</button>
      </div>`).join('')
    : '<p class="muted">Todavía no has registrado sesiones aquí.</p>';

  const videos = db.videos.filter(v => v.disciplina === disciplinaActual);
  document.getElementById('disc-videos-lista').innerHTML = videos.length
    ? videos.map(v => `
      <div class="item-row">
        <div>
          <strong>[${v.materia}] ${v.titulo}</strong> ${v.visto ? '✅' : ''}<br/>
          <small class="muted">${v.inicio ? `Clip ${v.inicio}-${v.fin || 'fin'} · ` : ''}${v.notas || v.ruta}</small>
        </div>
        <div style="display:flex; gap:0.35rem;">
          <button class="btn-ghost-sm" onclick="reproducirClip(${v.id})">▶ Ver</button>
          <button class="btn-ghost-sm" onclick="toggleVideoVisto(${v.id})">${v.visto ? '↺' : '✓'}</button>
        </div>
      </div>`).join('')
    : '<p class="muted">Añade tus vídeos explicativos o clips aquí.</p>';
}

// ==========================================
// RESPIRACIÓN, WIM HOF Y APNEA
// ==========================================
function cambiarModoMente(modo) {
  ['respirar', 'wimhof', 'apnea'].forEach(m => {
    document.getElementById(`mente-${m}`).style.display = m === modo ? 'block' : 'none';
    document.getElementById(`m-tab-${m}`).classList.toggle('active', m === modo);
  });
  if (modo === 'respirar') dibujarGraficoLinea(0);
  if (modo === 'apnea') actualizarVistaPB();
}

function configurarResp(i, h1, o, h2, titulo) {
  document.getElementById('r-in').value = i;
  document.getElementById('r-hold1').value = h1;
  document.getElementById('r-out').value = o;
  document.getElementById('r-hold2').value = h2;
  document.getElementById('breath-phase-label').textContent = titulo;
  dibujarGraficoLinea(0);
}

function dibujarGraficoLinea(progreso = 0) {
  const canvas = document.getElementById('breath-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const pts = [
    { x: 35, y: h - 32 }, { x: w * 0.28, y: 32 },
    { x: w * 0.52, y: 32 }, { x: w * 0.76, y: h - 32 }, { x: w - 35, y: h - 32 }
  ];

  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('INSPIRAR', 60, h * 0.55);
  ctx.fillText('MANTENER', w * 0.35, 22);
  ctx.fillText('ESPIRAR', w * 0.65, h * 0.55);
  ctx.fillText('VACÍO', w * 0.83, h - 12);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.stroke();

  let px = pts[0].x, py = pts[0].y;
  if (progreso < 0.25) {
    const t = progreso / 0.25;
    px = pts[0].x + (pts[1].x - pts[0].x) * t;
    py = pts[0].y + (pts[1].y - pts[0].y) * t;
  } else if (progreso < 0.50) {
    const t = (progreso - 0.25) / 0.25;
    px = pts[1].x + (pts[2].x - pts[1].x) * t;
    py = pts[1].y;
  } else if (progreso < 0.75) {
    const t = (progreso - 0.50) / 0.25;
    px = pts[2].x + (pts[3].x - pts[2].x) * t;
    py = pts[2].y + (pts[3].y - pts[2].y) * t;
  } else {
    const t = (progreso - 0.75) / 0.25;
    px = pts[3].x + (pts[4].x - pts[3].x) * t;
    py = pts[3].y;
  }

  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

let lastPhaseIdx = -1;
function toggleRespiracion() {
  const btn = document.getElementById('btn-breath-start');
  if (breathRunning) {
    cancelAnimationFrame(breathRaf);
    breathRunning = false;
    btn.textContent = '▶ COMENZAR';
    return;
  }
  const tIn = Number(document.getElementById('r-in').value) || 4;
  const tH1 = Number(document.getElementById('r-hold1').value) || 0;
  const tOut = Number(document.getElementById('r-out').value) || 4;
  const tH2 = Number(document.getElementById('r-hold2').value) || 0;
  const ciclo = tIn + tH1 + tOut + tH2;

  breathRunning = true;
  breathStartTs = performance.now();
  lastPhaseIdx = -1;
  btn.textContent = '⏹ DETENER';

  function loop(now) {
    if (!breathRunning) return;
    const elapsed = (now - breathStartTs) / 1000;
    const pos = elapsed % ciclo;
    let fase = '', prog = 0, pIdx = 0;

    if (pos < tIn) { fase = '⬆️ INSPIRAR (Sube)'; prog = (pos / tIn) * 0.25; pIdx = 0; }
    else if (pos < tIn + tH1) { fase = '➡️ MANTENER AIRE (Recta)'; prog = 0.25 + ((pos - tIn) / (tH1 || 1)) * 0.25; pIdx = 1; }
    else if (pos < tIn + tH1 + tOut) { fase = '⬇️ ESPIRAR (Baja)'; prog = 0.50 + ((pos - tIn - tH1) / tOut) * 0.25; pIdx = 2; }
    else { fase = '➡️ MANTENER VACÍO'; prog = 0.75 + ((pos - tIn - tH1 - tOut) / (tH2 || 1)) * 0.25; pIdx = 3; }

    if (pIdx !== lastPhaseIdx) { beep(pIdx === 0 ? 520 : (pIdx === 2 ? 380 : 450), 0.08); lastPhaseIdx = pIdx; }
    document.getElementById('breath-phase-label').textContent = fase;
    document.getElementById('breath-timer-big').textContent = fmtMMSS(elapsed);
    dibujarGraficoLinea(prog);
    breathRaf = requestAnimationFrame(loop);
  }
  breathRaf = requestAnimationFrame(loop);
}

function guardarSesionMente(nombre) {
  const db = cargarDB();
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Respiración y Apnea',
    nombre, minutos: 5, volumen: 0, musculos: { General: 1 }, notas: 'Sesión completada'
  });
  guardarDB(db);
  alert('Sesión registrada.');
}

function accionWimHof() {
  const btn = document.getElementById('btn-wh-action');
  if (whEstado === 'idle') {
    whEstado = 'breathing'; whCount = 0;
    document.getElementById('wh-phase').textContent = `Ronda ${whRonda} · Respiraciones profundas`;
    btn.textContent = 'Pasar a Retención en Vacío';
    clearInterval(whTimerInt);
    whTimerInt = setInterval(() => {
      whCount++;
      document.getElementById('wh-counter').textContent = `${whCount} / 30`;
      beep(500, 0.06);
      if (whCount >= 30) accionWimHof();
    }, 2200);
  } else if (whEstado === 'breathing') {
    clearInterval(whTimerInt);
    whEstado = 'hold'; whHoldSec = 0;
    beep(340, 0.2);
    document.getElementById('wh-phase').textContent = `Ronda ${whRonda} · Retención en Vacío`;
    btn.textContent = 'Necesito Inspirar (Recuperación 15s)';
    whTimerInt = setInterval(() => {
      whHoldSec++;
      document.getElementById('wh-counter').textContent = fmtMMSS(whHoldSec);
    }, 1000);
  } else if (whEstado === 'hold') {
    clearInterval(whTimerInt);
    whRondas.push({ ronda: whRonda, seg: whHoldSec });
    document.getElementById('wh-rondas-log').innerHTML = whRondas.map(r => `<div class="item-row"><strong>Ronda ${r.ronda}</strong><span>Retención: ${fmtMMSS(r.seg)}</span></div>`).join('');
    whEstado = 'recovery';
    let rec = 15;
    document.getElementById('wh-phase').textContent = `Inhala profundo y aguanta 15s`;
    btn.textContent = 'Siguiente Ronda';
    whTimerInt = setInterval(() => {
      rec--;
      document.getElementById('wh-counter').textContent = `${rec}s`;
      if (rec <= 0) {
        clearInterval(whTimerInt); beep(740, 0.25);
        whRonda++; whEstado = 'idle';
        document.getElementById('wh-phase').textContent = `Listo para Ronda ${whRonda}`;
        btn.textContent = `▶ Empezar Ronda ${whRonda}`;
      }
    }, 1000);
  }
}

function reiniciarWimHof() {
  clearInterval(whTimerInt);
  whEstado = 'idle'; whCount = 0; whRonda = 1; whRondas = [];
  document.getElementById('wh-phase').textContent = 'Listo · Ronda 1';
  document.getElementById('wh-counter').textContent = '0 / 30';
  document.getElementById('btn-wh-action').textContent = '▶ Empezar Respiraciones';
  document.getElementById('wh-rondas-log').innerHTML = '';
}

function actualizarVistaPB() {
  const db = cargarDB();
  document.getElementById('apnea-pb-input').value = db.apneaPB || 30;
  document.getElementById('apnea-pb-badge').textContent = `PB: ${fmtMMSS(db.apneaPB || 30)}`;
}

function actualizarPB() {
  const db = cargarDB();
  db.apneaPB = Number(document.getElementById('apnea-pb-input').value) || 30;
  guardarDB(db);
  actualizarVistaPB();
}

function iniciarTablaApnea(tipo) {
  const db = cargarDB();
  const pb = db.apneaPB || 30;
  const pct = (Number(document.getElementById('apnea-pct').value) || 50) / 100;
  const ciclos = [];
  for (let i = 0; i < 8; i++) {
    if (tipo === 'CO2') ciclos.push({ rest: Math.max(15, 120 - i * 15), hold: Math.round(pb * pct) });
    else ciclos.push({ rest: 90, hold: Math.round(pb * (0.35 + i * 0.07)) });
  }
  let idx = 0, enHold = false, seg = ciclos[0].rest;
  apneaGanas = [];
  document.getElementById('apnea-runner').style.display = 'block';
  clearInterval(apneaInt);

  function pintar() {
    const c = ciclos[idx];
    document.getElementById('apnea-cycle-info').textContent = `Tabla ${tipo} · Ciclo ${idx + 1}/8 · ${enHold ? 'RETENCIÓN' : 'Respiración'}`;
    document.getElementById('apnea-clock').textContent = fmtMMSS(seg);
    document.getElementById('apnea-next').textContent = enHold ? `Siguiente descanso: ${fmtMMSS(ciclos[idx + 1]?.rest || 0)}` : `Siguiente retención: ${fmtMMSS(c.hold)}`;
  }
  pintar();

  apneaInt = setInterval(() => {
    seg--;
    if (seg <= 0) {
      beep(enHold ? 780 : 420, 0.25);
      if (!enHold) { enHold = true; seg = ciclos[idx].hold; }
      else {
        idx++;
        if (idx >= ciclos.length) { detenerTablaApnea(); guardarSesionMente(`Tabla Apnea ${tipo}`); return; }
        enHold = false; seg = ciclos[idx].rest;
      }
    }
    pintar();
  }, 1000);
}
function marcarGanasRespirar() { apneaGanas.push(document.getElementById('apnea-clock').textContent); beep(600, 0.08); alert(`Punto marcado (${apneaGanas.length}).`); }
function detenerTablaApnea() { clearInterval(apneaInt); document.getElementById('apnea-runner').style.display = 'none'; }

// ==========================================
// AGENDA CON CALENDARIO, "HECHO EN EL DÍA", DIARIO Y BIBLIOTECA
// ==========================================
function mostrarSubDiario(cual) {
  ['agenda', 'hecho', 'diario', 'bib'].forEach(p => {
    document.getElementById(`panel-${p}`).style.display = p === cual ? 'block' : 'none';
    document.getElementById(`sub-${p}`).classList.toggle('active', p === cual);
  });
  if (cual === 'agenda') { renderCalendarioAgenda(); renderAgenda(); }
  if (cual === 'hecho') renderResumenDiaCompleto();
  if (cual === 'diario') renderDiario();
  if (cual === 'bib') renderBiblioteca();
}

function cambiarMesAgenda(delta) {
  mesAgendaVista = new Date(mesAgendaVista.getFullYear(), mesAgendaVista.getMonth() + delta, 1);
  renderCalendarioAgenda();
}

function seleccionarDiaAgenda(iso) {
  if (!iso) return;
  fechaAgendaSel = iso;
  renderCalendarioAgenda();
  renderAgenda();
  renderResumenDiaCompleto();
}

function renderCalendarioAgenda() {
  const db = cargarDB();
  const y = mesAgendaVista.getFullYear();
  const m = mesAgendaVista.getMonth();
  document.getElementById('cal-mes-titulo').textContent = mesAgendaVista.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  document.getElementById('ag-fecha-label').textContent = fechaAgendaSel;
  const picker = document.getElementById('hecho-fecha-picker');
  if (picker) picker.value = fechaAgendaSel;

  const primerDia = new Date(y, m, 1).getDay();
  const offset = primerDia === 0 ? 6 : primerDia - 1;
  const diasMes = new Date(y, m + 1, 0).getDate();
  const hoy = hoyISO();

  let html = '';
  for (let i = 0; i < offset; i++) html += `<div class="cal-cell empty"></div>`;

  for (let d = 1; d <= diasMes; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const tieneAgenda = db.agenda.some(a => a.fecha === iso);
    const tieneEntreno = db.sesiones.some(s => s.fecha === iso);
    const tieneDiario = db.diario.some(x => x.fecha === iso);

    html += `
      <button type="button" class="cal-cell ${iso === hoy ? 'today' : ''} ${iso === fechaAgendaSel ? 'selected' : ''}" onclick="seleccionarDiaAgenda('${iso}')">
        <span>${d}</span>
        <div class="cal-dots">
          ${tieneAgenda ? '<span class="cal-dot"></span>' : ''}
          ${tieneEntreno ? '<span class="cal-dot" style="background:#f59e0b;"></span>' : ''}
          ${tieneDiario ? '<span class="cal-dot" style="background:#8b5cf6;"></span>' : ''}
        </div>
      </button>`;
  }
  document.getElementById('cal-grid').innerHTML = html;
}

function guardarRecordatorio() {
  const texto = document.getElementById('ag-texto').value.trim();
  if (!texto) return alert('Escribe una cita o tarea para la agenda.');
  const db = cargarDB();
  db.agenda.unshift({
    id: Date.now(),
    fecha: fechaAgendaSel,
    hora: document.getElementById('ag-hora').value || '',
    categoria: document.getElementById('ag-cat').value,
    texto,
    nota: document.getElementById('ag-nota').value.trim(),
    hecho: false
  });
  guardarDB(db);
  document.getElementById('ag-texto').value = '';
  document.getElementById('ag-nota').value = '';
  renderCalendarioAgenda();
  renderAgenda();
}

function toggleRecordatorio(id) {
  const db = cargarDB();
  const it = db.agenda.find(x => x.id === id);
  if (it) it.hecho = !it.hecho;
  guardarDB(db);
  renderAgenda();
  renderResumenDiaCompleto();
}

function eliminarRecordatorio(id) {
  const db = cargarDB();
  db.agenda = db.agenda.filter(x => x.id !== id);
  guardarDB(db);
  renderCalendarioAgenda();
  renderAgenda();
}

function renderAgenda() {
  const db = cargarDB();
  const delDia = db.agenda.filter(a => a.fecha === fechaAgendaSel);
  document.getElementById('agenda-lista').innerHTML = delDia.length
    ? delDia.map(a => `
      <div class="item-row" style="opacity:${a.hecho ? 0.6 : 1};">
        <div onclick="toggleRecordatorio(${a.id})" style="cursor:pointer; flex:1;">
          <span class="badge-blue">${a.categoria || 'Agenda'}</span> ${a.hora ? `<strong>${a.hora}</strong>` : ''}
          <div style="margin-top:0.25rem; ${a.hecho ? 'text-decoration:line-through;' : ''}"><strong>${a.texto}</strong></div>
          ${a.nota ? `<small class="muted">${a.nota}</small>` : ''}
        </div>
        <div style="display:flex; gap:0.4rem;">
          <button class="btn-ghost-sm" onclick="toggleRecordatorio(${a.id})">${a.hecho ? '✅' : '⬜'}</button>
          <button class="btn-ghost-sm" onclick="eliminarRecordatorio(${a.id})">🗑</button>
        </div>
      </div>`).join('')
    : `<p class="muted">No hay citas ni tareas anotadas para el ${fechaAgendaSel}.</p>`;
}

function renderResumenDiaCompleto() {
  const db = cargarDB();
  const sesiones = db.sesiones.filter(s => s.fecha === fechaAgendaSel);
  const tareasHechas = db.agenda.filter(a => a.fecha === fechaAgendaSel && a.hecho);
  const diarios = db.diario.filter(d => d.fecha === fechaAgendaSel);

  let bloques = [];

  sesiones.forEach(s => {
    bloques.push(`
      <div class="item-row">
        <div>
          <span class="badge-blue">🏋️ ${s.disciplina}</span>
          <div style="margin-top:0.25rem;"><strong>${s.nombre}</strong></div>
          <small class="muted">${s.minutos} min ${s.volumen ? '· ' + Math.round(s.volumen) + ' kg' : ''} ${s.notas ? '· ' + s.notas : ''}</small>
        </div>
        <button class="btn-ghost-sm" onclick="borrarAsientoSesion(${s.id})" title="Borrar asiento">🗑</button>
      </div>`);
  });

  tareasHechas.forEach(t => {
    bloques.push(`
      <div class="item-row">
        <div>
          <span class="badge-blue" style="background:#dcfce7; color:#166534;">✅ Agenda (${t.categoria || 'Tarea'})</span>
          <div style="margin-top:0.25rem;"><strong>${t.texto}</strong> ${t.hora ? `(${t.hora})` : ''}</div>
          ${t.nota ? `<small class="muted">${t.nota}</small>` : ''}
        </div>
        <button class="btn-ghost-sm" onclick="eliminarRecordatorio(${t.id})" title="Borrar tarea">🗑</button>
      </div>`);
  });

  diarios.forEach(d => {
    bloques.push(`
      <div class="item-row">
        <div>
          <span class="badge-blue" style="background:#ede9fe; color:#5b21b6;">🌙 Diario · Salud ${d.salud}/5</span>
          <div style="margin-top:0.25rem;"><strong>3 buenas:</strong> ${d.buenas}</div>
          ${d.mejora ? `<small class="muted"><strong>A mejorar:</strong> ${d.mejora}</small>` : ''}
        </div>
      </div>`);
  });

  document.getElementById('resumen-dia-completo').innerHTML = bloques.length
    ? bloques.join('')
    : `<p class="muted">Todavía no hay actividades completadas ni tareas marcadas el <strong>${fechaAgendaSel}</strong>.</p>`;
}

function guardarDiario() {
  const db = cargarDB();
  db.diario.unshift({
    id: Date.now(), fecha: hoyISO(),
    salud: document.getElementById('d-salud').value,
    buenas: document.getElementById('d-buenas').value.trim(),
    mejora: document.getElementById('d-mejora').value.trim()
  });
  guardarDB(db);
  document.getElementById('d-buenas').value = '';
  document.getElementById('d-mejora').value = '';
  renderDiario();
}

function renderDiario() {
  const db = cargarDB();
  document.getElementById('diario-lista').innerHTML = db.diario.map(d => `
    <div class="item-row">
      <div>
        <strong>${d.fecha} · Salud: ${d.salud}/5</strong>
        <p style="margin:0.3rem 0;"><strong>3 buenas:</strong> ${d.buenas}</p>
        <p class="muted" style="margin:0;"><strong>A mejorar:</strong> ${d.mejora}</p>
      </div>
    </div>`).join('') || '<p class="muted">Aún no hay entradas nocturnas.</p>';
}

function guardarBiblioteca() {
  const titulo = document.getElementById('bib-titulo').value.trim();
  if (!titulo) return alert('Escribe un título.');
  const db = cargarDB();
  db.biblioteca.unshift({
    id: Date.now(),
    tipo: document.getElementById('bib-tipo').value,
    titulo,
    autor: document.getElementById('bib-autor').value.trim(),
    estado: document.getElementById('bib-estado').value,
    marcador: document.getElementById('bib-marcador').value.trim(),
    resumen: document.getElementById('bib-resumen').value.trim()
  });
  guardarDB(db);
  document.getElementById('bib-titulo').value = '';
  document.getElementById('bib-resumen').value = '';
  renderBiblioteca();
}

function renderBiblioteca() {
  const db = cargarDB();
  document.getElementById('bib-lista').innerHTML = db.biblioteca.map(b => `
    <div class="item-row">
      <div>
        <strong>[${b.tipo}] ${b.titulo}</strong> <span class="muted">(${b.autor} · ${b.estado} ${b.marcador ? '· ' + b.marcador : ''})</span>
        ${b.resumen ? `<p style="margin:0.35rem 0 0; font-size:0.88rem;">${b.resumen}</p>` : ''}
      </div>
    </div>`).join('') || '<p class="muted">Tu biblioteca está vacía.</p>';
}

// ==========================================
// PÍLDORAS, INFORME, VOZ Y CARRUSELES PC
// ==========================================
function abrirModalPill() { document.getElementById('modal-pill').style.display = 'flex'; }
function cerrarModalPill() { document.getElementById('modal-pill').style.display = 'none'; }
function rellenarPill(n, r, m) {
  document.getElementById('pill-nombre').value = n;
  document.getElementById('pill-reps').value = r;
  document.getElementById('pill-min').value = m;
}
function guardarPill() {
  const nombre = document.getElementById('pill-nombre').value.trim() || 'Píldora de movimiento';
  const reps = Number(document.getElementById('pill-reps').value) || 20;
  const min = Number(document.getElementById('pill-min').value) || 2;
  const db = cargarDB();
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Píldora Rápida',
    nombre: `${reps} ${nombre}`, minutos: min, volumen: 0,
    musculos: { 'Pierna Anterior': 1 }, notas: 'Descanso en el trabajo'
  });
  guardarDB(db);
  cerrarModalPill();
  renderInicio();
}

function abrirModalPeso() { document.getElementById('modal-peso').style.display = 'flex'; }
function guardarPeso() {
  const kg = Number(document.getElementById('input-peso-kg').value);
  if (!kg) return;
  const db = cargarDB();
  db.pesos.push({ fecha: hoyISO(), kg });
  guardarDB(db);
  document.getElementById('modal-peso').style.display = 'none';
  renderInforme();
}

function renderInforme() {
  const db = cargarDB();
  const totalMin = db.sesiones.reduce((a, s) => a + (Number(s.minutos) || 0), 0);
  const totalVol = db.sesiones.reduce((a, s) => a + (Number(s.volumen) || 0), 0);

  document.getElementById('inf-kpis').innerHTML = `
    <div class="kpi-box"><strong>${db.sesiones.length}</strong><small>Asientos</small></div>
    <div class="kpi-box"><strong>${totalMin}</strong><small>Tiempo (min)</small></div>
    <div class="kpi-box"><strong>${totalVol > 1000 ? (totalVol / 1000).toFixed(1) + 'K' : Math.round(totalVol)}</strong><small>Volumen (kg)</small></div>
  `;

  const dias = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const count = db.sesiones.filter(s => s.fecha === iso).length;
    dias.push({ iso, num: d.getDate(), label: d.toLocaleDateString('es-ES', { weekday: 'short' }), count });
  }
  const maxC = Math.max(1, ...dias.map(x => x.count));
  document.getElementById('inf-week-strip').innerHTML = dias.map(d => `<div class="day-dot ${d.count ? 'active' : ''}"><small>${d.label}</small>${d.num}</div>`).join('');
  document.getElementById('inf-bar-chart').innerHTML = dias.map(d => `
    <div class="bar-col">
      <div class="bar-fill" style="height:${Math.max(8, (d.count / maxC) * 75)}px; opacity:${d.count ? 1 : 0.25};"></div>
      <span>${d.label}</span>
    </div>`).join('');

  const mCount = {};
  db.sesiones.forEach(s => {
    if (s.musculos) Object.entries(s.musculos).forEach(([k, v]) => mCount[k] = (mCount[k] || 0) + v);
  });
  const pintarZona = (id, n) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute('fill', n >= 8 ? '#1d4ed8' : (n >= 3 ? '#60a5fa' : (n > 0 ? '#93c5fd' : '#cbd5e1')));
  };
  pintarZona('mz-empuje', mCount['Empuje'] || 0);
  pintarZona('mz-traccion', mCount['Tracción'] || 0);
  pintarZona('mz-core', mCount['Core / Facial / Cuello'] || 0);
  pintarZona('mz-pierna-ant', mCount['Pierna Anterior'] || 0);
  pintarZona('mz-pierna-ant2', mCount['Pierna Anterior'] || 0);
  pintarZona('mz-posterior', mCount['Cadena Posterior'] || 0);

  const emp = mCount['Empuje'] || 0, trac = mCount['Tracción'] || 0, post = mCount['Cadena Posterior'] || 0;
  let msg = '✅ Buen equilibrio general entre grupos musculares.';
  if (emp > trac + 4) msg = `⚠️ Más Empuje (${emp} series) que Tracción (${trac}). Sugerencia: añade Remo sentado o Tirón frontal.`;
  else if (post < 3 && (mCount['Pierna Anterior'] || 0) > 4) msg = `⚠️ Pierna anterior muy activa frente a Cadena Posterior (${post}). Sugerencia: añade peso muerto rumano.`;
  document.getElementById('equilibrio-box').innerHTML = msg;

  const pesos = db.pesos || [];
  if (pesos.length) {
    document.getElementById('peso-actual-val').textContent = `${pesos[pesos.length - 1].kg} kg`;
    const minP = Math.min(...pesos.map(p => p.kg)) - 1;
    const maxP = Math.max(...pesos.map(p => p.kg)) + 1;
    const pts = pesos.map((p, i) => {
      const x = pesos.length === 1 ? 150 : 20 + (i / (pesos.length - 1)) * 260;
      const y = 70 - ((p.kg - minP) / Math.max(1, maxP - minP)) * 55;
      return `${x},${y}`;
    }).join(' ');
    document.getElementById('peso-chart-wrap').innerHTML = `<svg viewBox="0 0 300 85" width="100%" height="85"><polyline fill="none" stroke="#2563eb" stroke-width="3" points="${pts}" /></svg>`;
  }

  document.getElementById('inf-historial').innerHTML = db.sesiones.map(s => `
    <div class="item-row">
      <div><strong>${s.nombre}</strong> <span class="muted">(${s.disciplina})</span><br/><small class="muted">${s.fecha} · ${s.minutos} min ${s.volumen ? '· ' + Math.round(s.volumen) + ' kg' : ''}</small></div>
      <button class="btn-ghost-sm" onclick="borrarAsientoSesion(${s.id})" title="Borrar asiento">🗑</button>
    </div>`).join('') || '<p class="muted">Aún no hay asientos registrados.</p>';
}

function dictarPorVoz(targetId) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert('Tu navegador no soporta dictado por voz nativo.');
  const rec = new SR();
  rec.lang = 'es-ES';
  rec.onresult = (e) => {
    const el = document.getElementById(targetId);
    el.value = (el.value ? el.value + ' ' : '') + e.results[0][0].transcript;
  };
  rec.start();
}

function copiarContextoGemini() {
  const db = cargarDB();
  const resumen = `Hola Gemini, aquí tienes el estado actual de mi MiAppGym (${hoyISO()}):
- Asientos totales: ${db.sesiones.length}
- Últimas 5 sesiones: ${JSON.stringify(db.sesiones.slice(0, 5))}
- Peso actual: ${db.pesos[db.pesos.length - 1]?.kg || 'N/A'} kg | PB Apnea: ${db.apneaPB}s
- Agenda hoy: ${JSON.stringify(db.agenda.filter(a => a.fecha === hoyISO()))}
- Libros/Podcasts recientes: ${JSON.stringify(db.biblioteca.slice(0, 4))}
Quiero analizar mis datos o añadir la siguiente mejora:`;
  navigator.clipboard.writeText(resumen).then(() => alert('Resumen copiado. Pégalo en nuestro chat de Gemini.'));
}

function activarCarruseles() {
  document.querySelectorAll('.carousel-row').forEach(row => {
    const header = row.previousElementSibling;
    if (header && header.classList.contains('section-header')) {
      const hint = header.querySelector('.swipe-hint');
      if (hint && !header.querySelector('.carousel-arrows')) {
        const box = document.createElement('div');
        box.className = 'carousel-arrows';
        box.innerHTML = `<button type="button" class="arrow-btn">‹</button><button type="button" class="arrow-btn">›</button>`;
        const [btnIzq, btnDer] = box.querySelectorAll('button');
        btnIzq.onclick = () => row.scrollBy({ left: -240, behavior: 'smooth' });
        btnDer.onclick = () => row.scrollBy({ left: 240, behavior: 'smooth' });
        hint.replaceWith(box);
      }
    }
    let presionado = false, inicioX = 0, scrollInicial = 0, arrastro = false;
    row.addEventListener('mousedown', (e) => {
      presionado = true; arrastro = false;
      inicioX = e.pageX - row.offsetLeft; scrollInicial = row.scrollLeft;
      row.style.cursor = 'grabbing'; row.style.scrollSnapType = 'none';
    });
    const soltar = () => { presionado = false; row.style.cursor = 'grab'; row.style.scrollSnapType = 'x mandatory'; };
    row.addEventListener('mouseleave', soltar);
    row.addEventListener('mouseup', soltar);
    row.addEventListener('mousemove', (e) => {
      if (!presionado) return;
      e.preventDefault();
      const mov = ((e.pageX - row.offsetLeft) - inicioX) * 1.4;
      if (Math.abs(mov) > 6) arrastro = true;
      row.scrollLeft = scrollInicial - mov;
    });
    row.addEventListener('click', (e) => { if (arrastro) { e.preventDefault(); e.stopPropagation(); arrastro = false; } }, true);
  });
}

// INICIALIZAR
aplicarTema();
poblarSelectoresGrupos();
renderInicio();
activarCarruseles();
sincronizarDesdeNube(false);