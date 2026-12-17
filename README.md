# Generador de clases · Libreta de campo

## Generar una clase

Abre esta carpeta en Claude Code y escribe:

```
/clase-nico clase de 90 min sobre mitosis para primer semestre, con actividad de laboratorio
```

Di si es la primera sesión de un macrotema y, si lo tienes, el material justo a tiempo. La primera sesión sigue este orden: portada limpia, justo a tiempo, pregunta orientadora (1.ª ronda), discusión entre pares con reloj de arena de 4 min, pregunta orientadora (2.ª ronda), dato impactante, explicaciones (título, esquema y “Nota:”), respuesta explícita, actividades, pregunta abierta y referencias. El detalle está en `CLAUDE.md`.

Sale `clases/AAAA-MM-tema/index.html` + `citas.md`. Doble clic al `index.html` y se abre en cualquier navegador, sin internet (con internet carga además las tipografías de la libreta).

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
- El diseño en `motor/libreta.css` (explicado en `sistema-diseno/DISENO.md`). Si lo cambias, cambian todas las clases.
- `clases/_muestrario/` muestra la ficha de espécimen y la simulación de Hardy-Weinberg.
