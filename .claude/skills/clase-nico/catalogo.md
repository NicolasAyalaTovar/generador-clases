# Catálogo de folios

Cada folio es un `<section class="dia" data-tipo="..." data-min="n">` dentro de `<main class="escenario">`. El motor pone solo el rótulo superior: asignatura (`meta curso`) y sesión (`meta sesion`). Los minutos solo se ven en la ventana del presentador. Cualquier elemento con `class="paso"` aparece con la flecha; `data-paso="n"` agrupa elementos que aparecen juntos.

Ejemplo completo y funcionando: `clases/2026-12-mitosis-s1/index.html` (primera sesión de un macrotema). Plantillas: `plantillas/primera-sesion.html` y `plantillas/sesion-siguiente.html`.

Escritura: después de dos puntos la oración empieza con mayúscula, también en títulos, notas y “Nota:”.

---

## portada
Primera sesión del macrotema: limpia, solo el título.
```html
<section class="dia" data-tipo="portada" data-min="1">
  <h1>Título que promete algo</h1>
  <aside class="notas"><p>…</p></aside>
</section>
```
Sesión siguiente: el macrotema como título y debajo los temas de la sesión.
```html
<section class="dia" data-tipo="portada" data-min="1">
  <h1>Mitosis</h1>
  <ul class="temas-sesion">
    <li>Meiosis I</li>
    <li>Meiosis II</li>
  </ul>
  <aside class="notas"><p>…</p></aside>
</section>
```

## justo-a-tiempo (Novak et al., 1999)
```html
<section class="dia" data-tipo="justo-a-tiempo" data-min="3">
  <h2>Lo que revisaron antes de clase</h2>
  <div class="material-previo">
    Material justo a tiempo
    <b>Título de la lectura o el video</b>
    Enlace o referencia del material
  </div>
  <aside class="notas"><p>Ideas y dudas más frecuentes en las respuestas previas; qué se ajusta en la clase.</p></aside>
</section>
```

Con dos o más materiales, una ficha por material dentro de `.materiales` (agrega `muchos` si son 4 o más: Quedan en dos columnas). Todos los del pedido aparecen, en el mismo orden:
```html
<div class="materiales">
  <div class="material-previo">Lectura<b>Título</b>Enlace o referencia</div>
  <div class="material-previo">Video<b>Título</b>Enlace o referencia</div>
</div>
```

## orientadora (pregunta orientadora en dos rondas; Norman y Schmidt, 1992)
Opción múltiple, ≥ 5 opciones, contexto cotidiano, respondible en 2 min. **Sin `data-correcta`**: la respuesta se da en el folio `respuesta`. Las dos rondas comparten `data-pregunta` y llevan las mismas opciones en el mismo orden; la ronda 2 muestra los votos de la ronda 1 bajo cada opción.
```html
<section class="dia" data-tipo="orientadora" data-min="4">
  <div class="quiz" data-pregunta="clave-corta" data-ronda="1">
    <p class="enunciado">Pregunta sobre una situación cotidiana</p>
    <div class="opciones">
      <button class="opcion" type="button">…</button>  <!-- 5 o 6 opciones -->
    </div>
  </div>
  <aside class="notas">…</aside>
</section>

<!-- después de la discusión entre pares -->
<section class="dia" data-tipo="orientadora" data-min="3">
  <div class="quiz" data-pregunta="clave-corta" data-ronda="2">
    <p class="enunciado">Otra vez: …</p>
    <div class="opciones">…las mismas opciones…</div>
  </div>
  <aside class="notas">…</aside>
</section>
```
Votación: clic suma un voto, clic derecho resta, doble clic en la cifra la escribe, teclas 1 a 6.

## pares (discusión entre pares con reloj de arena; Schmidt, 1995; Crouch y Mazur, 2001)
El reloj de arena se acaba exactamente en `data-seg` segundos (240 = 4 min). Clic inicia o pausa; doble clic reinicia.
```html
<section class="dia" data-tipo="pares" data-min="5">
  <div class="columnas" style="grid-template-columns: 1fr 260px; gap: 60px; align-items: center; height: 100%;">
    <div>
      <h2>Convence a tu compañero</h2>
      <p>Busca a alguien que haya elegido una opción distinta a la tuya.</p>
      <p>Explícale por qué elegiste la tuya y escucha sus razones. Pueden cambiar de opinión.</p>
    </div>
    <div class="reloj-arena" data-seg="240"></div>
  </div>
  <aside class="notas">…</aside>
</section>
```

## dato (dato impactante: abre la explicación)
Folio solo de texto: el motor lo centra en la hoja.
```html
<section class="dia" data-tipo="dato" data-min="3">
  <h2>Título corto</h2>
  <div class="cifra" style="margin-top: 30px;">3,8 millones</div>
  <p class="cifra-unidad">qué mide la cifra, en pocas palabras</p>
  <p class="nota-clave">La idea principal en una frase.</p>
  <p class="cita">Autor y Autor (año)</p>
  <aside class="notas">…</aside>
</section>
```

