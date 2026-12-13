// ============================================================================
// FASCIA.JS (Parte 1) - Navegación, Biblioteca de Prácticas y Reproductor
// Conecta fascia_datos.js con la interfaz (index.html) y la nube (datos.js).
// ============================================================================

// --- 1. VARIABLES DE ESTADO EN MEMORIA ---
let fasciaSubtabActual = 'autotest';
let fasciaPracticaModalId = null;

// Temporizador individual dentro de la ficha (modal) de una práctica
let fdetTimerInt = null;
let fdetSegRest = 90;
let fdetRunning = false;

// Estado del Reproductor de Sesiones Guiadas
let fasciaCatSesionFiltro = 'Todas';
let fsesActiva = null;       // Objeto de la sesión seleccionada
let fsesColaPasos = [];      // Lista expandida de pasos (divide lados Izq/Der)
let fsesPasoIdx = 0;
let fsesSegRest = 90;
let fsesSegTotales = 0;
let fsesInt = null;
let fsesRunning = false;

// Variables de estado para la Parte 2 (Autotest, Teoría y Diario)
let fasciaTeoriaCat = 'Todas';
let fasciaTeoriaIdx = 0;
let fasciaTeoriaVolteada = false;
let fasciaCuadranteSel = null;

// --- 2. UTILIDADES DE SEGURIDAD Y MAPEO ---
function escaparFascia(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function obtenerPracticaPorId(id) {
  const lista = (typeof FASCIA_PRACTICAS !== 'undefined' && Array.isArray(FASCIA_PRACTICAS)) ? FASCIA_PRACTICAS : [];
  return lista.find(p => p.id === id) || null;
}

// Traduce la zona anatómica de la práctica al grupo muscular de MiAppGym para el Informe
function mapearZonaAGrupoApp(zona) {
  const z = normalizarTexto(zona);
  if (z.includes('pierna anterior')) return 'Pierna Anterior';
  if (z.includes('posterior') || z.includes('pies') || z.includes('cadera')) return 'Cadena Posterior';
  if (z.includes('espalda') || z.includes('lumbar')) return 'Tracción';
  if (z.includes('pecho') || z.includes('hombro') || z.includes('brazo')) return 'Empuje';
  if (z.includes('cuello') || z.includes('atm') || z.includes('diafragma') || z.includes('abdomen') || z.includes('tronco')) {
    return 'Core / Facial / Cuello';
  }
  return 'General';
}

// Sonido suave de campana/transición para no sobresaltar durante la relajación
function sonidoTransicionFascia() {
  if (typeof beep === 'function') {
    beep(580, 0.14);
    setTimeout(() => beep(760, 0.2), 160);
  }
}

// --- 3. NAVEGACIÓN PRINCIPAL DEL MÓDULO ---
function abrirFasciaCompleto() {
  if (typeof navegar === 'function') {
    navegar('fascia');
  }
  cambiarSubtabFascia('autotest');
}

function cambiarSubtabFascia(tab) {
  fasciaSubtabActual = tab;
  ['autotest', 'practicas', 'sesiones', 'teoria', 'diario'].forEach(p => {
    const panel = document.getElementById(`fascia-panel-${p}`);
    const btn = document.getElementById(`fascia-tab-${p}`);
    if (panel) panel.style.display = p === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === tab);
  });
  renderFasciaCompleto();
}

function renderFasciaCompleto() {
  try {
    if (fasciaSubtabActual === 'autotest') {
      if (typeof renderAutotestFascia === 'function') renderAutotestFascia();
      if (typeof renderCuadrantesAbdominales === 'function') renderCuadrantesAbdominales();
    }
    if (fasciaSubtabActual === 'practicas') {
      renderFasciaPracticas();
    }
    if (fasciaSubtabActual === 'sesiones') {
      renderFasciaSesiones();
    }
    if (fasciaSubtabActual === 'teoria') {
      if (typeof renderTarjetaTeoriaFascia === 'function') renderTarjetaTeoriaFascia();
    }
    if (fasciaSubtabActual === 'diario') {
      if (typeof renderDiarioFascial === 'function') renderDiarioFascial();
    }
  } catch (err) {
    console.error('Error en renderFasciaCompleto:', err);
  }
}

// --- 4. BIBLIOTECA DE PRÁCTICAS (65 GOMARÍZ + 15 COMPLEMENTARIAS) ---
function limpiarFiltrosFascia() {
  const b = document.getElementById('fascia-buscar');
  const c = document.getElementById('fascia-filtro-cadena');
  const m = document.getElementById('fascia-filtro-material');
  const t = document.getElementById('fascia-filtro-momento');
  if (b) b.value = '';
  if (c) c.value = '';
  if (m) m.value = '';
  if (t) t.value = '';
  renderFasciaPracticas();
}

function toggleFavoritoFascia(id, event) {
  if (event) event.stopPropagation();
  const db = cargarDB();
  if (!db.fasciaData) db.fasciaData = { diario: [], favoritos: [], fotos: {}, ultimoTest: null };
  if (!Array.isArray(db.fasciaData.favoritos)) db.fasciaData.favoritos = [];

  const idx = db.fasciaData.favoritos.indexOf(id);
  if (idx >= 0) db.fasciaData.favoritos.splice(idx, 1);
  else db.fasciaData.favoritos.push(id);

  guardarDB(db);
  renderFasciaPracticas();
}

