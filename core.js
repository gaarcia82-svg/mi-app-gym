// ============================================================================
// CORE.JS - Motor interactivo del módulo Abdominales y Core
// Incluye: Academia + Autotest + Quiz, Biblioteca con buscador directo de fotos/GIFs
// y Zoom, Rutinas + Generador + Creador propio, Entrenador en vivo (con Izq./Der.) y Vídeos.
// ============================================================================

let coreSubtab = 'academia';
let coreCapaActiva = 'transverso';
let coreFiltroZona = 'Todas';
let coreFiltroNivel = 'Todos';
let coreFiltroEquipo = 'Todos';

// Estado del entrenador en vivo
let coreRutinaActiva = null;
let coreColaPasos = []; // Lista desdoblada (si un ejercicio es unilateral genera Izq y Der)
let corePasoIdx = 0;
let coreRondaActual = 1;
let coreFase = 'idle'; // 'idle' | 'trabajo' | 'descanso'
let coreSegRest = 0;
let coreTimerInt = null;
let coreRunning = false;
let coreTotalSeg = 0;

// Estado Zoom propio (funciona aunque no uses el modal de hipopresivos)
let coreZoomLista = [];
let coreZoomIdx = 0;

function obtenerCoreData(db) {
  const raw = db.coreData || {};
  return {
    rutinasCustom: Array.isArray(raw.rutinasCustom) ? raw.rutinasCustom : [],
    ejerciciosCustom: Array.isArray(raw.ejerciciosCustom) ? raw.ejerciciosCustom : [],
    fotos: raw.fotos && typeof raw.fotos === 'object' ? raw.fotos : {},
    enlaces: Array.isArray(raw.enlaces) ? raw.enlaces : [],
    tests: Array.isArray(raw.tests) ? raw.tests : [],
    quizScore: raw.quizScore ?? null
  };
}

function guardarCoreData(cd) {
  const db = cargarDB();
  db.coreData = cd;
  guardarDB(db);
}

function obtenerTodosEjerciciosCore(db) {
  const cd = obtenerCoreData(db);
  return [...CORE_EJERCICIOS_BASE, ...cd.ejerciciosCustom];
}

function obtenerTodasRutinasCore(db) {
  const cd = obtenerCoreData(db);
  return [...cd.rutinasCustom, ...CORE_RUTINAS_BASE];
}

