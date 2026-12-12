// ============================================================================
// APP.JS - Lógica Completa de MiAppGym v6 (Sincronización, UI, Temporizadores)
// ============================================================================

// --- UTILIDADES BASE ---
function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function nowTimeStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function fmtMMSS(totalSec) {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getInitials(name) {
  const parts = String(name || 'EJ').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

// --- MOTOR DE AUDIO (WEB AUDIO API - FUNCIONA OFFLINE SIN ARCHIVOS MP3) ---
let _audioCtx = null;
function getAudioCtx() {
  if (!_audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) _audioCtx = new Ctx();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function playTone(freq, duration = 0.16, type = 'sine', delay = 0, vol = 0.28) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch (e) {}
}

function soundStartWork() {
  playTone(700, 0.14, 'triangle', 0, 0.3);
  playTone(950, 0.22, 'triangle', 0.16, 0.35);
}
function soundCountdownTick() {
  playTone(550, 0.1, 'sine', 0, 0.28);
}
function soundStartRest() {
  playTone(520, 0.18, 'sine', 0, 0.28);
  playTone(360, 0.28, 'sine', 0.2, 0.28);
}
function soundFinish() {
  playTone(600, 0.16, 'triangle', 0, 0.3);
  playTone(800, 0.16, 'triangle', 0.18, 0.3);
  playTone(1050, 0.35, 'triangle', 0.36, 0.35);
}
function testHiitSounds() {
  showToast('🔊 Inicio → 3-2-1 → Descanso → Fin');
  soundStartWork();
  setTimeout(soundCountdownTick, 700);
  setTimeout(soundStartRest, 1200);
  setTimeout(soundFinish, 1900);
}

// --- DICTADO POR VOZ (WEB SPEECH API) ---
function startVoiceDictation(inputId) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Tu navegador no soporta dictado por voz');
    return;
  }
  const target = document.getElementById(inputId);
  if (!target) return;
  const rec = new SR();
  rec.lang = 'es-ES';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  showToast('🎤 Escuchando... habla ahora');
  rec.onresult = (e) => {
    const txt = e.results[0][0].transcript;
    target.value = target.value ? (target.value.trim() + ' ' + txt) : txt;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    showToast('✅ Dictado añadido');
  };
  rec.onerror = () => showToast('No se pudo captar la voz');
  rec.start();
}

// --- ESTADO GLOBAL Y PERSISTENCIA NO DESTRUCTIVA (localStorage + Firebase /1882) ---
let state = null;
let firebaseDb = null;
let firebaseSyncTimer = null;
let bjjLocalDirHandle = null; // File System Access API en PC
let bjjLocalFileMap = {};     // Mapa nombre_normalizado -> FileSystemFileHandle

function createDefaultState() {
  return {
    ejercicios: JSON.parse(JSON.stringify(DEFAULT_EXERCISES)),
    recientes: [],
    rutinas: JSON.parse(JSON.stringify(DEFAULT_RUTINAS)),
    registrosDiarios: [],
    bjj: {
      cursos: JSON.parse(JSON.stringify(BJJ_CURSOS_DEFAULT)),
      progreso: {},
      zfight: [],
      reels: [],
      diario: []
    },
    estudioHistorial: [],
    anatomiaFotos: {},
    config: {
      firebaseUrl: (FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL) ? FIREBASE_CONFIG.databaseURL : ''
    },
    updatedAt: Date.now()
  };
}

// Migración segura: preserva cualquier dato previo en MiAppGym_Pro_v5 sin borrar nada
function mergeWithDefaults(raw) {
  const def = createDefaultState();
  if (!raw || typeof raw !== 'object') return def;

  const merged = Object.assign({}, raw);
  if (!Array.isArray(merged.ejercicios) || merged.ejercicios.length === 0) {
    merged.ejercicios = def.ejercicios;
  } else {
    merged.ejercicios = merged.ejercicios.map((ex) => ({
      id: ex.id || uid('ex'),
      nombre: ex.nombre || ex.name || 'Ejercicio',
      disciplina: ex.disciplina || 'Hipertrofia',
      zonaPrincipal: Array.isArray(ex.zonaPrincipal)
        ? ex.zonaPrincipal
        : (ex.zonaPrincipal ? String(ex.zonaPrincipal).split(',').map(s => s.trim()).filter(Boolean)
          : (ex.musculo ? [ex.musculo] : ['General'])),
      equipo: ex.equipo || 'Peso corporal',
      modo: ex.modo || 'bilateral',
      duracionSugerida: ex.duracionSugerida || 30,
      img1: ex.img1 || ex.foto1 || ex.img || '',
      img2: ex.img2 || ex.foto2 || '',
      gifUrl: ex.gifUrl || '',
      preparacion: ex.preparacion || '',
      ejecucion: Array.isArray(ex.ejecucion) ? ex.ejecucion : (ex.ejecucion ? [ex.ejecucion] : []),
      consejosClave: Array.isArray(ex.consejosClave) ? ex.consejosClave : (ex.consejosClave ? [ex.consejosClave] : []),
      nota: ex.nota || ex.notas || ''
    }));
    const existingIds = new Set(merged.ejercicios.map(e => e.id));
    def.ejercicios.forEach(d => {
      if (!existingIds.has(d.id) && d.id.startsWith('ex_iso_')) {
        merged.ejercicios.push(d);
      }
    });
  }

  if (!Array.isArray(merged.recientes)) merged.recientes = [];
  if (!Array.isArray(merged.rutinas) || merged.rutinas.length === 0) merged.rutinas = def.rutinas;
  if (!Array.isArray(merged.registrosDiarios)) {
    merged.registrosDiarios = [];
    if (Array.isArray(raw.historial)) {
      raw.historial.forEach(h => {
        merged.registrosDiarios.push({
          id: h.id || uid('log'),
          fecha: h.fecha || todayStr(),
          hora: h.hora || '00:00',
          disciplina: h.disciplina || 'Entrenamiento',
          subtipo: h.subtipo || h.tipo || 'Sesión',
          titulo: h.titulo || h.nombre || 'Actividad',
          duracionMin: Number(h.duracionMin || h.minutos || 0),
          duracionSeg: Number(h.duracionSeg || 0),
          kg: Number(h.kg || 0),
          notas: h.notas || ''
        });
      });
    }
  }
  if (!merged.bjj || typeof merged.bjj !== 'object') {
    merged.bjj = def.bjj;
  } else {
    if (!Array.isArray(merged.bjj.cursos) || merged.bjj.cursos.length === 0) merged.bjj.cursos = def.bjj.cursos;
    if (!merged.bjj.progreso || typeof merged.bjj.progreso !== 'object') merged.bjj.progreso = {};
    if (!Array.isArray(merged.bjj.zfight)) merged.bjj.zfight = [];
    if (!Array.isArray(merged.bjj.reels)) merged.bjj.reels = [];
    if (!Array.isArray(merged.bjj.diario)) merged.bjj.diario = [];
  }
  if (!Array.isArray(merged.estudioHistorial)) merged.estudioHistorial = [];
  if (!merged.anatomiaFotos || typeof merged.anatomiaFotos !== 'object') merged.anatomiaFotos = {};
  if (!merged.config || typeof merged.config !== 'object') merged.config = def.config;
  if (!merged.config.firebaseUrl && FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL) {
    merged.config.firebaseUrl = FIREBASE_CONFIG.databaseURL;
  }
  return merged;
}

function loadLocalState() {
  try {
    const str = localStorage.getItem(APP_CONFIG.DB_KEY);
    if (str) {
      return mergeWithDefaults(JSON.parse(str));
    }
  } catch (e) {
    console.warn('Error leyendo localStorage:', e);
  }
  return createDefaultState();
}

function setSyncStatus(mode, text) {
  const dot = document.getElementById('sync-dot');
  const lbl = document.getElementById('sync-label');
  if (dot) dot.className = 'sync-dot ' + mode;
  if (lbl) lbl.textContent = text;
}

function saveState(pushCloud = true) {
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(APP_CONFIG.DB_KEY, JSON.stringify(state));
  } catch (e) {
    showToast('⚠️ Memoria local llena; reduce tamaño de fotos');
  }
  if (pushCloud && firebaseDb) {
    setSyncStatus('saving', 'Guardando...');
    clearTimeout(firebaseSyncTimer);
    firebaseSyncTimer = setTimeout(() => {
      firebaseDb.ref(APP_CONFIG.FIREBASE_PATH).set(state)
        .then(() => setSyncStatus('ok', 'Firebase OK'))
        .catch(() => setSyncStatus('err', 'Sin nube'));
    }, 600);
  }
}

function initFirebase() {
  const dbUrl = (state.config && state.config.firebaseUrl) || (FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL);
  const input = document.getElementById('fb-url-input');
  if (input && dbUrl) input.value = dbUrl;

  if (!dbUrl || typeof firebase === 'undefined') {
    setSyncStatus('', 'Local');
    return;
  }
  try {
    const cfg = Object.assign({}, FIREBASE_CONFIG, { databaseURL: dbUrl });
    if (!firebase.apps.length) {
      firebase.initializeApp(cfg);
    }
    firebaseDb = firebase.database();
    setSyncStatus('saving', 'Conectando...');

    firebaseDb.ref(APP_CONFIG.FIREBASE_PATH).on('value', (snap) => {
      const remote = snap.val();
      if (remote && (!state.updatedAt || (remote.updatedAt && remote.updatedAt > state.updatedAt))) {
        state = mergeWithDefaults(remote);
        localStorage.setItem(APP_CONFIG.DB_KEY, JSON.stringify(state));
        renderAllViews();
      }
      setSyncStatus('ok', 'Firebase OK');
    }, () => {
      setSyncStatus('err', 'Error nube');
    });
  } catch (e) {
    setSyncStatus('err', 'Config FB');
  }
}

function saveFirebaseUrlSetting() {
  const url = document.getElementById('fb-url-input').value.trim();
  state.config.firebaseUrl = url;
  saveState(false);
  initFirebase();
  showToast(url ? '☁️ URL de Firebase guardada' : 'Modo solo local activado');
}

function forceSyncNow() {
  if (!firebaseDb) {
    initFirebase();
    if (!firebaseDb) {
      showToast('Configura primero la URL de Firebase');
      return;
    }
  }
  saveState(true);
  showToast('🔄 Sincronizando con /1882...');
}

// --- REGISTRO UNIFICADO AL CONTADOR DE EJERCICIO DIARIO ---
function addDailyLog(entry) {
  const item = {
    id: uid('log'),
    fecha: entry.fecha || todayStr(),
    hora: entry.hora || nowTimeStr(),
    disciplina: entry.disciplina || 'Entrenamiento',
    subtipo: entry.subtipo || '',
    titulo: entry.titulo || 'Actividad',
    duracionMin: Number(entry.duracionMin || 0),
    duracionSeg: Number(entry.duracionSeg || 0),
    kg: Number(entry.kg || 0),
    series: Number(entry.series || 0),
    reps: Number(entry.reps || 0),
    lado: entry.lado || '',
    notas: entry.notas || '',
    exerciseId: entry.exerciseId || '',
    extra: entry.extra || null
  };
  state.registrosDiarios.unshift(item);
  if (item.exerciseId) {
    state.recientes = [item.exerciseId, ...state.recientes.filter(id => id !== item.exerciseId)].slice(0, 8);
  }
  saveState();
  renderInicio();
  renderGlobalStats();
  return item;
}

function deleteDailyLog(logId) {
  state.registrosDiarios = state.registrosDiarios.filter(r => r.id !== logId);
  saveState();
  closeModal('modal-log-detail');
  renderInicio();
  renderGlobalStats();
  if (currentDetailExId) renderExSheetRecords(currentDetailExId);
  showToast('🗑 Registro eliminado del contador');
}

function clearDailyLogs() {
  const fecha = document.getElementById('daily-date-input').value || todayStr();
  const count = state.registrosDiarios.filter(r => r.fecha === fecha).length;
  if (!count) {
    showToast('No hay registros en este día');
    return;
  }
  if (!confirm(`¿Vaciar los ${count} registros del día ${fecha}?`)) return;
  state.registrosDiarios = state.registrosDiarios.filter(r => r.fecha !== fecha);
  saveState();
  renderInicio();
  renderGlobalStats();
  showToast('🧹 Día vaciado');
}

// --- NAVEGACIÓN PRINCIPAL Y SUBTABS ---
function switchTab(tabName) {
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('view-' + tabName);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });

  const fab = document.getElementById('fab-add-ex');
  if (fab) fab.classList.toggle('visible', tabName === 'ejercicios');

  if (tabName === 'inicio') renderInicio();
  if (tabName === 'ejercicios') renderEjercicios();
  if (tabName === 'entrenar') { renderRutinas(); renderIsometricosView(); renderHiitSelectors(); }
  if (tabName === 'bjj') renderBjjAll();
  if (tabName === 'mente') { renderRespiracionView(); renderApneaPreview(); renderStudyHistory(); renderAnatomyFlashcard(); renderGlobalStats(); }
}

function switchSubtab(group, sub) {
  const bar = document.querySelector(`.subtabs[data-group="${group}"]`);
  if (bar) {
    bar.querySelectorAll('.subtab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sub === sub);
    });
  }
  document.querySelectorAll(`[id^="${group}-"].subview`).forEach(el => {
    el.classList.toggle('active', el.id === `${group}-${sub}`);
  });
  if (group === 'mente' && sub === 'ajustes') renderGlobalStats();
  if (group === 'mente' && sub === 'anatomia') renderAnatomyFlashcard();
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
function backdropClose(e, id) {
  if (e.target.id === id) {
    if (id === 'modal-media-viewer') closeMediaViewer();
    else closeModal(id);
  }
}

// ============================================================================
// 1. RENDER INICIO / CONTADOR DE EJERCICIO DIARIO
// ============================================================================
function renderInicio() {
  const dateInput = document.getElementById('daily-date-input');
  if (!dateInput.value) dateInput.value = todayStr();
  const selDate = dateInput.value;

  const logs = state.registrosDiarios.filter(r => r.fecha === selDate);
  let totalSec = 0;
  let totalKg = 0;
  let studyMin = 0;

  logs.forEach(r => {
    totalSec += (r.duracionSeg || (r.duracionMin * 60) || 0);
    if (r.disciplina === 'Hipertrofia' && r.kg > 0) {
      totalKg += r.kg;
    }
    if (r.disciplina === 'Estudio') {
      studyMin += (r.duracionMin || Math.round((r.duracionSeg || 0) / 60));
    }
  });

  document.getElementById('stat-hoy-ejercicios').textContent = logs.length;
  document.getElementById('stat-hoy-tiempo').textContent = `${Math.round(totalSec / 60)}m`;
  document.getElementById('stat-hoy-kg').textContent = Math.round(totalKg);
  document.getElementById('stat-hoy-estudio').textContent = `${studyMin}m`;
  document.getElementById('daily-list-count').textContent = logs.length;

  const listEl = document.getElementById('daily-log-list');
  if (logs.length === 0) {
    listEl.innerHTML = `<div class="empty-state" style="padding:20px 10px;">
      <strong>Sin actividad registrada este día</strong>
      Cada ejercicio, respiración, apnea, cardio, clase BJJ o bloque de estudio aparecerá aquí con su hora exacta.
    </div>`;
    return;
  }

  listEl.innerHTML = logs.map(r => {
    const subParts = [r.disciplina];
    if (r.subtipo) subParts.push(r.subtipo);
    if (r.duracionMin > 0) subParts.push(`${r.duracionMin} min`);
    else if (r.duracionSeg > 0) subParts.push(`${r.duracionSeg}s`);
    if (r.kg > 0) subParts.push(`${r.kg} kg`);
    if (r.reps > 0) subParts.push(`${r.series ? r.series + 'x' : ''}${r.reps} reps`);
    if (r.lado) subParts.push(r.lado);

    return `<div class="daily-log-item" onclick="openDailyLogDetail('${r.id}')">
      <span class="daily-log-time">${escapeHtml(r.hora || '--:--')}</span>
      <div class="daily-log-info">
        <div class="daily-log-title">${escapeHtml(r.titulo)}</div>
        <div class="daily-log-sub">${escapeHtml(subParts.join(' · '))}</div>
      </div>
      <button class="btn-trash-sm" onclick="event.stopPropagation(); deleteDailyLog('${r.id}')" title="Borrar">🗑</button>
    </div>`;
  }).join('');
}

