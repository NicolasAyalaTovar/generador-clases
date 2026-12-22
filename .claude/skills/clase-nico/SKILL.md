---
name: clase-nico
description: Genera o actualiza una clase como presentación HTML interactiva con el sistema de diseño de libreta de campo de Nico. Úsala cuando el pedido sea una clase, sesión, presentación o diapositivas sobre un tema (por ejemplo “clase de 90 min sobre mitosis para primer semestre, con laboratorio”), cuando llegue un pedido armado en la página de inicio (empieza con /clase-nico y trae Asignatura, Macrotema, Primera sesión del macrotema, Rúbrica…), o cuando haya que modificar una clase existente en clases/.
---

# clase-nico

Convierte un pedido en `clases/AAAA-MM-macrotema-sN/index.html` + `citas.md`, lo registra en la biblioteca y lo deja listo para proyectar y exportar a PDF.

## 0. Antes de escribir nada

Lee, en este orden:
1. `CLAUDE.md` (reglas de escritura y pedagógicas; son obligatorias).
2. `sistema-diseno/DISENO.md` (cómo se compone un folio).
3. `.claude/skills/clase-nico/catalogo.md` (los tipos de folio y su HTML exacto).
4. `material/`: lista `material/fotos/` y `material/datos/`, lee `material/ejemplos-colombia.md`. Si algo del material encaja con el tema, úsalo y dilo en el resumen final.
5. `clases/biblioteca.js`: qué sesiones del mismo macrotema ya existen (para no repetir temas y retomar la pregunta abierta de la sesión anterior).

### Leer el pedido

El pedido suele venir de la página de inicio (`index.html`) con este formato:

```
/clase-nico
Idioma: Español
Asignatura: Biología celular
Sesión del curso: 8
Macrotema: Mitosis
Primera sesión del macrotema: No (sesión siguiente)
Temas de la sesión: Meiosis I; Meiosis II
Videos: No incluir
Duración: 90 min
Nivel: Primer semestre
Actividad: Laboratorio. Conteo de células en ápices de raíz
Rúbrica: informe-laboratorio (Laboratorio: práctica e informe)
Indicaciones: …
```

Otros campos que puede traer: `Material justo a tiempo (N):` con una línea numerada por material (título | enlace; van todos en el folio), `Actividad: Quiz` o `Actividad: Trabajo en clase` (ver catálogo) y `Carpeta: clases/… (meta orden: N)`, que manda sobre el nombre de carpeta del paso 2.

**Idioma.** `Idioma: Inglés` pide la clase completa en inglés (sección 6). Sin ese campo, español.

**Videos.** `Videos: No incluir` (o sin ese campo): La clase no lleva folio `video` ni espacio `foto-vacia` para un video, y no se sugiere uno en el resumen. Ese tiempo va a mejorar lo visual: un esquema por pasos más o un gráfico interactivo mejor ajustado al tema. `Videos (N):` trae una línea por video, y cada uno lleva su folio `video` donde apoya la explicación (ver paso 2.4).

Si el pedido es libre (“clase de 90 min sobre…”), extrae lo mismo. Si falta la duración o el nivel, asume 90 min y primer semestre. Si no está claro si es la primera sesión del macrotema, mira la biblioteca: si no hay sesiones de ese macrotema, es la primera. Dilo en el resumen.

**Actualizar una clase** (“Actualiza la clase clases/…: …”): edita ese `index.html` en su lugar, conserva lo que no se pidió cambiar, vuelve a correr la revisión y la biblioteca (pasos 4 y 5).

## 1. Planear la secuencia (antes del HTML)

Escribe primero la tabla de minutos en tu respuesta de trabajo (no en el archivo):

| Folio | Tipo | Min | Propósito |
|---|---|---|---|

**A. Primera sesión de un macrotema** (orden fijo, ver `CLAUDE.md`). Plantilla: `plantillas/primera-sesion.html`.

| Tipo | Min típicos | Qué lleva |
|---|---|---|
| `portada` | 1 | solo `<h1>` |
| `justo-a-tiempo` | 3 | material previo (título y enlace, o espacio para escribirlo) |
| `orientadora` ronda 1 | 4 | pregunta cotidiana, ≥ 5 opciones, sin `data-correcta` |
| `pares` | 5 | instrucción corta + `reloj-arena` de 240 s |
| `orientadora` ronda 2 | 3 | la misma pregunta y las mismas opciones, en el mismo orden |
| `dato` | 3 | dato impactante + `nota-clave` + `cita` |
| `explicacion` × n | 4 a 12 c/u | título + esquema o gráfico + `nota-clave` + `cita` |
| `video` | 3 a 6 | solo si el pedido trae videos: uno por folio, junto a la explicación que apoya |
| `respuesta` | 5 | opción correcta y por qué cada incorrecta no lo es |
| actividad (`laboratorio`, `parejas`, `datos`, caso) | si la hay | |
| `rubrica` | 2 | si el pedido trae rúbrica: se muestra antes de la actividad |
| `pregunta-abierta` | 2 a 4 | pregunta que abre la siguiente sesión |
| `referencias` | 0 | APA 7 |

