// ============================================================================
// MENTE_EXTRA.JS - Módulo de Mente, Estudio y Anatomía para MiAppGym v6
// Contiene:
//   1. Respiración organizada en Calma, Foco/Estudio y Energía + Wim Hof
//   2. Apnea CO2 / O2 con fase previa de 2 min de respiración diafragmática
//   3. Estudio (Pomodoro 25/5, 50/10, 90/20) + cierre con Active Recall (3 ideas)
//   4. Atlas Anatómico en Español (Flashcards + consulta desde ejercicios)
// ============================================================================

let catRespActiva = 'calma';
let tecRespActivaId = 'r_diaf';
let breathRunning = false;
let breathRaf = null;
let breathStartTs = 0;

// Variables Wim Hof
let whEstado = 'idle';
let whCount = 0;
let whRonda = 1;
let whTimerInt = null;
let whHoldSec = 0;
let whRondas = [];

// Variables Apnea
let apneaInt = null;
let apneaGanas = [];

// Variables Estudio
let estTimerInt = null;
let estRunning = false;
let estModo = 'work'; // 'work' | 'break'
let estSegRest = 25 * 60;

// Variables Anatomía
let anatRegionActiva = 'Todas';
let anatIdx = 0;
let anatVolteada = false;

// --- CAMBIO DE PESTAÑAS DENTRO DE MENTE ---
function cambiarModoMente(modo) {
  ['respirar', 'apnea', 'estudio', 'anatomia'].forEach(m => {
    const panel = document.getElementById(`mente-${m}`);
    const btn = document.getElementById(`m-tab-${m}`);
    if (panel) panel.style.display = m === modo ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', m === modo);
  });
  if (modo === 'respirar') { renderCatRespiracion(); dibujarGraficoLinea(0); }
  if (modo === 'apnea') actualizarVistaPB();
  if (modo === 'estudio') renderHistorialEstudio();
  if (modo === 'anatomia') renderTarjetaAnatomia();
}

function abrirEstudio() {
  navegar('respiracion');
  cambiarModoMente('estudio');
}

function abrirAtlasAnatomia() {
  navegar('respiracion');
  cambiarModoMente('anatomia');
}

// ============================================================================
// 1. RESPIRACIÓN POR CATEGORÍAS (CALMA, FOCO, ENERGÍA) + WIM HOF
// ============================================================================
function seleccionarCatRespiracion(cat, btnEl) {
  if (breathRunning) toggleRespiracion();
  catRespActiva = cat;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  const primera = RESPIRACION_ES.find(r => r.cat === cat);
  if (primera) tecRespActivaId = primera.id;
  renderCatRespiracion();
}

function renderCatRespiracion() {
  const lista = RESPIRACION_ES.filter(r => r.cat === catRespActiva);
  document.getElementById('resp-tarjetas-cat').innerHTML = lista.map(t => `
    <div class="pastel-card ${t.color}" onclick="elegirTecnicaRespiracion('${t.id}')" style="${t.id === tecRespActivaId ? 'outline: 3px solid var(--primary);' : ''}">
      <div class="pastel-symbol">${t.simbolo}</div>
      <strong>${t.nombre}</strong>
      <small>${t.sub}</small>
    </div>
  `).join('');

  const tec = RESPIRACION_ES.find(r => r.id === tecRespActivaId) || lista[0];
  if (!tec) return;

  document.getElementById('resp-tecnica-titulo').textContent = tec.nombre;
  document.getElementById('resp-tecnica-badge').textContent = catRespActiva.toUpperCase();
  document.getElementById('resp-explicacion-body').innerHTML = `
    <p><strong>Qué hace:</strong> ${tec.queHace}</p>
    <p><strong>Por qué se hace:</strong> ${tec.porQue}</p>
    <p><strong>Qué mejora:</strong> ${tec.queMejora}</p>
  `;
  document.getElementById('r-in').value = tec.i;
  document.getElementById('r-hold1').value = tec.h1;
  document.getElementById('r-out').value = tec.o;
  document.getElementById('r-hold2').value = tec.h2;

  const whCard = document.getElementById('card-wimhof-especial');
  if (whCard) whCard.style.display = (tec.id === 'r_wimhof' || catRespActiva === 'energia') ? 'block' : 'none';
  dibujarGraficoLinea(0);
}

