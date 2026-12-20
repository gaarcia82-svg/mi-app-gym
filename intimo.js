// ============================================================================
// INTIMO.JS - Calendario Mensual Íntimo, Fases del Ciclo, Caritas 😊,
// Cambios de Frecuencia en la Curva y Descripción Interna por Fase
// Enlazado directamente con db.intimidadData.registros (privado.js).
// No reescribe el pasado y aprende la media real con 2+ inicios de regla.
// ============================================================================

const INTIMO_FASES_ESTILO = {
  regla: {
    nombre: 'Regla',
    bg: '#ffe4e6',
    fg: '#9f1239',
    border: '#fb7185',
    dot: '#f43f5e',
    curva: 0.22,
    interna: 'Bajan los estrógenos y la progesterona y se desprende el revestimiento interno del útero (endometrio). Al inicio suele haber menor energía o molestias locales leves, y a medida que avanza el sangrado muchas personas notan alivio o menos pesadez.'
  },
  folicular: {
    nombre: 'Folicular',
    bg: '#dcfce7',
    fg: '#166534',
    border: '#4ade80',
    dot: '#22c55e',
    curva: 0.65,
    interna: 'El organismo estimula la maduración de los folículos en el ovario y van subiendo los estrógenos mientras el endometrio vuelve a crecer. La curva suele ascender con más energía, claridad mental, mejor ánimo y mayor predisposición.'
  },
  ovulacion: {
    nombre: 'Ovulación',
    bg: '#fef08a',
    fg: '#854d0e',
    border: '#facc15',
    dot: '#eab308',
    curva: 0.95,
    interna: 'El pico hormonal desencadena la liberación del óvulo desde el ovario. Suele coincidir con el punto alto de vitalidad, energía y sensibilidad/deseo, aunque en algunos casos puede notarse una molestia leve en un lado del bajo vientre.'
  },
  lutea: {
    nombre: 'Lútea',
    bg: '#ede9fe',
    fg: '#5b21b6',
    border: '#a78bfa',
    dot: '#8b5cf6',
    curva: 0.42,
    interna: 'Tras liberarse el óvulo sube la progesterona para preparar el revestimiento uterino; si no hay embarazo, las hormonas vuelven a caer hacia el final. La curva suele bajar y pueden aparecer más cansancio, retención de líquidos o sensibilidad emocional.'
  }
};

let intimoMesCursor = new Date();
let intimoDiaSel = typeof hoyISO === 'function' ? hoyISO() : new Date().toISOString().slice(0, 10);