## explicacion (Morales y Landa, 2004)
Solo título + algo visual + “Nota:” + referencia en la esquina. Lo que el docente dice va en las notas. Lo visual lo dibujas tú (SVG por pasos, simulación, tabla); `foto-vacia` solo para fotografías reales que no se pueden dibujar.
```html
<section class="dia" data-tipo="explicacion" data-min="8">
  <h2>Título que dice la idea</h2>
  <div class="esquema">
    <!-- SVG que se arma por pasos o data-sim; solo si no se puede dibujar: -->
    <div class="foto-vacia" style="width: 600px;">Espacio para la fotografía de … (qué mostrar y dónde conseguirla)</div>
  </div>
  <p class="nota-clave">Una frase con lo que puede salir en el examen.</p>
  <p class="cita">Autor (año)</p>
  <aside class="notas">…</aside>
</section>
```
El motor antepone “Nota:” al texto de `.nota-clave`, del mismo tamaño que la frase. La frase empieza con mayúscula.

## video (solo si el pedido trae videos)
Un video por folio, justo antes o después de la explicación que apoya. El motor pone la portada y carga el reproductor al hacer clic; al pasar de folio el video se detiene. Sirve un enlace de YouTube o Vimeo, o un archivo de `material/videos/`. `data-inicio` y `data-fin` (segundos o m:ss) son opcionales y muestran solo un fragmento. Con “Videos: No incluir” este folio no existe.
```html
<section class="dia" data-tipo="video" data-min="4">
  <h2>Título que dice qué mirar</h2>
  <div class="video" data-src="https://www.youtube.com/watch?v=XXXXXXXXXXX" data-inicio="0:35" data-fin="2:10" data-titulo="Título real del video · Canal"></div>
  <p class="nota-clave">La idea que el video deja ver.</p>
  <p class="cita">Canal (año)</p>
  <aside class="notas"><p>Qué pedir que observen antes de iniciar, dónde pausar y qué preguntar al final.</p></aside>
</section>
```

## respuesta (respuesta explícita de la pregunta orientadora)
```html
<section class="dia" data-tipo="respuesta" data-min="5">
  <h2>…: Respuesta correcta y por qué las demás no</h2>
  <ol class="respuestas">
    <li class="incorrecta"><span class="l">A</span><span>Texto de la opción<span class="por-que">Por qué no.</span></span></li>
    <li class="correcta"><span class="l">B</span><span>Texto de la opción<span class="por-que">Por qué sí.</span></span></li>
  </ol>
  <p class="cita">Autor (año)</p>
  <aside class="notas">…</aside>
</section>
```

## rubrica (rúbrica de la sesión, desde el banco)
El motor arma la tabla con `rubricas/banco.js` (criterio, competencia y desempeño excelente; o ítems con su escala). La clase debe cargar `<script src="../../rubricas/banco.js" defer></script>` antes de `libreta.js`. El docente edita el banco desde la aplicación: Los ids que valen son los de `rubricas/banco.js`. De fábrica: `trabajo-clase`, `quiz-competencias`, `informe-laboratorio`, `sustentacion-oral`, `salida-campo`, `autoevaluacion-laboratorio`, `autoevaluacion-sesion`, `coevaluacion`.
```html
<section class="dia" data-tipo="rubrica" data-min="2" data-rubrica="informe-laboratorio">
  <h2>Así se evaluará la práctica</h2>
  <aside class="notas">…</aside>
</section>
```

## pregunta-abierta (cierre que abre la siguiente sesión)
Folio solo de texto: el motor lo centra en la hoja.
```html
<section class="dia" data-tipo="pregunta-abierta" data-min="4">
  <p class="pregunta-grande">Pregunta que no se responde hoy</p>
  <aside class="notas">…</aside>
</section>
```

## referencias
```html
<section class="dia" data-tipo="referencias" data-min="0">
  <h2>Referencias</h2>
  <ul class="referencias"><li>Apellido, N. (año). <em>Título</em>. Editorial.</li></ul>
  <aside class="notas">Estado de verificación en citas.md</aside>
</section>
```

---

## Folios de laboratorio y actividad

### laboratorio
```html
<section class="dia" data-tipo="laboratorio" data-min="6">
  <h2>Práctica: …</h2>
  <div class="columnas c-60">
    <ol class="protocolo"><li>…</li></ol>
    <div class="pila">
      <div class="etiqueta"><dl><dt>Material</dt><dd>…</dd></dl></div>
      <div class="seguridad"><span class="mono">Precaución</span><p>…</p></div>
    </div>
  </div>
  <aside class="notas">Contrastar tiempos y concentraciones con la guía oficial.</aside>
</section>
```