function openDailyLogDetail(logId) {
  const r = state.registrosDiarios.find(x => x.id === logId);
  if (!r) return;
  document.getElementById('log-detail-title').textContent = r.titulo;
  let html = `
    <div class="meta-kv"><span class="meta-k">Fecha y Hora</span><span><strong>${escapeHtml(r.fecha)}</strong> a las <strong>${escapeHtml(r.hora || '--:--')}</strong></span></div>
    <div class="meta-kv"><span class="meta-k">Disciplina</span><span class="badge">${escapeHtml(r.disciplina)}</span></div>
  `;
  if (r.subtipo) html += `<div class="meta-kv"><span class="meta-k">Modalidad exacta</span><span><strong>${escapeHtml(r.subtipo)}</strong></span></div>`;
  if (r.duracionMin > 0 || r.duracionSeg > 0) {
    const tTxt = r.duracionMin > 0 ? `${r.duracionMin} min (${r.duracionSeg || r.duracionMin * 60}s)` : `${r.duracionSeg} segundos`;
    html += `<div class="meta-kv"><span class="meta-k">Duración</span><span>${escapeHtml(tTxt)}</span></div>`;
  }
  if (r.kg > 0) html += `<div class="meta-kv"><span class="meta-k">Carga / Volumen</span><span>${r.kg} kg</span></div>`;
  if (r.reps > 0) html += `<div class="meta-kv"><span class="meta-k">Series / Reps</span><span>${r.series ? r.series + ' series × ' : ''}${r.reps} reps</span></div>`;
  if (r.lado) html += `<div class="meta-kv"><span class="meta-k">Lado</span><span>${escapeHtml(r.lado)}</span></div>`;
  if (r.extra && typeof r.extra === 'object') {
    Object.entries(r.extra).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        html += `<div class="meta-kv"><span class="meta-k">${escapeHtml(k)}</span><span>${escapeHtml(String(v))}</span></div>`;
      }
    });
  }
  if (r.notas) {
    html += `<div class="guide-heading" style="font-size:0.85rem;">Notas / Detalles</div>
             <div style="background:var(--surface-alt); padding:12px; border-radius:12px; white-space:pre-wrap; font-size:0.9rem;">${escapeHtml(r.notas)}</div>`;
  }
  document.getElementById('log-detail-body').innerHTML = html;
  const delBtn = document.getElementById('log-detail-del-btn');
  delBtn.onclick = () => deleteDailyLog(r.id);
  openModal('modal-log-detail');
}

// ============================================================================
// 2. CATÁLOGO EJERCICIOS (TARJETAS, BUSCADOR SIN TILDES, FICHA 2 PESTAÑAS)
// ============================================================================
let activeDisciplineFilter = 'Todos';
let activeMuscleFilter = '';
let currentDetailExId = null;
let tempEditImg1 = '';
let tempEditImg2 = '';
let detailIsoInterval = null;
let detailIsoLeft = 0;

function toggleExerciseSearch() {
  const wrap = document.getElementById('ex-search-wrap');
  wrap.classList.toggle('open');
  if (wrap.classList.contains('open')) {
    document.getElementById('ex-search-input').focus();
  }
}

function clearExerciseSearch() {
  document.getElementById('ex-search-input').value = '';
  renderEjercicios();
}

function toggleDisciplineFilterBar() {
  const bar = document.getElementById('ex-discipline-chips');
  bar.style.display = bar.style.display === 'none' ? 'flex' : 'none';
}

function setDisciplineFilter(disc) {
  activeDisciplineFilter = disc;
  renderEjercicios();
}

function filterExercisesByMuscle(muscleName) {
  closeModal('modal-anatomy');
  closeModal('modal-ex-detail');
  activeMuscleFilter = muscleName;
  activeDisciplineFilter = 'Todos';
  switchTab('ejercicios');
  renderEjercicios();
}

function clearMuscleFilter() {
  activeMuscleFilter = '';
  renderEjercicios();
}

function buildExCardHtml(ex) {
  const thumbImg = ex.gifUrl || ex.img1 || ex.img2;
  const thumbHtml = thumbImg
    ? `<img src="${escapeHtml(thumbImg)}" alt="${escapeHtml(ex.nombre)}" loading="lazy" />`
    : `<span>${escapeHtml(getInitials(ex.nombre))}</span>`;
  const titleWithEq = (ex.equipo && ex.equipo.toLowerCase() !== 'peso corporal')
    ? `${ex.nombre} · ${ex.equipo}`
    : ex.nombre;
  const musclesStr = (ex.zonaPrincipal || []).join(', ');
  return `<div class="ex-card" onclick="openExerciseDetail('${ex.id}')">
    <div class="ex-thumb">${thumbHtml}</div>
    <div class="ex-card-body">
      <div class="ex-card-name">${escapeHtml(titleWithEq)}</div>
      <div class="ex-card-muscles">${escapeHtml(musclesStr || ex.disciplina)}</div>
      <span class="ex-card-badge">${escapeHtml(ex.disciplina)}</span>
    </div>
  </div>`;
}

