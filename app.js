// ============================================================================
// APP.JS - Núcleo Principal de MiAppGym v6 (Construido sobre tu diseño original)
// Contiene: Navegación, Contador Diario con hora exacta, Catálogo + Importadores,
// Rutinas en vivo, Isométricos, Cardio vs HIIT con sonidos, Agenda e Informe.
// ============================================================================

// --- 1. VARIABLES DE ESTADO EN MEMORIA ---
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

// Variables Yoga Facial
let facialActual = null;
let facialEjIdx = 0;
let facialSegRest = 60;
let facialInt = null;

// Variables Temporizador Rápido
let qtInt = null;
let qtRunning = false;
let qtPhase = 'work';
let qtSec = 180;
let qtRound = 1;

// Variables Isométricos
let isoTimerInt = null;
let isoSegRest = 35;

// Variables HIIT / Tabata con ventanita visual y sonidos
let hiitEjIds = ['ej-hiit-1'];
let hiitInt = null;
let hiitRunning = false;
let hiitFase = 'idle'; // 'work' | 'rest'
let hiitRondaActual = 0;
let hiitSegRest = 20;

// Variables Agenda
let fechaAgendaSel = hoyISO();
let mesAgendaVista = new Date();

// --- 2. MOTOR DE AUDIO (TONOS DIFERENCIADOS SIN ARCHIVOS EXTERNOS) ---
let audioCtx = null;

function beep(freq = 520, dur = 0.14) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.16, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {}
  if (navigator.vibrate) navigator.vibrate(60);
}

// Sonidos específicos para HIIT / Tabata
function sonidoInicioTrabajo() {
  beep(700, 0.12);
  setTimeout(() => beep(960, 0.2), 140);
}
function sonidoCuentaAtras321() {
  beep(560, 0.09);
}
function sonidoInicioDescanso() {
  beep(520, 0.16);
  setTimeout(() => beep(360, 0.24), 180);
}
function sonidoFinCompletado() {
  beep(600, 0.14);
  setTimeout(() => beep(820, 0.14), 160);
  setTimeout(() => beep(1060, 0.3), 320);
}
function probarSonidosHiit() {
  sonidoInicioTrabajo();
  setTimeout(sonidoCuentaAtras321, 650);
  setTimeout(sonidoInicioDescanso, 1150);
  setTimeout(sonidoFinCompletado, 1800);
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

// --- 3. FUNCIÓN CENTRAL DE REGISTRO DIARIO (SIEMPRE GUARDA HORA EXACTA HH:MM) ---
function registrarActividadDiaria(datos) {
  const db = cargarDB();
  const item = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fecha: datos.fecha || hoyISO(),
    hora: datos.hora || horaActualHHMM(),
    disciplina: datos.disciplina || 'Entreno',
    subtipo: datos.subtipo || '',
    nombre: datos.nombre || 'Actividad',
    minutos: Number(datos.minutos) || 0,
    segundos: Number(datos.segundos) || (Number(datos.minutos) || 0) * 60,
    volumen: Number(datos.volumen) || 0,
    musculos: datos.musculos || { General: 1 },
    valoracion: datos.valoracion || '',
    notas: datos.notas || ''
  };
  db.sesiones.unshift(item);
  guardarDB(db);
  return item;
}

// --- 4. TEMA CLARO / OSCURO Y NAVEGACIÓN ---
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
  if (vistaActual === 'bjj' && typeof renderBjjCompleto === 'function') renderBjjCompleto();
  if (vistaActual === 'fascia' && typeof renderFasciaCompleto === 'function') renderFasciaCompleto();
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
  if (vista === 'respiracion') {
    if (typeof renderCatRespiracion === 'function') renderCatRespiracion();
    if (typeof dibujarGraficoLinea === 'function') dibujarGraficoLinea(0);
    if (typeof actualizarVistaPB === 'function') actualizarVistaPB();
  }
  if (vista === 'diario') { renderCalendarioAgenda(); renderAgenda(); renderResumenDiaCompleto(); renderDiario(); renderBiblioteca(); }
  if (vista === 'informe') renderInforme();
  window.scrollTo(0, 0);
}

// --- 5. RENDER INICIO (CONTADOR DIARIO EN TIEMPO REAL) ---
function renderInicio() {
  const db = cargarDB();
  const hoy = hoyISO();
  const deHoy = db.sesiones.filter(s => s.fecha === hoy);

  const actHoy = deHoy.length;
  const minHoy = deHoy.reduce((a, s) => a + (Number(s.minutos) || 0), 0);
  const kgHoy = deHoy.filter(s => s.disciplina === 'Hipertrofia').reduce((a, s) => a + (Number(s.volumen) || 0), 0);
  const estHoy = deHoy.filter(s => s.disciplina === 'Estudio').reduce((a, s) => a + (Number(s.minutos) || 0), 0);

  document.getElementById('hero-stats').innerHTML = `
    <div><strong>${actHoy}</strong><span>Hoy Activ.</span></div>
    <div><strong>${minHoy} min</strong><span>Hoy Tiempo</span></div>
    <div><strong>${kgHoy > 1000 ? (kgHoy / 1000).toFixed(1) + 'K' : Math.round(kgHoy)} kg</strong><span>Kg Hiper.</span></div>
    <div><strong>${estHoy} min</strong><span>Estudio</span></div>
  `;
}

// --- 6. CATÁLOGO DE EJERCICIOS, GRUPOS, BIBLIOTECA ABIERTA Y LIBROS ---
function abrirCatalogoEjercicios() {
  poblarSelectoresGrupos();
  navegar('catalogo-ejercicios');
  cambiarSubtabCatalogo('ej');
  renderCatalogoEjercicios();
  renderGruposMusculares();
}

function cambiarSubtabCatalogo(tab) {
  ['ej', 'grupos', 'openlib', 'libro'].forEach(p => {
    const panel = document.getElementById(`cat-panel-${p}`);
    const btn = document.getElementById(`cat-tab-${p}`);
    if (panel) panel.style.display = p === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === tab);
  });
  if (tab === 'openlib') inicializarSelectorBibliotecaAbierta();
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
    : '<p class="muted">No hay ejercicios coincidentes. Pulsa "+ Nuevo Ejercicio" arriba o impórtalos.</p>';
}

// --- REALIZAR EJERCICIO SUELTO AL PULSAR EN ÉL ---

function extraerMetricasSesion(sesion) {
  const texto = String(sesion.notas || '');
  const matchReps = texto.match(/(\d+)\s*x\s*(\d+)(?!\s*s)/i);
  const reps = matchReps ? (Number(matchReps[2]) || 0) : 0;

  const matchPeso = texto.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  const peso = matchPeso ? Number(String(matchPeso[1]).replace(',', '.')) : 0;

  const matchSeg = texto.match(/(\d+)\s*s(?:eg)?\b/i);
  const seg = Number(sesion.segundos) || (matchSeg ? Number(matchSeg[1]) : 0);

  return { peso, reps, seg };
}

function calcularMejorRegistroEjercicio(db, ej) {
  const nombreNorm = normalizarTexto(ej.nombre);
  const registros = (db.sesiones || []).filter(s =>
    normalizarTexto(s.nombre) === nombreNorm ||
    (nombreNorm.length >= 4 && normalizarTexto(s.nombre).includes(nombreNorm))
  );

  let mejorPeso = 0;
  let mejoresReps = 0;
  let mejorSeg = 0;

  registros.forEach(s => {
    const m = extraerMetricasSesion(s);
    if (m.peso > mejorPeso) mejorPeso = m.peso;
    if (m.reps > mejoresReps) mejoresReps = m.reps;
    if (m.seg > mejorSeg) mejorSeg = m.seg;
  });

  return { mejorPeso, mejoresReps, mejorSeg, totalVeces: registros.length };
}

function renderMejorRegistroEnFicha(db, ej) {
  const box = document.getElementById('real-ej-mejor-registro');
  if (!box) return;
  const best = calcularMejorRegistroEjercicio(db, ej);
  const tiempoFmt = best.mejorSeg >= 60
    ? `${Math.floor(best.mejorSeg / 60)}m ${best.mejorSeg % 60}s`
    : `${best.mejorSeg} s`;

  box.innerHTML = `
    <div class="flex-between">
      <strong style="font-size:0.86rem;">🏆 Mejor registro (${best.totalVeces} ${best.totalVeces === 1 ? 'vez' : 'veces'})</strong>
    </div>
    <div class="best-record-grid">
      <div class="best-record-item">
        <strong>${best.mejorPeso > 0 ? best.mejorPeso + ' kg' : '--'}</strong>
        <small>Peso máx.</small>
      </div>
      <div class="best-record-item">
        <strong>${best.mejoresReps > 0 ? best.mejoresReps : '--'}</strong>
        <small>Reps máx.</small>
      </div>
      <div class="best-record-item">
        <strong>${best.mejorSeg > 0 ? tiempoFmt : '--'}</strong>
        <small>Tiempo máx.</small>
      </div>
    </div>
  `;
}

function actualizarEtiquetaUnilateralReal() {
  const chk = document.getElementById('real-unilateral-toggle');
  const desc = document.getElementById('real-unilateral-desc');
  if (!chk || !desc) return;
  desc.textContent = chk.checked
    ? 'Marcado como DOBLE (unilateral): se realiza por cada lado (Izq. y Der.)'
    : 'Actívalo si es ejercicio doble y debes trabajar cada lado';
}

// Alterna entre Repeticiones (predeterminado) y Tiempo (seg) en la ficha de realizar ejercicio
function cambiarTipoMedidaReal(tipo) {

  const esTiempo = tipo === 'tiempo';
  document.getElementById('real-tipo-medida').value = esTiempo ? 'tiempo' : 'reps';
  document.getElementById('real-tipo-reps-btn').classList.toggle('active', !esTiempo);
  document.getElementById('real-tipo-tiempo-btn').classList.toggle('active', esTiempo);

  const lbl = document.getElementById('real-reps-label');
  const inp = document.getElementById('real-reps');
  if (lbl) lbl.textContent = esTiempo ? 'Segundos por serie' : 'Repeticiones';
  if (inp) inp.value = esTiempo ? 40 : 10;
  if (typeof resetCronometroEjercicioSuelto === 'function') {
    resetCronometroEjercicioSuelto();
  }
}

let realAguanteInt = null;
let realAguanteSeg = 30;
let realAguanteFase = 'idle'; // 'idle' | 'prep' | 'work'

function resetCronometroEjercicioSuelto() {
  clearInterval(realAguanteInt);
  realAguanteInt = null;
  realAguanteFase = 'idle';
  const inp = document.getElementById('real-reps');
  realAguanteSeg = Math.max(5, Number(inp?.value) || 30);
  const reloj = document.getElementById('real-aguante-reloj');
  const est = document.getElementById('real-aguante-estado');
  const btn = document.getElementById('btn-real-aguante');
  if (reloj) reloj.textContent = fmtMMSS(realAguanteSeg);
  if (est) est.textContent = 'Listo para aguantar / realizar';
  if (btn) btn.textContent = '▶ Realizar con Timer';
}

