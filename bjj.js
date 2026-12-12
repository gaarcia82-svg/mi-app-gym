// ============================================================================
// BJJ.JS - Módulo Dedicado de Jiu Jitsu Brasileño (Versión Blindada)
// Si falta algún dato o hay algún campo vacío, nunca deja la pantalla en blanco.
// ============================================================================

let bjjCursoAbiertoId = 'bjj_c1';
let bjjLeccionAbiertaKey = '';
let bjjCarpetaLocalHandle = null;
let bjjMapaArchivosLocales = {};

// Escapa caracteres especiales para que ningún título con comillas rompa el HTML
function escaparBjj(txt) {
  return String(txt || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Abre la pestaña BJJ y fuerza el pintado de todas sus secciones
function abrirBjjCompleto() {
  if (typeof navegar === 'function') {
    navegar('bjj');
  }
  cambiarSubtabBjj('cursos');
  renderBjjCompleto();
}

// Cambia entre las 4 pestañas internas de BJJ
function cambiarSubtabBjj(sub) {
  ['cursos', 'academia', 'reels', 'diario'].forEach(p => {
    const panel = document.getElementById(`bjj-panel-${p}`);
    const btn = document.getElementById(`bjj-tab-${p}`);
    if (panel) panel.style.display = p === sub ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === sub);
  });
  renderBjjCompleto();
}

// Pinta cursos, academia (Zfight Dénia), reels y diario de clases
function renderBjjCompleto() {
  try {
    const fDiario = document.getElementById('bjj-d-fecha');
    if (fDiario && !fDiario.value && typeof hoyISO === 'function') fDiario.value = hoyISO();
    const fZf = document.getElementById('zf-fecha');
    if (fZf && !fZf.value && typeof hoyISO === 'function') fZf.value = hoyISO();

    renderBjjCursosChecklist();
    renderBjjZfight();
    renderBjjReels();
    renderBjjDiario();
  } catch (err) {
    console.error('Error en renderBjjCompleto:', err);
    const box = document.getElementById('bjj-cursos-lista');
    if (box) {
      box.innerHTML = `<div class="card"><p style="color:#dc2626; font-weight:700;">Aviso al cargar BJJ: ${escaparBjj(err.message)}</p></div>`;
    }
  }
}

// --- VÍDEOS LOCALES EN PC Y MÓVIL ---
async function vincularCarpetaLocalBjj() {
  if (!window.showDirectoryPicker) {
    alert('En el móvil usa "📂 Abrir vídeo local" dentro de cada clase.');
    return;
  }
  try {
    bjjCarpetaLocalHandle = await window.showDirectoryPicker();
    bjjMapaArchivosLocales = {};
    await indexarCarpetaBjj(bjjCarpetaLocalHandle);
    const total = Object.keys(bjjMapaArchivosLocales).length;
    const info = document.getElementById('bjj-carpeta-info');
    if (info) info.textContent = `📁 Carpeta vinculada: "${bjjCarpetaLocalHandle.name}" (${total} archivos)`;
  } catch {}
}

async function indexarCarpetaBjj(dirHandle) {
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      bjjMapaArchivosLocales[normalizarTexto(entry.name)] = entry;
    } else if (entry.kind === 'directory') {
      await indexarCarpetaBjj(entry);
    }
  }
}

async function abrirVideoDesdeCarpetaPc(nombreArchivo, titulo) {
  const clave = normalizarTexto(nombreArchivo);
  if (!clave) return alert('Escribe el nombre del vídeo o usa "📂 Abrir vídeo local".');
  let handle = bjjMapaArchivosLocales[clave];
  if (!handle) {
    const encontrada = Object.keys(bjjMapaArchivosLocales).find(k => k.includes(clave) || clave.includes(k));
    if (encontrada) handle = bjjMapaArchivosLocales[encontrada];
  }
  if (!handle) {
    return alert('No se encontró el archivo en la carpeta vinculada. Usa "📂 Abrir vídeo local".');
  }
  const file = await handle.getFile();
  reproducirArchivoVideoLocal(file, titulo);
}

function abrirVideoLocalSeleccionado(event, lessonKey, titulo) {
  const file = event.target.files[0];
  if (!file) return;
  if (lessonKey) {
    const db = cargarDB();
    if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
    if (!db.bjjData.progreso[lessonKey]) db.bjjData.progreso[lessonKey] = {};
    db.bjjData.progreso[lessonKey].videoFile = file.name;
    guardarDB(db);
    renderBjjCursosChecklist();
  }
  reproducirArchivoVideoLocal(file, titulo || file.name);
}

