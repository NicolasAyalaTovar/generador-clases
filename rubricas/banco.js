/* ============================================================
   Banco de rúbricas · evaluación por competencias
   Una sola fuente: la usan la página de inicio, la biblioteca de
   rúbricas (rubricas/index.html) y el folio data-tipo="rubrica".
   Para agregar una rúbrica: copia un bloque, cambia el id y
   actualiza rubricas/fuentes.md si cambian las referencias.
   ============================================================ */
window.RUBRICAS = [
  {
    id: 'trabajo-clase',
    nombre: 'Trabajo en clase',
    instrumento: 'Rúbrica analítica',
    agente: ['Heteroevaluación'],
    momento: 'Formativa',
    uso: 'Actividades en parejas, discusión entre pares y resolución de problemas durante la sesión (ABP y aprendizaje activo).',
    competencias: ['Científica', 'Comunicativa', 'Colaborativa', 'Metacognitiva'],
    escala: ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'],
    criterios: [
      { nombre: 'Movilización de saberes previos', competencia: 'Metacognitiva', niveles: [
        'Explicita lo que ya sabe, lo contrasta con la información nueva y reconoce qué cambió en su idea inicial.',
        'Explicita lo que sabe y lo relaciona con la información nueva, aunque no siempre reconoce qué cambió.',
        'Menciona ideas previas sin relacionarlas con la información nueva.',
        'No expresa sus ideas previas o las repite sin revisarlas.'] },
      { nombre: 'Argumentación con evidencia', competencia: 'Comunicativa', niveles: [
        'Defiende su postura con evidencia pertinente, escucha contraargumentos y ajusta su explicación cuando la evidencia lo exige.',
        'Sustenta su postura con evidencia, aunque le cuesta integrar los argumentos de otros.',
        'Expresa opiniones con evidencia escasa o poco pertinente.',
        'Afirma sin evidencia y no considera otras posturas.'] },
      { nombre: 'Resolución del problema', competencia: 'Científica', niveles: [
        'Identifica el problema, propone una explicación plausible y la relaciona con los conceptos de la sesión.',
        'Propone una explicación plausible, con relación parcial con los conceptos de la sesión.',
        'Propone explicaciones generales, poco relacionadas con el problema.',
        'No propone explicaciones o las que propone son incorrectas.'] },
      { nombre: 'Colaboración', competencia: 'Colaborativa', niveles: [
        'Aporta ideas, cumple su rol y promueve la participación de todo el equipo.',
        'Aporta ideas y cumple su rol.',
        'Participa de forma ocasional o solo cuando se le pide.',
        'No participa o dificulta el trabajo del equipo.'] },
      { nombre: 'Uso del lenguaje científico', competencia: 'Comunicativa', niveles: [
        'Usa los términos con precisión y explica con sus palabras lo que significan.',
        'Usa los términos con errores menores.',
        'Usa los términos de forma imprecisa o los repite sin explicarlos.',
        'No usa el lenguaje de la disciplina o lo usa de forma incorrecta.'] }
    ],
    origen: 'Elaborada para el banco a partir de las competencias de tu propuesta de evaluación (Tabla 1).',
    fuentes: ['bolivar2016', 'barron2005']
  },

  {
    id: 'quiz-competencias',
    nombre: 'Quiz por competencias',
    instrumento: 'Rúbrica analítica',
    agente: ['Heteroevaluación'],
    momento: 'Formativa o sumativa',
    uso: 'Preguntas abiertas o de opción múltiple con justificación, al cierre de una sesión o de un tema corto.',
    competencias: ['Científica', 'Comunicativa'],
    escala: ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'],
    criterios: [
      { nombre: 'Comprensión conceptual', competencia: 'Científica', niveles: [
        'Explica el concepto con precisión y lo distingue de conceptos cercanos.',
        'Explica el concepto correctamente, con imprecisiones menores.',
        'Repite la definición sin mostrar comprensión.',
        'Presenta errores conceptuales.'] },
      { nombre: 'Aplicación a situaciones nuevas', competencia: 'Científica', niveles: [
        'Aplica el concepto a una situación cotidiana o desconocida y justifica cada paso.',
        'Aplica el concepto a la situación, con justificación parcial.',
        'Intenta aplicar el concepto, pero no lo conecta con la situación.',
        'No logra aplicar el concepto.'] },
      { nombre: 'Interpretación de datos y representaciones', competencia: 'Científica', niveles: [
        'Lee correctamente gráficas, tablas o esquemas y extrae conclusiones coherentes.',
        'Lee correctamente la mayoría de los datos, con conclusiones incompletas.',
        'Describe los datos sin interpretarlos.',
        'Interpreta los datos de forma incorrecta.'] },
      { nombre: 'Justificación de la respuesta', competencia: 'Comunicativa', niveles: [
        'Justifica su respuesta con razones biológicas y explica por qué descarta las alternativas.',
        'Justifica su respuesta con razones válidas, sin analizar las alternativas.',
        'Justifica con razones vagas o circulares.',
        'No justifica su respuesta.'] }
    ],
    origen: 'Elaborada para el banco con el mismo enfoque de tu propuesta: evaluar el razonamiento y no solo la respuesta.',
    fuentes: ['bolivar2016', 'barron2005']
  },

  {
    id: 'informe-laboratorio',
    nombre: 'Laboratorio: práctica e informe',
    instrumento: 'Rúbrica analítica',
    agente: ['Heteroevaluación', 'Autoevaluación', 'Coevaluación'],
    momento: 'Sumativa',
    uso: 'Práctica de laboratorio y su informe (resultados, análisis o discusión y conclusiones).',
    competencias: ['Científica', 'Comunicativa'],
    escala: ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'],
    criterios: [
      { nombre: 'Registro de datos y bioseguridad', competencia: 'Científica', niveles: [
        'Registra los datos de forma completa y ordenada durante la práctica y sigue todas las normas de bioseguridad.',
        'Registra la mayoría de los datos y sigue las normas con recordatorios ocasionales.',
        'Registra datos incompletos o desordenados; necesita recordatorios frecuentes de bioseguridad.',
        'No registra los datos o incumple las normas de bioseguridad.'] },
      { nombre: 'Interpretación de datos y resultados', competencia: 'Científica', niveles: [
        'Interpreta correctamente los datos, identifica patrones y tendencias, y formula conclusiones coherentes con los resultados analizados.',
        'Interpreta los datos principales y reconoce tendencias, aunque presenta alguna imprecisión o desarrolla parcialmente sus conclusiones.',
        'Describe los datos de manera general, con interpretación limitada y conexiones poco claras entre resultados y conclusiones.',
        'Presenta datos sin interpretarlos o formula conclusiones que no corresponden a los resultados.'] },
      { nombre: 'Uso de evidencia científica y argumentación', competencia: 'Comunicativa', niveles: [
        'Sustenta sus afirmaciones con evidencias pertinentes, establece relaciones claras entre afirmaciones, datos y razonamientos, y utiliza fuentes científicas adecuadas.',
        'Sustenta la mayoría de sus afirmaciones con evidencia pertinente, aunque algunas relaciones entre datos y argumentos requieren mayor desarrollo.',
        'Utiliza evidencia limitada o establece relaciones débiles entre sus afirmaciones y los datos disponibles.',
        'Presenta opiniones o afirmaciones sin evidencia suficiente y no construye argumentos científicos coherentes.'] },
      { nombre: 'Explicación biológica del fenómeno', competencia: 'Científica', niveles: [
        'Explica el fenómeno mediante conceptos biológicos pertinentes, relaciona variables y propone mecanismos plausibles sustentados en evidencia.',
        'Explica el fenómeno utilizando conceptos adecuados, aunque desarrolla parcialmente las relaciones entre variables o mecanismos.',
        'Menciona conceptos biológicos, pero presenta dificultades para relacionarlos con los resultados o explicar el fenómeno.',
        'Presenta explicaciones incorrectas, fragmentadas o sin relación clara con los conceptos biológicos estudiados.'] },
      { nombre: 'Comunicación científica y organización del informe', competencia: 'Comunicativa', niveles: [
        'Presenta un informe claro, coherente y bien organizado, con lenguaje científico apropiado, referencias verificables y citación consistente.',
        'Presenta una estructura comprensible y lenguaje apropiado, con errores menores de redacción, organización o citación.',
        'Presenta dificultades de coherencia, organización o uso del lenguaje científico, además de inconsistencias en las referencias.',
        'El informe es desorganizado o difícil de comprender, o no permite identificar las fuentes consultadas.'] }
    ],
    origen: 'Tu rúbrica del informe de laboratorio (entrega final de Evaluación, Tabla 4), con un criterio nuevo de registro de datos y bioseguridad tomado de tu autoevaluación de laboratorio.',
    fuentes: ['bolivar2016', 'barron2005', 'delpozo2012']
  },

  {
    id: 'sustentacion-oral',
    nombre: 'Sustentación oral',
    instrumento: 'Rúbrica analítica',
    agente: ['Heteroevaluación', 'Coevaluación'],
    momento: 'Sumativa',
    uso: 'Exposición y defensa de conclusiones ante el grupo y el docente, con preguntas sobre la validez de los argumentos.',
    competencias: ['Científica', 'Comunicativa'],
    escala: ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'],
    criterios: [
      { nombre: 'Interpretación de evidencia', competencia: 'Científica', niveles: [
        'Analiza rigurosamente toda la información disponible.',
        'Analiza adecuadamente la mayoría de la evidencia.',
        'Presenta un análisis limitado.',
        'Presenta errores significativos.'] },
      { nombre: 'Argumentación científica', competencia: 'Comunicativa', niveles: [
        'Fundamenta todas las conclusiones con evidencia sólida y responde las preguntas con argumentos.',
        'Fundamenta la mayoría de las conclusiones.',
        'Utiliza evidencia insuficiente.',
        'No fundamenta sus afirmaciones.'] },
      { nombre: 'Comunicación oral', competencia: 'Comunicativa', niveles: [
        'Expone con claridad y precisión científica.',
        'Expone adecuadamente.',
        'Presenta dificultades de claridad.',
        'La exposición resulta confusa.'] },
      { nombre: 'Solución propuesta', competencia: 'Científica', niveles: [
        'Propone soluciones viables y bien argumentadas.',
        'Propone soluciones pertinentes.',
        'Propone soluciones poco desarrolladas.',
        'No propone soluciones pertinentes.'] }
    ],
    origen: 'Tu rúbrica para la sustentación oral (entrega final de Evaluación, Tabla 5).',
    fuentes: ['bolivar2016', 'barron2005']
  },

  {
    id: 'salida-campo',
    nombre: 'Prueba de competencias en campo',
    instrumento: 'Rúbrica analítica',
    agente: ['Heteroevaluación', 'Autoevaluación', 'Coevaluación'],
    momento: 'Sumativa',
    uso: 'Salidas de campo en las que se interpretan datos biológicos y se proponen explicaciones fundamentadas. La misma rúbrica sirve para las tres miradas: el docente al recibir el producto, el estudiante antes de entregarlo y un compañero que da retroalimentación.',
    competencias: ['Científica', 'Comunicativa'],
    escala: ['Excelente (4)', 'Bueno (3)', 'Básico (2)', 'Inicial (1)'],
    criterios: [
      { nombre: 'Interpretación de datos biológicos', competencia: 'Científica', niveles: [
        'Analiza rigurosamente todos los datos e identifica patrones complejos.',
        'Analiza correctamente la mayoría de los datos.',
        'Presenta un análisis parcial de los datos.',
        'Interpreta incorrectamente los datos.'] },
      { nombre: 'Uso de evidencia científica', competencia: 'Científica', niveles: [
        'Sustenta todas las conclusiones con evidencia pertinente.',
        'Sustenta la mayoría de las conclusiones con evidencia.',
        'Utiliza evidencia limitada o poco pertinente.',
        'No utiliza evidencia científica.'] },
      { nombre: 'Explicación ecológica', competencia: 'Científica', niveles: [
        'Relaciona adecuadamente conceptos ecológicos y causas del fenómeno observado.',
        'Presenta explicaciones correctas pero incompletas.',
        'Presenta explicaciones superficiales.',
        'Las explicaciones son incorrectas o inexistentes.'] },
      { nombre: 'Propuesta de conservación', competencia: 'Científica', niveles: [
        'Formula propuestas viables, argumentadas y coherentes con el análisis realizado.',
        'Formula propuestas pertinentes con argumentación parcial.',
        'Formula propuestas poco desarrolladas.',
        'No propone acciones o son irrelevantes.'] },
      { nombre: 'Comunicación científica', competencia: 'Comunicativa', niveles: [
        'Presenta información clara, organizada y con lenguaje científico apropiado.',
        'Presenta información comprensible con pocos errores.',
        'Presenta dificultades de organización o lenguaje.',
        'La comunicación dificulta la comprensión del trabajo.'] }
    ],
    origen: 'Tu prueba de competencias para salida de campo (Instrumentos de autoevaluación, punto 3).',
    fuentes: ['bolivar2016', 'barron2005', 'panadero2016']
  },

  {
    id: 'autoevaluacion-laboratorio',
    nombre: 'Autoevaluación de laboratorio',
    instrumento: 'Escala de valoración',
    agente: ['Autoevaluación'],
    momento: 'Formativa',
    uso: 'Al terminar una práctica, para que cada estudiante regule su propio aprendizaje.',
    competencias: ['Metacognitiva', 'Científica'],
    escala: ['Totalmente de acuerdo (4)', 'De acuerdo (3)', 'En desacuerdo (2)', 'Totalmente en desacuerdo (1)'],
    items: [
      'Comprendí los objetivos de la práctica de laboratorio.',
      'Revisé previamente el material de estudio.',
      'Participé activamente durante la práctica.',
      'Registré adecuadamente los datos obtenidos.',
      'Seguí las normas de bioseguridad.',
      'Relacioné los resultados con los conceptos biológicos estudiados.',
      'Contribuí al trabajo de mi equipo.',
      'Argumenté mis conclusiones utilizando evidencia.',
      'Identifiqué errores o limitaciones del procedimiento.',
      'Considero que desarrollé las competencias propuestas.',
      'Hice uso responsable de herramientas de inteligencia artificial al buscar información para el análisis.'
    ],
    reflexion: [
      '¿Qué aprendí durante esta actividad?',
      '¿Qué dificultades encontré?',
      '¿Cómo podría mejorar mi desempeño en futuras prácticas?',
      '¿Qué aspectos de la biología comprendí mejor gracias a esta actividad?'
    ],
    origen: 'Tu autoevaluación del estudiante (Instrumentos de autoevaluación, punto 2).',
    fuentes: ['panadero2016']
  },

  {
    id: 'autoevaluacion-sesion',
    nombre: 'Autoevaluación de la sesión o del proyecto',
    instrumento: 'Lista de cotejo',
    agente: ['Autoevaluación'],
    momento: 'Formativa',
    uso: 'Cierre de una sesión de ABP o de un proyecto, antes de entregar el producto final.',
    competencias: ['Metacognitiva', 'Colaborativa', 'Científica'],
    escala: ['Sí', 'Parcialmente', 'No'],
    items: [
      'Analicé críticamente la información científica.',
      'Participé activamente en la sesión o el proyecto.',
      'Fundamenté mis conclusiones con evidencia.',
      'Cumplí los acuerdos del equipo.',
      'Identifiqué aspectos por mejorar.'
    ],
    reflexion: [
      '¿Qué idea cambió hoy respecto a lo que pensaba al inicio?',
      '¿Qué haré distinto en la próxima sesión?'
    ],
    origen: 'Tu autoevaluación del estudiante (entrega final de Evaluación, Tabla 2), con dos preguntas de reflexión.',
    fuentes: ['panadero2016']
  },

  {
    id: 'coevaluacion',
    nombre: 'Coevaluación entre compañeros',
    instrumento: 'Lista de cotejo con retroalimentación',
    agente: ['Coevaluación'],
    momento: 'Formativa',
    uso: 'Trabajo en equipo o en parejas: cada estudiante valora el aporte de un compañero y le deja una retroalimentación útil para mejorar.',
    competencias: ['Colaborativa', 'Comunicativa'],
    escala: ['Sí', 'No'],
    items: [
      'Mi compañero participó activamente.',
      'Escuchó las opiniones del grupo.',
      'Cumplió las tareas asignadas.',
      'Aportó ideas fundamentadas.',
      'Contribuyó a la solución del problema.'
    ],
    reflexion: [
      'Algo que mi compañero hizo bien:',
      'Algo que puede mejorar y cómo hacerlo:'
    ],
    origen: 'Tu coevaluación (entrega final de Evaluación, Tabla 3), con la retroalimentación entre pares de tu estrategia formativa 2.',
    fuentes: ['panadero2016']
  }
];

/* Referencias del banco (estado de verificación en rubricas/fuentes.md) */
window.RUBRICAS_FUENTES = {
  barron2005: { apa: 'Barrón Tirado, M. C. (2005). Criterios para la evaluación de competencias en el aula. Una experiencia mexicana. <em>Perspectiva Educacional, Formación de Profesores</em>, (45), 104–121.', verificada: true },
  bolivar2016: { apa: 'Bolívar, A. (2016). <em>Evaluación de competencias versus evaluación de contenidos</em>. Harvard Deusto Learning &amp; Pedagogics.', verificada: false },
  delpozo2012: { apa: 'Del Pozo Flórez, J. A. (2012). <em>Competencias profesionales. Herramientas de evaluación: El portafolios, la rúbrica y las pruebas situacionales</em>. Narcea.', verificada: false },
  panadero2016: { apa: 'Panadero, E., Brown, G. T. L. y Strijbos, J.-W. (2016). The future of student self-assessment: A review of known unknowns and potential directions. <em>Educational Psychology Review, 28</em>(4), 803–830. https://doi.org/10.1007/s10648-015-9350-2', verificada: false }
};