function toggleCronometroEjercicioSuelto() {
  const btn = document.getElementById('btn-real-aguante');
  const est = document.getElementById('real-aguante-estado');
  const reloj = document.getElementById('real-aguante-reloj');

  if (realAguanteFase !== 'idle') {
    resetCronometroEjercicioSuelto();
    return;
  }

  const objetivoSeg = Math.max(5, Number(document.getElementById('real-reps')?.value) || 30);
  realAguanteFase = 'prep';
  realAguanteSeg = 3;
  if (btn) btn.textContent = '⏹ Detener';
  if (est) est.textContent = '🟡 Prepárate (3 s)...';
  if (reloj) reloj.textContent = fmtMMSS(realAguanteSeg);
  if (typeof hablarEnVivo === 'function') hablarEnVivo('Preparados, tres');
  sonidoCuentaAtras321();

  realAguanteInt = setInterval(() => {
    realAguanteSeg--;
    if (realAguanteFase === 'prep') {
      if (realAguanteSeg === 2) { if (typeof hablarEnVivo === 'function') hablarEnVivo('dos'); sonidoCuentaAtras321(); }
      else if (realAguanteSeg === 1) { if (typeof hablarEnVivo === 'function') hablarEnVivo('uno'); sonidoCuentaAtras321(); }
      else if (realAguanteSeg <= 0) {
        realAguanteFase = 'work';
        realAguanteSeg = objetivoSeg;
        if (est) est.textContent = '🔥 AGUANTANDO / EN MARCHA';
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Ya');
        sonidoInicioTrabajo();
      }
      if (reloj) reloj.textContent = fmtMMSS(realAguanteSeg);
      return;
    }

    if (reloj) reloj.textContent = fmtMMSS(realAguanteSeg);
    if (realAguanteSeg <= 10 && realAguanteSeg >= 1) {
      if (typeof hablarEnVivo === 'function') hablarEnVivo(String(realAguanteSeg));
      if (realAguanteSeg <= 5) beep(640, 0.09);
    }

    if (realAguanteSeg <= 0) {
      clearInterval(realAguanteInt);
      realAguanteInt = null;
      realAguanteFase = 'idle';
      beep(980, 0.5);
      if (typeof hablarEnVivo === 'function') hablarEnVivo('Tiempo completado');
      if (est) est.textContent = '✅ ¡Serie de aguante completada!';
      if (btn) btn.textContent = '▶ Repetir Timer';
    }
  }, 1000);
}


function abrirModalRealizarEjercicio(id) {
  try {
    const db = cargarDB();
    const ej = (db.catalogoEjercicios || []).find(x => x.id === id);
    if (!ej) return alert('No se encontró la ficha de este ejercicio.');
    ejercicioSeleccionadoId = id;

    document.getElementById('real-ej-titulo').textContent = ej.nombre;
    document.getElementById('real-ej-meta').textContent = `${ej.disciplina || 'General'} · ${ej.musculo || 'General'}`;

    const notasEl = document.getElementById('real-ej-notas-tecnicas');
    notasEl.textContent = ej.notas || 'Sin notas técnicas adicionales.';
    notasEl.style.display = ej.notas ? 'block' : 'none';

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

    const chkUni = document.getElementById('real-unilateral-toggle');
    if (chkUni) {
      chkUni.checked = ej.modo === 'unilateral';
      actualizarEtiquetaUnilateralReal();
    }

    // Siempre arranca en "Por Repeticiones" por defecto
    cambiarTipoMedidaReal('reps');

    document.getElementById('real-series').value = 3;
    document.getElementById('real-peso').value = 0;
    document.getElementById('real-nota-hoy').value = '';

    renderMejorRegistroEnFicha(db, ej);
    if (typeof resetCronometroEjercicioSuelto === 'function') {
      resetCronometroEjercicioSuelto();
    }


    document.getElementById('modal-realizar-ejercicio').style.display = 'flex';
  } catch (err) {
    console.error('Error abriendo ejercicio:', err);
  }
}

function abrirModalEjercicioDesdeRealizar() {
  document.getElementById('modal-realizar-ejercicio').style.display = 'none';
  if (ejercicioSeleccionadoId) abrirModalEjercicio(ejercicioSeleccionadoId);
}

function confirmarEjercicioRealizado() {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === ejercicioSeleccionadoId);
  if (!ej) return;

  const bestAntes = calcularMejorRegistroEjercicio(db, ej);
  const esUnilateral = Boolean(document.getElementById('real-unilateral-toggle')?.checked);
  const tipoMedida = document.getElementById('real-tipo-medida')?.value || 'reps';
  const esTiempo = tipoMedida === 'tiempo';

  const series = Number(document.getElementById('real-series').value) || 1;
  const valorCantidad = Number(document.getElementById('real-reps').value) || 1; // Reps o Segundos según pestaña
  const peso = Number(document.getElementById('real-peso').value) || 0;
  const notaHoy = document.getElementById('real-nota-hoy').value.trim();

  // Solo guarda tiempo si está marcada la pestaña "Por Tiempo (seg)"
  const segundos = esTiempo ? (valorCantidad * series) : 0;
  const minutos = esTiempo ? Math.max(1, Math.round(segundos / 60)) : 0;

  // Comprueba si se bate alguna marca anterior
  const recordsBatidos = [];
  if (peso > 0 && peso > bestAntes.mejorPeso) recordsBatidos.push(`Peso (${peso} kg)`);
  if (!esTiempo && valorCantidad > 0 && valorCantidad > bestAntes.mejoresReps) recordsBatidos.push(`Repeticiones (${valorCantidad})`);
  if (esTiempo && valorCantidad > 0 && valorCantidad > bestAntes.mejorSeg) recordsBatidos.push(`Tiempo (${valorCantidad}s)`);

  const mult = esUnilateral ? 2 : 1;
  const volumen = (!esTiempo && ej.disciplina === 'Hipertrofia') ? (series * valorCantidad * peso * mult) : 0;
  const etiquetaLado = esUnilateral ? 'Unilateral (por lado)' : 'Bilateral';
  const esquemaTexto = esTiempo ? `${series}x${valorCantidad}s` : `${series}x${valorCantidad}`;

  registrarActividadDiaria({
    disciplina: ej.disciplina || 'Ejercicio Realizado',
    subtipo: `${etiquetaLado} · ${esquemaTexto}`,
    nombre: ej.nombre,
    minutos,
    segundos,
    volumen,
    musculos: { [ej.musculo]: series },
    notas: `${etiquetaLado} · ${esquemaTexto}${peso ? ' · ' + peso + 'kg' : ''}${notaHoy ? ' · ' + notaHoy : ''}`
  });

  beep(740, 0.18);
  document.getElementById('modal-realizar-ejercicio').style.display = 'none';
  renderInicio();

  if (recordsBatidos.length) {
    alert(`🏆 ¡NUEVO MEJOR REGISTRO en "${ej.nombre}"!\nHas superado tu marca en: ${recordsBatidos.join(', ')}.`);
  } else {
    alert(`✔ "${ej.nombre}" guardado en el registro de hoy (${horaActualHHMM()}).`);
  }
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

// --- IMPORTADOR BIBLIOTECA ABIERTA (GIFs EN ESPAÑOL - CATÁLOGO COMPLETO) ---
let openLibResultados = [];
let openLibLimiteVisible = 40; // Muestra de 40 en 40 con botón "Mostrar más" para no trabar el móvil

function inicializarSelectorBibliotecaAbierta() {
  const sel = document.getElementById('openlib-musculo-sel');
  if (sel && !sel.options.length) {
    sel.innerHTML = OPEN_LIB_MUSCLES.map(m => `<option value="${m.id}">${m.label}</option>`).join('');
  }
}

async function buscarBibliotecaAbierta() {
  const musc = document.getElementById('openlib-musculo-sel').value;
  const est = document.getElementById('openlib-estado');
  openLibLimiteVisible = 40;
  est.textContent = musc === 'ALL'
    ? '⏳ Descargando el catálogo entero en español (+1.300 ejercicios)...'
    : '⏳ Buscando GIFs animados en español...';
  document.getElementById('openlib-resultados').innerHTML = '';

  // Si elige "ALL", descarga el catálogo completo en español; si no, solo ese músculo
  const urlEs = musc === 'ALL'
    ? 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/api/es/exercises.json'
    : `https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/api/es/muscles/${encodeURIComponent(musc)}.json`;
  const urlAlt = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

  try {
    const res = await fetch(urlEs);
    if (res.ok) {
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (data.exercises || []);
      openLibResultados = arr.map((it, i) => ({
        uid: 'ol_' + i,
        nombre: it.name || it.nombre || 'Ejercicio',
        musculo: mapearMusculoAbierto(it.target || it.bodyPart || musc),
        img1: it.gifUrl || '',
        img2: '',
        notas: Array.isArray(it.instructions) ? it.instructions.join(' ') : ''
      }));
      est.textContent = `✅ ${openLibResultados.length} ejercicios cargados (ExerciseGymGifsDB español).`;
      renderResultadosBibliotecaAbierta(true);
      return;
    }
    throw new Error('Fallback');
  } catch {
    try {
      const res2 = await fetch(urlAlt);
      const all = await res2.json();
      const base = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
      const filtrados = musc === 'ALL'
        ? all
        : all.filter(x => (x.primaryMuscles || []).some(p => p.toLowerCase().includes(musc.split(' ')[0].toLowerCase())));

      openLibResultados = filtrados.map((it, i) => ({
        uid: 'fb_' + i,
        nombre: it.name,
        musculo: 'General',
        img1: it.images?.[0] ? base + it.images[0] : '',
        img2: it.images?.[1] ? base + it.images[1] : '',
        notas: (it.instructions || []).join(' ')
      }));
      est.textContent = `✅ ${openLibResultados.length} ejercicios con 2 fotos encontrados.`;
      renderResultadosBibliotecaAbierta(true);
    } catch {
      est.textContent = '⚠️ Sin conexión para consultar el repositorio abierto ahora mismo.';
    }
  }
}

// Traduce automáticamente la zona del repositorio al grupo muscular de tu app
function mapearMusculoAbierto(zonaRaw) {
  const z = normalizarTexto(zonaRaw);
  if (z.includes('pector') || z.includes('pecho') || z.includes('delt') || z.includes('hombro') || z.includes('tricep')) return 'Empuje';
  if (z.includes('lat') || z.includes('dorsal') || z.includes('trap') || z.includes('bicep') || z.includes('espalda') || z.includes('antebrazo')) return 'Tracción';
  if (z.includes('quad') || z.includes('cuadricep')) return 'Pierna Anterior';
  if (z.includes('glut') || z.includes('hamstring') || z.includes('isquio') || z.includes('calv') || z.includes('gemelo')) return 'Cadena Posterior';
  if (z.includes('ab') || z.includes('core') || z.includes('cuello')) return 'Core / Facial / Cuello';
  return 'General';
}

