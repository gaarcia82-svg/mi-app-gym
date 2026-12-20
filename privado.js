// ============================================================================
// PRIVADO.JS - Diario y Contabilidad Privada Independiente (Dentro de Agenda)
// Registra días de encuentro (y cómo fue), rechazo (y motivos/excusas) y regla.
// No altera contadores generales de entrenamientos ni agenda pública.
// ============================================================================

function escaparPriv(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function obtenerDatosPrivados(db) {
  const raw = db.intimidadData || {};
  return {
    registros: Array.isArray(raw.registros) ? raw.registros : []
  };
}

function guardarDatosPrivados(data) {
  const db = cargarDB();
  db.intimidadData = data;
  guardarDB(db);
}

function sincronizarMotivoPrivado() {
  const sel = document.getElementById('priv-motivo-sel');
  const inp = document.getElementById('priv-motivo-texto');
  if (!sel || !inp) return;
  if (sel.value !== 'Otro / escribir abajo' && !inp.value.trim()) {
    inp.value = sel.value;
  }
}

function registrarPrivadoRapido(tipo) {
  const fechaInput = document.getElementById('priv-fecha');
  const fecha = (fechaInput && fechaInput.value) ? fechaInput.value : hoyISO();
  const comoFue = document.getElementById('priv-como-fue')?.value || 'Bien';
  const motivoSel = document.getElementById('priv-motivo-sel')?.value || '';
  const motivoTxt = (document.getElementById('priv-motivo-texto')?.value || '').trim();
  const nota = (document.getElementById('priv-nota')?.value || '').trim();

  let motivoFinal = '';
  if (tipo === 'rechazo') {
    motivoFinal = motivoTxt || (motivoSel !== 'Otro / escribir abajo' ? motivoSel : 'Sin especificar');
  }

  const entrada = {
    id: 'priv-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    fecha,
    hora: horaActualHHMM(),
    tipo, // 'encuentro' | 'rechazo' | 'regla'
    comoFue: tipo === 'encuentro' ? comoFue : '',
    motivo: motivoFinal,
    nota
  };

  const db = cargarDB();
  const data = obtenerDatosPrivados(db);
  data.registros.unshift(entrada);
  guardarDatosPrivados(data);

  if (document.getElementById('priv-nota')) document.getElementById('priv-nota').value = '';
  if (document.getElementById('priv-motivo-texto')) document.getElementById('priv-motivo-texto').value = '';

  renderModuloPrivado();
  if (typeof renderIntimoModulo === 'function') renderIntimoModulo();

}

function borrarEntradaPrivada(id) {
  if (!confirm('¿Borrar este registro privado?')) return;
  const db = cargarDB();
  const data = obtenerDatosPrivados(db);
  data.registros = data.registros.filter(r => r.id !== id);
  guardarDatosPrivados(data);
  renderModuloPrivado();
  if (typeof renderIntimoModulo === 'function') renderIntimoModulo();

}

function alternarRangoPersonalizadoPrivado() {
  const sel = document.getElementById('priv-periodo-sel')?.value || 'mes';
  const box = document.getElementById('priv-rango-box');
  if (!box) return;
  box.style.display = sel === 'rango' ? 'grid' : 'none';

  const dIni = document.getElementById('priv-desde');
  const dFin = document.getElementById('priv-hasta');
  if (dIni && !dIni.value) {
    const hoy = hoyISO();
    dIni.value = hoy.slice(0, 8) + '01';
  }
  if (dFin && !dFin.value) {
    dFin.value = hoyISO();
  }
}

function obtenerLimitesPeriodoPrivado() {
  const periodo = document.getElementById('priv-periodo-sel')?.value || 'mes';
  const hoyStr = hoyISO();
  const [y, m, d] = hoyStr.split('-').map(Number);
  const fechaHoy = new Date(y, m - 1, d);

  if (periodo === 'todo') {
    return { desde: '0000-01-01', hasta: '9999-12-31', etiqueta: 'Todo el historial' };
  }
  if (periodo === 'ano') {
    return { desde: `${y}-01-01`, hasta: `${y}-12-31`, etiqueta: `Año ${y}` };
  }
  if (periodo === 'mes') {
    const mm = String(m).padStart(2, '0');
    const ultimoDia = new Date(y, m, 0).getDate();
    return { desde: `${y}-${mm}-01`, hasta: `${y}-${mm}-${String(ultimoDia).padStart(2, '0')}`, etiqueta: `${y}-${mm}` };
  }
  if (periodo === 'semana') {
    const diaSemana = fechaHoy.getDay();
    const offsetLunes = diaSemana === 0 ? 6 : diaSemana - 1;
    const lunes = new Date(y, m - 1, d - offsetLunes);
    const domingo = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + 6);
    const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    return { desde: fmt(lunes), hasta: fmt(domingo), etiqueta: 'Semana actual' };
  }
  const desde = document.getElementById('priv-desde')?.value || hoyStr;
  const hasta = document.getElementById('priv-hasta')?.value || hoyStr;
  return { desde, hasta, etiqueta: `${desde} a ${hasta}` };
}