function renderEjercicios() {
  const q = normalizeText(document.getElementById('ex-search-input').value);
  const mNorm = normalizeText(activeMuscleFilter);

  const filtered = state.ejercicios.filter(ex => {
    if (activeDisciplineFilter !== 'Todos' && ex.disciplina !== activeDisciplineFilter) return false;
    if (mNorm) {
      const hay = normalizeText((ex.zonaPrincipal || []).join(' ') + ' ' + ex.nombre);
      if (!hay.includes(mNorm)) return false;
    }
    if (q) {
      const hay = normalizeText(
        ex.nombre + ' ' +
        (ex.zonaPrincipal || []).join(' ') + ' ' +
        ex.equipo + ' ' +
        ex.disciplina + ' ' +
        (ex.nota || '')
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pillLbl = activeDisciplineFilter === 'Todos'
    ? `Todos (${filtered.length})`
    : `${activeDisciplineFilter} (${filtered.length})`;
  document.getElementById('ex-filter-label').textContent = pillLbl;

  const chipList = ['Todos', ...DISCIPLINAS];
  document.getElementById('ex-discipline-chips').innerHTML = chipList.map(d =>
    `<button class="chip ${activeDisciplineFilter === d ? 'active' : ''}" onclick="setDisciplineFilter('${escapeHtml(d)}')">${escapeHtml(d)}</button>`
  ).join('');

  const mBanner = document.getElementById('ex-muscle-banner');
  if (activeMuscleFilter) {
    mBanner.style.display = 'flex';
    mBanner.className = 'row-between card';
    mBanner.style.padding = '10px 14px';
    mBanner.innerHTML = `<span>🎯 Filtrando músculo: <strong>${escapeHtml(activeMuscleFilter)}</strong></span>
      <button class="btn btn-soft btn-sm" onclick="clearMuscleFilter()">Quitar filtro</button>`;
  } else {
    mBanner.style.display = 'none';
  }

  const recWrap = document.getElementById('ex-recent-wrap');
  const recentObjs = state.recientes
    .map(id => state.ejercicios.find(e => e.id === id))
    .filter(Boolean);

  if (!q && activeDisciplineFilter === 'Todos' && !activeMuscleFilter && recentObjs.length > 0) {
    recWrap.style.display = 'block';
    document.getElementById('ex-recent-list').innerHTML = recentObjs.slice(0, 4).map(buildExCardHtml).join('');
  } else {
    recWrap.style.display = 'none';
  }

  const catalogEl = document.getElementById('ex-catalog-list');
  if (filtered.length === 0) {
    catalogEl.innerHTML = `<div class="empty-state">
      <strong>No se encontraron ejercicios</strong>
      Prueba otra palabra sin tildes, importa desde la biblioteca abierta o pulsa + para crearlo.
    </div>`;
  } else {
    catalogEl.innerHTML = filtered.map(buildExCardHtml).join('');
  }
}

// --- FICHA DE EJERCICIO (INSTRUCCIONES | REGISTROS) ---
function openExerciseDetail(exId) {
  const ex = state.ejercicios.find(e => e.id === exId);
  if (!ex) return;
  currentDetailExId = exId;
  stopDetailIsoTimer();

  let mediaHtml = '';
  if (ex.gifUrl) {
    mediaHtml = `<img class="single-media" src="${escapeHtml(ex.gifUrl)}" alt="${escapeHtml(ex.nombre)}" />`;
  } else if (ex.img1 && ex.img2) {
    mediaHtml = `<img src="${escapeHtml(ex.img1)}" alt="Inicio" /><img src="${escapeHtml(ex.img2)}" alt="Ejecución" />`;
  } else if (ex.img1 || ex.img2) {
    mediaHtml = `<img class="single-media" src="${escapeHtml(ex.img1 || ex.img2)}" alt="${escapeHtml(ex.nombre)}" />`;
  } else {
    mediaHtml = `<div class="ex-media-placeholder">
      <div style="font-size:2rem; font-weight:900; color:var(--text); margin-bottom:4px;">${escapeHtml(getInitials(ex.nombre))}</div>
      Sin imagen todavía · Pulsa ✏️ abajo para subir 2 fotos o pega un GIF
    </div>`;
  }

  const muscleChips = (ex.zonaPrincipal || []).map(m =>
    `<button class="muscle-link-pill" onclick="openAnatomyByMuscleName('${escapeHtml(m)}')">🦴 ${escapeHtml(m)}</button>`
  ).join(' ');

  const ejecHtml = (ex.ejecucion && ex.ejecucion.length)
    ? `<ol class="guide-ol">${ex.ejecucion.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ol>`
    : `<p class="text-muted">Sin pasos detallados aún. Pulsa ✏️ para añadirlos.</p>`;

  const tipsHtml = (ex.consejosClave && ex.consejosClave.length)
    ? `<ol class="guide-ol">${ex.consejosClave.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ol>`
    : `<p class="text-muted">Sin consejos clave todavía.</p>`;

  const isTimeMode = ex.modo === 'tiempo' || ex.modo === 'unilateral_tiempo';
  const isUnilateral = ex.modo === 'unilateral' || ex.modo === 'unilateral_tiempo';

  const liveExecBlock = isTimeMode
    ? `<div class="live-set-card">
        <div class="row-between" style="margin-bottom:8px;">
          <strong>⏱️ Realizar Serie Isométrica / Tiempo</strong>
          <span class="badge badge-purple">TUT</span>
        </div>
        <div class="grid-2" style="margin-bottom:8px;">
          <div>
            <label class="field-lbl">Segundos</label>
            <input type="number" id="sheet-live-sec" class="input-clean" value="${ex.duracionSugerida || 35}" min="5" max="600" />
          </div>
          ${isUnilateral ? `<div>
            <label class="field-lbl">Lado</label>
            <select id="sheet-live-side" class="input-clean">
              <option value="Izquierdo">Izquierdo</option>
              <option value="Derecho">Derecho</option>
              <option value="Bilateral">Bilateral</option>
            </select>
          </div>` : `<div>
            <label class="field-lbl">Series</label>
            <input type="number" id="sheet-live-sets" class="input-clean" value="1" min="1" max="20" />
          </div>`}
        </div>
        <div id="sheet-iso-display" class="timer-display-big" style="font-size:2.2rem;">${fmtMMSS(ex.duracionSugerida || 35)}</div>
        <div class="row-gap" style="justify-content:center;">
          <button id="sheet-iso-btn" class="btn btn-dark btn-sm" onclick="toggleDetailIsoTimer()">▶ Crono</button>
          <button class="btn btn-success btn-sm" onclick="logSingleSetFromSheet()">+ Sumar al Contador Diario</button>
        </div>
      </div>`
    : `<div class="live-set-card">
        <div class="row-between" style="margin-bottom:8px;">
          <strong>⚡ Realizar y Sumar al Contador Diario</strong>
          <span class="badge">${escapeHtml(ex.disciplina)}</span>
        </div>
        <div class="live-set-row">
          <div>
            <label class="field-lbl">Series</label>
            <input type="number" id="sheet-live-sets" class="input-clean" value="3" min="1" max="30" />
          </div>
          <div>
            <label class="field-lbl">Reps</label>
            <input type="number" id="sheet-live-reps" class="input-clean" value="12" min="1" max="200" />
          </div>
          <div>
            <label class="field-lbl">${ex.disciplina === 'Hipertrofia' ? 'Kg (carga)' : 'Sens. (1-10)'}</label>
            <input type="number" id="sheet-live-kg" class="input-clean" value="${ex.disciplina === 'Hipertrofia' ? 20 : 0}" min="0" step="0.5" />
          </div>
        </div>
        ${isUnilateral ? `<div style="margin-bottom:8px;">
          <label class="field-lbl">Lado</label>
          <select id="sheet-live-side" class="input-clean">
            <option value="Ambos lados">Ambos lados</option>
            <option value="Izquierdo">Izquierdo</option>
            <option value="Derecho">Derecho</option>
          </select>
        </div>` : ''}
        <button class="btn btn-success btn-block btn-sm" onclick="logSingleSetFromSheet()">✅ Registrar serie ahora (envía al Contador Diario)</button>
      </div>`;

  document.getElementById('ex-sheet-body-inst').innerHTML = `
    <div class="ex-media-box">
      ${mediaHtml}
      ${(ex.gifUrl || ex.img1 || ex.img2) ? `<button class="media-expand-btn" onclick="openExMediaZoom('${ex.id}')" title="Ampliar">▶</button>` : ''}
    </div>

    <h2 style="margin:0 0 6px; font-size:1.38rem; font-weight:900;">${escapeHtml(ex.nombre)}</h2>

    <div class="quick-note-box">
      <input type="text" id="sheet-quick-note" value="${escapeHtml(ex.nota || '')}" placeholder="Añadir nota" onchange="saveQuickExerciseNote('${ex.id}', this.value)" />
      <button class="icon-btn" style="width:32px;height:32px;font-size:1rem;" onclick="startVoiceDictation('sheet-quick-note')" title="Dictar nota">🎤</button>
      <span style="color:var(--text-muted);">✎</span>
    </div>

    <div class="meta-kv"><span class="meta-k">ZONA PRINCIPAL</span><div class="row-gap">${muscleChips || '<span>General</span>'}</div></div>
    <div class="meta-kv"><span class="meta-k">EQUIPO</span><span>${escapeHtml(ex.equipo || 'Peso corporal')}</span></div>

    <hr style="border:none; border-top:1px solid var(--border); margin:14px 0;" />

    <div class="guide-heading">PREPARACIÓN</div>
    <p style="margin:0; font-size:0.94rem;">${escapeHtml(ex.preparacion || 'Sin descripción de preparación todavía.')}</p>

    <div class="guide-heading">EJECUCIÓN</div>
    ${ejecHtml}

    <div class="guide-heading">CONSEJOS CLAVE</div>
    ${tipsHtml}

    ${liveExecBlock}
  `;

  renderExSheetRecords(exId);
  switchExSheetTab('inst');
  openModal('modal-ex-detail');
}

function switchExSheetTab(tab) {
  const isInst = tab === 'inst';
  document.getElementById('ex-sheet-tab-inst').classList.toggle('active', isInst);
  document.getElementById('ex-sheet-tab-reg').classList.toggle('active', !isInst);
  document.getElementById('ex-sheet-body-inst').style.display = isInst ? 'block' : 'none';
  document.getElementById('ex-sheet-body-reg').style.display = isInst ? 'none' : 'block';
}

function renderExSheetRecords(exId) {
  const ex = state.ejercicios.find(e => e.id === exId);
  const regs = state.registrosDiarios.filter(r => r.exerciseId === exId || (ex && normalizeText(r.titulo) === normalizeText(ex.nombre)));
  const box = document.getElementById('ex-sheet-body-reg');
  if (!regs.length) {
    box.innerHTML = `<div class="empty-state" style="padding:60px 16px;">
      <strong>Sin historial de entrenamientos</strong>
      Aquí se muestran tus entrenamientos completados
    </div>`;
    return;
  }
  box.innerHTML = regs.map(r => {
    const det = [];
    if (r.series || r.reps) det.push(`${r.series || 1}×${r.reps || 0} reps`);
    if (r.kg > 0) det.push(`${r.kg} kg`);
    if (r.duracionSeg > 0) det.push(`${r.duracionSeg}s`);
    if (r.lado) det.push(r.lado);
    return `<div class="daily-log-item" onclick="openDailyLogDetail('${r.id}')">
      <span class="daily-log-time">${escapeHtml(r.fecha)}<br>${escapeHtml(r.hora || '')}</span>
      <div class="daily-log-info">
        <div class="daily-log-title">${escapeHtml(det.join(' · ') || r.subtipo || 'Completado')}</div>
        <div class="daily-log-sub">${escapeHtml(r.notas || r.disciplina)}</div>
      </div>
      <button class="btn-trash-sm" onclick="event.stopPropagation(); deleteDailyLog('${r.id}')">🗑</button>
    </div>`;
  }).join('');
}

function saveQuickExerciseNote(exId, val) {
  const ex = state.ejercicios.find(e => e.id === exId);
  if (!ex) return;
  ex.nota = val.trim();
  saveState();
  showToast('📝 Nota guardada');
}

function toggleDetailIsoTimer() {
  const btn = document.getElementById('sheet-iso-btn');
  if (detailIsoInterval) {
    stopDetailIsoTimer();
    return;
  }
  const secIn = document.getElementById('sheet-live-sec');
  detailIsoLeft = Math.max(5, Number(secIn ? secIn.value : 30));
  soundStartWork();
  if (btn) btn.textContent = '⏸ Pausar';
  detailIsoInterval = setInterval(() => {
    detailIsoLeft--;
    const disp = document.getElementById('sheet-iso-display');
    if (disp) disp.textContent = fmtMMSS(detailIsoLeft);
    if (detailIsoLeft > 0 && detailIsoLeft <= 3) soundCountdownTick();
    if (detailIsoLeft <= 0) {
      stopDetailIsoTimer();
      soundFinish();
      logSingleSetFromSheet();
    }
  }, 1000);
}

function stopDetailIsoTimer() {
  if (detailIsoInterval) {
    clearInterval(detailIsoInterval);
    detailIsoInterval = null;
  }
  const btn = document.getElementById('sheet-iso-btn');
  if (btn) btn.textContent = '▶ Crono';
}

function logSingleSetFromSheet() {
  const ex = state.ejercicios.find(e => e.id === currentDetailExId);
  if (!ex) return;
  const isTime = ex.modo === 'tiempo' || ex.modo === 'unilateral_tiempo';
  const sideEl = document.getElementById('sheet-live-side');
  const side = sideEl ? sideEl.value : '';

  if (isTime) {
    const seg = Number(document.getElementById('sheet-live-sec')?.value || ex.duracionSugerida || 30);
    const sets = Number(document.getElementById('sheet-live-sets')?.value || 1);
    addDailyLog({
      disciplina: ex.disciplina,
      subtipo: 'Isométrico / Tiempo (TUT)',
      titulo: ex.nombre,
      duracionSeg: seg * sets,
      duracionMin: Math.round((seg * sets) / 60),
      series: sets,
      lado: side,
      notas: ex.nota || '',
      exerciseId: ex.id
    });
  } else {
    const sets = Number(document.getElementById('sheet-live-sets')?.value || 1);
    const reps = Number(document.getElementById('sheet-live-reps')?.value || 10);
    const kgVal = Number(document.getElementById('sheet-live-kg')?.value || 0);
    const tonnage = ex.disciplina === 'Hipertrofia' ? (sets * reps * kgVal) : 0;
    addDailyLog({
      disciplina: ex.disciplina,
      subtipo: ex.disciplina === 'Hipertrofia' ? 'Carga / Repeticiones' : 'Ejecución controlada',
      titulo: ex.nombre,
      series: sets,
      reps: reps,
      kg: tonnage,
      lado: side,
      duracionMin: Math.max(1, sets * 2),
      notas: ex.nota || '',
      exerciseId: ex.id
    });
  }
  renderExSheetRecords(ex.id);
  showToast('✅ Enviado al Contador de Ejercicio Diario');
}

function completeExerciseFromSheet() {
  stopDetailIsoTimer();
  closeModal('modal-ex-detail');
}

function openExMediaZoom(exId) {
  const ex = state.ejercicios.find(e => e.id === exId);
  if (!ex) return;
  document.getElementById('media-viewer-title').textContent = ex.nombre;
  let html = '';
  if (ex.gifUrl) html += `<img src="${escapeHtml(ex.gifUrl)}" style="max-width:100%; max-height:65vh; border-radius:14px;" />`;
  if (ex.img1) html += `<img src="${escapeHtml(ex.img1)}" style="max-width:100%; max-height:40vh; border-radius:14px; margin:6px 0;" />`;
  if (ex.img2) html += `<img src="${escapeHtml(ex.img2)}" style="max-width:100%; max-height:40vh; border-radius:14px; margin:6px 0;" />`;
  document.getElementById('media-viewer-body').innerHTML = html;
  openModal('modal-media-viewer');
}

function closeMediaViewer() {
  document.getElementById('media-viewer-body').innerHTML = '';
  closeModal('modal-media-viewer');
}

// --- CREAR / EDITAR EJERCICIO + COMPRESIÓN DE 2 FOTOS ---
function openEditExerciseModal(exId) {
  closeModal('modal-ex-detail');
  const ex = exId ? state.ejercicios.find(e => e.id === exId) : null;
  document.getElementById('ex-edit-title').textContent = ex ? 'Editar Ejercicio' : 'Nuevo Ejercicio';
  document.getElementById('edit-ex-id').value = ex ? ex.id : '';
  document.getElementById('edit-ex-nombre').value = ex ? ex.nombre : '';
  document.getElementById('edit-ex-disciplina').value = ex ? ex.disciplina : 'Hipertrofia';
  document.getElementById('edit-ex-modo').value = ex ? (ex.modo || 'bilateral') : 'bilateral';
  document.getElementById('edit-ex-zona').value = ex ? (ex.zonaPrincipal || []).join(', ') : '';
  document.getElementById('edit-ex-equipo').value = ex ? (ex.equipo || 'Peso corporal') : 'Peso corporal';
  document.getElementById('edit-ex-gif').value = ex ? (ex.gifUrl || '') : '';
  document.getElementById('edit-ex-prep').value = ex ? (ex.preparacion || '') : '';
  document.getElementById('edit-ex-ejec').value = ex ? (ex.ejecucion || []).join('\n') : '';
  document.getElementById('edit-ex-tips').value = ex ? (ex.consejosClave || []).join('\n') : '';
  document.getElementById('edit-ex-file1').value = '';
  document.getElementById('edit-ex-file2').value = '';

  tempEditImg1 = ex ? (ex.img1 || '') : '';
  tempEditImg2 = ex ? (ex.img2 || '') : '';
  renderEditPhotoPreviews();

  document.getElementById('edit-ex-delete-btn').style.display = ex ? 'inline-flex' : 'none';
  openModal('modal-ex-edit');
}

function renderEditPhotoPreviews() {
  document.getElementById('edit-ex-prev1').innerHTML = tempEditImg1
    ? `<img src="${tempEditImg1}" style="height:64px;border-radius:8px;border:1px solid var(--border);" /> <button class="btn-trash-sm" onclick="tempEditImg1='';renderEditPhotoPreviews()">✕</button>`
    : '';
  document.getElementById('edit-ex-prev2').innerHTML = tempEditImg2
    ? `<img src="${tempEditImg2}" style="height:64px;border-radius:8px;border:1px solid var(--border);" /> <button class="btn-trash-sm" onclick="tempEditImg2='';renderEditPhotoPreviews()">✕</button>`
    : '';
}

function handleExercisePhotoUpload(e, slot) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 480;
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      if (slot === 1) tempEditImg1 = dataUrl;
      else tempEditImg2 = dataUrl;
      renderEditPhotoPreviews();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function saveExerciseForm() {
  const nombre = document.getElementById('edit-ex-nombre').value.trim();
  if (!nombre) { showToast('Escribe el nombre del ejercicio'); return; }
  const id = document.getElementById('edit-ex-id').value || uid('ex');
  const zonas = document.getElementById('edit-ex-zona').value.split(',').map(s => s.trim()).filter(Boolean);
  const ejec = document.getElementById('edit-ex-ejec').value.split('\n').map(s => s.trim()).filter(Boolean);
  const tips = document.getElementById('edit-ex-tips').value.split('\n').map(s => s.trim()).filter(Boolean);

  const existing = state.ejercicios.find(e => e.id === id);
  const obj = {
    id,
    nombre,
    disciplina: document.getElementById('edit-ex-disciplina').value,
    modo: document.getElementById('edit-ex-modo').value,
    zonaPrincipal: zonas.length ? zonas : ['General'],
    equipo: document.getElementById('edit-ex-equipo').value.trim() || 'Peso corporal',
    gifUrl: document.getElementById('edit-ex-gif').value.trim(),
    img1: tempEditImg1,
    img2: tempEditImg2,
    preparacion: document.getElementById('edit-ex-prep').value.trim(),
    ejecucion: ejec,
    consejosClave: tips,
    nota: existing ? (existing.nota || '') : ''
  };

  if (existing) {
    Object.assign(existing, obj);
  } else {
    state.ejercicios.unshift(obj);
  }
  saveState();
  closeModal('modal-ex-edit');
  renderEjercicios();
  showToast('✅ Ejercicio guardado');
}

function deleteCurrentEditingExercise() {
  const id = document.getElementById('edit-ex-id').value;
  if (!id || !confirm('¿Eliminar este ejercicio del catálogo?')) return;
  state.ejercicios = state.ejercicios.filter(e => e.id !== id);
  saveState();
  closeModal('modal-ex-edit');
  renderEjercicios();
  showToast('🗑 Ejercicio eliminado');
}

// ============================================================================
// 2B. IMPORTADOR DESDE BIBLIOTECA ABIERTA (ExerciseGymGifsDB + free-exercise-db)
// ============================================================================
let openLibLoadedItems = [];

function openOpenLibModal() {
  const sel = document.getElementById('openlib-muscle-select');
  sel.innerHTML = OPEN_LIB_MUSCLES_ES.map(m => `<option value="${m.id}">${escapeHtml(m.label)}</option>`).join('');
  openModal('modal-open-lib');
  if (!openLibLoadedItems.length) fetchOpenLibraryByMuscle();
}

async function fetchOpenLibraryByMuscle() {
  const muscle = document.getElementById('openlib-muscle-select').value;
  const statusEl = document.getElementById('openlib-status');
  statusEl.textContent = '⏳ Cargando ejercicios con GIFs en español...';
  document.getElementById('openlib-results').innerHTML = '';

  const encoded = encodeURIComponent(muscle);
  const urlPrimary = `https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/api/es/muscles/${encoded}.json`;
  const urlFallback = `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json`;

  try {
    let res = await fetch(urlPrimary);
    if (res.ok) {
      const data = await res.json();
      const arr = Array.isArray(data) ? data : (data.exercises || []);
      openLibLoadedItems = arr.map((it, idx) => ({
        uid: 'gifdb_' + idx + '_' + muscle,
        nombre: it.name || it.nombre || 'Ejercicio',
        zonaPrincipal: [it.target || it.bodyPart || muscle],
        equipo: it.equipment || 'Peso corporal',
        gifUrl: it.gifUrl || '',
        img1: '', img2: '',
        preparacion: Array.isArray(it.instructions) && it.instructions.length ? it.instructions[0] : '',
        ejecucion: Array.isArray(it.instructions) ? it.instructions.slice(1) : [],
        consejosClave: []
      }));
      statusEl.textContent = `✅ ${openLibLoadedItems.length} ejercicios cargados (ExerciseGymGifsDB en español).`;
      renderOpenLibResults();
      return;
    }
    throw new Error('Primario no disponible');
  } catch (e) {
    try {
      statusEl.textContent = '⏳ Probando repositorio alternativo (free-exercise-db)...';
      const res2 = await fetch(urlFallback);
      const all = await res2.json();
      const baseImg = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
      const mKey = muscle.split(' ')[0].toLowerCase();
      openLibLoadedItems = all.filter(x =>
        (x.primaryMuscles || []).some(pm => pm.toLowerCase().includes(mKey) || mKey.includes(pm.toLowerCase()))
      ).slice(0, 50).map((it, idx) => ({
        uid: 'freedb_' + idx,
        nombre: it.name,
        zonaPrincipal: it.primaryMuscles || [muscle],
        equipo: it.equipment || 'Peso corporal',
        gifUrl: '',
        img1: it.images && it.images[0] ? (baseImg + it.images[0]) : '',
        img2: it.images && it.images[1] ? (baseImg + it.images[1]) : '',
        preparacion: (it.instructions || [])[0] || '',
        ejecucion: (it.instructions || []).slice(1),
        consejosClave: []
      }));
      statusEl.textContent = `✅ ${openLibLoadedItems.length} ejercicios cargados (free-exercise-db · 2 fotos por ejercicio).`;
      renderOpenLibResults();
    } catch (e2) {
      statusEl.textContent = '⚠️ Sin conexión a internet para consultar los repositorios abiertos ahora mismo.';
    }
  }
}

function renderOpenLibResults() {
  const q = normalizeText(document.getElementById('openlib-filter-input').value);
  const filtered = openLibLoadedItems.filter(it => !q || normalizeText(it.nombre + ' ' + it.equipo).includes(q)).slice(0, 40);
  const box = document.getElementById('openlib-results');
  if (!filtered.length) {
    box.innerHTML = `<div class="text-muted">Sin resultados para ese filtro.</div>`;
    return;
  }
  box.innerHTML = filtered.map((it) => {
    const prev = it.gifUrl || it.img1;
    return `<div class="ex-card" style="cursor:default;">
      <div class="ex-thumb">${prev ? `<img src="${escapeHtml(prev)}" loading="lazy" />` : escapeHtml(getInitials(it.nombre))}</div>
      <div class="ex-card-body">
        <div class="ex-card-name" style="font-size:0.92rem;">${escapeHtml(it.nombre)}</div>
        <div class="ex-card-muscles">${escapeHtml((it.zonaPrincipal || []).join(', '))} · ${escapeHtml(it.equipo)}</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="importOpenLibItem('${escapeHtml(it.uid)}')">+ Añadir</button>
    </div>`;
  }).join('');
}

function importOpenLibItem(itemUid) {
  const it = openLibLoadedItems.find(x => x.uid === itemUid);
  if (!it) return;
  state.ejercicios.unshift({
    id: uid('ex_open'),
    nombre: it.nombre,
    disciplina: 'Hipertrofia',
    modo: 'bilateral',
    zonaPrincipal: it.zonaPrincipal,
    equipo: it.equipo,
    gifUrl: it.gifUrl,
    img1: it.img1,
    img2: it.img2,
    preparacion: it.preparacion,
    ejecucion: it.ejecucion,
    consejosClave: it.consejosClave,
    nota: 'Importado de biblioteca abierta'
  });
  saveState();
  renderEjercicios();
  showToast(`✅ Añadido: ${it.nombre}`);
}

// ============================================================================
// 2C. IMPORTADOR MASIVO DESDE LIBRO / TEXTO / JSON
// ============================================================================
let bulkParsedItems = [];

function openBulkImportModal() {
  bulkParsedItems = [];
  document.getElementById('bulk-preview-list').innerHTML = '';
  document.getElementById('bulk-save-btn').style.display = 'none';
  openModal('modal-bulk-import');
}

function insertBulkExample() {
  document.getElementById('bulk-input-text').value =
`Nombre: Peso muerto rumano a una pierna
Disciplina: Fuerza Funcional e Isométricos
Zona: Glúteo medio, Isquiotibiales
Equipo: Kettlebell
Modo: unilateral
Preparación: De pie sujetando la kettlebell en la mano contraria a la pierna de apoyo.
Ejecución:
1. Inclina el torso hacia delante llevando la pierna libre atrás en línea recta.
2. Vuelve arriba apretando el glúteo de la pierna apoyada.
Consejos:
1. Mantén ambas caderas paralelas al suelo sin rotar la pelvis.
---
Nombre: Remo invertido en TRX
Disciplina: Hipertrofia
Zona: Dorsal ancho, Romboides, Bíceps braquial
Equipo: TRX
Preparación: Agarra las asas y camina hacia delante inclinando el cuerpo recto.
Ejecución:
1. Tira llevando el pecho hacia las manos juntando escápulas.
2. Baja controladamente en 3 segundos.`;
}

function loadBulkFile(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    document.getElementById('bulk-input-text').value = ev.target.result;
    parseBulkExercises();
  };
  r.readAsText(f);
}

function parseBulkExercises() {
  const raw = document.getElementById('bulk-input-text').value.trim();
  if (!raw) { showToast('Pega primero texto o JSON'); return; }
  bulkParsedItems = [];

  if (raw.startsWith('[') || raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : (parsed.ejercicios || [parsed]);
      bulkParsedItems = arr.filter(x => x && x.nombre).map(x => ({
        checked: true,
        nombre: x.nombre,
        disciplina: x.disciplina || 'Hipertrofia',
        zonaPrincipal: Array.isArray(x.zonaPrincipal) ? x.zonaPrincipal : String(x.zonaPrincipal || 'General').split(',').map(s => s.trim()).filter(Boolean),
        equipo: x.equipo || 'Peso corporal',
        modo: x.modo || 'bilateral',
        preparacion: x.preparacion || '',
        ejecucion: Array.isArray(x.ejecucion) ? x.ejecucion : [],
        consejosClave: Array.isArray(x.consejosClave) ? x.consejosClave : [],
        gifUrl: x.gifUrl || ''
      }));
    } catch (e) {}
  }

  if (!bulkParsedItems.length) {
    const blocks = raw.split(/\n-{3,}\n|\n(?=(?:Nombre|Ejercicio)\s*:)/i).map(b => b.trim()).filter(Boolean);
    blocks.forEach(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length) return;
      const item = {
        checked: true, nombre: '', disciplina: 'Hipertrofia',
        zonaPrincipal: ['General'], equipo: 'Peso corporal', modo: 'bilateral',
        preparacion: '', ejecucion: [], consejosClave: [], gifUrl: ''
      };
      let section = '';
      lines.forEach((line, idx) => {
        const mNom = line.match(/^(?:Nombre|Ejercicio)\s*:\s*(.+)/i);
        const mDisc = line.match(/^Disciplina\s*:\s*(.+)/i);
        const mZon = line.match(/^(?:Zona|Zona principal|M[uú]sculos?)\s*:\s*(.+)/i);
        const mEq = line.match(/^Equipo\s*:\s*(.+)/i);
        const mMod = line.match(/^Modo\s*:\s*(.+)/i);
        const mPrep = line.match(/^Preparaci[oó]n\s*:\s*(.*)/i);
        const mEjec = line.match(/^Ejecuci[oó]n\s*:\s*(.*)/i);
        const mTips = line.match(/^(?:Consejos?(?:\s+clave)?|Claves?)\s*:\s*(.*)/i);

        if (mNom) { item.nombre = mNom[1].trim(); section = ''; }
        else if (mDisc) { item.disciplina = mDisc[1].trim(); section = ''; }
        else if (mZon) { item.zonaPrincipal = mZon[1].split(',').map(s => s.trim()).filter(Boolean); section = ''; }
        else if (mEq) { item.equipo = mEq[1].trim(); section = ''; }
        else if (mMod) { item.modo = mMod[1].trim().toLowerCase(); section = ''; }
        else if (mPrep) { section = 'prep'; if (mPrep[1]) item.preparacion = mPrep[1].trim(); }
        else if (mEjec) { section = 'ejec'; if (mEjec[1]) item.ejecucion.push(mEjec[1].trim()); }
        else if (mTips) { section = 'tips'; if (mTips[1]) item.consejosClave.push(mTips[1].trim()); }
        else if (idx === 0 && !item.nombre) { item.nombre = line.replace(/^#+\s*/, ''); }
        else if (section === 'prep') { item.preparacion += (item.preparacion ? ' ' : '') + line; }
        else if (section === 'ejec') { item.ejecucion.push(line.replace(/^\d+[\.\)]\s*|^[-*•]\s*/, '')); }
        else if (section === 'tips') { item.consejosClave.push(line.replace(/^\d+[\.\)]\s*|^[-*•]\s*/, '')); }
      });
      if (item.nombre) bulkParsedItems.push(item);
    });
  }

  const box = document.getElementById('bulk-preview-list');
  if (!bulkParsedItems.length) {
    box.innerHTML = `<div class="text-muted">No se detectaron ejercicios. Pulsa "Ver ejemplo formato" para ver la plantilla.</div>`;
    document.getElementById('bulk-save-btn').style.display = 'none';
    return;
  }

  box.innerHTML = `<div class="section-label">Detectados (${bulkParsedItems.length})</div>` + bulkParsedItems.map((it, i) => `
    <div class="card" style="padding:10px 12px; margin-bottom:8px;">
      <label style="display:flex; gap:10px; align-items:flex-start; cursor:pointer;">
        <input type="checkbox" checked onchange="bulkParsedItems[${i}].checked = this.checked" style="margin-top:3px;width:18px;height:18px;" />
        <div>
          <strong>${escapeHtml(it.nombre)}</strong>
          <div class="text-muted">${escapeHtml(it.disciplina)} · ${escapeHtml(it.zonaPrincipal.join(', '))} · ${escapeHtml(it.equipo)}</div>
        </div>
      </label>
    </div>
  `).join('');
  document.getElementById('bulk-save-btn').style.display = 'flex';
}