### parejas (toma de datos con temporizador)
```html
<section class="dia" data-tipo="parejas" data-min="15">
  <h2>…</h2>
  <div class="columnas c-60">
    <div>
      <div class="roles">
        <div class="rol"><span class="mono">Persona A</span><p>…</p></div>
        <div class="rol"><span class="mono">Persona B</span><p>…</p></div>
      </div>
      <ol class="protocolo"><li>…</li></ol>
    </div>
    <div class="centrado"><div class="temporizador" data-seg="720"></div></div>
  </div>
  <aside class="notas">…</aside>
</section>
```

### trabajo en clase (equipos con un problema)
Usa el folio `parejas` con el problema como primer elemento (`<p>`), un `rol` por integrante, los pasos y el `temporizador`. Rúbrica por defecto: `trabajo-clase`.

### quiz (una pregunta por folio)
Actividad “Quiz”: 5 preguntas si el pedido no dice cuántas, de 2 a 4 min cada una, sobre lo visto en la sesión. Al menos una interpreta una gráfica o un esquema. La respuesta se revela con R; en las notas va por qué falla cada distractor. Rúbrica por defecto: `quiz-competencias`.
```html
<section class="dia" data-tipo="quiz" data-min="3">
  <h2>Pregunta 1 de 5</h2>
  <div class="quiz">
    <p class="enunciado">…</p>
    <div class="opciones">
      <div class="opcion">…</div>
      <div class="opcion" data-correcta>…</div>
      <div class="opcion">…</div>
      <div class="opcion">…</div>
    </div>
    <div class="retro"><p>Por qué es la correcta, en una frase.</p></div>
  </div>
  <aside class="notas"><p>Pedir la justificación escrita antes de revelar.</p></aside>
</section>
```

### datos (datos del grupo en vivo)
```html
<section class="dia" data-tipo="datos" data-min="6">
  <h2>Lo que vio el grupo</h2>
  <div data-sim="indice-mitotico" style="grid-template-columns: 540px 1fr;">
    <script type="application/json">
      {"fases": [["Interfase", 0], ["Profase", 0], ["Metafase", 0], ["Anafase", 0], ["Telofase", 0]],
       "ciclo_h": 20, "nota_ciclo": "valor de referencia de la guía"}
    </script>
  </div>
  <p class="nota-clave">…</p>
  <aside class="notas">…</aside>
</section>
```

### especimen (ficha de espécimen)
```html
<section class="dia" data-tipo="especimen" data-min="4">
  <div class="columnas c-60">
    <figure class="foto"><img src="../../material/fotos/archivo.jpg" alt="…"><figcaption>…</figcaption></figure>
    <div class="pila">
      <h2><em>Género especie</em></h2>
      <div class="etiqueta"><dl><dt>Orden</dt><dd>…</dd><dt>Localidad</dt><dd>…</dd><dt>Leg.</dt><dd>…</dd><dt>Det.</dt><dd>…</dd></dl></div>
    </div>
  </div>
  <aside class="notas">…</aside>
</section>
```

---

## Simulaciones (dentro de `.esquema` en una explicación)
```html
<!-- crecimiento exponencial frente a logístico -->
<div data-sim="crecimiento" data-r="0.5" data-k="1000" data-n0="10" data-t="30"
     data-unidad="individuos" data-eje-x="generaciones"
     data-etiqueta-regulado="con regulación" data-etiqueta-libre="sin freno"
     data-etiqueta-k="K, capacidad de carga" data-ancho="700" data-alto="380"></div>

<!-- Hardy-Weinberg con deriva -->
<div data-sim="hardy-weinberg" data-p="0.5" data-n="30" data-gen="100" data-poblaciones="6" data-ancho="700" data-alto="380"></div>

<!-- gametos posibles por segregación independiente (2^n); con n ≤ 4 dibuja todas las combinaciones;
     la casilla combina con el otro progenitor (cigotos, 2^2n). Ejemplo: clases/2026-12-mitosis-s2, folio 08 -->
<div data-sim="gametos" data-n="2" data-nmax="23" data-ancho="600" data-alto="380"></div>

<!-- cruce de un gen: cuadro de Punnett y descendencia al azar frente a lo esperado. data-p1 y data-p2: 0 = RR, 1 = Rr, 2 = rr.
     Ejemplo: clases/2026-12-genetica-mendeliana-s1, folio 11 -->
<div data-sim="monohibrido" data-alelo="R" data-dominante="lisas" data-recesivo="rugosas" data-p1="1" data-p2="1"
     data-n="12" data-nmax="1000" data-etiqueta-n="Semillas cosechadas" data-ancho="620" data-alto="380"
     style="grid-template-columns: 620px 390px;"></div>
```
Las simulaciones de datos del laboratorio (`indice-mitotico`) están en el folio `datos`.

## Diagramas SVG
Clases disponibles: `membrana`, `nucleo`, `disuelto`, `cromatina`, `huso`, `placa`, `c-mat` (lacre), `c-pat` (azul), `centro` (musgo), `lbl` (rótulo mono), `anot` (anotación a mano), `flecha`. No pongas `transform` en el mismo `<g>` que lleva `paso`: envuélvelo.