function elegirTecnicaRespiracion(id) {
  if (breathRunning) toggleRespiracion();
  tecRespActivaId = id;
  renderCatRespiracion();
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

// Guarda la técnica exacta, su categoría, el ritmo elegido y la hora exacta HH:MM
function guardarSesionRespiracionExacta() {
  const tec = RESPIRACION_ES.find(r => r.id === tecRespActivaId);
  const nombreTec = tec ? tec.nombre : 'Respiración Guiada';
  const catNombre = catRespActiva === 'calma' ? 'Calma' : (catRespActiva === 'foco' ? 'Foco / Estudio' : 'Energía');
  const ritmo = `${document.getElementById('r-in').value}-${document.getElementById('r-hold1').value}-${document.getElementById('r-out').value}-${document.getElementById('r-hold2').value}`;
  const elapsedSec = breathStartTs ? Math.max(15, Math.round((performance.now() - breathStartTs) / 1000)) : 120;

  if (breathRunning) toggleRespiracion();

  registrarActividadDiaria({
    disciplina: 'Respiración',
    subtipo: `${catNombre} · ${nombreTec}`,
    nombre: `Respiración · ${nombreTec}`,
    minutos: Math.max(1, Math.round(elapsedSec / 60)),
    segundos: elapsedSec,
    notas: `Categoría: ${catNombre} · Técnica: ${nombreTec} · Ritmo: ${ritmo}`
  });
  renderInicio();
  alert(`🌬️ "${nombreTec}" (${catNombre}) guardado con hora exacta (${horaActualHHMM()}).`);
}

// --- WIM HOF ---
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
    }, 1800);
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
  if (whRondas.length) {
    registrarActividadDiaria({
      disciplina: 'Respiración',
      subtipo: 'Energía · Método Wim Hof',
      nombre: 'Respiración · Método Wim Hof',
      minutos: Math.max(2, whRondas.length * 3),
      notas: `Rondas: ${whRondas.map(r => 'R' + r.ronda + ': ' + fmtMMSS(r.seg)).join(' | ')}`
    });
    renderInicio();
  }
  whEstado = 'idle'; whCount = 0; whRonda = 1; whRondas = [];
  document.getElementById('wh-phase').textContent = 'Listo · Ronda 1';
  document.getElementById('wh-counter').textContent = '0 / 30';
  document.getElementById('btn-wh-action').textContent = '▶ Empezar Respiraciones';
  document.getElementById('wh-rondas-log').innerHTML = '';
}

// ============================================================================
// 2. APNEA CO2 / O2 CON FASE PREVIA DE 2 MIN DE RESPIRACIÓN DIAFRAGMÁTICA
// ============================================================================
function actualizarVistaPB() {
  const db = cargarDB();
  document.getElementById('apnea-pb-input').value = db.apneaPB || 90;
  document.getElementById('apnea-pb-badge').textContent = `PB: ${fmtMMSS(db.apneaPB || 90)}`;
}

function actualizarPB() {
  const db = cargarDB();
  db.apneaPB = Number(document.getElementById('apnea-pb-input').value) || 90;
  guardarDB(db);
  actualizarVistaPB();
}

function actualizarReglaApnea() {
  const val = document.getElementById('apnea-prep-ritmo').value;
  const el = document.getElementById('apnea-regla-texto');
  if (val === '4-8') {
    el.textContent = '✅ Ritmo 4-8 seleccionado (exhalación larga) para relajar y soltar tensión antes de la apnea.';
  } else {
    el.textContent = '💡 Si notas tensión antes o durante la preparación, cambia a ritmo 4-8.';
  }
}

