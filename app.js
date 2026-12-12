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

// Catálogo, Ficha y Ejercicio Suelto en Vivo
let filtroGrupoActivo = 'Todos';
let ejercicioSeleccionadoId = null;
let soloVivo = null;
let soloClockInt = null;
let soloSeconds = 0;
let soloCdInt = null;
let soloCdRestante = 45;
let soloCdCorriendo = false;

// Biblioteca Open-Source en caché de sesión
let biblioOnlineCache = [];
let biblioOnlineCargada = false;

// Disciplinas, Facial, Intervalos, Respiración, Wim Hof, Apnea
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
let lastBreathPhaseKey = '';
let breathLastSecElapsed = 0;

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

function fmtHorasMin(minutos) {
  const m = Math.max(0, Math.round(minutos || 0));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h > 0 ? `${h}h ${rem}m` : `${rem} min`;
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
  if (vistaActual === 'ejercicio-detalle' && ejercicioSeleccionadoId) abrirDetalleEjercicio(ejercicioSeleccionadoId);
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
  const navKey = (vista === 'ejercicio-detalle' || vista === 'ejercicio-vivo') ? 'catalogo-ejercicios' : vista;
  const navBtn = document.getElementById(`nav-${navKey}`);
  if (navBtn) navBtn.classList.add('active');

  if (vista === 'inicio') renderInicio();
  if (vista === 'respiracion') { dibujarGraficoLinea(0); actualizarVistaPB(); }
  if (vista === 'diario') { renderCalendarioAgenda(); renderAgenda(); renderResumenDiaCompleto(); renderDiario(); renderBiblioteca(); }
  if (vista === 'informe') renderInforme();
  window.scrollTo(0, 0);
}

function renderInicio() {
  const db = cargarDB();
  const hoy = hoyISO();
  const sesHoy = db.sesiones.filter(s => s.fecha === hoy);
  const minHoy = sesHoy.reduce((a, s) => a + (Number(s.minutos) || 0), 0);
  const volHoy = sesHoy.reduce((a, s) => a + (Number(s.volumen) || 0), 0);
  const seriesHoy = sesHoy.reduce((a, s) => a + (Number(s.seriesTotal) || (Array.isArray(s.seriesDetalle) ? s.seriesDetalle.length : 1)), 0);

  document.getElementById('hero-stats').innerHTML = `
    <div><strong>${sesHoy.length}</strong><span>Ejerc. Hoy</span></div>
    <div><strong>${seriesHoy}</strong><span>Series Hoy</span></div>
    <div><strong>${minHoy}m</strong><span>Tiempo Hoy</span></div>
    <div><strong>${volHoy > 1000 ? (volHoy / 1000).toFixed(1) + 'K' : Math.round(volHoy)}</strong><span>Kg Hoy</span></div>
  `;
}

// ==========================================
// PANTALLA EJERCICIOS (DISEÑO TARJETAS, LUPA, FILTRO, GRUPOS)
// ==========================================
function abrirCatalogoEjercicios() {
  poblarSelectoresGrupos();
  navegar('catalogo-ejercicios');
  renderCatalogoEjercicios();
  renderGruposMusculares();
}

function toggleBuscadorEjercicios() {
  const bar = document.getElementById('cat-search-bar');
  const visible = bar.style.display === 'flex';
  bar.style.display = visible ? 'none' : 'flex';
  if (!visible) document.getElementById('cat-buscar').focus();
  else limpiarBuscadorEjercicios();
}

function limpiarBuscadorEjercicios() {
  document.getElementById('cat-buscar').value = '';
  renderCatalogoEjercicios();
}

function togglePanelFiltroGrupos() {
  const p = document.getElementById('cat-chips-panel');
  p.style.display = p.style.display === 'block' ? 'none' : 'block';
  document.getElementById('cat-panel-grupos').style.display = 'none';
  renderChipsFiltroGrupos();
}

function togglePanelGestionGrupos() {
  const p = document.getElementById('cat-panel-grupos');
  p.style.display = p.style.display === 'block' ? 'none' : 'block';
  document.getElementById('cat-chips-panel').style.display = 'none';
  renderGruposMusculares();
}

function renderChipsFiltroGrupos() {
  const db = cargarDB();
  const grupos = ['Todos', ...(db.gruposMusculares || DEFAULT_GRUPOS)];
  document.getElementById('cat-chips-list').innerHTML = grupos.map(g => `
    <button type="button" class="chip-filter ${filtroGrupoActivo === g ? 'active' : ''}" onclick="seleccionarFiltroGrupo('${g.replace(/'/g, "\\'")}')">${g}</button>
  `).join('');
}

function seleccionarFiltroGrupo(g) {
  filtroGrupoActivo = g;
  document.getElementById('cat-chips-panel').style.display = 'none';
  renderCatalogoEjercicios();
}