// Muestra los resultados filtrados y permite ir cargando todos sin límite de 30
function renderResultadosBibliotecaAbierta(resetLimite = false) {
  if (resetLimite) openLibLimiteVisible = 40;
  const q = document.getElementById('openlib-filtro').value;
  const coincidencias = openLibResultados.filter(x => coincideBusqueda(`${x.nombre} ${x.musculo} ${x.notas}`, q));
  const visibles = coincidencias.slice(0, openLibLimiteVisible);

  const box = document.getElementById('openlib-resultados');
  if (!coincidencias.length) {
    box.innerHTML = '<p class="muted">No hay ejercicios con ese filtro.</p>';
    return;
  }

  let html = visibles.map(it => `
    <div class="item-row">
      <div style="display:flex; align-items:center; gap:0.6rem; flex:1; min-width:0;">
        ${it.img1 ? `<img src="${it.img1}" loading="lazy" style="width:52px;height:52px;object-fit:contain;border-radius:8px;background:#fff;flex-shrink:0;" />` : ''}
        <div style="min-width:0;">
          <strong>${it.nombre}</strong>
          <div class="muted">${it.musculo} · ${(it.notas || '').slice(0, 65)}...</div>
        </div>
      </div>
      <button class="btn-pill" onclick="importarDeBibliotecaAbierta('${it.uid}')">+ Añadir</button>
    </div>
  `).join('');

  // Si hay más resultados ocultos (por ejemplo 169 en abdominales o 1.300 en Todos), muestra el botón para cargar más
  if (coincidencias.length > visibles.length) {
    const restantes = coincidencias.length - visibles.length;
    html += `
      <div class="btn-row-2 mt-1">
        <button type="button" class="btn-outline-full" onclick="openLibLimiteVisible += 50; renderResultadosBibliotecaAbierta(false);">
          ⬇️ Ver 50 más (mostrando ${visibles.length} de ${coincidencias.length})
        </button>
        <button type="button" class="btn-ghost-sm" onclick="openLibLimiteVisible = ${coincidencias.length}; renderResultadosBibliotecaAbierta(false);">
          Mostrar los ${restantes} restantes
        </button>
      </div>
    `;
  }

  box.innerHTML = html;
}

function importarDeBibliotecaAbierta(uidItem) {
  const it = openLibResultados.find(x => x.uid === uidItem);
  if (!it) return;
  const db = cargarDB();
  db.catalogoEjercicios.unshift({
    id: 'ej-open-' + Date.now(),
    nombre: it.nombre,
    disciplina: 'Hipertrofia',
    musculo: it.musculo,
    modo: 'bilateral',
    img1: it.img1,
    img2: it.img2,
    notas: it.notas
  });
  guardarDB(db);
  alert(`✅ "${it.nombre}" añadido a tu lista de ejercicios (en ${it.musculo}).`);
}

// --- IMPORTADOR MASIVO DESDE LIBRO / TEXTO / JSON ---
let libroItemsDetectados = [];

function insertarEjemploLibro() {
  document.getElementById('libro-texto-input').value =
`Nombre: Peso muerto rumano a una pierna
Disciplina: Fuerza Funcional e Isométricos
Zona: Cadena Posterior
Modo: unilateral
Notas: Inclina el torso manteniendo la pelvis paralela al suelo y empuja con el talón de apoyo.
---
Nombre: Remo invertido en TRX
Disciplina: Hipertrofia
Zona: Tracción
Modo: bilateral
Notas: Lleva el pecho hacia las manos juntando escápulas y baja en 3 segundos.`;
}

function cargarArchivoLibro(event) {
  const f = event.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (e) => {
    document.getElementById('libro-texto-input').value = e.target.result;
    analizarTextoLibro();
  };
  r.readAsText(f);
}

function analizarTextoLibro() {
  const raw = document.getElementById('libro-texto-input').value.trim();
  if (!raw) return alert('Pega primero el texto del libro o carga un archivo.');
  libroItemsDetectados = [];

  if (raw.startsWith('[') || raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : (parsed.ejercicios || [parsed]);
      libroItemsDetectados = arr.filter(x => x && x.nombre).map(x => ({
        marcado: true,
        nombre: x.nombre,
        disciplina: x.disciplina || 'Hipertrofia',
        musculo: Array.isArray(x.zonaPrincipal) ? x.zonaPrincipal[0] : (x.musculo || 'General'),
        modo: x.modo || 'bilateral',
        notas: x.notas || [x.preparacion, ...(x.ejecucion || [])].filter(Boolean).join(' ')
      }));
    } catch {}
  }

  if (!libroItemsDetectados.length) {
    const bloques = raw.split(/\n-{3,}\n|\n(?=(?:Nombre|Ejercicio)\s*:)/i).map(b => b.trim()).filter(Boolean);
    bloques.forEach(b => {
      const lineas = b.split('\n').map(l => l.trim()).filter(Boolean);
      const it = { marcado: true, nombre: '', disciplina: 'Hipertrofia', musculo: 'General', modo: 'bilateral', notas: '' };
      lineas.forEach((l, i) => {
        if (/^(?:Nombre|Ejercicio)\s*:/i.test(l)) it.nombre = l.replace(/^[^:]+:\s*/, '');
        else if (/^Disciplina\s*:/i.test(l)) it.disciplina = l.replace(/^[^:]+:\s*/, '');
        else if (/^(?:Zona|Musculo|Músculo)\s*:/i.test(l)) it.musculo = l.replace(/^[^:]+:\s*/, '');
        else if (/^Modo\s*:/i.test(l)) it.modo = l.replace(/^[^:]+:\s*/, '').toLowerCase();
        else if (/^(?:Notas|Preparaci[oó]n|Ejecuci[oó]n|Consejos)\s*:/i.test(l)) it.notas += ' ' + l.replace(/^[^:]+:\s*/, '');
        else if (i === 0 && !it.nombre) it.nombre = l;
        else it.notas += ' ' + l;
      });
      it.notas = it.notas.trim();
      if (it.nombre) libroItemsDetectados.push(it);
    });
  }

  const box = document.getElementById('libro-preview-lista');
  const btn = document.getElementById('btn-guardar-libro-lote');
  if (!libroItemsDetectados.length) {
    box.innerHTML = '<p class="muted">No se detectaron ejercicios. Pulsa "Ver plantilla ejemplo".</p>';
    btn.style.display = 'none';
    return;
  }
  box.innerHTML = libroItemsDetectados.map((it, idx) => `
    <div class="item-row">
      <label style="display:flex; gap:0.6rem; align-items:center; margin:0; cursor:pointer; color:var(--text);">
        <input type="checkbox" checked onchange="libroItemsDetectados[${idx}].marcado=this.checked" style="width:18px;height:18px;" />
        <div>
          <strong>${it.nombre}</strong>
          <div class="muted">${it.disciplina} · ${it.musculo} · ${it.modo}</div>
        </div>
      </label>
    </div>
  `).join('');
  btn.style.display = 'block';
}

function confirmarImportacionLibro() {
  const sel = libroItemsDetectados.filter(x => x.marcado);
  if (!sel.length) return;
  const db = cargarDB();
  sel.forEach(it => {
    db.catalogoEjercicios.unshift({
      id: 'ej-lib-' + Date.now() + Math.random().toString(36).slice(2, 5),
      nombre: it.nombre,
      disciplina: it.disciplina,
      musculo: db.gruposMusculares.includes(it.musculo) ? it.musculo : 'General',
      modo: ['bilateral', 'unilateral', 'tiempo'].includes(it.modo) ? it.modo : 'bilateral',
      img1: '', img2: '',
      notas: it.notas
    });
  });
  guardarDB(db);
  document.getElementById('libro-preview-lista').innerHTML = '';
  document.getElementById('btn-guardar-libro-lote').style.display = 'none';
  cambiarSubtabCatalogo('ej');
  renderCatalogoEjercicios();
  alert(`✅ ${sel.length} ejercicios importados a tu catálogo.`);
}

// --- 7. BORRAR ASIENTOS DE EJERCICIOS REALIZADOS ---
function borrarAsientoSesion(id) {
  if (!confirm('¿Borrar este asiento del registro?')) return;
  const db = cargarDB();
  db.sesiones = db.sesiones.filter(s => s.id !== id);
  guardarDB(db);
  refrescarVistaActual();
  if (vistaActual === 'disciplina') renderDisciplina();
}

function borrarTodosAsientos() {
  if (!confirm('¿Seguro que quieres borrar TODOS los asientos? Esta acción no se puede deshacer.')) return;
  const db = cargarDB();
  db.sesiones = [];
  guardarDB(db);
  refrescarVistaActual();
}

function vaciarDiaCompleto() {
  const db = cargarDB();
  const count = db.sesiones.filter(s => s.fecha === fechaAgendaSel).length;
  if (!count) return alert('No hay registros en este día.');
  if (!confirm(`¿Vaciar los ${count} registros del día ${fechaAgendaSel}?`)) return;
  db.sesiones = db.sesiones.filter(s => s.fecha !== fechaAgendaSel);
  guardarDB(db);
  refrescarVistaActual();
}

function abrirDetalleAsiento(id) {
  const db = cargarDB();
  const s = db.sesiones.find(x => x.id === id);
  if (!s) return;
  document.getElementById('det-asiento-titulo').textContent = s.nombre;
  document.getElementById('det-asiento-cuerpo').innerHTML = `
    <p><strong>📅 Fecha y Hora:</strong> ${s.fecha} a las <strong>${s.hora || '--:--'}</strong></p>
    <p><strong>🏷️ Disciplina:</strong> ${s.disciplina} ${s.subtipo ? '· ' + s.subtipo : ''}</p>
    <p><strong>⏱️ Duración:</strong> ${s.minutos} min ${s.segundos ? '(' + s.segundos + 's)' : ''}</p>
    ${s.volumen > 0 ? `<p><strong>🏋️ Volumen Hipertrofia:</strong> ${Math.round(s.volumen)} kg</p>` : ''}
    ${s.notas ? `<div style="background:var(--surface-soft); padding:0.75rem; border-radius:12px; white-space:pre-wrap; font-size:0.9rem;">${s.notas}</div>` : ''}
  `;
  document.getElementById('btn-det-asiento-borrar').onclick = () => {
    document.getElementById('modal-detalle-asiento').style.display = 'none';
    borrarAsientoSesion(s.id);
  };
  document.getElementById('modal-detalle-asiento').style.display = 'flex';
}