function renderFasciaPracticas() {
  const box = document.getElementById('fascia-practicas-lista');
  if (!box) return;

  const lista = (typeof FASCIA_PRACTICAS !== 'undefined' && Array.isArray(FASCIA_PRACTICAS)) ? FASCIA_PRACTICAS : [];
  const q = document.getElementById('fascia-buscar')?.value || '';
  const fCad = document.getElementById('fascia-filtro-cadena')?.value || '';
  const fMat = document.getElementById('fascia-filtro-material')?.value || '';
  const fMom = document.getElementById('fascia-filtro-momento')?.value || '';

  const db = cargarDB();
  const favs = new Set(db.fasciaData?.favoritos || []);

  const filtradas = lista.filter(p => {
    const textoTotal = `${p.nombre} ${p.cadena} ${p.zona} ${p.material} ${p.tipo} ${(p.pasos || []).join(' ')}`;
    if (!coincideBusqueda(textoTotal, q)) return false;
    if (fCad && !normalizarTexto(p.cadena).includes(normalizarTexto(fCad))) return false;
    if (fMat && !normalizarTexto(p.material).includes(normalizarTexto(fMat))) return false;
    if (fMom && !normalizarTexto(p.momento).includes(normalizarTexto(fMom))) return false;
    return true;
  });

  // Ordenar poniendo las favoritas primero
  filtradas.sort((a, b) => (favs.has(b.id) ? 1 : 0) - (favs.has(a.id) ? 1 : 0));

  const contEl = document.getElementById('fascia-contador-practicas');
  if (contEl) contEl.textContent = `Mostrando ${filtradas.length} de ${lista.length} prácticas`;

  if (!filtradas.length) {
    box.innerHTML = '<div class="card"><p class="muted">No hay prácticas que coincidan con esos filtros. Pulsa "Limpiar filtros".</p></div>';
    return;
  }

  box.innerHTML = filtradas.map(p => {
    const esFav = favs.has(p.id);
    const fotos = db.fasciaData?.fotos?.[p.id] || {};
    const tieneFoto = fotos.img1 || fotos.img2;
    return `
      <div class="item-row" onclick="abrirModalFasciaPractica('${p.id}')" style="cursor:pointer;">
        <div style="flex:1;">
          <div style="display:flex; align-items:center; gap:0.4rem;">
            <strong>${escaparFascia(p.nombre)}</strong>
            ${tieneFoto ? '<span title="Con foto propia">📷</span>' : ''}
          </div>
          <div class="fascia-tag-row">
            <span class="fascia-tag" style="color:var(--primary); border-color:var(--primary);">${escaparFascia(p.cadena)}</span>
            <span class="fascia-tag">🧰 ${escaparFascia(p.material)}</span>
            <span class="fascia-tag">${p.unilateral ? '↔️ Por lado' : '⏺ Bilateral'} · ${fmtMMSS(p.duracionSeg)}</span>
          </div>
          <small class="muted" style="display:block; margin-top:0.25rem;">🕒 ${escaparFascia(p.momento)}</small>
        </div>
        <button type="button" class="btn-ghost-sm" onclick="toggleFavoritoFascia('${p.id}', event)" title="Marcar favorita" style="font-size:1.1rem;">
          ${esFav ? '⭐' : '☆'}
        </button>
      </div>`;
  }).join('');
}

// --- 5. FICHA EMERGENTE (MODAL) DE PRÁCTICA + TEMPORIZADOR + 2 FOTOS ---
function abrirModalFasciaPractica(id) {
  const p = obtenerPracticaPorId(id);
  if (!p) return;

  fasciaPracticaModalId = id;
  clearInterval(fdetTimerInt);
  fdetTimerInt = null;
  fdetRunning = false;
  fdetSegRest = p.duracionSeg || 90;

  document.getElementById('fdet-titulo').textContent = p.nombre;
  document.getElementById('fdet-meta').textContent = `${p.cadena} · Zona: ${p.zona} · Material: ${p.material}`;

  const chkUni = document.getElementById('fdet-unilateral-toggle');
  if (chkUni) {
    chkUni.checked = Boolean(p.unilateral);
    actualizarEtiquetaUnilateralFascia();
  }

  document.getElementById('fdet-pasos').innerHTML = (p.pasos || [])
    .map(paso => `<li>${escaparFascia(paso)}</li>`)
    .join('');

  document.getElementById('fdet-respiracion').innerHTML = `<strong>🌬️ Respiración:</strong> ${escaparFascia(p.respiracion || 'Exhalación larga en suspiro.')}`;
  document.getElementById('fdet-variantes').innerHTML = p.variantes ? `<strong>💡 Variantes / Adaptación:</strong> ${escaparFascia(p.variantes)}` : '';

  document.getElementById('fdet-timer-estado').textContent = `Tiempo sugerido (${p.momento})`;
  document.getElementById('fdet-timer-clock').textContent = fmtMMSS(fdetSegRest);
  document.getElementById('btn-fdet-timer').textContent = '▶ Iniciar Temporizador';

  // Cargar las 2 fotos propias si el usuario las subió anteriormente
  const db = cargarDB();
  const fotos = db.fasciaData?.fotos?.[id] || {};
  [1, 2].forEach(n => {
    const imgEl = document.getElementById(`fdet-prev-${n}`);
    if (!imgEl) return;
    const src = fotos[`img${n}`];
    if (src) {
      imgEl.src = src;
      imgEl.style.display = 'block';
    } else {
      imgEl.src = '';
      imgEl.style.display = 'none';
    }
  });

  document.getElementById('modal-fascia-practica').style.display = 'flex';
}

function cerrarModalFasciaPractica() {
  clearInterval(fdetTimerInt);
  fdetTimerInt = null;
  fdetRunning = false;
  document.getElementById('modal-fascia-practica').style.display = 'none';
}

function actualizarEtiquetaUnilateralFascia() {
  const chk = document.getElementById('fdet-unilateral-toggle');
  const desc = document.getElementById('fdet-unilateral-desc');
  if (!chk || !desc) return;
  desc.textContent = chk.checked
    ? 'Marcada como UNILATERAL: realiza el tiempo en el lado Izquierdo y luego en el Derecho'
    : 'Práctica global o simétrica (ambos lados a la vez)';
}

function toggleTimerModalFascia() {
  const btn = document.getElementById('btn-fdet-timer');
  if (fdetRunning) {
    clearInterval(fdetTimerInt);
    fdetTimerInt = null;
    fdetRunning = false;
    btn.textContent = '▶ Reanudar';
    return;
  }

  const p = obtenerPracticaPorId(fasciaPracticaModalId);
  if (fdetSegRest <= 0) fdetSegRest = p ? (p.duracionSeg || 90) : 90;

  fdetRunning = true;
  btn.textContent = '⏸ Pausar';
  if (typeof beep === 'function') beep(620, 0.1);

  fdetTimerInt = setInterval(() => {
    fdetSegRest--;
    document.getElementById('fdet-timer-clock').textContent = fmtMMSS(fdetSegRest);
    if (fdetSegRest > 0 && fdetSegRest <= 3 && typeof beep === 'function') {
      beep(480, 0.08);
    }
    if (fdetSegRest <= 0) {
      clearInterval(fdetTimerInt);
      fdetTimerInt = null;
      fdetRunning = false;
      sonidoTransicionFascia();
      btn.textContent = '▶ Repetir';
      const esUni = document.getElementById('fdet-unilateral-toggle')?.checked;
      document.getElementById('fdet-timer-estado').textContent = esUni
        ? '✅ Lado completado · Pulsa Repetir para el otro lado'
        : '✅ ¡Tiempo de postura completado!';
    }
  }, 1000);
}

