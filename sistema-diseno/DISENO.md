# Sistema de diseño · Libreta de campo entomológica

La idea: cada clase es un cuaderno de campo de un entomólogo. Papel crema con cuadrícula de puntos, margen rojo, perforaciones del anillado, rótulos de colección como los que se pinchan bajo un insecto, anotaciones a mano en tinta ocre. Nada de degradados, íconos de banco ni fotos genéricas.

Los valores viven en `motor/libreta.css` (`:root`). Este archivo explica cómo usarlos.

## Paleta

| Token | Color | Uso |
|---|---|---|
| `--papel` | #f2ead8 | fondo de todo folio |
| `--papel-claro` | #fbf7ec | etiquetas, tarjetas, gráficas |
| `--tinta` | #2a2119 | texto principal, trazos |
| `--tinta-suave` | #6b5c49 | rótulos, ejes, texto secundario |
| `--lacre` | #9b3a26 | acento principal: cifras, preguntas, peligro |
| `--ocre` | #b07d23 | anotaciones a mano, líneas de referencia |
| `--musgo` | #4f6136 | lo correcto, lo regulado, actividad |
| `--azul` | #2f4b63 | casos, quiz, segunda serie de datos |

Regla: un folio usa como máximo dos acentos además de la tinta.

## Tipografía

| Rol | Fuente | Dónde |
|---|---|---|
| Títulos y preguntas | Fraunces (serif con óptica variable) | `h1`, `h2`, `.pregunta-grande`, `.cifra` |
| Texto | Source Serif 4 | párrafos y listas |
| Rótulos de colección | IBM Plex Mono, mayúsculas espaciadas | `.rotulo`, `.etiqueta`, `.mono`, ejes |
| Mano del docente | Caveat | `.mano`, anotaciones del SVG, leyendas |

Sin conexión el sistema cae a Georgia, Consolas y Segoe Print, y sigue siendo reconocible.

## Composición

- Lienzo fijo de 1280 × 720. Margen izquierdo de 132 px (detrás del margen rojo); el contenido nunca lo cruza.
- Rótulo superior en todo folio, como la etiqueta de un espécimen: curso · tipo · folio y minutos.
- Una idea por folio. Máximo 4 líneas por bloque de texto.
- Asimetría: columnas 60/40 antes que 50/50. El peso visual a la izquierda, la evidencia o la etiqueta a la derecha.
- Las anotaciones a mano (`.mano`) son la voz del docente: instrucciones de tiempo, advertencias, chistes cortos. Ligeramente giradas.
- Las fotos se pegan como en el cuaderno (`.foto`): borde blanco, sombra, giro de 1 a 2 grados, pie de foto a mano.
- Los diagramas son dibujos de línea en SVG, en tinta con un acento por estructura, y se arman por pasos.
- Las cifras grandes van en lacre, solas, con la fuente abajo en mono.

## Voz

Directa, con preguntas, en español de Colombia. Sin rayas, con comillas “ ”. Nada de “En esta presentación veremos…”.