function iniciarTablaApnea(tipo) {
  const db = cargarDB();
  const pb = db.apneaPB || 90;
  const pct = (Number(document.getElementById('apnea-pct').value) || 50) / 100;
  const prepRitmo = document.getElementById('apnea-prep-ritmo').value;

  const pasos = [];
  if (prepRitmo !== '0') {
    pasos.push({ esPrep: true, ritmo: prepRitmo, rest: 120, hold: 0 });
  }
  for (let i = 0; i < 6; i++) {
    if (tipo === 'CO2') {
      pasos.push({ esPrep: false, rest: Math.max(15, 120 - i * 18), hold: Math.max(15, Math.round(pb * pct)) });
    } else {
      pasos.push({ esPrep: false, rest: 90, hold: Math.max(15, Math.round(pb * (0.40 + i * 0.07))) });
    }
  }

  let idx = 0, enHold = false, seg = pasos[0].rest;
  apneaGanas = [];
  document.getElementById('apnea-runner').style.display = 'block';
  clearInterval(apneaInt);
  sonidoInicioTrabajo();

  function pintar() {
    const p = pasos[idx];
    if (p.esPrep) {
      const [inS, exS] = p.ritmo.split('-').map(Number);
      const pos = (120 - seg) % (inS + exS);
      const guia = pos < inS ? `INHALA (${inS}s)` : `EXHALA (${exS}s)`;
      document.getElementById('apnea-cycle-info').textContent = `Preparación Diafragmática (${p.ritmo}) · ${guia}`;
      document.getElementById('apnea-clock').textContent = fmtMMSS(seg);
      document.getElementById('apnea-next').textContent = `Después empieza Tabla ${tipo}`;
    } else {
      const rondaNum = prepRitmo !== '0' ? idx : idx + 1;
      const totalRondas = prepRitmo !== '0' ? pasos.length - 1 : pasos.length;
      document.getElementById('apnea-cycle-info').textContent = `Tabla ${tipo} · Ronda ${rondaNum}/${totalRondas} · ${enHold ? 'APNEA (RETENCIÓN)' : 'Descanso'}`;
      document.getElementById('apnea-clock').textContent = fmtMMSS(seg);
      document.getElementById('apnea-next').textContent = enHold
        ? `Siguiente descanso: ${fmtMMSS(pasos[idx + 1]?.rest || 0)}`
        : `Siguiente apnea: ${fmtMMSS(p.hold)}`;
    }
  }
  pintar();

  apneaInt = setInterval(() => {
    seg--;
    if (seg > 0 && seg <= 3) sonidoCuentaAtras321();
    if (seg <= 0) {
      const p = pasos[idx];
      if (p.esPrep) {
        idx++;
        enHold = false;
        seg = pasos[idx].rest;
        sonidoInicioDescanso();
      } else if (!enHold) {
        enHold = true;
        seg = p.hold;
        sonidoInicioTrabajo();
      } else {
        idx++;
        if (idx >= pasos.length) {
          sonidoFinCompletado();
          detenerTablaApnea();
          registrarActividadDiaria({
            disciplina: 'Apnea',
            subtipo: `Tabla ${tipo} (PB ${pb}s)`,
            nombre: `Apnea · Tabla ${tipo}`,
            minutos: 8,
            notas: `Preparación diafragmática: ${prepRitmo} · PB: ${pb}s`
          });
          renderInicio();
          alert(`🫁 Tabla Apnea ${tipo} completada y guardada.`);
          return;
        }
        enHold = false;
        seg = pasos[idx].rest;
        sonidoInicioDescanso();
      }
    }
    pintar();
  }, 1000);
}

function marcarGanasRespirar() {
  apneaGanas.push(document.getElementById('apnea-clock').textContent);
  beep(600, 0.08);
  alert(`Punto de ganas de respirar marcado (${apneaGanas.length}).`);
}

function detenerTablaApnea() {
  clearInterval(apneaInt);
  document.getElementById('apnea-runner').style.display = 'none';
}

// ============================================================================
// 3. ESTUDIO (POMODORO, 50/10, 90/20 + CIERRE CON ACTIVE RECALL)
// ============================================================================
function configurarEstudio(minTrabajo, minDescanso, btnEl) {
  document.getElementById('est-min-trabajo').value = minTrabajo;
  document.getElementById('est-min-descanso').value = minDescanso;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  resetEstudioTimer();
}

function resetEstudioTimer() {
  clearInterval(estTimerInt);
  estTimerInt = null;
  estRunning = false;
  estModo = 'work';
  const m = Math.max(1, Number(document.getElementById('est-min-trabajo').value) || 25);
  estSegRest = m * 60;
  document.getElementById('est-fase-lbl').textContent = 'Bloque de Estudio Listo';
  document.getElementById('est-reloj').textContent = fmtMMSS(estSegRest);
  document.getElementById('btn-est-toggle').textContent = '▶ Iniciar Estudio';
}