function escaparIntimo(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function diffDiasLocal(isoBase, isoTarget) {
  const [y1, m1, d1] = isoBase.split('-').map(Number);
  const [y2, m2, d2] = isoTarget.split('-').map(Number);
  return Math.floor((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

// Detecta los "inicios de regla" reales (si marcas varios días seguidos, solo cuenta el 1º como inicio)
function obtenerIniciosReglaDesdeRegistros(registros = []) {
  const fechas = [...new Set(
    registros.filter(r => r && r.tipo === 'regla' && r.fecha).map(r => r.fecha)
  )].sort();

  const inicios = [];
  fechas.forEach(f => {
    if (!inicios.length) {
      inicios.push(f);
    } else {
      const diff = diffDiasLocal(inicios[inicios.length - 1], f);
      // Si hay más de 7 días desde el último inicio, es una nueva regla
      if (diff > 7) inicios.push(f);
    }
  });
  return inicios;
}

// Calcula la media real aprendiendo de todas las reglas registradas
function calcularResumenCicloDesdeRegistros(registros = []) {
  const inicios = obtenerIniciosReglaDesdeRegistros(registros);
  if (inicios.length < 2) {
    return {
      listo: false,
      inicios,
      mediaDias: 28,
      texto: inicios.length === 0
        ? 'Ciclo en calibración: aún no hay reglas registradas.'
        : `1 regla registrada (${inicios[0]}). Registra al menos 2 inicios para calcular tu media real.`
    };
  }

  const intervalos = [];
  for (let i = 1; i < inicios.length; i++) {
    const d = diffDiasLocal(inicios[i - 1], inicios[i]);
    if (d >= 15 && d <= 60) intervalos.push(d);
  }

  if (!intervalos.length) {
    return {
      listo: false,
      inicios,
      mediaDias: 28,
      texto: 'Las fechas de regla están muy juntas o separadas; revisa los registros.'
    };
  }

  const mediaDias = Math.round(intervalos.reduce((a, b) => a + b, 0) / intervalos.length);
  const ultima = inicios[inicios.length - 1];
  const proximaDate = new Date(`${ultima}T00:00:00`);
  proximaDate.setDate(proximaDate.getDate() + mediaDias);
  const proxima = `${proximaDate.getFullYear()}-${String(proximaDate.getMonth() + 1).padStart(2, '0')}-${String(proximaDate.getDate()).padStart(2, '0')}`;

  return {
    listo: true,
    inicios,
    mediaDias,
    ultima,
    proxima,
    texto: `Basado en ${intervalos.length} ciclo(s): media ${mediaDias} días · Próxima estimada: ${proxima}`
  };
}

function obtenerEstadoIntimo() {
  const db = cargarDB();
  const raw = db.intimoData || {};
  const privRegs = (db.intimidadData && Array.isArray(db.intimidadData.registros))
    ? db.intimidadData.registros
    : [];

  const resumen = calcularResumenCicloDesdeRegistros(privRegs);
  const amorDias = {};
  const reglaDias = {};

  privRegs.forEach(r => {
    if (r.tipo === 'encuentro' && r.fecha) amorDias[r.fecha] = true;
    if (r.tipo === 'regla' && r.fecha) reglaDias[r.fecha] = true;
  });

  return {
    inicioRegla: resumen.ultima || raw.inicioRegla || (typeof hoyISO === 'function' ? hoyISO() : new Date().toISOString().slice(0, 10)),
    iniciosRegla: resumen.inicios,
    resumenCiclo: resumen,
    duracionCiclo: resumen.listo ? resumen.mediaDias : Math.max(20, Math.min(45, Number(raw.duracionCiclo) || 28)),
    diasRegla: Math.max(1, Math.min(10, Number(raw.diasRegla) || 5)),
    amorDias,
    reglaDias,
    notasDias: raw.notasDias && typeof raw.notasDias === 'object' ? raw.notasDias : {}
  };
}

function guardarEstadoIntimo(estado) {
  const db = cargarDB();
  db.intimoData = {
    inicioRegla: estado.inicioRegla,
    duracionCiclo: estado.duracionCiclo,
    diasRegla: estado.diasRegla,
    notasDias: estado.notasDias || {}
  };
  guardarDB(db);
}

// NO reescribe el pasado: usa el inicio de regla ANTERIOR O IGUAL a cada fecha
function calcularFaseDiaIntimo(estado, iso) {
  const esReglaReal = Boolean(estado.reglaDias && estado.reglaDias[iso]);
  const inicios = estado.iniciosRegla || [];

  // Busca el inicio de regla más reciente que NO sea posterior a este día
  let inicioRef = null;
  for (let i = inicios.length - 1; i >= 0; i--) {
    if (inicios[i] <= iso) {
      inicioRef = inicios[i];
      break;
    }
  }

  // Si es una fecha anterior a la primera regla registrada y no tiene regla real:
  if (!inicioRef) {
    return {
      clave: esReglaReal ? 'regla' : 'folicular',
      diaCiclo: '-',
      curva: esReglaReal ? 0.22 : 0.5,
      ...(esReglaReal ? INTIMO_FASES_ESTILO.regla : {
        nombre: 'Sin dato',
        bg: '#f1f5f9',
        fg: '#475569',
        border: '#cbd5e1',
        dot: '#94a3b8'
      })
    };
  }

  const diff = diffDiasLocal(inicioRef, iso);
  const ciclo = estado.duracionCiclo || 28;
  const diaCiclo = (diff % ciclo) + 1;
  const finRegla = estado.diasRegla || 5;
  const picoOvulacion = Math.max(finRegla + 2, ciclo - 14);

  let clave = 'folicular';
  if (esReglaReal || diaCiclo <= finRegla) {
    clave = 'regla';
  } else if (diaCiclo >= picoOvulacion - 1 && diaCiclo <= picoOvulacion + 1) {
    clave = 'ovulacion';
  } else if (diaCiclo > picoOvulacion + 1) {
    clave = 'lutea';
  }

  const ratio = (diaCiclo - 1) / ciclo;
  const onda = 0.52 + 0.36 * Math.sin(ratio * Math.PI * 2 - Math.PI / 2);

  return {
    clave,
    diaCiclo,
    curva: Math.max(0.15, Math.min(0.95, onda)),
    ...INTIMO_FASES_ESTILO[clave]
  };
}

function renderIntimoModulo() {
  const gridWrap = document.getElementById('intimo-calendario-grid');
  if (!gridWrap) return;

  const estado = obtenerEstadoIntimo();
  const y = intimoMesCursor.getFullYear();
  const m = intimoMesCursor.getMonth();

  const resEl = document.getElementById('intimo-resumen-ciclo');
  if (resEl) {
    resEl.textContent = estado.resumenCiclo.texto;
  }

  const titEl = document.getElementById('intimo-mes-titulo');
  if (titEl) {
    titEl.textContent = intimoMesCursor.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  }

  renderMontanaRusaIntimo(estado, y, m);
  renderGuiaFasesIntimo();
  gridWrap.innerHTML = construirMesIntimo(estado, y, m);
  actualizarPanelDiaIntimo(estado);
}

// Pinta la explicación interna de cada fase del ciclo
function renderGuiaFasesIntimo() {
  const box = document.getElementById('intimo-fases-info');
  if (!box) return;

  const orden = ['regla', 'folicular', 'ovulacion', 'lutea'];
  box.innerHTML = orden.map(clave => {
    const f = INTIMO_FASES_ESTILO[clave];
    return `
      <div style="background:${f.bg}; color:${f.fg}; border:1px solid ${f.border}; border-radius:12px; padding:0.65rem 0.75rem; margin-bottom:0.5rem;">
        <div style="display:flex; align-items:center; gap:0.4rem; font-weight:800; font-size:0.86rem; margin-bottom:0.2rem;">
          <i class="intimo-dot" style="background:${f.dot};"></i>
          <span>${escaparIntimo(f.nombre)}</span>
        </div>
        <p style="margin:0; font-size:0.82rem; line-height:1.38;">${escaparIntimo(f.interna)}</p>
      </div>
    `;
  }).join('');
}

// Dibuja la curva tipo "montaña rusa" de los días del mes indicando en qué día cambia cada fase
function renderMontanaRusaIntimo(estado, year, month) {
  const box = document.getElementById('intimo-roller-wrap');
  if (!box) return;

  const diasMes = new Date(year, month + 1, 0).getDate();
  const w = 600;
  const h = 122;
  const padX = 20;
  const topY = 26;
  const botY = 98;

  const puntos = [];
  for (let d = 1; d <= diasMes; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const fase = calcularFaseDiaIntimo(estado, iso);
    const x = diasMes === 1 ? w / 2 : padX + ((d - 1) / (diasMes - 1)) * (w - padX * 2);
    const yPos = botY - fase.curva * (botY - topY);
    puntos.push({ d, iso, x, y: yPos, fase, tieneAmor: Boolean(estado.amorDias[iso]) });
  }

  const dPath = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  // Detecta el primer día del mes y cada día donde cambia la fase respecto al día anterior
  const cambios = [];
  let ultimaXEtiqueta = -999;
  puntos.forEach((p, i) => {
    const esCambioFase = i === 0 || p.fase.clave !== puntos[i - 1].fase.clave;
    if (esCambioFase) {
      const xClamped = Math.max(24, Math.min(w - 24, p.x));
      const mostrarEtiqueta = Math.abs(xClamped - ultimaXEtiqueta) >= 34;
      if (mostrarEtiqueta) ultimaXEtiqueta = xClamped;

      cambios.push(`
        <g>
          <line x1="${p.x.toFixed(1)}" y1="${topY - 6}" x2="${p.x.toFixed(1)}" y2="${botY + 4}"
                stroke="${p.fase.dot}" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.7" />
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2"
                  fill="${p.fase.dot}" stroke="#fff" stroke-width="1.5" />
          ${mostrarEtiqueta ? `
            <text x="${xClamped.toFixed(1)}" y="13" text-anchor="middle"
                  font-size="10.5" font-weight="800" fill="var(--text)">D${p.d}</text>
            <text x="${xClamped.toFixed(1)}" y="${h - 4}" text-anchor="middle"
                  font-size="9" font-weight="700" fill="${p.fase.dot}">${escaparIntimo(p.fase.nombre.slice(0, 3))}</text>
          ` : ''}
        </g>
      `);
    }
  });

  const marcadoresAmor = puntos.filter(p => p.tieneAmor).map(p =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#f59e0b" stroke="#fff" stroke-width="2" />`
  ).join('');

  box.innerHTML = `
    <div class="flex-between" style="font-size:0.76rem; font-weight:700; margin-bottom:0.2rem;">
      <span>🎢 Montaña rusa del ciclo (cambios de fase por día)</span>
      <span class="muted">Día 1 → Día ${diasMes}</span>
    </div>
    <svg viewBox="0 0 ${w} ${h}" class="intimo-roller-svg" aria-label="Curva del ciclo">
      <path d="${dPath}" fill="none" stroke="var(--primary)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      ${cambios.join('')}
      ${marcadoresAmor}
    </svg>
    <div class="intimo-leyenda">
      <span><i class="intimo-dot" style="background:#f43f5e;"></i>Regla</span>
      <span><i class="intimo-dot" style="background:#22c55e;"></i>Folicular</span>
      <span><i class="intimo-dot" style="background:#eab308;"></i>Ovulación</span>
      <span><i class="intimo-dot" style="background:#8b5cf6;"></i>Lútea</span>
      <span>😊 Amor</span>
    </div>
  `;
}

function construirMesIntimo(estado, year, month) {
  const primerDia = new Date(year, month, 1).getDay();
  const offset = primerDia === 0 ? 6 : primerDia - 1;
  const diasMes = new Date(year, month + 1, 0).getDate();
  const hoy = typeof hoyISO === 'function' ? hoyISO() : new Date().toISOString().slice(0, 10);

  let html = `<div class="cal-weekdays"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>`;
  html += `<div class="intimo-cal-grid">`;

  for (let i = 0; i < offset; i++) {
    html += `<div class="intimo-day-cell empty"></div>`;
  }

  for (let d = 1; d <= diasMes; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const fase = calcularFaseDiaIntimo(estado, iso);
    const tieneAmor = Boolean(estado.amorDias[iso]);
    const esHoy = iso === hoy;
    const esSel = iso === intimoDiaSel;

    html += `
      <button type="button"
              class="intimo-day-cell ${esHoy ? 'today' : ''} ${esSel ? 'selected' : ''}"
              style="background:${fase.bg}; color:${fase.fg}; border-color:${fase.border};"
              onclick="seleccionarDiaIntimo('${iso}')">
        <div class="intimo-day-top">
          <span>${d}</span>
          <span>D${fase.diaCiclo}</span>
        </div>
        <div class="intimo-day-smile">${tieneAmor ? '😊' : ''}</div>
        <div class="intimo-day-fase">${escaparIntimo(fase.nombre)}</div>
      </button>`;
  }

  html += `</div>`;
  return html;
}

function cambiarMesIntimo(delta) {
  intimoMesCursor = new Date(intimoMesCursor.getFullYear(), intimoMesCursor.getMonth() + delta, 1);
  renderIntimoModulo();
}

function seleccionarDiaIntimo(iso) {
  intimoDiaSel = iso;
  renderIntimoModulo();
}

function actualizarPanelDiaIntimo(estado) {
  const lbl = document.getElementById('intimo-dia-sel-lbl');
  const badge = document.getElementById('intimo-dia-fase-badge');
  const btnAmor = document.getElementById('btn-intimo-toggle-amor');
  const inpNota = document.getElementById('intimo-nota-dia');

  const fase = calcularFaseDiaIntimo(estado, intimoDiaSel);
  const tieneAmor = Boolean(estado.amorDias[intimoDiaSel]);

  if (lbl) lbl.textContent = intimoDiaSel;
  if (badge) badge.textContent = `${fase.nombre} · Día ${fase.diaCiclo}`;
  if (btnAmor) {
    btnAmor.textContent = tieneAmor ? '😊 Quitar carita 😊' : '😊 Poner carita 😊';
  }

    const btnRegla = document.querySelector('button[onclick="marcarInicioReglaEnDiaSel()"]');
  if (btnRegla) {
    const tieneRegla = Boolean(estado.reglaDias && estado.reglaDias[intimoDiaSel]);
    btnRegla.textContent = tieneRegla ? '🩸 Quitar regla este día' : '🩸 Inicio regla este día';
  }

  if (inpNota) {
    inpNota.value = estado.notasDias[intimoDiaSel] || '';
  }
}

// Ahora poner/quitar carita 😊 también guarda/borra en privado.js
function toggleAmorDiaIntimo() {
  const db = cargarDB();
  db.intimidadData = db.intimidadData || { registros: [] };
  const regs = db.intimidadData.registros;
  const idx = regs.findIndex(r => r.tipo === 'encuentro' && r.fecha === intimoDiaSel);

  if (idx >= 0) {
    regs.splice(idx, 1);
  } else {
    regs.unshift({
      id: 'priv-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      fecha: intimoDiaSel,
      hora: typeof horaActualHHMM === 'function' ? horaActualHHMM() : '',
      tipo: 'encuentro',
      comoFue: 'Bien',
      motivo: '',
      nota: ''
    });
  }
  guardarDB(db);
  renderIntimoModulo();
  if (typeof renderModuloPrivado === 'function') renderModuloPrivado();
}

// Pone o quita el día de regla en privado.js (sin mover reglas anteriores)
function marcarInicioReglaEnDiaSel() {
  const db = cargarDB();
  db.intimidadData = db.intimidadData || { registros: [] };
  const regs = db.intimidadData.registros;
  const idx = regs.findIndex(r => r.tipo === 'regla' && r.fecha === intimoDiaSel);

  if (idx >= 0) {
    regs.splice(idx, 1); // Si ya estaba marcada, la quita
  } else {
    regs.unshift({
      id: 'priv-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      fecha: intimoDiaSel,
      hora: typeof horaActualHHMM === 'function' ? horaActualHHMM() : '',
      tipo: 'regla',
      comoFue: '',
      motivo: '',
      nota: 'Inicio de regla'
    });
  }
  guardarDB(db);
  renderIntimoModulo();
  if (typeof renderModuloPrivado === 'function') renderModuloPrivado();
}


function guardarNotaDiaIntimo(texto) {
  const estado = obtenerEstadoIntimo();
  const limpio = String(texto || '').trim();
  if (limpio) estado.notasDias[intimoDiaSel] = limpio;
  else delete estado.notasDias[intimoDiaSel];
  guardarEstadoIntimo(estado);
}

function toggleConfigCicloIntimo() {
  const box = document.getElementById('intimo-config-box');
  if (!box) return;
  const estado = obtenerEstadoIntimo();
  document.getElementById('intimo-cfg-inicio').value = estado.inicioRegla;
  document.getElementById('intimo-cfg-ciclo').value = estado.duracionCiclo;
  document.getElementById('intimo-cfg-regla').value = estado.diasRegla;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

function guardarConfigCicloIntimo() {
  const inicioRegla = document.getElementById('intimo-cfg-inicio').value;
  const duracionCiclo = Math.max(20, Math.min(45, Number(document.getElementById('intimo-cfg-ciclo').value) || 28));
  const diasRegla = Math.max(1, Math.min(10, Number(document.getElementById('intimo-cfg-regla').value) || 5));

  if (!inicioRegla) return alert('Indica la fecha de inicio de la última regla.');

  const estado = obtenerEstadoIntimo();
  estado.inicioRegla = inicioRegla;
  estado.duracionCiclo = duracionCiclo;
  estado.diasRegla = diasRegla;
  guardarEstadoIntimo(estado);

  document.getElementById('intimo-config-box').style.display = 'none';
  renderIntimoModulo();
}