function escaparCore(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function abrirModuloCore() {
  if (typeof navegar === 'function') navegar('core');
  cambiarSubtabCore(coreSubtab);
}

function renderCoreVistaActual() {
  cambiarSubtabCore(coreSubtab);
}

function cambiarSubtabCore(tab) {
  coreSubtab = tab;
  ['academia', 'biblioteca', 'rutinas', 'entrenar', 'videos'].forEach(t => {
    const panel = document.getElementById(`core-panel-${t}`);
    const btn = document.getElementById(`core-tab-${t}`);
    if (panel) panel.style.display = t === tab ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', t === tab);
  });

  if (tab === 'academia') renderCoreAcademia();
  if (tab === 'biblioteca') renderCoreBiblioteca();
  if (tab === 'rutinas') renderCoreRutinas();
  if (tab === 'entrenar') renderCoreEntrenar();
  if (tab === 'videos') renderCoreVideos();
}

// ============================================================================
// 1. PESTAÑA ACADEMIA (4 CAPAS, TEORÍA, AUTOTEST DE NIVEL Y QUIZ)
// ============================================================================
function seleccionarCapaCore(capa) {
  coreCapaActiva = capa;
  renderCapasCore();
}

function renderCapasCore() {
  const box = document.getElementById('core-capa-info');
  if (!box) return;
  ['transverso', 'oblicuos', 'recto', 'equilibrio'].forEach(k => {
    const b = document.getElementById(`core-capa-btn-${k}`);
    if (b) b.classList.toggle('active', k === coreCapaActiva);
  });
  const info = CORE_CAPAS_ANATOMIA[coreCapaActiva];
  box.innerHTML = `
    <strong style="font-size:0.98rem; display:block; margin-bottom:0.4rem;">${info.titulo}</strong>
    <p style="margin:0.25rem 0; font-size:0.88rem;"><strong>Qué hace:</strong> ${info.funcion}</p>
    <p style="margin:0.35rem 0; font-size:0.88rem; color:#059669;"><strong>✨ Cómo sentirlo:</strong> ${info.comoSentirlo}</p>
    <small style="color:var(--primary); font-weight:700;">🏋️ Ejercicios estrella: ${info.ejerciciosClave}</small>
  `;
}

function renderCoreAcademia() {
  renderCapasCore();

  const tBox = document.getElementById('core-teoria-lista');
  if (tBox) {
    tBox.innerHTML = CORE_TEORIA.map((t, i) => `
      <details class="guia-box" style="margin:0 0 0.6rem;" ${i === 0 ? 'open' : ''}>
        <summary style="font-size:0.95rem;">${t.icono} ${t.titulo}</summary>
        <p style="margin:0.4rem 0 0.3rem; font-weight:700;">${t.resumen}</p>
        <p style="white-space:pre-line; line-height:1.5; margin:0;">${t.contenido}</p>
      </details>
    `).join('');
  }

  renderCoreAutotestHistorial();
  renderCoreQuiz();
}

function guardarAutotestCore() {
  const plancha = Number(document.getElementById('core-test-plancha')?.value) || 0;
  const lateral = Number(document.getElementById('core-test-lateral')?.value) || 0;
  const control = document.getElementById('core-test-control')?.value || 'bajo';
  const birddog = document.getElementById('core-test-birddog')?.value || 'inestable';

  let nivelSug = '1 - Aprendiz';
  let consejo = 'Empieza por "Nivel 1 · Aprendiz" o "Transverso y Faja Profunda" para dominar el control pélvico sin arquear la lumbar.';
  if (plancha >= 60 && lateral >= 40 && control === 'alto' && birddog === 'firme') {
    nivelSug = '3 - Maestro';
    consejo = '¡Excelente base! Puedes entrenar con "Desafío de Maestro" y "Core Funcional Completo" (y añadir lastre o material cuando quieras).';
  } else if (plancha >= 35 && lateral >= 25 && control !== 'bajo') {
    nivelSug = '2 - Intermedio';
    consejo = 'Buen control base. Ideal trabajar "Oblicuos y Cintura", "Control Pélvico" y "Core Funcional Completo".';
  }

  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.tests.unshift({
    id: 'ct-' + Date.now(),
    fecha: hoyISO(),
    plancha,
    lateral,
    control,
    birddog,
    nivelSug,
    consejo
  });
  guardarCoreData(cd);
  renderCoreAutotestHistorial();
  if (typeof beep === 'function') beep(760, 0.14);
  alert(`🎯 Nivel recomendado: ${nivelSug}\n\n${consejo}`);
}

function renderCoreAutotestHistorial() {
  const box = document.getElementById('core-test-historial');
  if (!box) return;
  const db = cargarDB();
  const lista = obtenerCoreData(db).tests;
  box.innerHTML = lista.length ? lista.slice(0, 5).map(t => `
    <div class="item-row" style="flex-direction:column; align-items:flex-start; gap:0.2rem;">
      <div class="flex-between" style="width:100%;">
        <strong>${t.fecha} · ${t.nivelSug}</strong>
        <span class="badge-blue">Plancha ${t.plancha}s · Lat ${t.lateral}s</span>
      </div>
      <small class="muted">${t.consejo}</small>
    </div>
  `).join('') : '<p class="muted">Aún no has hecho tu Autotest inicial.</p>';
}

function renderCoreQuiz() {
  const box = document.getElementById('core-quiz-box');
  if (!box) return;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  const badge = cd.quizScore !== null
    ? `<span class="badge-blue" style="background:#dcfce7; color:#166534;">Última nota: ${cd.quizScore}/${CORE_QUIZ.length}</span>`
    : `<span class="badge-blue">5 preguntas</span>`;

  box.innerHTML = `
    <div class="flex-between mb-1">
      <strong style="font-size:0.95rem;">🎓 Examen de Maestro del Core</strong>
      ${badge}
    </div>
    ${CORE_QUIZ.map((q, qi) => `
      <div style="margin-bottom:0.8rem;">
        <strong style="font-size:0.88rem; display:block; margin-bottom:0.35rem;">${q.pregunta}</strong>
        <div class="list-stack" style="gap:0.35rem;">
          ${q.opciones.map((op, oi) => `
            <label class="core-quiz-opt">
              <input type="radio" name="core-q-${qi}" value="${oi}" style="width:16px; height:16px; flex-shrink:0;" />
              <span>${op}</span>
            </label>
          `).join('')}
        </div>
        <div id="core-q-fb-${qi}" class="muted" style="font-size:0.8rem; margin-top:0.3rem;"></div>
      </div>
    `).join('')}
    <button type="button" class="btn-primary-full" onclick="corregirCoreQuiz()">✅ Corregir Examen</button>
  `;
}

function corregirCoreQuiz() {
  let ok = 0;
  CORE_QUIZ.forEach((q, qi) => {
    const sel = document.querySelector(`input[name="core-q-${qi}"]:checked`);
    const fb = document.getElementById(`core-q-fb-${qi}`);
    if (!fb) return;
    if (!sel) {
      fb.innerHTML = `<span style="color:#d97706;">⚠️ Sin responder. ${q.explicacion}</span>`;
      return;
    }
    if (Number(sel.value) === q.correcta) {
      ok++;
      fb.innerHTML = `<span style="color:#059669; font-weight:700;">✅ ${q.explicacion}</span>`;
    } else {
      fb.innerHTML = `<span style="color:#dc2626; font-weight:700;">❌ ${q.explicacion}</span>`;
    }
  });
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.quizScore = ok;
  guardarCoreData(cd);
  if (typeof beep === 'function') beep(ok >= 4 ? 860 : 480, 0.16);
  alert(ok === CORE_QUIZ.length ? `🏆 ¡${ok}/${CORE_QUIZ.length}! Ya dominas la teoría del Core como un maestro.` : `Aciertos: ${ok}/${CORE_QUIZ.length}. Revisa los comentarios.`);
}

// ============================================================================
// 2. PESTAÑA BIBLIOTECA (BUSCADOR DE FOTOS/GIF, FOTOS PROPIAS Y ZOOM)
// ============================================================================
function filtrarZonaCore(zona, btn) {
  coreFiltroZona = zona;
  if (btn) {
    btn.parentElement.querySelectorAll('.quick-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }
  renderCoreBiblioteca();
}

function obtenerFotosEjCore(ej, fotosCustom) {
  const c = (fotosCustom && fotosCustom[ej.id]) || {};
  return {
    f1: c.img1 || ej.img1 || '',
    f2: c.img2 || ej.img2 || ''
  };
}

function renderCoreBiblioteca() {
  const box = document.getElementById('core-biblio-lista');
  if (!box) return;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  const q = document.getElementById('core-biblio-buscar')?.value || '';
  coreFiltroNivel = document.getElementById('core-filtro-nivel')?.value || 'Todos';
  coreFiltroEquipo = document.getElementById('core-filtro-equipo')?.value || 'Todos';

  const lista = obtenerTodosEjerciciosCore(db).filter(ej => {
    const okZona = coreFiltroZona === 'Todas' || ej.zona === coreFiltroZona;
    const okNivel = coreFiltroNivel === 'Todos' || ej.nivel === coreFiltroNivel;
    const okEquipo = coreFiltroEquipo === 'Todos' || (ej.equipo || 'Sin material') === coreFiltroEquipo;
    const okTxt = coincideBusqueda(`${ej.nombre} ${ej.buscarFoto || ''} ${ej.zona} ${ej.funcion} ${ej.comoHacerlo}`, q);
    return okZona && okNivel && okEquipo && okTxt;
  });

  box.innerHTML = lista.length ? lista.map(ej => {
    const { f1, f2 } = obtenerFotosEjCore(ej, cd.fotos);
    const srcs = [f1, f2].filter(Boolean);
    const qBusq = encodeURIComponent(ej.buscarFoto || ej.nombre);
    const urlImg = `https://www.google.com/search?tbm=isch&q=${qBusq}`;
    const urlYt = `https://www.youtube.com/results?search_query=${qBusq}`;
    const esCustom = ej.id.startsWith('core-custom-');

    const slotFoto = (src, idx) => `
      <div class="core-photo-slot">
        ${src
          ? `<img src="${src}" alt="${escaparCore(ej.nombre)} ${idx + 1}"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                  ondblclick='abrirZoomCore(${JSON.stringify(srcs)}, ${idx}, ${JSON.stringify(ej.nombre)})' />
             <div class="core-photo-empty" style="display:none;">📷 Hueco foto ${idx + 1}</div>
             <button type="button" class="core-zoom-btn" onclick='abrirZoomCore(${JSON.stringify(srcs)}, ${idx}, ${JSON.stringify(ej.nombre)})'>🔍</button>`
          : `<div class="core-photo-empty">📷 Hueco foto ${idx + 1}</div>`
        }
      </div>
    `;

    return `
      <div class="card">
        <div class="flex-between mb-1">
          <div>
            <strong style="font-size:1.02rem;">${escaparCore(ej.nombre)}</strong>
            <div class="muted" style="font-size:0.78rem;">
              ${escaparCore(ej.zona)} · ${escaparCore(ej.funcion)} · ${escaparCore(ej.nivel)} · ${ej.modo === 'unilateral' ? 'Por lado (Izq/Der)' : (ej.modo === 'tiempo' ? 'Por tiempo' : 'Repeticiones')}
            </div>
          </div>
          <div style="display:flex; gap:0.3rem; align-items:center;">
            <span class="badge-blue">${escaparCore(ej.equipo || 'Sin material')}</span>
            ${esCustom ? `<button type="button" class="btn-ghost-sm" onclick="borrarEjCustomCore('${ej.id}')">🗑</button>` : ''}
          </div>
        </div>

        <div class="ej-photos-grid mb-1">
          ${slotFoto(f1, 0)}
          ${slotFoto(f2, 1)}
        </div>

        <div class="core-search-bar mb-1">
          <small style="flex:1;"><strong>🔎 Buscar como:</strong> <code>${escaparCore(ej.buscarFoto || ej.nombre)}</code></small>
          <a href="${urlImg}" target="_blank" rel="noopener" class="btn-pill" style="text-decoration:none; font-size:0.74rem;">🖼️ Fotos/GIF</a>
          <a href="${urlYt}" target="_blank" rel="noopener" class="btn-ghost-sm" style="text-decoration:none; font-size:0.74rem;">🎬 YouTube</a>
        </div>

        <p style="margin:0.35rem 0; font-size:0.89rem;"><strong>✅ Cómo hacerlo:</strong> ${escaparCore(ej.comoHacerlo)}</p>
        ${ej.errores ? `<p style="margin:0.25rem 0; font-size:0.85rem; color:#dc2626;"><strong>⚠️ Evita:</strong> ${escaparCore(ej.errores)}</p>` : ''}
        ${ej.respiracion ? `<p style="margin:0.25rem 0; font-size:0.85rem; color:var(--primary);"><strong>🌬️ Respiración:</strong> ${escaparCore(ej.respiracion)}</p>` : ''}
        ${ej.progresion ? `<p class="muted" style="margin:0.25rem 0; font-size:0.83rem;"><strong>📈 Progresión:</strong> ${escaparCore(ej.progresion)}</p>` : ''}

        <details class="guia-box mt-1">
          <summary>📷 Subir o enlazar fotos/GIF de ${escaparCore(ej.nombre)}</summary>
          <div class="form-grid mt-1">
            <div class="photo-upload-box">
              <label>Foto 1 / GIF</label>
              <input type="file" accept="image/*" onchange="subirFotoCore(event, '${ej.id}', 1)" />
              <input type="text" placeholder="O pega URL / ./assets/core/..." value="${escaparCore(cd.fotos[ej.id]?.img1 || '')}" onchange="guardarUrlFotoCore('${ej.id}', 1, this.value)" class="mt-1" />
            </div>
            <div class="photo-upload-box">
              <label>Foto 2 / GIF</label>
              <input type="file" accept="image/*" onchange="subirFotoCore(event, '${ej.id}', 2)" />
              <input type="text" placeholder="O pega URL / ./assets/core/..." value="${escaparCore(cd.fotos[ej.id]?.img2 || '')}" onchange="guardarUrlFotoCore('${ej.id}', 2, this.value)" class="mt-1" />
            </div>
          </div>
        </details>
      </div>
    `;
  }).join('') : '<p class="muted">No hay ejercicios que coincidan con ese filtro.</p>';
}

function subirFotoCore(event, ejId, num) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  // Si es un GIF ligero (<350 KB), conservamos la animación sin pasarlo por canvas
  if (file.type === 'image/gif' && file.size < 350000) {
    reader.onload = (e) => guardarUrlFotoCore(ejId, num, e.target.result);
    reader.readAsDataURL(file);
    return;
  }
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxW = 540;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      guardarUrlFotoCore(ejId, num, canvas.toDataURL('image/jpeg', 0.75));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function guardarUrlFotoCore(ejId, num, val) {
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.fotos[ejId] = cd.fotos[ejId] || {};
  cd.fotos[ejId][`img${num}`] = String(val || '').trim();
  guardarCoreData(cd);
  renderCoreBiblioteca();
  if (coreSubtab === 'entrenar') renderCorePasoActivo();
}

function guardarEjCustomCore() {
  const nombre = (document.getElementById('core-new-nombre')?.value || '').trim();
  const como = (document.getElementById('core-new-como')?.value || '').trim();
  if (!nombre || !como) return alert('Indica al menos el nombre y cómo se hace.');

  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.ejerciciosCustom.push({
    id: 'core-custom-' + Date.now(),
    nombre,
    buscarFoto: (document.getElementById('core-new-buscar')?.value || '').trim() || nombre,
    zona: document.getElementById('core-new-zona')?.value || 'Core Global',
    funcion: document.getElementById('core-new-funcion')?.value || 'Estabilidad',
    nivel: document.getElementById('core-new-nivel')?.value || '2 - Intermedio',
    equipo: document.getElementById('core-new-equipo')?.value || 'Sin material',
    modo: document.getElementById('core-new-modo')?.value || 'tiempo',
    segDefecto: 30,
    repsDefecto: 12,
    img1: '',
    img2: '',
    comoHacerlo: como,
    errores: (document.getElementById('core-new-errores')?.value || '').trim(),
    respiracion: 'Respira fluido manteniendo el abdomen firme (bracing).',
    progresion: ''
  });
  guardarCoreData(cd);
  ['core-new-nombre', 'core-new-buscar', 'core-new-como', 'core-new-errores'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCoreBiblioteca();
  alert(`✅ Ejercicio "${nombre}" añadido a tu biblioteca de Core.`);
}

function borrarEjCustomCore(id) {
  if (!confirm('¿Borrar este ejercicio personalizado?')) return;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.ejerciciosCustom = cd.ejerciciosCustom.filter(e => e.id !== id);
  guardarCoreData(cd);
  renderCoreBiblioteca();
}

function abrirZoomCore(srcs, idx = 0, titulo = '') {
  const validas = (Array.isArray(srcs) ? srcs : []).filter(Boolean);
  if (!validas.length) return;
  if (typeof abrirZoomHipo === 'function' && document.getElementById('modal-hipo-zoom')) {
    abrirZoomHipo(validas, idx, titulo);
    return;
  }
  coreZoomLista = validas;
  coreZoomIdx = Math.min(idx, validas.length - 1);
  const modal = document.getElementById('modal-core-zoom');
  if (!modal) return;
  document.getElementById('core-zoom-img').src = coreZoomLista[coreZoomIdx];
  document.getElementById('core-zoom-caption').textContent = `${titulo} (${coreZoomIdx + 1}/${coreZoomLista.length})`;
  modal.style.display = 'flex';
}

// ============================================================================
// 3. PESTAÑA RUTINAS, GENERADOR INTELIGENTE Y CREADOR PROPIO
// ============================================================================
function renderCoreRutinas() {
  const db = cargarDB();
  const rutinas = obtenerTodasRutinasCore(db);
  const todosEj = obtenerTodosEjerciciosCore(db);

  const listaBox = document.getElementById('core-rutinas-lista');
  if (listaBox) {
    listaBox.innerHTML = rutinas.map(r => {
      const nombres = (r.ejercicios || [])
        .map(id => todosEj.find(e => e.id === id)?.nombre)
        .filter(Boolean);
      const esCustom = r.id.startsWith('cr-custom-');
      return `
        <div class="card">
          <div class="flex-between mb-1">
            <div>
              <strong style="font-size:1.02rem;">${escaparCore(r.nombre)}</strong>
              <div class="muted">${escaparCore(r.enfoque)} · ${escaparCore(r.nivel)} · ${r.rondas} rondas (${r.trabajoSeg}s / ${r.descansoSeg}s)</div>
            </div>
            <div style="display:flex; gap:0.35rem;">
              <button type="button" class="btn-pill" onclick="lanzarRutinaCore('${r.id}')">▶ Entrenar</button>
              ${esCustom ? `<button type="button" class="btn-ghost-sm" onclick="borrarRutinaCustomCore('${r.id}')">🗑</button>` : ''}
            </div>
          </div>
          <p class="muted" style="margin:0.25rem 0 0.45rem; font-size:0.86rem;">${escaparCore(r.desc || '')}</p>
          <div style="display:flex; flex-wrap:wrap; gap:0.35rem;">
            ${nombres.map(n => `<span class="badge-blue" style="font-weight:600;">${escaparCore(n)}</span>`).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  // Selector de ejercicios para el creador propio
  const checkBox = document.getElementById('core-builder-ejercicios');
  if (checkBox) {
    checkBox.innerHTML = todosEj.map(e => `
      <label class="core-quiz-opt">
        <input type="checkbox" class="core-builder-chk" value="${e.id}" style="width:16px; height:16px;" />
        <span><strong>${escaparCore(e.nombre)}</strong> <small class="muted">(${escaparCore(e.zona)} · ${escaparCore(e.nivel)})</small></span>
      </label>
    `).join('');
  }
}

function generarRutinaInteligenteCore() {
  const foco = document.getElementById('core-gen-foco')?.value || 'Core Global';
  const nivel = document.getElementById('core-gen-nivel')?.value || 'Todos';
  const db = cargarDB();
  const todos = obtenerTodosEjerciciosCore(db).filter(e => (e.equipo || 'Sin material') === 'Sin material');

  let pool = todos.filter(e => nivel === 'Todos' || e.nivel <= nivel);
  let seleccionados = [];

  if (foco === 'Core Global') {
    // Mezcla equilibrada: 1 Transverso/Anti-ext, 1 Oblicuos, 1 Inferior/Superior, 1 Espalda/Glúteo
    const zonas = ['Transverso', 'Oblicuos', 'Inferior / Retroversión', 'Espalda / Glúteo', 'Core Global'];
    zonas.forEach(z => {
      const cands = pool.filter(e => e.zona === z && !seleccionados.includes(e.id));
      if (cands.length) seleccionados.push(cands[Math.floor(Math.random() * cands.length)].id);
    });
  } else {
    const directos = pool.filter(e => e.zona === foco);
    const barajados = directos.sort(() => Math.random() - 0.5).slice(0, 4);
    seleccionados = barajados.map(e => e.id);
    // Complementar con 1 ejercicio de espalda/estabilidad si hay menos de 4
    if (seleccionados.length < 4) {
      const extra = pool.filter(e => !seleccionados.includes(e.id)).sort(() => Math.random() - 0.5);
      while (seleccionados.length < 4 && extra.length) seleccionados.push(extra.shift().id);
    }
  }

  if (!seleccionados.length) return alert('No hay ejercicios suficientes para ese filtro.');

  const rutinaTemp = {
    id: 'cr-gen-' + Date.now(),
    nombre: `⚡ Rutina Rápida · ${foco}`,
    enfoque: foco,
    nivel: nivel === 'Todos' ? 'Mixto' : nivel,
    desc: 'Rutina equilibrada generada automáticamente sin material.',
    trabajoSeg: 30,
    descansoSeg: 15,
    rondas: 3,
    ejercicios: seleccionados
  };
  iniciarRutinaEnEntrenadorCore(rutinaTemp);
}

function guardarRutinaCustomCore() {
  const nombre = (document.getElementById('core-build-nombre')?.value || '').trim();
  const chks = Array.from(document.querySelectorAll('.core-builder-chk:checked')).map(c => c.value);
  if (!nombre || !chks.length) return alert('Pon un nombre y marca al menos 1 ejercicio.');

  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.rutinasCustom.unshift({
    id: 'cr-custom-' + Date.now(),
    nombre,
    enfoque: document.getElementById('core-build-enfoque')?.value || 'Personalizada',
    nivel: 'Personalizada',
    desc: 'Rutina creada por ti.',
    trabajoSeg: Math.max(10, Number(document.getElementById('core-build-trab')?.value) || 30),
    descansoSeg: Math.max(5, Number(document.getElementById('core-build-desc')?.value) || 15),
    rondas: Math.max(1, Number(document.getElementById('core-build-rondas')?.value) || 3),
    ejercicios: chks
  });
  guardarCoreData(cd);
  document.getElementById('core-build-nombre').value = '';
  document.querySelectorAll('.core-builder-chk:checked').forEach(c => { c.checked = false; });
  renderCoreRutinas();
  alert(`✅ Rutina "${nombre}" guardada.`);
}

function borrarRutinaCustomCore(id) {
  if (!confirm('¿Eliminar esta rutina personalizada?')) return;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.rutinasCustom = cd.rutinasCustom.filter(r => r.id !== id);
  guardarCoreData(cd);
  renderCoreRutinas();
}

// ============================================================================
// 4. PESTAÑA ENTRENAR EN VIVO (DESDOBLE POR LADO IZQ/DER, FOTO, VOZ Y GUARDADO)
// ============================================================================
function lanzarRutinaCore(rutinaId) {
  const db = cargarDB();
  const rut = obtenerTodasRutinasCore(db).find(r => r.id === rutinaId) || CORE_RUTINAS_BASE[0];
  iniciarRutinaEnEntrenadorCore(rut);
}

function iniciarRutinaEnEntrenadorCore(rutina) {
  const db = cargarDB();
  const todosEj = obtenerTodosEjerciciosCore(db);
  coreRutinaActiva = JSON.parse(JSON.stringify(rutina));

  // Desdoblar ejercicios unilaterales automáticamente en (Izq.) y (Der.)
  coreColaPasos = [];
  (coreRutinaActiva.ejercicios || []).forEach(id => {
    const ej = todosEj.find(x => x.id === id);
    if (!ej) return;
    if (ej.modo === 'unilateral') {
      coreColaPasos.push({ ej, lado: 'Izq.' });
      coreColaPasos.push({ ej, lado: 'Der.' });
    } else {
      coreColaPasos.push({ ej, lado: '' });
    }
  });

  corePasoIdx = 0;
  coreRondaActual = 1;
  coreTotalSeg = 0;
  detenerTimerCore();
  coreFase = 'idle';
  coreSegRest = coreRutinaActiva.trabajoSeg || 30;
  cambiarSubtabCore('entrenar');
}

function renderCoreEntrenar() {
  if (!coreRutinaActiva) {
    iniciarRutinaEnEntrenadorCore(CORE_RUTINAS_BASE[0]);
    return;
  }
  const tit = document.getElementById('core-run-titulo');
  if (tit) tit.textContent = coreRutinaActiva.nombre;

  const inpT = document.getElementById('core-run-trab');
  const inpD = document.getElementById('core-run-desc');
  const inpR = document.getElementById('core-run-rondas');
  if (inpT) inpT.value = coreRutinaActiva.trabajoSeg;
  if (inpD) inpD.value = coreRutinaActiva.descansoSeg;
  if (inpR) inpR.value = coreRutinaActiva.rondas;

  renderCorePasoActivo();
  actualizarUiCoreTimer();
}

function aplicarAjustesCoreVivo() {
  if (!coreRutinaActiva) return;
  coreRutinaActiva.trabajoSeg = Math.max(10, Number(document.getElementById('core-run-trab')?.value) || 30);
  coreRutinaActiva.descansoSeg = Math.max(5, Number(document.getElementById('core-run-desc')?.value) || 15);
  coreRutinaActiva.rondas = Math.max(1, Number(document.getElementById('core-run-rondas')?.value) || 3);
  if (!coreRunning && coreFase === 'idle') {
    coreSegRest = coreRutinaActiva.trabajoSeg;
    actualizarUiCoreTimer();
  }
}

function renderCorePasoActivo() {
  const box = document.getElementById('core-run-card');
  const tira = document.getElementById('core-run-tira');
  if (!box || !coreColaPasos.length) return;

  const db = cargarDB();
  const cd = obtenerCoreData(db);
  const actual = coreColaPasos[corePasoIdx] || coreColaPasos[0];
  const ej = actual.ej;
  const { f1, f2 } = obtenerFotosEjCore(ej, cd.fotos);
  const srcs = [f1, f2].filter(Boolean);
  const etiquetaLado = actual.lado ? ` (${actual.lado})` : '';

  box.innerHTML = `
    <div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;">
      ${srcs[0]
        ? `<img src="${srcs[0]}" alt="${escaparCore(ej.nombre)}"
                onerror="this.style.display='none'"
                style="width:94px; height:94px; object-fit:cover; border-radius:14px; border:1px solid var(--border); cursor:zoom-in; flex-shrink:0;"
                ondblclick='abrirZoomCore(${JSON.stringify(srcs)}, 0, ${JSON.stringify(ej.nombre)})'
                onclick='abrirZoomCore(${JSON.stringify(srcs)}, 0, ${JSON.stringify(ej.nombre)})' />`
        : ''
      }
      <div style="flex:1; min-width:190px;">
        <span class="badge-blue">${escaparCore(ej.zona)} · ${escaparCore(ej.funcion)}</span>
        <strong style="font-size:1.05rem; display:block; margin-top:0.2rem;">${escaparCore(ej.nombre)}${etiquetaLado}</strong>
        <div class="muted" style="font-size:0.83rem; margin-top:0.2rem;">${escaparCore(ej.comoHacerlo)}</div>
        ${ej.respiracion ? `<small style="color:var(--primary); font-weight:700; display:block; margin-top:0.2rem;">🌬️ ${escaparCore(ej.respiracion)}</small>` : ''}
      </div>
    </div>
  `;

  if (tira) {
    tira.innerHTML = coreColaPasos.map((p, i) => `
      <button type="button" class="quick-chip ${i === corePasoIdx ? 'active' : ''}"
              onclick="corePasoIdx=${i}; coreFase='idle'; coreSegRest=coreRutinaActiva.trabajoSeg; detenerTimerCore(); renderCorePasoActivo(); actualizarUiCoreTimer();">
        ${i + 1}. ${escaparCore(p.ej.nombre)}${p.lado ? ' (' + p.lado + ')' : ''}
      </button>
    `).join('');
  }
}

function toggleTimerCore() {
  if (coreRunning) {
    detenerTimerCore();
    return;
  }
  aplicarAjustesCoreVivo();
  if (coreFase === 'idle') {
    coreFase = 'trabajo';
    coreSegRest = coreRutinaActiva.trabajoSeg;
    const p = coreColaPasos[corePasoIdx];
    if (typeof beep === 'function') beep(740, 0.14);
    if (typeof hablarEnVivo === 'function' && p) {
      hablarEnVivo(`Empieza ${p.ej.nombre} ${p.lado || ''}`);
    }
  }
  coreRunning = true;
  actualizarUiCoreTimer();

  coreTimerInt = setInterval(() => {
    coreSegRest--;
    if (coreFase === 'trabajo') coreTotalSeg++;

    if (coreSegRest > 0 && coreSegRest <= 3 && typeof beep === 'function') {
      beep(580, 0.08);
    }

    if (coreSegRest <= 0) {
      if (coreFase === 'trabajo') {
        coreFase = 'descanso';
        coreSegRest = coreRutinaActiva.descansoSeg;
        if (typeof beep === 'function') beep(440, 0.18);
        if (typeof hablarEnVivo === 'function') hablarEnVivo('Descansa');
      } else {
        avanzarPasoCore(true);
      }
    }
    actualizarUiCoreTimer();
  }, 1000);
}

function avanzarPasoCore(desdeTimer = false) {
  if (corePasoIdx < coreColaPasos.length - 1) {
    corePasoIdx++;
  } else if (coreRondaActual < coreRutinaActiva.rondas) {
    coreRondaActual++;
    corePasoIdx = 0;
  } else {
    detenerTimerCore();
    coreFase = 'idle';
    if (typeof sonidoFinCompletado === 'function') sonidoFinCompletado();
    if (typeof hablarEnVivo === 'function') hablarEnVivo('Circuito de core completado');
    alert('🏆 ¡Rutina de Core completada! Pulsa "💾 Guardar sesión hoy" para registrarla.');
    actualizarUiCoreTimer();
    return;
  }

  coreFase = desdeTimer ? 'trabajo' : 'idle';
  coreSegRest = coreRutinaActiva.trabajoSeg;
  renderCorePasoActivo();
  if (desdeTimer) {
    const p = coreColaPasos[corePasoIdx];
    if (typeof beep === 'function') beep(760, 0.16);
    if (typeof hablarEnVivo === 'function' && p) {
      hablarEnVivo(`Siguiente: ${p.ej.nombre} ${p.lado || ''}`);
    }
  }
  actualizarUiCoreTimer();
}

function detenerTimerCore() {
  clearInterval(coreTimerInt);
  coreTimerInt = null;
  coreRunning = false;
  actualizarUiCoreTimer();
}

function resetTimerCore() {
  detenerTimerCore();
  corePasoIdx = 0;
  coreRondaActual = 1;
  coreFase = 'idle';
  coreSegRest = coreRutinaActiva ? coreRutinaActiva.trabajoSeg : 30;
  renderCorePasoActivo();
  actualizarUiCoreTimer();
}

function actualizarUiCoreTimer() {
  const stage = document.getElementById('core-live-stage');
  const faseEl = document.getElementById('core-fase-lbl');
  const relojEl = document.getElementById('core-reloj');
  const progEl = document.getElementById('core-prog-lbl');
  const btnEl = document.getElementById('btn-core-play');

  if (stage) {
    stage.style.background = coreFase === 'descanso'
      ? 'linear-gradient(135deg, #047857, #065f46)'
      : 'linear-gradient(135deg, #0f172a, #1d4ed8)';
  }
  if (faseEl) {
    faseEl.textContent = coreFase === 'trabajo' ? '🔥 TRABAJO · MANTÉN CONTROL' : (coreFase === 'descanso' ? '😮‍💨 DESCANSO Y PREPÁRATE' : 'Preparado para empezar');
  }
  if (relojEl) relojEl.textContent = `${coreSegRest}s`;
  if (progEl && coreRutinaActiva) {
    progEl.textContent = `Ronda ${coreRondaActual}/${coreRutinaActiva.rondas} · Bloque ${corePasoIdx + 1}/${coreColaPasos.length}`;
  }
  if (btnEl) btnEl.textContent = coreRunning ? '⏸ Pausar' : '▶ Iniciar Circuito';
}

function guardarSesionCore() {
  if (!coreRutinaActiva) return;
  const mins = Math.max(5, Math.round(coreTotalSeg / 60) || Math.round((coreColaPasos.length * (coreRutinaActiva.trabajoSeg + coreRutinaActiva.descansoSeg) * coreRutinaActiva.rondas) / 60));
  const notas = (document.getElementById('core-notas-sesion')?.value || '').trim();

  registrarActividadDiaria({
    disciplina: 'Core / Abdominales',
    subtipo: `${coreRutinaActiva.enfoque} · ${coreRutinaActiva.rondas} rondas`,
    nombre: coreRutinaActiva.nombre,
    minutos: mins,
    segundos: coreTotalSeg || mins * 60,
    volumen: 0,
    musculos: { 'Core / Facial / Cuello': Math.max(2, coreRutinaActiva.rondas) },
    notas: `Ritmo ${coreRutinaActiva.trabajoSeg}s/${coreRutinaActiva.descansoSeg}s${notas ? ' · ' + notas : ''}`
  });

  if (document.getElementById('core-notas-sesion')) document.getElementById('core-notas-sesion').value = '';
  coreTotalSeg = 0;
  if (typeof renderInicio === 'function') renderInicio();
  if (typeof beep === 'function') beep(780, 0.16);
  alert('✅ Sesión de Core guardada en tu historial diario.');
}

// ============================================================================
// 5. PESTAÑA VÍDEOS YOUTUBE Y ENLACES
// ============================================================================
function extraerYtIdCore(url) {
  const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function guardarEnlaceCore() {
  const titulo = (document.getElementById('core-url-titulo')?.value || '').trim();
  const url = (document.getElementById('core-url-dir')?.value || '').trim();
  const cat = document.getElementById('core-url-cat')?.value || 'Técnica';
  const nota = (document.getElementById('core-url-nota')?.value || '').trim();
  if (!titulo || !url) return alert('Escribe un título y pega el enlace.');

  const urlFinal = /^https?:\/\//i.test(url) ? url : 'https://' + url;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.enlaces.unshift({ id: 'cl-' + Date.now(), titulo, url: urlFinal, cat, nota, fecha: hoyISO() });
  guardarCoreData(cd);

  ['core-url-titulo', 'core-url-dir', 'core-url-nota'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCoreVideos();
}

function borrarEnlaceCore(id) {
  if (!confirm('¿Borrar este enlace?')) return;
  const db = cargarDB();
  const cd = obtenerCoreData(db);
  cd.enlaces = cd.enlaces.filter(l => l.id !== id);
  guardarCoreData(cd);
  renderCoreVideos();
}

function togglePlayerYtCore(id, ytId) {
  const wrap = document.getElementById(`core-yt-wrap-${id}`);
  if (!wrap) return;
  if (wrap.innerHTML.trim()) {
    wrap.innerHTML = '';
    wrap.style.display = 'none';
  } else {
    wrap.style.display = 'block';
    wrap.innerHTML = `
      <div class="hipo-yt-frame">
        <iframe src="https://www.youtube.com/embed/${ytId}" title="Vídeo Core"
                frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen></iframe>
      </div>
    `;
  }
}

function renderCoreVideos() {
  const box = document.getElementById('core-videos-lista');
  if (!box) return;
  const db = cargarDB();
  const lista = obtenerCoreData(db).enlaces;

  box.innerHTML = lista.length ? lista.map(l => {
    const ytId = extraerYtIdCore(l.url);
    return `
      <div class="card" style="padding:0.9rem; margin-bottom:0.6rem;">
        <div class="flex-between">
          <div style="flex:1; min-width:0;">
            <span class="badge-blue">${escaparCore(l.cat)}</span>
            <strong style="display:block; margin-top:0.2rem;">${escaparCore(l.titulo)}</strong>
            <div class="muted" style="font-size:0.78rem; word-break:break-all;">${escaparCore(l.url)}</div>
            ${l.nota ? `<small class="muted">📝 ${escaparCore(l.nota)}</small>` : ''}
          </div>
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
            ${ytId ? `<button type="button" class="btn-pill" onclick="togglePlayerYtCore('${l.id}', '${ytId}')">▶ Ver aquí</button>` : ''}
            <a href="${escaparCore(l.url)}" target="_blank" rel="noopener" class="btn-ghost-sm" style="text-decoration:none;">🔗 Abrir</a>
            <button type="button" class="btn-ghost-sm" onclick="borrarEnlaceCore('${l.id}')">🗑</button>
          </div>
        </div>
        <div id="core-yt-wrap-${l.id}" style="display:none; margin-top:0.6rem;"></div>
      </div>
    `;
  }).join('') : '<p class="muted">Aún no has guardado enlaces de Core. Pega arriba cualquier vídeo de YouTube o artículo.</p>';
}