function toggleEstudioTimer() {
  if (estRunning) {
    clearInterval(estTimerInt);
    estTimerInt = null;
    estRunning = false;
    document.getElementById('btn-est-toggle').textContent = '▶ Reanudar';
    return;
  }
  estRunning = true;
  document.getElementById('btn-est-toggle').textContent = '⏸ Pausar';
  sonidoInicioTrabajo();
  document.getElementById('est-fase-lbl').textContent = estModo === 'work' ? '📚 ESTUDIANDO EN FOCO' : '☕ DESCANSO ACTIVO';

  estTimerInt = setInterval(() => {
    estSegRest--;
    document.getElementById('est-reloj').textContent = fmtMMSS(estSegRest);
    if (estSegRest <= 0) {
      clearInterval(estTimerInt);
      estTimerInt = null;
      estRunning = false;
      sonidoFinCompletado();
      if (estModo === 'work') {
        abrirModalActiveRecall();
      } else {
        alert('🔔 Fin del descanso. ¡Listo para otro bloque!');
        resetEstudioTimer();
      }
    }
  }, 1000);
}

function abrirModalActiveRecall() {
  clearInterval(estTimerInt);
  estTimerInt = null;
  estRunning = false;
  document.getElementById('ar-idea-1').value = '';
  document.getElementById('ar-idea-2').value = '';
  document.getElementById('ar-idea-3').value = '';
  document.getElementById('modal-active-recall').style.display = 'flex';
}

function guardarBloqueEstudioRecall(saltado) {
  const asig = document.getElementById('est-asignatura').value.trim() || 'Estudio General';
  const obj = document.getElementById('est-objetivo').value.trim();
  const mins = Number(document.getElementById('est-min-trabajo').value) || 25;
  const estrellas = Number(document.getElementById('ar-estrellas').value) || 4;
  const ideas = saltado ? [] : [
    document.getElementById('ar-idea-1').value.trim(),
    document.getElementById('ar-idea-2').value.trim(),
    document.getElementById('ar-idea-3').value.trim()
  ].filter(Boolean);

  const resumenNotas = ideas.length
    ? `Active Recall (${'⭐'.repeat(estrellas)}):\n• ` + ideas.join('\n• ')
    : (obj ? `Objetivo: ${obj}` : 'Bloque completado');

  const db = cargarDB();
  db.estudioHistorial.unshift({
    id: 'est-' + Date.now(),
    fecha: hoyISO(),
    hora: horaActualHHMM(),
    asignatura: asig,
    minutos: mins,
    ideas,
    estrellas: saltado ? 0 : estrellas
  });
  guardarDB(db);

  registrarActividadDiaria({
    disciplina: 'Estudio',
    subtipo: `${asig} (${mins} min)`,
    nombre: `Estudio · ${asig}`,
    minutos: mins,
    notas: resumenNotas
  });

  document.getElementById('modal-active-recall').style.display = 'none';
  renderInicio();
  renderHistorialEstudio();

  // Pasa automáticamente al temporizador de descanso
  const descMin = Math.max(1, Number(document.getElementById('est-min-descanso').value) || 5);
  estModo = 'break';
  estSegRest = descMin * 60;
  document.getElementById('est-fase-lbl').textContent = `☕ Descanso (${descMin} min)`;
  document.getElementById('est-reloj').textContent = fmtMMSS(estSegRest);
  document.getElementById('btn-est-toggle').textContent = '▶ Iniciar Descanso';
}

function renderHistorialEstudio() {
  const db = cargarDB();
  const list = db.estudioHistorial || [];
  document.getElementById('estudio-historial-lista').innerHTML = list.slice(0, 10).map(s => `
    <div class="card">
      <div class="flex-between">
        <strong>📚 ${s.asignatura} (${s.minutos} min)</strong>
        <span class="muted">${s.fecha} · ${s.hora}</span>
      </div>
      ${s.estrellas ? `<div>${'⭐'.repeat(s.estrellas)}</div>` : ''}
      ${s.ideas?.length ? `<ul style="margin:0.4rem 0 0; padding-left:1.2rem; font-size:0.88rem;">${s.ideas.map(i => `<li>${i}</li>`).join('')}</ul>` : ''}
    </div>
  `).join('');
}

