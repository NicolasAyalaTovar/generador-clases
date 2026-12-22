/* Biblioteca de rúbricas: ver, imprimir, crear, editar, duplicar y eliminar.
     index.html                    todas
     index.html?r=id[&en]          una, lista para imprimir (o su versión en inglés)
     index.html?editar=id          editor
     index.html?copiar=id          editor con una copia
     index.html?nueva=criterios    editor en blanco (o ?nueva=items)
   Guardar necesita la aplicación (app/libreta.pyw); sin ella solo se consulta. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clon = o => JSON.parse(JSON.stringify(o));
  const q = new URLSearchParams(location.search);
  const BANCO = window.RUBRICAS || [], FUENTES = window.RUBRICAS_FUENTES || {}, CLASES = window.BIBLIOTECA || [];
  const AGENTES = { 'Heteroevaluación': 'Teacher assessment', 'Autoevaluación': 'Self-assessment', 'Coevaluación': 'Peer assessment' };
  const MOMENTOS = { 'Formativa': 'Formative', 'Sumativa': 'Summative', 'Formativa o sumativa': 'Formative or summative' };
  const COMPETENCIAS = { 'Científica': 'Scientific', 'Comunicativa': 'Communicative', 'Colaborativa': 'Collaborative', 'Metacognitiva': 'Metacognitive' };
  const zona = $('#zona');
  const usan = id => CLASES.filter(c => c.rubrica === id);
  let token = null;

  /* ---------- La aplicación ---------- */
  async function conocerApp() {
    if (!location.protocol.startsWith('http')) return;
    try {
      const e = await (await fetch('/api/estado?rapido')).json();
      if (e.app === 'libreta-de-clases') token = e.token;
    } catch (e) { /* sin la aplicación solo se consulta */ }
  }
  async function pedir(ruta, datos) {
    let r;
    try {
      r = await (await fetch(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Libreta': token }, body: JSON.stringify(datos) })).json();
    } catch (e) { r = { error: 'La aplicación se cerró. Ábrela otra vez con el acceso directo.' }; }
    if (r.error) { alert(r.error); return null; }
    return r;
  }
  function irCon(destino, texto, copia) {
    sessionStorage.setItem('rubrica-hecho', JSON.stringify({ texto, copia }));
    cambios = false;
    if (location.search === destino) location.reload(); else location.href = 'index.html' + destino;
  }
  function mostrarHecho() {
    const h = JSON.parse(sessionStorage.getItem('rubrica-hecho') || 'null');
    sessionStorage.removeItem('rubrica-hecho');
    if (!h) return;
    $('#hecho-texto').textContent = h.texto;
    $('#hecho').classList.remove('oculto');
    $('#deshacer').classList.toggle('oculto', !h.copia);
    $('#deshacer').onclick = async () => { if (await pedir('/api/rubrica/restaurar', { copia: h.copia })) irCon('', 'Listo: El banco quedó como estaba.'); };
  }

  /* ---------- Ver ---------- */
  function tabla(r, en) {
    if (r.criterios) {
      return `<table class="tabla-rubrica"><thead><tr><th>${en ? 'Criterion' : 'Criterio'}</th>` + r.escala.map(e => `<th>${esc(e)}</th>`).join('') + '</tr></thead><tbody>' +
        r.criterios.map(c => `<tr><td class="crit">${esc(c.nombre)}<small>${esc(c.competencia)}</small></td>` + c.niveles.map(n => `<td>${esc(n)}</td>`).join('') + '</tr>').join('') +
        `</tbody><tfoot><tr><td colspan="${r.escala.length + 1}">${en ? 'Score' : 'Puntaje'}: ______ / ${r.criterios.length * r.escala.length}</td></tr></tfoot></table>`;
    }
    return `<table class="tabla-rubrica"><thead><tr><th>${en ? 'Item' : 'Ítem'}</th>` + r.escala.map(e => `<th>${esc(e)}</th>`).join('') + '</tr></thead><tbody>' +
      r.items.map(i => `<tr><td>${esc(i)}</td>` + r.escala.map(() => '<td class="casilla"></td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function acciones(r) {
    return `<a href="?r=${r.id}">Ver e imprimir</a>` + (token ? `<a href="?editar=${r.id}">Editar</a><a href="?copiar=${r.id}">Duplicar</a><button type="button" class="peligro" data-eliminar="${r.id}">Eliminar</button>` : '');
  }
  function verTodas() {
    zona.innerHTML = (token ? '<p style="margin-top: 24px;"><a class="boton lacre" href="?nueva=criterios">+ Nueva rúbrica por criterios</a> <a class="boton claro" href="?nueva=items">+ Nueva lista de ítems</a></p>'
      : '<p class="vacio" style="margin-top: 24px;">Para crear o editar rúbricas, abre la Libreta de clases con el acceso directo.</p>') +
      '<div class="fichas" style="margin-top: 30px;">' + BANCO.map(r => {
        const n = usan(r.id);
        return `<article class="ficha"><span class="sello ${r.criterios ? '' : 'sig'}">${esc(r.instrumento)}</span>
          <h4><a class="abrir-ficha" href="?r=${r.id}">${esc(r.nombre)}</a></h4>
          <span class="datos">${esc(r.agente.join(', '))} · ${esc(r.momento)}<br>${r.criterios ? r.criterios.length + ' criterio(s)' : r.items.length + ' ítem(s)'} · ${r.en ? 'Español e inglés' : 'Solo español'}</span>
          <span class="datos">${n.length ? 'La usan: ' + n.map(c => esc(c.titulo + ' (' + c.sesion + ')')).join(', ') : 'Ninguna clase la usa todavía'}</span>
          <div class="acciones">${acciones(r)}</div></article>`;
      }).join('') + '</div>';
  }
  function verUna(base) {
    const en = q.has('en') && base.en;
    const r = en ? { ...base, ...base.en } : base;
    $('#titulo').textContent = r.nombre;
    $('#bajada').classList.add('oculto');
    const L = (a, b) => en ? b : a;
    zona.innerHTML = `<div class="ficha acciones-rubrica no-imprimir"><div class="acciones"><a href="index.html">← Todas</a><button type="button" class="principal" id="imprimir">Imprimir o PDF</button>` +
      (base.en ? `<a href="?r=${base.id}${en ? '' : '&en'}">${en ? 'Ver en español' : 'Ver en inglés'}</a>` : '') + acciones(base).replace(/^<a.*?<\/a>/, '') + `</div></div>
      <section class="rubrica" style="margin-top: 20px;">
      <dl class="ficha-tecnica">
        <dt>${L('Instrumento', 'Instrument')}</dt><dd>${esc(r.instrumento)}</dd>
        <dt>${L('Quién evalúa', 'Assessed by')}</dt><dd>${esc(r.agente.join(', '))}</dd>
        <dt>${L('Momento', 'Moment')}</dt><dd>${esc(r.momento)}</dd>
        <dt>${L('Competencias', 'Competencies')}</dt><dd>${esc(r.competencias.join(', '))}</dd>
        <dt>${L('Cuándo usarla', 'When to use it')}</dt><dd>${esc(r.uso)}</dd>
        ${!en && r.origen ? `<dt>Origen</dt><dd>${esc(r.origen)}</dd>` : ''}
      </dl>${tabla(r, en)}
      ${r.reflexion ? '<ul class="reflexion">' + r.reflexion.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''}
      ${(base.fuentes || []).length ? `<div class="fuentes-rub"><span class="mono">${L('Fundamento', 'Sources')}</span><ul>` + base.fuentes.filter(k => FUENTES[k]).map(k =>
        `<li>${FUENTES[k].apa}${FUENTES[k].verificada ? '' : ' <span class="pv">por verificar</span>'}</li>`).join('') + '</ul></div>' : ''}
      </section>`;
    $('#imprimir').onclick = () => print();
  }

  /* ---------- Editar ---------- */
  let R = null, original = '', lengua = 'es', cambios = false;
  const actual = () => lengua === 'en' ? R.en : R;
  const caja = (p, v, et, filas) => filas ? `<textarea data-p="${p}" rows="${filas}" aria-label="${esc(et)}">${esc(v)}</textarea>` : `<input type="text" data-p="${p}" value="${esc(v)}" aria-label="${esc(et)}">`;
  const quitar = (que, i, et) => `<button type="button" class="quitar" data-quitar="${que}" data-i="${i}" aria-label="${et}" title="${et}">×</button>`;

  function enBlanco() {
    const e = { nombre: '', instrumento: q.get('nueva') === 'items' ? 'Lista de cotejo' : 'Rúbrica analítica', agente: ['Heteroevaluación'], momento: 'Formativa', uso: '', competencias: ['Científica'],
      origen: 'Elaborada por el docente.', fuentes: [] };
    if (q.get('nueva') === 'items') return { ...e, escala: ['Sí', 'Parcialmente', 'No'], items: ['', '', ''] };
    const escala = ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'];
    return { ...e, escala, criterios: [0, 1, 2].map(() => ({ nombre: '', competencia: 'Científica', niveles: escala.map(() => '') })) };
  }
  function inglesEnBlanco() {
    const escala = { 'Excelente (4)': 'Excellent (4)', 'Bueno (3)': 'Good (3)', 'Básico (2)': 'Basic (2)', 'Inicial (1)': 'Beginning (1)', 'Sí': 'Yes', 'Parcialmente': 'Partially', 'No': 'No' };
    const instrumento = { 'Rúbrica analítica': 'Analytic rubric', 'Escala de valoración': 'Rating scale', 'Lista de cotejo': 'Checklist' };
    const e = { nombre: '', instrumento: instrumento[R.instrumento] || '', uso: '', competencias: R.competencias.map(c => COMPETENCIAS[c] || ''), escala: R.escala.map(x => escala[x] || '') };
    if (R.criterios) e.criterios = R.criterios.map(c => ({ nombre: '', competencia: COMPETENCIAS[c.competencia] || '', niveles: c.niveles.map(() => '') }));
    else e.items = R.items.map(() => '');
    if (R.reflexion) e.reflexion = R.reflexion.map(() => '');
    return e;
  }

  function pintarEditor() {
    const r = actual(), en = lengua === 'en', dl = en ? 'competencias-en' : 'competencias';
    const pestanas = `<div class="pestanas" role="tablist"><button type="button" role="tab" data-lengua="es" aria-selected="${!en}">Español</button><button type="button" role="tab" data-lengua="en" aria-selected="${en}">Inglés</button></div>`;
    let cuerpo;
    if (!r) {
      cuerpo = '<div class="vacio"><p>Esta rúbrica no tiene versión en inglés. Las clases en inglés la mostrarán en español.</p><button type="button" class="boton" id="crear-ingles">Escribir la versión en inglés</button></div>';
    } else {
      const comp = (p, v) => `<input type="text" list="${dl}" data-p="${p}" value="${esc(v)}" aria-label="Competencia">`;
      const matriz = r.criterios
        ? '<table class="tabla-rubrica edicion"><thead><tr><th>Criterio y competencia</th>' + r.escala.map((e, i) => `<th><span class="fila-q">${caja('escala.' + i, e, 'Nivel ' + (i + 1))}${!en && r.escala.length > 2 ? quitar('nivel', i, 'Quitar este nivel') : ''}</span></th>`).join('') + '</tr></thead><tbody>' +
          r.criterios.map((c, i) => `<tr><td class="crit">${caja(`criterios.${i}.nombre`, c.nombre, 'Nombre del criterio', 2)}${comp(`criterios.${i}.competencia`, c.competencia)}` +
            (en ? `<small>${esc(R.criterios[i].nombre)}</small>` : r.criterios.length > 1 ? `<button type="button" class="enlace" data-quitar="criterio" data-i="${i}">Quitar criterio</button>` : '') + '</td>' +
            c.niveles.map((n, j) => `<td>${caja(`criterios.${i}.niveles.${j}`, n, 'Descripción del nivel ' + (j + 1), 6)}</td>`).join('') + '</tr>').join('') + '</tbody></table>' +
          (en ? '' : '<p><button type="button" class="boton claro" data-agregar="criterio">+ Criterio</button> <button type="button" class="boton claro" data-agregar="nivel">+ Nivel</button></p>')
        : '<div class="campo"><span>Escala</span><div class="fila-escala">' + r.escala.map((e, i) => `<span class="fila-q">${caja('escala.' + i, e, 'Nivel ' + (i + 1))}${!en && r.escala.length > 2 ? quitar('nivel', i, 'Quitar este nivel') : ''}</span>`).join('') + '</div></div>' +
          '<div class="campo" style="margin-top: 14px;"><span>Ítems</span>' + r.items.map((x, i) => `<span class="fila-q">${caja('items.' + i, x, 'Ítem ' + (i + 1))}${!en && r.items.length > 1 ? quitar('item', i, 'Quitar este ítem') : ''}</span>`).join('') + '</div>' +
          (en ? '' : '<p><button type="button" class="boton claro" data-agregar="item">+ Ítem</button> <button type="button" class="boton claro" data-agregar="nivel">+ Nivel</button></p>');
      cuerpo = `<div class="formulario">
          <label class="campo ancho"><span>Nombre</span>${caja('nombre', r.nombre, 'Nombre')}</label>
          <label class="campo"><span>Instrumento</span>${caja('instrumento', r.instrumento, 'Instrumento')}</label>
          ${en ? '' : `<label class="campo"><span>Momento</span><select data-p="momento">${[...new Set([...Object.keys(MOMENTOS), r.momento])].map(m => `<option${m === r.momento ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
          <div class="campo ancho"><span>Quién evalúa</span><div class="opciones-radio">${Object.keys(AGENTES).map(a => `<label><input type="checkbox" data-agente="${a}"${r.agente.includes(a) ? ' checked' : ''}>${a}</label>`).join('')}</div></div>`}
          ${r.criterios ? '' : `<label class="campo ancho"><span>Competencias (separadas por coma)</span><input type="text" data-lista="competencias" value="${esc(r.competencias.join(', '))}"></label>`}
          <label class="campo ancho"><span>Cuándo usarla</span>${caja('uso', r.uso, 'Cuándo usarla', 2)}</label>
        </div><div style="margin-top: 22px;">${matriz}</div>
        <label class="campo" style="margin-top: 18px;"><span>Preguntas de reflexión (una por línea, opcional)</span><textarea data-lineas="reflexion">${esc((r.reflexion || []).join('\n'))}</textarea></label>` +
        (en ? '<p><button type="button" class="enlace" id="quitar-ingles">Quitar la versión en inglés</button></p>'
          : `<label class="campo" style="margin-top: 18px;"><span>Origen (opcional)</span>${caja('origen', r.origen || '', 'Origen')}</label>
        <div class="campo" style="margin-top: 18px;"><span>Fundamento</span>${Object.entries(FUENTES).map(([k, f]) => `<label class="fuente"><input type="checkbox" data-fuente="${k}"${(r.fuentes || []).includes(k) ? ' checked' : ''}> <span>${f.apa}</span></label>`).join('')}</div>`);
    }
    zona.innerHTML = pestanas + cuerpo + `<div class="barra-guardar"><button type="button" class="boton lacre" id="guardar">Guardar rúbrica</button> <a class="boton claro" href="${R.id ? '?r=' + R.id : 'index.html'}">Cancelar</a></div>`;
  }
  /* criterios, ítems y niveles cambian a la vez en los dos idiomas, para que siempre coincidan */
  const versiones = f => [R, R.en].filter(Boolean).forEach(f);
  function estructura(que, i) {
    const nuevo = i === undefined;
    versiones(v => {
      if (que === 'criterio') nuevo ? v.criterios.push({ nombre: '', competencia: v === R ? 'Científica' : 'Scientific', niveles: v.escala.map(() => '') }) : v.criterios.splice(i, 1);
      if (que === 'item') nuevo ? v.items.push('') : v.items.splice(i, 1);
      if (que === 'nivel') {
        nuevo ? v.escala.push('') : v.escala.splice(i, 1);
        (v.criterios || []).forEach(c => nuevo ? c.niveles.push('') : c.niveles.splice(i, 1));
      }
    });
    cambios = true;
    pintarEditor();
  }
  function escribir(el) {
    const r = actual();
    if (el.dataset.p) {
      const ruta = el.dataset.p.split('.'), k = ruta.pop();
      ruta.reduce((o, x) => o[x], r)[k] = el.value;
    } else if (el.dataset.lista) r[el.dataset.lista] = el.value.split(',').map(x => x.trim()).filter(Boolean);
    else if (el.dataset.lineas) r[el.dataset.lineas] = el.value.split('\n').map(x => x.trim()).filter(Boolean);
    else if (el.dataset.agente) R.agente = [...zona.querySelectorAll('[data-agente]:checked')].map(x => x.dataset.agente);
    else if (el.dataset.fuente) R.fuentes = [...zona.querySelectorAll('[data-fuente]:checked')].map(x => x.dataset.fuente);
    else return;
    cambios = true;
  }
  async function guardar() {
    if (R.en) {
      R.en.agente = R.agente.map(a => AGENTES[a] || a);
      R.en.momento = MOMENTOS[R.momento] || R.momento;
    }
    $('#guardar').disabled = true;
    const r = await pedir('/api/rubrica', R);
    if (!r) { $('#guardar').disabled = false; return; }
    const antes = JSON.parse(original), sin = o => { const c = clon(o); delete c.en; delete c.fuentes; delete c.origen; return JSON.stringify(c); };
    const vieja = R.id && R.en && sin(antes) !== sin(R) && JSON.stringify(antes.en) === JSON.stringify(R.en);
    const n = usan(r.rubrica).length;
    irCon('?r=' + r.rubrica, `Guardaste “${R.nombre}”.` + (n ? ` El cambio ya se ve en ${n} clase(s).` : '') + (vieja ? ' La versión en inglés no cambió: Revísala si hace falta.' : ''), r.copia);
  }
  function editar(base, titulo) {
    R = base; original = JSON.stringify(R);
    if (q.has('en')) lengua = 'en';
    $('#titulo').textContent = titulo;
    const n = R.id ? usan(R.id).length : 0;
    $('#bajada').textContent = n ? `La usan ${n} clase(s): Al guardar, el cambio aparece también en sus folios.` : 'Escribe directamente sobre la tabla.';
    pintarEditor();
    zona.addEventListener('input', e => escribir(e.target));
    addEventListener('beforeunload', e => { if (cambios) e.preventDefault(); });
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.lengua) { lengua = d.lengua; pintarEditor(); }
    else if (d.agregar) estructura(d.agregar);
    else if (d.quitar) estructura(d.quitar, +d.i);
    else if (b.id === 'crear-ingles') { R.en = inglesEnBlanco(); cambios = true; pintarEditor(); }
    else if (b.id === 'quitar-ingles') { if (confirm('¿Quitar la versión en inglés de esta rúbrica?')) { delete R.en; cambios = true; pintarEditor(); } }
    else if (b.id === 'guardar') guardar();
    else if (d.eliminar) {
      const r = BANCO.find(x => x.id === d.eliminar);
      if (!confirm(`¿Eliminar la rúbrica “${r.nombre}”?`)) return;
      const ok = await pedir('/api/rubrica/eliminar', { id: r.id });
      if (ok) irCon('', `Eliminaste “${r.nombre}”.`, ok.copia);
    }
  });

  conocerApp().then(() => {
    const buscar = k => BANCO.find(r => r.id === q.get(k));
    if (token && buscar('editar')) editar(clon(buscar('editar')), 'Editar rúbrica');
    else if (token && buscar('copiar')) {
      const c = clon(buscar('copiar'));
      delete c.id; c.nombre += ' (copia)'; if (c.en) c.en.nombre += ' (copy)';
      editar(c, 'Duplicar rúbrica');
    } else if (token && q.has('nueva')) editar(enBlanco(), 'Nueva rúbrica');
    else if (buscar('r')) verUna(buscar('r'));
    else verTodas();
    mostrarHecho();
  });
})();
