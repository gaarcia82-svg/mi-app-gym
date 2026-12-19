// ============================================================================
// WODS.JS - Motor del Módulo WODs y Ejercicios (Cuerpo y Rendimiento)
// ============================================================================

let wodSubtab = 'wods';
let wodFiltroGrupo = 'Todos';
let wodSeleccionadoId = 'wod-fran';
let wodConfigActiva = null;

// Variables del temporizador (estado en memoria)
let wodInt = null;
let wodFase = 'idle'; // 'idle' | 'prep' | 'work' | 'rest'
let wodSeg = 0;
let wodPrepSeg = 0;
let wodRestSeg = 0;
let wodRondas = 0;
let wodMinutoEmom = 1;

// Variables del visor de zoom a pantalla completa (lightbox)
let wodZoomEjId = null;
let wodZoomFotos = [];
let wodZoomIdx = 0;

function escaparWod(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function obtenerEstadoWods() {
  const db = cargarDB();
  const raw = db.wodsData || {};
  return {
    fotos: raw.fotos && typeof raw.fotos === 'object' ? raw.fotos : {},
    customWods: Array.isArray(raw.customWods) ? raw.customWods : [],
    historial: Array.isArray(raw.historial) ? raw.historial : []
  };
}

function guardarEstadoWods(estado) {
  const db = cargarDB();
  db.wodsData = estado;
  guardarDB(db);
}

function obtenerTodosLosWods() {
  const est = obtenerEstadoWods();
  return [...est.customWods, ...WODS_CATALOGO_DEFECTO];
}

function obtenerFotosDeEjercicioWod(ej) {
  if (!ej) return [];
  const est = obtenerEstadoWods();
  const guardadas = est.fotos[ej.id] || {};
  const f1 = guardadas.img1 !== undefined ? guardadas.img1 : (ej.img1 || '');
  const f2 = guardadas.img2 !== undefined ? guardadas.img2 : (ej.img2 || '');
  return [f1, f2].filter(Boolean);
}

function obtenerFotoSlotWod(ej, slot) {
  if (!ej) return '';
  const est = obtenerEstadoWods();
  const guardadas = est.fotos[ej.id] || {};
  const clave = slot === 1 ? 'img1' : 'img2';
  return guardadas[clave] !== undefined ? guardadas[clave] : (ej[clave] || '');
}

// --- NAVEGACIÓN PRINCIPAL DEL MÓDULO ---
function abrirModuloWods() {
  navegar('wods');
  renderModuloWodsCompleto();
}

function renderModuloWodsCompleto() {
  cambiarSubtabWods(wodSubtab);
}

function cambiarSubtabWods(tab) {
  wodSubtab = tab;
  ['wods', 'ejercicios', 'glosario'].forEach(p => {
    const panel = document.getElementById(`wod-panel-${p}`);
    const btn = document.getElementById(`wod-tab-${p}`);
    if (panel) panel.style.display = p === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === tab);
  });

  if (tab === 'wods') renderListaWods();
  if (tab === 'ejercicios') renderEnciclopediaWods();
  if (tab === 'glosario') renderGlosarioWods();
}

function filtrarGrupoWods(grupo, btn) {
  wodFiltroGrupo = grupo;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }
  renderListaWods();
}

// --- PESTAÑA 1: LISTA DE LOS 42 WODS + WORKSPACE EN VIVO ---
function renderListaWods() {
  const q = document.getElementById('wod-buscar')?.value || '';
  const todos = obtenerTodosLosWods();
  const est = obtenerEstadoWods();

  const filtrados = todos.filter(w => {
    const okGrupo = wodFiltroGrupo === 'Todos' || w.grupo === wodFiltroGrupo;
    const okTexto = coincideBusqueda(`${w.nombre} ${w.grupo} ${w.formato} ${w.prescripcion}`, q);
    return okGrupo && okTexto;
  });

  const box = document.getElementById('wod-lista-grid');
  if (box) {
    box.innerHTML = filtrados.length ? filtrados.map(w => {
      const veces = est.historial.filter(h => h.wodId === w.id).length;
      const activo = w.id === wodSeleccionadoId;
      return `
        <button type="button" class="wod-list-chip ${activo ? 'active' : ''}" onclick="seleccionarWod('${w.id}', true)">
          <div style="text-align:left; min-width:0;">
            <strong>${escaparWod(w.nombre)}</strong>
            <small>${escaparWod(w.grupo)} · ${escaparWod(w.formato)} · ${w.minutos}m</small>
          </div>
          ${veces > 0 ? `<span class="badge-blue" style="font-size:0.7rem;">${veces}×</span>` : ''}
        </button>`;
    }).join('') : '<p class="muted" style="padding:0.4rem;">No hay WODs con ese filtro.</p>';
  }

  if (!todos.some(x => x.id === wodSeleccionadoId)) {
    wodSeleccionadoId = todos[0]?.id || 'wod-fran';
  }
  seleccionarWod(wodSeleccionadoId, !wodConfigActiva || wodConfigActiva.id !== wodSeleccionadoId);
}

