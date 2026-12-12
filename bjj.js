// ============================================================================
// BJJ.JS - Módulo Dedicado de Jiu Jitsu Brasileño para MiAppGym v6
// Contiene:
//   1. Los 6 cursos de Niño de Rivera (checklist, porcentaje, apuntes, vídeo local)
//   2. Clases de tu academia Zfight Dénia (Profe Máximo García)
//   3. Reels y clips de Instagram con etiquetas
//   4. Diario de clases y contador de asistencia mensual/anual
// ============================================================================

let bjjCursoAbiertoId = 'bjj_c1';
let bjjLeccionAbiertaKey = '';
let bjjCarpetaLocalHandle = null; // Solo PC (Chrome / Edge)
let bjjMapaArchivosLocales = {};

// Abre la vista principal de BJJ desde cualquier tarjeta o acceso rápido
function abrirBjjCompleto() {
  navegar('bjj');
  cambiarSubtabBjj('cursos');
  renderBjjCompleto();
}

// Cambia entre las 4 subpestañas de BJJ: cursos, academia, reels, diario
function cambiarSubtabBjj(sub) {
  ['cursos', 'academia', 'reels', 'diario'].forEach(p => {
    const panel = document.getElementById(`bjj-panel-${p}`);
    const btn = document.getElementById(`bjj-tab-${p}`);
    if (panel) panel.style.display = p === sub ? 'block' : 'none';
    if (btn) btn.classList.toggle('active', p === sub);
  });
  renderBjjCompleto();
}

// Refresca todas las secciones de BJJ aplicando el buscador unificado
function renderBjjCompleto() {
  const fDiario = document.getElementById('bjj-d-fecha');
  if (fDiario && !fDiario.value) fDiario.value = hoyISO();
  const fZf = document.getElementById('zf-fecha');
  if (fZf && !fZf.value) fZf.value = hoyISO();

  renderBjjCursosChecklist();
  renderBjjZfight();
  renderBjjReels();
  renderBjjDiario();
}