function commitBulkExercises() {
  const selected = bulkParsedItems.filter(x => x.checked);
  if (!selected.length) return;
  selected.forEach(it => {
    state.ejercicios.unshift({
      id: uid('ex_bk'),
      nombre: it.nombre,
      disciplina: DISCIPLINAS.includes(it.disciplina) ? it.disciplina : 'Hipertrofia',
      zonaPrincipal: it.zonaPrincipal,
      equipo: it.equipo,
      modo: it.modo || 'bilateral',
      img1: '', img2: '', gifUrl: it.gifUrl || '',
      preparacion: it.preparacion,
      ejecucion: it.ejecucion,
      consejosClave: it.consejosClave,
      nota: 'Importado desde libro/texto'
    });
  });
  saveState();
  closeModal('modal-bulk-import');
  renderEjercicios();
  showToast(`✅ ${selected.length} ejercicios añadidos al catálogo`);
}

// ============================================================================
// 3. ENTRENAR: RUTINAS, ISOMÉTRICOS Y ESTABILIDAD, CARDIO Y HIIT TABATA
// ============================================================================
function renderRutinas() {
  const box = document.getElementById('rutinas-list');
  if (!state.rutinas.length) {
    box.innerHTML = `<div class="empty-state"><strong>Sin rutinas todavía</strong>Crea tu primera rutina personalizada.</div>`;
    return;
  }
  box.innerHTML = state.rutinas.map(rut => {
    const names = (rut.ejercicios || [])
      .map(id => state.ejercicios.find(e => e.id === id)?.nombre)
      .filter(Boolean);
    return `<div class="card">
      <div class="row-between" style="margin-bottom:6px;">
        <strong>${escapeHtml(rut.nombre)}</strong>
        <span class="badge">${escapeHtml(rut.disciplina)}</span>
      </div>
      <div class="text-muted" style="margin-bottom:10px;">${escapeHtml(names.join(' · ') || 'Sin ejercicios')}</div>
      <div class="row-gap">
        <button class="btn btn-primary btn-sm" onclick="startRoutineSession('${rut.id}')">▶ Entrenar rutina</button>
        <button class="btn btn-danger-soft btn-sm" onclick="deleteRoutine('${rut.id}')">🗑</button>
      </div>
    </div>`;
  }).join('');
}

function openNewRoutineModal() {
  document.getElementById('new-rut-nombre').value = '';
  document.getElementById('new-rut-ex-checks').innerHTML = state.ejercicios.map(ex => `
    <label style="display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid var(--border);cursor:pointer;">
      <input type="checkbox" value="${ex.id}" style="width:18px;height:18px;" />
      <span><strong>${escapeHtml(ex.nombre)}</strong> <small class="text-muted">(${escapeHtml(ex.disciplina)})</small></span>
    </label>
  `).join('');
  openModal('modal-new-routine');
}

function saveNewRoutine() {
  const nombre = document.getElementById('new-rut-nombre').value.trim();
  const disciplina = document.getElementById('new-rut-disc').value;
  const checked = Array.from(document.querySelectorAll('#new-rut-ex-checks input:checked')).map(c => c.value);
  if (!nombre || !checked.length) { showToast('Pon nombre y elige al menos 1 ejercicio'); return; }
  state.rutinas.unshift({ id: uid('rut'), nombre, disciplina, ejercicios: checked });
  saveState();
  closeModal('modal-new-routine');
  renderRutinas();
  showToast('✅ Rutina creada');
}

function deleteRoutine(id) {
  if (!confirm('¿Eliminar esta rutina?')) return;
  state.rutinas = state.rutinas.filter(r => r.id !== id);
  saveState();
  renderRutinas();
}

function startRoutineSession(rutId) {
  const rut = state.rutinas.find(r => r.id === rutId);
  if (!rut) return;
  const box = document.getElementById('rutina-live-box');
  box.style.display = 'block';
  const rows = (rut.ejercicios || []).map(exId => {
    const ex = state.ejercicios.find(e => e.id === exId);
    if (!ex) return '';
    return `<div class="daily-log-item" onclick="openExerciseDetail('${ex.id}')">
      <div class="daily-log-info">
        <div class="daily-log-title">${escapeHtml(ex.nombre)}</div>
        <div class="daily-log-sub">${escapeHtml((ex.zonaPrincipal || []).join(', '))} · Pulsa para registrar series</div>
      </div>
      <span class="badge">Abrir ▶</span>
    </div>`;
  }).join('');
  box.innerHTML = `<div class="card" style="border:2px solid var(--primary);">
    <div class="card-title">
      <span>🔥 En curso: ${escapeHtml(rut.nombre)}</span>
      <button class="btn btn-soft btn-sm" onclick="document.getElementById('rutina-live-box').style.display='none'">Cerrar</button>
    </div>
    ${rows}
  </div>`;
  box.scrollIntoView({ behavior: 'smooth' });
}

// --- ISOMÉTRICOS Y ESTABILIDAD ---
let isoInterval = null;
let isoRemaining = 35;

function renderIsometricosView() {
  const isos = state.ejercicios.filter(e =>
    e.disciplina === 'Fuerza Funcional e Isométricos' || e.modo === 'tiempo' || e.modo === 'unilateral_tiempo'
  );
  const sel = document.getElementById('iso-ex-select');
  const prevVal = sel.value;
  sel.innerHTML = isos.map(e => `<option value="${e.id}">${escapeHtml(e.nombre)}</option>`).join('');
  if (prevVal && isos.some(x => x.id === prevVal)) sel.value = prevVal;

  document.getElementById('iso-quick-list').innerHTML = isos.map(ex => `
    <div class="ex-card" onclick="selectIsoQuick('${ex.id}')">
      <div class="ex-thumb">${ex.gifUrl || ex.img1 ? `<img src="${escapeHtml(ex.gifUrl || ex.img1)}" />` : `<span>${escapeHtml(getInitials(ex.nombre))}</span>`}</div>
      <div class="ex-card-body">
        <div class="ex-card-name">${escapeHtml(ex.nombre)}</div>
        <div class="ex-card-muscles">${escapeHtml((ex.zonaPrincipal || []).join(', '))} · ${ex.duracionSugerida || 35}s</div>
      </div>
      <button class="btn btn-soft btn-sm" onclick="event.stopPropagation(); openExerciseDetail('${ex.id}')">ℹ️ Ficha</button>
    </div>
  `).join('');
  onIsoSelectChange();
}