function renderGruposMusculares() {
  const db = cargarDB();
  const grupos = db.gruposMusculares || [];
  document.getElementById('grupos-lista').innerHTML = grupos.map((g, idx) => `
    <div class="item-row">
      <strong>${g}</strong>
      <div style="display:flex; gap:0.35rem;">
        <button class="btn-ghost-sm" onclick="editarGrupoMuscular(${idx})">✎</button>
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
  if (filtroGrupoActivo === actual) filtroGrupoActivo = limpio;
  guardarDB(db);
  poblarSelectoresGrupos();
  renderGruposMusculares();
  renderCatalogoEjercicios();
}

function eliminarGrupoMuscular(idx) {
  const db = cargarDB();
  if (db.gruposMusculares.length <= 1) return alert('Debe quedar al menos un grupo.');
  if (!confirm(`¿Eliminar el grupo "${db.gruposMusculares[idx]}"?`)) return;
  if (filtroGrupoActivo === db.gruposMusculares[idx]) filtroGrupoActivo = 'Todos';
  db.gruposMusculares.splice(idx, 1);
  guardarDB(db);
  poblarSelectoresGrupos();
  renderGruposMusculares();
  renderCatalogoEjercicios();
}

function construirTarjetaEjercicioHTML(e) {
  const thumb = e.img1
    ? `<img src="${e.img1}" alt="${e.nombre}" loading="lazy" />`
    : obtenerIniciales(e.nombre);
  const sub = [e.musculoPrincipal, e.musculo !== e.musculoPrincipal ? e.musculo : ''].filter(Boolean).join(' · ');
  const badges = (e.porLado ? ' · Izq/Der' : '') + (e.modo === 'tiempo' ? ' · ⏱' : '');
  return `
    <div class="ej-card-clean" onclick="abrirDetalleEjercicio('${e.id}')">
      <div class="ej-thumb-sq">${thumb}</div>
      <div class="ej-card-info">
        <div class="ej-card-title">${e.nombre}</div>
        <div class="ej-card-sub">${sub || e.disciplina}${badges}</div>
      </div>
    </div>`;
}

function renderCatalogoEjercicios() {
  const db = cargarDB();
  const q = document.getElementById('cat-buscar')?.value || '';

  const filtrados = db.catalogoEjercicios.filter(e => {
    const textoTotal = `${e.nombre} ${e.musculo || ''} ${e.musculoPrincipal || ''} ${e.equipo || ''} ${e.disciplina || ''} ${e.notas || ''}`;
    const okBusca = coincideBusqueda(textoTotal, q);
    const okGrupo = filtroGrupoActivo === 'Todos' || normalizarTexto(e.musculo) === normalizarTexto(filtroGrupoActivo) || coincideBusqueda(e.musculoPrincipal, filtroGrupoActivo);
    return okBusca && okGrupo;
  });

  document.getElementById('cat-filtro-texto').textContent = `${filtroGrupoActivo} (${filtrados.length})`;

  // Recientes: los últimos 4 ejercicios realizados que estén en filtrados
  const nombresRecientes = [];
  db.sesiones.forEach(s => {
    const idBusq = s.ejercicioId;
    const ej = filtrados.find(x => (idBusq && x.id === idBusq) || normalizarTexto(x.nombre) === normalizarTexto(s.nombre));
    if (ej && !nombresRecientes.some(r => r.id === ej.id) && nombresRecientes.length < 4) {
      nombresRecientes.push(ej);
    }
  });

  const recWrap = document.getElementById('catalogo-recientes-wrap');
  if (nombresRecientes.length > 0 && !q) {
    recWrap.style.display = 'block';
    document.getElementById('catalogo-recientes').innerHTML = nombresRecientes.map(construirTarjetaEjercicioHTML).join('');
  } else {
    recWrap.style.display = 'none';
  }

  document.getElementById('catalogo-todos-label').textContent = q
    ? `RESULTADOS PARA "${q.toUpperCase()}" (${filtrados.length})`
    : (filtroGrupoActivo === 'Todos' ? `TODOS (${filtrados.length})` : `${filtroGrupoActivo.toUpperCase()} (${filtrados.length})`);

  document.getElementById('catalogo-lista').innerHTML = filtrados.length
    ? filtrados.map(construirTarjetaEjercicioHTML).join('')
    : `<div class="empty-state-center"><h3>Sin coincidencias</h3><p>No hay ejercicios con ese criterio. Pulsa <strong>+</strong> o busca en <strong>🌐 Biblioteca GIFs</strong>.</p></div>`;
}

// ==========================================
// FICHA DETALLE DE EJERCICIO (INSTRUCCIONES + REGISTROS / PR / PROGRESIÓN)
// ==========================================
function abrirDetalleEjercicio(id) {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  if (!ej) return abrirCatalogoEjercicios();
  ejercicioSeleccionadoId = id;

  // Media box (1 o 2 imágenes o iniciales grandes)
  const mediaBox = document.getElementById('det-media-box');
  if (ej.img1 && ej.img2) {
    mediaBox.className = 'det-media-frame two-imgs';
    mediaBox.innerHTML = `<img src="${ej.img1}" alt="Inicio" /><img src="${ej.img2}" alt="Ejecución" />`;
  } else if (ej.img1 || ej.img2) {
    mediaBox.className = 'det-media-frame';
    mediaBox.innerHTML = `<img src="${ej.img1 || ej.img2}" alt="${ej.nombre}" />`;
  } else {
    mediaBox.className = 'det-media-frame';
    mediaBox.innerHTML = `<div style="text-align:center; padding:1rem;"><div style="font-size:2.6rem; font-weight:900; color:var(--primary);">${obtenerIniciales(ej.nombre)}</div><small class="muted">Sin imagen · Pulsa ✎ Editar para añadir 2 fotos o un GIF</small></div>`;
  }

  document.getElementById('det-titulo').textContent = ej.nombre;
  document.getElementById('det-nota-rapida').value = ej.notas || '';
  document.getElementById('det-grupo').textContent = ej.musculo || '-';
  document.getElementById('det-musculo-principal').textContent = ej.musculoPrincipal || ej.musculo || '-';
  document.getElementById('det-equipo').textContent = (ej.equipo || 'Peso corporal') + (ej.porLado ? ' · Por lado (Izq/Der)' : '');

  // Guía estructurada: PREPARACIÓN, EJECUCIÓN, CONSEJOS CLAVE
  const bloques = [];
  if (ej.preparacion && ej.preparacion.trim()) {
    bloques.push(`<h4>PREPARACIÓN</h4><p>${ej.preparacion.trim()}</p>`);
  }
  if (ej.ejecucion && ej.ejecucion.trim()) {
    const pasos = ej.ejecucion.split('\n').map(l => l.replace(/^\d+[\.\)\-]\s*/, '').trim()).filter(Boolean);
    bloques.push(`<h4>EJECUCIÓN</h4><ol>${pasos.map(p => `<li>${p}</li>`).join('')}</ol>`);
  }
  if (ej.consejos && ej.consejos.trim()) {
    const tips = ej.consejos.split('\n').map(l => l.replace(/^\d+[\.\)\-]\s*/, '').trim()).filter(Boolean);
    bloques.push(`<h4>CONSEJOS CLAVE</h4><ol>${tips.map(t => `<li>${t}</li>`).join('')}</ol>`);
  }
  if (!bloques.length) {
    bloques.push(`<p class="muted">Aún no hay instrucciones redactadas. Pulsa <strong>✎ Editar</strong> arriba para añadir Preparación, Ejecución y Consejos Clave.</p>`);
  }
  document.getElementById('det-guia-bloques').innerHTML = bloques.join('');

  cambiarTabDetalleEj('inst');
  renderRegistrosEjercicio(ej);
  navegar('ejercicio-detalle');
}

function cambiarTabDetalleEj(tab) {
  document.getElementById('det-panel-inst').style.display = tab === 'inst' ? 'block' : 'none';
  document.getElementById('det-panel-reg').style.display = tab === 'reg' ? 'block' : 'none';
  document.getElementById('det-tab-inst').classList.toggle('active', tab === 'inst');
  document.getElementById('det-tab-reg').classList.toggle('active', tab === 'reg');
}

function guardarNotaRapidaEjercicio() {
  if (!ejercicioSeleccionadoId) return;
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === ejercicioSeleccionadoId);
  if (!ej) return;
  ej.notas = document.getElementById('det-nota-rapida').value.trim();
  guardarDB(db);
}

function eliminarEjercicioActual() {
  if (!ejercicioSeleccionadoId) return;
  if (!confirm('¿Eliminar este ejercicio del catálogo?')) return;
  const db = cargarDB();
  db.catalogoEjercicios = db.catalogoEjercicios.filter(x => x.id !== ejercicioSeleccionadoId);
  guardarDB(db);
  ejercicioSeleccionadoId = null;
  abrirCatalogoEjercicios();
}

function obtenerHistorialEjercicio(db, ej) {
  const targetNorm = normalizarTexto(ej.nombre);
  return db.sesiones.filter(s =>
    (s.ejercicioId && s.ejercicioId === ej.id) ||
    normalizarTexto(s.nombre) === targetNorm
  );
}

function renderRegistrosEjercicio(ej) {
  const db = cargarDB();
  const cont = document.getElementById('det-registros-contenido');
  const registros = obtenerHistorialEjercicio(db, ej);

  if (!registros.length) {
    cont.innerHTML = `
      <div class="empty-state-center">
        <h3>Sin historial de entrenamientos</h3>
        <p>Aquí se muestran tus entrenamientos completados, tu mejor marca (PR) y tu progresión.</p>
      </div>`;
    return;
  }

  // Calcular mejor marca (PR)
  let mejorPeso = 0, mejorReps = 0, mejorSeg = 0, fechaPR = registros[0].fecha;
  registros.forEach(r => {
    const sets = Array.isArray(r.seriesDetalle) ? r.seriesDetalle : [];
    const maxP = sets.length ? Math.max(...sets.map(x => Number(x.peso) || 0)) : (Number(r.mejorPeso) || 0);
    const maxR = sets.length ? Math.max(...sets.map(x => Number(x.reps) || 0)) : (Number(r.mejorReps) || 0);
    if (ej.modo === 'tiempo') {
      if (maxR >= mejorSeg) { mejorSeg = maxR; fechaPR = r.fecha; }
    } else {
      if (maxP > mejorPeso || (maxP === mejorPeso && maxR > mejorReps)) {
        mejorPeso = maxP;
        mejorReps = maxR;
        fechaPR = r.fecha;
      }
    }
  });

  // Gráfica de progresión (orden cronológico antiguo -> reciente)
  const crono = [...registros].reverse();
  const valores = crono.map(r => {
    const sets = Array.isArray(r.seriesDetalle) ? r.seriesDetalle : [];
    if (ej.modo === 'tiempo') return sets.length ? Math.max(...sets.map(x => Number(x.reps) || 0)) : (Number(r.mejorReps) || 0);
    const mp = sets.length ? Math.max(...sets.map(x => Number(x.peso) || 0)) : (Number(r.mejorPeso) || 0);
    return mp > 0 ? mp : (sets.length ? Math.max(...sets.map(x => Number(x.reps) || 0)) : 1);
  });

  let chartSvg = '';
  if (valores.length >= 2) {
    const minV = Math.min(...valores) * 0.9;
    const maxV = Math.max(...valores) * 1.1 || 10;
    const pts = valores.map((v, i) => {
      const x = 18 + (i / (valores.length - 1)) * 264;
      const y = 72 - ((v - minV) / Math.max(1, maxV - minV)) * 56;
      return `${x},${y}`;
    }).join(' ');
    chartSvg = `
      <div class="card" style="padding:0.85rem; margin-bottom:0.9rem;">
        <div class="flex-between mb-1"><strong style="font-size:0.85rem;">📈 Progresión (${ej.modo === 'tiempo' ? 'Segundos' : 'Mejor carga / reps'})</strong><span class="muted">${crono.length} sesiones</span></div>
        <svg viewBox="0 0 300 85" width="100%" height="85">
          <polyline fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${pts}" />
          ${valores.map((v, i) => {
            const x = 18 + (i / (valores.length - 1)) * 264;
            const y = 72 - ((v - minV) / Math.max(1, maxV - minV)) * 56;
            return `<circle cx="${x}" cy="${y}" r="4" fill="#1d4ed8" />`;
          }).join('')}
        </svg>
      </div>`;
  }

  const prHtml = ej.modo === 'tiempo'
    ? `
      <div class="pr-banner">
        <div class="flex-between"><strong>🏆 MEJOR MARCA (PR)</strong><span class="badge-pill">Realizado ${registros.length} ${registros.length === 1 ? 'vez' : 'veces'}</span></div>
        <div class="pr-grid">
          <div class="pr-cell"><strong>${fmtMMSS(mejorSeg)}</strong><small>Mejor tiempo</small></div>
          <div class="pr-cell"><strong>${registros.length}</strong><small>Veces hecho</small></div>
          <div class="pr-cell"><strong>${fechaPR}</strong><small>Fecha PR</small></div>
        </div>
      </div>`
    : `
      <div class="pr-banner">
        <div class="flex-between"><strong>🏆 MEJOR MARCA (PR)</strong><span class="badge-pill">Realizado ${registros.length} ${registros.length === 1 ? 'vez' : 'veces'}</span></div>
        <div class="pr-grid">
          <div class="pr-cell"><strong>${mejorPeso} kg</strong><small>Mejor peso</small></div>
          <div class="pr-cell"><strong>${mejorReps} reps</strong><small>Repeticiones</small></div>
          <div class="pr-cell"><strong>${fechaPR}</strong><small>Fecha PR</small></div>
        </div>
      </div>`;

  // Lista con cálculo de progresión respecto a la sesión anterior
  const listaHtml = registros.map((r, idx) => {
    const sets = Array.isArray(r.seriesDetalle) ? r.seriesDetalle : [];
    const prev = registros[idx + 1];
    let badgeProg = '';
    if (prev) {
      const pAct = sets.length ? Math.max(...sets.map(x => Number(x.peso) || 0)) : (Number(r.mejorPeso) || 0);
      const pPrev = Array.isArray(prev.seriesDetalle) && prev.seriesDetalle.length ? Math.max(...prev.seriesDetalle.map(x => Number(x.peso) || 0)) : (Number(prev.mejorPeso) || 0);
      const rAct = sets.length ? Math.max(...sets.map(x => Number(x.reps) || 0)) : (Number(r.mejorReps) || 0);
      const rPrev = Array.isArray(prev.seriesDetalle) && prev.seriesDetalle.length ? Math.max(...prev.seriesDetalle.map(x => Number(x.reps) || 0)) : (Number(prev.mejorReps) || 0);
      if (ej.modo === 'tiempo' && rAct > rPrev) badgeProg = `<span class="prog-badge">+${rAct - rPrev}s</span>`;
      else if (pAct > pPrev) badgeProg = `<span class="prog-badge">+${(pAct - pPrev).toFixed(1).replace('.0', '')} kg</span>`;
      else if (pAct === pPrev && rAct > rPrev) badgeProg = `<span class="prog-badge">+${rAct - rPrev} reps</span>`;
    }

    const detalleSeries = sets.length
      ? sets.map((s, si) => `${s.lado ? `[${s.lado}] ` : `#${si + 1}: `}${ej.modo === 'tiempo' ? fmtMMSS(s.reps) : `${s.peso}kg×${s.reps}`}`).join(' · ')
      : (r.notas || `${r.minutos || 1} min`);

    return `
      <div class="item-row">
        <div style="flex:1;">
          <strong>${r.fecha}</strong> ${badgeProg}
          <div class="muted" style="margin-top:0.2rem;">${sets.length ? sets.length + ' series · ' : ''}${detalleSeries}</div>
          ${r.notaUsuario ? `<small class="muted">📝 ${r.notaUsuario}</small>` : ''}
        </div>
        <button class="btn-ghost-sm" onclick="borrarAsientoSesion(${r.id})" title="Borrar registro">🗑</button>
      </div>`;
  }).join('');

  cont.innerHTML = `${prHtml}${chartSvg}<div class="list-stack">${listaHtml}</div>`;
}

// ==========================================
// REALIZAR EJERCICIO SUELTO EN VIVO (CON INTERRUPTOR IZQ/DER Y MODO TIEMPO)
// ==========================================
function iniciarEjercicioSueltoVivo() {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === ejercicioSeleccionadoId);
  if (!ej) return;

  // Buscar última marca de este ejercicio para precargar peso/reps
  const hist = obtenerHistorialEjercicio(db, ej);
  let ultPeso = 0, ultReps = ej.modo === 'tiempo' ? 45 : 10;
  if (hist.length && Array.isArray(hist[0].seriesDetalle) && hist[0].seriesDetalle.length) {
    ultPeso = Number(hist[0].seriesDetalle[0].peso) || 0;
    ultReps = Number(hist[0].seriesDetalle[0].reps) || ultReps;
  }

  const porLado = Boolean(ej.porLado);
  const seriesInit = porLado
    ? [
        { num: 1, lado: 'IZQ', peso: ultPeso, reps: ultReps, done: false },
        { num: 1, lado: 'DER', peso: ultPeso, reps: ultReps, done: false }
      ]
    : [{ num: 1, lado: null, peso: ultPeso, reps: ultReps, done: false }];

  soloVivo = { ej, porLado, series: seriesInit };

  document.getElementById('solo-ej-nombre').textContent = ej.nombre;
  document.getElementById('solo-toggle-lado').checked = porLado;
  document.getElementById('solo-nota-sesion').value = '';

  // Bloque tiempo si el ejercicio es por tiempo
  const boxTiempo = document.getElementById('solo-tiempo-box');
  if (ej.modo === 'tiempo') {
    boxTiempo.style.display = 'block';
    document.getElementById('solo-obj-min').value = Math.floor(ultReps / 60);
    document.getElementById('solo-obj-seg').value = ultReps % 60;
    sincronizarObjetivoTiempoSolo();
  } else {
    boxTiempo.style.display = 'none';
  }

  // Arrancar cronómetro general del ejercicio
  soloSeconds = 0;
  document.getElementById('solo-stopwatch').textContent = '00:00';
  clearInterval(soloClockInt);
  soloClockInt = setInterval(() => {
    soloSeconds++;
    document.getElementById('solo-stopwatch').textContent = fmtMMSS(soloSeconds);
  }, 1000);

  renderSeriesSoloVivo();
  navegar('ejercicio-vivo');
}

function sincronizarObjetivoTiempoSolo() {
  clearInterval(soloCdInt);
  soloCdCorriendo = false;
  const m = Number(document.getElementById('solo-obj-min').value) || 0;
  const s = Number(document.getElementById('solo-obj-seg').value) || 0;
  soloCdRestante = Math.max(1, m * 60 + s);
  document.getElementById('solo-cd-display').textContent = fmtMMSS(soloCdRestante);
  document.getElementById('solo-cd-estado').textContent = 'Listo para iniciar';
  document.getElementById('btn-solo-cd').textContent = '▶ Iniciar tiempo';
  if (soloVivo && soloVivo.ej.modo === 'tiempo') {
    soloVivo.series.forEach(sr => { if (!sr.done) sr.reps = soloCdRestante; });
    renderSeriesSoloVivo();
  }
}

function toggleCuentaAtrasSolo() {
  if (soloCdCorriendo) {
    clearInterval(soloCdInt);
    soloCdCorriendo = false;
    document.getElementById('btn-solo-cd').textContent = '▶ Reanudar';
    return;
  }
  soloCdCorriendo = true;
  document.getElementById('btn-solo-cd').textContent = '⏸ Pausar';
  document.getElementById('solo-cd-estado').textContent = '🔥 En marcha...';
  soloCdInt = setInterval(() => {
    soloCdRestante--;
    document.getElementById('solo-cd-display').textContent = fmtMMSS(soloCdRestante);
    if (soloCdRestante <= 0) {
      clearInterval(soloCdInt);
      soloCdCorriendo = false;
      beep(880, 0.35);
      document.getElementById('solo-cd-estado').textContent = '✅ ¡Serie completada!';
      document.getElementById('btn-solo-cd').textContent = '▶ Iniciar tiempo';
      // Marcar automáticamente la primera serie sin completar
      if (soloVivo) {
        const pend = soloVivo.series.find(x => !x.done);
        if (pend) { pend.done = true; renderSeriesSoloVivo(); }
      }
    }
  }, 1000);
}

function resetCuentaAtrasSolo() { sincronizarObjetivoTiempoSolo(); }

function togglePorLadoEnVivo(activado) {
  if (!soloVivo) return;
  soloVivo.porLado = activado;
  if (activado) {
    const nuevas = [];
    soloVivo.series.forEach((s, idx) => {
      if (s.lado) {
        nuevas.push(s);
      } else {
        nuevas.push({ num: idx + 1, lado: 'IZQ', peso: s.peso, reps: s.reps, done: s.done });
        nuevas.push({ num: idx + 1, lado: 'DER', peso: s.peso, reps: s.reps, done: false });
      }
    });
    soloVivo.series = nuevas;
  } else {
    const colapsadas = [];
    soloVivo.series.forEach(s => {
      if (!s.lado || s.lado === 'IZQ') {
        colapsadas.push({ num: colapsadas.length + 1, lado: null, peso: s.peso, reps: s.reps, done: s.done });
      }
    });
    soloVivo.series = colapsadas.length ? colapsadas : [{ num: 1, lado: null, peso: 0, reps: 10, done: false }];
  }
  renderSeriesSoloVivo();
}

function anadirSerieSuelta() {
  if (!soloVivo) return;
  const ult = soloVivo.series[soloVivo.series.length - 1] || { peso: 0, reps: soloVivo.ej.modo === 'tiempo' ? 45 : 10 };
  if (soloVivo.porLado) {
    const nextNum = Math.floor(soloVivo.series.length / 2) + 1;
    soloVivo.series.push({ num: nextNum, lado: 'IZQ', peso: ult.peso, reps: ult.reps, done: false });
    soloVivo.series.push({ num: nextNum, lado: 'DER', peso: ult.peso, reps: ult.reps, done: false });
  } else {
    soloVivo.series.push({ num: soloVivo.series.length + 1, lado: null, peso: ult.peso, reps: ult.reps, done: false });
  }
  renderSeriesSoloVivo();
}

function toggleCheckSerieSuelta(idx) {
  soloVivo.series[idx].done = !soloVivo.series[idx].done;
  if (soloVivo.series[idx].done) beep(660, 0.1);
  renderSeriesSoloVivo();
}

function actualizarCampoSerieSuelta(idx, campo, val) {
  soloVivo.series[idx][campo] = Number(val) || 0;
}

function eliminarSerieSuelta(idx) {
  if (soloVivo.series.length <= 1) return;
  soloVivo.series.splice(idx, 1);
  renderSeriesSoloVivo();
}

function renderSeriesSoloVivo() {
  if (!soloVivo) return;
  const esTiempo = soloVivo.ej.modo === 'tiempo';
  const hechas = soloVivo.series.filter(s => s.done).length;
  document.getElementById('solo-series-resumen').textContent = `${hechas}/${soloVivo.series.length} hechas`;

  document.getElementById('solo-series-list').innerHTML = soloVivo.series.map((s, idx) => {
    const tagLado = s.lado
      ? `<span class="lado-badge ${s.lado === 'IZQ' ? 'lado-izq' : 'lado-der'}">${s.num}·${s.lado}</span>`
      : `<strong>#${idx + 1}</strong>`;
    return `
      <div class="set-row ${s.done ? 'done' : ''}">
        <button class="set-check" onclick="toggleCheckSerieSuelta(${idx})">${s.done ? '✓' : ''}</button>
        ${tagLado}
        <div class="set-input-wrap">
          <input type="number" step="0.5" value="${s.peso}" onchange="actualizarCampoSerieSuelta(${idx},'peso',this.value)" />
          <span>KG</span>
        </div>
        <div class="set-input-wrap">
          <input type="number" value="${s.reps}" onchange="actualizarCampoSerieSuelta(${idx},'reps',this.value)" />
          <span>${esTiempo ? 'SEG' : 'REPS'}</span>
        </div>
        <button class="btn-del-set" onclick="eliminarSerieSuelta(${idx})" title="Quitar serie">✕</button>
      </div>`;
  }).join('');
}

