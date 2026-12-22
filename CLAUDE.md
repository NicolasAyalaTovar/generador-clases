# Generador de clases · Libreta de campo

Este proyecto convierte un pedido corto (“clase de 90 min sobre mitosis para primer semestre, con actividad de laboratorio”) en una presentación HTML interactiva que se abre en cualquier navegador, se proyecta con notas para el docente y se exporta a PDF.

Para generar o actualizar una clase usa siempre la skill **clase-nico** (`.claude/skills/clase-nico/SKILL.md`). Ahí está el flujo completo.

El punto de entrada del docente es la aplicación **Libreta de clases** (acceso directo a `app/libreta.pyw`), que muestra `index.html`: Un formulario arma el pedido y la aplicación ejecuta Claude Code con esta skill para generar la clase y registrarla. Debajo está la **biblioteca de clases** para abrirlas, exportarlas, pedir cambios, editar sus datos (asignatura, sesión, tiempo y rúbrica) o eliminarlas.

## Datos fijos del docente

Completa una vez y no se vuelven a pedir.

- Docente: Nico
- Institución: [completar]
- Cursos habituales: Biología celular, Genética, Ecología, Entomología
- Enfoque: aprendizaje basado en problemas (ABP) y aprendizaje activo
- Idioma: español de Colombia, o inglés si el pedido dice `Idioma: Inglés` (reglas en la sección 6 de la skill). En español, a los estudiantes se les habla de “ustedes” en plural y de “tú” cuando la instrucción es individual

## Estructura

```
index.html        inicio: nueva clase + biblioteca de clases
app/              libreta.pyw (servidor local que ejecuta Claude), libreta.ico; registro/ (bitácoras y respaldos, no va a git)
motor/            tokens.css, libreta.css, pagina.css, libreta.js, simulaciones.js  (el sistema; no se edita por clase)
sistema-diseno/   DISENO.md: paleta, tipografías y reglas de composición
plantillas/       primera-sesion.html y sesion-siguiente.html
rubricas/         banco.js (banco de rúbricas, JSON que la aplicación edita), index.html y rubricas.js (biblioteca y editor), fuentes.md
material/         fotos/, videos/, datos/, ejemplos-colombia.md  (lo que la IA genérica no tiene)
clases/           una carpeta por clase: AAAA-MM-macrotema-sN/index.html + citas.md; biblioteca.js (generado)
scripts/          revisar-estilo.ps1, actualizar-biblioteca.ps1, exportar-pdf.ps1, crear-acceso-directo.ps1
```

## Reglas de escritura (obligatorias en todo texto visible y en las notas)

1. **Sin raya.** Nunca uses “—”. Reescribe con punto, coma, dos puntos o paréntesis. La semirraya “–” solo se admite en rangos de páginas de las referencias (45–48), como pide APA.
2. **Comillas tipográficas “ ”.** Nunca comillas rectas en el texto. Para comillas dentro de comillas usa ‘ ’. (Los atributos HTML sí usan comillas rectas: eso es código, no texto.)
3. **APA 7** en referencias, con las convenciones en español: “y” en lugar de “&”, “ed.” y “(12.ª ed.)”, “s. f.” para sin fecha. Cita en el folio con autor y año en `<p class="cita">`. Lista final en el folio de tipo `referencias`, con sangría francesa, en orden alfabético.
4. **Verificación de citas.** Ninguna cifra, caso o cita entra sin fuente. Cada referencia se verifica (DOI, editorial, año, páginas) antes de entregar y se registra en `citas.md` de la clase. Lo que no se pudo verificar se marca con `class="por-verificar"` y se le avisa al docente. Nunca se inventa una referencia, un DOI ni un dato.
5. **Decimales con coma** y miles con espacio fino o punto según el contexto colombiano: 3,8 millones; 20 500.
6. Nombres científicos en cursiva (`<em>Allium cepa</em>`), con autor solo si el docente lo pide.
7. Nada de viñetas expositivas largas: lo que el docente dice va en las notas, no en el folio.
8. **Mayúscula después de dos puntos.** La oración que sigue a “:” empieza siempre con mayúscula: en títulos, notas, opciones y en la “Nota:” (“Nota: Antes de dividirse…”).
9. **“Nota:” nunca más pequeña que la oración.** El motor la escribe del mismo tamaño que la frase; no se cambia.

## Cómo se organizan las clases

Los cursos se dividen en **macrotemas** (por ejemplo, mitosis) y cada macrotema en **temas cortos**; cada tema corto ocupa una sesión, así que un macrotema puede llevar varias sesiones.

### Primera sesión de un macrotema (orden fijo)