function seleccionarWod(id, reiniciar = true) {
  const todos = obtenerTodosLosWods();
  const w = todos.find(x => x.id === id) || todos[0];
  if (!w) return;
  wodSeleccionadoId = w.id;

  if (reiniciar) {
    detenerTimerWod(false);
    wodRondas = 0;
    wodMinutoEmom = 1;
    wodConfigActiva = {
      id: w.id,
      nombre: w.nombre,
      grupo: w.grupo,
      formato: w.formato,
      minutos: Number(w.minutos) || 20,
      rondas: Number(w.rondas) || 0,
      descansoSeg: Number(w.descansoSeg) || 0,
      pesoKg: Number(w.pesoDefecto) || 0,
      chalecoKg: Number(w.chalecoDefecto) || 0,
      modalidad: w.rxDefecto || 'Rx',
      prescripcion: w.prescripcion || '',
      ejercicios: Array.isArray(w.ejercicios) ? w.ejercicios.slice() : []
    };
    const esCuentaAtras = /AMRAP|EMOM/i.test(wodConfigActiva.formato);
    wodSeg = esCuentaAtras ? wodConfigActiva.minutos * 60 : 0;
    const inpExtra = document.getElementById('wod-reps-extra');
    if (inpExtra) inpExtra.value = 0;
  }

  // Resalta el botón activo en la lista
  document.querySelectorAll('.wod-list-chip').forEach(el => {
    el.classList.toggle('active', el.getAttribute('onclick')?.includes(`'${w.id}'`));
  });

  pintarWorkspaceWod(w);
}

function restaurarDefectoWodActual() {
  seleccionarWod(wodSeleccionadoId, true);
  if (typeof beep === 'function') beep(560, 0.1);
}

function pintarWorkspaceWod(wBase) {
  const cfg = wodConfigActiva;
  const est = obtenerEstadoWods();
  const intentos = est.historial.filter(h => h.wodId === cfg.id);

  document.getElementById('wod-det-titulo').textContent = cfg.nombre;
  document.getElementById('wod-det-grupo-badge').textContent = `${cfg.grupo} · ${cfg.formato}`;

  const prBadge = document.getElementById('wod-det-pr-badge');
  if (prBadge) {
    if (intentos.length) {
      const mejor = obtenerMejorMarcaWod(intentos, cfg.formato);
      prBadge.textContent = `🏆 Mejor: ${mejor}`;
      prBadge.style.display = 'inline-block';
    } else {
      prBadge.style.display = 'none';
    }
  }

  document.getElementById('wod-det-prescripcion').textContent = cfg.prescripcion;

  // Sincroniza los campos modificables
  document.getElementById('wod-cfg-formato').value = cfg.formato;
  document.getElementById('wod-cfg-minutos').value = cfg.minutos;
  document.getElementById('wod-cfg-rondas').value = cfg.rondas;
  document.getElementById('wod-cfg-descanso').value = cfg.descansoSeg;
  document.getElementById('wod-cfg-peso').value = cfg.pesoKg;
  document.getElementById('wod-cfg-chaleco').value = cfg.chalecoKg;
  document.getElementById('wod-cfg-modalidad').value = cfg.modalidad;
  document.getElementById('wod-cfg-prescripcion').value = cfg.prescripcion;

  // Tira visual de fotos de los ejercicios a realizar en este WOD
  const ejs = cfg.ejercicios.map(eid => WODS_EJERCICIOS_BASE.find(e => e.id === eid)).filter(Boolean);
  const tira = document.getElementById('wod-fotos-tira');
  if (tira) {
    tira.innerHTML = ejs.length ? ejs.map(ej => {
      const foto1 = obtenerFotoSlotWod(ej, 1) || obtenerFotoSlotWod(ej, 2);
      return `
        <div class="wod-ej-mini-card">
          <div class="wod-mini-media-wrap">
            ${foto1
              ? `<img src="${foto1}" alt="${escaparWod(ej.nombre)}"
                      onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                      ondblclick="abrirZoomEjercicioWod('${ej.id}', 0)"
                      onclick="mostrarConsejoRapidoWod('${ej.id}')" />
                 <div class="wod-mini-placeholder" style="display:none;" onclick="abrirModalFotoWod('${ej.id}')">📷 Añadir foto</div>`
              : `<div class="wod-mini-placeholder" onclick="abrirModalFotoWod('${ej.id}')">📷 Añadir foto</div>`
            }
            <button type="button" class="wod-zoom-fab" title="Ampliar foto" onclick="event.stopPropagation(); abrirZoomEjercicioWod('${ej.id}', 0)">🔍</button>
          </div>
          <div class="wod-mini-info" onclick="mostrarConsejoRapidoWod('${ej.id}')">
            <strong>${escaparWod(ej.nombre)}</strong>
            <small>Toca: consejos · 2×/🔍: grande</small>
          </div>
        </div>`;
    }).join('') : '<p class="muted">Este WOD no tiene ejercicios vinculados con foto.</p>';
  }

  const consejoBox = document.getElementById('wod-consejo-rapido-box');
  if (consejoBox) consejoBox.style.display = 'none';

  // Botón de descanso entre rondas (visible si tiene descanso configurado)
  const btnDesc = document.getElementById('btn-wod-descanso');
  if (btnDesc) {
    btnDesc.style.display = cfg.descansoSeg > 0 ? 'block' : 'none';
    btnDesc.textContent = `😮‍💨 Descanso (${fmtMMSS(cfg.descansoSeg)})`;
  }

  actualizarUiTimerWod();
  renderHistorialEsteWod(intentos);
}