function cancelarEjercicioSueltoVivo() {
  if (!confirm('¿Cancelar sin guardar este ejercicio?')) return;
  clearInterval(soloClockInt);
  clearInterval(soloCdInt);
  detenerTimerDescanso();
  abrirDetalleEjercicio(ejercicioSeleccionadoId);
}

function finalizarEjercicioSueltoVivo() {
  clearInterval(soloClockInt);
  clearInterval(soloCdInt);
  detenerTimerDescanso();

  if (!soloVivo) return;
  let hechas = soloVivo.series.filter(s => s.done);
  // Si el usuario no marcó ningún check pero pulsó finalizar, guardamos las series rellenadas
  if (!hechas.length) {
    hechas = soloVivo.series.map(s => ({ ...s, done: true }));
  }

  const esTiempo = soloVivo.ej.modo === 'tiempo';
  const volTotal = esTiempo ? 0 : hechas.reduce((acc, s) => acc + ((Number(s.peso) || 0) * (Number(s.reps) || 0)), 0);
  const mejorPeso = Math.max(0, ...hechas.map(s => Number(s.peso) || 0));
  const mejorReps = Math.max(0, ...hechas.map(s => Number(s.reps) || 0));
  const notaU = document.getElementById('solo-nota-sesion').value.trim();

  const db = cargarDB();
  // Guardar preferencia de porLado en el ejercicio
  const ejRef = db.catalogoEjercicios.find(x => x.id === soloVivo.ej.id);
  if (ejRef) ejRef.porLado = soloVivo.porLado;

  db.sesiones.unshift({
    id: Date.now(),
    fecha: hoyISO(),
    ejercicioId: soloVivo.ej.id,
    disciplina: soloVivo.ej.disciplina || 'Ejercicio',
    nombre: soloVivo.ej.nombre,
    minutos: Math.max(1, Math.round(soloSeconds / 60)),
    duracionSeg: soloSeconds,
    volumen: volTotal,
    seriesTotal: hechas.length,
    seriesDetalle: hechas,
    mejorPeso,
    mejorReps,
    porLado: soloVivo.porLado,
    musculos: { [soloVivo.ej.musculo]: hechas.length },
    notaUsuario: notaU,
    notas: `${hechas.length} series · ${esTiempo ? 'Máx ' + fmtMMSS(mejorReps) : mejorPeso + 'kg × ' + mejorReps + ' reps'}${soloVivo.porLado ? ' (Izq/Der)' : ''}${notaU ? ' · ' + notaU : ''}`
  });

  guardarDB(db);
  beep(820, 0.22);
  renderInicio();
  abrirDetalleEjercicio(soloVivo.ej.id);
  cambiarTabDetalleEj('reg');
}

