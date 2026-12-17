---
name: clase-nico
description: Genera una clase completa como presentación HTML interactiva con el sistema de diseño de libreta de campo de Nico. Úsala cuando el pedido sea una clase, sesión, presentación o diapositivas sobre un tema (por ejemplo “clase de 90 min sobre mitosis para primer semestre, con laboratorio”), o cuando haya que modificar una clase existente en clases/.
---

# clase-nico

Convierte un pedido corto en `clases/AAAA-MM-tema/index.html` + `citas.md`, listos para proyectar y exportar a PDF.

## 0. Antes de escribir nada

Lee, en este orden:
1. `CLAUDE.md` (reglas de escritura y pedagógicas; son obligatorias).
2. `sistema-diseno/DISENO.md` (cómo se compone un folio).
3. `.claude/skills/clase-nico/catalogo.md` (los tipos de folio y su HTML exacto).
4. `material/`: lista `material/fotos/` y `material/datos/`, lee `material/ejemplos-colombia.md`. Si algo del material encaja con el tema, úsalo; dilo en el resumen final.

Del pedido extrae: tema, macrotema, si es la **primera sesión del macrotema** o una siguiente, número de sesión, duración, nivel, curso, el material justo a tiempo si lo hay, y extras (laboratorio, salida de campo). Si falta la duración o el nivel, asume 90 min y primer semestre y dilo al final. Si no está claro si es la primera sesión del macrotema, asume que sí y dilo.

## 1. Planear la secuencia (antes del HTML)

Escribe primero una tabla de minutos en tu respuesta de trabajo (no en el archivo):

| Folio | Tipo | Min | Propósito |
|---|---|---|---|

**Primera sesión de un macrotema** (orden fijo, ver `CLAUDE.md`):

| Tipo | Min típicos | Qué lleva |
|---|---|---|
| `portada` | 1 | solo `<h1>` |
| `justo-a-tiempo` | 3 | material previo (título y enlace, o espacio para escribirlo) |
| `orientadora` ronda 1 | 4 | pregunta cotidiana, ≥ 5 opciones, sin `data-correcta` |
| `pares` | 5 | instrucción corta + `reloj-arena` de 240 s |
| `orientadora` ronda 2 | 3 | la misma pregunta y las mismas opciones, en el mismo orden |
| `dato` | 3 | dato impactante + `nota-clave` + `cita` |
| `explicacion` × n | 4 a 12 c/u | título + esquema, simulación o espacio para video + `nota-clave` + `cita` |
| `respuesta` | 5 | opción correcta y por qué cada incorrecta no lo es |
| `laboratorio`, `parejas`, `datos` | si hay práctica | |
| `pregunta-abierta` | 2 a 4 | pregunta que abre la siguiente sesión |
| `referencias` | 0 | APA 7 |

**Sesiones siguientes:** `portada`, `dato`, `explicacion` × n, actividades, `pregunta-abierta`, `referencias`.

Reglas de la secuencia:
- La pregunta orientadora parte de algo cotidiano para los estudiantes (cocina, salud, el campo, la ciudad) y sus distractores son errores conceptuales reales, no opciones absurdas.
- Las explicaciones no llevan párrafos ni viñetas: lo que se dice va en las notas. Preferir esquemas SVG que se arman por pasos, simulaciones o espacios para video y dibujo.
- Si hay laboratorio: `laboratorio` (protocolo y seguridad), `parejas` (toma de datos con temporizador) y `datos` (tabla en vivo).
- La suma de `data-min` es exactamente la duración.

## 2. Construir el archivo

1. Crea `clases/AAAA-MM-tema/` (fecha de hoy) y copia `plantillas/clase-base.html` como `index.html`. Las rutas al motor son `../../motor/...`; no las cambies.
2. Llena los `<meta>`: `curso` (asignatura), `sesion` (“Sesión 7”), `macrotema`, `duracion`, `nivel`, `<title>`. El rótulo superior muestra solo asignatura y sesión.
3. Arma cada folio copiando el bloque correspondiente de `catalogo.md`. No inventes clases CSS nuevas ni agregues `<style>`; si algo no existe, agrégalo al motor (`motor/libreta.css`) y al catálogo, y avisa.
4. Diagramas: SVG de línea dentro de `.diagrama-svg`, con grupos `class="paso" data-paso="n"` para armarlos por partes; el texto lateral usa el mismo `data-paso` para aparecer junto con su parte.
5. Simulaciones: `data-sim="crecimiento" | "hardy-weinberg" | "indice-mitotico"` con sus atributos (ver catálogo). Úsalas cuando el tema tenga un modelo o datos; adapta las etiquetas al tema.
6. Fotos: solo de `material/fotos/` (ruta `../../material/fotos/archivo.jpg`). Si no hay, usa `foto-vacia` diciendo qué foto tomar.
7. Datos del laboratorio: si hay CSV en `material/datos/` que sirva, inclúyelo como JSON en la simulación. Si son datos de ejemplo, el folio debe decirlo.
8. Notas del docente en **todos** los folios (`<aside class="notas">`): qué decir en 2 o 3 frases, qué preguntar, errores conceptuales esperados, cómo manejar el tiempo, qué hacer si el grupo va atrasado.

## 3. Citas y verificación (no se salta)

- Toda cifra, caso o afirmación no trivial lleva `<p class="cita">Autor y Autor (año)</p>` (esquina inferior derecha) y su referencia en el folio final.
- Las referencias pedagógicas que justifican la estructura van en las notas y en `citas.md`, ya verificadas: Novak et al. (1999), Norman y Schmidt (1992), Schmidt (1995), Crouch y Mazur (2001), Morales y Landa (2004).
- Verifica cada referencia con búsqueda web o DOI (autores, año, título, revista, volumen, páginas, DOI). Confirma también que la cifra citada aparece en la fuente.
- Registra en `clases/.../citas.md` una fila por referencia: referencia APA 7, qué respalda, cómo se verificó, estado (`verificada` / `por verificar`).
- Si no puedes verificar: marca el texto con `class="por-verificar"`, pon el estado en `citas.md` y dilo en el resumen. Nunca inventes autores, DOI, páginas ni cifras. Si no hay fuente confiable para un dato, quita el dato.
- Protocolos de laboratorio (concentraciones, tiempos, temperaturas): indica en las notas que se contrasten con la guía oficial del laboratorio.

## 4. Revisión antes de entregar

1. Ejecuta `powershell -ExecutionPolicy Bypass -File scripts/revisar-estilo.ps1 clases/AAAA-MM-tema` y corrige todo lo que reporte (rayas, comillas rectas, minutos, folios sin notas).
2. Relee buscando “—”, comillas rectas en texto, “&” en citas, y decimales con punto.
3. Si tienes navegador disponible, abre `index.html?revisar` y revisa que ningún texto se desborde del folio (1280 × 720).
4. Exporta: `powershell -ExecutionPolicy Bypass -File scripts/exportar-pdf.ps1 clases/AAAA-MM-tema` (y con `-Notas` para la versión del docente).

## 5. Resumen al docente

Breve: ruta del archivo, tabla de minutos, qué material propio se usó, qué citas quedaron verificadas y cuáles no, y qué debe completar (material justo a tiempo, videos, fotos, datos del grupo).