function obtenerMejorMarcaWod(intentos, formato) {
  if (/AMRAP/i.test(formato)) {
    const top = [...intentos].sort((a, b) => (b.rondas * 1000 + (b.repsExtra || 0)) - (a.rondas * 1000 + (a.repsExtra || 0)))[0];
    return `${top.rondas} rnd${top.repsExtra ? ' + ' + top.repsExtra : ''}`;
  }
  const conTiempo = intentos.filter(x => x.segundos > 0).sort((a, b) => a.segundos - b.segundos);
  if (conTiempo.length) return fmtMMSS(conTiempo[0].segundos);
  return `${intentos[0].rondas || 1} rnd`;
}

// Muestra consejos técnicos y escalado sin salir del WOD en vivo
function mostrarConsejoRapidoWod(ejId) {
  const ej = WODS_EJERCICIOS_BASE.find(e => e.id === ejId);
  const box = document.getElementById('wod-consejo-rapido-box');
  if (!ej || !box) return;

  box.style.display = 'block';
  box.innerHTML = `
    <div class="flex-between mb-1">
      <strong style="color:var(--primary);">💡 ${escaparWod(ej.nombre)}</strong>
      <div style="display:flex; gap:0.3rem;">
        <button type="button" class="btn-ghost-sm" onclick="abrirModalFotoWod('${ej.id}')">📷 Foto</button>
        <button type="button" class="btn-ghost-sm" onclick="abrirZoomEjercicioWod('${ej.id}', 0)">🔍 Grande</button>
        <button type="button" class="btn-ghost-sm" onclick="document.getElementById('wod-consejo-rapido-box').style.display='none'">✕</button>
      </div>
    </div>
    <p style="margin:0.25rem 0; font-size:0.86rem;"><strong>Cómo hacerlo:</strong> ${escaparWod(ej.comoHacerlo)}</p>
    <p style="margin:0.25rem 0; font-size:0.84rem; color:#b45309;"><strong>⚠️ Evita:</strong> ${escaparWod(ej.errores)}</p>
    <p style="margin:0.25rem 0; font-size:0.84rem; color:#047857;"><strong>🟢 Si no te sale (Escalado):</strong> ${escaparWod(ej.escalado)}</p>
    <p class="muted" style="margin:0.25rem 0 0; font-size:0.8rem;"><strong>🌬️ Respiración:</strong> ${escaparWod(ej.respiracion)}</p>
  `;
}

// Aplica al instante cualquier cambio en tiempo, rondas, formato, peso o texto
function aplicarAjustesWod() {
  if (!wodConfigActiva) return;
  wodConfigActiva.formato = document.getElementById('wod-cfg-formato').value;
  wodConfigActiva.minutos = Math.max(1, Number(document.getElementById('wod-cfg-minutos').value) || 20);
  wodConfigActiva.rondas = Math.max(0, Number(document.getElementById('wod-cfg-rondas').value) || 0);
  wodConfigActiva.descansoSeg = Math.max(0, Number(document.getElementById('wod-cfg-descanso').value) || 0);
  wodConfigActiva.pesoKg = Math.max(0, Number(document.getElementById('wod-cfg-peso').value) || 0);
  wodConfigActiva.chalecoKg = Math.max(0, Number(document.getElementById('wod-cfg-chaleco').value) || 0);
  wodConfigActiva.modalidad = document.getElementById('wod-cfg-modalidad').value;
  wodConfigActiva.prescripcion = document.getElementById('wod-cfg-prescripcion').value;

  document.getElementById('wod-det-grupo-badge').textContent = `${wodConfigActiva.grupo} · ${wodConfigActiva.formato}`;
  document.getElementById('wod-det-prescripcion').textContent = wodConfigActiva.prescripcion;

  detenerTimerWod(false);
  const esCuentaAtras = /AMRAP|EMOM/i.test(wodConfigActiva.formato);
  wodSeg = esCuentaAtras ? wodConfigActiva.minutos * 60 : 0;
  wodMinutoEmom = 1;

  const btnDesc = document.getElementById('btn-wod-descanso');
  if (btnDesc) {
    btnDesc.style.display = wodConfigActiva.descansoSeg > 0 ? 'block' : 'none';
    btnDesc.textContent = `😮‍💨 Descanso (${fmtMMSS(wodConfigActiva.descansoSeg)})`;
  }
  actualizarUiTimerWod();
}