// ==========================================
// CREAR / EDITAR EJERCICIO (2 IMÁGENES + ROTAR 90°)
// ==========================================
function procesarImagenCanvas(src, grados = 0, maxW = 540) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const rad = (grados * Math.PI) / 180;
      const rot90 = Math.abs(grados % 180) === 90;
      let w = img.width, h = img.height;
      if (Math.max(w, h) > maxW) {
        const sc = maxW / Math.max(w, h);
        w = Math.round(w * sc); h = Math.round(h * sc);
      }
      const canvas = document.createElement('canvas');
      canvas.width = rot90 ? h : w;
      canvas.height = rot90 ? w : h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.76));
    };
    img.onerror = reject;
    img.src = src;
  });
}

function cargarImagenEjercicio(event, num) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const comp = await procesarImagenCanvas(e.target.result, 0);
      document.getElementById(`cat-ej-img${num}`).value = comp;
      actualizarPreviewImgs();
    } catch {}
  };
  reader.readAsDataURL(file);
}

async function rotarImagenEditor(num) {
  const input = document.getElementById(`cat-ej-img${num}`);
  const src = input.value.trim();
  if (!src) return;
  try {
    input.value = await procesarImagenCanvas(src, 90);
    actualizarPreviewImgs();
  } catch {
    alert('No se pudo rotar esa URL externa por restricciones del servidor. Funciona con todas las fotos subidas desde tu dispositivo.');
  }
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
  document.getElementById('cat-ej-musculo').value = ej ? ej.musculo : (db.gruposMusculares[0] || 'Empuje');
  document.getElementById('cat-ej-principal').value = ej ? (ej.musculoPrincipal || '') : '';
  document.getElementById('cat-ej-equipo').value = ej ? (ej.equipo || '') : 'Peso corporal';
  document.getElementById('cat-ej-disc').value = ej ? ej.disciplina : 'Hipertrofia';
  document.getElementById('cat-ej-modo').value = ej ? ej.modo : 'repeticiones';
  document.getElementById('cat-ej-porlado').checked = ej ? Boolean(ej.porLado) : false;
  document.getElementById('cat-ej-img1').value = ej ? (ej.img1 || '') : '';
  document.getElementById('cat-ej-img2').value = ej ? (ej.img2 || '') : '';
  document.getElementById('cat-ej-prep').value = ej ? (ej.preparacion || '') : '';
  document.getElementById('cat-ej-ejec').value = ej ? (ej.ejecucion || '') : '';
  document.getElementById('cat-ej-cons').value = ej ? (ej.consejos || '') : '';
  document.getElementById('cat-ej-notas').value = ej ? (ej.notas || '') : '';
  actualizarPreviewImgs();
  document.getElementById('modal-ejercicio-cat').style.display = 'flex';
}