// --- 8. RUTINAS DE HIPERTROFIA, REORDENACIÓN Y MODO EN VIVO ---
let dragSrcIndexRutina = null;

function abrirRutinaDetalle(id) {
  try {
    const db = cargarDB();
    const rutinas = (Array.isArray(db.rutinas) && db.rutinas.length) ? db.rutinas : DEFAULT_RUTINAS;

    if (id) rutinaActivaId = id;
    const rut = rutinas.find(r => r.id === rutinaActivaId) || rutinas[0];
    rutinaActivaId = rut.id;

    const sel = document.getElementById('selector-rutinas');
    if (sel) {
      sel.innerHTML = rutinas.map(r => `<option value="${r.id}" ${r.id === rutinaActivaId ? 'selected' : ''}>${r.nombre}</option>`).join('');
    }

    const titEl = document.getElementById('rut-titulo');
    if (titEl) titEl.textContent = rut.nombre || 'Rutina';

    const resEl = document.getElementById('rut-resumen');
    if (resEl) {
      resEl.textContent = `${rut.completada || 0} veces terminado | ${Math.round(rut.kgTotales || 0)} kg levantado en total`;
    }

    const listaEl = document.getElementById('rut-lista-ejercicios');
    if (listaEl) {
      const ejercicios = Array.isArray(rut.ejercicios) ? rut.ejercicios : [];
      listaEl.innerHTML = ejercicios.length ? ejercicios.map((ej, idx) => {
        const catEj = (db.catalogoEjercicios || []).find(c => normalizarTexto(c.nombre) === normalizarTexto(ej.nombre));
        const fotosRut = typeof obtenerFotosEjercicio === 'function'
          ? obtenerFotosEjercicio(catEj)
          : (catEj ? [catEj.img1, catEj.img2].filter(Boolean) : []);
        const fotoRut = fotosRut[0] || '';
        const modoTag = ej.modo === 'unilateral' ? 'Por lado' : (ej.modo === 'tiempo' ? 'Tiempo' : 'Bilateral');
        const esquema = ej.modo === 'tiempo' ? `${ej.series} Sets × ${ej.reps} seg` : `${ej.series} Sets × ${ej.reps} Reps`;
        return `
          <div class="item-row draggable-row" draggable="true" data-idx="${idx}"
               ondragstart="iniciarArrastreRutina(event, ${idx})"
               ondragover="permitirSoltarRutina(event)"
               ondragleave="salirArrastreRutina(event)"
               ondrop="soltarEjercicioRutina(event, ${idx})">
            <div style="display:flex; align-items:center; gap:0.5rem; flex:1; min-width:0;">
              <span class="drag-handle" title="Arrastra para mover de posición">☰</span>
              ${fotoRut ? `<img src="${fotoRut}" alt="${ej.nombre}" style="width:42px;height:42px;object-fit:cover;border-radius:8px;border:1px solid var(--border);flex-shrink:0;" />` : ''}
              <div style="min-width:0;">
                <strong>${idx + 1}. ${ej.nombre}</strong><br/>
                <small class="muted">${esquema} · ${ej.peso || 0} kg · ${modoTag}</small>
              </div>
            </div>
            <div class="rut-row-actions">
              <span class="badge-blue">${ej.musculo || 'General'}</span>
              <div class="order-btns">
                <button type="button" onclick="moverEjercicioRutinaDirecto(${idx}, -1)" title="Subir posición">▲</button>
                <button type="button" onclick="moverEjercicioRutinaDirecto(${idx}, 1)" title="Bajar posición">▼</button>
              </div>
              <button type="button" class="btn-ghost-sm" style="color:#dc2626;" onclick="eliminarEjercicioDeRutina(${idx})" title="Quitar de la rutina">🗑</button>
            </div>
          </div>`;
      }).join('') : '<p class="muted">Esta rutina aún no tiene ejercicios. Pulsa "✎ EDITAR RUTINA" para añadirlos.</p>';
    }

    navegar('rutina-detalle');
  } catch (err) {
    console.error('Error abriendo rutina:', err);
    alert('Aviso al abrir rutina: ' + err.message);
  }
}

function seleccionarRutina(id) { abrirRutinaDetalle(id); }

function eliminarEjercicioDeRutina(idx) {
  const db = cargarDB();
  const rut = db.rutinas.find(r => r.id === rutinaActivaId);
  if (!rut || !Array.isArray(rut.ejercicios) || !rut.ejercicios[idx]) return;
  const nombreEj = rut.ejercicios[idx].nombre;
  if (!confirm(`¿Quitar "${nombreEj}" de la rutina "${rut.nombre}"?`)) return;
  rut.ejercicios.splice(idx, 1);
  guardarDB(db);
  abrirRutinaDetalle(rutinaActivaId);
}

// Funciones de arrastrar y soltar (Drag & Drop) en la vista de detalle de rutina
function iniciarArrastreRutina(e, idx) {
  dragSrcIndexRutina = idx;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}
function permitirSoltarRutina(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');
}
function salirArrastreRutina(e) {
  e.currentTarget.classList.remove('drag-over');
}
function soltarEjercicioRutina(e, destIdx) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  document.querySelectorAll('.draggable-row').forEach(el => el.classList.remove('dragging'));
  if (dragSrcIndexRutina === null || dragSrcIndexRutina === destIdx) return;

  const db = cargarDB();
  const rut = db.rutinas.find(r => r.id === rutinaActivaId);
  if (!rut) return;
  const [movido] = rut.ejercicios.splice(dragSrcIndexRutina, 1);
  rut.ejercicios.splice(destIdx, 0, movido);
  guardarDB(db);
  dragSrcIndexRutina = null;
  abrirRutinaDetalle(rutinaActivaId);
}

// Botones rápidos ▲ y ▼ para mover de posición con un toque (ideal en móvil)
function moverEjercicioRutinaDirecto(idx, delta) {
  const destIdx = idx + delta;
  const db = cargarDB();
  const rut = db.rutinas.find(r => r.id === rutinaActivaId);
  if (!rut || destIdx < 0 || destIdx >= rut.ejercicios.length) return;
  const [movido] = rut.ejercicios.splice(idx, 1);
  rut.ejercicios.splice(destIdx, 0, movido);
  guardarDB(db);
  abrirRutinaDetalle(rutinaActivaId);
}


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

// --- MOTOR DE VOZ EN ESPAÑOL Y CRONÓMETRO DE SERIES / DESCANSO ---
let vozEntrenoActiva = true;
let serieTiempoInt = null;
let serieTiempoActiva = null; // { ei, si, fase: 'prep'|'work', segRest }
let restTimerActivo = false;

function toggleVozEntrenoVivo() {
  vozEntrenoActiva = !vozEntrenoActiva;
  const btn = document.getElementById('btn-live-voz');
  if (btn) {
    btn.textContent = vozEntrenoActiva ? '🔊 Voz' : '🔇 Mudo';
    btn.classList.toggle('active', vozEntrenoActiva);
  }
}

// Lee en voz alta números o avisos cortos en español sin bloquear la pantalla
function hablarEnVivo(texto) {
  if (!vozEntrenoActiva || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(String(texto));
    msg.lang = 'es-ES';
    msg.rate = 1.15;
    msg.pitch = 1.0;
    window.speechSynthesis.speak(msg);
  } catch {}
}