// --- MOTOR DE TEMPORIZADOR INTELIGENTE (3-2-1 + EMOM + AMRAP + FOR TIME + DESCANSO) ---
function toggleTimerWod() {
  if (!wodConfigActiva) return;

  if (wodFase === 'work' || wodFase === 'prep' || wodFase === 'rest') {
    detenerTimerWod(true);
    return;
  }

  const esCuentaAtras = /AMRAP|EMOM/i.test(wodConfigActiva.formato);
  const esEmom = /EMOM/i.test(wodConfigActiva.formato);
  const capSeg = wodConfigActiva.minutos * 60;

  // Si empieza desde cero, arranca con 3 segundos de preparación hablados
  const empezandoNuevo = (esCuentaAtras && wodSeg === capSeg) || (!esCuentaAtras && wodSeg === 0);
  if (empezandoNuevo) {
    wodFase = 'prep';
    wodPrepSeg = 3;
    if (typeof hablarEnVivo === 'function') hablarEnVivo('Preparados, tres');
    if (typeof sonidoCuentaAtras321 === 'function') sonidoCuentaAtras321();
  } else {
    wodFase = 'work';
    if (typeof beep === 'function') beep(720, 0.12);
  }

  actualizarUiTimerWod();

  wodInt = setInterval(() => {
    if (wodFase === 'prep') {
      wodPrepSeg--;
      if (wodPrepSeg === 2) { if (typeof hablarEnVivo === 'function') hablarEnVivo('dos'); if (typeof sonidoCuentaAtras321 === 'function') sonidoCuentaAtras321(); }
      else if (wodPrepSeg === 1) { if (typeof hablarEnVivo === 'function') hablarEnVivo('uno'); if (typeof sonidoCuentaAtras321 === 'function') sonidoCuentaAtras321(); }
      else if (wodPrepSeg <= 0) {
        wodFase = 'work';
        if (typeof sonidoInicioTrabajo === 'function') sonidoInicioTrabajo();
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Ya');
      }
      actualizarUiTimerWod();
      return;
    }

    if (wodFase === 'rest') {
      wodRestSeg--;
      if (wodRestSeg <= 3 && wodRestSeg > 0) {
        if (typeof hablarEnVivo === 'function') hablarEnVivo(String(wodRestSeg));
        if (typeof sonidoCuentaAtras321 === 'function') sonidoCuentaAtras321();
      }
      if (wodRestSeg <= 0) {
        wodFase = 'work';
        if (typeof sonidoInicioTrabajo === 'function') sonidoInicioTrabajo();
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Fin del descanso, vamos');
      }
      actualizarUiTimerWod();
      return;
    }

    // Fase de trabajo real
    if (esCuentaAtras) {
      wodSeg--;
      if (esEmom && wodSeg > 0) {
        const segEnMinuto = wodSeg % 60;
        if (segEnMinuto <= 3 && segEnMinuto > 0 && typeof beep === 'function') beep(580, 0.08);
        if (segEnMinuto === 0) {
          wodMinutoEmom++;
          wodRondas++;
          if (typeof sonidoInicioTrabajo === 'function') sonidoInicioTrabajo();
          if (typeof hablarEnVivo === 'function') hablarEnVivo(`Minuto ${wodMinutoEmom}`);
        }
      } else {
        if (wodSeg === 60 && typeof hablarEnVivo === 'function') hablarEnVivo('Último minuto');
        if (wodSeg <= 10 && wodSeg >= 1) {
          if (typeof hablarEnVivo === 'function') hablarEnVivo(String(wodSeg));
          if (wodSeg <= 5 && typeof beep === 'function') beep(640, 0.09);
        }
      }

      if (wodSeg <= 0) {
        wodSeg = 0;
        detenerTimerWod(false);
        if (typeof sonidoFinCompletado === 'function') sonidoFinCompletado();
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Tiempo, WOD terminado');
      }
    } else {
      wodSeg++;
      if (wodSeg === capSeg) {
        if (typeof sonidoFinCompletado === 'function') sonidoFinCompletado();
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Tiempo límite alcanzado');
      }
    }

    actualizarUiTimerWod();
  }, 1000);
}