function selectIsoQuick(exId) {
  document.getElementById('iso-ex-select').value = exId;
  onIsoSelectChange();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function onIsoSelectChange() {
  const exId = document.getElementById('iso-ex-select').value;
  const ex = state.ejercicios.find(e => e.id === exId);
  if (!ex) return;
  const seg = ex.duracionSugerida || 35;
  document.getElementById('iso-seconds-input').value = seg;
  document.getElementById('iso-side-select').value = (ex.modo === 'unilateral_tiempo' || ex.modo === 'unilateral') ? 'Izquierdo' : 'Bilateral';
  resetIsoTimer();
}

function resetIsoTimer() {
  clearInterval(isoInterval);
  isoInterval = null;
  isoRemaining = Math.max(5, Number(document.getElementById('iso-seconds-input').value || 35));
  document.getElementById('iso-timer-display').textContent = fmtMMSS(isoRemaining);
  document.getElementById('iso-phase-banner').className = 'phase-banner phase-prep';
  document.getElementById('iso-phase-banner').textContent = 'Listo para iniciar';
  document.getElementById('iso-start-btn').textContent = '▶ Iniciar aguante';
}

function toggleIsoTimer() {
  if (isoInterval) {
    clearInterval(isoInterval);
    isoInterval = null;
    document.getElementById('iso-start-btn').textContent = '▶ Continuar';
    return;
  }
  if (isoRemaining <= 0) resetIsoTimer();
  soundStartWork();
  document.getElementById('iso-phase-banner').className = 'phase-banner phase-hold';
  document.getElementById('iso-phase-banner').textContent = '🧱 MANTÉN LA TENSIÓN';
  document.getElementById('iso-start-btn').textContent = '⏸ Pausar';
  isoInterval = setInterval(() => {
    isoRemaining--;
    document.getElementById('iso-timer-display').textContent = fmtMMSS(isoRemaining);
    if (isoRemaining > 0 && isoRemaining <= 3) soundCountdownTick();
    if (isoRemaining <= 0) {
      clearInterval(isoInterval);
      isoInterval = null;
      soundFinish();
      saveIsoSetManual();
      resetIsoTimer();
    }
  }, 1000);
}

function saveIsoSetManual() {
  const exId = document.getElementById('iso-ex-select').value;
  const ex = state.ejercicios.find(e => e.id === exId);
  const seg = Number(document.getElementById('iso-seconds-input').value || 35);
  const side = document.getElementById('iso-side-select').value;
  const rpe = document.getElementById('iso-rpe-input').value;
  addDailyLog({
    disciplina: 'Fuerza Funcional e Isométricos',
    subtipo: 'Isométrico · Tiempo Bajo Tensión (TUT)',
    titulo: ex ? ex.nombre : 'Serie isométrica',
    duracionSeg: seg,
    duracionMin: Math.round(seg / 60),
    lado: side,
    notas: `Sensación/RPE: ${rpe}/10`,
    exerciseId: ex ? ex.id : ''
  });
  showToast(`✅ Serie isométrica (${seg}s · ${side}) guardada`);
}

// --- CARDIO CONTINUO ---
function saveCardioContinuo() {
  const tipo = document.getElementById('cardio-tipo').value;
  const min = Number(document.getElementById('cardio-min').value || 20);
  const extra = document.getElementById('cardio-extra').value.trim();
  const zona = document.getElementById('cardio-zona').value;
  addDailyLog({
    disciplina: 'Cardio',
    subtipo: `${tipo} · ${zona}`,
    titulo: `Cardio · ${tipo}`,
    duracionMin: min,
    duracionSeg: min * 60,
    notas: extra ? `Detalle: ${extra}` : zona
  });
  document.getElementById('cardio-extra').value = '';
  showToast(`🚴 Cardio (${tipo}, ${min} min) añadido al contador diario`);
}

// --- HIIT / TABATA CON VENTANITA VISUAL Y SONIDOS ---
let hiitSelectedIds = ['ex_hiit_burpees'];
let hiitInterval = null;
let hiitRunning = false;
let hiitPhase = 'idle';
let hiitRound = 0;
let hiitSecLeft = 20;

function renderHiitSelectors() {
  const pSel = document.getElementById('hiit-preset-select');
  if (!pSel.options.length) {
    pSel.innerHTML = `<option value="">-- Elegir plantilla Tabata / Circuito --</option>` +
      HIIT_PRESETS.map(p => `<option value="${p.id}">${escapeHtml(p.nombre)}</option>`).join('');
  }
  const exSel = document.getElementById('hiit-add-ex-select');
  exSel.innerHTML = state.ejercicios.map(e => `<option value="${e.id}">${escapeHtml(e.nombre)} (${escapeHtml(e.disciplina)})</option>`).join('');
  renderHiitSelectedChips();
}

function applyHiitPreset() {
  const pid = document.getElementById('hiit-preset-select').value;
  const p = HIIT_PRESETS.find(x => x.id === pid);
  if (!p) return;
  document.getElementById('hiit-work').value = p.trabajo;
  document.getElementById('hiit-rest').value = p.descanso;
  document.getElementById('hiit-rounds').value = p.rondas;
  hiitSelectedIds = p.ejercicios.slice();
  renderHiitSelectedChips();
  resetHiitTimer();
}

function addHiitExercise() {
  const id = document.getElementById('hiit-add-ex-select').value;
  if (!id) return;
  hiitSelectedIds.push(id);
  renderHiitSelectedChips();
  updateHiitWindow();
}

function removeHiitExercise(idx) {
  hiitSelectedIds.splice(idx, 1);
  if (!hiitSelectedIds.length) hiitSelectedIds = [state.ejercicios[0]?.id].filter(Boolean);
  renderHiitSelectedChips();
  updateHiitWindow();
}

function renderHiitSelectedChips() {
  document.getElementById('hiit-selected-list').innerHTML = hiitSelectedIds.map((id, i) => {
    const ex = state.ejercicios.find(e => e.id === id);
    return `<span class="badge" style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;">
      ${i + 1}. ${escapeHtml(ex ? ex.nombre : id)}
      <button onclick="removeHiitExercise(${i})" style="background:none;border:none;color:inherit;cursor:pointer;font-weight:900;">✕</button>
    </span>`;
  }).join('');
}

function getHiitExerciseForRound(roundIndex) {
  if (!hiitSelectedIds.length) return null;
  const id = hiitSelectedIds[(roundIndex) % hiitSelectedIds.length];
  return state.ejercicios.find(e => e.id === id) || null;
}

function updateHiitWindow() {
  const win = document.getElementById('hiit-video-window');
  const totalRounds = Number(document.getElementById('hiit-rounds').value || 8);
  const currentEx = getHiitExerciseForRound(Math.max(0, hiitRound - 1));
  const nextEx = getHiitExerciseForRound(hiitRound);

  if (hiitPhase === 'rest') {
    const nxtMedia = nextEx ? (nextEx.gifUrl || nextEx.img1) : '';
    win.innerHTML = `
      <span class="badge badge-green" style="margin-bottom:6px;">DESCANSO · PREPÁRATE PARA EL SIGUIENTE</span>
      <strong style="font-size:1.1rem; margin-bottom:6px;">Siguiente: ${escapeHtml(nextEx ? nextEx.nombre : 'Fin')}</strong>
      ${nxtMedia ? `<img src="${escapeHtml(nxtMedia)}" alt="Siguiente" />` : `<div class="text-muted">${escapeHtml(nextEx ? (nextEx.preparacion || nextEx.disciplina) : '')}</div>`}
    `;
    return;
  }

  if (currentEx) {
    const media = currentEx.gifUrl || currentEx.img1;
    const media2 = !currentEx.gifUrl && currentEx.img2 ? currentEx.img2 : '';
    win.innerHTML = `
      <strong style="font-size:1.12rem; margin-bottom:6px;">${escapeHtml(currentEx.nombre)}</strong>
      ${media && media2
        ? `<div class="row-gap" style="justify-content:center;"><img src="${escapeHtml(media)}" style="max-width:46%;" /><img src="${escapeHtml(media2)}" style="max-width:46%;" /></div>`
        : (media ? `<img src="${escapeHtml(media)}" alt="${escapeHtml(currentEx.nombre)}" />`
          : `<div style="font-size:2.2rem;font-weight:900;color:var(--primary);">${escapeHtml(getInitials(currentEx.nombre))}</div><div class="text-muted">${escapeHtml((currentEx.ejecucion || [])[0] || currentEx.preparacion || 'Mantén ritmo máximo')}</div>`)}
    `;
  }
  document.getElementById('hiit-round-info').textContent = `Ronda ${hiitRound} / ${totalRounds}`;
}

function resetHiitTimer() {
  clearInterval(hiitInterval);
  hiitInterval = null;
  hiitRunning = false;
  hiitPhase = 'idle';
  hiitRound = 0;
  const work = Number(document.getElementById('hiit-work').value || 20);
  const rounds = Number(document.getElementById('hiit-rounds').value || 8);
  hiitSecLeft = work;
  document.getElementById('hiit-timer-display').textContent = fmtMMSS(work);
  document.getElementById('hiit-phase-banner').className = 'phase-banner phase-prep';
  document.getElementById('hiit-phase-banner').textContent = 'Preparado · Sonidos: inicio, 3-2-1 y descanso';
  document.getElementById('hiit-round-info').textContent = `Ronda 0 / ${rounds}`;
  document.getElementById('hiit-start-btn').textContent = '▶ Iniciar HIIT';
  updateHiitWindow();
}

function toggleHiitTimer() {
  if (hiitRunning) {
    clearInterval(hiitInterval);
    hiitInterval = null;
    hiitRunning = false;
    document.getElementById('hiit-start-btn').textContent = '▶ Reanudar';
    return;
  }
  const work = Math.max(5, Number(document.getElementById('hiit-work').value || 20));
  const rest = Math.max(5, Number(document.getElementById('hiit-rest').value || 10));
  const totalRounds = Math.max(1, Number(document.getElementById('hiit-rounds').value || 8));

  if (hiitPhase === 'idle') {
    hiitPhase = 'work';
    hiitRound = 1;
    hiitSecLeft = work;
    soundStartWork();
  }
  hiitRunning = true;
  document.getElementById('hiit-start-btn').textContent = '⏸ Pausar';
  refreshHiitUi(totalRounds);

  hiitInterval = setInterval(() => {
    hiitSecLeft--;
    if (hiitSecLeft > 0 && hiitSecLeft <= 3) soundCountdownTick();
    if (hiitSecLeft <= 0) {
      if (hiitPhase === 'work') {
        if (hiitRound >= totalRounds) {
          clearInterval(hiitInterval);
          hiitInterval = null;
          hiitRunning = false;
          soundFinish();
          const totalSec = totalRounds * (work + rest);
          const names = hiitSelectedIds.map(id => state.ejercicios.find(e => e.id === id)?.nombre).filter(Boolean);
          addDailyLog({
            disciplina: 'HIIT / Tabata',
            subtipo: `${totalRounds} rondas (${work}s / ${rest}s)`,
            titulo: `HIIT · ${names.slice(0, 2).join(' + ')}${names.length > 2 ? '…' : ''}`,
            duracionSeg: totalSec,
            duracionMin: Math.max(1, Math.round(totalSec / 60)),
            notas: `Ejercicios: ${names.join(', ')}`
          });
          document.getElementById('hiit-phase-banner').className = 'phase-banner phase-rest';
          document.getElementById('hiit-phase-banner').textContent = '🏆 ¡HIIT COMPLETADO Y GUARDADO!';
          document.getElementById('hiit-start-btn').textContent = '▶ Repetir HIIT';
          hiitPhase = 'idle';
          showToast('🔥 HIIT completado y sumado al contador diario');
          return;
        }
        hiitPhase = 'rest';
        hiitSecLeft = rest;
        soundStartRest();
      } else {
        hiitRound++;
        hiitPhase = 'work';
        hiitSecLeft = work;
        soundStartWork();
      }
    }
    refreshHiitUi(totalRounds);
  }, 1000);
}

function refreshHiitUi(totalRounds) {
  document.getElementById('hiit-timer-display').textContent = fmtMMSS(hiitSecLeft);
  document.getElementById('hiit-round-info').textContent = `Ronda ${hiitRound} / ${totalRounds}`;
  const ban = document.getElementById('hiit-phase-banner');
  if (hiitPhase === 'work') {
    ban.className = 'phase-banner phase-work';
    ban.textContent = '🔥 ¡TRABAJO A TOPE!';
  } else {
    ban.className = 'phase-banner phase-rest';
    ban.textContent = '😮‍💨 DESCANSO · RECUPERA';
  }
  updateHiitWindow();
}
// ============================================================================
// 4. BJJ: 6 CURSOS NIÑO DE RIVERA, ZFIGHT DÉNIA (MÁXIMO GARCÍA), REELS, DIARIO
// ============================================================================
let openCourseId = 'bjj_c1';
let openLessonKey = '';

function renderBjjAll() {
  renderBjjCursos();
  renderZfightList();
  renderReelsList();
  renderBjjDiary();
}

async function linkLocalBjjFolder() {
  if (!window.showDirectoryPicker) {
    showToast('En móvil usa "📂 Elegir vídeo local" dentro de cada clase');
    return;
  }
  try {
    bjjLocalDirHandle = await window.showDirectoryPicker();
    bjjLocalFileMap = {};
    await indexDirectoryRecursive(bjjLocalDirHandle);
    const total = Object.keys(bjjLocalFileMap).length;
    const st = document.getElementById('bjj-folder-status');
    st.style.display = 'block';
    st.textContent = `📁 Carpeta PC vinculada: "${bjjLocalDirHandle.name}" (${total} archivos indexados)`;
    showToast(`📁 Carpeta vinculada (${total} vídeos/archivos)`);
  } catch (e) {}
}

async function indexDirectoryRecursive(dirHandle) {
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      bjjLocalFileMap[normalizeText(entry.name)] = entry;
    } else if (entry.kind === 'directory') {
      await indexDirectoryRecursive(entry);
    }
  }
}

async function playLocalVideoFromFolder(filename, title) {
  const key = normalizeText(filename);
  if (!key) { showToast('Escribe el nombre del archivo o elige uno con 📂'); return; }
  let handle = bjjLocalFileMap[key];
  if (!handle) {
    const foundKey = Object.keys(bjjLocalFileMap).find(k => k.includes(key) || key.includes(k));
    if (foundKey) handle = bjjLocalFileMap[foundKey];
  }
  if (!handle) {
    showToast('No encontrado en la carpeta vinculada; usa 📂 Elegir vídeo');
    return;
  }
  const file = await handle.getFile();
  playVideoBlob(file, title);
}

function playPickedLocalVideo(e, lessonKey, title) {
  const file = e.target.files[0];
  if (!file) return;
  if (lessonKey) {
    if (!state.bjj.progreso[lessonKey]) state.bjj.progreso[lessonKey] = {};
    state.bjj.progreso[lessonKey].videoFile = file.name;
    saveState();
    renderBjjCursos();
  }
  playVideoBlob(file, title || file.name);
}

function playVideoBlob(file, title) {
  const url = URL.createObjectURL(file);
  document.getElementById('media-viewer-title').textContent = title || file.name;
  document.getElementById('media-viewer-body').innerHTML = `
    <video class="video-embed" controls autoplay playsinline src="${url}"></video>
    <p class="text-muted" style="margin-top:8px;">Archivo local: ${escapeHtml(file.name)} (reproducido sin subir a internet)</p>
  `;
  openModal('modal-media-viewer');
}

function renderBjjCursos() {
  const q = normalizeText(document.getElementById('bjj-global-search')?.value || '');
  let totalAll = 0, doneAll = 0;

  const html = state.bjj.cursos.map((curso) => {
    let cTotal = 0, cDone = 0;
    let modHtml = '';
    let hasMatch = false;

    curso.modulos.forEach((mod, mIdx) => {
      let lessonsHtml = '';
      mod.clases.forEach((clase, lIdx) => {
        const key = `${curso.id}_${mIdx}_${lIdx}`;
        const prog = state.bjj.progreso[key] || {};
        cTotal++; totalAll++;
        if (prog.done) { cDone++; doneAll++; }

        if (q) {
          const hay = normalizeText(curso.titulo + ' ' + mod.titulo + ' ' + clase + ' ' + (prog.notas || ''));
          if (!hay.includes(q)) return;
        }
        hasMatch = true;
        const isOpen = openLessonKey === key;

        lessonsHtml += `<div class="bjj-lesson-row">
          <div class="bjj-lesson-top">
            <input type="checkbox" ${prog.done ? 'checked' : ''} onchange="toggleBjjLesson('${key}', this.checked)" />
            <span class="bjj-lesson-name ${prog.done ? 'done' : ''}" onclick="toggleBjjLessonDetail('${key}')">${escapeHtml(clase)}</span>
            ${prog.notas ? '<span title="Tiene apuntes">📝</span>' : ''}
            ${(prog.videoFile || prog.videoUrl) ? '<span title="Vídeo vinculado">🎬</span>' : ''}
          </div>
          ${isOpen ? `<div class="bjj-lesson-detail">
            <label class="field-lbl">Detalles técnicos / Apuntes</label>
            <div class="row-gap" style="margin-bottom:8px;">
              <textarea id="bjj-note-${key}" class="input-clean" style="flex:1;" placeholder="Grips, posición de cadera, errores a evitar..." onchange="saveBjjLessonField('${key}','notas',this.value)">${escapeHtml(prog.notas || '')}</textarea>
              <button class="btn btn-soft btn-sm" onclick="startVoiceDictation('bjj-note-${key}')">🎤</button>
            </div>

            <div class="grid-2" style="margin-bottom:8px;">
              <div>
                <label class="field-lbl">Nombre archivo vídeo local</label>
                <input type="text" class="input-clean" value="${escapeHtml(prog.videoFile || '')}" placeholder="ej. 04_arm_drag.mp4" onchange="saveBjjLessonField('${key}','videoFile',this.value)" />
              </div>
              <div>
                <label class="field-lbl">Enlace externo (opcional)</label>
                <input type="url" class="input-clean" value="${escapeHtml(prog.videoUrl || '')}" placeholder="https://..." onchange="saveBjjLessonField('${key}','videoUrl',this.value)" />
              </div>
            </div>

            <div class="row-gap">
              <label class="btn btn-dark btn-sm" style="cursor:pointer;">
                📂 Abrir vídeo local
                <input type="file" accept="video/*" style="display:none;" onchange="playPickedLocalVideo(event,'${key}','${escapeHtml(clase)}')" />
              </label>
              ${prog.videoFile ? `<button class="btn btn-soft btn-sm" onclick="playLocalVideoFromFolder('${escapeHtml(prog.videoFile)}','${escapeHtml(clase)}')">▶ Desde Carpeta PC</button>` : ''}
              ${prog.videoUrl ? `<a class="btn btn-soft btn-sm" href="${escapeHtml(prog.videoUrl)}" target="_blank" rel="noopener">🌐 Abrir URL</a>` : ''}
              <button class="btn btn-success btn-sm" onclick="logBjjTechniqueToday('${escapeHtml(clase)}','Niño de Rivera · ${escapeHtml(curso.titulo)}')">⚡ Practicado hoy</button>
            </div>
          </div>` : ''}
        </div>`;
      });

      if (lessonsHtml) {
        modHtml += `<div class="bjj-module-title">${escapeHtml(mod.titulo)}</div>${lessonsHtml}`;
      }
    });

    if (q && !hasMatch) return '';
    const pct = cTotal ? Math.round((cDone / cTotal) * 100) : 0;
    const expanded = q ? true : (openCourseId === curso.id);

    return `<div class="bjj-course-card">
      <div class="bjj-course-head" onclick="toggleBjjCourse('${curso.id}')">
        <div style="flex:1;">
          <strong>${escapeHtml(curso.titulo)}</strong>
          <div class="text-muted">${cDone} / ${cTotal} clases (${pct}%)</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <span>${expanded ? '▲' : '▼'}</span>
      </div>
      ${expanded ? modHtml : ''}
    </div>`;
  }).join('');

  const gPct = totalAll ? Math.round((doneAll / totalAll) * 100) : 0;
  document.getElementById('bjj-global-progress-txt').textContent = `${doneAll} / ${totalAll} clases completadas (${gPct}%)`;
  document.getElementById('bjj-global-progress-fill').style.width = `${gPct}%`;
  document.getElementById('bjj-cursos-container').innerHTML = html || `<div class="empty-state"><strong>Sin coincidencias en los cursos</strong></div>`;
}

function toggleBjjCourse(cid) {
  openCourseId = (openCourseId === cid) ? '' : cid;
  renderBjjCursos();
}
function toggleBjjLessonDetail(key) {
  openLessonKey = (openLessonKey === key) ? '' : key;
  renderBjjCursos();
}
function toggleBjjLesson(key, checked) {
  if (!state.bjj.progreso[key]) state.bjj.progreso[key] = {};
  state.bjj.progreso[key].done = checked;
  saveState();
  renderBjjCursos();
}
function saveBjjLessonField(key, field, val) {
  if (!state.bjj.progreso[key]) state.bjj.progreso[key] = {};
  state.bjj.progreso[key][field] = val.trim();
  saveState();
}

function addCustomBjjLessonPrompt() {
  const titulo = prompt('Nombre de la nueva clase o técnica para añadir al curso activo:');
  if (!titulo || !titulo.trim()) return;
  const targetCourse = state.bjj.cursos.find(c => c.id === openCourseId) || state.bjj.cursos[0];
  let customMod = targetCourse.modulos.find(m => m.titulo === 'Clases añadidas por mí');
  if (!customMod) {
    customMod = { titulo: 'Clases añadidas por mí', clases: [] };
    targetCourse.modulos.push(customMod);
  }
  customMod.clases.push(titulo.trim());
  openCourseId = targetCourse.id;
  saveState();
  renderBjjCursos();
  showToast('✅ Clase añadida al temario');
}

function logBjjTechniqueToday(nombre, fuente) {
  addDailyLog({
    disciplina: 'BJJ',
    subtipo: fuente,
    titulo: `BJJ · ${nombre}`,
    duracionMin: 15,
    notas: `Repaso / drill técnico (${fuente})`
  });
  showToast(`🥋 "${nombre}" enviado al Contador Diario`);
}

// --- ZFIGHT DÉNIA (MÁXIMO GARCÍA) ---
function addZfightItem() {
  const titulo = document.getElementById('zf-titulo').value.trim();
  if (!titulo) { showToast('Escribe el nombre de la técnica'); return; }
  state.bjj.zfight.unshift({
    id: uid('zf'),
    titulo,
    posicion: document.getElementById('zf-posicion').value,
    fecha: document.getElementById('zf-fecha').value || todayStr(),
    videoRef: document.getElementById('zf-video-ref').value.trim(),
    notas: document.getElementById('zf-notas').value.trim()
  });
  document.getElementById('zf-titulo').value = '';
  document.getElementById('zf-video-ref').value = '';
  document.getElementById('zf-notas').value = '';
  saveState();
  renderZfightList();
  showToast('✅ Técnica de Zfight Dénia guardada');
}