function guardarEjercicioCatalogo() {
  const nombre = document.getElementById('cat-ej-nombre').value.trim();
  if (!nombre) return alert('Escribe un nombre para el ejercicio.');
  const editId = document.getElementById('cat-edit-id').value;
  const db = cargarDB();

  const item = normalizarEjercicio({
    id: editId || 'ej-' + Date.now(),
    nombre,
    disciplina: document.getElementById('cat-ej-disc').value,
    musculo: document.getElementById('cat-ej-musculo').value,
    musculoPrincipal: document.getElementById('cat-ej-principal').value.trim() || document.getElementById('cat-ej-musculo').value,
    equipo: document.getElementById('cat-ej-equipo').value.trim() || 'Peso corporal',
    modo: document.getElementById('cat-ej-modo').value,
    porLado: document.getElementById('cat-ej-porlado').checked,
    img1: document.getElementById('cat-ej-img1').value.trim(),
    img2: document.getElementById('cat-ej-img2').value.trim(),
    preparacion: document.getElementById('cat-ej-prep').value.trim(),
    ejecucion: document.getElementById('cat-ej-ejec').value.trim(),
    consejos: document.getElementById('cat-ej-cons').value.trim(),
    notas: document.getElementById('cat-ej-notas').value.trim()
  });

  if (editId) {
    const idx = db.catalogoEjercicios.findIndex(x => x.id === editId);
    if (idx >= 0) db.catalogoEjercicios[idx] = item;
  } else {
    db.catalogoEjercicios.unshift(item);
  }

  guardarDB(db);
  document.getElementById('modal-ejercicio-cat').style.display = 'none';
  if (vistaActual === 'ejercicio-detalle' && editId) abrirDetalleEjercicio(editId);
  else renderCatalogoEjercicios();
}

// ==========================================
// IMPORTADOR BIBLIOTECA OPEN-SOURCE (GIFS EN ESPAÑOL + PACK LOCAL)
// ==========================================
function abrirModalBiblioOnline() {
  document.getElementById('modal-biblio-online').style.display = 'flex';
  if (!biblioOnlineCargada) cargarBiblioOnline(false);
  else filtrarBiblioOnline();
}

async function cargarBiblioOnline(forzar) {
  const est = document.getElementById('bib-online-estado');
  est.textContent = 'Cargando catálogo abierto de ejercicios con GIFs...';

  const locales = PACK_LOCAL_EXTRA.map((e, i) => ({ ...normalizarEjercicio(e), _srcId: 'loc-' + i }));
  let externos = [];

  try {
    // 1. Intento principal: ExerciseGymGifsDB (Español con GIFs)
    const res = await fetch('https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/api/es/exercises.json');
    if (res.ok) {
      const data = await res.json();
      const lista = Array.isArray(data) ? data : (data.exercises || []);
      externos = lista.map((x, idx) => ({
        _srcId: 'gif-' + (x.id || idx),
        nombre: x.name || x.nombre || 'Ejercicio',
        musculo: x.bodyPart || x.target || 'General',
        musculoPrincipal: x.target || x.bodyPart || '',
        equipo: x.equipment || 'Peso corporal',
        disciplina: 'Hipertrofia',
        modo: 'repeticiones',
        porLado: false,
        img1: x.gifUrl || '',
        img2: '',
        preparacion: Array.isArray(x.instructions) && x.instructions[0] ? x.instructions[0] : '',
        ejecucion: Array.isArray(x.instructions) ? x.instructions.slice(1).join('\n') : '',
        consejos: ''
      }));
    }
  } catch {}

  if (!externos.length) {
    try {
      // 2. Respaldo open-source: free-exercise-db (2 imágenes por ejercicio)
      const res2 = await fetch('https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json');
      if (res2.ok) {
        const data2 = await res2.json();
        const imgBase = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
        externos = data2.map((x, idx) => ({
          _srcId: 'fedb-' + idx,
          nombre: x.name,
          musculo: (x.primaryMuscles && x.primaryMuscles[0]) || 'General',
          musculoPrincipal: (x.primaryMuscles || []).join(', '),
          equipo: x.equipment || 'Peso corporal',
          disciplina: 'Hipertrofia',
          modo: 'repeticiones',
          porLado: false,
          img1: x.images && x.images[0] ? imgBase + x.images[0] : '',
          img2: x.images && x.images[1] ? imgBase + x.images[1] : '',
          preparacion: (x.instructions && x.instructions[0]) || '',
          ejecucion: (x.instructions || []).slice(1).join('\n'),
          consejos: ''
        }));
      }
    } catch {}
  }

  biblioOnlineCache = [...locales, ...externos];
  biblioOnlineCargada = true;
  est.textContent = externos.length
    ? `✅ ${biblioOnlineCache.length} ejercicios disponibles (GIFs / 2 fotos open-source + pack personal).`
    : `⚠️ Sin conexión a GitHub CDN. Mostrando ${locales.length} ejercicios del pack local.`;
  filtrarBiblioOnline();
}

function filtrarBiblioOnline() {
  const q = document.getElementById('bib-online-buscar').value;
  const matches = biblioOnlineCache
    .filter(e => coincideBusqueda(`${e.nombre} ${e.musculo} ${e.musculoPrincipal} ${e.equipo}`, q))
    .slice(0, 35);

  document.getElementById('bib-online-lista').innerHTML = matches.length
    ? matches.map(e => `
      <div class="item-row">
        <div style="display:flex; align-items:center; gap:0.7rem; flex:1; min-width:0;">
          <div class="ej-thumb-sq" style="width:48px; height:48px; font-size:0.95rem;">
            ${e.img1 ? `<img src="${e.img1}" alt="" loading="lazy" />` : obtenerIniciales(e.nombre)}
          </div>
          <div style="min-width:0;">
            <strong style="display:block; font-size:0.92rem;">${e.nombre}</strong>
            <small class="muted">${e.musculoPrincipal || e.musculo} · ${e.equipo}</small>
          </div>
        </div>
        <button class="btn-pill" onclick="importarDesdeBiblioOnline('${e._srcId}')">+ Añadir</button>
      </div>`).join('')
    : '<p class="muted">No hay resultados con esa búsqueda.</p>';
}

function importarDesdeBiblioOnline(srcId) {
  const item = biblioOnlineCache.find(x => x._srcId === srcId);
  if (!item) return;
  const db = cargarDB();
  if (db.catalogoEjercicios.some(x => normalizarTexto(x.nombre) === normalizarTexto(item.nombre))) {
    return alert('Ya tienes ese ejercicio en tu lista.');
  }
  const nuevo = normalizarEjercicio({ ...item, id: 'ej-' + Date.now() });
  db.catalogoEjercicios.unshift(nuevo);
  guardarDB(db);
  renderCatalogoEjercicios();
  alert(`✔ "${nuevo.nombre}" añadido a tu lista de ejercicios.`);
}

// ==========================================
// BORRAR ASIENTOS (INDIVIDUAL, DEL DÍA O TODOS)
// ==========================================
function borrarAsientoSesion(id) {
  if (!confirm('¿Borrar este registro?')) return;
  const db = cargarDB();
  db.sesiones = db.sesiones.filter(s => s.id !== id);
  guardarDB(db);
  refrescarVistaActual();
  if (vistaActual === 'disciplina') renderDisciplina();
}