function iniciarDescansoRondaWod() {
  if (!wodConfigActiva || !wodConfigActiva.descansoSeg) return;
  wodRondas++;
  wodRestSeg = wodConfigActiva.descansoSeg;
  wodFase = 'rest';
  if (typeof beep === 'function') beep(480, 0.16);
  if (typeof hablarEnVivo === 'function') hablarEnVivo(`Descanso de ${Math.round(wodRestSeg / 60)} minutos`);
  if (!wodInt) toggleTimerWod();
  actualizarUiTimerWod();
}

function detenerTimerWod(esPausa = false) {
  clearInterval(wodInt);
  wodInt = null;
  wodFase = 'idle';
  const btn = document.getElementById('btn-wod-play');
  if (btn) btn.textContent = esPausa ? '▶ Reanudar' : '▶ Iniciar WOD';
  actualizarUiTimerWod();
}

function reiniciarTimerWod() {
  detenerTimerWod(false);
  wodRondas = 0;
  wodMinutoEmom = 1;
  const esCuentaAtras = /AMRAP|EMOM/i.test(wodConfigActiva?.formato || '');
  wodSeg = esCuentaAtras ? (wodConfigActiva?.minutos || 20) * 60 : 0;
  actualizarUiTimerWod();
}

function ajustarRondasWod(delta) {
  wodRondas = Math.max(0, wodRondas + delta);
  if (typeof beep === 'function') beep(delta > 0 ? 700 : 420, 0.09);
  actualizarUiTimerWod();
}

function actualizarUiTimerWod() {
  const estEl = document.getElementById('wod-timer-estado');
  const relojEl = document.getElementById('wod-reloj');
  const subEl = document.getElementById('wod-subinfo');
  const btnPlay = document.getElementById('btn-wod-play');
  const rndEl = document.getElementById('wod-rondas-contador');
  const objEl = document.getElementById('wod-rondas-objetivo');

  if (btnPlay) {
    btnPlay.textContent = wodFase === 'idle' ? '▶ Iniciar WOD' : '⏸ Pausar';
  }

  if (estEl) {
    if (wodFase === 'prep') estEl.textContent = '🟡 PREPÁRATE...';
    else if (wodFase === 'rest') estEl.textContent = '😮‍💨 DESCANSO ENTRE RONDAS';
    else if (wodFase === 'work') estEl.textContent = '🔥 ¡WOD EN MARCHA!';
    else estEl.textContent = `Listo · ${wodConfigActiva?.formato || ''}`;
  }

  if (relojEl) {
    if (wodFase === 'prep') relojEl.textContent = `00:0${wodPrepSeg}`;
    else if (wodFase === 'rest') relojEl.textContent = fmtMMSS(wodRestSeg);
    else relojEl.textContent = fmtMMSS(wodSeg);
  }

  if (subEl && wodConfigActiva) {
    if (/EMOM/i.test(wodConfigActiva.formato)) {
      subEl.textContent = `Minuto ${wodMinutoEmom} de ${wodConfigActiva.minutos}`;
    } else if (/AMRAP/i.test(wodConfigActiva.formato)) {
      subEl.textContent = `Cuenta atrás · ${wodConfigActiva.minutos} min`;
    } else {
      subEl.textContent = `Tiempo límite (Cap): ${wodConfigActiva.minutos}:00`;
    }
  }

  if (rndEl) rndEl.textContent = String(wodRondas);
  if (objEl) objEl.textContent = wodConfigActiva?.rondas ? `de ${wodConfigActiva.rondas}` : 'rondas';
}