**B. Sesión siguiente del macrotema.** Plantilla: `plantillas/sesion-siguiente.html`.

| Tipo | Min típicos | Qué lleva |
|---|---|---|
| `portada` | 1 | `<h1>` con el **macrotema** y `<ul class="temas-sesion">` con los temas de la sesión |
| `dato` | 3 | dato curioso o impactante sobre los temas de hoy |
| `explicacion` × n | 4 a 12 c/u | muy visual: esquemas, gráficas, tablas y al menos un gráfico interactivo |
| actividad, `rubrica` | si los hay | |
| `pregunta-abierta` | 2 a 4 | |
| `referencias` | 0 | |

Sin justo a tiempo ni pregunta orientadora en dos rondas, salvo que el pedido los pida.

Reglas de la secuencia:
- La pregunta orientadora parte de algo cotidiano para los estudiantes (cocina, salud, el campo, la ciudad) y sus distractores son errores conceptuales reales, no opciones absurdas.
- Las explicaciones no llevan párrafos ni viñetas: lo que se dice va en las notas. Cada una es título + algo visual + “Nota:” + cita.
- **Toda clase lleva al menos un gráfico interactivo** (`data-sim`) donde los estudiantes vean cambios en tiempo real al mover un control. Si ninguna simulación del motor sirve para el tema, agrega una nueva en `motor/simulaciones.js` y documéntala en el catálogo.
- Si hay laboratorio: `laboratorio` (protocolo y seguridad), `parejas` (toma de datos con temporizador) y `datos` (tabla en vivo).
- La suma de `data-min` es exactamente la duración.

## 2. Construir el archivo

1. Crea `clases/AAAA-MM-macrotema-sN/` (fecha de hoy; N es el número de la sesión dentro del macrotema) y copia la plantilla que corresponda como `index.html`. Las rutas son `../../motor/...` y `../../rubricas/banco.js`; no las cambies.
2. Llena los `<meta>`: `curso`, `sesion` (“Sesión 8”, la del curso), `macrotema`, `temas` (separados por “;”), `primera` (`si` o `no`), `orden` (N), `duracion`, `nivel`, `rubrica` (id del banco o vacío), `fecha` (AAAA-MM) y `<title>`. El rótulo superior muestra solo asignatura y sesión.
3. Arma cada folio copiando el bloque de `catalogo.md`. No inventes clases CSS ni agregues `<style>`; si algo no existe, agrégalo al motor y al catálogo, y avisa.
4. **Lo visual lo haces tú.** Esquemas, diagramas, gráficas y tablas se dibujan en SVG o HTML (`.diagrama-svg`, simulaciones, `.tabla-datos`), armados por pasos con `class="paso" data-paso="n"`. Solo se deja un espacio `foto-vacia` cuando lo necesario no se puede dibujar: una fotografía real (un espécimen, una micrografía, una persona, un lugar) o un video **pedido** que no se encontró. En ese caso el espacio dice exactamente qué poner y se avisa en el resumen. Las fotos propias de `material/fotos/` se usan siempre que encajen.
   **Videos del pedido** (folio `video` del catálogo): Con enlace, úsalo tal cual; un nombre de archivo sin ruta va como `../../material/videos/archivo.mp4`. Con “Buscar uno que muestre…”, busca en la web un video de YouTube o Vimeo de una fuente confiable (universidad, museo, revista, canal educativo reconocido) en el idioma de la clase. Comprueba todos los de YouTube con WebFetch en `https://www.youtube.com/oembed?format=json&url=ENLACE`: debe responder con el título y el canal. Nunca escribas un enlace de memoria. Como no puedes ver el video, no describas en las notas lo que no comprobaste, y pide en el resumen que el docente lo mire antes de clase. Si no encuentras uno comprobado, deja `foto-vacia` en ese folio y dilo. El video se cita en APA 7 (canal, fecha, título y [Video]) y se registra en `citas.md`.