function borrarEjerciciosDelDia() {
  const db = cargarDB();
  const hay = db.sesiones.some(s => s.fecha === fechaAgendaSel);
  if (!hay) return alert('No hay ejercicios registrados en esta fecha.');
  if (!confirm(`¿Borrar todos los ejercicios registrados el ${fechaAgendaSel}?`)) return;
  db.sesiones = db.sesiones.filter(s => s.fecha !== fechaAgendaSel);
  guardarDB(db);
  refrescarVistaActual();
}

function borrarTodosAsientos() {
  if (!confirm('¿Seguro que quieres borrar TODOS los asientos del historial?')) return;
  const db = cargarDB();
  db.sesiones = [];
  guardarDB(db);
  refrescarVistaActual();
}

// ==========================================
// RUTINAS DE HIPERTROFIA Y MODO EN VIVO (CON INTERRUPTOR IZQ/DER)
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
    const porLado = Boolean(ej.porLado || ej.modo === 'unilateral');
    const esquema = ej.modo === 'tiempo' ? `${ej.series} Sets × ${ej.reps} seg` : `${ej.series} Sets × ${ej.reps} Reps`;
    return `
      <div class="item-row">
        <div>
          <strong>${ej.nombre}</strong><br/>
          <small class="muted">${esquema}${porLado ? ' · Por lado (Izq/Der)' : ''}</small>
        </div>
        <span class="badge-blue">${ej.musculo}</span>
      </div>`;
  }).join('');

  navegar('rutina-detalle');
}

function seleccionarRutina(id) { abrirRutinaDetalle(id); }

function duplicarRutinaActual() {
  const db = cargarDB();
  const orig = db.rutinas.find(r => r.id === rutinaActivaId);
  if (!orig) return;
  const copia = JSON.parse(JSON.stringify(orig));
  copia.id = 'rut-' + Date.now();
  copia.nombre = `${orig.nombre} (Copia)`;
  copia.completada = 0;
  copia.kgTotales = 0;
  db.rutinas.push(copia);
  guardarDB(db);
  abrirRutinaDetalle(copia.id);
}

function crearSetsRutina(ej, porLado) {
  const n = Number(ej.series) || 3;
  const arr = [];
  for (let i = 1; i <= n; i++) {
    if (porLado) {
      arr.push({ num: i, lado: 'IZQ', done: false, peso: ej.peso || 0, reps: ej.reps || 10 });
      arr.push({ num: i, lado: 'DER', done: false, peso: ej.peso || 0, reps: ej.reps || 10 });
    } else {
      arr.push({ num: i, lado: null, done: false, peso: ej.peso || 0, reps: ej.reps || 10 });
    }
  }
  return arr;
}