function reproducirArchivoVideoLocal(file, titulo) {
  const url = URL.createObjectURL(file);
  document.getElementById('bjj-vid-modal-titulo').textContent = titulo || file.name;
  document.getElementById('bjj-vid-modal-sub').textContent = `Archivo local: ${file.name}`;
  const player = document.getElementById('bjj-local-player');
  player.src = url;
  document.getElementById('modal-bjj-video').style.display = 'flex';
  player.play().catch(() => {});
}

function cerrarModalBjjVideo() {
  const player = document.getElementById('bjj-local-player');
  player.pause();
  player.src = '';
  document.getElementById('modal-bjj-video').style.display = 'none';
}

// --- 1. CURSOS NIÑO DE RIVERA ---
function renderBjjCursosChecklist() {
  const listaCont = document.getElementById('bjj-cursos-lista');
  if (!listaCont) return;

  const cursos = (typeof BJJ_CURSOS_ES !== 'undefined' && Array.isArray(BJJ_CURSOS_ES)) ? BJJ_CURSOS_ES : [];
  if (!cursos.length) {
    listaCont.innerHTML = '<div class="card"><p class="muted">No se encontró el temario BJJ_CURSOS_ES en datos.js.</p></div>';
    return;
  }

  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const progreso = (db.bjjData && db.bjjData.progreso) ? db.bjjData.progreso : {};
  let totalGlobal = 0;
  let hechasGlobal = 0;

  const html = cursos.map(curso => {
    let totalCurso = 0;
    let hechasCurso = 0;
    let modulosHtml = '';
    let hayCoincidencia = false;

    (curso.modulos || []).forEach((mod, mIdx) => {
      let clasesHtml = '';
      (mod.clases || []).forEach((clase, cIdx) => {
        const key = `${curso.id}_${mIdx}_${cIdx}`;
        const reg = progreso[key] || {};
        totalCurso++;
        totalGlobal++;
        if (reg.done) { hechasCurso++; hechasGlobal++; }

        if (q && !coincideBusqueda(`${curso.titulo} ${mod.titulo} ${clase} ${reg.notas || ''}`, q)) return;
        hayCoincidencia = true;
        const abierta = bjjLeccionAbiertaKey === key;
        const claseSegura = escaparBjj(clase);
        const notaSegura = escaparBjj(reg.notas || '');
        const vidSegura = escaparBjj(reg.videoFile || '');
        const urlSegura = escaparBjj(reg.videoUrl || '');

        clasesHtml += `
          <div class="bjj-clase-row">
            <div class="bjj-clase-top">
              <input type="checkbox" ${reg.done ? 'checked' : ''} onchange="marcarClaseBjj('${key}', this.checked)" />
              <span class="bjj-clase-titulo ${reg.done ? 'hecha' : ''}" onclick="desplegarClaseBjj('${key}')">${claseSegura}</span>
              ${reg.notas ? '<span title="Con apuntes">📝</span>' : ''}
              ${(reg.videoFile || reg.videoUrl) ? '<span title="Con vídeo">🎬</span>' : ''}
            </div>
            ${abierta ? `
              <div class="bjj-clase-detalle">
                <label>Detalles técnicos / Apuntes</label>
                <div class="voice-row">
                  <textarea id="bjj-nota-${key}" rows="2" placeholder="Grips, cadera, detalles..." onchange="guardarCampoClaseBjj('${key}','notas',this.value)">${notaSegura}</textarea>
                  <button class="btn-mic" onclick="dictarPorVoz('bjj-nota-${key}')">🎤</button>
                </div>
                <div class="form-grid">
                  <input type="text" value="${vidSegura}" placeholder="Nombre vídeo local (ej. 04_armdrag.mp4)" onchange="guardarCampoClaseBjj('${key}','videoFile',this.value)" />
                  <input type="url" value="${urlSegura}" placeholder="Enlace externo (opcional)" onchange="guardarCampoClaseBjj('${key}','videoUrl',this.value)" />
                </div>
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <label class="btn-pill" style="cursor:pointer;">
                    📂 Abrir vídeo local
                    <input type="file" accept="video/*" onchange="abrirVideoLocalSeleccionado(event,'${key}','${claseSegura}')" hidden />
                  </label>
                  ${reg.videoFile ? `<button class="btn-ghost-sm" onclick="abrirVideoDesdeCarpetaPc('${vidSegura}','${claseSegura}')">▶ Carpeta PC</button>` : ''}
                  ${reg.videoUrl ? `<a class="btn-ghost-sm" href="${urlSegura}" target="_blank" rel="noopener">🌐 URL</a>` : ''}
                  <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${claseSegura}','Niño de Rivera')">⚡ Practicado hoy</button>
                </div>
              </div>` : ''}
          </div>`;
      });

      if (clasesHtml) {
        modulosHtml += `<div class="bjj-mod-head">${escaparBjj(mod.titulo)}</div>${clasesHtml}`;
      }
    });

    if (q && !hayCoincidencia) return '';
    const pct = totalCurso ? Math.round((hechasCurso / totalCurso) * 100) : 0;
    const expandido = q ? true : (bjjCursoAbiertoId === curso.id);

    return `
      <div class="bjj-curso-box">
        <div class="bjj-curso-head" onclick="desplegarCursoBjj('${curso.id}')">
          <div style="flex:1;">
            <strong>${escaparBjj(curso.titulo)}</strong>
            <div class="muted">${hechasCurso} / ${totalCurso} clases (${pct}%)</div>
            <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <span>${expandido ? '▲' : '▼'}</span>
        </div>
        ${expandido ? modulosHtml : ''}
      </div>`;
  }).join('');

  const pctGlobal = totalGlobal ? Math.round((hechasGlobal / totalGlobal) * 100) : 0;
  const txtEl = document.getElementById('bjj-progreso-texto');
  const barEl = document.getElementById('bjj-progreso-barra');
  if (txtEl) txtEl.textContent = `${hechasGlobal} / ${totalGlobal} clases completadas (${pctGlobal}%)`;
  if (barEl) barEl.style.width = `${pctGlobal}%`;
  listaCont.innerHTML = html || '<p class="muted">No hay clases coincidentes con la búsqueda.</p>';
}