function lanzarSuspiroDesdeEstudio() {
  cambiarModoMente('respirar');
  seleccionarCatRespiracion('foco', null);
  elegirTecnicaRespiracion('r_susp');
}

// ============================================================================
// 4. ATLAS ANATÓMICO EN ESPAÑOL (TODAS EDITABLES, BORRABLES Y AMPLIABLES)
// ============================================================================

// Combina tarjetas propias + tarjetas base (aplicando ediciones y ocultando las borradas)
function obtenerTodasLasTarjetasAnatomia() {
  const db = cargarDB();
  const base = (typeof ANATOMIA_ES !== 'undefined' && Array.isArray(ANATOMIA_ES)) ? ANATOMIA_ES : [];
  const propias = Array.isArray(db.anatomiaPersonalizadas) ? db.anatomiaPersonalizadas : [];
  const ocultas = new Set(Array.isArray(db.anatomiaOcultas) ? db.anatomiaOcultas : []);
  const editadas = db.anatomiaEditadas || {};

  const baseFiltradas = base
    .filter(item => !ocultas.has(item.id))
    .map(item => editadas[item.id] ? { ...item, ...editadas[item.id] } : item);

  return [...propias, ...baseFiltradas];
}

// Abre el modal para crear una tarjeta nueva o editar una existente (si se pasa su id)
function abrirModalNuevaTarjetaAnatomia(editId = '') {
  const todas = obtenerTodasLasTarjetasAnatomia();
  const regiones = [...new Set(todas.map(a => a.region).filter(Boolean))];
  const dl = document.getElementById('datalist-regiones-anat');
  if (dl) {
    dl.innerHTML = regiones.map(r => `<option value="${r}"></option>`).join('');
  }

  const tarjeta = editId ? todas.find(t => t.id === editId) : null;
  const tituloModal = document.getElementById('nt-anat-modal-titulo');
  if (tituloModal) {
    tituloModal.textContent = tarjeta ? '✎ Editar Tarjeta' : '➕ Nueva Tarjeta de Repaso';
  }

  document.getElementById('nt-anat-edit-id').value = tarjeta ? tarjeta.id : '';
  document.getElementById('nt-anat-nombre').value = tarjeta ? tarjeta.nombre : '';
  document.getElementById('nt-anat-en').value = tarjeta ? (tarjeta.nombreEn || '') : '';
  document.getElementById('nt-anat-region').value = tarjeta
    ? tarjeta.region
    : ((anatRegionActiva && anatRegionActiva !== 'Todas') ? anatRegionActiva : (regiones[0] || 'General'));
  document.getElementById('nt-anat-origen').value = tarjeta ? (tarjeta.origen || '') : '';
  document.getElementById('nt-anat-insercion').value = tarjeta ? (tarjeta.insercion || '') : '';
  document.getElementById('nt-anat-funcion').value = tarjeta ? (tarjeta.funcion || '') : '';

  document.getElementById('modal-nueva-tarjeta-anat').style.display = 'flex';
}

// Guarda tanto una tarjeta nueva como la edición de cualquier tarjeta antigua o propia
function guardarNuevaTarjetaAnatomia() {
  const nombre = document.getElementById('nt-anat-nombre').value.trim();
  if (!nombre) return alert('Escribe el nombre o título de la tarjeta.');

  const editId = document.getElementById('nt-anat-edit-id').value.trim();
  const datos = {
    nombre,
    nombreEn: document.getElementById('nt-anat-en').value.trim() || 'Tarjeta de repaso',
    region: document.getElementById('nt-anat-region').value.trim() || 'General',
    origen: document.getElementById('nt-anat-origen').value.trim() || 'Sin especificar',
    insercion: document.getElementById('nt-anat-insercion').value.trim() || 'Sin especificar',
    funcion: document.getElementById('nt-anat-funcion').value.trim() || 'Sin especificar'
  };

  const db = cargarDB();
  if (!Array.isArray(db.anatomiaPersonalizadas)) db.anatomiaPersonalizadas = [];
  if (!db.anatomiaEditadas) db.anatomiaEditadas = {};

  if (editId) {
    const idxPropia = db.anatomiaPersonalizadas.findIndex(t => t.id === editId);
    if (idxPropia >= 0) {
      db.anatomiaPersonalizadas[idxPropia] = { ...db.anatomiaPersonalizadas[idxPropia], ...datos };
    } else {
      db.anatomiaEditadas[editId] = datos;
    }
  } else {
    db.anatomiaPersonalizadas.unshift({
      id: 'anat_custom_' + Date.now(),
      esPersonalizada: true,
      grupoApp: 'General',
      ...datos
    });
    anatRegionActiva = 'Todas';
    anatIdx = 0;
  }

  guardarDB(db);
  document.getElementById('modal-nueva-tarjeta-anat').style.display = 'none';
  anatVolteada = false;
  renderTarjetaAnatomia();
}