function iniciarEntrenoVivo() {
  const db = cargarDB();
  const rut = db.rutinas.find(r => r.id === rutinaActivaId) || db.rutinas[0];
  entrenoVivo = {
    rutinaId: rut.id,
    nombre: rut.nombre,
    ejercicios: rut.ejercicios.map(e => {
      const porLado = Boolean(e.porLado || e.modo === 'unilateral');
      return { ...e, porLado, sets: crearSetsRutina(e, porLado) };
    })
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

function togglePorLadoRutinaVivo(ei, activado) {
  const ej = entrenoVivo.ejercicios[ei];
  ej.porLado = activado;
  if (activado) {
    const nuevas = [];
    ej.sets.forEach((s, idx) => {
      if (s.lado) nuevas.push(s);
      else {
        nuevas.push({ num: idx + 1, lado: 'IZQ', peso: s.peso, reps: s.reps, done: s.done });
        nuevas.push({ num: idx + 1, lado: 'DER', peso: s.peso, reps: s.reps, done: false });
      }
    });
    ej.sets = nuevas;
  } else {
    const col = [];
    ej.sets.forEach(s => {
      if (!s.lado || s.lado === 'IZQ') col.push({ num: col.length + 1, lado: null, peso: s.peso, reps: s.reps, done: s.done });
    });
    ej.sets = col;
  }
  renderEntrenoVivo();
}

function renderEntrenoVivo() {
  if (!entrenoVivo) return;
  document.getElementById('live-ejercicios-container').innerHTML = entrenoVivo.ejercicios.map((ej, ei) => {
    const hechos = ej.sets.filter(s => s.done).length;
    const uLabel = ej.modo === 'tiempo' ? 'SEG' : 'REPS';
    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div>
            <strong>${ej.nombre}</strong>
            <div class="muted">${hechos}/${ej.sets.length} terminado</div>
          </div>
          <label class="switch-row" style="margin:0; gap:0.4rem;">
            <small class="muted" style="font-weight:700;">Izq/Der</small>
            <span class="toggle-switch" style="transform:scale(0.82);">
              <input type="checkbox" ${ej.porLado ? 'checked' : ''} onchange="togglePorLadoRutinaVivo(${ei}, this.checked)" />
              <span class="toggle-slider"></span>
            </span>
          </label>
        </div>
        <div class="list-stack">
          ${ej.sets.map((s, si) => {
            const tag = s.lado
              ? `<span class="lado-badge ${s.lado === 'IZQ' ? 'lado-izq' : 'lado-der'}">${s.num}·${s.lado}</span>`
              : `<strong>#${si + 1}</strong>`;
            return `
              <div class="set-row ${s.done ? 'done' : ''}">
                <button class="set-check" onclick="toggleSerie(${ei},${si})">${s.done ? '✓' : ''}</button>
                ${tag}
                <div class="set-input-wrap">
                  <input type="number" step="0.5" value="${s.peso}" onchange="actualizarValorSerie(${ei},${si},'peso',this.value)" />
                  <span>KG</span>
                </div>
                <div class="set-input-wrap">
                  <input type="number" value="${s.reps}" onchange="actualizarValorSerie(${ei},${si},'reps',this.value)" />
                  <span>${uLabel}</span>
                </div>
                <button class="btn-del-set" onclick="quitarSerieViva(${ei},${si})">✕</button>
              </div>`;
          }).join('')}
        </div>
        <button class="btn-ghost-sm mt-1" style="width:100%;" onclick="anadirSerieViva(${ei})">+ Añadir serie</button>
      </div>`;
  }).join('');
}

function toggleSerie(ei, si) {
  entrenoVivo.ejercicios[ei].sets[si].done = !entrenoVivo.ejercicios[ei].sets[si].done;
  if (entrenoVivo.ejercicios[ei].sets[si].done) beep(660, 0.1);
  renderEntrenoVivo();
}
function actualizarValorSerie(ei, si, campo, val) { entrenoVivo.ejercicios[ei].sets[si][campo] = Number(val) || 0; }
function quitarSerieViva(ei, si) {
  if (entrenoVivo.ejercicios[ei].sets.length <= 1) return;
  entrenoVivo.ejercicios[ei].sets.splice(si, 1);
  renderEntrenoVivo();
}
function anadirSerieViva(ei) {
  const ej = entrenoVivo.ejercicios[ei];
  const ref = ej.sets[ej.sets.length - 1] || { peso: 0, reps: 10 };
  if (ej.porLado) {
    const n = Math.floor(ej.sets.length / 2) + 1;
    ej.sets.push({ num: n, lado: 'IZQ', done: false, peso: ref.peso, reps: ref.reps });
    ej.sets.push({ num: n, lado: 'DER', done: false, peso: ref.peso, reps: ref.reps });
  } else {
    ej.sets.push({ num: ej.sets.length + 1, lado: null, done: false, peso: ref.peso, reps: ref.reps });
  }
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
  ['rest-timer-bar', 'solo-rest-bar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'flex';
  });
  clearInterval(restTimerInt);
  const pintar = () => {
    ['rest-bar-label', 'solo-rest-label'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = restSeconds > 0 ? `⏳ Descanso: <strong>${fmtMMSS(restSeconds)}</strong>` : `✅ ¡Descanso completado!`;
    });
  };
  pintar();
  restTimerInt = setInterval(() => {
    restSeconds--;
    pintar();
    if (restSeconds <= 0) { clearInterval(restTimerInt); beep(880, 0.35); }
  }, 1000);
}
function ajustarTimerDescanso(delta) { restSeconds += delta; }
function detenerTimerDescanso() {
  clearInterval(restTimerInt);
  ['rest-timer-bar', 'solo-rest-bar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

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
  let totalEjerciciosHechos = 0;
  const hoy = hoyISO();

  // Guardar cada ejercicio completado de la rutina como registro individual (para PR y Contador Diario)
  const minutosPorEj = Math.max(1, Math.round((liveSeconds / 60) / Math.max(1, entrenoVivo.ejercicios.length)));
  entrenoVivo.ejercicios.forEach((ej, idx) => {
    const hechas = ej.sets.filter(s => s.done);
    if (!hechas.length) return;
    totalEjerciciosHechos++;
    const esTiempo = ej.modo === 'tiempo';
    const volEj = esTiempo ? 0 : hechas.reduce((a, s) => a + (Number(s.peso) || 0) * (Number(s.reps) || 0), 0);
    volTotal += volEj;
    const catMatch = db.catalogoEjercicios.find(c => normalizarTexto(c.nombre) === normalizarTexto(ej.nombre));

    db.sesiones.unshift({
      id: Date.now() + idx,
      fecha: hoy,
      ejercicioId: catMatch ? catMatch.id : (ej.id || null),
      disciplina: `Rutina: ${entrenoVivo.nombre}`,
      nombre: ej.nombre,
      minutos: minutosPorEj,
      volumen: volEj,
      seriesTotal: hechas.length,
      seriesDetalle: hechas,
      mejorPeso: Math.max(0, ...hechas.map(s => Number(s.peso) || 0)),
      mejorReps: Math.max(0, ...hechas.map(s => Number(s.reps) || 0)),
      musculos: { [ej.musculo]: hechas.length },
      notas: `${hechas.length} series en ${entrenoVivo.nombre}`
    });
  });

  if (!totalEjerciciosHechos) {
    alert('No marcaste ninguna serie como completada.');
    return abrirRutinaDetalle(rutinaActivaId);
  }

  const rut = db.rutinas.find(r => r.id === entrenoVivo.rutinaId);
  if (rut) {
    rut.completada = (rut.completada || 0) + 1;
    rut.kgTotales = (rut.kgTotales || 0) + volTotal;
  }

  guardarDB(db);
  alert(`¡Rutina guardada! ${totalEjerciciosHechos} ejercicios registrados · Volumen: ${Math.round(volTotal)} kg.`);
  abrirRutinaDetalle(rutinaActivaId);
}

// --- EDITOR DE RUTINAS ---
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
  const matches = db.catalogoEjercicios.filter(e => coincideBusqueda(`${e.nombre} ${e.musculo} ${e.musculoPrincipal}`, q)).slice(0, 12);
  box.innerHTML = matches.map(e => `
    <button type="button" class="coincidencia-chip" onclick="agregarEjercicioPorId('${e.id}')">+ ${e.nombre}</button>
  `).join('');
}

function agregarEjercicioPorId(id) {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === id);
  if (ej) agregarFilaEditor({ id: ej.id, nombre: ej.nombre, musculo: ej.musculo, modo: ej.modo, porLado: ej.porLado, series: 3, reps: ej.modo === 'tiempo' ? 45 : 10, peso: 20 });
}

function agregarFilaEditor(ej = { nombre: '', musculo: 'General', modo: 'repeticiones', porLado: false, series: 3, reps: 10, peso: 0 }) {
  const db = cargarDB();
  const grupos = db.gruposMusculares || DEFAULT_GRUPOS;
  const esPorLado = Boolean(ej.porLado || ej.modo === 'unilateral');
  const div = document.createElement('div');
  div.className = 'card ed-fila';
  div.style.padding = '0.7rem';
  div.innerHTML = `
    <div class="flex-between">
      <input class="ed-n" placeholder="Ejercicio" value="${ej.nombre}" />
      <button type="button" class="btn-ghost-sm" onclick="this.closest('.ed-fila').remove()">✕</button>
    </div>
    <div class="form-grid mt-1" style="margin-bottom:0.4rem;">
      <select class="ed-m">${grupos.map(g => `<option value="${g}" ${ej.musculo === g ? 'selected' : ''}>${g}</option>`).join('')}</select>
      <select class="ed-modo">
        <option value="repeticiones" ${ej.modo !== 'tiempo' ? 'selected' : ''}>Repeticiones</option>
        <option value="tiempo" ${ej.modo === 'tiempo' ? 'selected' : ''}>Por Tiempo (seg)</option>
      </select>
      <input type="number" class="ed-s" value="${ej.series || 3}" placeholder="Series" />
      <input type="number" class="ed-r" value="${ej.reps || 10}" placeholder="Reps/Seg" />
      <input type="number" class="ed-p" value="${ej.peso || 0}" placeholder="Kg" />
    </div>
    <label class="switch-row" style="margin:0;">
      <small class="muted" style="font-weight:700;">Por lado (Izquierda / Derecha)</small>
      <span class="toggle-switch" style="transform:scale(0.8);"><input type="checkbox" class="ed-lado" ${esPorLado ? 'checked' : ''} /><span class="toggle-slider"></span></span>
    </label>`;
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
    porLado: f.querySelector('.ed-lado').checked,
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
  if (dl) dl.innerHTML = db.catalogoEjercicios.map(e => `<option value="${e.nombre}"></option>`).join('');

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
      <strong>${i + 1}. ${e.nombre}</strong><span class="muted">${fmtMMSS(e.seg)}</span>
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
      if (facialEjIdx < facialActual.ejercicios.length - 1) { facialEjIdx++; cargarPasoFacial(); }
      else { clearInterval(facialInt); facialInt = null; alert('¡Rutina facial completada! Valórala abajo para guardarla.'); }
    }
  }, 1000);
}

function repetirEjercicioFacial() { clearInterval(facialInt); facialInt = null; cargarPasoFacial(); toggleTimerFacial(); }

function guardarSesionFacial() {
  if (!facialActual) return;
  const db = cargarDB();
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Yoga y Estilismo Facial',
    nombre: facialActual.titulo, minutos: facialActual.ejercicios.length, volumen: 0, seriesTotal: facialActual.ejercicios.length,
    musculos: { 'Cuello / Facial': facialActual.ejercicios.length },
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
    volumen: modo === 'tiempo' ? 0 : series * reps * peso,
    seriesTotal: series, mejorPeso: peso, mejorReps: reps,
    musculos: { [musculo]: series },
    valoracion: document.getElementById('ej-valoracion').value,
    notas: `${series}x${reps}${peso ? ' · ' + peso + 'kg' : ''} · ${document.getElementById('ej-notas').value.trim()}`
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
// RESPIRACIÓN CON DOBLE RELOJ (FASE INDEPENDIENTE + TOTAL ARRIBA)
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
  document.getElementById('breath-timer-big').innerHTML = `0 <span class="timer-sub">/ ${i} s</span>`;
  dibujarGraficoLinea(0);
}

function dibujarGraficoLinea(progreso = 0) {
  const canvas = document.getElementById('breath-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const tIn = Math.max(0, Number(document.getElementById('r-in')?.value) || 0);
  const tH1 = Math.max(0, Number(document.getElementById('r-hold1')?.value) || 0);
  const tOut = Math.max(0, Number(document.getElementById('r-out')?.value) || 0);
  const tH2 = Math.max(0, Number(document.getElementById('r-hold2')?.value) || 0);

  // Construir puntos dinámicos saltando las fases con duración 0
  const xStart = 35, xEnd = w - 35, yBot = h - 32, yTop = 32;
  const total = Math.max(1, tIn + tH1 + tOut + tH2);
  const span = xEnd - xStart;

  const pts = [{ x: xStart, y: yBot }];
  let xAcc = xStart;
  if (tIn > 0) { xAcc += span * (tIn / total); pts.push({ x: xAcc, y: yTop }); }
  if (tH1 > 0) { xAcc += span * (tH1 / total); pts.push({ x: xAcc, y: yTop }); }
  if (tOut > 0) { xAcc += span * (tOut / total); pts.push({ x: xAcc, y: yBot }); }
  if (tH2 > 0) { xAcc += span * (tH2 / total); pts.push({ x: xAcc, y: yBot }); }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.stroke();

  // Posición exacta de la bola en función del progreso global del ciclo [0..1]
  const posSeg = progreso * total;
  let px = xStart, py = yBot;
  if (posSeg <= tIn && tIn > 0) {
    const f = posSeg / tIn;
    px = xStart + span * (posSeg / total);
    py = yBot - (yBot - yTop) * f;
  } else if (posSeg <= tIn + tH1 && tH1 > 0) {
    px = xStart + span * (posSeg / total);
    py = yTop;
  } else if (posSeg <= tIn + tH1 + tOut && tOut > 0) {
    const f = (posSeg - tIn - tH1) / tOut;
    px = xStart + span * (posSeg / total);
    py = yTop + (yBot - yTop) * f;
  } else {
    px = xStart + span * (posSeg / total);
    py = yBot;
  }

  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function toggleRespiracion() {
  const btn = document.getElementById('btn-breath-start');
  if (breathRunning) {
    cancelAnimationFrame(breathRaf);
    breathRunning = false;
    btn.textContent = '▶ COMENZAR';
    return;
  }

  const tIn = Math.max(0, Number(document.getElementById('r-in').value) || 0);
  const tH1 = Math.max(0, Number(document.getElementById('r-hold1').value) || 0);
  const tOut = Math.max(0, Number(document.getElementById('r-out').value) || 0);
  const tH2 = Math.max(0, Number(document.getElementById('r-hold2').value) || 0);

  const fases = [
    { key: 'in', label: '⬆️ INSPIRAR', dur: tIn, freq: 520 },
    { key: 'h1', label: '➡️ MANTENER AIRE', dur: tH1, freq: 450 },
    { key: 'out', label: '⬇️ ESPIRAR', dur: tOut, freq: 380 },
    { key: 'h2', label: '➡️ MANTENER VACÍO', dur: tH2, freq: 420 }
  ].filter(f => f.dur > 0);

  if (!fases.length) return alert('Configura al menos 1 segundo en Inspirar o Espirar.');
  const ciclo = fases.reduce((a, f) => a + f.dur, 0);

  breathRunning = true;
  breathStartTs = performance.now();
  lastBreathPhaseKey = '';
  breathLastSecElapsed = 0;
  btn.textContent = '⏹ DETENER';

  function loop(now) {
    if (!breathRunning) return;
    const elapsed = (now - breathStartTs) / 1000;
    breathLastSecElapsed = elapsed;
    const pos = elapsed % ciclo;

    let acc = 0;
    let actual = fases[0];
    let segEnFase = 0;
    for (const f of fases) {
      if (pos < acc + f.dur) {
        actual = f;
        segEnFase = pos - acc;
        break;
      }
      acc += f.dur;
    }

    if (actual.key !== lastBreathPhaseKey) {
      beep(actual.freq, 0.09);
      lastBreathPhaseKey = actual.key;
    }

    // Reloj de fase: cuenta 1, 2, ..., dur
    const cuentaFase = Math.min(actual.dur, Math.floor(segEnFase) + 1);
    document.getElementById('breath-phase-label').textContent = actual.label;
    document.getElementById('breath-timer-big').innerHTML = `${cuentaFase} <span class="timer-sub">/ ${actual.dur} s</span>`;
    // Contador total arriba
    document.getElementById('breath-total-pill').textContent = `⏱ Total: ${fmtMMSS(elapsed)}`;

    dibujarGraficoLinea(pos / ciclo);
    breathRaf = requestAnimationFrame(loop);
  }
  breathRaf = requestAnimationFrame(loop);
}

function guardarSesionMente(nombre) {
  const db = cargarDB();
  const mins = Math.max(1, Math.round(breathLastSecElapsed / 60) || 5);
  db.sesiones.unshift({
    id: Date.now(), fecha: hoyISO(), disciplina: 'Respiración y Apnea',
    nombre, minutos: mins, volumen: 0, seriesTotal: 1, musculos: { 'Movilidad / Fascia': 1 },
    notas: `Sesión completada (${fmtMMSS(breathLastSecElapsed || mins * 60)})`
  });
  guardarDB(db);
  alert('Sesión registrada en tu Contador Diario.');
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
// AGENDA, CONTADOR DIARIO (HECHO HOY), DIARIO Y LIBROS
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
    id: Date.now(), fecha: fechaAgendaSel,
    hora: document.getElementById('ag-hora').value || '',
    categoria: document.getElementById('ag-cat').value,
    texto, nota: document.getElementById('ag-nota').value.trim(), hecho: false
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
  renderResumenDiaCompleto();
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

  const minDia = sesiones.reduce((a, s) => a + (Number(s.minutos) || 0), 0);
  const volDia = sesiones.reduce((a, s) => a + (Number(s.volumen) || 0), 0);
  document.getElementById('diario-contador-kpis').innerHTML = `
    <div class="kpi-box"><strong>${sesiones.length}</strong><small>Ejercicios día</small></div>
    <div class="kpi-box"><strong>${minDia} min</strong><small>Tiempo día</small></div>
    <div class="kpi-box"><strong>${Math.round(volDia)} kg</strong><small>Volumen día</small></div>
  `;

  const bloques = [];
  sesiones.forEach(s => {
    bloques.push(`
      <div class="item-row">
        <div style="flex:1;">
          <span class="badge-blue">🏋️ ${s.disciplina}</span>
          <div style="margin-top:0.25rem;"><strong>${s.nombre}</strong></div>
          <small class="muted">${s.minutos} min ${s.volumen ? '· ' + Math.round(s.volumen) + ' kg' : ''} ${s.notas ? '· ' + s.notas : ''}</small>
        </div>
        <button class="btn-ghost-sm" onclick="borrarAsientoSesion(${s.id})" title="Borrar ejercicio">🗑</button>
      </div>`);
  });

  tareasHechas.forEach(t => {
    bloques.push(`
      <div class="item-row">
        <div style="flex:1;">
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
    : `<p class="muted">Todavía no hay ejercicios realizados ni tareas marcadas el <strong>${fechaAgendaSel}</strong>.</p>`;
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
// PÍLDORAS, INFORME GLOBAL (CON TIEMPOS SEMANA/MES/TOTAL), VOZ Y CARRUSELES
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
    nombre: `${reps} ${nombre}`, minutos: min, volumen: 0, seriesTotal: 1,
    musculos: { 'Pierna Anterior': 1 }, notas: 'Descanso rápido'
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
  const ahora = new Date();
  const diaSem = ahora.getDay();
  const inicioSem = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - (diaSem === 0 ? 6 : diaSem - 1));

  let minSemana = 0, minMes = 0, minTotal = 0, totalVol = 0;
  db.sesiones.forEach(s => {
    const mins = Number(s.minutos) || 0;
    minTotal += mins;
    totalVol += Number(s.volumen) || 0;
    if (s.fecha) {
      const [y, m, d] = s.fecha.split('-').map(Number);
      const f = new Date(y, m - 1, d);
      if (f >= inicioSem && f <= ahora) minSemana += mins;
      if (y === ahora.getFullYear() && (m - 1) === ahora.getMonth()) minMes += mins;
    }
  });

  document.getElementById('inf-tiempos-resumen').innerHTML = `
    <div class="kpi-box"><strong>${fmtHorasMin(minSemana)}</strong><small>Esta semana</small></div>
    <div class="kpi-box"><strong>${fmtHorasMin(minMes)}</strong><small>Este mes</small></div>
    <div class="kpi-box"><strong>${fmtHorasMin(minTotal)}</strong><small>Total acumulado</small></div>
  `;

  document.getElementById('inf-kpis').innerHTML = `
    <div class="kpi-box"><strong>${db.sesiones.length}</strong><small>Asientos totales</small></div>
    <div class="kpi-box"><strong>${db.catalogoEjercicios.length}</strong><small>Ejercicios</small></div>
    <div class="kpi-box"><strong>${totalVol > 1000 ? (totalVol / 1000).toFixed(1) + 'K' : Math.round(totalVol)} kg</strong><small>Volumen total</small></div>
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
  pintarZona('mz-empuje', (mCount['Empuje'] || 0) + (mCount['Hombro'] || 0));
  pintarZona('mz-traccion', mCount['Tracción'] || 0);
  pintarZona('mz-core', (mCount['Abdominales / Core'] || 0) + (mCount['Core / Facial / Cuello'] || 0));
  pintarZona('mz-pierna-ant', mCount['Pierna Anterior'] || 0);
  pintarZona('mz-pierna-ant2', mCount['Pierna Anterior'] || 0);
  pintarZona('mz-posterior', (mCount['Cadena Posterior'] || 0) + (mCount['Glúteos'] || 0));

  const emp = mCount['Empuje'] || 0, trac = mCount['Tracción'] || 0, post = (mCount['Cadena Posterior'] || 0) + (mCount['Glúteos'] || 0);
  let msg = '✅ Buen equilibrio general entre grupos musculares.';
  if (emp > trac + 4) msg = `⚠️ Más Empuje (${emp} series) que Tracción (${trac}). Sugerencia: añade Remo o Tirón.`;
  else if (post < 3 && (mCount['Pierna Anterior'] || 0) > 4) msg = `⚠️ Pierna anterior muy activa frente a Cadena Posterior (${post}). Sugerencia: añade peso muerto rumano o hip thrust.`;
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