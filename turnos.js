// ============================================================================
// TURNOS.JS - Cuadrante de Turnos 6x6, Selección de Día, Mitad Vacaciones,
// Suplencias en Días de No Trabajo, Pintar Días y Vista Anual
// ============================================================================

const TURNOS_FECHA_INICIO_DEFECTO = '2026-12-10';
const TURNOS_SECUENCIA_DEFECTO = ['M', 'M', 'T', 'T', 'N', 'N', 'L', 'L', 'L', 'L', 'L', 'L'];

const TURNOS_PALETA = {
  manana:     { bg: '#fef08a', fg: '#713f12', border: '#eab308' },
  tarde:      { bg: '#fed7aa', fg: '#7c2d12', border: '#f97316' },
  noche:      { bg: '#c7d2fe', fg: '#1e1b4b', border: '#6366f1' },
  libre:      { bg: '#dcfce7', fg: '#14532d', border: '#22c55e' },
  vacaciones: { bg: '#ccfbf1', fg: '#115e59', border: '#14b8a6' },
  asunto:     { bg: '#e9d5ff', fg: '#3b0764', border: '#a855f7' }
};

const TURNOS_DEFAULT_TIPOS = [
  { id: 't-m', codigo: 'M', nombre: 'Mañana', horario: '08:00-14:00', color: 'manana' },
  { id: 't-t', codigo: 'T', nombre: 'Tarde', horario: '14:00-21:00', color: 'tarde' },
  { id: 't-n', codigo: 'N', nombre: 'Noche', horario: '21:00-07:00', color: 'noche' },
  { id: 't-l', codigo: 'L', nombre: 'Libre', horario: 'Descanso', color: 'libre' },
  { id: 't-vac', codigo: 'Vac', nombre: 'Vacaciones', horario: 'Día libre', color: 'vacaciones' },
  { id: 't-asu', codigo: 'Asu', nombre: 'Asuntos', horario: 'Gestión / Trámite', color: 'asunto' }
];

let turnoVistaModo = 'mes';
let turnoFechaCursor = new Date(2026, 11, 1);
let turnoPincelCodigo = null; // null = Borrar override/modificador
let turnoDiaSel = typeof hoyISO === 'function' ? hoyISO() : '2026-12-16';