function renderEntrenoVivo() {
  if (!entrenoVivo) return;
  const db = cargarDB();
  const catalogo = db.catalogoEjercicios || [];

  let html = entrenoVivo.ejercicios.map((ej, ei) => {
    const hechos = ej.sets.filter(s => s.done).length;
    const esTiempo = ej.modo === 'tiempo';
    const uLabel = esTiempo ? 'Seg' : (ej.modo === 'unilateral' ? 'Izq/Der' : 'Reps');

    const catEj = catalogo.find(c => normalizarTexto(c.nombre) === normalizarTexto(ej.nombre));
    const fotos = typeof obtenerFotosEjercicio === 'function'
      ? obtenerFotosEjercicio(catEj)
      : (catEj ? [catEj.img1, catEj.img2].filter(Boolean) : []);
    const fotoUrl = fotos[0] || '';

    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div style="display:flex; align-items:center; gap:0.6rem; flex:1; min-width:0;">
            ${fotoUrl ? `<img src="${fotoUrl}" alt="${ej.nombre}" style="width:46px; height:46px; object-fit:cover; border-radius:10px; border:1px solid var(--border); flex-shrink:0;" />` : ''}
            <div style="min-width:0;">
              <strong>${ej.nombre}</strong>
              <div class="muted">${hechos}/${ej.sets.length} terminado · ${ej.modo.toUpperCase()}</div>
            </div>
          </div>
          <div style="display:flex; gap:0.35rem; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn-timer-pill" onclick="toggleDescansoManual(60)" title="Descanso 60s">⏳ 60s</button>
            <button type="button" class="btn-timer-pill" onclick="toggleDescansoManual(90)" title="Descanso 90s">⏳ 90s</button>
            <button type="button" class="btn-ghost-sm" style="color:#dc2626;" onclick="eliminarEjercicioVivo(${ei})" title="Quitar ejercicio del entreno">🗑 Quitar</button>
          </div>
        </div>

        <div class="list-stack">
          ${ej.sets.map((s, si) => {
            const corriendoEsta = serieTiempoActiva && serieTiempoActiva.ei === ei && serieTiempoActiva.si === si;
            const textoBtnTiempo = corriendoEsta
              ? (serieTiempoActiva.fase === 'prep'
                  ? `🟡 Prep ${serieTiempoActiva.segRest}s`
                  : `⏹ ${fmtMMSS(serieTiempoActiva.segRest)}`)
              : `▶ ${s.reps}s`;

            return `
              <div class="set-swipe-wrapper">
                <div class="set-delete-bg" onclick="eliminarSerieViva(${ei}, ${si})">🗑 Eliminar</div>
                <div class="set-row set-row-swipeable ${s.done ? 'done' : ''}"
                     ontouchstart="iniciarSwipeSerie(event)"
                     ontouchend="finalizarSwipeSerie(event, this)"
                     onmousedown="iniciarSwipeSerieMouse(event)"
                     onmouseup="finalizarSwipeSerieMouse(event, this)">
                  <button type="button" class="set-check" onclick="toggleSerie(${ei},${si})">${s.done ? '✓' : ''}</button>
                  <strong>${si + 1}</strong>
                  <div class="set-input-wrap">
                    <input type="number" value="${s.peso}" onchange="actualizarValorSerie(${ei},${si},'peso',this.value)" />
                    <span>KG</span>
                  </div>
                  ${esTiempo ? `
                    <div style="display:flex; gap:0.25rem; align-items:center;">
                      <input type="number" value="${s.reps}" style="width:54px; padding:0.4rem; text-align:center; font-weight:700;" onchange="actualizarValorSerie(${ei},${si},'reps',this.value)" />
                      <button type="button" class="btn-timer-pill" style="${corriendoEsta ? 'background:#2563eb; color:#fff;' : ''}" onclick="toggleCronometroSerieTiempo(${ei}, ${si})">${textoBtnTiempo}</button>
                    </div>
                  ` : `
                    <div class="set-input-wrap">
                      <input type="number" value="${s.reps}" onchange="actualizarValorSerie(${ei},${si},'reps',this.value)" />
                      <span>${uLabel}</span>
                    </div>
                  `}
                </div>
              </div>`;
          }).join('')}
        </div>
        <div class="flex-between mt-1">
          <button type="button" class="btn-ghost-sm" style="flex:1;" onclick="anadirSerieViva(${ei})">+ Añadir serie</button>
          <small class="muted" style="font-size:0.72rem;">← Desliza una serie para eliminar</small>
        </div>
      </div>`;
  }).join('');

  html += `
    <div class="card" style="margin-bottom:4.5rem;">
      <button type="button" class="btn-outline-full" onclick="anadirEjercicioVivoDesdeCatalogo()">+ Añadir ejercicio al entrenamiento en vivo</button>
    </div>
  `;

  document.getElementById('live-ejercicios-container').innerHTML = html;
}

// --- GESTOS DE DESLIZAR (SWIPE) PARA ELIMINAR UNA SERIE EN EJECUCIÓN ---
let swipeSerieStartX = 0;

function iniciarSwipeSerie(e) {
  swipeSerieStartX = e.touches[0].clientX;
}
function finalizarSwipeSerie(e, el) {
  const diff = swipeSerieStartX - e.changedTouches[0].clientX;
  if (diff > 45) {
    document.querySelectorAll('.set-row-swipeable.swiped').forEach(r => r.classList.remove('swiped'));
    el.classList.add('swiped');
  } else if (diff < -30) {
    el.classList.remove('swiped');
  }
}
function iniciarSwipeSerieMouse(e) {
  swipeSerieStartX = e.clientX;
}
function finalizarSwipeSerieMouse(e, el) {
  const diff = swipeSerieStartX - e.clientX;
  if (diff > 45) {
    document.querySelectorAll('.set-row-swipeable.swiped').forEach(r => r.classList.remove('swiped'));
    el.classList.add('swiped');
  } else if (diff < -30) {
    el.classList.remove('swiped');
  }
}

function eliminarSerieViva(ei, si) {
  if (!entrenoVivo || !entrenoVivo.ejercicios[ei]) return;
  if (entrenoVivo.ejercicios[ei].sets.length <= 1) {
    return alert('Debe quedar al menos 1 serie en el ejercicio.');
  }
  if (serieTiempoActiva && serieTiempoActiva.ei === ei && serieTiempoActiva.si === si) {
    detenerCronometroSerieTiempo();
  }
  entrenoVivo.ejercicios[ei].sets.splice(si, 1);
  beep(420, 0.1);
  renderEntrenoVivo();
}

function eliminarEjercicioVivo(ei) {
  if (!entrenoVivo || !entrenoVivo.ejercicios[ei]) return;
  const nombreEj = entrenoVivo.ejercicios[ei].nombre;
  if (!confirm(`¿Quitar "${nombreEj}" de este entrenamiento?`)) return;

  if (serieTiempoActiva && serieTiempoActiva.ei === ei) {
    detenerCronometroSerieTiempo();
  }
  entrenoVivo.ejercicios.splice(ei, 1);
  beep(420, 0.1);
  renderEntrenoVivo();
}

function anadirEjercicioVivoDesdeCatalogo() {
  if (!entrenoVivo) return;
  const db = cargarDB();
  const cat = db.catalogoEjercicios || [];
  if (!cat.length) return alert('No hay ejercicios en el catálogo.');

  const filtro = prompt('Escribe parte del nombre del ejercicio a añadir (o deja vacío para ver los primeros):', '');
  if (filtro === null) return;

  const coincidencias = cat.filter(e => coincideBusqueda(`${e.nombre} ${e.musculo || ''}`, filtro));
  if (!coincidencias.length) return alert('No se encontraron ejercicios con ese filtro.');

  const opcionesTexto = coincidencias.slice(0, 15).map((e, i) => `${i + 1}. ${e.nombre} (${e.musculo || 'General'})`).join('\n');
  const eleccion = prompt(`Elige el número del ejercicio a añadir:\n\n${opcionesTexto}`, '1');
  const idx = Number(eleccion) - 1;
  const elegido = coincidencias[idx];
  if (!elegido) return;

  const sug = typeof buscarSugerenciaEjercicio === 'function'
    ? buscarSugerenciaEjercicio(db, elegido.nombre)
    : { series: 3, reps: 10, peso: 0 };

  const numSeries = sug.series || 3;
  const repsBase = elegido.modo === 'tiempo' ? 40 : (sug.reps || 10);
  const pesoBase = elegido.modo === 'tiempo' ? 0 : (sug.peso || 0);

  entrenoVivo.ejercicios.push({
    nombre: elegido.nombre,
    musculo: elegido.musculo || 'General',
    modo: elegido.modo || 'bilateral',
    series: numSeries,
    reps: repsBase,
    peso: pesoBase,
    sets: Array.from({ length: numSeries }, () => ({ done: false, peso: pesoBase, reps: repsBase }))
  });

  beep(680, 0.12);
  renderEntrenoVivo();
}


// --- CRONÓMETRO PARA SERIES POR TIEMPO (3s MARGEN + VOZ 10..1 + PITIDO FUERTE) ---
function detenerCronometroSerieTiempo() {
  clearInterval(serieTiempoInt);
  serieTiempoInt = null;
  serieTiempoActiva = null;
}

function toggleCronometroSerieTiempo(ei, si) {
  // Si ya estaba corriendo esta misma serie, la detiene
  if (serieTiempoActiva && serieTiempoActiva.ei === ei && serieTiempoActiva.si === si) {
    detenerCronometroSerieTiempo();
    renderEntrenoVivo();
    return;
  }

  // Si había otra serie o un descanso activo, los detiene primero
  detenerCronometroSerieTiempo();
  detenerTimerDescanso();

  const duracion = Math.max(3, Number(entrenoVivo.ejercicios[ei].sets[si].reps) || 30);
  serieTiempoActiva = { ei, si, fase: 'prep', segRest: 3 };

  hablarEnVivo('Preparados, tres');
  sonidoCuentaAtras321();
  renderEntrenoVivo();

  serieTiempoInt = setInterval(() => {
    if (!serieTiempoActiva) return;
    serieTiempoActiva.segRest--;

    if (serieTiempoActiva.fase === 'prep') {
      if (serieTiempoActiva.segRest === 2) {
        hablarEnVivo('dos');
        sonidoCuentaAtras321();
      } else if (serieTiempoActiva.segRest === 1) {
        hablarEnVivo('uno');
        sonidoCuentaAtras321();
      } else if (serieTiempoActiva.segRest <= 0) {
        // Fin de los 3 segundos de margen: empieza el tiempo real del ejercicio
        serieTiempoActiva.fase = 'work';
        serieTiempoActiva.segRest = duracion;
        sonidoInicioTrabajo();
        hablarEnVivo('Ya');
      }
      renderEntrenoVivo();
      return;
    }

    // Fase de trabajo real: últimos 10 segundos cantados en voz alta + pitidos
    const r = serieTiempoActiva.segRest;
    if (r <= 10 && r >= 1) {
      hablarEnVivo(String(r));
      if (r <= 5) {
        beep(640, 0.09); // 5 pitidos finales (5, 4, 3, 2, 1)
      }
    }

    if (r <= 0) {
      // Pitido largo y fuerte al finalizar + marca la serie como completada
      beep(980, 0.55);
      hablarEnVivo('Tiempo, serie completada');
      entrenoVivo.ejercicios[ei].sets[si].done = true;
      detenerCronometroSerieTiempo();
      renderEntrenoVivo();
      return;
    }

    renderEntrenoVivo();
  }, 1000);
}

function toggleSerie(ei, si) {
document.querySelectorAll('.set-row-swipeable.swiped').forEach(r => r.classList.remove('swiped'));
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

// --- DESCANSO ACTIVABLE / DESACTIVABLE AL GUSTO CON VOZ Y PITIDOS ---
function toggleDescansoManual(seg = 60) {
  if (restTimerActivo) {
    detenerTimerDescanso();
  } else {
    iniciarTimerDescanso(seg);
  }
}

function iniciarTimerDescanso(seg = 60) {
  detenerCronometroSerieTiempo();
  restSeconds = seg;
  restTimerActivo = true;

  const bar = document.getElementById('rest-timer-bar');
  if (bar) bar.style.display = 'flex';
  const btnTop = document.getElementById('btn-live-descanso-top');
  if (btnTop) {
    btnTop.textContent = '⏹ Parar Desc.';
    btnTop.style.background = '#fee2e2';
    btnTop.style.color = '#991b1b';
  }

  clearInterval(restTimerInt);
  hablarEnVivo(`Descanso de ${seg} segundos`);
  document.getElementById('rest-bar-label').innerHTML = `⏳ Descanso: <strong>${fmtMMSS(restSeconds)}</strong>`;

  restTimerInt = setInterval(() => {
    restSeconds--;
    document.getElementById('rest-bar-label').innerHTML = `⏳ Descanso: <strong>${fmtMMSS(restSeconds)}</strong>`;

    if (restSeconds <= 10 && restSeconds >= 1) {
      hablarEnVivo(String(restSeconds));
      if (restSeconds <= 5) beep(580, 0.09);
    }

    if (restSeconds <= 0) {
      clearInterval(restTimerInt);
      restTimerInt = null;
      restTimerActivo = false;
      beep(960, 0.5);
      hablarEnVivo('Fin del descanso, vamos');
      document.getElementById('rest-bar-label').innerHTML = `✅ ¡Fin del descanso!`;
      if (btnTop) {
        btnTop.textContent = '⏳ Descanso';
        btnTop.style.background = '';
        btnTop.style.color = '';
      }
    }
  }, 1000);
}

function ajustarTimerDescanso(delta) {
  restSeconds = Math.max(5, restSeconds + delta);
  document.getElementById('rest-bar-label').innerHTML = `⏳ Descanso: <strong>${fmtMMSS(restSeconds)}</strong>`;
}

function detenerTimerDescanso() {
  clearInterval(restTimerInt);
  restTimerInt = null;
  restTimerActivo = false;
  const bar = document.getElementById('rest-timer-bar');
  if (bar) bar.style.display = 'none';
  const btnTop = document.getElementById('btn-live-descanso-top');
  if (btnTop) {
    btnTop.textContent = '⏳ Descanso';
    btnTop.style.background = '';
    btnTop.style.color = '';
  }
}

function cancelarEntrenoVivo() {
  if (confirm('¿Salir sin guardar?')) {
    clearInterval(liveClockInt);
    if (typeof detenerCronometroSerieTiempo === 'function') detenerCronometroSerieTiempo();
    if (typeof resetCronometroEjercicioSuelto === 'function') resetCronometroEjercicioSuelto();
    detenerTimerDescanso();
    navegar('rutina-detalle');
  }
}

function finalizarEntrenoVivo() {
  clearInterval(liveClockInt);
  if (typeof detenerCronometroSerieTiempo === 'function') detenerCronometroSerieTiempo();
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
    guardarDB(db);
  }

  registrarActividadDiaria({
    disciplina: 'Hipertrofia',
    subtipo: 'Rutina completa',
    nombre: entrenoVivo.nombre,
    minutos: Math.max(1, Math.round(liveSeconds / 60)),
    segundos: liveSeconds,
    volumen: volTotal,
    musculos: musculosHechos,
    notas: `Sesión en vivo (${fmtMMSS(liveSeconds)})`
  });

  alert(`¡Entrenamiento guardado! Volumen movido: ${Math.round(volTotal)} kg.`);
  abrirRutinaDetalle(rutinaActivaId);
}

// --- EDITOR DE RUTINAS (BUSCADOR CON CHECKBOX + ORDENAR + FILA LIBRE) ---
let editandoNueva = false;
let dragSrcEditorFila = null;

// --- EDITOR DE RUTINAS RÁPIDO Y CÓMODO (PLANTILLAS + ÚLTIMO PESO + ATAJOS) ---
let editandoNueva = false;
let dragSrcEditorFila = null;

function abrirEditorRutina(esNueva) {
  editandoNueva = esNueva;
  const db = cargarDB();
  const rutActual = db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0];
  const rut = esNueva ? { nombre: '', ejercicios: [] } : rutActual;

  document.getElementById('ed-rut-titulo-modal').textContent = esNueva ? 'Nueva Rutina' : `Editar ${rut.nombre}`;
  const inpNombre = document.getElementById('ed-rut-nombre');
  inpNombre.value = esNueva ? '' : rut.nombre;
  if (esNueva) inpNombre.placeholder = 'Ej. Torso / Pierna / Full Body...';

  document.getElementById('ed-buscar-coincidente').value = '';

  const selMusc = document.getElementById('ed-filtro-musculo');
  if (selMusc) {
    const grupos = db.gruposMusculares || DEFAULT_GRUPOS;
    selMusc.innerHTML = `<option value="">Todos los grupos / zonas</option>` +
      grupos.map(g => `<option value="${g}">${g}</option>`).join('');
  }

  const cont = document.getElementById('ed-rut-ejercicios');
  cont.innerHTML = '';

  const atajosBox = document.createElement('div');
  atajosBox.className = 'card';
  atajosBox.style.padding = '0.6rem 0.7rem';
  atajosBox.style.marginBottom = '0.5rem';
  atajosBox.innerHTML = `
    <div class="flex-between" style="gap:0.35rem; flex-wrap:wrap;">
      <strong id="ed-contador-ej" style="font-size:0.82rem; color:var(--primary);">0 ejercicios en rutina</strong>
      <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
        ${esNueva ? `<button type="button" class="btn-ghost-sm" onclick="clonarRutinaActualEnEditor()">📋 Copiar actual</button>` : ''}
        <button type="button" class="btn-ghost-sm" onclick="aplicarEsquemaATodos(3, 8)">3×8</button>
        <button type="button" class="btn-ghost-sm" onclick="aplicarEsquemaATodos(3, 10)">3×10</button>
        <button type="button" class="btn-ghost-sm" onclick="aplicarEsquemaATodos(4, 12)">4×12</button>
      </div>
    </div>
  `;
  cont.appendChild(atajosBox);

  (rut.ejercicios || []).forEach(ej => agregarFilaEditor(ej, false));
  actualizarContadorEditor();
  filtrarPickerRutina();
  document.getElementById('modal-rutina-editor').style.display = 'flex';
}

function actualizarContadorEditor() {
  const lbl = document.getElementById('ed-contador-ej');
  if (!lbl) return;
  const total = document.querySelectorAll('#ed-rut-ejercicios .ed-fila').length;
  lbl.textContent = `${total} ${total === 1 ? 'ejercicio' : 'ejercicios'} en rutina`;
}

function clonarRutinaActualEnEditor() {
  const db = cargarDB();
  const base = db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0];
  if (!base || !Array.isArray(base.ejercicios)) return;
  const inpNombre = document.getElementById('ed-rut-nombre');
  if (inpNombre && !inpNombre.value.trim()) {
    inpNombre.value = `${base.nombre} (Copia)`;
  }
  document.querySelectorAll('#ed-rut-ejercicios .ed-fila').forEach(f => f.remove());
  base.ejercicios.forEach(ej => agregarFilaEditor(ej, false));
  actualizarContadorEditor();
  filtrarPickerRutina();
}

function aplicarEsquemaATodos(series, reps) {
  document.querySelectorAll('#ed-rut-ejercicios .ed-fila').forEach(f => {
    const modo = f.querySelector('.ed-modo')?.value;
    if (modo !== 'tiempo') {
      f.querySelector('.ed-s').value = series;
      f.querySelector('.ed-r').value = reps;
    }
  });
}

function buscarSugerenciaEjercicio(db, nombreEj) {
  const norm = normalizarTexto(nombreEj);
  if (!norm) return { series: 3, reps: 10, peso: 0 };

  for (const s of (db.sesiones || [])) {
    if (normalizarTexto(s.nombre) === norm) {
      const m = typeof extraerMetricasSesion === 'function' ? extraerMetricasSesion(s) : { peso: 0, reps: 0 };
      if (m.peso > 0 || m.reps > 0) {
        return { series: 3, reps: m.reps || 10, peso: m.peso || 0 };
      }
    }
  }

  for (const r of (db.rutinas || [])) {
    for (const e of (r.ejercicios || [])) {
      if (normalizarTexto(e.nombre) === norm && (Number(e.peso) > 0 || Number(e.reps) > 0)) {
        return {
          series: Number(e.series) || 3,
          reps: Number(e.reps) || 10,
          peso: Number(e.peso) || 0
        };
      }
    }
  }

  return { series: 3, reps: 10, peso: 20 };
}

function obtenerFotosEjercicio(ej) {
  if (!ej) return [];
  return [ej.img1, ej.img2, ej.imagen, ej.img, ej.gif].filter(Boolean).map(s => String(s).trim());
}

function filtrarPickerRutina() {
  const db = cargarDB();
  const q = document.getElementById('ed-buscar-coincidente')?.value || '';
  const muscFiltro = document.getElementById('ed-filtro-musculo')?.value || '';
  const box = document.getElementById('ed-coincidencias-box');
  if (!box) return;

  const nombresEnRutina = new Set(
    [...document.querySelectorAll('#ed-rut-ejercicios .ed-n')].map(inp => normalizarTexto(inp.value))
  );

  const matches = db.catalogoEjercicios.filter(e =>
    coincideBusqueda(`${e.nombre} ${e.musculo || ''} ${e.disciplina || ''} ${e.notas || ''}`, q) &&
    (!muscFiltro || e.musculo === muscFiltro)
  );

  box.innerHTML = matches.length ? matches.map(e => {
    const yaEsta = nombresEnRutina.has(normalizarTexto(e.nombre));
    const fotos = obtenerFotosEjercicio(e);
    const fotosHtml = fotos.length ? `
      <div class="picker-thumb-box">
        ${fotos.slice(0, 2).map(src => `<img src="${src}" alt="${e.nombre}" loading="lazy" />`).join('')}
      </div>` : `<div class="picker-thumb-box"><span class="muted" style="font-size:0.7rem;">Sin img</span></div>`;

    return `
      <div class="checklist-picker-item" style="display:flex; align-items:center; gap:0.5rem; ${yaEsta ? 'border-color:var(--primary);' : ''}">
        <label style="display:flex; align-items:center; gap:0.55rem; flex:1; min-width:0; margin:0; cursor:pointer;">
          <input type="checkbox" ${yaEsta ? 'checked' : ''} onchange="toggleEjercicioDesdePicker('${e.id}', this.checked)" />
          ${fotosHtml}
          <div style="flex:1; min-width:0;">
            <strong style="font-size:0.88rem; display:block;">${e.nombre}</strong>
            <div class="muted" style="font-size:0.74rem;">${e.disciplina || 'General'} · ${e.musculo || 'General'} · ${e.modo || 'bilateral'}</div>
          </div>
        </label>
        <button type="button"
                class="btn-picker-ficha"
                title="Ver ficha completa del ejercicio"
                onclick="event.stopPropagation(); verFichaEjercicioDesdePicker('${e.id}')">👁</button>
      </div>
    `;
  }).join('') : '<span class="muted" style="padding:0.5rem;">Sin coincidencias. Usa el botón de abajo para añadirlo manual.</span>';
}

function verFichaEjercicioDesdePicker(id) {
  const modalFicha = document.getElementById('modal-realizar-ejercicio');
  if (modalFicha) modalFicha.style.zIndex = '75';
  if (typeof abrirModalRealizarEjercicio === 'function') {
    abrirModalRealizarEjercicio(id);
  }
}

function toggleEjercicioDesdePicker(id, marcado) {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  if (!ej) return;

  if (marcado) {
    const sug = buscarSugerenciaEjercicio(db, ej.nombre);
    agregarFilaEditor({
      nombre: ej.nombre,
      musculo: ej.musculo,
      modo: ej.modo === 'unilateral' ? 'unilateral' : (ej.modo === 'tiempo' ? 'tiempo' : 'bilateral'),
      series: sug.series,
      reps: ej.modo === 'tiempo' ? 40 : sug.reps,
      peso: ej.modo === 'tiempo' ? 0 : sug.peso
    }, true);
  } else {
    const targetNorm = normalizarTexto(ej.nombre);
    document.querySelectorAll('#ed-rut-ejercicios .ed-fila').forEach(fila => {
      if (normalizarTexto(fila.querySelector('.ed-n').value) === targetNorm) {
        fila.remove();
      }
    });
  }
  actualizarContadorEditor();
}

function agregarFilaEditor(ej = { nombre: '', musculo: 'General', modo: 'bilateral', series: 3, reps: 10, peso: 0 }, refrescarPick = true) {
  const db = cargarDB();
  const grupos = db.gruposMusculares || DEFAULT_GRUPOS;
  const div = document.createElement('div');
  div.className = 'card ed-fila draggable-row';
  div.draggable = true;
  div.style.padding = '0.65rem';
  div.style.marginBottom = '0.35rem';

  div.addEventListener('dragstart', (e) => {
    dragSrcEditorFila = div;
    div.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  div.addEventListener('dragover', (e) => {
    e.preventDefault();
    div.classList.add('drag-over');
  });
  div.addEventListener('dragleave', () => div.classList.remove('drag-over'));
  div.addEventListener('drop', (e) => {
    e.preventDefault();
    div.classList.remove('drag-over');
    if (dragSrcEditorFila && dragSrcEditorFila !== div) {
      const cont = document.getElementById('ed-rut-ejercicios');
      const hijos = [...cont.children];
      if (hijos.indexOf(dragSrcEditorFila) < hijos.indexOf(div)) {
        cont.insertBefore(dragSrcEditorFila, div.nextSibling);
      } else {
        cont.insertBefore(dragSrcEditorFila, div);
      }
    }
  });
  div.addEventListener('dragend', () => {
    div.classList.remove('dragging');
    dragSrcEditorFila = null;
  });

  div.innerHTML = `
    <div class="flex-between" style="gap:0.35rem;">
      <span class="drag-handle" title="Arrastra para mover">☰</span>
      <input class="ed-n" style="flex:1;" placeholder="Nombre del ejercicio" value="${ej.nombre}" oninput="filtrarPickerRutina()" />
      <div class="order-btns">
        <button type="button" onclick="moverFilaEditor(this, -1)" title="Subir">▲</button>
        <button type="button" onclick="moverFilaEditor(this, 1)" title="Bajar">▼</button>
      </div>
      <button type="button" class="btn-ghost-sm" onclick="this.closest('.ed-fila').remove(); actualizarContadorEditor(); filtrarPickerRutina();">✕</button>
    </div>

    <div class="form-grid mt-1" style="margin-bottom:0.35rem;">
      <select class="ed-m">
        ${grupos.map(g => `<option value="${g}" ${ej.musculo === g ? 'selected' : ''}>${g}</option>`).join('')}
      </select>
      <select class="ed-modo">
        <option value="bilateral" ${ej.modo === 'bilateral' ? 'selected' : ''}>Bilateral (Reps)</option>
        <option value="unilateral" ${ej.modo === 'unilateral' ? 'selected' : ''}>Por Lado (Unilateral)</option>
        <option value="tiempo" ${ej.modo === 'tiempo' ? 'selected' : ''}>Por Tiempo (seg)</option>
      </select>
    </div>

    <div style="display:grid; grid-template-columns: 1fr 1fr 1.3fr; gap:0.4rem; align-items:end;">
      <label style="margin:0;">Series
        <input type="number" class="ed-s" value="${ej.series}" min="1" />
      </label>
      <label style="margin:0;">Reps/Seg
        <input type="number" class="ed-r" value="${ej.reps}" min="1" />
      </label>
      <label style="margin:0;">Kg
        <div style="display:flex; gap:0.2rem; align-items:center;">
          <button type="button" class="btn-ghost-sm" style="padding:0.45rem 0.5rem;" onclick="ajustarPesoFila(this, -2.5)">-2.5</button>
          <input type="number" step="0.5" class="ed-p" value="${ej.peso}" style="padding:0.45rem; text-align:center;" />
          <button type="button" class="btn-ghost-sm" style="padding:0.45rem 0.5rem;" onclick="ajustarPesoFila(this, 2.5)">+2.5</button>
        </div>
      </label>
    </div>

    <div class="flex-between mt-1" style="gap:0.25rem; flex-wrap:wrap;">
      <div style="display:flex; gap:0.25rem;">
        <button type="button" class="btn-ghost-sm" style="font-size:0.72rem; padding:0.25rem 0.45rem;" onclick="setRepsFila(this, 8)">8 reps</button>
        <button type="button" class="btn-ghost-sm" style="font-size:0.72rem; padding:0.25rem 0.45rem;" onclick="setRepsFila(this, 10)">10 reps</button>
        <button type="button" class="btn-ghost-sm" style="font-size:0.72rem; padding:0.25rem 0.45rem;" onclick="setRepsFila(this, 12)">12 reps</button>
      </div>
      <button type="button" class="btn-ghost-sm" style="font-size:0.72rem; padding:0.25rem 0.5rem;" onclick="copiarValoresFilaAnterior(this)">⬇ Igual que anterior</button>
    </div>
  `;
  document.getElementById('ed-rut-ejercicios').appendChild(div);
  actualizarContadorEditor();
  if (refrescarPick) filtrarPickerRutina();
}

function ajustarPesoFila(btn, delta) {
  const fila = btn.closest('.ed-fila');
  const inp = fila?.querySelector('.ed-p');
  if (!inp) return;
  const actual = Number(inp.value) || 0;
  inp.value = Math.max(0, Number((actual + delta).toFixed(1)));
}

function setRepsFila(btn, reps) {
  const fila = btn.closest('.ed-fila');
  const inp = fila?.querySelector('.ed-r');
  if (inp) inp.value = reps;
}

function copiarValoresFilaAnterior(btn) {
  const fila = btn.closest('.ed-fila');
  const prev = fila?.previousElementSibling;
  if (!prev || !prev.classList.contains('ed-fila')) return;
  fila.querySelector('.ed-s').value = prev.querySelector('.ed-s')?.value || 3;
  fila.querySelector('.ed-r').value = prev.querySelector('.ed-r')?.value || 10;
  fila.querySelector('.ed-p').value = prev.querySelector('.ed-p')?.value || 0;
}

function moverFilaEditor(btn, dir) {
  const fila = btn.closest('.ed-fila');
  const cont = document.getElementById('ed-rut-ejercicios');
  if (dir === -1 && fila.previousElementSibling && fila.previousElementSibling.classList.contains('ed-fila')) {
    cont.insertBefore(fila, fila.previousElementSibling);
  } else if (dir === 1 && fila.nextElementSibling && fila.nextElementSibling.classList.contains('ed-fila')) {
    cont.insertBefore(fila, fila.nextElementSibling.nextSibling);
  }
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

// --- 9. DISCIPLINAS: ISOMÉTRICOS, CARDIO/HIIT, YOGA FACIAL, VÍDEOS ---
function abrirIsometricos() {
  abrirDisciplina('Fuerza Funcional e Isométricos', 'isometricos');
}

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

  document.getElementById('bloque-isometricos').style.display = tipo === 'isometricos' ? 'block' : 'none';
  document.getElementById('bloque-cardio-diferenciado').style.display = tipo === 'cardio' ? 'block' : 'none';
  document.getElementById('bloque-facial').style.display = tipo === 'facial' ? 'block' : 'none';
  document.getElementById('bloque-timer-rapido').style.display =
    ['combate', 'meditacion', 'hipopresivos', 'vago'].includes(tipo) ? 'block' : 'none';

  if (tipo === 'isometricos') prepararVistaIsometricos();
  if (tipo === 'cardio') prepararVistaCardioHiit();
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

// --- MÓDULO ISOMÉTRICOS Y ESTABILIDAD ---
function prepararVistaIsometricos() {
  const db = cargarDB();
  const isos = db.catalogoEjercicios.filter(e => e.disciplina === 'Fuerza Funcional e Isométricos' || e.modo === 'tiempo');
  const sel = document.getElementById('iso-ej-select');
  sel.innerHTML = isos.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
  document.getElementById('iso-catalogo-rapido').innerHTML = isos.map(e => `
    <div class="item-row" onclick="document.getElementById('iso-ej-select').value='${e.id}'; seleccionarIsometrico();" style="cursor:pointer;">
      <div><strong>${e.nombre}</strong><div class="muted">${e.notas || ''}</div></div>
      <span class="badge-blue">${e.modo}</span>
    </div>
  `).join('');
  seleccionarIsometrico();
}

function seleccionarIsometrico() {
  clearInterval(isoTimerInt);
  isoTimerInt = null;
  const seg = Number(document.getElementById('iso-seg-input').value) || 35;
  isoSegRest = seg;
  document.getElementById('iso-reloj').textContent = fmtMMSS(isoSegRest);
  document.getElementById('iso-estado-lbl').textContent = 'Listo para mantener tensión';
  document.getElementById('btn-iso-toggle').textContent = '▶ Iniciar Aguante';
}

function toggleIsometricoTimer() {
  if (isoTimerInt) {
    clearInterval(isoTimerInt);
    isoTimerInt = null;
    document.getElementById('btn-iso-toggle').textContent = '▶ Continuar';
    return;
  }
  if (isoSegRest <= 0) isoSegRest = Number(document.getElementById('iso-seg-input').value) || 35;
  sonidoInicioTrabajo();
  document.getElementById('iso-estado-lbl').textContent = '🧱 MANTÉN LA TENSIÓN';
  document.getElementById('btn-iso-toggle').textContent = '⏸ Pausar';
  isoTimerInt = setInterval(() => {
    isoSegRest--;
    document.getElementById('iso-reloj').textContent = fmtMMSS(isoSegRest);
    if (isoSegRest > 0 && isoSegRest <= 3) sonidoCuentaAtras321();
    if (isoSegRest <= 0) {
      clearInterval(isoTimerInt);
      isoTimerInt = null;
      sonidoFinCompletado();
      guardarSerieIsometrica();
      seleccionarIsometrico();
    }
  }, 1000);
}

function guardarSerieIsometrica() {
  const db = cargarDB();
  const id = document.getElementById('iso-ej-select').value;
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  const seg = Number(document.getElementById('iso-seg-input').value) || 35;
  const lado = document.getElementById('iso-lado-select').value;
  registrarActividadDiaria({
    disciplina: 'Fuerza Funcional e Isométricos',
    subtipo: `Isométrico TUT · ${lado}`,
    nombre: ej ? ej.nombre : 'Serie isométrica',
    minutos: Math.max(1, Math.round(seg / 60)),
    segundos: seg,
    volumen: 0,
    musculos: { [ej?.musculo || 'Core / Facial / Cuello']: 1 },
    notas: `Tiempo bajo tensión: ${seg}s · ${lado}`
  });
  renderInicio();
  renderDisciplina();
}

// --- MÓDULO CARDIO CONTINUO VS HIIT / TABATA ---
function guardarCardioContinuo() {
  const mod = document.getElementById('cardio-modalidad').value;
  const min = Number(document.getElementById('cardio-minutos').value) || 20;
  const zona = document.getElementById('cardio-zona').value;
  const det = document.getElementById('cardio-detalle').value.trim();

  registrarActividadDiaria({
    disciplina: 'Cardio',
    subtipo: `${mod} · ${zona}`,
    nombre: `Cardio · ${mod}`,
    minutos: min,
    segundos: min * 60,
    volumen: 0,
    musculos: { General: 1 },
    notas: det ? `${zona} · ${det}` : zona
  });
  document.getElementById('cardio-detalle').value = '';
  renderInicio();
  renderDisciplina();
  alert(`🚴 Cardio (${mod}, ${min} min) guardado en el registro de hoy.`);
}

function prepararVistaCardioHiit() {
  const db = cargarDB();
  const sel = document.getElementById('hiit-ej-picker');
  sel.innerHTML = db.catalogoEjercicios.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
  renderChipsHiit();
  actualizarVentanaHiit();
}

function anadirEjercicioHiit() {
  const id = document.getElementById('hiit-ej-picker').value;
  if (id) hiitEjIds.push(id);
  renderChipsHiit();
  actualizarVentanaHiit();
}

function quitarEjercicioHiit(idx) {
  hiitEjIds.splice(idx, 1);
  if (!hiitEjIds.length) hiitEjIds = ['ej-hiit-1'];
  renderChipsHiit();
  actualizarVentanaHiit();
}

function renderChipsHiit() {
  const db = cargarDB();
  document.getElementById('hiit-ej-chips').innerHTML = hiitEjIds.map((id, i) => {
    const ej = db.catalogoEjercicios.find(x => x.id === id);
    return `<span class="quick-chip" onclick="quitarEjercicioHiit(${i})">${i + 1}. ${ej ? ej.nombre : id} ✕</span>`;
  }).join('');
}

function obtenerEjHiitPorRonda(rondaIdx) {
  const db = cargarDB();
  const id = hiitEjIds[rondaIdx % hiitEjIds.length];
  return db.catalogoEjercicios.find(x => x.id === id) || null;
}

function actualizarVentanaHiit() {
  const box = document.getElementById('hiit-ventana-visual');
  const ejActual = obtenerEjHiitPorRonda(Math.max(0, hiitRondaActual - 1));
  const ejSiguiente = obtenerEjHiitPorRonda(hiitRondaActual);

  if (hiitFase === 'rest') {
    const media = ejSiguiente ? (ejSiguiente.img1 || ejSiguiente.img2) : '';
    box.innerHTML = `
      <span class="badge-blue" style="background:#dcfce7; color:#166534;">DESCANSO · SIGUIENTE EJERCICIO</span>
      <strong style="margin:0.35rem 0;">${ejSiguiente ? ejSiguiente.nombre : 'Fin'}</strong>
      ${media ? `<img src="${media}" alt="Siguiente" />` : `<small class="muted">${ejSiguiente?.notas || ''}</small>`}
    `;
    return;
  }

  if (ejActual) {
    const media = ejActual.img1 || ejActual.img2;
    box.innerHTML = `
      <strong style="font-size:1.05rem; margin-bottom:0.35rem;">${ejActual.nombre}</strong>
      ${media ? `<img src="${media}" alt="${ejActual.nombre}" />` : `<small class="muted">${ejActual.notas || '¡Máxima intensidad!'}</small>`}
    `;
  }
}

function resetHiitTabata() {
  clearInterval(hiitInt);
  hiitInt = null;
  hiitRunning = false;
  hiitFase = 'idle';
  hiitRondaActual = 0;
  const w = Number(document.getElementById('hiit-t-work').value) || 20;
  const r = Number(document.getElementById('hiit-t-rounds').value) || 8;
  hiitSegRest = w;
  document.getElementById('hiit-fase-lbl').textContent = 'Preparado (Inicio · 3-2-1 · Descanso)';
  document.getElementById('hiit-reloj').textContent = fmtMMSS(w);
  document.getElementById('hiit-ronda-lbl').textContent = `Ronda 0 / ${r}`;
  document.getElementById('btn-hiit-toggle').textContent = '▶ Iniciar HIIT';
  actualizarVentanaHiit();
}

function toggleHiitTabata() {
  if (hiitRunning) {
    clearInterval(hiitInt);
    hiitInt = null;
    hiitRunning = false;
    document.getElementById('btn-hiit-toggle').textContent = '▶ Reanudar';
    return;
  }
  const work = Math.max(5, Number(document.getElementById('hiit-t-work').value) || 20);
  const rest = Math.max(5, Number(document.getElementById('hiit-t-rest').value) || 10);
  const totalR = Math.max(1, Number(document.getElementById('hiit-t-rounds').value) || 8);

  if (hiitFase === 'idle') {
    hiitFase = 'work';
    hiitRondaActual = 1;
    hiitSegRest = work;
    sonidoInicioTrabajo();
  }
  hiitRunning = true;
  document.getElementById('btn-hiit-toggle').textContent = '⏸ Pausar';
  pintarUiHiit(totalR);

  hiitInt = setInterval(() => {
    hiitSegRest--;
    if (hiitSegRest > 0 && hiitSegRest <= 3) sonidoCuentaAtras321();
    if (hiitSegRest <= 0) {
      if (hiitFase === 'work') {
        if (hiitRondaActual >= totalR) {
          clearInterval(hiitInt);
          hiitInt = null;
          hiitRunning = false;
          sonidoFinCompletado();
          const totalSeg = totalR * (work + rest);
          const db = cargarDB();
          const nombres = hiitEjIds.map(id => db.catalogoEjercicios.find(e => e.id === id)?.nombre).filter(Boolean);
          registrarActividadDiaria({
            disciplina: 'HIIT / Tabata',
            subtipo: `${totalR} rondas (${work}s / ${rest}s)`,
            nombre: `HIIT · ${nombres.slice(0, 2).join(' + ')}`,
            minutos: Math.max(1, Math.round(totalSeg / 60)),
            segundos: totalSeg,
            notas: `Ejercicios: ${nombres.join(', ')}`
          });
          document.getElementById('hiit-fase-lbl').textContent = '🏆 ¡HIIT COMPLETADO Y GUARDADO!';
          document.getElementById('btn-hiit-toggle').textContent = '▶ Repetir HIIT';
          hiitFase = 'idle';
          renderInicio();
          renderDisciplina();
          return;
        }
        hiitFase = 'rest';
        hiitSegRest = rest;
        sonidoInicioDescanso();
      } else {
        hiitRondaActual++;
        hiitFase = 'work';
        hiitSegRest = work;
        sonidoInicioTrabajo();
      }
    }
    pintarUiHiit(totalR);
  }, 1000);
}

function pintarUiHiit(totalR) {
  document.getElementById('hiit-fase-lbl').textContent = hiitFase === 'work' ? '🔥 ¡TRABAJO A TOPE!' : '😮‍💨 DESCANSO · RECUPERA';
  document.getElementById('hiit-reloj').textContent = fmtMMSS(hiitSegRest);
  document.getElementById('hiit-ronda-lbl').textContent = `Ronda ${hiitRondaActual} / ${totalR}`;
  actualizarVentanaHiit();
}

// --- YOGA FACIAL Y TEMPORIZADOR RÁPIDO ---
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
  registrarActividadDiaria({
    disciplina: 'Yoga y Estilismo Facial',
    subtipo: 'Rutina guiada',
    nombre: facialActual.titulo,
    minutos: facialActual.ejercicios.length,
    musculos: { 'Core / Facial / Cuello': facialActual.ejercicios.length },
    valoracion: document.getElementById('fac-stars').value,
    notas: document.getElementById('fac-nota').value.trim()
  });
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

  registrarActividadDiaria({
    disciplina: disciplinaActual,
    subtipo: `${modo} · ${series}x${reps}`,
    nombre,
    minutos: Number(document.getElementById('ej-minutos').value) || 10,
    volumen: (disciplinaActual === 'Hipertrofia' && modo !== 'tiempo') ? series * reps * peso * (modo === 'unilateral' ? 2 : 1) : 0,
    musculos: { [musculo]: series },
    valoracion: document.getElementById('ej-valoracion').value,
    notas: `${modo} · ${series}x${reps} · ${document.getElementById('ej-notas').value.trim()}`
  });
  document.getElementById('ej-nombre').value = '';
  document.getElementById('ej-notas').value = '';
  renderInicio();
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
          <strong>${s.nombre}</strong> <span class="muted">(${s.fecha} ${s.hora || ''})</span><br/>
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

// --- 10. AGENDA CON CALENDARIO, "HECHO HOY" (CON HORA), DIARIO Y LIBROS ---
function mostrarSubDiario(cual) {
  ['agenda', 'hecho', 'diario', 'bib', 'turnos', 'privado', 'intimo'].forEach(p => {
    const el = document.getElementById(`panel-${p}`);
    const btn = document.getElementById(`sub-${p}`);
    if (el) el.style.display = p === cual ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === cual);
  });
  if (cual === 'agenda') { renderCalendarioAgenda(); renderAgenda(); }
  if (cual === 'hecho') renderResumenDiaCompleto();
  if (cual === 'diario') renderDiario();
  if (cual === 'bib') renderBiblioteca();
  if (cual === 'turnos' && typeof renderTurnosModulo === 'function') renderTurnosModulo();
  if (cual === 'privado' && typeof renderModuloPrivado === 'function') renderModuloPrivado();
  if (cual === 'intimo' && typeof renderIntimoModulo === 'function') renderIntimoModulo();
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
      <div class="item-row" onclick="abrirDetalleAsiento(${s.id})" style="cursor:pointer;">
        <div>
          <span class="badge-blue">${s.hora ? '🕒 ' + s.hora + ' · ' : ''}🏋️ ${s.disciplina}</span>
          <div style="margin-top:0.25rem;"><strong>${s.nombre}</strong></div>
          <small class="muted">${s.minutos} min ${s.volumen ? '· ' + Math.round(s.volumen) + ' kg' : ''} ${s.notas ? '· ' + s.notas : ''}</small>
        </div>
        <button class="btn-ghost-sm" onclick="event.stopPropagation(); borrarAsientoSesion(${s.id})" title="Borrar asiento">🗑</button>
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

// --- 11. PÍLDORAS, INFORME, VOZ Y CARRUSELES PC ---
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
  registrarActividadDiaria({
    disciplina: 'Píldora Rápida',
    subtipo: 'Descanso activo',
    nombre: `${reps} ${nombre}`,
    minutos: min,
    musculos: { 'Pierna Anterior': 1 },
    notas: 'Descanso activo'
  });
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
  const totalVol = db.sesiones.filter(s => s.disciplina === 'Hipertrofia').reduce((a, s) => a + (Number(s.volumen) || 0), 0);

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
    <div class="item-row" onclick="abrirDetalleAsiento(${s.id})" style="cursor:pointer;">
      <div><strong>${s.nombre}</strong> <span class="muted">(${s.disciplina})</span><br/><small class="muted">${s.fecha} ${s.hora || ''} · ${s.minutos} min ${s.volumen ? '· ' + Math.round(s.volumen) + ' kg' : ''}</small></div>
      <button class="btn-ghost-sm" onclick="event.stopPropagation(); borrarAsientoSesion(${s.id})" title="Borrar asiento">🗑</button>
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
- Clases BJJ Zfight Dénia registradas: ${(db.bjjData?.diario || []).length}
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

// INICIALIZACIÓN AL CARGAR LA PÁGINA
aplicarTema();
poblarSelectoresGrupos();
renderInicio();
activarCarruseles();
sincronizarDesdeNube(false);