// Borra cualquier tarjeta (si es de las creadas por ti la elimina; si es base, la oculta)
function eliminarTarjetaAnatomia(id) {
  if (!confirm('¿Eliminar esta tarjeta?')) return;
  const db = cargarDB();
  if (!Array.isArray(db.anatomiaPersonalizadas)) db.anatomiaPersonalizadas = [];
  if (!Array.isArray(db.anatomiaOcultas)) db.anatomiaOcultas = [];

  const antes = db.anatomiaPersonalizadas.length;
  db.anatomiaPersonalizadas = db.anatomiaPersonalizadas.filter(t => t.id !== id);
  if (db.anatomiaPersonalizadas.length === antes && !db.anatomiaOcultas.includes(id)) {
    db.anatomiaOcultas.push(id);
  }
  if (db.anatomiaEditadas && db.anatomiaEditadas[id]) {
    delete db.anatomiaEditadas[id];
  }

  guardarDB(db);
  anatIdx = Math.max(0, anatIdx - 1);
  anatVolteada = false;
  renderTarjetaAnatomia();
}

// Pinta los filtros, el botón "+ Nueva tarjeta" y la tarjeta actual
function renderTarjetaAnatomia() {
  const todas = obtenerTodasLasTarjetasAnatomia();
  const strip = document.getElementById('anat-regiones-strip');
  const box = document.getElementById('anat-flashcard-box');
  if (!box) return;

  const regiones = ['Todas', ...new Set(todas.map(a => a.region))];
  if (strip) {
    strip.innerHTML =
      `<button type="button" class="quick-chip" style="background:#0f766e; color:#fff; border-color:#0f766e;" onclick="abrirModalNuevaTarjetaAnatomia('')">+ Nueva tarjeta</button>` +
      regiones.map(r => `
        <button type="button" class="quick-chip ${anatRegionActiva === r ? 'active' : ''}" onclick="filtrarRegionAnatomia('${r}')">${r}</button>
      `).join('');
  }

  if (!todas.length) {
    document.getElementById('anat-contador').textContent = '0 / 0';
    box.innerHTML = '<p class="muted">No hay tarjetas. Pulsa "+ Nueva tarjeta" arriba para crear la primera.</p>';
    return;
  }

  const lista = anatRegionActiva === 'Todas' ? todas : todas.filter(a => a.region === anatRegionActiva);
  if (!lista.length) {
    anatRegionActiva = 'Todas';
    return renderTarjetaAnatomia();
  }
  if (anatIdx >= lista.length) anatIdx = 0;
  const item = lista[anatIdx];
  document.getElementById('anat-contador').textContent = `${anatIdx + 1} / ${lista.length}`;

  const db = cargarDB();
  const foto = db.anatomiaFotos?.[item.id];

  if (!anatVolteada) {
    box.innerHTML = `
      <span class="badge-blue">${item.region}</span>
      ${foto ? `<img src="${foto}" style="max-height:145px; border-radius:12px; margin-top:0.6rem;" />` : `<div style="font-size:2.6rem; margin:0.6rem 0;">🦴</div>`}
      <h2 style="margin:0.25rem 0;">${item.nombre}</h2>
      <div class="muted">${item.nombreEn || ''}</div>
      <small style="color:var(--primary); font-weight:700; margin-top:0.75rem;">Toca la tarjeta para ver el reverso, editar o borrar</small>
    `;
  } else {
    box.innerHTML = `
      <span class="badge-blue" style="background:#dcfce7; color:#166534;">${item.nombre}</span>
      <div class="anat-datos">
        <p><strong>Origen / Punto 1:</strong> ${item.origen}</p>
        <p><strong>Inserción / Punto 2:</strong> ${item.insercion}</p>
        <p><strong>Función / Detalle:</strong> ${item.funcion}</p>
      </div>
      <div class="btn-row-2 mt-1" onclick="event.stopPropagation()" style="width:100%;">
        <button type="button" class="btn-primary-full" style="padding:0.55rem; font-size:0.82rem;" onclick="verEjerciciosDeMusculo('${item.grupoApp || 'General'}')">🏋️ Ver ejercicios</button>
        <label class="btn-outline-full" style="padding:0.55rem; font-size:0.82rem; cursor:pointer;">
          📷 Foto tarjeta
          <input type="file" accept="image/*" onchange="subirFotoTarjetaAnatomia(event,'${item.id}')" hidden />
        </label>
      </div>
      <div class="btn-row-2 mt-1" onclick="event.stopPropagation()" style="width:100%;">
        <button type="button" class="btn-ghost-sm" onclick="abrirModalNuevaTarjetaAnatomia('${item.id}')">✎ Editar tarjeta</button>
        <button type="button" class="btn-ghost-sm" style="color:#dc2626;" onclick="eliminarTarjetaAnatomia('${item.id}')">🗑 Borrar tarjeta</button>
      </div>
    `;
  }
}