// --- GUARDADO EN HISTORIAL PROPIO + REGISTRO DIARIO GLOBAL ---
function guardarSesionWod() {
  if (!wodConfigActiva) return;
  detenerTimerWod(false);

  const repsExtra = Math.max(0, Number(document.getElementById('wod-reps-extra')?.value) || 0);
  const notas = (document.getElementById('wod-notas-sesion')?.value || '').trim();
  const esCuentaAtras = /AMRAP|EMOM/i.test(wodConfigActiva.formato);
  const segTrabajados = esCuentaAtras
    ? Math.max(60, (wodConfigActiva.minutos * 60) - wodSeg)
    : Math.max(1, wodSeg);
  const minUsados = Math.max(1, Math.round(segTrabajados / 60));

  const registroWod = {
    id: 'wh-' + Date.now(),
    wodId: wodConfigActiva.id,
    nombre: wodConfigActiva.nombre,
    fecha: hoyISO(),
    hora: typeof horaActualHHMM === 'function' ? horaActualHHMM() : '',
    formato: wodConfigActiva.formato,
    modalidad: wodConfigActiva.modalidad,
    segundos: segTrabajados,
    rondas: wodRondas,
    repsExtra,
    pesoKg: wodConfigActiva.pesoKg,
    chalecoKg: wodConfigActiva.chalecoKg,
    notas
  };

  const est = obtenerEstadoWods();
  est.historial.unshift(registroWod);
  guardarEstadoWods(est);

  const resumenTxt = [
    `${wodConfigActiva.modalidad}`,
    `${wodRondas} rondas${repsExtra ? ' + ' + repsExtra + ' reps' : ''}`,
    `Tiempo ${fmtMMSS(segTrabajados)}`,
    wodConfigActiva.pesoKg ? `Peso ${wodConfigActiva.pesoKg} kg` : '',
    wodConfigActiva.chalecoKg ? `Chaleco ${wodConfigActiva.chalecoKg} kg` : '',
    notas
  ].filter(Boolean).join(' · ');

  registrarActividadDiaria({
    disciplina: 'WOD / CrossFit',
    subtipo: `${wodConfigActiva.formato} · ${wodConfigActiva.modalidad}`,
    nombre: `WOD · ${wodConfigActiva.nombre}`,
    minutos: minUsados,
    segundos: segTrabajados,
    volumen: 0,
    musculos: { General: Math.max(1, wodRondas || 1) },
    notas: resumenTxt
  });

  if (document.getElementById('wod-notas-sesion')) document.getElementById('wod-notas-sesion').value = '';
  if (typeof renderInicio === 'function') renderInicio();
  if (typeof beep === 'function') beep(820, 0.2);

  renderListaWods();
  alert(`🏆 ¡WOD "${wodConfigActiva.nombre}" guardado!\n${resumenTxt}`);
}

function renderHistorialEsteWod(intentos) {
  const box = document.getElementById('wod-historial-este');
  if (!box) return;
  box.innerHTML = intentos.length ? intentos.slice(0, 8).map(h => `
    <div class="item-row">
      <div>
        <strong>${escaparWod(h.fecha)}</strong> <span class="badge-blue">${escaparWod(h.modalidad)}</span>
        <div class="muted">${h.rondas} rnd${h.repsExtra ? ' + ' + h.repsExtra : ''} · ⏱ ${fmtMMSS(h.segundos)}${h.pesoKg ? ' · ' + h.pesoKg + ' kg' : ''}${h.chalecoKg ? ' · 🦺 ' + h.chalecoKg + ' kg' : ''}</div>
        ${h.notas ? `<small class="muted">${escaparWod(h.notas)}</small>` : ''}
      </div>
      <button type="button" class="btn-ghost-sm" onclick="borrarHistorialWod('${h.id}')">🗑</button>
    </div>
  `).join('') : '<p class="muted">Aún no tienes marcas guardadas en este WOD. ¡A por la primera!</p>';
}

function borrarHistorialWod(id) {
  if (!confirm('¿Borrar esta marca del historial de este WOD?')) return;
  const est = obtenerEstadoWods();
  est.historial = est.historial.filter(h => h.id !== id);
  guardarEstadoWods(est);
  seleccionarWod(wodSeleccionadoId, false);
}