// --- 1. VÍDEOS LOCALES SIN SUBIR A DRIVE ---
async function vincularCarpetaLocalBjj() {
  if (!window.showDirectoryPicker) {
    alert('En el móvil usa el botón "📂 Abrir vídeo local" dentro de cada lección para seleccionar el vídeo directamente de tu galería/carpetas.');
    return;
  }
  try {
    bjjCarpetaLocalHandle = await window.showDirectoryPicker();
    bjjMapaArchivosLocales = {};
    await indexarCarpetaBjj(bjjCarpetaLocalHandle);
    const total = Object.keys(bjjMapaArchivosLocales).length;
    document.getElementById('bjj-carpeta-info').textContent = `📁 Carpeta vinculada en PC: "${bjjCarpetaLocalHandle.name}" (${total} archivos listos)`;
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
  if (!clave) return alert('Escribe primero el nombre del archivo de vídeo o usa "📂 Abrir vídeo local".');
  let handle = bjjMapaArchivosLocales[clave];
  if (!handle) {
    const encontrada = Object.keys(bjjMapaArchivosLocales).find(k => k.includes(clave) || clave.includes(k));
    if (encontrada) handle = bjjMapaArchivosLocales[encontrada];
  }
  if (!handle) {
    return alert('No se encontró ese archivo en la carpeta vinculada (o aún no has pulsado "📁 Vincular Carpeta PC"). También puedes abrirlo con "📂 Abrir vídeo local".');
  }
  const file = await handle.getFile();
  reproducirArchivoVideoLocal(file, titulo);
}

function abrirVideoLocalSeleccionado(event, lessonKey, titulo) {
  const file = event.target.files[0];
  if (!file) return;
  if (lessonKey) {
    const db = cargarDB();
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
  document.getElementById('bjj-vid-modal-sub').textContent = `Archivo local: ${file.name} (sin gastar nube)`;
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

// --- 2. LOS 6 CURSOS DE NIÑO DE RIVERA (CHECKLIST + DETALLES) ---
function renderBjjCursosChecklist() {
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const progreso = db.bjjData.progreso || {};
  let totalGlobal = 0;
  let hechasGlobal = 0;

  const html = BJJ_CURSOS_ES.map(curso => {
    let totalCurso = 0;
    let hechasCurso = 0;
    let modulosHtml = '';
    let hayCoincidencia = false;

    curso.modulos.forEach((mod, mIdx) => {
      let clasesHtml = '';
      mod.clases.forEach((clase, cIdx) => {
        const key = `${curso.id}_${mIdx}_${cIdx}`;
        const reg = progreso[key] || {};
        totalCurso++;
        totalGlobal++;
        if (reg.done) { hechasCurso++; hechasGlobal++; }

        if (q && !coincideBusqueda(`${curso.titulo} ${mod.titulo} ${clase} ${reg.notas || ''}`, q)) return;
        hayCoincidencia = true;
        const abierta = bjjLeccionAbiertaKey === key;

        clasesHtml += `
          <div class="bjj-clase-row">
            <div class="bjj-clase-top">
              <input type="checkbox" ${reg.done ? 'checked' : ''} onchange="marcarClaseBjj('${key}', this.checked)" />
              <span class="bjj-clase-titulo ${reg.done ? 'hecha' : ''}" onclick="desplegarClaseBjj('${key}')">${clase}</span>
              ${reg.notas ? '<span title="Con apuntes">📝</span>' : ''}
              ${(reg.videoFile || reg.videoUrl) ? '<span title="Con vídeo">🎬</span>' : ''}
            </div>
            ${abierta ? `
              <div class="bjj-clase-detalle">
                <label>Detalles técnicos / Apuntes de esta clase</label>
                <div class="voice-row">
                  <textarea id="bjj-nota-${key}" rows="2" placeholder="Grips, posición de cadera, detalles..." onchange="guardarCampoClaseBjj('${key}','notas',this.value)">${reg.notas || ''}</textarea>
                  <button class="btn-mic" onclick="dictarPorVoz('bjj-nota-${key}')">🎤</button>
                </div>
                <div class="form-grid">
                  <input type="text" value="${reg.videoFile || ''}" placeholder="Nombre archivo vídeo local (ej. 04_armdrag.mp4)" onchange="guardarCampoClaseBjj('${key}','videoFile',this.value)" />
                  <input type="url" value="${reg.videoUrl || ''}" placeholder="Enlace externo (opcional)" onchange="guardarCampoClaseBjj('${key}','videoUrl',this.value)" />
                </div>
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <label class="btn-pill" style="cursor:pointer;">
                    📂 Abrir vídeo local
                    <input type="file" accept="video/*" onchange="abrirVideoLocalSeleccionado(event,'${key}','${clase.replace(/'/g, '')}')" hidden />
                  </label>
                  ${reg.videoFile ? `<button class="btn-ghost-sm" onclick="abrirVideoDesdeCarpetaPc('${reg.videoFile.replace(/'/g, '')}','${clase.replace(/'/g, '')}')">▶ Desde Carpeta PC</button>` : ''}
                  ${reg.videoUrl ? `<a class="btn-ghost-sm" href="${reg.videoUrl}" target="_blank" rel="noopener">🌐 Abrir URL</a>` : ''}
                  <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${clase.replace(/'/g, '')}','Niño de Rivera')">⚡ Practicado hoy</button>
                </div>
              </div>` : ''}
          </div>`;
      });

      if (clasesHtml) {
        modulosHtml += `<div class="bjj-mod-head">${mod.titulo}</div>${clasesHtml}`;
      }
    });

    if (q && !hayCoincidencia) return '';
    const pct = totalCurso ? Math.round((hechasCurso / totalCurso) * 100) : 0;
    const expandido = q ? true : (bjjCursoAbiertoId === curso.id);

    return `
      <div class="bjj-curso-box">
        <div class="bjj-curso-head" onclick="desplegarCursoBjj('${curso.id}')">
          <div style="flex:1;">
            <strong>${curso.titulo}</strong>
            <div class="muted">${hechasCurso} / ${totalCurso} clases (${pct}%)</div>
            <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <span>${expandido ? '▲' : '▼'}</span>
        </div>
        ${expandido ? modulosHtml : ''}
      </div>`;
  }).join('');

  const pctGlobal = totalGlobal ? Math.round((hechasGlobal / totalGlobal) * 100) : 0;
  document.getElementById('bjj-progreso-texto').textContent = `${hechasGlobal} / ${totalGlobal} clases completadas (${pctGlobal}%)`;
  document.getElementById('bjj-progreso-barra').style.width = `${pctGlobal}%`;
  document.getElementById('bjj-cursos-lista').innerHTML = html || '<p class="muted">No hay clases coincidentes con la búsqueda.</p>';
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
  if (!db.bjjData.progreso[key]) db.bjjData.progreso[key] = {};
  db.bjjData.progreso[key].done = checked;
  guardarDB(db);
  renderBjjCursosChecklist();
}
function guardarCampoClaseBjj(key, campo, valor) {
  const db = cargarDB();
  if (!db.bjjData.progreso[key]) db.bjjData.progreso[key] = {};
  db.bjjData.progreso[key][campo] = valor.trim();
  guardarDB(db);
}
function anadirClaseExtraBjj() {
  const nombre = prompt('Nombre de la nueva lección o técnica para añadir al curso:');
  if (!nombre || !nombre.trim()) return;
  const curso = BJJ_CURSOS_ES.find(c => c.id === bjjCursoAbiertoId) || BJJ_CURSOS_ES[0];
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

// --- 3. CLASES DE ZFIGHT DÉNIA (PROFE MÁXIMO GARCÍA) ---
function guardarTecnicaZfight() {
  const titulo = document.getElementById('zf-titulo').value.trim();
  if (!titulo) return alert('Escribe el nombre de la técnica vista en clase.');
  const db = cargarDB();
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
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const list = (db.bjjData.zfight || []).filter(x => coincideBusqueda(`${x.titulo} ${x.posicion} ${x.notas}`, q));
  document.getElementById('zfight-lista').innerHTML = list.length ? list.map(it => {
    const esUrl = /^https?:\/\//i.test(it.video || '');
    return `
      <div class="card">
        <div class="flex-between">
          <strong>${it.titulo}</strong>
          <span class="badge-blue">${it.posicion}</span>
        </div>
        <div class="muted">Zfight Dénia · Máximo García · ${it.fecha}</div>
        ${it.notas ? `<p style="margin:0.45rem 0; font-size:0.9rem;">${it.notas}</p>` : ''}
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.5rem;">
          <label class="btn-pill" style="cursor:pointer;">
            📂 Vídeo local
            <input type="file" accept="video/*" onchange="abrirVideoLocalSeleccionado(event,null,'${it.titulo.replace(/'/g, '')}')" hidden />
          </label>
          ${it.video && !esUrl ? `<button class="btn-ghost-sm" onclick="abrirVideoDesdeCarpetaPc('${it.video.replace(/'/g, '')}','${it.titulo.replace(/'/g, '')}')">▶ Carpeta PC</button>` : ''}
          ${esUrl ? `<a class="btn-ghost-sm" href="${it.video}" target="_blank" rel="noopener">▶ Abrir vídeo</a>` : ''}
          <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${it.titulo.replace(/'/g, '')}','Zfight Dénia · Máximo García')">⚡ Practicado</button>
          <button class="btn-ghost-sm" onclick="borrarZfight('${it.id}')">🗑</button>
        </div>
      </div>`;
  }).join('') : '<p class="muted">Aún no has guardado vídeos o apuntes de Zfight Dénia.</p>';
}

function borrarZfight(id) {
  const db = cargarDB();
  db.bjjData.zfight = db.bjjData.zfight.filter(x => x.id !== id);
  guardarDB(db);
  renderBjjZfight();
}

// --- 4. REELS DE INSTAGRAM Y CLIPS ---
function guardarReelBjj() {
  const titulo = document.getElementById('reel-titulo').value.trim();
  if (!titulo) return alert('Escribe un título para el Reel.');
  const db = cargarDB();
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
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const list = (db.bjjData.reels || []).filter(r => coincideBusqueda(`${r.titulo} ${r.tag} ${r.notas}`, q));
  document.getElementById('reels-lista').innerHTML = list.length ? list.map(r => `
    <div class="card">
      <div class="flex-between">
        <strong>${r.titulo}</strong>
        <span class="badge-blue">#${r.tag}</span>
      </div>
      ${r.notas ? `<p style="margin:0.4rem 0; font-size:0.9rem;">${r.notas}</p>` : ''}
      <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.45rem;">
        ${r.url ? `<a class="btn-pill" href="${r.url}" target="_blank" rel="noopener">📱 Abrir Reel</a>` : ''}
        <button class="btn-ghost-sm" style="background:#dcfce7; color:#166534;" onclick="registrarPracticaBjjHoy('${r.titulo.replace(/'/g, '')}','Reel Instagram')">⚡ Practicado</button>
        <button class="btn-ghost-sm" onclick="borrarReelBjj('${r.id}')">🗑</button>
      </div>
    </div>
  `).join('') : '<p class="muted">Sin Reels guardados todavía.</p>';
}

function borrarReelBjj(id) {
  const db = cargarDB();
  db.bjjData.reels = db.bjjData.reels.filter(x => x.id !== id);
  guardarDB(db);
  renderBjjReels();
}

// --- 5. DIARIO DE CLASES Y ASISTENCIA (ZFIGHT DÉNIA) ---
function guardarDiarioClaseBjj() {
  const fecha = document.getElementById('bjj-d-fecha').value || hoyISO();
  const tipo = document.getElementById('bjj-d-tipo').value;
  const minutos = Number(document.getElementById('bjj-d-min').value) || 90;
  const posicion = document.getElementById('bjj-d-posicion').value.trim();
  const vinculo = document.getElementById('bjj-d-vinculo').value.trim();
  const notas = document.getElementById('bjj-d-notas').value.trim();
  const hora = horaActualHHMM();

  const db = cargarDB();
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
  const db = cargarDB();
  const q = document.getElementById('bjj-buscador')?.value || '';
  const diario = db.bjjData.diario || [];

  const now = new Date();
  const mesActual = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const anoActual = String(now.getFullYear());
  const delMes = diario.filter(d => (d.fecha || '').startsWith(mesActual)).length;
  const delAno = diario.filter(d => (d.fecha || '').startsWith(anoActual)).length;
  document.getElementById('bjj-asistencia-resumen').textContent = `Este mes: ${delMes} clases · Este año: ${delAno} clases (Total: ${diario.length})`;

  const filtrados = diario.filter(d => coincideBusqueda(`${d.tipo} ${d.posicion} ${d.vinculo} ${d.notas}`, q));
  document.getElementById('bjj-diario-lista').innerHTML = filtrados.length ? filtrados.map(d => `
    <div class="card">
      <div class="flex-between">
        <strong>📅 ${d.fecha} · ${d.hora || ''}</strong>
        <span class="badge-blue" style="background:#dcfce7; color:#166534;">${d.tipo} · ${d.minutos}m</span>
      </div>
      ${d.posicion ? `<div style="font-weight:700; margin-top:0.3rem;">🎯 ${d.posicion}</div>` : ''}
      ${d.vinculo ? `<div class="muted">🔗 Ref: ${d.vinculo}</div>` : ''}
      ${d.notas ? `<p style="margin:0.4rem 0; font-size:0.9rem; white-space:pre-wrap;">${d.notas}</p>` : ''}
      <button class="btn-ghost-sm" onclick="borrarDiarioClaseBjj('${d.id}')">🗑 Borrar</button>
    </div>
  `).join('') : '<p class="muted">Aún no hay clases apuntadas. Marca "✅ Fui a clase hoy" al salir del tatami.</p>';
}

function borrarDiarioClaseBjj(id) {
  const db = cargarDB();
  db.bjjData.diario = db.bjjData.diario.filter(x => x.id !== id);
  guardarDB(db);
  renderBjjDiario();
}