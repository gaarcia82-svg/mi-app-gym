// ============================================================================
// HIPOPRESIVOS.JS - Motor interactivo del módulo Hipopresivos
// Incluye: Academia interactiva + Quiz, Pautas + Hoja de Evaluación con ICC,
// Enciclopedia con fotos y Zoom a pantalla completa, Entrenador guiado con
// esfera respiratoria + voz/pitidos + Plan 8 semanas, y Videoteca YouTube/Web.
// ============================================================================

let hipoSubtab = 'aprende';
let hipoFiltroNivel = 'Todas';
let hipoCilindroActivo = 'diafragma';

// Estado del entrenador en vivo
let hipoSecuenciaIds = ['hipo-venus'];
let hipoSecIdx = 0;
let hipoTimerInt = null;
let hipoRunning = false;
let hipoFase = 'idle'; // 'idle' | 'in' | 'out' | 'apnea'
let hipoSegRest = 0;
let hipoCiclo = 1;
let hipoRepActual = 1;
let hipoTotalSegSesion = 0;

// Estado del visor Zoom
let hipoZoomLista = [];
let hipoZoomIdx = 0;

function obtenerHipoData(db) {
  const raw = db.hipoData || {};
  return {
    evaluaciones: Array.isArray(raw.evaluaciones) ? raw.evaluaciones : [],
    enlaces: Array.isArray(raw.enlaces) ? raw.enlaces : [],
    fotos: raw.fotos && typeof raw.fotos === 'object' ? raw.fotos : {},
    customEjercicios: Array.isArray(raw.customEjercicios) ? raw.customEjercicios : [],
    semanasHechas: raw.semanasHechas && typeof raw.semanasHechas === 'object' ? raw.semanasHechas : {},
    quizScore: raw.quizScore ?? null
  };
}

function guardarHipoData(hd) {
  const db = cargarDB();
  db.hipoData = hd;
  guardarDB(db);
}

function obtenerTodosEjerciciosHipo(db) {
  const hd = obtenerHipoData(db);
  return [...HIPO_EJERCICIOS, ...hd.customEjercicios];
}