// --- PESTAÑA 2: ENCICLOPEDIA DE LOS 46 EJERCICIOS ---
function renderEnciclopediaWods() {
  const q = document.getElementById('wod-ej-buscar')?.value || '';
  const zona = document.getElementById('wod-ej-filtro-zona')?.value || '';

  const filtrados = WODS_EJERCICIOS_BASE.filter(e =>
    coincideBusqueda(`${e.nombre} ${e.zona} ${e.comoHacerlo} ${e.escalado}`, q) &&
    (!zona || e.zona === zona)
  );

  const cnt = document.getElementById('wod-ej-contador');
  if (cnt) cnt.textContent = `Mostrando ${filtrados.length} de ${WODS_EJERCICIOS_BASE.length} ejercicios`;

  const box = document.getElementById('wod-ej-lista');
  if (!box) return;

  box.innerHTML = filtrados.length ? filtrados.map(ej => {
    const f1 = obtenerFotoSlotWod(ej, 1);
    const f2 = obtenerFotoSlotWod(ej, 2);
    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div>
            <strong>${escaparWod(ej.nombre)}</strong>
            <div class="muted">${escaparWod(ej.zona)} · ${escaparWod(ej.nivel)}</div>
          </div>
          <button type="button" class="btn-ghost-sm" onclick="abrirModalFotoWod('${ej.id}')">📷 Fotos</button>
        </div>

        <div class="ej-photos-grid mb-1">
          ${[f1, f2].map((src, idx) => `
            <div class="wod-enc-photo-slot">
              ${src
                ? `<img src="${src}" alt="${escaparWod(ej.nombre)} ${idx + 1}"
                        onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                        ondblclick="abrirZoomEjercicioWod('${ej.id}', ${idx})" />
                   <div class="wod-mini-placeholder" style="display:none; height:135px;" onclick="abrirModalFotoWod('${ej.id}')">📷 Subir foto ${idx + 1}</div>
                   <button type="button" class="wod-zoom-fab" onclick="abrirZoomEjercicioWod('${ej.id}', ${idx})" title="Ver en grande">🔍</button>`
                : `<div class="wod-mini-placeholder" style="height:135px;" onclick="abrirModalFotoWod('${ej.id}')">📷 Subir foto ${idx + 1}</div>`
              }
            </div>
          `).join('')}
        </div>

        <p style="margin:0.3rem 0; font-size:0.88rem;"><strong>✅ Cómo se hace:</strong> ${escaparWod(ej.comoHacerlo)}</p>
        <p style="margin:0.3rem 0; font-size:0.84rem; color:#b45309;"><strong>⚠️ Errores a evitar:</strong> ${escaparWod(ej.errores)}</p>
        <p style="margin:0.3rem 0; font-size:0.84rem; color:#047857;"><strong>🟢 Si no te sale (Escalado):</strong> ${escaparWod(ej.escalado)}</p>
        <p class="muted" style="margin:0.25rem 0 0; font-size:0.82rem;"><strong>🌬️ Respiración:</strong> ${escaparWod(ej.respiracion)}</p>
      </div>`;
  }).join('') : '<p class="muted">No hay ejercicios con esa búsqueda.</p>';
}

// --- PESTAÑA 3: GLOSARIO EDUCATIVO ("SI NO ENTIENDES ALGO") ---
function renderGlosarioWods() {
  const box = document.getElementById('wod-glosario-lista');
  if (!box) return;
  box.innerHTML = WODS_GLOSARIO.map(g => `
    <div class="card" style="padding:0.95rem;">
      <div class="flex-between">
        <span class="badge-blue" style="font-size:0.86rem;">${escaparWod(g.sigla)}</span>
        <strong style="font-size:0.9rem; flex:1;">${escaparWod(g.titulo)}</strong>
      </div>
      <p style="margin:0.45rem 0 0; font-size:0.88rem; line-height:1.45;">${escaparWod(g.desc)}</p>
    </div>
  `).join('');
}

// --- VISOR DE FOTOS A PANTALLA COMPLETA (DOBLE CLIC O BOTÓN 🔍) ---
function abrirZoomEjercicioWod(ejId, idx = 0) {
  const ej = WODS_EJERCICIOS_BASE.find(e => e.id === ejId);
  if (!ej) return;
  const fotos = obtenerFotosDeEjercicioWod(ej);
  if (!fotos.length) {
    abrirModalFotoWod(ejId);
    return;
  }

  wodZoomEjId = ejId;
  wodZoomFotos = fotos;
  wodZoomIdx = Math.min(idx, fotos.length - 1);

  document.getElementById('wod-zoom-titulo').textContent = ej.nombre;
  document.getElementById('wod-zoom-consejos').innerHTML = `
    <p style="margin:0.2rem 0;"><strong>Cómo hacerlo:</strong> ${escaparWod(ej.comoHacerlo)}</p>
    <p style="margin:0.2rem 0; color:#86efac;"><strong>Alternativa fácil:</strong> ${escaparWod(ej.escalado)}</p>
  `;
  actualizarImagenZoomWod();
  document.getElementById('modal-wod-zoom').style.display = 'flex';
}

function actualizarImagenZoomWod() {
  document.getElementById('wod-zoom-img').src = wodZoomFotos[wodZoomIdx];
  document.getElementById('wod-zoom-contador').textContent = `${wodZoomIdx + 1} / ${wodZoomFotos.length}`;
  const nav = document.getElementById('wod-zoom-nav');
  if (nav) nav.style.display = wodZoomFotos.length > 1 ? 'flex' : 'none';
}

function cambiarFotoZoomWod(delta) {
  if (!wodZoomFotos.length) return;
  wodZoomIdx = (wodZoomIdx + delta + wodZoomFotos.length) % wodZoomFotos.length;
  actualizarImagenZoomWod();
}

// --- SUBIR O PEGAR FOTOS DE UN EJERCICIO (CON COMPRESIÓN AUTOMÁTICA) ---
function abrirModalFotoWod(ejId) {
  const ej = WODS_EJERCICIOS_BASE.find(e => e.id === ejId);
  if (!ej) return;
  document.getElementById('wod-foto-ej-id').value = ej.id;
  document.getElementById('wod-foto-titulo').textContent = `📷 Fotos · ${ej.nombre}`;
  document.getElementById('wod-foto-url-1').value = obtenerFotoSlotWod(ej, 1);
  document.getElementById('wod-foto-url-2').value = obtenerFotoSlotWod(ej, 2);
  actualizarPreviewFotosWod();
  document.getElementById('modal-wod-foto').style.display = 'flex';
}

function cargarArchivoFotoWod(event, num) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    // Si es un GIF ligero, conserva la animación; si es JPG/PNG, lo comprime
    if (file.type === 'image/gif' && file.size < 350000) {
      document.getElementById(`wod-foto-url-${num}`).value = e.target.result;
      actualizarPreviewFotosWod();
      return;
    }
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 640;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      document.getElementById(`wod-foto-url-${num}`).value = canvas.toDataURL('image/jpeg', 0.78);
      actualizarPreviewFotosWod();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function actualizarPreviewFotosWod() {
  [1, 2].forEach(n => {
    const val = document.getElementById(`wod-foto-url-${n}`)?.value.trim() || '';
    const prev = document.getElementById(`wod-foto-prev-${n}`);
    if (!prev) return;
    if (val) { prev.src = val; prev.style.display = 'block'; }
    else { prev.style.display = 'none'; }
  });
}

function guardarFotosEjercicioWod() {
  const ejId = document.getElementById('wod-foto-ej-id').value;
  if (!ejId) return;
  const est = obtenerEstadoWods();
  est.fotos[ejId] = {
    img1: document.getElementById('wod-foto-url-1').value.trim(),
    img2: document.getElementById('wod-foto-url-2').value.trim()
  };
  guardarEstadoWods(est);
  document.getElementById('modal-wod-foto').style.display = 'none';
  if (wodSubtab === 'wods') seleccionarWod(wodSeleccionadoId, false);
  else renderEnciclopediaWods();
}

// --- CREAR TU PROPIO WOD PERSONALIZADO ---
function abrirModalNuevoWod() {
  document.getElementById('wod-new-nombre').value = '';
  document.getElementById('wod-new-formato').value = 'AFAP / For Time';
  document.getElementById('wod-new-minutos').value = 20;
  document.getElementById('wod-new-rondas').value = 3;
  document.getElementById('wod-new-descanso').value = 0;
  document.getElementById('wod-new-peso').value = 0;
  document.getElementById('wod-new-prescripcion').value = '';

  const box = document.getElementById('wod-new-ejs-box');
  if (box) {
    box.innerHTML = WODS_EJERCICIOS_BASE.map(e => `
      <label class="checklist-picker-item" style="padding:0.35rem 0.5rem;">
        <input type="checkbox" class="wod-new-ej-chk" value="${e.id}" />
        <span style="font-size:0.84rem;">${escaparWod(e.nombre)}</span>
      </label>
    `).join('');
  }
  document.getElementById('modal-wod-nuevo').style.display = 'flex';
}

function guardarNuevoWodPropio() {
  const nombre = document.getElementById('wod-new-nombre').value.trim();
  const prescripcion = document.getElementById('wod-new-prescripcion').value.trim();
  if (!nombre || !prescripcion) return alert('Pon un nombre y los ejercicios del WOD.');

  const ejs = [...document.querySelectorAll('.wod-new-ej-chk:checked')].map(c => c.value);
  const nuevo = {
    id: 'wod-custom-' + Date.now(),
    nombre,
    grupo: 'Mis WODs',
    formato: document.getElementById('wod-new-formato').value,
    minutos: Math.max(1, Number(document.getElementById('wod-new-minutos').value) || 20),
    rondas: Math.max(0, Number(document.getElementById('wod-new-rondas').value) || 0),
    descansoSeg: Math.max(0, Number(document.getElementById('wod-new-descanso').value) || 0),
    rxDefecto: 'Rx',
    pesoDefecto: Math.max(0, Number(document.getElementById('wod-new-peso').value) || 0),
    chalecoDefecto: 0,
    ejercicios: ejs,
    prescripcion
  };

  const est = obtenerEstadoWods();
  est.customWods.unshift(nuevo);
  guardarEstadoWods(est);

  document.getElementById('modal-wod-nuevo').style.display = 'none';
  wodSeleccionadoId = nuevo.id;
  wodFiltroGrupo = 'Todos';
  renderListaWods();
}