5. Simulaciones: `data-sim="crecimiento" | "hardy-weinberg" | "indice-mitotico" | "gametos" | "monohibrido"` (ver catálogo). Adapta etiquetas y parámetros al tema.
6. Rúbrica: si el pedido trae una, agrega el folio `rubrica` con `data-rubrica="id"` (el motor arma la tabla desde `rubricas/banco.js`) y pon el id en `<meta name="rubrica">`. Si el pedido pide una rúbrica que no existe en el banco, agrégala a `rubricas/banco.js` con la misma estructura (criterios con 4 niveles y competencia, o ítems con escala; y su versión `en`) y dilo. El archivo es JSON: comillas dobles y sin comas finales, porque la aplicación lo lee.
7. Datos del laboratorio: si hay CSV en `material/datos/` que sirva, inclúyelo como JSON en la simulación. Si son datos de ejemplo, el folio debe decirlo.
8. Notas del docente en **todos** los folios (`<aside class="notas">`): qué decir en 2 o 3 frases, qué preguntar, errores conceptuales esperados, cómo manejar el tiempo.
9. Escritura: después de dos puntos, la oración empieza con mayúscula (también en notas, títulos y “Nota:”). La “Nota:” es una frase que empieza con mayúscula.

## 3. Citas y verificación (no se salta)

- Toda cifra, caso o afirmación no trivial lleva `<p class="cita">Autor y Autor (año)</p>` (esquina inferior derecha) y su referencia en el folio final.
- Las referencias pedagógicas que justifican la estructura van en las notas y en `citas.md`, ya verificadas: Novak et al. (1999), Norman y Schmidt (1992), Schmidt (1995), Crouch y Mazur (2001), Morales y Landa (2004). Las de evaluación están en `rubricas/fuentes.md`.
- Verifica cada referencia con búsqueda web o DOI (autores, año, título, revista, volumen, páginas, DOI). Confirma también que la cifra citada aparece en la fuente.
- Registra en `citas.md` una fila por referencia: referencia APA 7, qué respalda, cómo se verificó, estado (`verificada` / `por verificar`).
- Si no puedes verificar: marca el texto con `class="por-verificar"`, pon el estado en `citas.md` y dilo en el resumen. Nunca inventes autores, DOI, páginas ni cifras. Si no hay fuente confiable para un dato, quita el dato.
- Protocolos de laboratorio: indica en las notas que se contrasten con la guía oficial del laboratorio.

## 4. Revisión antes de entregar

1. `powershell -ExecutionPolicy Bypass -File scripts/revisar-estilo.ps1 clases/<carpeta>` y corrige todo lo que reporte (rayas, comillas rectas, minúscula tras dos puntos, minutos, notas, “Nota:”, gráfico interactivo). Solo pueden quedar los pendientes de imagen o video que no se pueden dibujar.
2. Relee buscando “—”, comillas rectas en texto, “&” en citas y decimales con punto.
3. Si tienes navegador, abre `index.html?revisar` y confirma que ningún texto se desborde del folio (1280 × 720).

## 5. Registrar en la biblioteca y resumir

1. `powershell -ExecutionPolicy Bypass -File scripts/actualizar-biblioteca.ps1` (la clase aparece en la página de inicio).
2. Resumen al docente, breve: ruta del archivo, tabla de minutos, qué material propio se usó, qué citas quedaron verificadas y cuáles no, y qué debe completar (material justo a tiempo, videos o fotos que no se podían dibujar, datos del grupo).

## 6. Clases en inglés

- `<html lang="en">`: con eso el motor pone en inglés “Note:”, “Source:”, los relojes, la votación, las simulaciones y la rúbrica (si tiene versión `en` en el banco). Si la rúbrica del pedido no tiene `en`, tradúcela y agrégala al banco.
- Todo el texto de los folios y las notas del docente van en inglés: títulos, opciones, esquemas SVG, `aria-label`, etiquetas `data-…` de las simulaciones y fases del JSON. Los comentarios de los folios y `citas.md` siguen en español, y el resumen final también.
- `<meta name="sesion" content="Session N">`. `curso` va como lo escribió el docente. `macrotema` va igual que en el pedido, sin traducir, porque agrupa las sesiones en la biblioteca; el `<h1>` y `temas` sí van en inglés.
- Escritura: las mismas reglas (sin raya, comillas “ ”, mayúscula después de dos puntos), con apóstrofo tipográfico (’). Decimales con punto y miles con coma: 3.8 million; 20,500.
- APA 7 en inglés: “&” entre autores en la lista y en la cita entre paréntesis (`<p class="cita">Sender &amp; Milo (2021)</p>`), “(12th ed.)”, “n.d.”.
- Los ejemplos colombianos se mantienen, con una explicación breve si el término es local.
- **Pasar una clase existente a otro idioma** (“Actualiza la clase…: Pásala a inglés”): traduce todo en su lugar, cambia `lang` y `sesion`, y conserva estructura, minutos y simulaciones.
- Una simulación nueva del motor lleva sus textos en los dos idiomas con `t('español', 'inglés')` y los números con `LOC` o `dec()`.
