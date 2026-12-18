# Generador de clases · Libreta de campo

## Empezar: la página de inicio

Abre `index.html` (doble clic, o http://localhost:8731 con el servidor del proyecto). Tiene dos partes:

- **Nueva clase:** escribe la asignatura, el macrotema, los temas de la sesión, la duración, la actividad y la rúbrica. Marca si es **la primera sesión del macrotema**. “Armar el pedido” lo deja listo para copiar y pegar en Claude Code con esta carpeta abierta.
- **Biblioteca de clases:** todas tus clases agrupadas por asignatura y macrotema, con buscador. Desde cada ficha: abrir, PDF, PDF con notas, revisar estilo y “Pedir cambio” (copia un pedido para actualizar esa clase).

También puedes escribir directamente en Claude Code:

```
/clase-nico clase de 90 min sobre mitosis para primer semestre, con actividad de laboratorio
```

## Dos tipos de sesión

- **Primera sesión del macrotema:** portada limpia, justo a tiempo, pregunta orientadora (1.ª ronda), discusión entre pares con reloj de arena de 4 min, pregunta orientadora (2.ª ronda), dato impactante, explicaciones (título, esquema y “Nota:”), respuesta explícita, actividad, rúbrica, pregunta abierta y referencias.
- **Sesiones siguientes:** portada con el macrotema y los temas del día, dato curioso, explicación muy visual, actividad, rúbrica, pregunta abierta y referencias.

Toda clase lleva al menos un gráfico interactivo. Los esquemas, gráficas y tablas se dibujan; solo se te piden fotos o videos que no se pueden dibujar. El detalle está en `CLAUDE.md`.

Cada clase queda en `clases/AAAA-MM-macrotema-sN/index.html` + `citas.md` y se registra en la biblioteca (`scripts/actualizar-biblioteca.ps1`).

## Banco de rúbricas

`rubricas/index.html` muestra las rúbricas por competencias (trabajo en clase, quiz, laboratorio, sustentación oral, salida de campo, autoevaluación y coevaluación), listas para imprimir. Salen de `rubricas/banco.js`, basadas en tus instrumentos de la especialización; las fuentes y su estado de verificación están en `rubricas/fuentes.md`. La rúbrica elegida en la página de inicio aparece en la clase como un folio propio.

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