function filtrarRegionAnatomia(r) {
  anatRegionActiva = r;
  anatIdx = 0;
  anatVolteada = false;
  renderTarjetaAnatomia();
}
function voltearTarjetaAnatomia() { anatVolteada = !anatVolteada; renderTarjetaAnatomia(); }
function siguienteTarjetaAnatomia() {
  const lista = anatRegionActiva === 'Todas' ? obtenerTodasLasTarjetasAnatomia() : obtenerTodasLasTarjetasAnatomia().filter(a => a.region === anatRegionActiva);
  if (!lista.length) return;
  anatIdx = (anatIdx + 1) % lista.length;
  anatVolteada = false;
  renderTarjetaAnatomia();
}
function anteriorTarjetaAnatomia() {
  const lista = anatRegionActiva === 'Todas' ? obtenerTodasLasTarjetasAnatomia() : obtenerTodasLasTarjetasAnatomia().filter(a => a.region === anatRegionActiva);
  if (!lista.length) return;
  anatIdx = (anatIdx - 1 + lista.length) % lista.length;
  anatVolteada = false;
  renderTarjetaAnatomia();
}

function subirFotoTarjetaAnatomia(event, anatId) {
  const f = event.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    const db = cargarDB();
    if (!db.anatomiaFotos) db.anatomiaFotos = {};
    db.anatomiaFotos[anatId] = ev.target.result;
    guardarDB(db);
    renderTarjetaAnatomia();
  };
  r.readAsDataURL(f);
}

function verEjerciciosDeMusculo(grupoApp) {
  abrirCatalogoEjercicios();
  const sel = document.getElementById('cat-filtro-musculo');
  if (sel) {
    sel.value = grupoApp;
    renderCatalogoEjercicios();
  }
}

function verAnatomiaDeEjercicioActual() {
  const db = cargarDB();
  const ej = db.catalogoEjercicios.find(x => x.id === ejercicioSeleccionadoId);
  if (!ej) return;
  const todas = obtenerTodasLasTarjetasAnatomia();
  const relacionados = todas.filter(a => a.grupoApp === ej.musculo);
  document.getElementById('anat-modal-titulo').textContent = `🦴 Anatomía · ${ej.musculo}`;
  document.getElementById('anat-modal-cuerpo').innerHTML = relacionados.length
    ? relacionados.map(a => `
        <div class="anat-datos">
          <strong>${a.nombre} (${a.nombreEn || ''})</strong>
          <p><strong>Origen:</strong> ${a.origen}</p>
          <p><strong>Inserción:</strong> ${a.insercion}</p>
          <p><strong>Función:</strong> ${a.funcion}</p>
        </div>
      `).join('')
    : '<p class="muted">Consulta el Atlas Anatómico en la pestaña Mente.</p>';
  document.getElementById('modal-anatomia-detalle').style.display = 'flex';
}