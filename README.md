# Generador de clases · Libreta de campo

## Empezar: la página de inicio

Abre **Libreta de clases** desde el acceso directo del escritorio o del menú Inicio. Si no existe, créalo una vez:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/crear-acceso-directo.ps1
```

Necesita Python 3 y Claude Code (sirve el que trae la aplicación de escritorio de Claude), con la sesión iniciada: La página muestra “Conectar con Claude” cuando hace falta. Usa tu plan de Claude.

- **Nueva clase:** llena el formulario y pulsa “Generar la clase”. Claude la escribe, pasa la revisión de estilo y queda en la biblioteca. Mientras genera, Claude solo puede leer, escribir en esta carpeta, buscar en la web y correr la revisión de estilo.
- **Idioma:** elige español o inglés. En inglés salen los folios, las notas, las simulaciones y la rúbrica. Para una clase que ya existe, usa “Pedir cambio”: Pásala a inglés.
- **Videos:** marca “Incluir videos en la presentación” y agrega enlaces de YouTube o Vimeo, o archivos de `material/videos/`. Sin enlace, Claude busca uno. Sin marcar, la clase no lleva folio de video. Los de YouTube necesitan internet y abrir la clase desde la aplicación (con doble clic en el archivo se abren en otra pestaña).
- **Biblioteca de clases:** un clic en la ficha abre la presentación completa. También: PDF, PDF con notas, revisar estilo y “Pedir cambio” (si el cambio falla, la clase queda como estaba).
- **Editar datos y eliminar:** en cada ficha, al instante y sin usar Claude. “Editar datos” cambia asignatura, sesión, tiempo y rúbrica: El tiempo reparte los minutos de las explicaciones y la actividad, y la rúbrica cambia, agrega o quita su folio. Las clases eliminadas pasan a `app/registro/eliminadas/`; para recuperar una después de cerrar el aviso “Deshacer”, devuelve su carpeta a `clases/` sin la fecha y el código del comienzo, y corre `scripts/actualizar-biblioteca.ps1`.

La aplicación solo atiende a este PC (127.0.0.1) y se cierra sola tras media hora sin ventanas. Las bitácoras y respaldos quedan en `app/registro/`. Si mueves la carpeta, vuelve a crear el acceso directo.

Con doble clic en `index.html` la biblioteca también funciona, pero “Generar” solo arma el pedido para copiarlo.

También puedes escribir directamente en Claude Code:

```
/clase-nico clase de 90 min sobre mitosis para primer semestre, con actividad de laboratorio
```

## Dos tipos de sesión

- **Primera sesión del macrotema:** portada limpia, justo a tiempo, pregunta orientadora (1.ª ronda), discusión entre pares con reloj de arena de 4 min, pregunta orientadora (2.ª ronda), dato impactante, explicaciones (título, esquema y “Nota:”), respuesta explícita, actividad, rúbrica, pregunta abierta y referencias.
- **Sesiones siguientes:** portada con el macrotema y los temas del día, dato curioso, explicación muy visual, actividad, rúbrica, pregunta abierta y referencias.

Toda clase lleva al menos un gráfico interactivo. Los esquemas, gráficas y tablas se dibujan; solo se te piden fotos que no se pueden dibujar. El detalle está en `CLAUDE.md`.

Cada clase queda en `clases/AAAA-MM-macrotema-sN/index.html` + `citas.md` y se registra en la biblioteca (`scripts/actualizar-biblioteca.ps1`).

## Biblioteca de rúbricas

En la página de inicio, o en `rubricas/index.html`: ver, imprimir, crear, editar, duplicar y eliminar rúbricas, en español e inglés. Un cambio se ve de inmediato en las clases que usan la rúbrica. No se puede eliminar una rúbrica que alguna clase usa. Cada guardado deja una copia del banco en `app/registro/respaldos-rubricas/`.

Trae rúbricas por competencias (trabajo en clase, quiz, laboratorio, sustentación oral, salida de campo, autoevaluación y coevaluación), listas para imprimir. Salen de `rubricas/banco.js`, basadas en tus instrumentos de la especialización; las fuentes y su estado de verificación están en `rubricas/fuentes.md`. La rúbrica elegida en la página de inicio aparece en la clase como un folio propio.

## Proyectar

| Tecla | Acción |
|---|---|
| → Espacio AvPág | avanzar (también con un presentador inalámbrico) |
| ← RePág | retroceder |
| P | ventana del presentador: notas, siguiente folio, cronómetro y si vas atrasado |
| F | pantalla completa |
| B | telón negro |
| 1 a 6 / clic | votos del mini-quiz (Mayús o clic derecho resta) |
| R | revelar la respuesta |
| ? | ayuda |

Lo normal: la ventana principal en el proyector (F) y la del presentador (P) en tu portátil. Las dos se mueven juntas.

## PDF

- `index.html?imprimir`, luego Ctrl+P > Guardar como PDF (márgenes: ninguno; gráficos de fondo: activado).
- `index.html?imprimir&notas` agrega una página de notas tras cada folio.
- O `scripts/exportar-pdf.ps1 clases/carpeta [-Notas]` con Chrome, Edge o Brave sin abrir ventanas.

## Personalizar

- Tus fotos en `material/fotos/`, tus datos en `material/datos/`, tus ejemplos en `material/ejemplos-colombia.md`.
- Tus datos de docente y reglas en `CLAUDE.md`.
- El diseño en `motor/tokens.css` y `motor/libreta.css` (explicado en `sistema-diseno/DISENO.md`). Si lo cambias, cambian todas las clases.
- `clases/_muestrario/` muestra la ficha de espécimen y la simulación de Hardy-Weinberg.