function renderModuloPrivado() {
  const fInput = document.getElementById('priv-fecha');
  if (fInput && !fInput.value) fInput.value = hoyISO();

  const db = cargarDB();
  const data = obtenerDatosPrivados(db);
  const limites = obtenerLimitesPeriodoPrivado();

  const filtrados = data.registros.filter(r => r.fecha >= limites.desde && r.fecha <= limites.hasta);

  // Contabilizar días únicos de encuentro para no inflar si hay más de una anotación
  const diasEncuentro = new Set(filtrados.filter(r => r.tipo === 'encuentro').map(r => r.fecha));
  const totalEncuentrosEventos = filtrados.filter(r => r.tipo === 'encuentro').length;
  const rechazosLista = filtrados.filter(r => r.tipo === 'rechazo');
  const reglasLista = filtrados.filter(r => r.tipo === 'regla');

  const kpisEl = document.getElementById('priv-kpis');
  if (kpisEl) {
    kpisEl.innerHTML = `
      <div class="priv-kpi-card">
        <strong>${diasEncuentro.size}</strong>
        <span>Días encuentro (${totalEncuentrosEventos} reg.)</span>
      </div>
      <div class="priv-kpi-card">
        <strong>${rechazosLista.length}</strong>
        <span>Rechazos</span>
      </div>
      <div class="priv-kpi-card">
        <strong>${reglasLista.length}</strong>
        <span>Días regla</span>
      </div>
    `;
  }

  // Desglose de cómo fueron los encuentros y motivos/excusas de rechazo
  const conteoComoFue = {};
  filtrados.filter(r => r.tipo === 'encuentro').forEach(r => {
    const k = r.comoFue || 'Sin indicar';
    conteoComoFue[k] = (conteoComoFue[k] || 0) + 1;
  });

  const conteoMotivos = {};
  rechazosLista.forEach(r => {
    const k = (r.motivo || '').trim() || 'Sin motivo anotado';
    conteoMotivos[k] = (conteoMotivos[k] || 0) + 1;
  });

  const txtComoFue = Object.keys(conteoComoFue).length
    ? Object.entries(conteoComoFue).map(([k, v]) => `${escaparPriv(k)} (${v})`).join(' · ')
    : 'Ninguno en este periodo';

  const txtMotivos = Object.keys(conteoMotivos).length
    ? Object.entries(conteoMotivos).map(([k, v]) => `${escaparPriv(k)} (${v})`).join(' · ')
    : 'Ninguno en este periodo';

  const desgloseEl = document.getElementById('priv-desglose');
  if (desgloseEl) {
    desgloseEl.innerHTML = `
      <div class="item-row" style="flex-direction:column; align-items:flex-start; gap:0.25rem;">
        <small class="muted"><strong>Cómo fueron (${escaparPriv(limites.etiqueta)}):</strong> ${txtComoFue}</small>
        <small class="muted"><strong>Motivos / excusas rechazo:</strong> ${txtMotivos}</small>
      </div>
    `;
  }

  const boxCiclo = document.getElementById('priv-ciclo-resumen');
  if (boxCiclo && typeof calcularResumenCicloDesdeRegistros === 'function') {
    boxCiclo.textContent = calcularResumenCicloDesdeRegistros(data.registros).texto;
  }
  
  const histEl = document.getElementById('priv-historial-lista');
  if (histEl) {
    if (!filtrados.length) {
      histEl.innerHTML = '<p class="muted">No hay registros en este periodo.</p>';
      return;
    }

    histEl.innerHTML = filtrados.map(r => {
      let etiquetaTipo = 'Regla';
      let detalleExtra = '';
      if (r.tipo === 'encuentro') {
        etiquetaTipo = `Encuentro · ${r.comoFue || 'Bien'}`;
      } else if (r.tipo === 'rechazo') {
        etiquetaTipo = 'Rechazo';
        if (r.motivo) detalleExtra += `Motivo/excusa: ${r.motivo}`;
      } else {
        etiquetaTipo = 'Regla (Tania)';
      }
      if (r.nota) {
        detalleExtra += (detalleExtra ? ' · ' : '') + r.nota;
      }

      return `
        <div class="item-row">
          <div>
            <strong>${escaparPriv(r.fecha)}</strong> <span class="muted">${escaparPriv(r.hora || '')}</span> · <span class="badge-blue">${escaparPriv(etiquetaTipo)}</span>
            ${detalleExtra ? `<div class="muted" style="margin-top:0.25rem;">${escaparPriv(detalleExtra)}</div>` : ''}
          </div>
          <button type="button" class="btn-ghost-sm" onclick="borrarEntradaPrivada('${r.id}')" title="Borrar">🗑</button>
        </div>
      `;
    }).join('');
  }
}
