/* ============================================================
   libreta.js · motor de las clases (sin dependencias, funciona offline)

   Atajos
     → · Espacio · AvPág · N     avanzar (paso o folio)
     ← · RePág                   retroceder
     Inicio / Fin                primer o último folio
     P                           abrir ventana del presentador (notas, reloj, siguiente)
     F                           pantalla completa
     B o .                       telón negro
     R                           revelar respuesta del mini-quiz
     1 a 6 (Mayús resta)         sumar voto a la opción del quiz
     G                           ir a un folio
     ?                           ayuda

   Parámetros de URL
     ?presentador      vista del docente (se abre sola con P)
     ?imprimir         todos los folios en páginas, listo para PDF
     ?imprimir&notas   igual, con una página de notas tras cada folio
     ?revisar          marca rayas, comillas rectas, folios sin notas y citas pendientes
   ============================================================ */
(function () {
  'use strict';

  const W = 1280, H = 720;
  const qs = new URLSearchParams(location.search);
  const PRESENTADOR = qs.has('presentador');
  const IMPRIMIR = qs.has('imprimir');
  const CON_NOTAS = qs.has('notas');
  const REVISAR = qs.has('revisar');

  let dias = [], actual = 0, paso = 0, escenario = null, popup = null, inicioCrono = null;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const meta = n => { const m = $(`meta[name="${n}"]`); return m ? m.content : ''; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  /* idioma de los folios: <html lang="es-CO"> o <html lang="en">. La ventana del presentador y ?revisar son del docente y quedan en español */
  const EN = /^en/i.test(document.documentElement.lang);
  const L = (es, en) => EN ? en : es;
  const AYUDA_RELOJ = L('Clic: Iniciar o pausar · Doble clic: Reiniciar', 'Click: Start or pause · Double click: Reset');
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const titulo = d => { const h = $('h1, h2, .pregunta-grande, .enunciado, .hipotesis', d); return h ? h.textContent.trim() : ''; };

  /* ---------- Preparación de folios ---------- */
  function preparar() {
    escenario = $('.escenario');
    dias = $$('.escenario > .dia');
    let acumulado = 0;
    dias.forEach((d, n) => {
      const tipo = d.dataset.tipo || 'nota';
      const min = parseFloat(d.dataset.min || '0');
      d._inicio = acumulado; d._min = min; acumulado += min;
      if (!$('.rotulo', d)) {
        const r = document.createElement('header');
        r.className = 'rotulo';
        r.innerHTML = `<span>${esc(meta('curso'))}</span><span>${esc(meta('sesion'))}</span>`;
        d.prepend(r);
      }
      let auto = 0, max = 0;
      $$('.paso', d).forEach(p => {
        const k = p.dataset.paso ? parseInt(p.dataset.paso, 10) : auto + 1;
        auto = Math.max(auto, k);
        p.dataset.k = k;
        max = Math.max(max, k);
      });
      d._pasos = max;
    });
  }

  /* ---------- Navegación ---------- */
  function mostrar() {
    dias.forEach((d, n) => d.classList.toggle('activa', n === actual));
    const d = dias[actual];
    $$('.paso', d).forEach(p => {
      const k = +p.dataset.k;
      p.classList.toggle('visible', k <= paso);
      p.classList.toggle('ultimo', k === paso);
    });
    try { history.replaceState(null, '', '#' + (actual + 1) + (paso ? '.' + paso : '')); } catch (e) { /* file:// en algunos navegadores */ }
    const barra = $('.progreso span');
    if (barra) barra.style.width = ((actual + 1) / dias.length * 100) + '%';
    if (actual > 0 && inicioCrono === null) inicioCrono = Date.now();
    ajustarRubrica(d);
    document.dispatchEvent(new CustomEvent('libreta:folio', { detail: { dia: d, indice: actual, paso } }));
    if (PRESENTADOR) actualizarPresentador();
    else avisar();
  }
  function siguiente() {
    const d = dias[actual];
    if (paso < d._pasos) paso++;
    else if (actual < dias.length - 1) { actual++; paso = 0; }
    mostrar();
  }
  function anterior() {
    if (paso > 0) paso--;
    else if (actual > 0) { actual--; paso = dias[actual]._pasos; }
    mostrar();
  }
  function irA(n, p) {
    actual = limitar(n || 0, 0, dias.length - 1);
    paso = limitar(p || 0, 0, dias[actual]._pasos);
    mostrar();
  }
  function ejecutar(accion, n) {
    if (accion === 'sig') siguiente();
    else if (accion === 'ant') anterior();
    else if (accion === 'ir') irA(n, 0);
  }
  /* En el presentador las órdenes viajan a la ventana proyectada, que responde con su estado. */
  function ordenar(accion, n) {
    if (PRESENTADOR && window.opener && !window.opener.closed) {
      window.opener.postMessage({ libreta: 'orden', accion, n }, '*');
      return;
    }
    ejecutar(accion, n);
  }
  function avisar() {
    if (popup && !popup.closed) popup.postMessage({ libreta: 'estado', actual, paso }, '*');
  }
  function reenviar(msg) {
    if (PRESENTADOR) { if (window.opener && !window.opener.closed) window.opener.postMessage(msg, '*'); }
    else if (popup && !popup.closed) popup.postMessage(msg, '*');
  }

  function escalar() {
    if (IMPRIMIR) return;
    const cont = escenario.parentElement;
    const w = cont === document.body ? innerWidth : cont.clientWidth;
    const h = cont === document.body ? innerHeight : cont.clientHeight;
    const s = Math.min(w / W, h / H);
    escenario.style.transform = `translate(-50%, -50%) scale(${s})`;
    const mini = $('.p-mini');
    if (mini) mini.style.transform = `scale(${mini.parentElement.clientWidth / W})`;
  }

  /* ---------- Acciones sincronizadas (quiz) ---------- */
  function accion(a, remota) {
    const q = $('.quiz', dias[actual]);
    if (q) {
      if (a.tipo === 'revelar') q.classList.toggle('revelado');
      else if (a.tipo === 'voto') votar(q, a.idx, a.delta);
      else if (a.tipo === 'fijar') votar(q, a.idx, 0, a.valor);
    }
    if (!remota) reenviar({ libreta: 'accion', a });
  }

  function montarQuiz(q) {
    const letras = 'ABCDEFGH';
    const ops = $$('.opcion', q);
    if (ops.length > 4) q.classList.add('muchas');
    const esRonda2 = q.dataset.ronda === '2';
    ops.forEach((o, idx) => {
      o.setAttribute('tabindex', '-1');
      o.insertAdjacentHTML('afterbegin', `<span class="letra">${letras[idx]}</span>`);
      o.insertAdjacentHTML('beforeend', '<span class="votos">0</span><span class="barra"></span>' + (esRonda2 ? '<span class="previo"></span>' : ''));
      o.dataset.votos = 0;
      o.addEventListener('click', ev => { o.blur(); accion({ tipo: 'voto', idx, delta: ev.shiftKey || ev.altKey ? -1 : 1 }); });
      o.addEventListener('contextmenu', ev => { ev.preventDefault(); accion({ tipo: 'voto', idx, delta: -1 }); });
      $('.votos', o).addEventListener('dblclick', ev => {
        ev.stopPropagation();
        const v = prompt('Número de votos para la opción ' + letras[idx] + ':', o.dataset.votos);
        if (v !== null && !isNaN(parseInt(v, 10))) accion({ tipo: 'fijar', idx, valor: parseInt(v, 10) });
      });
    });
    const conRespuesta = !!$('[data-correcta]', q);
    if (!$('.pie-quiz', q)) {
      q.insertAdjacentHTML('beforeend', '<div class="pie-quiz solo-pantalla"><span class="total">' + L('0 votos · clic suma, clic derecho resta, doble clic en la cifra para escribirla', '0 votes · click adds, right click subtracts, double click the number to type it') + '</span>' +
        (conRespuesta ? '<button class="boton-revelar" type="button">' + L('Revelar', 'Reveal') + ' (R)</button>' : '') + '</div>');
    }
    if (conRespuesta) $('.boton-revelar', q).addEventListener('click', e => { e.currentTarget.blur(); accion({ tipo: 'revelar' }); });
  }
  /* La ronda 2 de una pregunta muestra cuántos votos tuvo cada opción en la ronda 1. */
  function compararRondas(q) {
    if (q.dataset.ronda !== '1' || !q.dataset.pregunta) return;
    const otra = $(`.quiz[data-pregunta="${q.dataset.pregunta}"][data-ronda="2"]`);
    if (!otra) return;
    const a = $$('.opcion', q), b = $$('.opcion', otra);
    b.forEach((o, i) => { const p = $('.previo', o); if (p && a[i]) p.textContent = L('1.ª ronda: ', 'Round 1: ') + (a[i].dataset.votos || 0); });
  }
  function votar(q, idx, delta, valor) {
    const ops = $$('.opcion', q);
    const o = ops[idx];
    if (!o) return;
    o.dataset.votos = valor !== undefined ? Math.max(0, valor) : Math.max(0, (+o.dataset.votos || 0) + delta);
    const total = ops.reduce((s, x) => s + (+x.dataset.votos || 0), 0);
    ops.forEach(x => {
      const n = +x.dataset.votos || 0;
      $('.votos', x).textContent = n;
      $('.barra', x).style.width = (total ? n / total * 100 : 0) + '%';
    });
    const t = $('.total', q);
    if (t) t.textContent = total + (total === 1 ? L(' voto', ' vote') : L(' votos', ' votes'));
    compararRondas(q);
  }

  /* ---------- Reloj de arena (tiempo exacto, aunque la pestaña se pause) ---------- */
  let nArena = 0;
  function montarArena(el) {
    const total = parseInt(el.dataset.seg || '240', 10) * 1000;
    const id = 'arena' + (++nArena);
    el.innerHTML = `
      <svg viewBox="0 0 200 300" class="arena-svg" aria-hidden="true">
        <defs>
          <clipPath id="${id}a"><path d="M40 18 C40 90 92 120 96 150 L104 150 C108 120 160 90 160 18 Z"/></clipPath>
          <clipPath id="${id}b"><path d="M96 150 C92 180 40 210 40 282 L160 282 C160 210 108 180 104 150 Z"/></clipPath>
        </defs>
        <path class="vidrio" d="M40 18 C40 90 92 120 96 150 C92 180 40 210 40 282 L160 282 C160 210 108 180 104 150 C108 120 160 90 160 18 Z"/>
        <rect class="arena-sup" clip-path="url(#${id}a)" x="0" width="200"/>
        <rect class="arena-inf" clip-path="url(#${id}b)" x="0" width="200"/>
        <line class="chorro" x1="100" x2="100" y1="150"/>
        <path class="vidrio-borde" d="M40 18 C40 90 92 120 96 150 C92 180 40 210 40 282 M160 18 C160 90 108 120 104 150 C108 180 160 210 160 282"/>
        <rect class="marco" x="18" y="6" width="164" height="12" rx="3"/><rect class="marco" x="18" y="282" width="164" height="12" rx="3"/>
        <line class="poste" x1="26" y1="18" x2="26" y2="282"/><line class="poste" x1="174" y1="18" x2="174" y2="282"/>
      </svg>
      <span class="cifra-t"></span>
      <span class="ayuda solo-pantalla">${AYUDA_RELOJ}</span>`;
    const sup = $('.arena-sup', el), inf = $('.arena-inf', el), chorro = $('.chorro', el), cifra = $('.cifra-t', el);
    let acumulado = 0, desde = null, raf = null;
    const transcurrido = () => Math.min(total, acumulado + (desde ? Date.now() - desde : 0));
    const pintar = () => {
      const t = transcurrido(), f = t / total;
      const ys = 40 + f * 110;
      sup.setAttribute('y', ys); sup.setAttribute('height', Math.max(0, 150 - ys));
      const yi = 282 - f * 104;
      inf.setAttribute('y', yi); inf.setAttribute('height', 282 - yi);
      chorro.setAttribute('y2', yi);
      chorro.style.opacity = desde && f < 1 ? 1 : 0;
      const resto = Math.ceil((total - t) / 1000);
      cifra.textContent = Math.floor(resto / 60) + ':' + pad(resto % 60);
      el.classList.toggle('poco', resto <= 30 && resto > 0);
      el.classList.toggle('fin', t >= total);
      if (t >= total && desde) { acumulado = total; desde = null; el.classList.remove('corriendo'); }
      if (desde) raf = requestAnimationFrame(pintar);
    };
    el.addEventListener('click', () => {
      if (desde) { acumulado = transcurrido(); desde = null; cancelAnimationFrame(raf); el.classList.remove('corriendo'); pintar(); }
      else if (transcurrido() < total) { desde = Date.now(); el.classList.add('corriendo'); pintar(); }
    });
    el.addEventListener('dblclick', () => { cancelAnimationFrame(raf); acumulado = 0; desde = null; el.classList.remove('corriendo'); pintar(); });
    pintar();
  }

  /* ---------- Temporizador ---------- */
  function montarTemporizador(t) {
    const total = parseInt(t.dataset.seg || '300', 10);
    let resto = total, id = null;
    t.innerHTML = '<span class="cifra-t"></span><span class="ayuda solo-pantalla">' + AYUDA_RELOJ + '</span>';
    const pintar = () => {
      $('.cifra-t', t).textContent = Math.floor(resto / 60) + ':' + pad(resto % 60);
      t.classList.toggle('poco', resto <= 60 && resto > 0);
      t.classList.toggle('fin', resto === 0);
    };
    const parar = () => { clearInterval(id); id = null; t.classList.remove('corriendo'); };
    t.addEventListener('click', () => {
      if (id) return parar();
      t.classList.add('corriendo');
      id = setInterval(() => { if (resto > 0) { resto--; pintar(); } if (resto === 0) parar(); }, 1000);
    });
    t.addEventListener('dblclick', () => { parar(); resto = total; pintar(); });
    pintar();
  }

  /* ---------- Teclado ---------- */
  function teclado(e) {
    const t = e.target;
    if (t && t.closest) {
      if (t.closest('input[type="range"]') && /^(Arrow|Home|End)/.test(e.key)) return;
      if (t.closest('input:not([type="range"]):not([type="checkbox"]), textarea, select, [contenteditable]')) return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (/^Digit[1-6]$/.test(e.code) && $('.quiz', dias[actual])) {
      accion({ tipo: 'voto', idx: +e.code.slice(5) - 1, delta: e.shiftKey ? -1 : 1 });
    } else if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n', 'N'].includes(k)) { e.preventDefault(); ordenar('sig'); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); ordenar('ant'); }
    else if (k === 'Home') ordenar('ir', 0);
    else if (k === 'End') ordenar('ir', dias.length - 1);
    else if (k === 'p' || k === 'P') { if (!PRESENTADOR) abrirPresentador(); }
    else if (k === 'f' || k === 'F') pantallaCompleta();
    else if (k === 'b' || k === 'B' || k === '.') $('.telon').classList.toggle('on');
    else if (k === 'r' || k === 'R') accion({ tipo: 'revelar' });
    else if (k === 'g' || k === 'G') { const n = prompt('Ir al folio:'); if (n) ordenar('ir', parseInt(n, 10) - 1); }
    else if (k === '?') $('.ayuda-teclas').classList.toggle('on');
    else if (k === 'Escape') { $('.ayuda-teclas').classList.remove('on'); $('.telon').classList.remove('on'); }
  }
  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  }

  /* ---------- Presentador ---------- */
  function abrirPresentador() {
    const base = location.href.split('#')[0].split('?')[0];
    popup = window.open(`${base}?presentador#${actual + 1}.${paso}`, 'libreta-presentador', 'width=1280,height=800');
  }
  function montarPresentador() {
    document.documentElement.classList.add('modo-presentador');
    document.title = 'Presentador · ' + document.title;
    const ui = document.createElement('div');
    ui.className = 'presentador';
    ui.innerHTML = `
      <div class="p-barra">
        <span class="p-reloj"></span>
        <button class="p-crono" type="button" title="Clic para reiniciar el cronómetro">00:00</button>
        <span class="p-ritmo"></span>
        <span class="p-folio"></span>
      </div>
      <div class="p-actual"></div>
      <div class="p-lado">
        <div class="p-sig-titulo">Sigue</div>
        <div class="p-siguiente"><div class="p-mini"></div></div>
        <div class="p-notas"></div>
      </div>`;
    document.body.appendChild(ui);
    $('.p-actual', ui).appendChild(escenario);
    $('.p-crono', ui).addEventListener('click', e => { e.currentTarget.blur(); inicioCrono = Date.now(); tic(); });
    setInterval(tic, 1000);
    if (window.opener) window.opener.postMessage({ libreta: 'hola' }, '*');
  }
  function tic() {
    const ahora = new Date();
    $('.p-reloj').textContent = ahora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const d = dias[actual];
    if (inicioCrono === null) { $('.p-crono').textContent = '00:00'; $('.p-ritmo').textContent = 'el cronómetro arranca al pasar de la portada'; return; }
    const seg = Math.floor((Date.now() - inicioCrono) / 1000);
    $('.p-crono').textContent = pad(Math.floor(seg / 60)) + ':' + pad(seg % 60);
    const dif = seg / 60 - (d._inicio + d._min);
    const r = $('.p-ritmo');
    r.classList.remove('atrasado', 'adelantado');
    if (dif > 1) { r.textContent = `vas ${Math.round(dif)} min atrasado`; r.classList.add('atrasado'); }
    else if (seg / 60 < d._inicio - 1) { r.textContent = `vas ${Math.round(d._inicio - seg / 60)} min adelantado`; r.classList.add('adelantado'); }
    else r.textContent = 'a tiempo';
  }
  function actualizarPresentador() {
    const d = dias[actual];
    const notas = $('.notas', d);
    $('.p-notas').innerHTML =
      `<div class="p-plan">Plan: min ${d._inicio} a ${d._inicio + d._min}${d._pasos ? ' · paso ' + paso + ' de ' + d._pasos : ''}</div>` +
      (notas ? notas.innerHTML : '<p><em>Sin notas para este folio.</em></p>');
    const mini = $('.p-mini');
    mini.innerHTML = '';
    let sig = null, limite = Infinity;
    if (paso < d._pasos) { sig = d; limite = paso + 1; $('.p-sig-titulo').textContent = 'Sigue: paso ' + (paso + 1) + ' de este folio'; }
    else if (actual < dias.length - 1) { sig = dias[actual + 1]; $('.p-sig-titulo').textContent = 'Sigue: folio ' + pad(actual + 2) + ' · ' + titulo(sig).slice(0, 60); }
    else $('.p-sig-titulo').textContent = 'Último folio';
    if (sig) {
      const c = sig.cloneNode(true);
      c.classList.add('activa');
      $$('.paso', c).forEach(p => p.classList.toggle('visible', +p.dataset.k <= limite));
      mini.appendChild(c);
    }
    $('.p-folio').textContent = `Folio ${actual + 1} / ${dias.length}`;
    tic();
    requestAnimationFrame(escalar);
  }

  /* ---------- Impresión y PDF ---------- */
  function prepararImpresion() {
    document.documentElement.classList.add('modo-impresion');
    dias.forEach(ajustarRubrica);
    if (!CON_NOTAS) return;
    dias.forEach((d, n) => {
      const notas = $('.notas', d);
      const pg = document.createElement('section');
      pg.className = 'pagina-notas';
      pg.innerHTML = `<header class="rotulo"><span>${esc(meta('curso'))}</span><span class="rotulo-tipo">${L('Notas del docente', 'Teacher notes')}</span><span>${L('Folio', 'Slide')} ${pad(n + 1)}${d._min ? ' · ' + d._min + ' min' : ''}</span></header>` +
        `<h3>${esc(titulo(d))}</h3>` + (notas ? notas.innerHTML : `<p><em>${L('Sin notas.', 'No notes.')}</em></p>`);
      d.after(pg);
    });
  }

  /* ---------- Rúbrica de la sesión (desde rubricas/banco.js) ---------- */
  function montarRubrica(d) {
    const id = d.dataset.rubrica;
    let caja = $('.rubrica-folio', d);
    if (!caja) { caja = document.createElement('div'); caja.className = 'rubrica-folio'; const n = $('.notas', d); n ? d.insertBefore(caja, n) : d.appendChild(caja); }
    const base = (window.RUBRICAS || []).find(x => x.id === id);
    const r = base && EN && base.en ? { ...base, ...base.en } : base;
    if (!r) { caja.innerHTML = `<p class="foto-vacia">No encontré la rúbrica “${esc(id || '')}”. Revisa que la clase cargue ../../rubricas/banco.js y que el id exista.</p>`; return; }
    if (!$('h2', d)) d.insertBefore(Object.assign(document.createElement('h2'), { textContent: r.nombre }), caja);
    const info = `<p class="rub-meta">${esc(r.instrumento)} · ${esc(r.agente.join(', '))} · ${L('Competencias', 'Competencies')}: ${esc(r.competencias.join(', '))}</p>`;
    let tabla;
    if (r.criterios) {
      tabla = '<table><thead><tr><th>' + L('Criterio', 'Criterion') + '</th><th>' + L('Competencia', 'Competency') + '</th><th>' + L('Desempeño esperado', 'Expected performance') + ': ' + esc(r.escala[0]) + '</th></tr></thead><tbody>' +
        r.criterios.map(c => `<tr><td class="crit">${esc(c.nombre)}</td><td class="comp">${esc(c.competencia)}</td><td>${esc(c.niveles[0])}</td></tr>`).join('') + '</tbody></table>' +
        '<div class="rub-escala">' + r.escala.map(e => `<span>${esc(e)}</span>`).join('') + '</div>';
    } else {
      tabla = '<table><thead><tr><th>' + L('Ítem', 'Item') + '</th><th>' + L('Escala', 'Scale') + '</th></tr></thead><tbody>' +
        r.items.map(i => `<tr><td>${esc(i)}</td><td class="escala-c">${esc(r.escala.join(' · '))}</td></tr>`).join('') + '</tbody></table>';
    }
    caja.innerHTML = info + tabla;
    if ((r.criterios || r.items).length > 5) caja.classList.add('compacta');
  }
  /* Una rúbrica editada puede crecer: Se reduce hasta que quepa en el folio */
  function ajustarRubrica(d) {
    const caja = $('.rubrica-folio', d);
    if (!caja || caja.dataset.ajustada || !d.offsetHeight) return;
    caja.dataset.ajustada = '1';
    for (let z = 1; z > 0.5 && caja.offsetTop * 1 + caja.getBoundingClientRect().height / (d.getBoundingClientRect().height / H) > H - 40; z -= 0.05) caja.style.zoom = z - 0.05;
  }

  /* ---------- Video: YouTube, Vimeo o archivo propio ---------- */
  const segundos = s => /^\d+(:\d+)+$/.test(s || '') ? s.split(':').reduce((a, x) => a * 60 + +x, 0) : parseInt(s, 10) || 0;
  function fuenteVideo(el) {
    const src = (el.dataset.src || '').trim(), ini = segundos(el.dataset.inicio), fin = segundos(el.dataset.fin);
    let m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(src);
    if (m) return { marco: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&hl=${EN ? 'en' : 'es'}` + (ini ? '&start=' + ini : '') + (fin ? '&end=' + fin : ''),
      enlace: `https://www.youtube.com/watch?v=${m[1]}` + (ini ? '&t=' + ini + 's' : '') };
    m = /vimeo\.com\/(?:video\/)?(\d+)/.exec(src);
    if (m) return { marco: `https://player.vimeo.com/video/${m[1]}?autoplay=1` + (ini ? '#t=' + ini + 's' : ''), enlace: src };
    if (/\.(mp4|webm|ogv|m4v)$/i.test(src)) return { archivo: src + (ini || fin ? '#t=' + ini + (fin ? ',' + fin : '') : ''), enlace: src };
    return /^https?:\/\//.test(src) ? { enlace: src } : null;
  }
  function portadaVideo(el) {
    const v = fuenteVideo(el);
    el.classList.remove('viendo');
    el.innerHTML = v ? `<button type="button" class="ver-video"><span class="triangulo"></span><b>${esc(el.dataset.titulo || L('Ver el video', 'Watch the video'))}</b></button><a class="enlace-video" href="${esc(v.enlace)}" target="_blank" rel="noopener">${esc(v.enlace)}</a>`
      : `<span class="sin-video">${L('Falta el enlace del video', 'The video link is missing')}</span>`;
  }
  function verVideo(el) {
    const v = fuenteVideo(el);
    if (!v) return;
    // YouTube no deja incrustar en una página abierta con doble clic (file://): Se abre en otra pestaña
    if (PRESENTADOR || (!v.marco && !v.archivo) || (v.marco && location.protocol === 'file:')) { if (!PRESENTADOR) window.open(v.enlace, '_blank', 'noopener'); return; }
    el.classList.add('viendo');
    el.innerHTML = v.archivo ? `<video src="${esc(v.archivo)}" controls autoplay></video>`
      : `<iframe src="${esc(v.marco)}" title="${esc(el.dataset.titulo || 'Video')}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
  function montarVideo(el) {
    portadaVideo(el);
    el.addEventListener('click', e => { if (e.target.closest('.ver-video')) { e.target.closest('.ver-video').blur(); verVideo(el); } });
  }
  function vigilarVideos() {
    // al salir del folio el video se detiene
    document.addEventListener('libreta:folio', e => $$('.video.viendo').forEach(v => { if (!e.detail.dia.contains(v)) portadaVideo(v); }));
    // tras un clic en el reproductor, las flechas y el control inalámbrico siguen moviendo los folios
    addEventListener('blur', () => setTimeout(() => {
      const a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && a.closest('.video') && !document.fullscreenElement) { a.blur(); window.focus(); }
    }, 200));
  }

  /* ---------- Revisión de estilo ---------- */
  function revisar() {
    const hallazgos = [];
    const anotar = (d, tipo, texto) => hallazgos.push({ folio: d ? dias.indexOf(d) + 1 : '·', tipo, texto: (texto || '').trim().slice(0, 90) });
    dias.forEach(d => {
      const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const p = n.parentElement;
        if (!p || p.closest('script, style, code')) continue;
        const t = n.nodeValue;
        if (t.includes('—')) { anotar(d, 'Raya (—)', t); p.classList.add('marca-estilo'); }
        if (/["']/.test(t)) { anotar(d, 'Comillas rectas', t); p.classList.add('marca-estilo'); }
        if (/:\s+[a-záéíóúñü]/.test(t) && !/https?:/.test(t)) { anotar(d, 'Minúscula después de dos puntos', t); p.classList.add('marca-estilo'); }
      }
      if (d.dataset.tipo !== 'portada' && !$('.notas', d)) anotar(d, 'Folio sin notas del docente', titulo(d));
      if (['dato', 'explicacion', 'video'].includes(d.dataset.tipo) && !$('.cita', d)) anotar(d, 'Explicación sin referencia en la esquina', titulo(d));
      if (['dato', 'explicacion', 'video'].includes(d.dataset.tipo) && !$('.nota-clave', d)) anotar(d, 'Explicación sin “Nota:”', titulo(d));
      if (d.dataset.tipo === 'orientadora' && $$('.opcion', d).length < 5) anotar(d, 'Pregunta orientadora con menos de 5 opciones', titulo(d));
      $$('.nota-clave', d).forEach(x => { if (/^[a-záéíóúñü]/.test(x.textContent.trim())) anotar(d, 'La “Nota:” debe empezar con mayúscula', x.textContent); });
      $$('.por-verificar', d).forEach(x => anotar(d, 'Cita por verificar', x.textContent));
      $$('.video', d).forEach(x => { if (!fuenteVideo(x)) anotar(d, 'Video sin enlace', titulo(d)); });
      $$('.foto-vacia', d).forEach(x => anotar(d, 'Pendiente del docente (imagen o video)', x.textContent));
    });
    if (!$('[data-sim]')) anotar(null, 'Interactivo', 'La clase no tiene ningún gráfico interactivo (data-sim)');
    const total = dias.reduce((s, d) => s + d._min, 0);
    const dur = parseFloat(meta('duracion') || '0');
    if (dur && Math.abs(total - dur) > 0.01) anotar(null, 'Tiempo', `Los folios suman ${total} min y la clase dura ${dur} min`);
    const panel = document.createElement('div');
    panel.className = 'panel-revision solo-pantalla';
    panel.innerHTML = `<h4>Revisión de estilo · ${hallazgos.length} hallazgo(s)</h4>` +
      (hallazgos.length ? '<ol>' + hallazgos.map(h => `<li><b>Folio ${h.folio}</b> · ${esc(h.tipo)}${h.texto ? ': ' + esc(h.texto) : ''}</li>`).join('') + '</ol>'
        : `<p>Sin hallazgos. Los folios suman ${total} min.</p>`);
    document.body.appendChild(panel);
    console.table(hallazgos);
  }

  /* ---------- Arranque ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    preparar();
    $$('.quiz').forEach(montarQuiz);
    $$('.temporizador').forEach(montarTemporizador);
    $$('.reloj-arena').forEach(montarArena);
    $$('.video').forEach(montarVideo);
    vigilarVideos();
    $$('.dia[data-tipo="rubrica"]').forEach(montarRubrica);
    if (window.LibretaSims) window.LibretaSims.montarTodo(document);
    if (IMPRIMIR) { prepararImpresion(); return; }

    document.body.insertAdjacentHTML('beforeend',
      '<div class="progreso solo-pantalla"><span></span></div><div class="telon"></div>' +
      '<div class="ayuda-teclas"><div class="etiqueta"><dl>' +
      '<dt><kbd>→</kbd> <kbd>Espacio</kbd></dt><dd>avanzar</dd><dt><kbd>←</kbd></dt><dd>retroceder</dd>' +
      '<dt><kbd>P</kbd></dt><dd>ventana del presentador</dd><dt><kbd>F</kbd></dt><dd>pantalla completa</dd>' +
      '<dt><kbd>B</kbd></dt><dd>telón negro</dd><dt><kbd>R</kbd></dt><dd>revelar respuesta del quiz</dd>' +
      '<dt><kbd>1</kbd>…<kbd>6</kbd></dt><dd>sumar voto (Mayús resta)</dd><dt><kbd>G</kbd></dt><dd>ir a folio</dd>' +
      '<dt><kbd>Ctrl</kbd>+<kbd>P</kbd></dt><dd>imprimir o guardar PDF</dd></dl></div></div>');
    if (PRESENTADOR) { $('.progreso').remove(); montarPresentador(); }
    else $('.progreso').addEventListener('click', e => ordenar('ir', Math.floor(e.clientX / innerWidth * dias.length)));

    const leerHash = () => {
      const m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
      if (!m) return false;
      const n = limitar(parseInt(m[1], 10) - 1, 0, dias.length - 1);
      const p = limitar(parseInt(m[2] || '0', 10), 0, dias[n]._pasos);
      if (n === actual && p === paso) return false;
      actual = n; paso = p;
      return true;
    };
    leerHash();
    mostrar();
    addEventListener('hashchange', () => { if (leerHash()) mostrar(); });
    escalar();
    addEventListener('resize', escalar);
    addEventListener('keydown', teclado);
    addEventListener('message', e => {
      const msg = e.data;
      if (!msg || !msg.libreta) return;
      if (msg.libreta === 'hola' && !PRESENTADOR) { popup = e.source; avisar(); }
      else if (msg.libreta === 'orden' && !PRESENTADOR) { popup = popup || e.source; ejecutar(msg.accion, msg.n); }
      else if (msg.libreta === 'estado' && PRESENTADOR) { actual = msg.actual; paso = msg.paso; mostrar(); }
      else if (msg.libreta === 'accion') accion(msg.a, true);
    });
    addEventListener('beforeprint', () => document.documentElement.classList.add('modo-impresion'));
    addEventListener('afterprint', () => document.documentElement.classList.remove('modo-impresion'));
    if (REVISAR) revisar();
  });
})();