function desplegarCursoBjj(cid) {
  bjjCursoAbiertoId = (bjjCursoAbiertoId === cid) ? '' : cid;
  renderBjjCursosChecklist();
}
function desplegarClaseBjj(key) {
  bjjLeccionAbiertaKey = (bjjLeccionAbiertaKey === key) ? '' : key;
  renderBjjCursosChecklist();
}
function marcarClaseBjj(key, checked) {
  const db = cargarDB();
  if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
  if (!db.bjjData.progreso[key]) db.bjjData.progreso[key] = {};
  db.bjjData.progreso[key].done = checked;
  guardarDB(db);
  renderBjjCursosChecklist();
}
function guardarCampoClaseBjj(key, campo, valor) {
  const db = cargarDB();
  if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
  if (!db.bjjData.progreso[key]) db.bjjData.progreso[key] = {};
  db.bjjData.progreso[key][campo] = String(valor || '').trim();
  guardarDB(db);
}
function anadirClaseExtraBjj() {
  const nombre = prompt('Nombre de la nueva lección o técnica:');
  if (!nombre || !nombre.trim()) return;
  const cursos = (typeof BJJ_CURSOS_ES !== 'undefined') ? BJJ_CURSOS_ES : [];
  const curso = cursos.find(c => c.id === bjjCursoAbiertoId) || cursos[0];
  if (!curso) return;
  let modExtra = curso.modulos.find(m => m.titulo === 'Clases añadidas por mí');
  if (!modExtra) {
    modExtra = { titulo: 'Clases añadidas por mí', clases: [] };
    curso.modulos.push(modExtra);
  }
  modExtra.clases.push(nombre.trim());
  renderBjjCursosChecklist();
}

function registrarPracticaBjjHoy(nombre, fuente) {
  registrarActividadDiaria({
    disciplina: 'BJJ',
    subtipo: fuente,
    nombre: `BJJ · ${nombre}`,
    minutos: 15,
    notas: `Repaso / drill técnico (${fuente})`
  });
  renderInicio();
  alert(`🥋 "${nombre}" sumado al registro de hoy (${horaActualHHMM()}).`);
}