function renderZfightList() {
  const q = normalizeText(document.getElementById('bjj-global-search')?.value || '');
  const list = state.bjj.zfight.filter(x => !q || normalizeText(x.titulo + ' ' + x.posicion + ' ' + x.notas).includes(q));
  const box = document.getElementById('zfight-list');
  if (!list.length) {
    box.innerHTML = `<div class="empty-state"><strong>Aún no hay técnicas de Zfight Dénia</strong>Añade aquí los vídeos y detalles de clase de Máximo García.</div>`;
    return;
  }
  box.innerHTML = list.map(it => {
    const isUrl = /^https?:\/\//i.test(it.videoRef || '');
    return `<div class="card">
      <div class="row-between" style="margin-bottom:4px;">
        <strong>${escapeHtml(it.titulo)}</strong>
        <span class="badge">${escapeHtml(it.posicion)}</span>
      </div>
      <div class="text-muted" style="margin-bottom:6px;">Zfight Dénia · Máximo García · ${escapeHtml(it.fecha)}</div>
      ${it.notas ? `<p style="margin:0 0 8px;font-size:0.9rem;white-space:pre-wrap;">${escapeHtml(it.notas)}</p>` : ''}
      <div class="row-gap">
        <label class="btn btn-dark btn-sm" style="cursor:pointer;">
          📂 Vídeo local
          <input type="file" accept="video/*" style="display:none;" onchange="playPickedLocalVideo(event,null,'${escapeHtml(it.titulo)}')" />
        </label>
        ${it.videoRef && !isUrl ? `<button class="btn btn-soft btn-sm" onclick="playLocalVideoFromFolder('${escapeHtml(it.videoRef)}','${escapeHtml(it.titulo)}')">▶ Carpeta PC</button>` : ''}
        ${isUrl ? `<a class="btn btn-soft btn-sm" href="${escapeHtml(it.videoRef)}" target="_blank" rel="noopener">▶ Abrir vídeo</a>` : ''}
        <button class="btn btn-success btn-sm" onclick="logBjjTechniqueToday('${escapeHtml(it.titulo)}','Zfight Dénia · Máximo García')">⚡ Practicado</button>
        <button class="btn-trash-sm" onclick="deleteZfightItem('${it.id}')">🗑</button>
      </div>
    </div>`;
  }).join('');
}

function deleteZfightItem(id) {
  state.bjj.zfight = state.bjj.zfight.filter(x => x.id !== id);
  saveState();
  renderZfightList();
}

// --- REELS INSTAGRAM / CLIPS ---
function addReelItem() {
  const titulo = document.getElementById('reel-titulo').value.trim();
  const url = document.getElementById('reel-url').value.trim();
  if (!titulo) { showToast('Escribe un título para el Reel'); return; }
  state.bjj.reels.unshift({
    id: uid('reel'),
    titulo,
    tag: document.getElementById('reel-tag').value.trim() || 'General',
    url,
    notas: document.getElementById('reel-notas').value.trim()
  });
  document.getElementById('reel-titulo').value = '';
  document.getElementById('reel-tag').value = '';
  document.getElementById('reel-url').value = '';
  document.getElementById('reel-notas').value = '';
  saveState();
  renderReelsList();
  showToast('📱 Reel guardado');
}