function escaparHipo(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function abrirModuloHipopresivos() {
  if (typeof navegar === 'function') navegar('hipopresivos');
  cambiarSubtabHipo(hipoSubtab);
}

function renderHipoVistaActual() {
  cambiarSubtabHipo(hipoSubtab);
}

function cambiarSubtabHipo(tab) {
  hipoSubtab = tab;
  ['aprende', 'como', 'ejercicios', 'entrenar', 'enlaces'].forEach(t => {
    const panel = document.getElementById(`hipo-panel-${t}`);
    const btn = document.getElementById(`hipo-tab-${t}`);
    if (panel) panel.style.display = t === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });

  if (tab === 'aprende') renderHipoAprende();
  if (tab === 'como') renderHipoComoYTests();
  if (tab === 'ejercicios') renderHipoEjercicios();
  if (tab === 'entrenar') renderHipoEntrenar();
  if (tab === 'enlaces') renderHipoEnlaces();
}

// ============================================================================
// 1. PESTAÑA ACADEMIA (CILINDRO INTERACTIVO, TEORÍA, GLOSARIO Y MINI-EXAMEN)
// ============================================================================
function seleccionarParteCilindro(parte) {
  hipoCilindroActivo = parte;
  renderCilindroHipo();
}

function renderCilindroHipo() {
  const box = document.getElementById('hipo-cilindro-info');
  if (!box) return;
  ['diafragma', 'faja', 'suelo'].forEach(k => {
    const btn = document.getElementById(`hipo-cyl-${k}`);
    if (btn) btn.classList.toggle('active', k === hipoCilindroActivo);
  });
  const info = HIPO_CILINDRO[hipoCilindroActivo];
  box.innerHTML = `
    <strong style="font-size:0.98rem; display:block; margin-bottom:0.4rem;">${info.titulo}</strong>
    <div style="background:rgba(239,68,68,0.08); border-left:3px solid #ef4444; padding:0.55rem 0.7rem; border-radius:8px; margin-bottom:0.45rem; font-size:0.85rem;">
      <strong>❌ Cuando falla:</strong> ${info.estadoMalo}
    </div>
    <div style="background:rgba(16,185,129,0.1); border-left:3px solid #10b981; padding:0.55rem 0.7rem; border-radius:8px; margin-bottom:0.45rem; font-size:0.85rem;">
      <strong>✅ Con hipopresivos:</strong> ${info.estadoBueno}
    </div>
    <small style="color:var(--primary); font-weight:700;">💡 Clave de profesor: ${info.clave}</small>
  `;
}

function renderHipoAprende() {
  renderCilindroHipo();

  const tBox = document.getElementById('hipo-teoria-lista');
  if (tBox) {
    tBox.innerHTML = HIPO_TEORIA.map((t, i) => `
      <details class="guia-box" style="margin:0 0 0.6rem;" ${i === 0 ? 'open' : ''}>
        <summary style="font-size:0.95rem;">${t.icono} ${t.titulo}</summary>
        <p style="margin:0.4rem 0 0.3rem; font-weight:700; color:var(--text);">${t.resumen}</p>
        <p style="white-space:pre-line; line-height:1.5; margin:0; color:var(--text);">${t.contenido}</p>
      </details>
    `).join('');
  }

  const gBox = document.getElementById('hipo-glosario-lista');
  if (gBox) {
    gBox.innerHTML = HIPO_GLOSARIO.map(g => `
      <div class="item-row" style="flex-direction:column; align-items:flex-start; gap:0.2rem;">
        <strong style="color:var(--primary);">${g.termino}</strong>
        <small class="muted" style="color:var(--text); opacity:0.88;">${g.def}</small>
      </div>
    `).join('');
  }

  renderQuizHipo();
}

function renderQuizHipo() {
  const box = document.getElementById('hipo-quiz-box');
  if (!box) return;
  const db = cargarDB();
  const hd = obtenerHipoData(db);

  const badge = hd.quizScore !== null
    ? `<span class="badge-blue" style="background:#dcfce7; color:#166534;">Última nota: ${hd.quizScore} / ${HIPO_QUIZ.length}</span>`
    : `<span class="badge-blue">5 preguntas</span>`;

  box.innerHTML = `
    <div class="flex-between mb-1">
      <strong style="font-size:0.95rem;">🎓 Comprueba tu nivel de Profesor</strong>
      ${badge}
    </div>
    ${HIPO_QUIZ.map((q, qi) => `
      <div class="hipo-quiz-item" style="margin-bottom:0.8rem;">
        <strong style="font-size:0.88rem; display:block; margin-bottom:0.35rem;">${q.pregunta}</strong>
        <div class="list-stack" style="gap:0.35rem;">
          ${q.opciones.map((op, oi) => `
            <label class="hipo-quiz-opt">
              <input type="radio" name="hipo-q-${qi}" value="${oi}" style="width:16px; height:16px; flex-shrink:0;" />
              <span>${op}</span>
            </label>
          `).join('')}
        </div>
        <div id="hipo-q-fb-${qi}" class="muted" style="font-size:0.8rem; margin-top:0.3rem;"></div>
      </div>
    `).join('')}
    <button type="button" class="btn-primary-full" onclick="corregirQuizHipo()">✅ Corregir Mini-Examen</button>
  `;
}

function corregirQuizHipo() {
  let aciertos = 0;
  HIPO_QUIZ.forEach((q, qi) => {
    const sel = document.querySelector(`input[name="hipo-q-${qi}"]:checked`);
    const fb = document.getElementById(`hipo-q-fb-${qi}`);
    if (!fb) return;
    if (!sel) {
      fb.innerHTML = `<span style="color:#d97706;">⚠️ Sin responder. ${q.explicacion}</span>`;
      return;
    }
    if (Number(sel.value) === q.correcta) {
      aciertos++;
      fb.innerHTML = `<span style="color:#059669; font-weight:700;">✅ ${q.explicacion}</span>`;
    } else {
      fb.innerHTML = `<span style="color:#dc2626; font-weight:700;">❌ ${q.explicacion}</span>`;
    }
  });
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.quizScore = aciertos;
  guardarHipoData(hd);
  if (typeof beep === 'function') beep(aciertos >= 4 ? 860 : 480, 0.18);
  alert(aciertos === HIPO_QUIZ.length
    ? `🏆 ¡${aciertos}/${HIPO_QUIZ.length}! Nivel Profesor desbloqueado.`
    : `Has acertado ${aciertos} de ${HIPO_QUIZ.length}. Revisa las explicaciones en verde/rojo.`);
}

// ============================================================================
// 2. PESTAÑA TÉCNICA Y TESTS (4 PAUTAS, 4 TRUCOS, EVALUACIÓN E ÍNDICE ICC)
// ============================================================================
function renderHipoComoYTests() {
  const pBox = document.getElementById('hipo-pautas-lista');
  if (pBox) {
    pBox.innerHTML = HIPO_PAUTAS.posturales.map(p => `
      <div class="item-row" style="flex-direction:column; align-items:flex-start; gap:0.3rem;">
        <label style="display:flex; align-items:center; gap:0.55rem; margin:0; cursor:pointer; color:var(--text);">
          <input type="checkbox" style="width:18px; height:18px; accent-color:var(--primary);" />
          <strong style="font-size:0.93rem;">${p.nombre}</strong>
        </label>
        <small style="color:var(--primary); font-weight:700;">🎯 ${p.metafora}</small>
        <div class="muted" style="color:var(--text); opacity:0.9;">${p.como}</div>
        <small class="muted"><strong>Truco para sentirlo:</strong> ${p.truco}</small>
      </div>
    `).join('');
  }

  const tBox = document.getElementById('hipo-trucos-lista');
  if (tBox) {
    tBox.innerHTML = HIPO_PAUTAS.trucosCostillas.map(tr => `
      <div class="item-row" style="flex-direction:column; align-items:flex-start; gap:0.25rem;">
        <strong>${tr.titulo}</strong>
        <div class="muted" style="color:var(--text); opacity:0.88;">${tr.texto}</div>
      </div>
    `).join('');
  }

  actualizarPreviewICC();
  renderHipoEvaluacionHistorial();
}

function actualizarPreviewICC() {
  const box = document.getElementById('hipo-icc-preview');
  if (!box) return;
  const cint = Number(document.getElementById('hipo-ev-cintura-rep')?.value) || 0;
  const cad = Number(document.getElementById('hipo-ev-cadera')?.value) || 0;
  const sexo = document.getElementById('hipo-ev-sexo')?.value || 'H';

  if (cint > 0 && cad > 0) {
    const icc = Number((cint / cad).toFixed(2));
    const rango = sexo === 'M' ? [0.71, 0.84] : [0.78, 0.94];
    const ok = icc >= rango[0] && icc <= rango[1];
    box.innerHTML = `Índice Cintura-Cadera: <strong>${icc}</strong> · ${ok ? '✅ Dentro del rango normal' : '⚠️ Fuera de rango (' + rango[0] + '–' + rango[1] + ')'}`;
  } else {
    box.textContent = 'Introduce cintura en reposo y cadera para calcular tu Índice Cintura-Cadera automáticamente.';
  }
}

function guardarEvaluacionHipo() {
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  const cintRep = Number(document.getElementById('hipo-ev-cintura-rep')?.value) || 0;
  const cadera = Number(document.getElementById('hipo-ev-cadera')?.value) || 0;
  const ev = {
    id: 'ev-' + Date.now(),
    fecha: hoyISO(),
    hora: horaActualHHMM(),
    faja: document.getElementById('hipo-ev-faja')?.value || '0',
    suelo: document.getElementById('hipo-ev-suelo')?.value || '0',
    diafIzq: document.getElementById('hipo-ev-diaf-izq')?.value || '0',
    diafDer: document.getElementById('hipo-ev-diaf-der')?.value || '0',
    cinturaReposo: cintRep,
    cinturaHipo: Number(document.getElementById('hipo-ev-cintura-hipo')?.value) || 0,
    cadera,
    icc: (cintRep > 0 && cadera > 0) ? Number((cintRep / cadera).toFixed(2)) : null,
    altura: Number(document.getElementById('hipo-ev-altura')?.value) || 0
  };
  hd.evaluaciones.unshift(ev);
  guardarHipoData(hd);
  renderHipoEvaluacionHistorial();
  if (typeof beep === 'function') beep(760, 0.14);
  alert('✅ Evaluación guardada. Repítela cada mes a la misma hora para ver tu evolución.');
}

function borrarEvaluacionHipo(id) {
  if (!confirm('¿Borrar esta evaluación?')) return;
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.evaluaciones = hd.evaluaciones.filter(e => e.id !== id);
  guardarHipoData(hd);
  renderHipoEvaluacionHistorial();
}

function renderHipoEvaluacionHistorial() {
  const compBox = document.getElementById('hipo-ev-comparativa');
  const box = document.getElementById('hipo-ev-historial');
  if (!box) return;
  const db = cargarDB();
  const lista = obtenerHipoData(db).evaluaciones;

  if (compBox) {
    if (lista.length >= 2) {
      const primera = lista[lista.length - 1];
      const ultima = lista[0];
      const diffCint = (ultima.cinturaReposo && primera.cinturaReposo)
        ? Number((ultima.cinturaReposo - primera.cinturaReposo).toFixed(1))
        : null;
      const diffAlt = (ultima.altura && primera.altura)
        ? Number((ultima.altura - primera.altura).toFixed(1))
        : null;
      compBox.style.display = 'block';
      compBox.innerHTML = `
        <strong>📈 Tu evolución (${primera.fecha} → ${ultima.fecha}):</strong><br/>
        <small>Cintura reposo: <strong>${diffCint !== null ? (diffCint <= 0 ? diffCint + ' cm' : '+' + diffCint + ' cm') : '--'}</strong> · Altura postural: <strong>${diffAlt !== null ? (diffAlt >= 0 ? '+' + diffAlt + ' cm' : diffAlt + ' cm') : '--'}</strong></small>
      `;
    } else {
      compBox.style.display = 'none';
    }
  }

  box.innerHTML = lista.length ? lista.map(e => `
    <div class="item-row">
      <div>
        <strong>${e.fecha} ${e.hora || ''}</strong>
        <div class="muted">Cintura: ${e.cinturaReposo || '--'} cm (en apnea: ${e.cinturaHipo || '--'} cm) ${e.icc ? '· ICC: ' + e.icc : ''}</div>
        <small class="muted">Altura: ${e.altura || '--'} cm · Faja: ${e.faja} · Suelo: ${e.suelo} · Diafragma I/D: ${e.diafIzq}/${e.diafDer}</small>
      </div>
      <button type="button" class="btn-ghost-sm" onclick="borrarEvaluacionHipo('${e.id}')">🗑</button>
    </div>
  `).join('') : '<p class="muted">Aún no has registrado tu medición inicial.</p>';
}

// ============================================================================
// 3. PESTAÑA POSTURAS (ENCICLOPEDIA, FOTOS PROPIAS Y ZOOM DOBLE CLIC)
// ============================================================================
function filtrarNivelHipo(nivel, btn) {
  hipoFiltroNivel = nivel;
  if (btn) {
    btn.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }
  renderHipoEjercicios();
}

function obtenerFotosPosturaHipo(ej, fotosCustom) {
  const c = (fotosCustom && fotosCustom[ej.id]) || {};
  return {
    f1: c.img1 || ej.img1 || '',
    f2: c.img2 || ej.img2 || ''
  };
}

function renderHipoEjercicios() {
  const box = document.getElementById('hipo-ejercicios-lista');
  if (!box) return;
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  const q = document.getElementById('hipo-ej-buscar')?.value || '';

  const todos = obtenerTodosEjerciciosHipo(db).filter(ej => {
    const okNivel = hipoFiltroNivel === 'Todas' || ej.nivel === hipoFiltroNivel;
    const okTexto = coincideBusqueda(`${ej.nombre} ${ej.mitologia || ''} ${ej.postura || ''} ${ej.nivel || ''}`, q);
    return okNivel && okTexto;
  });

  box.innerHTML = todos.length ? todos.map(ej => {
    const { f1, f2 } = obtenerFotosPosturaHipo(ej, hd.fotos);
    const srcs = [f1, f2].filter(Boolean);
    const esCustom = ej.id.startsWith('hipo-custom-');

    const renderSlotFoto = (src, idx) => `
      <div class="hipo-photo-slot">
        ${src
          ? `<img src="${src}" alt="${escaparHipo(ej.nombre)} ${idx + 1}"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                  ondblclick='abrirZoomHipo(${JSON.stringify(srcs)}, ${idx}, ${JSON.stringify(ej.nombre)})' />
             <div class="hipo-photo-empty" style="display:none;">📷 Sin foto ${idx + 1}</div>
             <button type="button" class="hipo-zoom-btn" title="Ampliar foto"
                     onclick='abrirZoomHipo(${JSON.stringify(srcs)}, ${idx}, ${JSON.stringify(ej.nombre)})'>🔍</button>`
          : `<div class="hipo-photo-empty">📷 Hueco foto ${idx + 1}</div>`
        }
      </div>
    `;

    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div>
            <strong style="font-size:1.05rem;">${escaparHipo(ej.nombre)}</strong>
            <div class="muted">${escaparHipo(ej.mitologia || '')}</div>
          </div>
          <div style="display:flex; gap:0.35rem; align-items:center;">
            <span class="badge-blue">${escaparHipo(ej.nivel)}</span>
            <button type="button" class="btn-pill" onclick="practicarPosturaHipo('${ej.id}')">▶ Practicar</button>
            ${esCustom ? `<button type="button" class="btn-ghost-sm" onclick="borrarPosturaCustomHipo('${ej.id}')">🗑</button>` : ''}
          </div>
        </div>

        <div class="ej-photos-grid mb-1">
          ${renderSlotFoto(f1, 0)}
          ${renderSlotFoto(f2, 1)}
        </div>
        <small class="muted" style="display:block; margin-bottom:0.55rem; font-size:0.74rem;">💡 Haz doble clic/toque sobre la foto (o pulsa 🔍) para verla a pantalla completa.</small>

        <p style="margin:0.35rem 0; font-size:0.9rem;"><strong>🧍 Postura:</strong> ${escaparHipo(ej.postura)}</p>
        ${ej.sensacion ? `<p style="margin:0.3rem 0; font-size:0.88rem; color:#059669;"><strong>✨ Qué debes sentir:</strong> ${escaparHipo(ej.sensacion)}</p>` : ''}
        ${ej.errores ? `<p style="margin:0.3rem 0; font-size:0.86rem; color:#dc2626;"><strong>⚠️ Evita:</strong> ${escaparHipo(ej.errores)}</p>` : ''}
        <p style="margin:0.3rem 0; font-size:0.88rem; color:var(--primary);"><strong>🌬️ Respiración:</strong> ${escaparHipo(ej.respiracion)}</p>

        <details class="guia-box mt-1">
          <summary>📷 Añadir o cambiar fotos de ${escaparHipo(ej.nombre)}</summary>
          <div class="form-grid mt-1">
            <div class="photo-upload-box">
              <label>Foto 1 (Subir archivo)</label>
              <input type="file" accept="image/*" onchange="subirFotoHipo(event, '${ej.id}', 1)" />
              <input type="text" placeholder="O pega URL / ruta local..." value="${escaparHipo(hd.fotos[ej.id]?.img1 || '')}" onchange="guardarUrlFotoHipo('${ej.id}', 1, this.value)" class="mt-1" />
            </div>
            <div class="photo-upload-box">
              <label>Foto 2 (Subir archivo)</label>
              <input type="file" accept="image/*" onchange="subirFotoHipo(event, '${ej.id}', 2)" />
              <input type="text" placeholder="O pega URL / ruta local..." value="${escaparHipo(hd.fotos[ej.id]?.img2 || '')}" onchange="guardarUrlFotoHipo('${ej.id}', 2, this.value)" class="mt-1" />
            </div>
          </div>
        </details>
      </div>
    `;
  }).join('') : '<p class="muted">No se encontraron posturas con ese filtro.</p>';
}

function subirFotoHipo(event, ejId, num) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 540;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const comprimida = canvas.toDataURL('image/jpeg', 0.75);
      guardarUrlFotoHipo(ejId, num, comprimida);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function guardarUrlFotoHipo(ejId, num, val) {
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.fotos[ejId] = hd.fotos[ejId] || {};
  hd.fotos[ejId][`img${num}`] = String(val || '').trim();
  guardarHipoData(hd);
  renderHipoEjercicios();
  if (hipoSubtab === 'entrenar') renderPosturaActivaEnEntrenador();
}

function guardarPosturaCustomHipo() {
  const nombre = (document.getElementById('hipo-new-nombre')?.value || '').trim();
  const postura = (document.getElementById('hipo-new-postura')?.value || '').trim();
  if (!nombre || !postura) return alert('Pon al menos el nombre y la explicación de la postura.');

  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.customEjercicios.push({
    id: 'hipo-custom-' + Date.now(),
    nivel: document.getElementById('hipo-new-nivel')?.value || 'Avanzado',
    nombre,
    mitologia: 'Postura añadida por ti',
    img1: '',
    img2: '',
    postura,
    sensacion: (document.getElementById('hipo-new-sensacion')?.value || '').trim(),
    errores: (document.getElementById('hipo-new-errores')?.value || '').trim(),
    respiracion: '3 ciclos (2s in / 4s out) + apnea espiratoria.'
  });
  guardarHipoData(hd);
  ['hipo-new-nombre', 'hipo-new-postura', 'hipo-new-sensacion', 'hipo-new-errores'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderHipoEjercicios();
  alert(`✅ Postura "${nombre}" añadida a tu enciclopedia.`);
}

function borrarPosturaCustomHipo(id) {
  if (!confirm('¿Eliminar esta postura personalizada?')) return;
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.customEjercicios = hd.customEjercicios.filter(e => e.id !== id);
  guardarHipoData(hd);
  renderHipoEjercicios();
}

// --- VISOR ZOOM A PANTALLA COMPLETA ---
function abrirZoomHipo(srcs, idx = 0, titulo = '') {
  const validas = (Array.isArray(srcs) ? srcs : []).filter(Boolean);
  if (!validas.length) return;
  hipoZoomLista = validas;
  hipoZoomIdx = Math.min(idx, validas.length - 1);
  const modal = document.getElementById('modal-hipo-zoom');
  if (!modal) return;
  document.getElementById('hipo-zoom-img').src = hipoZoomLista[hipoZoomIdx];
  document.getElementById('hipo-zoom-caption').textContent = `${titulo} (${hipoZoomIdx + 1}/${hipoZoomLista.length})`;
  const navBtns = document.getElementById('hipo-zoom-nav');
  if (navBtns) navBtns.style.display = hipoZoomLista.length > 1 ? 'flex' : 'none';
  modal.style.display = 'flex';
}

function cambiarFotoZoomHipo(delta) {
  if (!hipoZoomLista.length) return;
  hipoZoomIdx = (hipoZoomIdx + delta + hipoZoomLista.length) % hipoZoomLista.length;
  document.getElementById('hipo-zoom-img').src = hipoZoomLista[hipoZoomIdx];
  const cap = document.getElementById('hipo-zoom-caption');
  if (cap) {
    const base = cap.textContent.replace(/\s*\(\d+\/\d+\)$/, '');
    cap.textContent = `${base} (${hipoZoomIdx + 1}/${hipoZoomLista.length})`;
  }
}

// ============================================================================
// 4. PESTAÑA ENTRENAR (PLAN 8 SEMANAS + ESFERA RESPIRATORIA + VOZ)
// ============================================================================
function practicarPosturaHipo(id) {
  hipoSecuenciaIds = [id];
  hipoSecIdx = 0;
  resetTimerHipo();
  cambiarSubtabHipo('entrenar');
}

function cargarSemanaPlanHipo(numSem) {
  const sem = HIPO_PLAN_8_SEMANAS.find(s => s.sem === numSem);
  if (!sem) return;
  hipoSecuenciaIds = sem.ejercicios.slice();
  hipoSecIdx = 0;
  const inpApnea = document.getElementById('hipo-t-apnea');
  if (inpApnea) inpApnea.value = sem.apneaSug;
  resetTimerHipo();
  renderHipoEntrenar();
  if (typeof beep === 'function') beep(680, 0.12);
}

function toggleSemanaHechaHipo(numSem, checked) {
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.semanasHechas[numSem] = Boolean(checked);
  guardarHipoData(hd);
  renderPlan8SemanasHipo();
}

function renderPlan8SemanasHipo() {
  const planBox = document.getElementById('hipo-plan-8-lista');
  if (!planBox) return;
  const db = cargarDB();
  const hechas = obtenerHipoData(db).semanasHechas;

  planBox.innerHTML = HIPO_PLAN_8_SEMANAS.map(p => {
    const ok = Boolean(hechas[p.sem]);
    return `
      <div class="item-row" style="${ok ? 'border-color:#10b981; background:rgba(16,185,129,0.06);' : ''}">
        <label style="display:flex; align-items:flex-start; gap:0.55rem; margin:0; flex:1; cursor:pointer; color:var(--text);">
          <input type="checkbox" ${ok ? 'checked' : ''} onchange="toggleSemanaHechaHipo(${p.sem}, this.checked)" style="width:18px; height:18px; margin-top:2px; accent-color:#10b981;" />
          <div>
            <strong>${p.titulo}</strong> <span class="badge-blue">${p.dosis}</span>
            <div class="muted" style="margin-top:0.2rem;">${p.desc}</div>
          </div>
        </label>
        <button type="button" class="btn-pill" onclick="cargarSemanaPlanHipo(${p.sem})">▶ Cargar</button>
      </div>
    `;
  }).join('');
}

function renderHipoEntrenar() {
  const db = cargarDB();
  const todos = obtenerTodosEjerciciosHipo(db);
  const sel = document.getElementById('hipo-run-ej-sel');
  const activoId = hipoSecuenciaIds[hipoSecIdx] || todos[0].id;

  if (sel) {
    sel.innerHTML = todos.map(e => `<option value="${e.id}" ${e.id === activoId ? 'selected' : ''}>${e.nombre} (${e.nivel})</option>`).join('');
  }

  const pillsBox = document.getElementById('hipo-secuencia-pills');
  if (pillsBox) {
    pillsBox.innerHTML = hipoSecuenciaIds.map((id, i) => {
      const ej = todos.find(x => x.id === id);
      return `<button type="button" class="quick-chip ${i === hipoSecIdx ? 'active' : ''}" onclick="hipoSecIdx=${i}; resetTimerHipo(); renderHipoEntrenar();">${i + 1}. ${ej ? ej.nombre : id}</button>`;
    }).join('');
  }

  renderPosturaActivaEnEntrenador();
  renderPlan8SemanasHipo();
  actualizarUiHipoTimer();
}

function cambiarPosturaManualEntrenador(id) {
  hipoSecuenciaIds = [id];
  hipoSecIdx = 0;
  resetTimerHipo();
  renderHipoEntrenar();
}

function renderPosturaActivaEnEntrenador() {
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  const todos = obtenerTodosEjerciciosHipo(db);
  const ej = todos.find(x => x.id === hipoSecuenciaIds[hipoSecIdx]) || todos[0];
  if (!ej) return;

  const { f1, f2 } = obtenerFotosPosturaHipo(ej, hd.fotos);
  const srcs = [f1, f2].filter(Boolean);
  const box = document.getElementById('hipo-run-postura-card');
  if (!box) return;

  box.innerHTML = `
    <div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;">
      ${srcs[0]
        ? `<img src="${srcs[0]}" alt="${escaparHipo(ej.nombre)}"
                onerror="this.style.display='none'"
                style="width:86px; height:86px; object-fit:cover; border-radius:14px; border:1px solid var(--border); cursor:zoom-in; flex-shrink:0;"
                ondblclick='abrirZoomHipo(${JSON.stringify(srcs)}, 0, ${JSON.stringify(ej.nombre)})'
                onclick='abrirZoomHipo(${JSON.stringify(srcs)}, 0, ${JSON.stringify(ej.nombre)})' />`
        : ''
      }
      <div style="flex:1; min-width:180px;">
        <strong style="font-size:1rem;">${escaparHipo(ej.nombre)}</strong>
        <div class="muted" style="font-size:0.82rem; margin-top:0.2rem;">${escaparHipo(ej.postura)}</div>
        ${ej.sensacion ? `<small style="color:#059669; font-weight:600; display:block; margin-top:0.2rem;">✨ ${escaparHipo(ej.sensacion)}</small>` : ''}
      </div>
    </div>
  `;
}

function toggleTimerHipo() {
  if (hipoRunning) {
    clearInterval(hipoTimerInt);
    hipoTimerInt = null;
    hipoRunning = false;
    actualizarUiHipoTimer();
    return;
  }

  const tIn = Math.max(1, Number(document.getElementById('hipo-t-in')?.value) || 2);
  const tOut = Math.max(2, Number(document.getElementById('hipo-t-out')?.value) || 4);
  const tApnea = Math.max(3, Number(document.getElementById('hipo-t-apnea')?.value) || 6);
  const repsObj = Math.max(1, Number(document.getElementById('hipo-t-reps')?.value) || 3);

  if (hipoFase === 'idle') {
    hipoFase = 'in';
    hipoSegRest = tIn;
    hipoCiclo = 1;
    if (typeof hablarEnVivo === 'function') hablarEnVivo('Postura lista. Inspira');
    if (typeof beep === 'function') beep(540, 0.1);
  }

  hipoRunning = true;
  actualizarUiHipoTimer();

  hipoTimerInt = setInterval(() => {
    hipoSegRest--;
    hipoTotalSegSesion++;

    if (hipoFase === 'apnea' && hipoSegRest > 0 && hipoSegRest <= 3) {
      if (typeof beep === 'function') beep(620, 0.08);
    }

    if (hipoSegRest <= 0) {
      if (hipoFase === 'in') {
        hipoFase = 'out';
        hipoSegRest = tOut;
        if (typeof beep === 'function') beep(440, 0.1);
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Exhala despacio');
      } else if (hipoFase === 'out') {
        if (hipoCiclo < 3) {
          hipoCiclo++;
          hipoFase = 'in';
          hipoSegRest = tIn;
          if (typeof beep === 'function') beep(540, 0.09);
          if (typeof hablarEnVivo === 'function') hablarEnVivo('Inspira');
        } else {
          hipoFase = 'apnea';
          hipoSegRest = tApnea;
          if (typeof beep === 'function') beep(840, 0.22);
          if (typeof hablarEnVivo === 'function') hablarEnVivo('Sin aire, abre costillas');
        }
      } else if (hipoFase === 'apnea') {
        if (typeof beep === 'function') beep(960, 0.3);
        if (hipoRepActual < repsObj) {
          hipoRepActual++;
          hipoCiclo = 1;
          hipoFase = 'in';
          hipoSegRest = tIn;
          if (typeof hablarEnVivo === 'function') hablarEnVivo('Inspira suave. Repetición ' + hipoRepActual);
        } else if (hipoSecIdx < hipoSecuenciaIds.length - 1) {
          hipoSecIdx++;
          hipoRepActual = 1;
          hipoCiclo = 1;
          hipoFase = 'in';
          hipoSegRest = tIn;
          renderHipoEntrenar();
          const db = cargarDB();
          const sig = obtenerTodosEjerciciosHipo(db).find(x => x.id === hipoSecuenciaIds[hipoSecIdx]);
          if (typeof hablarEnVivo === 'function') hablarEnVivo('Cambia a ' + (sig ? sig.nombre : 'siguiente postura') + '. Inspira');
        } else {
          clearInterval(hipoTimerInt);
          hipoTimerInt = null;
          hipoRunning = false;
          hipoFase = 'idle';
          if (typeof sonidoFinCompletado === 'function') sonidoFinCompletado();
          if (typeof hablarEnVivo === 'function') hablarEnVivo('Secuencia hipopresiva completada');
          alert('🏆 ¡Secuencia completada! Pulsa "💾 Guardar sesión hoy" para registrarla.');
        }
      }
    }
    actualizarUiHipoTimer();
  }, 1000);
}

function resetTimerHipo() {
  clearInterval(hipoTimerInt);
  hipoTimerInt = null;
  hipoRunning = false;
  hipoFase = 'idle';
  hipoSegRest = 0;
  hipoCiclo = 1;
  hipoRepActual = 1;
  actualizarUiHipoTimer();
}

function siguientePosturaHipo() {
  if (hipoSecuenciaIds.length <= 1) return;
  hipoSecIdx = (hipoSecIdx + 1) % hipoSecuenciaIds.length;
  resetTimerHipo();
  renderHipoEntrenar();
}

function actualizarUiHipoTimer() {
  const orb = document.getElementById('hipo-orb');
  const faseEl = document.getElementById('hipo-fase-lbl');
  const relojEl = document.getElementById('hipo-reloj');
  const progEl = document.getElementById('hipo-progreso-lbl');
  const btnEl = document.getElementById('btn-hipo-toggle');
  const repsObj = Number(document.getElementById('hipo-t-reps')?.value) || 3;

  const textos = {
    idle: 'Preparado · 3 ciclos + Apnea',
    in: `🌬️ INSPIRA (Ciclo ${hipoCiclo}/3)`,
    out: `😮‍💨 EXHALA LENTO (Ciclo ${hipoCiclo}/3)`,
    apnea: '✨ APNEA · ABRE COSTILLAS'
  };

  if (orb) {
    orb.className = `hipo-orb phase-${hipoFase}`;
  }
  if (faseEl) faseEl.textContent = textos[hipoFase] || textos.idle;
  if (relojEl) relojEl.textContent = hipoFase === 'idle' ? 'LISTO' : `${hipoSegRest}s`;
  if (progEl) progEl.textContent = `Postura ${hipoSecIdx + 1}/${hipoSecuenciaIds.length} · Repetición ${hipoRepActual}/${repsObj}`;
  if (btnEl) btnEl.textContent = hipoRunning ? '⏸ Pausar' : '▶ Iniciar Guía';
}

function guardarSesionHipo() {
  const db = cargarDB();
  const todos = obtenerTodosEjerciciosHipo(db);
  const nombres = hipoSecuenciaIds.map(id => todos.find(e => e.id === id)?.nombre).filter(Boolean);
  const tIn = Number(document.getElementById('hipo-t-in')?.value) || 2;
  const tOut = Number(document.getElementById('hipo-t-out')?.value) || 4;
  const tApnea = Number(document.getElementById('hipo-t-apnea')?.value) || 6;
  const mins = Math.max(5, Math.round(hipoTotalSegSesion / 60) || (nombres.length * 4));

  registrarActividadDiaria({
    disciplina: 'Hipopresivos',
    subtipo: `Ritmo ${tIn}-${tOut}-${tApnea}s`,
    nombre: `Hipopresivos (${nombres.slice(0, 3).join(', ')}${nombres.length > 3 ? '...' : ''})`,
    minutos: mins,
    segundos: hipoTotalSegSesion || mins * 60,
    volumen: 0,
    musculos: { 'Core / Facial / Cuello': Math.max(1, nombres.length) },
    notas: `Posturas: ${nombres.join(' → ')} · Apnea ${tApnea}s`
  });

  hipoTotalSegSesion = 0;
  if (typeof renderInicio === 'function') renderInicio();
  if (typeof beep === 'function') beep(780, 0.16);
  alert('✅ Sesión de Hipopresivos guardada en tu registro diario.');
}

// ============================================================================
// 5. PESTAÑA VÍDEOS Y ENLACES (YOUTUBE EMBEBIDO + CUALQUIER WEB)
// ============================================================================
function extraerYoutubeIdHipo(url) {
  const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function guardarEnlaceHipo() {
  const titulo = (document.getElementById('hipo-url-titulo')?.value || '').trim();
  const url = (document.getElementById('hipo-url-dir')?.value || '').trim();
  const categoria = document.getElementById('hipo-url-cat')?.value || 'Rutina Guiada';
  const nota = (document.getElementById('hipo-url-nota')?.value || '').trim();

  if (!titulo || !url) return alert('Escribe un título y pega el enlace de YouTube o web.');
  const urlFinal = /^https?:\/\//i.test(url) ? url : 'https://' + url;

  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.enlaces.unshift({
    id: 'hl-' + Date.now(),
    titulo,
    url: urlFinal,
    categoria,
    nota,
    fecha: hoyISO()
  });
  guardarHipoData(hd);

  document.getElementById('hipo-url-titulo').value = '';
  document.getElementById('hipo-url-dir').value = '';
  document.getElementById('hipo-url-nota').value = '';
  renderHipoEnlaces();
}

function borrarEnlaceHipo(id) {
  if (!confirm('¿Borrar este enlace?')) return;
  const db = cargarDB();
  const hd = obtenerHipoData(db);
  hd.enlaces = hd.enlaces.filter(x => x.id !== id);
  guardarHipoData(hd);
  renderHipoEnlaces();
}

function togglePlayerYoutubeHipo(id, ytId) {
  const wrap = document.getElementById(`hipo-yt-wrap-${id}`);
  if (!wrap) return;
  if (wrap.innerHTML.trim()) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
  } else {
    wrap.style.display = 'block';
    wrap.innerHTML = `
      <div class="hipo-yt-frame">
        <iframe src="https://www.youtube.com/embed/${ytId}" title="Vídeo hipopresivos"
                frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen></iframe>
      </div>
    `;
  }
}

function renderHipoEnlaces() {
  const box = document.getElementById('hipo-enlaces-lista');
  if (!box) return;
  const db = cargarDB();
  const filtro = document.getElementById('hipo-enlaces-filtro')?.value || '';
  const lista = obtenerHipoData(db).enlaces.filter(l =>
    !filtro || l.categoria === filtro
  );

  box.innerHTML = lista.length ? lista.map(l => {
    const ytId = extraerYoutubeIdHipo(l.url);
    return `
      <div class="card" style="padding:0.9rem; margin-bottom:0.65rem;">
        <div class="flex-between">
          <div style="flex:1; min-width:0;">
            <span class="badge-blue">${escaparHipo(l.categoria || 'Enlace')}</span>
            <strong style="display:block; margin-top:0.25rem;">${escaparHipo(l.titulo)}</strong>
            <div class="muted" style="font-size:0.78rem; word-break:break-all;">${escaparHipo(l.url)}</div>
            ${l.nota ? `<small class="muted" style="display:block; margin-top:0.2rem;">📝 ${escaparHipo(l.nota)}</small>` : ''}
          </div>
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
            ${ytId ? `<button type="button" class="btn-pill" onclick="togglePlayerYoutubeHipo('${l.id}', '${ytId}')">▶ Ver aquí</button>` : ''}
            <a href="${escaparHipo(l.url)}" target="_blank" rel="noopener" class="btn-ghost-sm" style="text-decoration:none;">🔗 Abrir</a>
            <button type="button" class="btn-ghost-sm" onclick="borrarEnlaceHipo('${l.id}')">🗑</button>
          </div>
        </div>
        <div id="hipo-yt-wrap-${l.id}" style="display:none; margin-top:0.65rem;"></div>
      </div>
    `;
  }).join('') : '<p class="muted">Todavía no has guardado enlaces. Pega arriba cualquier vídeo de YouTube o artículo que quieras tener a mano.</p>';
}