// --- 2. ZFIGHT DÉNIA · PROFE MÁXIMO GARCÍA ---
function guardarTecnicaZfight() {
  const titulo = document.getElementById('zf-titulo').value.trim();
  if (!titulo) return alert('Escribe el nombre de la técnica vista en clase.');
  const db = cargarDB();
  if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
  db.bjjData.zfight.unshift({
    id: 'zf-' + Date.now(),
    titulo,
    posicion: document.getElementById('zf-posicion').value,
    fecha: document.getElementById('zf-fecha').value || hoyISO(),
    video: document.getElementById('zf-video').value.trim(),
    notas: document.getElementById('zf-notas').value.trim()
  });
  guardarDB(db);
  document.getElementById('zf-titulo').value = '';
  document.getElementById('zf-video').value = '';
  document.getElementById('zf-notas').value = '';
  renderBjjZfight();
}

function renderBjjZfight() {
  const box = document.getElementById('zfight-lista');
  if (!box) return;
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const list = (db.bjjData?.zfight || []).filter(x => coincideBusqueda(`${x.titulo} ${x.posicion} ${x.notas}`, q));
  box.innerHTML = list.length ? list.map(it => {
    const esUrl = /^https?:\/\//i.test(it.video || '');
    const tSeg = escaparBjj(it.titulo);
    const vSeg = escaparBjj(it.video || '');
    return `
      <div class="card">
        <div class="flex-between">
          <strong>${tSeg}</strong>
          <span class="badge-blue">${escaparBjj(it.posicion)}</span>
        </div>
        <div class="muted">Zfight Dénia · Máximo García · ${escaparBjj(it.fecha)}</div>
        ${it.notas ? `<p style="margin:0.45rem 0; font-size:0.9rem;">${escaparBjj(it.notas)}</p>` : ''}
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.5rem;">
          <label class="btn-pill" style="cursor:pointer;">
            📂 Vídeo local
            <input type="file" accept="video/*" onchange="abrirVideoLocalSeleccionado(event,null,'${tSeg}')" hidden />
          </label>
          ${it.video && !esUrl ? `<button class="btn-ghost-sm" onclick="abrirVideoDesdeCarpetaPc('${vSeg}','${tSeg}')">▶ Carpeta PC</button>` : ''}
          ${esUrl ? `<a class="btn-ghost-sm" href="${vSeg}" target="_blank" rel="noopener">▶ Abrir vídeo</a>` : ''}
          <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${tSeg}','Zfight Dénia · Máximo García')">⚡ Practicado</button>
          <button class="btn-ghost-sm" onclick="borrarZfight('${it.id}')">🗑</button>
        </div>
      </div>`;
  }).join('') : '<p class="muted">Aún no has guardado vídeos o apuntes de Zfight Dénia.</p>';
}

function borrarZfight(id) {
  const db = cargarDB();
  db.bjjData.zfight = (db.bjjData.zfight || []).filter(x => x.id !== id);
  guardarDB(db);
  renderBjjZfight();
}

// --- 3. REELS DE INSTAGRAM ---
function guardarReelBjj() {
  const titulo = document.getElementById('reel-titulo').value.trim();
  if (!titulo) return alert('Escribe un título para el Reel.');
  const db = cargarDB();
  if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
  db.bjjData.reels.unshift({
    id: 'reel-' + Date.now(),
    titulo,
    tag: document.getElementById('reel-tag').value.trim() || 'General',
    url: document.getElementById('reel-url').value.trim(),
    notas: document.getElementById('reel-notas').value.trim()
  });
  guardarDB(db);
  document.getElementById('reel-titulo').value = '';
  document.getElementById('reel-tag').value = '';
  document.getElementById('reel-url').value = '';
  document.getElementById('reel-notas').value = '';
  renderBjjReels();
}

function renderBjjReels() {
  const box = document.getElementById('reels-lista');
  if (!box) return;
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const list = (db.bjjData?.reels || []).filter(r => coincideBusqueda(`${r.titulo} ${r.tag} ${r.notas}`, q));
  box.innerHTML = list.length ? list.map(r => {
    const tSeg = escaparBjj(r.titulo);
    return `
      <div class="card">
        <div class="flex-between">
          <strong>${tSeg}</strong>
          <span class="badge-blue">#${escaparBjj(r.tag)}</span>
        </div>
        ${r.notas ? `<p style="margin:0.4rem 0; font-size:0.9rem;">${escaparBjj(r.notas)}</p>` : ''}
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.45rem;">
          ${r.url ? `<a class="btn-pill" href="${escaparBjj(r.url)}" target="_blank" rel="noopener">📱 Abrir Reel</a>` : ''}
          <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${tSeg}','Reel Instagram')">⚡ Practicado</button>
          <button class="btn-ghost-sm" onclick="borrarReelBjj('${r.id}')">🗑</button>
        </div>
      </div>`;
  }).join('') : '<p class="muted">Sin Reels guardados todavía.</p>';
}