function renderReelsList() {
  const q = normalizeText(document.getElementById('bjj-global-search')?.value || '');
  const list = state.bjj.reels.filter(x => !q || normalizeText(x.titulo + ' ' + x.tag + ' ' + x.notas).includes(q));
  const box = document.getElementById('reels-list');
  if (!list.length) {
    box.innerHTML = `<div class="empty-state"><strong>Sin Reels guardados</strong>Pega enlaces de Instagram con etiquetas para no perder tus técnicas favoritas.</div>`;
    return;
  }
  box.innerHTML = list.map(r => `<div class="card">
    <div class="row-between" style="margin-bottom:4px;">
      <strong>${escapeHtml(r.titulo)}</strong>
      <span class="badge badge-purple">#${escapeHtml(r.tag)}</span>
    </div>
    ${r.notas ? `<p style="margin:4px 0 8px;font-size:0.88rem;">${escapeHtml(r.notas)}</p>` : ''}
    <div class="row-gap">
      ${r.url ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">📱 Abrir Reel</a>` : ''}
      <button class="btn btn-success btn-sm" onclick="logBjjTechniqueToday('${escapeHtml(r.titulo)}','Reel Instagram')">⚡ Practicado</button>
      <button class="btn-trash-sm" onclick="deleteReelItem('${r.id}')">🗑</button>
    </div>
  </div>`).join('');
}

function deleteReelItem(id) {
  state.bjj.reels = state.bjj.reels.filter(x => x.id !== id);
  saveState();
  renderReelsList();
}

// --- DIARIO DE CLASES BJJ (ASISTENCIA ZFIGHT DÉNIA) ---
function saveBjjDiaryEntry() {
  const fecha = document.getElementById('bjj-d-fecha').value || todayStr();
  const tipo = document.getElementById('bjj-d-tipo').value;
  const duracionMin = Number(document.getElementById('bjj-d-min').value || 90);
  const posicion = document.getElementById('bjj-d-posicion').value.trim();
  const vinculo = document.getElementById('bjj-d-vinculo').value.trim();
  const notas = document.getElementById('bjj-d-notas').value.trim();
  const hora = nowTimeStr();

  state.bjj.diario.unshift({ id: uid('bjj_d'), fecha, hora, tipo, duracionMin, posicion, vinculo, notas });
  addDailyLog({
    fecha, hora,
    disciplina: 'BJJ',
    subtipo: `Clase Zfight Dénia · ${tipo}`,
    titulo: `Clase BJJ (${tipo})${posicion ? ' · ' + posicion : ''}`,
    duracionMin,
    duracionSeg: duracionMin * 60,
    notas: [vinculo ? `Ref: ${vinculo}` : '', notas].filter(Boolean).join('\n')
  });

  document.getElementById('bjj-d-posicion').value = '';
  document.getElementById('bjj-d-vinculo').value = '';
  document.getElementById('bjj-d-notas').value = '';
  saveState();
  renderBjjDiary();
  showToast('✅ Asistencia a clase registrada y sumada al Contador Diario');
}

function renderBjjDiary() {
  const dIn = document.getElementById('bjj-d-fecha');
  if (dIn && !dIn.value) dIn.value = todayStr();
  const zfIn = document.getElementById('zf-fecha');
  if (zfIn && !zfIn.value) zfIn.value = todayStr();

  const now = new Date();
  const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const curYear = String(now.getFullYear());
  const mesCount = state.bjj.diario.filter(d => (d.fecha || '').startsWith(curMonth)).length;
  const anoCount = state.bjj.diario.filter(d => (d.fecha || '').startsWith(curYear)).length;
  document.getElementById('bjj-attendance-summary').textContent = `Este mes: ${mesCount} clases · Este año: ${anoCount} clases (Total: ${state.bjj.diario.length})`;

  const q = normalizeText(document.getElementById('bjj-global-search')?.value || '');
  const list = state.bjj.diario.filter(d => !q || normalizeText(d.tipo + ' ' + d.posicion + ' ' + d.vinculo + ' ' + d.notas).includes(q));
  const box = document.getElementById('bjj-diary-list');
  if (!list.length) {
    box.innerHTML = `<div class="empty-state"><strong>Sin clases apuntadas aún</strong>Marca "✅ Fui a clase hoy" al salir del tatami para recordar siempre lo aprendido.</div>`;
    return;
  }
  box.innerHTML = list.map(d => `<div class="card">
    <div class="row-between" style="margin-bottom:4px;">
      <strong>📅 ${escapeHtml(d.fecha)} · ${escapeHtml(d.hora || '')}</strong>
      <span class="badge badge-green">${escapeHtml(d.tipo)} · ${d.duracionMin}m</span>
    </div>
    ${d.posicion ? `<div style="font-weight:700;margin-bottom:4px;">🎯 ${escapeHtml(d.posicion)}</div>` : ''}
    ${d.vinculo ? `<div class="text-muted" style="margin-bottom:4px;">🔗 Ref: ${escapeHtml(d.vinculo)}</div>` : ''}
    ${d.notas ? `<p style="margin:4px 0 8px;font-size:0.9rem;white-space:pre-wrap;">${escapeHtml(d.notas)}</p>` : ''}
    <button class="btn-trash-sm" onclick="deleteBjjDiary('${d.id}')">🗑 Borrar</button>
  </div>`).join('');
}

function deleteBjjDiary(id) {
  state.bjj.diario = state.bjj.diario.filter(x => x.id !== id);
  saveState();
  renderBjjDiary();
}

// ============================================================================
// 5A. RESPIRACIÓN (CALMA, FOCO / ESTUDIO, ENERGÍA)
// ============================================================================
let activeRespCat = 'calma';
let activeRespId = 'resp_diafragmatica';
let breathInterval = null;
let breathRunning = false;
let breathStartTs = 0;
let breathCyclesDone = 0;
let breathPhaseIdx = 0;
let breathSecLeft = 0;
let breathNostril = 'Izquierda';
let wimHofStage = 'idle';
let wimHofCount = 0;
let wimHofRound = 1;
let wimHofHoldTimes = [];

function selectRespCategory(cat) {
  stopBreathSession(false);
  activeRespCat = cat;
  const first = RESPIRACION_CATALOGO.find(r => r.categoria === cat);
  if (first) activeRespId = first.id;
  renderRespiracionView();
}

function selectRespTech(id) {
  stopBreathSession(false);
  activeRespId = id;
  renderRespiracionView();
}

function renderRespiracionView() {
  const catMap = { calma: '🌿 Calma', foco: '🎯 Foco / Estudio', energia: '⚡ Energía' };
  document.getElementById('resp-cat-chips').innerHTML = Object.entries(catMap).map(([k, lbl]) =>
    `<button class="chip ${activeRespCat === k ? 'active' : ''}" onclick="selectRespCategory('${k}')">${lbl}</button>`
  ).join('');

  const techs = RESPIRACION_CATALOGO.filter(r => r.categoria === activeRespCat);
  document.getElementById('resp-tech-list').innerHTML = techs.map(t =>
    `<button class="chip ${activeRespId === t.id ? 'active' : ''}" onclick="selectRespTech('${t.id}')">${escapeHtml(t.nombre)}</button>`
  ).join('');

  const tech = RESPIRACION_CATALOGO.find(r => r.id === activeRespId) || techs[0];
  if (!tech) return;

  document.getElementById('resp-active-title').textContent = tech.nombre;
  document.getElementById('resp-active-sub').textContent = tech.subtitulo;
  document.getElementById('resp-cat-badge').textContent = activeRespCat.toUpperCase();
  document.getElementById('resp-info-body').innerHTML = `
    <p><strong>Qué hace:</strong> ${escapeHtml(tech.queHace)}</p>
    <p><strong>Por qué se hace:</strong> ${escapeHtml(tech.porQue)}</p>
    <p><strong>Qué mejora:</strong> ${escapeHtml(tech.queMejora)}</p>
  `;

  const ctrl = document.getElementById('resp-controls-grid');
  if (tech.tipoMotor === 'rapida') {
    ctrl.innerHTML = `
      <div><label class="field-lbl">Bombeos</label><input type="number" id="rc-bombeos" class="input-clean" value="${tech.bombeos}" min="10" max="80" /></div>
      <div><label class="field-lbl">Rondas</label><input type="number" id="rc-rondas" class="input-clean" value="${tech.rondas}" min="1" max="8" /></div>
      <div><label class="field-lbl">Pausa (s)</label><input type="number" id="rc-pausa" class="input-clean" value="${tech.pausaSeg}" min="5" max="90" /></div>
    `;
  } else if (tech.tipoMotor === 'wimhof') {
    ctrl.innerHTML = `
      <div><label class="field-lbl">Respiraciones</label><input type="number" id="rc-bombeos" class="input-clean" value="${tech.bombeos}" min="15" max="50" /></div>
      <div><label class="field-lbl">Rondas</label><input type="number" id="rc-rondas" class="input-clean" value="${tech.rondas}" min="1" max="6" /></div>
      <div><label class="field-lbl">Recup. (s)</label><input type="number" id="rc-recup" class="input-clean" value="${tech.recuperacionSeg}" min="10" max="30" /></div>
    `;
  } else {
    ctrl.innerHTML = `
      <div><label class="field-lbl">${tech.tipoMotor === 'suspiro' ? '1ª Inhala (s)' : 'Inhalar (s)'}</label><input type="number" id="rc-in" class="input-clean" value="${tech.inhalar}" min="1" max="15" /></div>
      <div><label class="field-lbl">${tech.tipoMotor === 'suspiro' ? '2ª Inhala (s)' : 'Mantener (s)'}</label><input type="number" id="rc-h1" class="input-clean" value="${tech.mantener1}" min="0" max="20" /></div>
      <div><label class="field-lbl">Exhalar (s)</label><input type="number" id="rc-ex" class="input-clean" value="${tech.exhalar}" min="1" max="20" /></div>
      <div><label class="field-lbl">Vacío (s)</label><input type="number" id="rc-h2" class="input-clean" value="${tech.mantener2}" min="0" max="15" /></div>
      <div><label class="field-lbl">Ciclos</label><input type="number" id="rc-ciclos" class="input-clean" value="${tech.ciclos}" min="1" max="60" /></div>
    `;
  }
  document.getElementById('resp-wimhof-next').style.display = tech.tipoMotor === 'wimhof' ? 'inline-flex' : 'none';
}

function getBreathPhases(tech) {
  const i = Number(document.getElementById('rc-in')?.value ?? tech.inhalar);
  const h1 = Number(document.getElementById('rc-h1')?.value ?? tech.mantener1);
  const e = Number(document.getElementById('rc-ex')?.value ?? tech.exhalar);
  const h2 = Number(document.getElementById('rc-h2')?.value ?? tech.mantener2);

  if (tech.tipoMotor === 'suspiro') {
    return [
      { label: 'INHALA PROFUNDO', cue: 'Por la nariz (llena 80%)', sec: i, cls: 'expand' },
      { label: '2ª INHALA CORTA', cue: 'Toque extra nasal', sec: Math.max(1, h1), cls: 'expand' },
      { label: 'EXHALA LARGO', cue: 'Suave por la boca', sec: e, cls: 'contract' }
    ];
  }
  const arr = [];
  if (i > 0) arr.push({ label: 'INHALA', cue: tech.tipoMotor === 'alterna' ? 'Fosa ' + breathNostril : 'Suave por la nariz', sec: i, cls: 'expand' });
  if (h1 > 0) arr.push({ label: 'MANTÉN', cue: 'Sin tensión', sec: h1, cls: 'hold' });
  if (e > 0) arr.push({ label: tech.tipoMotor === 'abeja' ? 'ZUMBIDO (MMMM)' : 'EXHALA', cue: tech.tipoMotor === 'abeja' ? 'Labios cerrados vibrando' : (tech.tipoMotor === 'alterna' ? 'Cambia de fosa nasal' : 'Lento y continuo'), sec: e, cls: 'contract' });
  if (h2 > 0) arr.push({ label: 'VACÍO', cue: 'Pausa relajada', sec: h2, cls: 'hold' });
  return arr;
}

function toggleBreathSession() {
  const tech = RESPIRACION_CATALOGO.find(r => r.id === activeRespId);
  if (!tech) return;

  if (breathRunning) {
    clearInterval(breathInterval);
    breathInterval = null;
    breathRunning = false;
    document.getElementById('resp-start-btn').textContent = '▶ Reanudar';
    return;
  }

  breathRunning = true;
  if (!breathStartTs) breathStartTs = Date.now();
  document.getElementById('resp-start-btn').textContent = '⏸ Pausar';
  soundStartWork();

  if (tech.tipoMotor === 'wimhof') {
    startWimHofEngine(tech);
    return;
  }
  if (tech.tipoMotor === 'rapida') {
    startRapidBreathEngine(tech);
    return;
  }

  const targetCycles = Number(document.getElementById('rc-ciclos')?.value || tech.ciclos);
  let phases = getBreathPhases(tech);
  if (breathSecLeft <= 0) {
    breathPhaseIdx = 0;
    breathSecLeft = phases[0].sec;
  }
  paintBreathOrb(phases[breathPhaseIdx], breathSecLeft, `Ciclo ${breathCyclesDone + 1} / ${targetCycles}`);

  breathInterval = setInterval(() => {
    breathSecLeft--;
    if (breathSecLeft <= 0) {
      breathPhaseIdx++;
      if (breathPhaseIdx >= phases.length) {
        breathCyclesDone++;
        if (tech.tipoMotor === 'alterna') {
          breathNostril = (breathNostril === 'Izquierda') ? 'Derecha' : 'Izquierda';
          phases = getBreathPhases(tech);
        }
        if (breathCyclesDone >= targetCycles) {
          soundFinish();
          stopBreathSession(true);
          return;
        }
        breathPhaseIdx = 0;
      }
      breathSecLeft = phases[breathPhaseIdx].sec;
      playTone(breathPhaseIdx === 0 ? 520 : 420, 0.08, 'sine', 0, 0.15);
    }
    paintBreathOrb(phases[breathPhaseIdx], breathSecLeft, `Ciclo ${breathCyclesDone + 1} / ${targetCycles}`);
  }, 1000);
}

function startRapidBreathEngine(tech) {
  const targetPumps = Number(document.getElementById('rc-bombeos')?.value || tech.bombeos);
  const targetRounds = Number(document.getElementById('rc-rondas')?.value || tech.rondas);
  const pauseSec = Number(document.getElementById('rc-pausa')?.value || tech.pausaSeg);
  let pump = 0, round = 1, inPause = false, pLeft = pauseSec;

  breathInterval = setInterval(() => {
    if (!inPause) {
      pump++;
      playTone(620, 0.06, 'triangle', 0, 0.18);
      paintBreathOrb({ label: tech.id === 'resp_kapalabhati' ? 'EXHALA SECO' : 'BOMBEO FUEGO', cue: `Ronda ${round}/${targetRounds}`, cls: 'energy' }, pump, `Bombeo ${pump} / ${targetPumps}`);
      if (pump >= targetPumps) {
        inPause = true; pLeft = pauseSec;
        soundStartRest();
      }
    } else {
      pLeft--;
      paintBreathOrb({ label: 'PAUSA', cue: 'Respira normal', cls: 'contract' }, pLeft, `Ronda ${round}/${targetRounds} · Descanso`);
      if (pLeft <= 0) {
        if (round >= targetRounds) {
          soundFinish();
          breathCyclesDone = targetRounds;
          stopBreathSession(true);
          return;
        }
        round++; pump = 0; inPause = false;
        soundStartWork();
      }
    }
  }, tech.ritmoMs || 700);
}

function startWimHofEngine(tech) {
  const targetBreaths = Number(document.getElementById('rc-bombeos')?.value || 30);
  const targetRounds = Number(document.getElementById('rc-rondas')?.value || 3);
  if (wimHofStage === 'idle') {
    wimHofStage = 'breaths'; wimHofCount = 0; wimHofRound = 1; wimHofHoldTimes = [];
  }
  breathInterval = setInterval(() => {
    if (wimHofStage === 'breaths') {
      wimHofCount++;
      playTone(540, 0.08, 'sine', 0, 0.16);
      paintBreathOrb({ label: 'RESPIRA PROFUNDO', cue: 'Llena y suelta sin forzar', cls: 'energy' }, wimHofCount, `Ronda ${wimHofRound}/${targetRounds} · ${wimHofCount}/${targetBreaths}`);
      if (wimHofCount >= targetBreaths) {
        wimHofStage = 'hold'; wimHofCount = 0;
        soundStartRest();
      }
    } else if (wimHofStage === 'hold') {
      wimHofCount++;
      paintBreathOrb({ label: 'RETENCIÓN VACÍO', cue: 'Pulsa ⏭ al necesitar aire', cls: 'hold' }, fmtMMSS(wimHofCount), `Ronda ${wimHofRound}/${targetRounds} · Cronómetro`);
    } else if (wimHofStage === 'recovery') {
      wimHofCount--;
      paintBreathOrb({ label: 'RECUPERACIÓN', cue: 'Inhala hondo y aguanta', cls: 'expand' }, wimHofCount, `Ronda ${wimHofRound}/${targetRounds} · 15s`);
      if (wimHofCount <= 0) {
        if (wimHofRound >= targetRounds) {
          soundFinish();
          breathCyclesDone = targetRounds;
          stopBreathSession(true);
          return;
        }
        wimHofRound++; wimHofStage = 'breaths'; wimHofCount = 0;
        soundStartWork();
      }
    }
  }, wimHofStage === 'breaths' ? 1400 : 1000);
}

function wimHofNextStep() {
  if (!breathRunning) return;
  const recSec = Number(document.getElementById('rc-recup')?.value || 15);
  clearInterval(breathInterval);
  if (wimHofStage === 'breaths') {
    wimHofStage = 'hold'; wimHofCount = 0;
  } else if (wimHofStage === 'hold') {
    wimHofHoldTimes.push(fmtMMSS(wimHofCount));
    wimHofStage = 'recovery'; wimHofCount = recSec;
    soundStartWork();
  } else {
    wimHofCount = 1;
  }
  const tech = RESPIRACION_CATALOGO.find(r => r.id === activeRespId);
  startWimHofEngine(tech);
}

function paintBreathOrb(phase, mainVal, progTxt) {
  const orb = document.getElementById('breath-orb');
  orb.className = 'breath-orb ' + (phase.cls || '');
  document.getElementById('breath-phase-txt').textContent = phase.label;
  document.getElementById('breath-sec-txt').textContent = mainVal;
  document.getElementById('breath-cue-sub').textContent = phase.cue || '';
  document.getElementById('breath-progress-txt').textContent = progTxt || '';
}

function stopBreathSession(saveLog) {
  clearInterval(breathInterval);
  breathInterval = null;
  const elapsedSec = breathStartTs ? Math.max(10, Math.round((Date.now() - breathStartTs) / 1000)) : 0;
  const tech = RESPIRACION_CATALOGO.find(r => r.id === activeRespId);

  if (saveLog && tech) {
    const durSec = elapsedSec || 120;
    const catName = activeRespCat === 'calma' ? 'Calma' : (activeRespCat === 'foco' ? 'Foco / Estudio' : 'Energía');
    const ritmoExtra = tech.tipoMotor === 'wimhof'
      ? `Rondas: ${wimHofRound}${wimHofHoldTimes.length ? ' · Retenciones: ' + wimHofHoldTimes.join(', ') : ''}`
      : (tech.tipoMotor === 'rapida'
        ? `Rondas completadas: ${breathCyclesDone || 1}`
        : `Ritmo: ${document.getElementById('rc-in')?.value || tech.inhalar}-${document.getElementById('rc-h1')?.value || tech.mantener1}-${document.getElementById('rc-ex')?.value || tech.exhalar}-${document.getElementById('rc-h2')?.value || tech.mantener2} · Ciclos: ${breathCyclesDone || 'manual'}`);
    addDailyLog({
      disciplina: 'Respiración',
      subtipo: `${catName} · ${tech.nombre}`,
      titulo: `Respiración · ${tech.nombre}`,
      duracionSeg: durSec,
      duracionMin: Math.max(1, Math.round(durSec / 60)),
      notas: ritmoExtra,
      extra: { Categoría: catName, Técnica: tech.nombre, Detalle: ritmoExtra }
    });
    showToast(`🌬️ "${tech.nombre}" guardado con hora exacta`);
  }

  breathRunning = false;
  breathStartTs = 0;
  breathCyclesDone = 0;
  breathSecLeft = 0;
  wimHofStage = 'idle';
  document.getElementById('resp-start-btn').textContent = '▶ Iniciar sesión';
  paintBreathOrb({ label: 'Listo', cue: 'Pulsa Iniciar', cls: '' }, '--', 'Ciclo 0 / 0');
}

// ============================================================================
// 5B. APNEA (FASE PREPARACIÓN 2 MIN DIAFRAGMÁTICA + TABLAS CO2 Y O2)
// ============================================================================
let apneaInterval = null;
let apneaRunning = false;
let apneaSteps = [];
let apneaStepIdx = 0;
let apneaSecLeft = 0;
let apneaStartTs = 0;

function updateApneaPrepRule() {
  const val = document.getElementById('apnea-prep-rhythm').value;
  const el = document.getElementById('apnea-tension-rule');
  if (val === '4-8') {
    el.textContent = '✅ Ritmo 4-8 activado (exhalación larga) para soltar tensión y bajar pulsaciones.';
  } else {
    el.textContent = '💡 Regla clara: si notas tensión o pulsaciones altas, cambia el ritmo a 4-8 para relajar antes de las apneas.';
  }
}

function buildApneaTable() {
  const mode = document.getElementById('apnea-mode').value;
  const pb = Math.max(20, Number(document.getElementById('apnea-pb').value || 90));
  const rounds = Math.max(3, Number(document.getElementById('apnea-rounds').value || 6));
  const pct = Math.max(30, Math.min(85, Number(document.getElementById('apnea-pct').value || 50)));
  const includePrep = document.getElementById('apnea-include-prep').checked;
  const prepRhythm = document.getElementById('apnea-prep-rhythm').value;

  const steps = [];
  if (includePrep) {
    steps.push({ type: 'prep', label: `PREPARACIÓN DIAFRAGMÁTICA (${prepRhythm})`, sec: 120, rhythm: prepRhythm });
  }

  if (mode === 'CO2') {
    const fixedHold = Math.max(15, Math.round(pb * (pct / 100)));
    for (let r = 1; r <= rounds; r++) {
      const restSec = Math.max(15, 120 - (r - 1) * Math.round(105 / Math.max(1, rounds - 1)));
      steps.push({ type: 'rest', label: `Ronda ${r}/${rounds} · DESCANSO (${restSec}s)`, sec: restSec });
      steps.push({ type: 'hold', label: `Ronda ${r}/${rounds} · APNEA FIJA CO₂ (${fixedHold}s)`, sec: fixedHold });
    }
  } else {
    const fixedRest = 90;
    const startHold = Math.max(15, Math.round(pb * 0.40));
    const endHold = Math.max(startHold + 10, Math.round(pb * (Math.max(pct, 65) / 100)));
    for (let r = 1; r <= rounds; r++) {
      const holdSec = Math.round(startHold + ((endHold - startHold) * (r - 1)) / Math.max(1, rounds - 1));
      steps.push({ type: 'rest', label: `Ronda ${r}/${rounds} · DESCANSO FIJO (${fixedRest}s)`, sec: fixedRest });
      steps.push({ type: 'hold', label: `Ronda ${r}/${rounds} · APNEA O₂ (${holdSec}s)`, sec: holdSec });
    }
  }
  return steps;
}

function renderApneaPreview() {
  document.getElementById('apnea-guide-body').innerHTML = `
    <p><strong>Beneficios de la respiración diafragmática (2 min):</strong> ${escapeHtml(APNEA_GUIA.diafragmatica)}</p>
    <p><strong>Diferencia CO₂ vs O₂:</strong> ${escapeHtml(APNEA_GUIA.diferencia)}</p>
    <p><strong>Guía de ajuste según tolerancia:</strong> ${escapeHtml(APNEA_GUIA.ajuste)}</p>
    <p><strong>Seguridad:</strong> ${escapeHtml(APNEA_GUIA.seguridad)}</p>
  `;
  const steps = buildApneaTable();
  const holds = steps.filter(s => s.type === 'hold').map(s => fmtMMSS(s.sec));
  const rests = steps.filter(s => s.type === 'rest').map(s => fmtMMSS(s.sec));
  const mode = document.getElementById('apnea-mode').value;
  document.getElementById('apnea-table-preview').innerHTML = `
    <strong>Vista previa Tabla ${mode}:</strong><br>
    ${steps[0]?.type === 'prep' ? `1) Prep. diafragmática: <strong>2:00 min (${steps[0].rhythm})</strong><br>` : ''}
    2) Descansos: <strong>${rests.join(' → ')}</strong><br>
    3) Apneas: <strong>${holds.join(' → ')}</strong>
  `;
  if (!apneaRunning) {
    document.getElementById('apnea-timer-display').textContent = fmtMMSS(steps[0]?.sec || 120);
  }
}

function toggleApneaSession() {
  if (apneaRunning) {
    clearInterval(apneaInterval);
    apneaInterval = null;
    apneaRunning = false;
    document.getElementById('apnea-start-btn').textContent = '▶ Reanudar';
    return;
  }
  if (!apneaSteps.length) {
    apneaSteps = buildApneaTable();
    apneaStepIdx = 0;
    apneaSecLeft = apneaSteps[0].sec;
    apneaStartTs = Date.now();
  }
  apneaRunning = true;
  document.getElementById('apnea-start-btn').textContent = '⏸ Pausar';
  soundStartWork();
  paintApneaUi();

  apneaInterval = setInterval(() => {
    apneaSecLeft--;
    if (apneaSecLeft > 0 && apneaSecLeft <= 3) soundCountdownTick();
    if (apneaSecLeft <= 0) {
      apneaStepIdx++;
      if (apneaStepIdx >= apneaSteps.length) {
        soundFinish();
        stopApneaSession(true);
        return;
      }
      apneaSecLeft = apneaSteps[apneaStepIdx].sec;
      if (apneaSteps[apneaStepIdx].type === 'hold') soundStartWork();
      else soundStartRest();
    }
    paintApneaUi();
  }, 1000);
}

function paintApneaUi() {
  const step = apneaSteps[apneaStepIdx];
  if (!step) return;
  const ban = document.getElementById('apnea-phase-banner');
  ban.className = 'phase-banner ' + (step.type === 'hold' ? 'phase-hold' : (step.type === 'rest' ? 'phase-rest' : 'phase-prep'));
  ban.textContent = step.label;
  document.getElementById('apnea-timer-display').textContent = fmtMMSS(apneaSecLeft);

  if (step.type === 'prep') {
    const [inS, exS] = step.rhythm.split('-').map(Number);
    const cyclePos = (120 - apneaSecLeft) % (inS + exS);
    const cue = cyclePos < inS ? `INHALA suave (${inS}s)` : `EXHALA lento (${exS}s)`;
    document.getElementById('apnea-sub-info').textContent = `Guía diafragmática ${step.rhythm}: ${cue}`;
  } else {
    document.getElementById('apnea-sub-info').textContent = `Paso ${apneaStepIdx + 1} de ${apneaSteps.length}`;
  }
}

function stopApneaSession(saveLog) {
  clearInterval(apneaInterval);
  apneaInterval = null;
  const elapsedSec = apneaStartTs ? Math.max(15, Math.round((Date.now() - apneaStartTs) / 1000)) : 0;
  if (saveLog) {
    const mode = document.getElementById('apnea-mode').value;
    const pb = document.getElementById('apnea-pb').value;
    const prep = document.getElementById('apnea-prep-rhythm').value;
    const maxHold = Math.max(...(apneaSteps.length ? apneaSteps : buildApneaTable()).filter(s => s.type === 'hold').map(s => s.sec));
    addDailyLog({
      disciplina: 'Apnea',
      subtipo: `Tabla ${mode} (PB ${pb}s)`,
      titulo: `Apnea · Tabla ${mode}`,
      duracionSeg: elapsedSec || 300,
      duracionMin: Math.max(1, Math.round((elapsedSec || 300) / 60)),
      notas: `Prep. diafragmática: ${prep} · Apnea máx. tabla: ${fmtMMSS(maxHold)}`,
      extra: { Modo: `Tabla ${mode}`, 'PB configurada': `${pb}s`, 'Ritmo preparación': prep }
    });
    showToast(`🫁 Tabla Apnea ${mode} guardada con hora exacta`);
  }
  apneaRunning = false;
  apneaSteps = [];
  apneaStepIdx = 0;
  apneaStartTs = 0;
  document.getElementById('apnea-start-btn').textContent = '▶ Iniciar Tabla';
  document.getElementById('apnea-phase-banner').className = 'phase-banner phase-prep';
  document.getElementById('apnea-phase-banner').textContent = 'Listo · Empieza con 2 min diafragmática';
  document.getElementById('apnea-sub-info').textContent = '';
  renderApneaPreview();
}

// ============================================================================
// 5C. ESTUDIO (POMODORO, 50/10, 90/20 + ACTIVE RECALL + DESCANSOS INTELIGENTES)
// ============================================================================
let studyInterval = null;
let studyRunning = false;
let studyMode = 'work';
let studySecLeft = 25 * 60;
let studyRecallStars = 4;

function setStudyPreset(workMin, breakMin, btnEl) {
  document.getElementById('study-work-min').value = workMin;
  document.getElementById('study-break-min').value = breakMin;
  if (btnEl) {
    btnEl.parentElement.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  resetStudyTimer();
}

function resetStudyTimer() {
  clearInterval(studyInterval);
  studyInterval = null;
  studyRunning = false;
  studyMode = 'work';
  const w = Math.max(1, Number(document.getElementById('study-work-min').value || 25));
  studySecLeft = w * 60;
  document.getElementById('study-timer-display').textContent = fmtMMSS(studySecLeft);
  document.getElementById('study-phase-banner').className = 'phase-banner phase-prep';
  document.getElementById('study-phase-banner').textContent = 'Bloque de Estudio listo';
  document.getElementById('study-start-btn').textContent = '▶ Iniciar Estudio';
}

function toggleStudyTimer() {
  if (studyRunning) {
    clearInterval(studyInterval);
    studyInterval = null;
    studyRunning = false;
    document.getElementById('study-start-btn').textContent = '▶ Reanudar';
    return;
  }
  studyRunning = true;
  document.getElementById('study-start-btn').textContent = '⏸ Pausar';
  soundStartWork();
  const ban = document.getElementById('study-phase-banner');
  ban.className = studyMode === 'work' ? 'phase-banner phase-work' : 'phase-banner phase-rest';
  ban.textContent = studyMode === 'work' ? '📚 FOCO PROFUNDO EN CURSO' : '☕ DESCANSO ACTIVO';

  studyInterval = setInterval(() => {
    studySecLeft--;
    document.getElementById('study-timer-display').textContent = fmtMMSS(studySecLeft);
    if (studySecLeft <= 0) {
      clearInterval(studyInterval);
      studyInterval = null;
      studyRunning = false;
      soundFinish();
      if (studyMode === 'work') {
        openActiveRecallModal();
      } else {
        showToast('🔔 Fin del descanso · ¡Listo para el siguiente bloque!');
        resetStudyTimer();
      }
    }
  }, 1000);
}

function finishStudyBlockNow() {
  clearInterval(studyInterval);
  studyInterval = null;
  studyRunning = false;
  openActiveRecallModal();
}

function openActiveRecallModal() {
  document.getElementById('ar-idea-1').value = '';
  document.getElementById('ar-idea-2').value = '';
  document.getElementById('ar-idea-3').value = '';
  setRecallStars(4);
  openModal('modal-active-recall');
}

function setRecallStars(n) {
  studyRecallStars = n;
  document.querySelectorAll('#ar-stars .star-btn').forEach((b, i) => {
    b.classList.toggle('active', i < n);
  });
}

function saveStudyBlockWithRecall(skipped) {
  const subj = document.getElementById('study-subject').value.trim() || 'Estudio General';
  const goal = document.getElementById('study-goal').value.trim();
  const workMin = Number(document.getElementById('study-work-min').value || 25);
  const ideas = skipped ? [] : [
    document.getElementById('ar-idea-1').value.trim(),
    document.getElementById('ar-idea-2').value.trim(),
    document.getElementById('ar-idea-3').value.trim()
  ].filter(Boolean);

  const recallText = ideas.length
    ? `Active Recall (${'⭐'.repeat(studyRecallStars)}):\n• ` + ideas.join('\n• ')
    : (goal ? `Objetivo: ${goal}` : 'Bloque completado');

  state.estudioHistorial.unshift({
    id: uid('est'),
    fecha: todayStr(),
    hora: nowTimeStr(),
    asignatura: subj,
    objetivo: goal,
    minutos: workMin,
    ideas,
    estrellas: skipped ? 0 : studyRecallStars
  });

  addDailyLog({
    disciplina: 'Estudio',
    subtipo: `${subj} (${workMin} min)`,
    titulo: `Estudio · ${subj}`,
    duracionMin: workMin,
    duracionSeg: workMin * 60,
    notas: recallText,
    extra: { Asignatura: subj, Objetivo: goal || '-', Retención: skipped ? 'Saltado' : `${studyRecallStars}/5 ⭐` }
  });

  closeModal('modal-active-recall');
  renderStudyHistory();

  const brk = Math.max(1, Number(document.getElementById('study-break-min').value || 5));
  studyMode = 'break';
  studySecLeft = brk * 60;
  document.getElementById('study-timer-display').textContent = fmtMMSS(studySecLeft);
  document.getElementById('study-phase-banner').className = 'phase-banner phase-rest';
  document.getElementById('study-phase-banner').textContent = `☕ Descanso (${brk} min) · Prueba Reset Foco o Píldora`;
  document.getElementById('study-start-btn').textContent = '▶ Iniciar Descanso';
  showToast('📚 Bloque de estudio + Active Recall guardado');
}

function renderStudyHistory() {
  const box = document.getElementById('study-history-list');
  if (!state.estudioHistorial.length) {
    box.innerHTML = `<div class="empty-state"><strong>Aún no hay bloques de estudio</strong>Tus sesiones Pomodoro y sus 3 ideas clave aparecerán aquí.</div>`;
    return;
  }
  box.innerHTML = state.estudioHistorial.slice(0, 12).map(s => `<div class="card">
    <div class="row-between" style="margin-bottom:4px;">
      <strong>📚 ${escapeHtml(s.asignatura)} (${s.minutos} min)</strong>
      <span class="text-muted">${escapeHtml(s.fecha)} · ${escapeHtml(s.hora)}</span>
    </div>
    ${s.estrellas ? `<div style="margin-bottom:4px;">${'⭐'.repeat(s.estrellas)}</div>` : ''}
    ${s.ideas && s.ideas.length ? `<ul style="margin:4px 0 0;padding-left:18px;font-size:0.88rem;">${s.ideas.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : `<div class="text-muted">${escapeHtml(s.objetivo || 'Sin notas')}</div>`}
  </div>`).join('');
}