1. **Portada limpia:** solo el título. La asignatura y la sesión van en el rótulo superior, como en todos los folios.
2. **Justo a tiempo** (Novak et al., 1999): folio con el material que el docente compartió antes de clase (lectura o video). Sus respuestas permiten ajustar la clase a lo que el grupo entiende.
3. **Pregunta orientadora, 1.ª ronda** (Norman y Schmidt, 1992): de opción múltiple, con **al menos 5 opciones**, ligada al contexto cotidiano de los estudiantes y respondible en **2 minutos**. El estudiante moviliza lo que ya sabe antes de recibir información nueva. Usa la votación del mini-quiz y **no revela** la respuesta.
4. **Discusión entre pares** con un **reloj de arena de exactamente 4 minutos** (Schmidt, 1995; Crouch y Mazur, 2001).
5. **Pregunta orientadora, 2.ª ronda:** la misma pregunta, mismas opciones; cada opción muestra sus votos de la 1.ª ronda.
6. **Explicación formal**, que empieza con un **dato impactante**. El docente es tutor y facilitador (Morales y Landa, 2004): explica con esquemas, dibujos y, si los pide, videos, no con texto. Cada folio de explicación tiene **solo un título, un esquema y una “Nota:”** de una frase con la idea principal o lo que puede salir en el examen. La **referencia** va en la esquina inferior derecha.
7. **Respuesta explícita:** un folio que dice cuál es la opción correcta y por qué cada una de las incorrectas no lo es.
8. Si hay laboratorio: protocolo, toma de datos en parejas y datos del grupo en vivo.
9. **Cierre:** una **pregunta abierta** que dé paso a la siguiente sesión, y las **referencias** en APA 7.

Si el docente eligió una rúbrica, va un folio `rubrica` antes de la actividad (o antes del cierre si no hay actividad).

### Sesiones siguientes del mismo macrotema

Sin justo a tiempo ni pregunta orientadora en dos rondas, salvo que el docente lo pida:

1. **Portada:** el macrotema como título y debajo los temas que se verán en la sesión (`<ul class="temas-sesion">`).
2. **Dato curioso o impactante** sobre los temas de hoy.
3. **Explicación muy visual:** gráficas, esquemas, tablas y diagramas por pasos, cada folio con título, lo visual, “Nota:” y referencia.
4. Actividad y rúbrica, si las hay.
5. **Pregunta abierta** y **referencias**.

### Reglas generales

- Las referencias pedagógicas (Novak, Norman y Schmidt, Schmidt, Crouch y Mazur, Morales y Landa) justifican el diseño: van en las notas del docente y en `citas.md`, no en los folios de los estudiantes.
- **Toda clase lleva al menos un gráfico interactivo** (`data-sim`) en el que se vean cambios en tiempo real. Si ninguna simulación del motor sirve, se agrega una nueva al motor y al catálogo.
- **Imágenes solo cuando no se pueden dibujar.** Esquemas, gráficas, tablas y diagramas se crean en SVG o HTML. El espacio `foto-vacia` (y la petición al docente) se deja solo para fotografías reales. Las fotos propias de `material/fotos/` se usan siempre que encajen.
- **Videos solo si el pedido los trae.** Cada uno va en su folio `video`. Si dice “No incluir” o no los menciona, no hay folio ni espacio para video: Ese esfuerzo va a esquemas y gráficos interactivos.
- Los folios solo de texto (dato, pregunta abierta) van centrados en la hoja.
- Si hay laboratorio, se usan los datos reales del grupo en vivo (`data-sim="indice-mitotico"` u otra tabla) y no solo datos de ejemplo.
- Las rúbricas salen del banco (`rubricas/banco.js`), con enfoque de evaluación por competencias (científica, comunicativa, colaborativa y metacognitiva). Una rúbrica nueva se agrega al banco, no a la clase.
- Prioriza ejemplos de `material/ejemplos-colombia.md` y fotos de `material/fotos/` sobre ejemplos genéricos.
- Los minutos de todos los folios (`data-min`) suman exactamente la duración (`<meta name="duracion">`). Los minutos solo se ven en la ventana del presentador.
- Cada folio lleva `<aside class="notas">` con qué decir, qué preguntar, errores conceptuales esperados y cómo usar el tiempo.

## Rótulo superior

Solo la asignatura (`<meta name="curso">`) a la izquierda y la sesión (`<meta name="sesion">`) a la derecha. Nada más: ni tipo de folio, ni número de folio, ni minutos.

## Comandos

```powershell
# revisar estilo (rayas, comillas rectas, mayúscula tras dos puntos, notas, minutos, gráfico interactivo)
powershell -ExecutionPolicy Bypass -File scripts/revisar-estilo.ps1 clases/2026-12-mitosis-s1

# registrar las clases en la biblioteca de la página de inicio (después de crear o cambiar una clase)
powershell -ExecutionPolicy Bypass -File scripts/actualizar-biblioteca.ps1

# exportar a PDF (usa Chrome, Edge o Brave sin abrir ventanas; si falla, Ctrl+P con ?imprimir)
powershell -ExecutionPolicy Bypass -File scripts/exportar-pdf.ps1 clases/2026-12-mitosis-s1
powershell -ExecutionPolicy Bypass -File scripts/exportar-pdf.ps1 clases/2026-12-mitosis-s1 -Notas
```

En el navegador: `index.html?revisar` marca los problemas de estilo sobre los folios; `P` abre la ventana del presentador; `Ctrl+P` imprime con el diseño de páginas.

## Lo que no se hace

- No se agregan estilos ni fuentes dentro de una clase. Si falta un componente, se agrega al motor y al catálogo, para que todas las clases sigan viéndose iguales.
- No se usan imágenes de bancos genéricos ni íconos decorativos. Si no hay foto propia, se dibuja (SVG de línea); `foto-vacia` solo para lo que no se puede dibujar, diciendo qué poner.