function borrarReelBjj(id) {
  const db = cargarDB();
  db.bjjData.reels = (db.bjjData.reels || []).filter(x => x.id !== id);
  guardarDB(db);
  renderBjjReels();
}

// --- 4. DIARIO DE CLASES Y ASISTENCIA ---
function guardarDiarioClaseBjj() {
  const fecha = document.getElementById('bjj-d-fecha').value || hoyISO();
  const tipo = document.getElementById('bjj-d-tipo').value;
  const minutos = Number(document.getElementById('bjj-d-min').value) || 90;
  const posicion = document.getElementById('bjj-d-posicion').value.trim();
  const vinculo = document.getElementById('bjj-d-vinculo').value.trim();
  const notas = document.getElementById('bjj-d-notas').value.trim();
  const hora = horaActualHHMM();

  const db = cargarDB();
  if (!db.bjjData) db.bjjData = { progreso: {}, zfight: [], reels: [], diario: [] };
  db.bjjData.diario.unshift({ id: 'bd-' + Date.now(), fecha, hora, tipo, minutos, posicion, vinculo, notas });
  guardarDB(db);

  registrarActividadDiaria({
    fecha,
    hora,
    disciplina: 'BJJ',
    subtipo: `Clase Zfight Dénia · ${tipo}`,
    nombre: `Clase BJJ (${tipo})${posicion ? ' · ' + posicion : ''}`,
    minutos,
    notas: [vinculo ? `Ref: ${vinculo}` : '', notas].filter(Boolean).join('\n')
  });

  document.getElementById('bjj-d-posicion').value = '';
  document.getElementById('bjj-d-vinculo').value = '';
  document.getElementById('bjj-d-notas').value = '';
  renderInicio();
  renderBjjDiario();
  alert('✅ Asistencia registrada y sumada al contador de hoy.');
}

function renderBjjDiario() {
  const box = document.getElementById('bjj-diario-lista');
  if (!box) return;
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const diario = db.bjjData?.diario || [];

  const now = new Date();
  const mesActual = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const anoActual = String(now.getFullYear());
  const delMes = diario.filter(d => (d.fecha || '').startsWith(mesActual)).length;
  const delAno = diario.filter(d => (d.fecha || '').startsWith(anoActual)).length;
  const resEl = document.getElementById('bjj-asistencia-resumen');
  if (resEl) resEl.textContent = `Este mes: ${delMes} clases · Este año: ${delAno} clases (Total: ${diario.length})`;

  const filtrados = diario.filter(d => coincideBusqueda(`${d.tipo} ${d.posicion} ${d.vinculo} ${d.notas}`, q));
  box.innerHTML = filtrados.length ? filtrados.map(d => `
    <div class="card">
      <div class="flex-between">
        <strong>📅 ${escaparBjj(d.fecha)} · ${escaparBjj(d.hora || '')}</strong>
        <span class="badge-blue" style="background:#dcfce7; color:#166534;">${escaparBjj(d.tipo)} · ${d.minutos}m</span>
      </div>
      ${d.posicion ? `<div style="font-weight:700; margin-top:0.3rem;">🎯 ${escaparBjj(d.posicion)}</div>` : ''}
      ${d.vinculo ? `<div class="muted">🔗 Ref: ${escaparBjj(d.vinculo)}</div>` : ''}
      ${d.notas ? `<p style="margin:0.4rem 0; font-size:0.9rem; white-space:pre-wrap;">${escaparBjj(d.notas)}</p>` : ''}
      <button class="btn-ghost-sm" onclick="borrarDiarioClaseBjj('${d.id}')">🗑 Borrar</button>
    </div>
  `).join('') : '<p class="muted">Aún no hay clases apuntadas. Marca "✅ Fui a clase hoy" al salir del tatami.</p>';
}

function borrarDiarioClaseBjj(id) {
  const db = cargarDB();
  db.bjjData.diario = (db.bjjData.diario || []).filter(x => x.id !== id);
  guardarDB(db);
  renderBjjDiario();
}