function launchFocusResetFromStudy() {
  switchSubtab('mente', 'respiracion');
  selectRespCategory('foco');
  selectRespTech('resp_suspiro');
  showToast('🌬️ Suspiro Fisiológico listo para resetear la mente');
}

function logQuickPhysicalPill() {
  addDailyLog({
    disciplina: 'Movilidad',
    subtipo: 'Píldora física de descanso activo',
    titulo: 'Píldora Física (20 reps / movilidad)',
    duracionMin: 2,
    duracionSeg: 120,
    reps: 20,
    notas: 'Descanso activo entre bloques de estudio'
  });
  showToast('⚡ Píldora física sumada al Contador Diario');
}

// ============================================================================
// 5D. ANATOMÍA EN ESPAÑOL (FLASHCARDS + TARJETA EMERGENTE DESDE EJERCICIOS)
// ============================================================================
let anatRegionFilter = 'Todas';
let anatCardIdx = 0;
let anatCardFlipped = false;

function buildAnatomySvg(region) {
  const hl = {
    Cadera: '<ellipse cx="60" cy="78" rx="18" ry="11" fill="#E11D48" opacity="0.85"/>',
    Pierna: '<rect x="44" y="90" width="12" height="44" rx="6" fill="#E11D48" opacity="0.85"/><rect x="64" y="90" width="12" height="44" rx="6" fill="#E11D48" opacity="0.85"/>',
    Hombro: '<circle cx="38" cy="44" r="10" fill="#E11D48" opacity="0.85"/><circle cx="82" cy="44" r="10" fill="#E11D48" opacity="0.85"/>',
    Espalda: '<polygon points="44,42 76,42 68,74 52,74" fill="#E11D48" opacity="0.85"/>',
    Brazo: '<rect x="26" y="48" width="10" height="36" rx="5" fill="#E11D48" opacity="0.85"/><rect x="84" y="48" width="10" height="36" rx="5" fill="#E11D48" opacity="0.85"/>',
    Core: '<rect x="48" y="54" width="24" height="24" rx="6" fill="#E11D48" opacity="0.85"/>',
    Cuello: '<rect x="54" y="26" width="12" height="14" rx="5" fill="#E11D48" opacity="0.85"/>'
  };
  return `<svg viewBox="0 0 120 145" class="anat-svg-box">
    <circle cx="60" cy="17" r="11" fill="#CBD5E1"/>
    <rect x="55" y="27" width="10" height="10" fill="#CBD5E1"/>
    <rect x="38" y="37" width="44" height="44" rx="12" fill="#E2E8F0"/>
    <rect x="27" y="42" width="10" height="44" rx="5" fill="#CBD5E1"/>
    <rect x="83" y="42" width="10" height="44" rx="5" fill="#CBD5E1"/>
    <rect x="44" y="80" width="13" height="56" rx="6" fill="#CBD5E1"/>
    <rect x="63" y="80" width="13" height="56" rx="6" fill="#CBD5E1"/>
    ${hl[region] || ''}
  </svg>`;
}

function getFilteredAnatomy() {
  if (anatRegionFilter === 'Todas') return ANATOMIA_DB;
  return ANATOMIA_DB.filter(a => a.region === anatRegionFilter);
}

function renderAnatomyFlashcard() {
  const regions = ['Todas', ...new Set(ANATOMIA_DB.map(a => a.region))];
  document.getElementById('anat-region-chips').innerHTML = regions.map(r =>
    `<button class="chip ${anatRegionFilter === r ? 'active' : ''}" onclick="setAnatomyRegion('${r}')">${escapeHtml(r)}</button>`
  ).join('');

  const list = getFilteredAnatomy();
  if (anatCardIdx >= list.length) anatCardIdx = 0;
  const item = list[anatCardIdx];
  document.getElementById('anat-counter').textContent = `${anatCardIdx + 1} / ${list.length}`;

  const customPhoto = state.anatomiaFotos[item.id];
  const visual = customPhoto
    ? `<img src="${customPhoto}" style="max-height:150px;border-radius:12px;margin-bottom:8px;" />`
    : buildAnatomySvg(item.region);

  const box = document.getElementById('anat-flashcard');
  if (!anatCardFlipped) {
    box.innerHTML = `
      <span class="badge" style="margin-bottom:8px;">Músculos de: ${escapeHtml(item.region)}</span>
      ${visual}
      <h2 style="margin:4px 0 2px; font-size:1.35rem; font-weight:900;">${escapeHtml(item.nombre)}</h2>
      <div class="text-muted">${escapeHtml(item.nombreEn)}</div>
      <div class="text-muted" style="margin-top:12px; font-weight:700; color:var(--primary);">Toca la tarjeta para ver Origen, Inserción y Función</div>
    `;
  } else {
    box.innerHTML = `
      <span class="badge badge-green" style="margin-bottom:6px;">${escapeHtml(item.nombre)} (${escapeHtml(item.region)})</span>
      <div class="anat-detail-list">
        <p><strong>Origen:</strong> ${escapeHtml(item.origen)}</p>
        <p><strong>Inserción:</strong> ${escapeHtml(item.insercion)}</p>
        <p><strong>Función:</strong> ${escapeHtml(item.funcion)}</p>
      </div>
      <div class="row-gap" style="margin-top:12px;" onclick="event.stopPropagation()">
        <button class="btn btn-primary btn-sm" onclick="filterExercisesByMuscle('${escapeHtml(item.nombre)}')">🏋️ Ver ejercicios para este músculo</button>
        <label class="btn btn-soft btn-sm" style="cursor:pointer;">
          📷 Foto tarjeta
          <input type="file" accept="image/*" style="display:none;" onchange="uploadAnatomyPhoto(event,'${item.id}')" />
        </label>
      </div>
    `;
  }
}

function setAnatomyRegion(r) {
  anatRegionFilter = r;
  anatCardIdx = 0;
  anatCardFlipped = false;
  renderAnatomyFlashcard();
}
function flipAnatomyCard() {
  anatCardFlipped = !anatCardFlipped;
  renderAnatomyFlashcard();
}
function nextAnatomyCard() {
  const list = getFilteredAnatomy();
  anatCardIdx = (anatCardIdx + 1) % list.length;
  anatCardFlipped = false;
  renderAnatomyFlashcard();
}
function prevAnatomyCard() {
  const list = getFilteredAnatomy();
  anatCardIdx = (anatCardIdx - 1 + list.length) % list.length;
  anatCardFlipped = false;
  renderAnatomyFlashcard();
}

function uploadAnatomyPhoto(e, anatId) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    state.anatomiaFotos[anatId] = ev.target.result;
    saveState();
    renderAnatomyFlashcard();
    showToast('📷 Foto de tarjeta guardada');
  };
  r.readAsDataURL(f);
}

function openAnatomyByMuscleName(muscleName) {
  const q = normalizeText(muscleName);
  const found = ANATOMIA_DB.find(a =>
    normalizeText(a.nombre).includes(q) ||
    q.includes(normalizeText(a.nombre)) ||
    (a.palabrasClave || []).some(k => normalizeText(k) === q || q.includes(normalizeText(k)))
  );
  if (!found) {
    filterExercisesByMuscle(muscleName);
    return;
  }
  document.getElementById('anat-modal-title').textContent = `🦴 ${found.nombre} (${found.nombreEn})`;
  const customPhoto = state.anatomiaFotos[found.id];
  document.getElementById('anat-modal-body').innerHTML = `
    <div style="text-align:center;">
      ${customPhoto ? `<img src="${customPhoto}" style="max-height:170px;border-radius:12px;" />` : buildAnatomySvg(found.region)}
      <div style="margin-bottom:8px;"><span class="badge">Región: ${escapeHtml(found.region)}</span></div>
    </div>
    <div class="anat-detail-list">
      <p><strong>Origen:</strong> ${escapeHtml(found.origen)}</p>
      <p><strong>Inserción:</strong> ${escapeHtml(found.insercion)}</p>
      <p><strong>Función biomecánica:</strong> ${escapeHtml(found.funcion)}</p>
    </div>
    <button class="btn btn-primary btn-block" style="margin-top:14px;" onclick="filterExercisesByMuscle('${escapeHtml(muscleName)}')">
      Ver todos los ejercicios para ${escapeHtml(muscleName)}
    </button>
  `;
  openModal('modal-anatomy');
}

// ============================================================================
// 5E. INFORME GLOBAL Y COPIAS DE SEGURIDAD JSON
// ============================================================================
function renderGlobalStats() {
  const logs = state.registrosDiarios;
  const hiperKg = logs.filter(r => r.disciplina === 'Hipertrofia').reduce((a, b) => a + (b.kg || 0), 0);
  const isoSec = logs.filter(r => r.disciplina === 'Fuerza Funcional e Isométricos').reduce((a, b) => a + (b.duracionSeg || 0), 0);
  const cardioMin = logs.filter(r => r.disciplina === 'Cardio' || r.disciplina === 'HIIT / Tabata').reduce((a, b) => a + (b.duracionMin || 0), 0);
  const respCount = logs.filter(r => r.disciplina === 'Respiración' || r.disciplina === 'Apnea').length;
  const studyMin = logs.filter(r => r.disciplina === 'Estudio').reduce((a, b) => a + (b.duracionMin || 0), 0);
  const bjjClasses = state.bjj.diario.length;

  document.getElementById('global-stats-box').innerHTML = `
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${Math.round(hiperKg)} kg</strong><div class="text-muted">Tonelaje Hipertrofia</div></div>
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${fmtMMSS(isoSec)}</strong><div class="text-muted">TUT Isométricos / Estab.</div></div>
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${cardioMin} min</strong><div class="text-muted">Cardio + HIIT</div></div>
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${respCount}</strong><div class="text-muted">Sesiones Resp. / Apnea</div></div>
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${(studyMin / 60).toFixed(1)} h</strong><div class="text-muted">Estudio Efectivo</div></div>
    <div class="card" style="margin:0;background:var(--surface-alt);"><strong>${bjjClasses}</strong><div class="text-muted">Clases BJJ Zfight Dénia</div></div>
  `;
}

function exportBackupJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `MiAppGym_Backup_${todayStr()}.json`;
  a.click();
  showToast('⬇️ Copia JSON descargada');
}

function importBackupJson(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (Array.isArray(data)) {
        data.forEach(ex => {
          if (ex && ex.nombre) state.ejercicios.unshift(Object.assign({ id: uid('ex_imp'), disciplina: 'Hipertrofia', zonaPrincipal: ['General'], equipo: 'Peso corporal', modo: 'bilateral' }, ex));
        });
        saveState();
        renderAllViews();
        showToast(`✅ ${data.length} ejercicios fusionados`);
      } else if (confirm('¿Restaurar copia completa? (Pulsa Cancelar para solo añadir ejercicios nuevos sin borrar lo actual)')) {
        state = mergeWithDefaults(data);
        saveState();
        renderAllViews();
        showToast('✅ Copia completa restaurada');
      } else if (Array.isArray(data.ejercicios)) {
        const ids = new Set(state.ejercicios.map(x => x.id));
        let added = 0;
        data.ejercicios.forEach(ex => { if (!ids.has(ex.id)) { state.ejercicios.push(ex); added++; } });
        saveState();
        renderAllViews();
        showToast(`✅ ${added} ejercicios nuevos fusionados`);
      }
    } catch (err) {
      showToast('❌ El archivo JSON no es válido');
    }
  };
  r.readAsText(f);
}

// --- ARRANQUE DE LA APP ---
function renderAllViews() {
  renderInicio();
  renderEjercicios();
  renderRutinas();
  renderIsometricosView();
  renderHiitSelectors();
  renderBjjAll();
  renderRespiracionView();
  renderApneaPreview();
  renderStudyHistory();
  renderAnatomyFlashcard();
  renderGlobalStats();
}

document.addEventListener('DOMContentLoaded', () => {
  state = loadLocalState();
  document.getElementById('daily-date-input').value = todayStr();
  renderAllViews();
  initFirebase();
});