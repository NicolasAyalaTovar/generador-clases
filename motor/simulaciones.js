/* ============================================================
   simulaciones.js · elementos vivos de la libreta
   Se montan solos sobre cualquier elemento con data-sim:
     data-sim="crecimiento"       crecimiento exponencial frente a logístico
     data-sim="hardy-weinberg"    deriva génica en varias poblaciones
     data-sim="indice-mitotico"   tabla de conteos del laboratorio, editable en vivo
     data-sim="gametos"           combinaciones de cromosomas en los gametos (2^n) por segregación independiente
   Todo se dibuja en canvas con la paleta de la libreta; no hay dependencias.
   ============================================================ */
(function () {
  'use strict';

  const C = { tinta: '#2a2119', suave: '#6b5c49', linea: '#d8ccb0', lacre: '#9b3a26', azul: '#2f4b63', musgo: '#4f6136', ocre: '#b07d23', papel: '#fbf7ec' };
  const SERIES = [C.azul, C.lacre, C.musgo, C.ocre, '#6d4c7d', '#3d7a78', '#8a5a3c', '#55606e', '#a0522d', '#4a6b8a'];
  const MONO = '13px "IBM Plex Mono", Consolas, monospace';
  const MANO = '24px Caveat, "Segoe Print", cursive';
  const redibujos = [];

  const fmt = v => {
    if (!isFinite(v)) return '∞';
    if (Math.abs(v) >= 1e9) return (v / 1e9).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' mil M';
    if (Math.abs(v) >= 1e6) return (v / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' M';
    if (Math.abs(v) >= 100) return Math.round(v).toLocaleString('es-CO');
    return (Math.round(v * 100) / 100).toLocaleString('es-CO');
  };
  const techo = v => {
    if (v <= 0) return 1;
    const e = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
  };

  function estructura(el) {
    el.classList.add('sim');
    el.insertAdjacentHTML('beforeend', '<div class="sim-grafica"></div><div class="sim-panel"><div class="sim-controles pila"></div><div class="sim-lectura"></div></div>');
    return { grafica: el.querySelector('.sim-grafica'), controles: el.querySelector('.sim-controles'), lectura: el.querySelector('.sim-lectura') };
  }
  function lienzo(padre, w, h) {
    const c = document.createElement('canvas');
    c.width = w * 2; c.height = h * 2;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    padre.appendChild(c);
    const ctx = c.getContext('2d');
    ctx.scale(2, 2);
    return { c, ctx, w, h, a: null };
  }
  function ejes(L, xmax, ymax, ex, ey) {
    const { ctx, w, h } = L;
    const a = L.a = { x: 70, y: 16, w: w - 90, h: h - 66 };
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = C.papel; ctx.fillRect(0, 0, w, h);
    ctx.font = MONO; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = a.y + a.h - i * a.h / 5;
      ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.moveTo(a.x, y); ctx.lineTo(a.x + a.w, y); ctx.stroke();
      ctx.fillStyle = C.suave; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(fmt(ymax * i / 5), a.x - 8, y);
      const x = a.x + i * a.w / 5;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(fmt(xmax * i / 5), x, a.y + a.h + 8);
    }
    ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y + a.h); ctx.lineTo(a.x + a.w, a.y + a.h); ctx.stroke();
    ctx.fillStyle = C.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(ex, a.x + a.w / 2, a.y + a.h + 30);
    ctx.save(); ctx.translate(14, a.y + a.h / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle'; ctx.fillText(ey, 0, 0); ctx.restore();
  }
  function serie(L, xmax, ymax, pts, color, ancho = 2.5, guion = []) {
    const { ctx, a } = L;
    ctx.save();
    ctx.beginPath(); ctx.rect(a.x, a.y - 2, a.w + 2, a.h + 2); ctx.clip();
    ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.setLineDash(guion); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const px = a.x + x / xmax * a.w, py = a.y + a.h - Math.min(y, ymax * 1.05) / ymax * a.h;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    });
    ctx.stroke(); ctx.restore();
  }
  function leyenda(L, items) {
    const { ctx, a } = L;
    ctx.font = MANO; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    items.forEach(([texto, color, guion], i) => {
      const y = a.y + 18 + i * 28;
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash(guion || []);
      ctx.beginPath(); ctx.moveTo(a.x + 16, y); ctx.lineTo(a.x + 50, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = color; ctx.fillText(texto, a.x + 58, y);
    });
  }
  function control(padre, et, min, max, paso, val, f) {
    const l = document.createElement('label');
    l.className = 'control';
    l.innerHTML = `<span>${et}</span><output></output><input type="range" min="${min}" max="${max}" step="${paso}" value="${val}">`;
    padre.appendChild(l);
    const i = l.querySelector('input'), o = l.querySelector('output');
    const pintar = () => { o.textContent = f ? f(+i.value) : i.value; };
    pintar(); i.addEventListener('input', pintar);
    return i;
  }
  function casilla(padre, et, marcada) {
    const l = document.createElement('label');
    l.className = 'control check';
    l.innerHTML = `<input type="checkbox" ${marcada ? 'checked' : ''}><span>${et}</span>`;
    padre.appendChild(l);
    return l.querySelector('input');
  }
  function boton(padre, texto) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'solo-pantalla'; b.textContent = texto;
    padre.appendChild(b);
    b.addEventListener('click', () => b.blur());
    return b;
  }

  /* ---------- Crecimiento: exponencial frente a logístico ---------- */
  function crecimiento(el) {
    const d = el.dataset;
    const ui = estructura(el);
    const L = lienzo(ui.grafica, +d.ancho || 720, +d.alto || 400);
    const r = control(ui.controles, 'Tasa de crecimiento r', 0.05, 1, 0.05, d.r || 0.5, v => v.toFixed(2));
    const K = control(ui.controles, d.etiquetaK || 'Capacidad de carga K', 100, 2000, 50, d.k || 1000);
    const N0 = control(ui.controles, 'Inicial N₀', 1, 100, 1, d.n0 || 10);
    const libre = casilla(ui.controles, d.mostrarLibre || 'Mostrar crecimiento sin freno', d.libre !== 'no');
    const anim = boton(ui.controles, '▶ Animar');
    const T = +d.t || 30;
    const etiReg = d.etiquetaRegulado || 'con regulación (logístico)';
    const etiLib = d.etiquetaLibre || 'sin freno (exponencial)';
    let hasta = T, timer = null;

    function dibujar() {
      const rr = +r.value, kk = +K.value;
      let a = +N0.value, b = +N0.value;
      const reg = [[0, a]], lib = [[0, b]];
      for (let t = 1; t <= T; t++) {
        a = a + rr * a * (1 - a / kk);
        b = b * (1 + rr);
        reg.push([t, a]); lib.push([t, b]);
      }
      const ymax = techo(kk * 1.5);
      ejes(L, T, ymax, d.ejeX || 'generaciones', d.unidad || 'individuos');
      serie(L, T, ymax, [[0, kk], [T, kk]], C.ocre, 1.5, [6, 6]);
      L.ctx.font = MANO; L.ctx.fillStyle = C.ocre; L.ctx.textAlign = 'right'; L.ctx.textBaseline = 'bottom';
      L.ctx.fillText(d.etiquetaK || 'K, capacidad de carga', L.a.x + L.a.w - 6, L.a.y + L.a.h - kk / ymax * L.a.h - 4);
      if (libre.checked) serie(L, T, ymax, lib.slice(0, hasta + 1), C.lacre, 3, [2, 7]);
      serie(L, T, ymax, reg.slice(0, hasta + 1), C.musgo, 3.5);
      leyenda(L, libre.checked ? [[etiReg, C.musgo], [etiLib, C.lacre, [2, 7]]] : [[etiReg, C.musgo]]);
      const fa = reg[T][1], fb = lib[T][1];
      ui.lectura.innerHTML =
        `<p>Tras <b>${T}</b> ${d.ejeX || 'generaciones'}:</p>` +
        `<p><span style="color:${C.musgo}">■</span> regulado ≈ <b>${fmt(fa)}</b><br>` +
        (libre.checked ? `<span style="color:${C.lacre}">■</span> sin freno ≈ <b>${fmt(fb)}</b> <span class="mano lacre">(${fmt(fb / fa)} veces más)</span></p>` : '</p>');
    }
    [r, K, N0].forEach(i => i.addEventListener('input', () => { hasta = T; dibujar(); }));
    libre.addEventListener('change', dibujar);
    anim.addEventListener('click', () => {
      clearInterval(timer); hasta = 0; dibujar();
      timer = setInterval(() => { hasta++; dibujar(); if (hasta >= T) clearInterval(timer); }, 90);
    });
    dibujar();
    redibujos.push(dibujar);
  }

  /* ---------- Hardy-Weinberg con deriva ---------- */
  function hardyWeinberg(el) {
    const d = el.dataset;
    const ui = estructura(el);
    const L = lienzo(ui.grafica, +d.ancho || 720, +d.alto || 400);
    const p0 = control(ui.controles, 'Frecuencia inicial p (alelo A)', 0.05, 0.95, 0.05, d.p || 0.5, v => v.toFixed(2));
    const N = control(ui.controles, 'Individuos por población N', 5, 500, 5, d.n || 50);
    const G = control(ui.controles, 'Generaciones', 10, 200, 10, d.gen || 100);
    const P = control(ui.controles, 'Poblaciones', 1, 10, 1, d.poblaciones || 6);
    const otra = boton(ui.controles, '↻ Nueva corrida');

    function correr() {
      const p = +p0.value, n = +N.value, g = +G.value, k = +P.value;
      ejes(L, g, 1, 'generaciones', 'frecuencia de A (p)');
      serie(L, g, 1, [[0, p], [g, p]], C.ocre, 1.5, [6, 6]);
      let fijadas = 0, perdidas = 0;
      for (let j = 0; j < k; j++) {
        let q = p;
        const pts = [[0, q]];
        for (let t = 1; t <= g; t++) {
          let c = 0;
          for (let i = 0; i < 2 * n; i++) if (Math.random() < q) c++;
          q = c / (2 * n);
          pts.push([t, q]);
        }
        if (q === 1) fijadas++;
        if (q === 0) perdidas++;
        serie(L, g, 1, pts, SERIES[j % SERIES.length], 2.2);
      }
      L.ctx.font = MANO; L.ctx.fillStyle = C.ocre; L.ctx.textAlign = 'right'; L.ctx.textBaseline = 'bottom';
      L.ctx.fillText('lo que predice Hardy-Weinberg', L.a.x + L.a.w - 6, L.a.y + L.a.h - p * L.a.h - 4);
      const q0 = 1 - p;
      const fila = (et, v) => `<span>${et}</span><span class="b" style="width:${v * 100}%"></span><span>${(v * 100).toFixed(0)} %</span>`;
      ui.lectura.innerHTML =
        `<p class="mono" style="font-size:12px;margin-bottom:6px">Genotipos esperados (p², 2pq, q²)</p>` +
        `<div class="barras-genotipo">${fila('AA', p * p)}${fila('Aa', 2 * p * q0)}${fila('aa', q0 * q0)}</div>` +
        `<p style="margin-top:12px">De ${k} poblaciones: <b>${fijadas}</b> fijaron A y <b>${perdidas}</b> lo perdieron.</p>` +
        `<p class="mano">${n <= 25 ? 'Poblaciones chicas: El azar manda' : 'Más grandes, más cerca de la línea'}</p>`;
    }
    [p0, N, G, P].forEach(i => i.addEventListener('change', correr));
    otra.addEventListener('click', correr);
    correr();
    redibujos.push(correr);
  }

  /* ---------- Índice mitótico con los datos del grupo ---------- */
  function indiceMitotico(el) {
    const fuente = el.querySelector('script[type="application/json"]');
    const datos = fuente ? JSON.parse(fuente.textContent) : { fases: [['Interfase', 0], ['Profase', 0], ['Metafase', 0], ['Anafase', 0], ['Telofase', 0]], ciclo_h: 20 };
    el.classList.add('sim');
    el.insertAdjacentHTML('beforeend', `
      <div>
        <table class="tabla-datos">
          <thead><tr><th>Fase</th><th>Células</th><th>%</th><th>Duración estimada</th></tr></thead>
          <tbody></tbody>
          <tfoot><tr><td>Total</td><td class="t-total"></td><td></td><td class="t-ciclo"></td></tr></tfoot>
        </table>
        <div class="campo-ciclo">Duración del ciclo (h): <input type="number" min="1" step="0.5" value="${datos.ciclo_h || 20}"> ${datos.nota_ciclo ? '· ' + datos.nota_ciclo : ''}</div>
      </div>
      <div class="sim-panel"><div class="sim-grafica"></div><div class="sim-lectura"></div></div>`);
    const tbody = el.querySelector('tbody');
    datos.fases.forEach(([fase, n]) => {
      tbody.insertAdjacentHTML('beforeend', `<tr><td>${fase}</td><td><input type="number" min="0" value="${n}"></td><td class="pct"></td><td class="dur"></td></tr>`);
    });
    const L = lienzo(el.querySelector('.sim-grafica'), +el.dataset.ancho || 470, +el.dataset.alto || 250);
    const ciclo = el.querySelector('.campo-ciclo input');
    const lectura = el.querySelector('.sim-lectura');
    const hm = h => { const m = Math.round(h * 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };

    function calcular() {
      const filas = Array.from(tbody.rows);
      const n = filas.map(f => Math.max(0, +f.querySelector('input').value || 0));
      const total = n.reduce((s, x) => s + x, 0);
      const h = +ciclo.value || 0;
      filas.forEach((f, i) => {
        const pr = total ? n[i] / total : 0;
        f.querySelector('.pct').textContent = (pr * 100).toFixed(1);
        f.querySelector('.dur').textContent = h ? hm(pr * h) : '';
      });
      el.querySelector('.t-total').textContent = total;
      el.querySelector('.t-ciclo').textContent = h ? h + ' h' : '';
      const enDivision = n.slice(1).reduce((s, x) => s + x, 0);
      const im = total ? enDivision / total * 100 : 0;
      // barras horizontales de las fases mitóticas
      const { ctx, w, h: alto } = L;
      ctx.clearRect(0, 0, w, alto); ctx.fillStyle = C.papel; ctx.fillRect(0, 0, w, alto);
      const fasesM = filas.slice(1).map((f, i) => [f.cells[0].textContent, n[i + 1]]);
      const max = Math.max(1, ...fasesM.map(x => x[1]));
      const colores = [C.azul, C.lacre, C.musgo, C.ocre, C.suave];
      ctx.font = MONO; ctx.textBaseline = 'middle';
      fasesM.forEach(([fase, v], i) => {
        const y = 22 + i * ((alto - 30) / fasesM.length);
        const bw = (w - 200) * v / max;
        ctx.fillStyle = C.tinta; ctx.textAlign = 'right'; ctx.fillText(fase.toUpperCase(), 104, y);
        ctx.fillStyle = colores[i % colores.length]; ctx.fillRect(114, y - 10, bw, 20);
        ctx.fillStyle = C.tinta; ctx.textAlign = 'left'; ctx.fillText(String(v), 120 + bw, y);
      });
      lectura.innerHTML = `<p>Índice mitótico = <b>${im.toFixed(1)} %</b></p><p class="mano">${enDivision} de ${total} células estaban dividiéndose</p>`;
    }
    el.addEventListener('input', calcular);
    calcular();
    redibujos.push(calcular);
  }

  /* ---------- Gametos: segregación independiente (2^n) ---------- */
  function gametos(el) {
    const ui = estructura(el);
    const L = lienzo(ui.grafica, +el.dataset.ancho || 560, +el.dataset.alto || 360);
    const nMax = +el.dataset.nmax || 23;
    const N = control(ui.controles, el.dataset.etiquetaN || 'Pares de cromosomas (n)', 1, nMax, 1, +el.dataset.n || 2);
    const Z = casilla(ui.controles, el.dataset.etiquetaCigotos || 'Combinar con los gametos del otro progenitor', false);
    const miles = v => v.toLocaleString('es-CO');

    function dibujar() {
      const n = +N.value, cig = Z.checked;
      const exp = cig ? 2 * n : n;                 // log2 del número de combinaciones
      const ymax = Math.ceil(nMax * (cig ? 2 : 1) * Math.LOG10E * Math.LN2) || 1;   // en potencias de 10
      const { ctx, w, h } = L;
      const a = L.a = { x: 70, y: 16, w: w - 90, h: h - 66 };
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.papel; ctx.fillRect(0, 0, w, h);
      ctx.font = MONO; ctx.lineWidth = 1;
      for (let i = 0; i <= ymax; i += Math.ceil(ymax / 7)) {
        const y = a.y + a.h - i / ymax * a.h;
        ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.moveTo(a.x, y); ctx.lineTo(a.x + a.w, y); ctx.stroke();
        ctx.fillStyle = C.suave; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(i === 0 ? '1' : '10^' + i, a.x - 8, y);
      }
      for (let i = 1; i <= nMax; i += (nMax > 12 ? 2 : 1)) {
        ctx.fillStyle = C.suave; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(String(i), a.x + (i - 1) / (nMax - 1 || 1) * a.w, a.y + a.h + 8);
      }
      ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, a.y + a.h); ctx.lineTo(a.x + a.w, a.y + a.h); ctx.stroke();
      ctx.fillStyle = C.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('PARES DE CROMOSOMAS (n)', a.x + a.w / 2, a.y + a.h + 30);
      ctx.save(); ctx.translate(14, a.y + a.h / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle';
      ctx.fillText(cig ? 'CIGOTOS POSIBLES' : 'GAMETOS POSIBLES', 0, 0); ctx.restore();
      const px = k => a.x + (k - 1) / (nMax - 1 || 1) * a.w;
      const py = k => a.y + a.h - (k * (cig ? 2 : 1) * Math.LOG10E * Math.LN2) / ymax * a.h;
      // barras de 1 a nMax; las que ya se alcanzaron, en lacre
      const bw = Math.max(4, a.w / nMax * 0.55);
      for (let k = 1; k <= nMax; k++) {
        ctx.fillStyle = k <= n ? C.lacre : C.linea;
        ctx.fillRect(px(k) - bw / 2, py(k), bw, a.y + a.h - py(k));
      }
      ctx.fillStyle = C.tinta; ctx.beginPath(); ctx.arc(px(n), py(n), 6, 0, 2 * Math.PI); ctx.fill();
      ctx.font = MANO; ctx.fillStyle = C.ocre; ctx.textAlign = n > nMax * 0.6 ? 'right' : 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('2^' + exp, px(n) + (n > nMax * 0.6 ? -12 : 12), Math.max(py(n) - 6, a.y + 24));

      const total = Math.pow(2, exp);
      let combos = '';
      if (!cig && n <= 4) {
        const filas = [];
        for (let m = 0; m < (1 << n); m++) {
          let f = '';
          for (let k = 0; k < n; k++) f += `<span style="display:inline-block;width:14px;height:22px;margin-right:3px;border-radius:7px;background:${(m >> k) & 1 ? C.azul : C.lacre}"></span>`;
          filas.push(`<span style="display:inline-block;margin:0 12px 6px 0">${f}</span>`);
        }
        combos = `<div style="margin-top:8px">${filas.join('')}</div>`;
      }
      ui.lectura.innerHTML =
        `<p>Con <b>${n}</b> par(es): <b>${miles(total)}</b> ${cig ? 'cigotos' : 'gametos'} distintos.</p>` + combos +
        `<p class="mano">${n === 23 ? (cig ? 'Y sin contar el entrecruzamiento' : 'Así de único es cada gameto humano') : (n <= 4 && !cig ? 'Rojo: Materno · Azul: Paterno' : 'Mueve n hasta 23')}</p>`;
    }
    N.addEventListener('input', dibujar);
    Z.addEventListener('change', dibujar);
    dibujar();
    redibujos.push(dibujar);
  }

  const TIPOS = { crecimiento, 'hardy-weinberg': hardyWeinberg, 'indice-mitotico': indiceMitotico, gametos };

  window.LibretaSims = {
    montarTodo(raiz) {
      raiz.querySelectorAll('[data-sim]').forEach(el => {
        if (el.dataset.montada) return;
        const f = TIPOS[el.dataset.sim];
        if (f) { el.dataset.montada = '1'; f(el); }
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => redibujos.forEach(f => f()));
    }
  };
})();