function escaparTurno(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function obtenerEstadoTurnos(db) {
  const actual = db.turnosData || {};
  return {
    fechaInicio: actual.fechaInicio || TURNOS_FECHA_INICIO_DEFECTO,
    secuencia: Array.isArray(actual.secuencia) && actual.secuencia.length
      ? actual.secuencia
      : TURNOS_SECUENCIA_DEFECTO.slice(),
    tipos: Array.isArray(actual.tipos) && actual.tipos.length
      ? actual.tipos
      : JSON.parse(JSON.stringify(TURNOS_DEFAULT_TIPOS)),
    overrides: actual.overrides && typeof actual.overrides === 'object' ? actual.overrides : {},
    // Modificadores por día: { "2026-12-10": { mitadVacaciones: true, suplencia: "M" } }
    modificadores: actual.modificadores && typeof actual.modificadores === 'object' ? actual.modificadores : {}
  };
}

function guardarEstadoTurnos(estado) {
  const db = cargarDB();
  db.turnosData = estado;
  guardarDB(db);
}

function diasEntreISO(fechaInicioISO, fechaObjetivoISO) {
  const [y1, m1, d1] = fechaInicioISO.split('-').map(Number);
  const [y2, m2, d2] = fechaObjetivoISO.split('-').map(Number);
  return Math.floor((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

function buscarTipoPorCodigo(tipos, codigo) {
  return tipos.find(t => t.codigo.toUpperCase() === String(codigo || '').toUpperCase())
    || { codigo: codigo || 'L', nombre: codigo || 'Libre', color: 'libre' };
}

function obtenerTurnoDelDia(estado, iso) {
  let codigoBase = '';
  let manual = false;

  if (estado.overrides && Object.prototype.hasOwnProperty.call(estado.overrides, iso)) {
    codigoBase = estado.overrides[iso];
    manual = true;
  } else {
    const diff = diasEntreISO(estado.fechaInicio, iso);
    const len = estado.secuencia.length || 1;
    const idx = ((diff % len) + len) % len;
    codigoBase = estado.secuencia[idx];
  }

  const tipoBase = buscarTipoPorCodigo(estado.tipos, codigoBase);
  const mod = (estado.modificadores && estado.modificadores[iso]) ? estado.modificadores[iso] : {};

  return {
    codigo: tipoBase.codigo,
    color: tipoBase.color || 'libre',
    nombre: tipoBase.nombre || tipoBase.codigo,
    manual,
    mitadVacaciones: Boolean(mod.mitadVacaciones),
    suplencia: mod.suplencia || ''
  };
}

function renderTurnosModulo() {
  const wrap = document.getElementById('turno-calendario-wrap');
  if (!wrap) return;

  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);

  const resEl = document.getElementById('turno-ciclo-resumen');
  if (resEl) {
    resEl.textContent = `Cadencia (${estado.secuencia.join('-')}) · Inicio: ${estado.fechaInicio}`;
  }

  document.getElementById('turno-vista-mes-btn')?.classList.toggle('active', turnoVistaModo === 'mes');
  document.getElementById('turno-vista-ano-btn')?.classList.toggle('active', turnoVistaModo === 'ano');

  const titEl = document.getElementById('turno-periodo-titulo');
  if (turnoVistaModo === 'mes') {
    if (titEl) {
      titEl.textContent = turnoFechaCursor.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    }
    wrap.innerHTML = construirCalendarioMensualTurno(estado, turnoFechaCursor.getFullYear(), turnoFechaCursor.getMonth());
  } else {
    if (titEl) {
      titEl.textContent = `Año ${turnoFechaCursor.getFullYear()}`;
    }
    wrap.innerHTML = construirCalendarioAnualTurno(estado, turnoFechaCursor.getFullYear());
  }

  actualizarPanelDiaTurno(estado);
  renderPaletaPinceles(estado);
  renderListaTiposTurno(estado);
}

function cambiarVistaTurnos(modo) {
  turnoVistaModo = modo;
  renderTurnosModulo();
}

function navegarPeriodoTurno(delta) {
  if (turnoVistaModo === 'mes') {
    turnoFechaCursor = new Date(turnoFechaCursor.getFullYear(), turnoFechaCursor.getMonth() + delta, 1);
  } else {
    turnoFechaCursor = new Date(turnoFechaCursor.getFullYear() + delta, turnoFechaCursor.getMonth(), 1);
  }
  renderTurnosModulo();
}

function construirCalendarioMensualTurno(estado, year, month) {
  const primerDia = new Date(year, month, 1).getDay();
  const offset = primerDia === 0 ? 6 : primerDia - 1;
  const diasMes = new Date(year, month + 1, 0).getDate();
  const hoy = typeof hoyISO === 'function' ? hoyISO() : '';

  const palVac = TURNOS_PALETA.vacaciones;
  const palSup = TURNOS_PALETA.asunto;

  let html = `<div class="cal-weekdays"><span>LUN</span><span>MAR</span><span>MIÉ</span><span>JUE</span><span>VIE</span><span>SÁB</span><span>DOM</span></div>`;
  html += `<div class="turno-cal-grid">`;

  for (let i = 0; i < offset; i++) {
    html += `<div class="turno-day-cell empty"></div>`;
  }

  for (let d = 1; d <= diasMes; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const info = obtenerTurnoDelDia(estado, iso);
    const pal = TURNOS_PALETA[info.color] || TURNOS_PALETA.libre;
    const etiquetaBase = info.codigo === 'L' ? 'Libre' : info.codigo;

    let contenidoCentral = '';
    if (info.mitadVacaciones) {
      // Celda partida en dos mitades: turno original arriba y Vac abajo
      contenidoCentral = `
        <div class="turno-day-split">
          <div class="turno-split-top" style="background:${pal.bg}; color:${pal.fg};">${escaparTurno(etiquetaBase)}</div>
          <div class="turno-split-bot" style="background:${palVac.bg}; color:${palVac.fg}; border-top:1px solid ${palVac.border};">Vac</div>
        </div>`;
    } else if (info.suplencia) {
      // Día libre / no trabajo con suplencia añadida (M, T o N)
      contenidoCentral = `
        <div class="turno-day-split">
          <div class="turno-split-top" style="background:${pal.bg}; color:${pal.fg};">${escaparTurno(etiquetaBase)}</div>
          <div class="turno-split-bot" style="background:${palSup.bg}; color:${palSup.fg}; border-top:1px solid ${palSup.border};">+${escaparTurno(info.suplencia)}</div>
        </div>`;
    } else {
      contenidoCentral = `<span class="turno-day-code">${escaparTurno(etiquetaBase)}</span>`;
    }

    html += `
      <button type="button"
              class="turno-day-cell ${iso === hoy ? 'today' : ''} ${iso === turnoDiaSel ? 'selected' : ''}"
              style="background:${pal.bg}; color:${pal.fg}; border-color:${pal.border};"
              onclick="alPulsarDiaTurno('${iso}')">
        <div style="width:100%; display:flex; justify-content:space-between; padding:0 0.15rem;">
          <span class="turno-day-num">${d}</span>
          <span class="turno-day-extra">${info.manual ? '•' : ''}</span>
        </div>
        ${contenidoCentral}
      </button>`;
  }

  html += `</div>`;
  return html;
}

function construirCalendarioAnualTurno(estado, year) {
  const hoy = typeof hoyISO === 'function' ? hoyISO() : '';
  let html = `<div class="turno-anual-grid">`;

  for (let m = 0; m < 12; m++) {
    const nombreMes = new Date(year, m, 1).toLocaleDateString('es-ES', { month: 'long' });
    const primerDia = new Date(year, m, 1).getDay();
    const offset = primerDia === 0 ? 6 : primerDia - 1;
    const diasMes = new Date(year, m + 1, 0).getDate();

    html += `<div class="turno-mini-mes">`;
    html += `<div style="font-weight:800; font-size:0.82rem; text-transform:capitalize; margin-bottom:0.35rem; text-align:center;">${escaparTurno(nombreMes)}</div>`;
    html += `<div class="turno-mini-grid">`;

    for (let i = 0; i < offset; i++) html += `<span></span>`;
    for (let d = 1; d <= diasMes; d++) {
      const iso = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const info = obtenerTurnoDelDia(estado, iso);
      const pal = TURNOS_PALETA[info.color] || TURNOS_PALETA.libre;
      const letra = info.mitadVacaciones ? '½V' : (info.suplencia ? '+' + info.suplencia : (info.codigo === 'L' ? 'L' : info.codigo.slice(0, 2)));

      html += `
        <span class="turno-mini-cell"
              style="background:${pal.bg}; color:${pal.fg}; ${iso === hoy ? 'box-shadow:0 0 0 1.5px var(--primary);' : ''}"
              title="${escaparTurno(iso + ': ' + info.nombre)}">${escaparTurno(letra)}</span>`;
    }
    html += `</div></div>`;
  }

  html += `</div>`;
  return html;
}

function alPulsarDiaTurno(iso) {
  turnoDiaSel = iso;
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);

  // Si hay un pincel activo distinto de "Borrar", lo aplica al día pulsado
  if (turnoPincelCodigo !== null) {
    estado.overrides[iso] = turnoPincelCodigo;
    guardarEstadoTurnos(estado);
  }
  renderTurnosModulo();
}

function actualizarPanelDiaTurno(estado) {
  const lbl = document.getElementById('turno-dia-sel-lbl');
  const badge = document.getElementById('turno-dia-estado-badge');
  const selSup = document.getElementById('turno-suplencia-sel');

  const info = obtenerTurnoDelDia(estado, turnoDiaSel);
  if (lbl) lbl.textContent = turnoDiaSel;
  if (badge) {
    let txt = `${info.nombre} (${info.codigo})`;
    if (info.mitadVacaciones) txt += ' · Mitad Vacaciones';
    if (info.suplencia) txt += ` · Suplencia ${info.suplencia}`;
    badge.textContent = txt;
  }
  if (selSup) selSup.value = info.suplencia || '';
}

// Alterna dividir la celda a la mitad con "Vacaciones" sobre el turno del día seleccionado
function aplicarVacacionesMitadDiaSel() {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  const actual = estado.modificadores[turnoDiaSel] || {};
  estado.modificadores[turnoDiaSel] = {
    ...actual,
    mitadVacaciones: !actual.mitadVacaciones
  };
  guardarEstadoTurnos(estado);
  renderTurnosModulo();
}

// Añade o quita una suplencia (M, T o N) en el día seleccionado (ej. día libre o no trabajo)
function aplicarSuplenciaDiaSel(codSup) {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  const actual = estado.modificadores[turnoDiaSel] || {};
  if (codSup) {
    estado.modificadores[turnoDiaSel] = { ...actual, suplencia: codSup };
  } else {
    delete actual.suplencia;
    estado.modificadores[turnoDiaSel] = actual;
  }
  guardarEstadoTurnos(estado);
  renderTurnosModulo();
}

function limpiarModificadorDiaSel() {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  delete estado.modificadores[turnoDiaSel];
  delete estado.overrides[turnoDiaSel];
  guardarEstadoTurnos(estado);
  renderTurnosModulo();
}

function renderPaletaPinceles(estado) {
  const box = document.getElementById('turno-paleta-pinceles');
  const lbl = document.getElementById('turno-pincel-activo');
  if (!box) return;

  const borrarSel = turnoPincelCodigo === null;
  if (lbl) lbl.textContent = borrarSel ? 'Seleccionar / Borrar' : turnoPincelCodigo;

  let html = `
    <button type="button"
            class="turno-chip-btn ${borrarSel ? 'selected' : ''}"
            style="background:var(--surface); color:var(--text); border:1px solid var(--border);"
            onclick="seleccionarPincelTurno(null)">
      👆 Seleccionar / Borrar
    </button>`;

  estado.tipos.forEach(t => {
    const pal = TURNOS_PALETA[t.color] || TURNOS_PALETA.libre;
    const sel = turnoPincelCodigo === t.codigo;
    html += `
      <button type="button"
              class="turno-chip-btn ${sel ? 'selected' : ''}"
              style="background:${pal.bg}; color:${pal.fg}; border-color:${pal.border};"
              onclick="seleccionarPincelTurno('${escaparTurno(t.codigo)}')">
        ${escaparTurno(t.codigo)} · ${escaparTurno(t.nombre)}
      </button>`;
  });

  box.innerHTML = html;
}

function seleccionarPincelTurno(codigo) {
  turnoPincelCodigo = codigo;
  renderTurnosModulo();
}

function abrirConfigCadenciaTurno() {
  const panel = document.getElementById('turno-config-cadencia');
  if (!panel) return;
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  document.getElementById('turno-cad-inicio').value = estado.fechaInicio;
  document.getElementById('turno-cad-seq').value = estado.secuencia.join(',');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function guardarCadenciaTurno() {
  const fechaInicio = document.getElementById('turno-cad-inicio').value;
  const seqRaw = document.getElementById('turno-cad-seq').value.trim();
  const secuencia = seqRaw.split(',').map(s => s.trim()).filter(Boolean);
  if (!fechaInicio || !secuencia.length) return alert('Indica fecha de inicio y secuencia.');

  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  estado.fechaInicio = fechaInicio;
  estado.secuencia = secuencia;
  guardarEstadoTurnos(estado);
  document.getElementById('turno-config-cadencia').style.display = 'none';
  renderTurnosModulo();
}

function restaurarCadenciaDefecto6x6() {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  estado.fechaInicio = TURNOS_FECHA_INICIO_DEFECTO;
  estado.secuencia = TURNOS_SECUENCIA_DEFECTO.slice();
  guardarEstadoTurnos(estado);
  document.getElementById('turno-cad-inicio').value = estado.fechaInicio;
  document.getElementById('turno-cad-seq').value = estado.secuencia.join(',');
  renderTurnosModulo();
}

function prepararFormularioTurno(idEditar) {
  const box = document.getElementById('turno-form-box');
  if (!box) return;
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  const item = idEditar ? estado.tipos.find(t => t.id === idEditar) : null;
  document.getElementById('turno-edit-id').value = item ? item.id : '';
  document.getElementById('turno-f-nombre').value = item ? item.nombre : '';
  document.getElementById('turno-f-codigo').value = item ? item.codigo : '';
  document.getElementById('turno-f-horario').value = item ? (item.horario || '') : '';
  document.getElementById('turno-f-color').value = item ? (item.color || 'asunto') : 'asunto';
  box.style.display = 'block';
}

function guardarDefinicionTurno() {
  const nombre = document.getElementById('turno-f-nombre').value.trim();
  const codigo = document.getElementById('turno-f-codigo').value.trim();
  const horario = document.getElementById('turno-f-horario').value.trim();
  const color = document.getElementById('turno-f-color').value;
  const editId = document.getElementById('turno-edit-id').value;
  if (!nombre || !codigo) return alert('Escribe nombre y abreviatura.');

  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  if (editId) {
    const idx = estado.tipos.findIndex(t => t.id === editId);
    if (idx >= 0) estado.tipos[idx] = { ...estado.tipos[idx], nombre, codigo, horario, color };
  } else {
    estado.tipos.push({ id: 't-' + Date.now(), nombre, codigo, horario, color });
  }
  guardarEstadoTurnos(estado);
  document.getElementById('turno-form-box').style.display = 'none';
  renderTurnosModulo();
}

function duplicarDefinicionTurno(id) {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  const orig = estado.tipos.find(t => t.id === id);
  if (!orig) return;
  estado.tipos.push({ id: 't-' + Date.now(), nombre: orig.nombre + ' (Copia)', codigo: orig.codigo, horario: orig.horario || '', color: orig.color || 'asunto' });
  guardarEstadoTurnos(estado);
  renderTurnosModulo();
}

function borrarDefinicionTurno(id) {
  const db = cargarDB();
  const estado = obtenerEstadoTurnos(db);
  if (estado.tipos.length <= 1) return alert('Debe quedar al menos un turno.');
  if (!confirm('¿Borrar este turno?')) return;
  estado.tipos = estado.tipos.filter(t => t.id !== id);
  guardarEstadoTurnos(estado);
  renderTurnosModulo();
}

function renderListaTiposTurno(estado) {
  const box = document.getElementById('turno-lista-tipos');
  if (!box) return;
  box.innerHTML = estado.tipos.map(t => {
    const pal = TURNOS_PALETA[t.color] || TURNOS_PALETA.libre;
    return `
      <div class="item-row">
        <div style="display:flex; align-items:center; gap:0.65rem;">
          <div class="turno-color-swatch" style="background:${pal.bg}; color:${pal.fg}; border:1px solid ${pal.border};">
            ${escaparTurno(t.codigo)}
          </div>
          <div>
            <strong>${escaparTurno(t.nombre)}</strong>
            ${t.horario ? `<div class="muted">${escaparTurno(t.horario)}</div>` : ''}
          </div>
        </div>
        <div style="display:flex; gap:0.3rem;">
          <button type="button" class="btn-ghost-sm" onclick="prepararFormularioTurno('${t.id}')">✎</button>
          <button type="button" class="btn-ghost-sm" onclick="duplicarDefinicionTurno('${t.id}')" title="Duplicar">⧉</button>
          <button type="button" class="btn-ghost-sm" onclick="borrarDefinicionTurno('${t.id}')" title="Borrar">🗑</button>
        </div>
      </div>`;
  }).join('');
}