function resetTimerModalFascia() {
  clearInterval(fdetTimerInt);
  fdetTimerInt = null;
  fdetRunning = false;
  const p = obtenerPracticaPorId(fasciaPracticaModalId);
  fdetSegRest = p ? (p.duracionSeg || 90) : 90;
  document.getElementById('fdet-timer-clock').textContent = fmtMMSS(fdetSegRest);
  document.getElementById('fdet-timer-estado').textContent = 'Temporizador reiniciado';
  document.getElementById('btn-fdet-timer').textContent = '▶ Iniciar Temporizador';
}

// Comprime y guarda hasta 2 fotos de referencia por práctica en Firebase/localStorage
function cargarImagenFascia(event, num) {
  const file = event.target.files[0];
  if (!file || !fasciaPracticaModalId) return;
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

      const db = cargarDB();
      if (!db.fasciaData) db.fasciaData = { diario: [], favoritos: [], fotos: {}, ultimoTest: null };
      if (!db.fasciaData.fotos) db.fasciaData.fotos = {};
      if (!db.fasciaData.fotos[fasciaPracticaModalId]) db.fasciaData.fotos[fasciaPracticaModalId] = {};
      db.fasciaData.fotos[fasciaPracticaModalId][`img${num}`] = comprimida;
      guardarDB(db);

      const prev = document.getElementById(`fdet-prev-${num}`);
      if (prev) {
        prev.src = comprimida;
        prev.style.display = 'block';
      }
      renderFasciaPracticas();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function confirmarPracticaFasciaRealizada() {
  const p = obtenerPracticaPorId(fasciaPracticaModalId);
  if (!p) return;

  const esUni = Boolean(document.getElementById('fdet-unilateral-toggle')?.checked);
  const segTotales = (p.duracionSeg || 90) * (esUni ? 2 : 1);
  const mins = Math.max(1, Math.round(segTotales / 60));
  const grupoApp = mapearZonaAGrupoApp(p.zona);

  registrarActividadDiaria({
    disciplina: 'Liberación Miofascial',
    subtipo: `${p.cadena} · ${esUni ? 'Unilateral (Izq/Der)' : 'Bilateral'}`,
    nombre: p.nombre,
    minutos: mins,
    segundos: segTotales,
    volumen: 0,
    musculos: { [grupoApp]: 1 },
    notas: `${p.tipo} · Material: ${p.material} · ${esUni ? 'Ambos lados realizados' : 'Postura global'}`
  });

  cerrarModalFasciaPractica();
  if (typeof renderInicio === 'function') renderInicio();
  if (typeof beep === 'function') beep(740, 0.16);
  alert(`🧬 "${p.nombre}" guardada en tu registro de hoy (${horaActualHHMM()}).`);
}

// --- 6. REPRODUCTOR DE SESIONES GUIADAS (7 GOMARÍZ + 6 PROTOCOLOS) ---
function filtrarSesionesFascia(cat, btnEl) {
  fasciaCatSesionFiltro = cat;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  renderFasciaSesiones();
}

function renderFasciaSesiones() {
  const box = document.getElementById('fascia-sesiones-lista');
  if (!box) return;

  const sesiones = (typeof FASCIA_SESIONES !== 'undefined' && Array.isArray(FASCIA_SESIONES)) ? FASCIA_SESIONES : [];
  const filtradas = fasciaCatSesionFiltro === 'Todas'
    ? sesiones
    : sesiones.filter(s => s.categoria === fasciaCatSesionFiltro);

  box.innerHTML = filtradas.map(s => {
    const nombresPasos = (s.pasos || [])
      .map(id => obtenerPracticaPorId(id)?.nombre?.replace(/^Práctica \d+ · /, '') || id)
      .join(' → ');

    return `
      <div class="card">
        <div class="flex-between">
          <span class="badge-blue" style="${s.categoria === 'Protocolo Temático' ? 'background:#dcfce7; color:#166534;' : ''}">${escaparFascia(s.categoria)}</span>
          <small class="muted">⏱ ~${s.duracionMin} min · ${s.pasos.length} posturas</small>
        </div>
        <h3 style="margin:0.45rem 0 0.25rem;">${escaparFascia(s.titulo)}</h3>
        <p class="muted" style="margin:0 0 0.5rem;">${escaparFascia(s.desc)}</p>
        <div style="background:var(--surface-soft); padding:0.55rem 0.7rem; border-radius:10px; font-size:0.8rem; color:var(--muted); margin-bottom:0.65rem;">
          <strong>Secuencia:</strong> ${escaparFascia(nombresPasos)}
        </div>
        <button class="btn-primary-full" onclick="iniciarSesionFascia('${s.id}')">▶ Iniciar Sesión Guiada</button>
      </div>`;
  }).join('');
}

// Desdobla automáticamente las prácticas unilaterales en Lado Izquierdo y Lado Derecho
function construirColaPasosSesion(sesion) {
  const cola = [];
  (sesion.pasos || []).forEach(pid => {
    const p = obtenerPracticaPorId(pid);
    if (!p) return;
    if (p.unilateral) {
      cola.push({ practica: p, lado: 'Lado Izquierdo', duracion: p.duracionSeg || 75 });
      cola.push({ practica: p, lado: 'Lado Derecho', duracion: p.duracionSeg || 75 });
    } else {
      cola.push({ practica: p, lado: 'Global / Ambos lados', duracion: p.duracionSeg || 90 });
    }
  });
  return cola;
}

function iniciarSesionFascia(sesionId) {
  const sesiones = (typeof FASCIA_SESIONES !== 'undefined') ? FASCIA_SESIONES : [];
  const sesion = sesiones.find(s => s.id === sesionId);
  if (!sesion) return;

  clearInterval(fsesInt);
  fsesInt = null;
  fsesRunning = false;
  fsesActiva = sesion;
  fsesColaPasos = construirColaPasosSesion(sesion);
  fsesPasoIdx = 0;
  fsesSegTotales = 0;

  if (!fsesColaPasos.length) return;

  const runner = document.getElementById('fascia-runner');
  runner.style.display = 'block';
  document.getElementById('fses-titulo').textContent = sesion.titulo;
  cargarPasoSesionFascia();
  runner.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cargarPasoSesionFascia() {
  const item = fsesColaPasos[fsesPasoIdx];
  if (!item) return;

  fsesSegRest = item.duracion;
  document.getElementById('fses-progreso').textContent = `Paso ${fsesPasoIdx + 1} / ${fsesColaPasos.length}`;
  document.getElementById('fses-paso-nombre').textContent = item.practica.nombre;

  const colorLado = item.lado === 'Lado Izquierdo'
    ? 'background:#dbeafe; color:#1d4ed8;'
    : (item.lado === 'Lado Derecho' ? 'background:#fef3c7; color:#92400e;' : 'background:#dcfce7; color:#166534;');

  document.getElementById('fses-lado-badge').innerHTML = `<span class="side-pill" style="${colorLado}">↔️ ${item.lado}</span>`;
  document.getElementById('fses-timer').textContent = fmtMMSS(fsesSegRest);
  document.getElementById('btn-fses-play').textContent = fsesRunning ? '⏸ Pausar' : '▶ Iniciar';

  document.getElementById('fses-pasos-texto').innerHTML = `
    <strong>Cómo entrar en la postura:</strong>
    <ol class="fascia-step-list">${(item.practica.pasos || []).map(x => `<li>${escaparFascia(x)}</li>`).join('')}</ol>
  `;
  document.getElementById('fses-respiracion-texto').innerHTML = `<strong>🌬️ Respiración:</strong> ${escaparFascia(item.practica.respiracion || '')}`;
}

function toggleTimerSesionFascia() {
  const btn = document.getElementById('btn-fses-play');
  if (fsesRunning) {
    clearInterval(fsesInt);
    fsesInt = null;
    fsesRunning = false;
    btn.textContent = '▶ Reanudar';
    return;
  }

  fsesRunning = true;
  btn.textContent = '⏸ Pausar';
  if (typeof beep === 'function') beep(600, 0.1);

  fsesInt = setInterval(() => {
    fsesSegRest--;
    fsesSegTotales++;
    document.getElementById('fses-timer').textContent = fmtMMSS(fsesSegRest);

    if (fsesSegRest > 0 && fsesSegRest <= 3 && typeof beep === 'function') {
      beep(460, 0.08);
    }

    if (fsesSegRest <= 0) {
      sonidoTransicionFascia();
      if (fsesPasoIdx < fsesColaPasos.length - 1) {
        fsesPasoIdx++;
        cargarPasoSesionFascia();
      } else {
        clearInterval(fsesInt);
        fsesInt = null;
        fsesRunning = false;
        btn.textContent = '✅ Completada';
        alert('🎉 ¡Sesión fascial completada! Pulsa "Completar y Guardar" para sumarla a tu registro diario.');
      }
    }
  }, 1000);
}

function siguientePasoSesionFascia() {
  if (fsesPasoIdx < fsesColaPasos.length - 1) {
    fsesPasoIdx++;
    cargarPasoSesionFascia();
  } else {
    alert('Ya estás en la última postura de la sesión.');
  }
}

function anteriorPasoSesionFascia() {
  if (fsesPasoIdx > 0) {
    fsesPasoIdx--;
    cargarPasoSesionFascia();
  }
}

function cerrarRunnerFascia() {
  clearInterval(fsesInt);
  fsesInt = null;
  fsesRunning = false;
  document.getElementById('fascia-runner').style.display = 'none';
}

function finalizarSesionFascia() {
  if (!fsesActiva) return;
  clearInterval(fsesInt);
  fsesInt = null;
  fsesRunning = false;

  const mins = Math.max(1, fsesSegTotales > 30 ? Math.round(fsesSegTotales / 60) : (fsesActiva.duracionMin || 12));
  const musculosSumados = {};
  fsesColaPasos.forEach(item => {
    const g = mapearZonaAGrupoApp(item.practica.zona);
    musculosSumados[g] = (musculosSumados[g] || 0) + 1;
  });

  registrarActividadDiaria({
    disciplina: 'Liberación Miofascial',
    subtipo: fsesActiva.categoria,
    nombre: fsesActiva.titulo,
    minutos: mins,
    segundos: fsesSegTotales || mins * 60,
    volumen: 0,
    musculos: musculosSumados,
    notas: `Sesión guiada completada (${fsesColaPasos.length} bloques).`
  });

  document.getElementById('fascia-runner').style.display = 'none';
  if (typeof renderInicio === 'function') renderInicio();
  if (typeof beep === 'function') beep(780, 0.2);
  alert(`✅ "${fsesActiva.titulo}" guardada en tu contador diario (${horaActualHHMM()}).`);
}
// ============================================================================
// FASCIA.JS (Parte 2) - Autotest Inteligente, 9 Cuadrantes, Teoría y Diario
// Pegar justo debajo de la Parte 1 en fascia.js
// ============================================================================

// --- 7. AUTOTEST INTELIGENTE (MOMENTO + SEÑALES POSTURALES + SEGURIDAD) ---
function renderAutotestFascia() {
  const box = document.getElementById('fascia-autotest-opciones');
  if (!box) return;

  const opciones = (typeof FASCIA_AUTOTEST_OPCIONES !== 'undefined' && Array.isArray(FASCIA_AUTOTEST_OPCIONES))
    ? FASCIA_AUTOTEST_OPCIONES
    : [];

  const momentos = opciones.filter(o => o.grupo === 'momento');
  const senales = opciones.filter(o => o.grupo === 'senal');

  let html = `<div style="font-weight:700; font-size:0.85rem; color:var(--primary); margin-bottom:0.25rem;">A. Elige tu momento actual:</div>`;
  html += momentos.map((m, idx) => `
    <label class="item-row" style="cursor:pointer; margin:0; font-weight:600; color:var(--text);">
      <span>${escaparFascia(m.etiqueta)}</span>
      <input type="radio" name="fascia-test-momento" value="${m.id}" ${idx === 1 ? 'checked' : ''} style="width:18px; height:18px;" />
    </label>
  `).join('');

  html += `<div style="font-weight:700; font-size:0.85rem; color:var(--primary); margin:0.65rem 0 0.25rem;">B. Marca las tensiones o señales que notas hoy:</div>`;
  html += senales.map(s => `
    <label class="item-row" style="cursor:pointer; margin:0; font-weight:600; color:var(--text);">
      <span>${escaparFascia(s.etiqueta)}</span>
      <input type="checkbox" class="fascia-test-check" value="${s.id}" style="width:18px; height:18px;" />
    </label>
  `).join('');

  // Casilla de filtro de seguridad médica (criterio de Michèle Busquet)
  html += `
    <label class="item-row" style="cursor:pointer; margin:0.5rem 0 0; border-color:#fca5a5; background:rgba(254,226,226,0.25); color:var(--text);">
      <span>⚠️ <strong>Filtro de seguridad:</strong> Dolor agudo tras golpe/caída, fiebre, inflamación o empeora con movimiento suave</span>
      <input type="checkbox" id="fascia-test-alarma" style="width:18px; height:18px; accent-color:#dc2626;" />
    </label>
  `;

  box.innerHTML = html;

  // Restaurar último resultado guardado si existe
  const db = cargarDB();
  if (db.fasciaData?.ultimoTest) {
    pintarResultadoAutotest(db.fasciaData.ultimoTest);
  }
}

function evaluarAutotestFascia() {
  const opciones = (typeof FASCIA_AUTOTEST_OPCIONES !== 'undefined') ? FASCIA_AUTOTEST_OPCIONES : [];
  const esAlarma = Boolean(document.getElementById('fascia-test-alarma')?.checked);
  const momId = document.querySelector('input[name="fascia-test-momento"]:checked')?.value || 'obj-post';
  const senalesIds = [...document.querySelectorAll('.fascia-test-check:checked')].map(el => el.value);

  const momObj = opciones.find(o => o.id === momId);
  const senalesObjs = opciones.filter(o => senalesIds.includes(o.id));

  // Regla de prioridad:
  // 1) Si hay alarma médica -> detener y recomendar valoración médica.
  // 2) Si es Pre-entreno -> priorizar siempre Activación Elástica 3D (regla de Stu McGill).
  // 3) Si es Post-entreno / Noche -> elegir el protocolo de la primera señal marcada (o Descarga Post-BJJ por defecto).
  let protocoloElegidoId = 'proto-postbjj';
  if (momId === 'obj-pre') {
    protocoloElegidoId = 'proto-pre3d';
  } else if (senalesObjs.length > 0) {
    protocoloElegidoId = senalesObjs[0].protocoloId;
  } else if (momObj) {
    protocoloElegidoId = momObj.protocoloId;
  }

  const consejos = [];
  if (momObj) consejos.push(momObj.consejo);
  senalesObjs.forEach(s => { if (s.consejo) consejos.push(s.consejo); });

  const resultado = {
    fecha: hoyISO(),
    esAlarma,
    esPreEntreno: momId === 'obj-pre',
    protocoloId: protocoloElegidoId,
    consejos,
    senalesEtiquetas: senalesObjs.map(s => s.etiqueta)
  };

  const db = cargarDB();
  if (!db.fasciaData) db.fasciaData = { diario: [], favoritos: [], fotos: {}, ultimoTest: null };
  db.fasciaData.ultimoTest = resultado;
  guardarDB(db);

  pintarResultadoAutotest(resultado);
}

function pintarResultadoAutotest(res) {
  const box = document.getElementById('fascia-autotest-resultado');
  if (!box || !res) return;

  if (res.esAlarma) {
    box.innerHTML = `
      <div class="alert-box" style="background:#fee2e2; border-color:#fca5a5; color:#991b1b;">
        <strong>🛑 Aviso de Seguridad Clínica:</strong> Has marcado síntomas compatibles con una lesión traumática reciente o proceso agudo.<br/>
        Según los criterios clínicos de evaluación, <strong>no debes realizar estiramientos profundos ni presiones manuales</strong> sobre la zona. Consulta primero con un médico o fisioterapeuta para descartar lesión estructural.
      </div>`;
    return;
  }

  const sesiones = (typeof FASCIA_SESIONES !== 'undefined') ? FASCIA_SESIONES : [];
  const sesion = sesiones.find(s => s.id === res.protocoloId) || sesiones[0];
  if (!sesion) return;

  const avisoPre = res.esPreEntreno
    ? `<div class="bio-alert-card remodelacion" style="margin-bottom:0.6rem;">⚡ <strong>Regla Pre-Entreno activa:</strong> Se ha priorizado movilidad elástica en 3D sin estiramientos estáticos largos para mantener intacta tu fuerza y reactividad.</div>`
    : '';

  box.innerHTML = `
    <div class="card" style="border:2px solid var(--primary); margin-bottom:0;">
      ${avisoPre}
      <span class="badge-blue">Protocolo Recomendado Hoy</span>
      <h3 style="margin:0.4rem 0 0.25rem;">${escaparFascia(sesion.titulo)}</h3>
      <p class="muted" style="margin:0 0 0.5rem;">${escaparFascia(sesion.desc)}</p>
      ${res.consejos?.length ? `<ul class="fascia-step-list" style="margin-bottom:0.7rem;">${res.consejos.map(c => `<li>${escaparFascia(c)}</li>`).join('')}</ul>` : ''}
      <button class="btn-primary-full" onclick="lanzarProtocoloDesdeAutotest('${sesion.id}')">▶ Iniciar este Protocolo Ahora (~${sesion.duracionMin} min)</button>
    </div>`;
}

function lanzarProtocoloDesdeAutotest(sesionId) {
  cambiarSubtabFascia('sesiones');
  iniciarSesionFascia(sesionId);
}

// --- 8. MAPA INTERACTIVO DE LOS 9 CUADRANTES ABDOMINALES (BUSQUET TOMO VI) ---
function renderCuadrantesAbdominales() {
  const grid = document.getElementById('fascia-cuadrantes-grid');
  if (!grid) return;

  const cuadrantes = (typeof FASCIA_CUADRANTES !== 'undefined' && Array.isArray(FASCIA_CUADRANTES))
    ? FASCIA_CUADRANTES
    : [];

  grid.innerHTML = cuadrantes.map(c => `
    <button type="button" class="cuadrante-btn ${fasciaCuadranteSel === c.id ? 'active' : ''}" onclick="seleccionarCuadranteFascia('${c.id}')">
      ${c.num}. ${escaparFascia(c.nombre)}
      <small>${escaparFascia(c.organos.split(',')[0])}</small>
    </button>
  `).join('');

  if (fasciaCuadranteSel) {
    pintarDetalleCuadrante(fasciaCuadranteSel);
  }
}

function seleccionarCuadranteFascia(id) {
  fasciaCuadranteSel = (fasciaCuadranteSel === id) ? null : id;
  renderCuadrantesAbdominales();
  const det = document.getElementById('fascia-cuadrante-detalle');
  if (det && !fasciaCuadranteSel) det.innerHTML = '';
}

function pintarDetalleCuadrante(id) {
  const det = document.getElementById('fascia-cuadrante-detalle');
  const cuadrantes = (typeof FASCIA_CUADRANTES !== 'undefined') ? FASCIA_CUADRANTES : [];
  const c = cuadrantes.find(x => x.id === id);
  if (!det || !c) return;

  const botonesPracticas = (c.practicasIds || []).map(pid => {
    const p = obtenerPracticaPorId(pid);
    if (!p) return '';
    return `<button type="button" class="coincidencia-chip" onclick="abrirModalFasciaPractica('${p.id}')">▶ ${escaparFascia(p.nombre)}</button>`;
  }).join('');

  det.innerHTML = `
    <div class="anat-datos" style="border-left:4px solid var(--primary);">
      <strong>📍 Cuadrante ${c.num}: ${escaparFascia(c.nombre)}</strong>
      <p><strong>Órganos proyectados:</strong> ${escaparFascia(c.organos)}</p>
      <p><strong>Cadena muscular implicada:</strong> ${escaparFascia(c.cadena)}</p>
      <p><strong>Compensación postural típica:</strong> ${escaparFascia(c.sintomaTipico)}</p>
      <div style="margin-top:0.5rem;">
        <strong style="font-size:0.8rem;">Prácticas recomendadas (toca para abrir):</strong>
        <div class="coincidencias-list">${botonesPracticas}</div>
      </div>
      <div class="btn-row-2 mt-1">
        <button type="button" class="btn-primary-full" style="padding:0.55rem; font-size:0.82rem;" onclick="lanzarProtocoloDesdeAutotest('proto-visceral')">🌿 Protocolo Visceral</button>
        <button type="button" class="btn-outline-full" style="padding:0.55rem; font-size:0.82rem;" onclick="abrirDisciplina('Hipopresivos', 'hipopresivos')">🫁 Ir a Hipopresivos</button>
      </div>
    </div>`;
}

// --- 9. TARJETAS INTERACTIVAS DE CIENCIA FASCIAL Y CADENAS (FLASHCARDS) ---
function obtenerTarjetasTeoriaFiltradas() {
  const todas = (typeof FASCIA_TEORIA_CARDS !== 'undefined' && Array.isArray(FASCIA_TEORIA_CARDS))
    ? FASCIA_TEORIA_CARDS
    : [];
  return fasciaTeoriaCat === 'Todas'
    ? todas
    : todas.filter(t => t.categoria === fasciaTeoriaCat);
}

function filtrarTeoriaFascia(cat, btnEl) {
  fasciaTeoriaCat = cat;
  fasciaTeoriaIdx = 0;
  fasciaTeoriaVolteada = false;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  renderTarjetaTeoriaFascia();
}

function renderTarjetaTeoriaFascia() {
  const box = document.getElementById('fascia-teoria-card');
  const contEl = document.getElementById('fascia-teoria-contador');
  if (!box) return;

  const lista = obtenerTarjetasTeoriaFiltradas();
  if (!lista.length) {
    if (contEl) contEl.textContent = '0 / 0';
    box.innerHTML = '<p class="muted">No hay tarjetas en esta categoría.</p>';
    return;
  }

  if (fasciaTeoriaIdx >= lista.length) fasciaTeoriaIdx = 0;
  const item = lista[fasciaTeoriaIdx];
  if (contEl) contEl.textContent = `${fasciaTeoriaIdx + 1} / ${lista.length}`;

  if (!fasciaTeoriaVolteada) {
    box.innerHTML = `
      <span class="badge-blue">${escaparFascia(item.categoria)}</span>
      <div style="font-size:2.2rem; margin:0.6rem 0;">🧬</div>
      <h3 style="margin:0.2rem 0 0.5rem;">${escaparFascia(item.titulo)}</h3>
      <p style="font-size:0.95rem; font-weight:600; color:var(--text); margin:0;">${escaparFascia(item.frente)}</p>
      <small style="color:var(--primary); font-weight:700; margin-top:0.9rem;">Toca la tarjeta para ver la respuesta</small>
    `;
  } else {
    box.innerHTML = `
      <span class="badge-blue" style="background:#dcfce7; color:#166534;">${escaparFascia(item.titulo)}</span>
      <div class="anat-datos" style="margin-top:0.8rem;">
        <p style="font-size:0.92rem; line-height:1.5; margin:0;">${escaparFascia(item.reverso)}</p>
      </div>
      <small style="color:var(--muted); font-weight:600; margin-top:0.75rem;">Toca de nuevo para volver a la pregunta</small>
    `;
  }
}

function voltearTarjetaTeoriaFascia() {
  fasciaTeoriaVolteada = !fasciaTeoriaVolteada;
  renderTarjetaTeoriaFascia();
}

function siguienteTarjetaTeoriaFascia() {
  const lista = obtenerTarjetasTeoriaFiltradas();
  if (!lista.length) return;
  fasciaTeoriaIdx = (fasciaTeoriaIdx + 1) % lista.length;
  fasciaTeoriaVolteada = false;
  renderTarjetaTeoriaFascia();
}

function anteriorTarjetaTeoriaFascia() {
  const lista = obtenerTarjetasTeoriaFiltradas();
  if (!lista.length) return;
  fasciaTeoriaIdx = (fasciaTeoriaIdx - 1 + lista.length) % lista.length;
  fasciaTeoriaVolteada = false;
  renderTarjetaTeoriaFascia();
}

// --- 10. DIARIO FASCIAL Y RELOJES BIOLÓGICOS (6 H KEITH BAAR / 48-72 H STECCO) ---
function guardarDiarioFascial() {
  const zona = document.getElementById('fascia-d-zona').value;
  const tipoTrabajo = document.getElementById('fascia-d-tipo-trabajo').value;
  const sensacion = document.getElementById('fascia-d-sensacion').value;
  const pre = Number(document.getElementById('fascia-d-pre').value) || 0;
  const post = Number(document.getElementById('fascia-d-post').value) || 0;
  const notas = document.getElementById('fascia-d-notas').value.trim();

  const ahora = Date.now();
  const fecha = hoyISO();
  const hora = horaActualHHMM();

  const db = cargarDB();
  if (!db.fasciaData) db.fasciaData = { diario: [], favoritos: [], fotos: {}, ultimoTest: null };
  if (!Array.isArray(db.fasciaData.diario)) db.fasciaData.diario = [];

  db.fasciaData.diario.unshift({
    id: 'fd-' + ahora,
    timestamp: ahora,
    fecha,
    hora,
    zona,
    tipoTrabajo,
    sensacion,
    pre,
    post,
    notas
  });
  guardarDB(db);

  // Sumar también al contador general del día en MiAppGym
  const minsEstimados = tipoTrabajo.includes('10 min') ? 10 : (tipoTrabajo.includes('3D') ? 8 : 15);
  registrarActividadDiaria({
    fecha,
    hora,
    disciplina: 'Liberación Miofascial',
    subtipo: `${zona} · Tensión ${pre}→${post}/10`,
    nombre: `Fascia · ${tipoTrabajo}`,
    minutos: minsEstimados,
    musculos: { [mapearZonaAGrupoApp(zona)]: 1 },
    notas: `${sensacion} · Antes: ${pre}/10 → Después: ${post}/10${notas ? ' · ' + notas : ''}`
  });

  document.getElementById('fascia-d-notas').value = '';
  if (typeof renderInicio === 'function') renderInicio();
  renderDiarioFascial();
  if (typeof beep === 'function') beep(720, 0.16);
  alert(`📓 Entrada guardada y sincronizada en la nube (${hora}).`);
}

// Calcula y pinta los avisos biológicos automáticos basados en las horas transcurridas
function renderRelojBiologicoFascia(listaDiario) {
  const box = document.getElementById('fascia-reloj-biologico');
  if (!box) return;

  const ahora = Date.now();
  const avisos = [];

  // 1. Buscar última carga tendinosa / elástica (Regla de 6 horas de Keith Baar)
  const ultimaCarga = listaDiario.find(e =>
    e.timestamp && (e.tipoTrabajo.includes('10 min') || e.tipoTrabajo.includes('3D'))
  );
  if (ultimaCarga) {
    const horasPasadas = (ahora - ultimaCarga.timestamp) / (1000 * 60 * 60);
    if (horasPasadas < 6) {
      const faltaMin = Math.ceil((6 - horasPasadas) * 60);
      const hFalta = Math.floor(faltaMin / 60);
      const mFalta = faltaMin % 60;
      avisos.push(`
        <div class="bio-alert-card">
          <strong>🧬 Ventana de Síntesis de Colágeno (Regla de 6 h · Keith Baar):</strong><br/>
          Realizaste <em>${escaparFascia(ultimaCarga.tipoTrabajo)}</em> en <strong>${escaparFascia(ultimaCarga.zona)}</strong> hace ${horasPasadas.toFixed(1)} h.
          Tus células tendinosas están en fase refractaria; espera <strong>${hFalta}h ${mFalta}min</strong> para volver a cargar esa zona con máxima respuesta.
        </div>`);
    } else if (horasPasadas <= 24) {
      avisos.push(`
        <div class="bio-alert-card" style="border-left-color:#10b981;">
          <strong>✅ Ventana de 6 horas completada (Keith Baar):</strong><br/>
          Ya han pasado más de 6 horas desde tu última microsesión en <strong>${escaparFascia(ultimaCarga.zona)}</strong>. Los receptores celulares vuelven a estar listos para estimular colágeno.
        </div>`);
    }
  }

  // 2. Buscar última descarga profunda con pelota/rodillo (Regla de 48-72 h de Antonio Stecco)
  const ultimaProfunda = listaDiario.find(e =>
    e.timestamp && e.tipoTrabajo.includes('Descarga profunda')
  );
  if (ultimaProfunda) {
    const horasPasadas = (ahora - ultimaProfunda.timestamp) / (1000 * 60 * 60);
    if (horasPasadas < 72) {
      avisos.push(`
        <div class="bio-alert-card remodelacion">
          <strong>⏳ Remodelación Tisular Activa (Ventana 48–72 h · Antonio Stecco):</strong><br/>
          Aplicaste descarga profunda en <strong>${escaparFascia(ultimaProfunda.zona)}</strong> hace ${Math.round(horasPasadas)} h.
          Es normal notar una ligera sensibilidad local mientras el ácido hialurónico y la matriz extracelular se renuevan.
        </div>`);
    }
  }

  box.innerHTML = avisos.join('');
}

function renderDiarioFascial() {
  const box = document.getElementById('fascia-diario-lista');
  if (!box) return;

  const db = cargarDB();
  const lista = db.fasciaData?.diario || [];

  renderRelojBiologicoFascia(lista);

  if (!lista.length) {
    box.innerHTML = '<div class="card"><p class="muted">Aún no hay registros en tu diario fascial. Anota arriba cómo sientes el cuerpo antes y después de tu práctica.</p></div>';
    return;
  }

  box.innerHTML = lista.map(e => {
    const mejora = e.pre - e.post;
    const badgeColor = mejora > 0
      ? 'background:#dcfce7; color:#166534;'
      : 'background:#dbeafe; color:#1d4ed8;';

    return `
      <div class="card">
        <div class="flex-between">
          <strong>📅 ${escaparFascia(e.fecha)} · ${escaparFascia(e.hora || '')}</strong>
          <span class="badge-blue" style="${badgeColor}">Tensión: ${e.pre}/10 → ${e.post}/10</span>
        </div>
        <div style="font-weight:700; margin-top:0.35rem;">${escaparFascia(e.zona)} · ${escaparFascia(e.tipoTrabajo)}</div>
        <small class="muted">${escaparFascia(e.sensacion)}</small>
        ${e.notas ? `<p style="margin:0.45rem 0; font-size:0.9rem; white-space:pre-wrap;">${escaparFascia(e.notas)}</p>` : ''}
        <button type="button" class="btn-ghost-sm mt-1" onclick="borrarEntradaDiarioFascial('${e.id}')">🗑 Borrar</button>
      </div>`;
  }).join('');
}

function borrarEntradaDiarioFascial(id) {
  if (!confirm('¿Borrar esta entrada del diario fascial?')) return;
  const db = cargarDB();
  if (!db.fasciaData?.diario) return;
  db.fasciaData.diario = db.fasciaData.diario.filter(x => x.id !== id);
  guardarDB(db);
  renderDiarioFascial();
}
// --- 11. CONEXIÓN DIRECTA CON EL ATLAS ANATÓMICO (MENTE_EXTRA.JS) ---
function verAnatomiaDePracticaFascial() {
  const p = obtenerPracticaPorId(fasciaPracticaModalId);
  if (!p) return;

  const todas = (typeof obtenerTodasLasTarjetasAnatomia === 'function')
    ? obtenerTodasLasTarjetasAnatomia()
    : ((typeof ANATOMIA_ES !== 'undefined') ? ANATOMIA_ES : []);

  const texto = normalizarTexto(`${p.nombre} ${p.cadena} ${p.zona} ${(p.pasos || []).join(' ')}`);

  // Mapa de palabras clave fasciales hacia los nombres del Atlas Anatómico
  const mapaPalabras = [
    { keys: ['psoas', 'ingle'], musc: 'psoas' },
    { keys: ['piramidal', 'sirena', 'gluteo', 'isquion'], musc: 'piriforme' },
    { keys: ['gluteo', 'cintilla', 'iliotibial'], musc: 'gluteo' },
    { keys: ['cuadriceps', 'muslo'], musc: 'cuadriceps' },
    { keys: ['aductor', 'compas', 'rana'], musc: 'aductores' },
    { keys: ['isquio', 'posterior pierna', 'escuadra'], musc: 'isquiotibiales' },
    { keys: ['soleo', 'tobillo', 'caballero'], musc: 'soleo' },
    { keys: ['gemelo', 'plano inclinado', 'aquiles'], musc: 'gastrocnemio' },
    { keys: ['tibial', 'empeine', 'plantar'], musc: 'tibial' },
    { keys: ['diafragma', 'costal', 'abdomen', 'visceral'], musc: 'transverso' },
    { keys: ['costado', 'media luna', 'oblicuo', 'torsion'], musc: 'oblicuos' },
    { keys: ['dorsal', 'gato', 'desperezo', 'barra'], musc: 'dorsal' },
    { keys: ['escapula', 'paletilla', 'aguja'], musc: 'romboides' },
    { keys: ['pectoral', 'pecho', 'candelabro', 'baston'], musc: 'pectoral' },
    { keys: ['hombro', 'manguito', 'rotacion externa', 'abanico'], musc: 'manguito' },
    { keys: ['trapecio', 'nuca', 'suboccipital', 'craneo'], musc: 'trapecio' },
    { keys: ['cuello', 'clavicula', 'hioides', 'ecom'], musc: 'esternocleidomastoideo' },
    { keys: ['antebrazo', 'palma', 'mano', 'muneca'], musc: 'antebrazo' },
    { keys: ['triceps', 'codo'], musc: 'triceps' }
  ];

  const objetivos = new Set();
  mapaPalabras.forEach(regla => {
    if (regla.keys.some(k => texto.includes(k))) {
      objetivos.add(regla.musc);
    }
  });

  let relacionados = todas.filter(a => {
    const nom = normalizarTexto(a.nombre);
    return [...objetivos].some(obj => nom.includes(obj));
  });

  // Si no hay coincidencia específica, filtrar por el grupo muscular equivalente de la app
  if (!relacionados.length) {
    const grupoApp = mapearZonaAGrupoApp(p.zona);
    relacionados = todas.filter(a => a.grupoApp === grupoApp);
  }

  const tituloEl = document.getElementById('anat-modal-titulo');
  const cuerpoEl = document.getElementById('anat-modal-cuerpo');
  const modalEl = document.getElementById('modal-anatomia-detalle');
  if (!tituloEl || !cuerpoEl || !modalEl) return;

  tituloEl.textContent = `🦴 Anatomía · ${p.zona}`;
  cuerpoEl.innerHTML = relacionados.length
    ? relacionados.map(a => `
        <div class="anat-datos">
          <strong>${escaparFascia(a.nombre)} (${escaparFascia(a.nombreEn || '')})</strong>
          <p><strong>Origen:</strong> ${escaparFascia(a.origen)}</p>
          <p><strong>Inserción:</strong> ${escaparFascia(a.insercion)}</p>
          <p><strong>Función:</strong> ${escaparFascia(a.funcion)}</p>
        </div>
      `).join('') +
      `<button type="button" class="btn-outline-full mt-1" onclick="document.getElementById('modal-anatomia-detalle').style.display='none'; cerrarModalFasciaPractica(); abrirAtlasAnatomia();">Abrir Atlas Completo en Mente →</button>`
    : '<p class="muted">Consulta el Atlas Anatómico completo en la pestaña Mente.</p>';

  modalEl.style.display = 'flex';
}