/* ============================================================
   Banco de rúbricas · evaluación por competencias
   Una sola fuente: la usan la página de inicio, la biblioteca de
   rúbricas (rubricas/index.html) y el folio data-tipo="rubrica".
   Se edita desde la aplicación. Lo que sigue a cada “=” debe ser
   JSON válido (comillas dobles, sin comas finales): la aplicación
   lo lee y lo vuelve a escribir. “en” es la versión en inglés.
   ============================================================ */
window.RUBRICAS = [
  {
    "id": "trabajo-clase",
    "nombre": "Trabajo en clase",
    "instrumento": "Rúbrica analítica",
    "agente": [
      "Heteroevaluación"
    ],
    "momento": "Formativa",
    "uso": "Actividades en parejas, discusión entre pares y resolución de problemas durante la sesión (ABP y aprendizaje activo).",
    "competencias": [
      "Científica",
      "Comunicativa",
      "Colaborativa",
      "Metacognitiva"
    ],
    "escala": [
      "Excelente (4)",
      "Bueno (3)",
      "Básico (2)",
      "Inicial (1)"
    ],
    "criterios": [
      {
        "nombre": "Movilización de saberes previos",
        "competencia": "Metacognitiva",
        "niveles": [
          "Explicita lo que ya sabe, lo contrasta con la información nueva y reconoce qué cambió en su idea inicial.",
          "Explicita lo que sabe y lo relaciona con la información nueva, aunque no siempre reconoce qué cambió.",
          "Menciona ideas previas sin relacionarlas con la información nueva.",
          "No expresa sus ideas previas o las repite sin revisarlas."
        ]
      },
      {
        "nombre": "Argumentación con evidencia",
        "competencia": "Comunicativa",
        "niveles": [
          "Defiende su postura con evidencia pertinente, escucha contraargumentos y ajusta su explicación cuando la evidencia lo exige.",
          "Sustenta su postura con evidencia, aunque le cuesta integrar los argumentos de otros.",
          "Expresa opiniones con evidencia escasa o poco pertinente.",
          "Afirma sin evidencia y no considera otras posturas."
        ]
      },
      {
        "nombre": "Resolución del problema",
        "competencia": "Científica",
        "niveles": [
          "Identifica el problema, propone una explicación plausible y la relaciona con los conceptos de la sesión.",
          "Propone una explicación plausible, con relación parcial con los conceptos de la sesión.",
          "Propone explicaciones generales, poco relacionadas con el problema.",
          "No propone explicaciones o las que propone son incorrectas."
        ]
      },
      {
        "nombre": "Colaboración",
        "competencia": "Colaborativa",
        "niveles": [
          "Aporta ideas, cumple su rol y promueve la participación de todo el equipo.",
          "Aporta ideas y cumple su rol.",
          "Participa de forma ocasional o solo cuando se le pide.",
          "No participa o dificulta el trabajo del equipo."
        ]
      },
      {
        "nombre": "Uso del lenguaje científico",
        "competencia": "Comunicativa",
        "niveles": [
          "Usa los términos con precisión y explica con sus palabras lo que significan.",
          "Usa los términos con errores menores.",
          "Usa los términos de forma imprecisa o los repite sin explicarlos.",
          "No usa el lenguaje de la disciplina o lo usa de forma incorrecta."
        ]
      }
    ],
    "origen": "Elaborada para el banco a partir de las competencias de tu propuesta de evaluación (Tabla 1).",
    "fuentes": [
      "bolivar2016",
      "barron2005"
    ],
    "en": {
      "nombre": "Classwork",
      "instrumento": "Analytic rubric",
      "agente": [
        "Teacher assessment"
      ],
      "momento": "Formative",
      "uso": "Pair activities, peer discussion and problem solving during the session (PBL and active learning).",
      "competencias": [
        "Scientific",
        "Communicative",
        "Collaborative",
        "Metacognitive"
      ],
      "escala": [
        "Excellent (4)",
        "Good (3)",
        "Basic (2)",
        "Beginning (1)"
      ],
      "criterios": [
        {
          "nombre": "Activating prior knowledge",
          "competencia": "Metacognitive",
          "niveles": [
            "States what they already know, contrasts it with the new information and recognizes what changed in their initial idea.",
            "States what they know and relates it to the new information, although they do not always recognize what changed.",
            "Mentions prior ideas without relating them to the new information.",
            "Does not express prior ideas, or repeats them without reviewing them."
          ]
        },
        {
          "nombre": "Evidence-based argumentation",
          "competencia": "Communicative",
          "niveles": [
            "Defends their position with relevant evidence, listens to counterarguments and adjusts their explanation when the evidence requires it.",
            "Supports their position with evidence, although they find it hard to integrate the arguments of others.",
            "Expresses opinions with little or barely relevant evidence.",
            "Makes claims without evidence and does not consider other positions."
          ]
        },
        {
          "nombre": "Problem solving",
          "competencia": "Scientific",
          "niveles": [
            "Identifies the problem, proposes a plausible explanation and relates it to the concepts of the session.",
            "Proposes a plausible explanation, partially related to the concepts of the session.",
            "Proposes general explanations with little relation to the problem.",
            "Does not propose explanations, or those proposed are incorrect."
          ]
        },
        {
          "nombre": "Collaboration",
          "competencia": "Collaborative",
          "niveles": [
            "Contributes ideas, fulfills their role and encourages the whole team to participate.",
            "Contributes ideas and fulfills their role.",
            "Participates occasionally or only when asked.",
            "Does not participate or hinders the work of the team."
          ]
        },
        {
          "nombre": "Use of scientific language",
          "competencia": "Communicative",
          "niveles": [
            "Uses terms precisely and explains their meaning in their own words.",
            "Uses terms with minor errors.",
            "Uses terms imprecisely or repeats them without explaining them.",
            "Does not use the language of the discipline or uses it incorrectly."
          ]
        }
      ]
    }
  },
  {
    "id": "quiz-competencias",
    "nombre": "Quiz por competencias",
    "instrumento": "Rúbrica analítica",
    "agente": [
      "Heteroevaluación"
    ],
    "momento": "Formativa o sumativa",
    "uso": "Preguntas abiertas o de opción múltiple con justificación, al cierre de una sesión o de un tema corto.",
    "competencias": [
      "Científica",
      "Comunicativa"
    ],
    "escala": [
      "Excelente (4)",
      "Bueno (3)",
      "Básico (2)",
      "Inicial (1)"
    ],
    "criterios": [
      {
        "nombre": "Comprensión conceptual",
        "competencia": "Científica",
        "niveles": [
          "Explica el concepto con precisión y lo distingue de conceptos cercanos.",
          "Explica el concepto correctamente, con imprecisiones menores.",
          "Repite la definición sin mostrar comprensión.",
          "Presenta errores conceptuales."
        ]
      },
      {
        "nombre": "Aplicación a situaciones nuevas",
        "competencia": "Científica",
        "niveles": [
          "Aplica el concepto a una situación cotidiana o desconocida y justifica cada paso.",
          "Aplica el concepto a la situación, con justificación parcial.",
          "Intenta aplicar el concepto, pero no lo conecta con la situación.",
          "No logra aplicar el concepto."
        ]
      },
      {
        "nombre": "Interpretación de datos y representaciones",
        "competencia": "Científica",
        "niveles": [
          "Lee correctamente gráficas, tablas o esquemas y extrae conclusiones coherentes.",
          "Lee correctamente la mayoría de los datos, con conclusiones incompletas.",
          "Describe los datos sin interpretarlos.",
          "Interpreta los datos de forma incorrecta."
        ]
      },
      {
        "nombre": "Justificación de la respuesta",
        "competencia": "Comunicativa",
        "niveles": [
          "Justifica su respuesta con razones biológicas y explica por qué descarta las alternativas.",
          "Justifica su respuesta con razones válidas, sin analizar las alternativas.",
          "Justifica con razones vagas o circulares.",
          "No justifica su respuesta."
        ]
      }
    ],
    "origen": "Elaborada para el banco con el mismo enfoque de tu propuesta: evaluar el razonamiento y no solo la respuesta.",
    "fuentes": [
      "bolivar2016",
      "barron2005"
    ],
    "en": {
      "nombre": "Competency-based quiz",
      "instrumento": "Analytic rubric",
      "agente": [
        "Teacher assessment"
      ],
      "momento": "Formative or summative",
      "uso": "Open questions, or multiple-choice questions with justification, at the end of a session or a short topic.",
      "competencias": [
        "Scientific",
        "Communicative"
      ],
      "escala": [
        "Excellent (4)",
        "Good (3)",
        "Basic (2)",
        "Beginning (1)"
      ],
      "criterios": [
        {
          "nombre": "Conceptual understanding",
          "competencia": "Scientific",
          "niveles": [
            "Explains the concept precisely and distinguishes it from related concepts.",
            "Explains the concept correctly, with minor inaccuracies.",
            "Repeats the definition without showing understanding.",
            "Shows conceptual errors."
          ]
        },
        {
          "nombre": "Application to new situations",
          "competencia": "Scientific",
          "niveles": [
            "Applies the concept to an everyday or unfamiliar situation and justifies each step.",
            "Applies the concept to the situation, with partial justification.",
            "Tries to apply the concept but does not connect it to the situation.",
            "Is not able to apply the concept."
          ]
        },
        {
          "nombre": "Interpreting data and representations",
          "competencia": "Scientific",
          "niveles": [
            "Reads graphs, tables or diagrams correctly and draws coherent conclusions.",
            "Reads most of the data correctly, with incomplete conclusions.",
            "Describes the data without interpreting them.",
            "Interprets the data incorrectly."
          ]
        },
        {
          "nombre": "Justifying the answer",
          "competencia": "Communicative",
          "niveles": [
            "Justifies the answer with biological reasons and explains why the alternatives are ruled out.",
            "Justifies the answer with valid reasons, without analyzing the alternatives.",
            "Justifies with vague or circular reasons.",
            "Does not justify the answer."
          ]
        }
      ]
    }
  },
  {
    "id": "informe-laboratorio",
    "nombre": "Laboratorio: práctica e informe",
    "instrumento": "Rúbrica analítica",
    "agente": [
      "Heteroevaluación",
      "Autoevaluación",
      "Coevaluación"
    ],
    "momento": "Sumativa",
    "uso": "Práctica de laboratorio y su informe (resultados, análisis o discusión y conclusiones).",
    "competencias": [
      "Científica",
      "Comunicativa"
    ],
    "escala": [
      "Excelente (4)",
      "Bueno (3)",
      "Básico (2)",
      "Inicial (1)"
    ],
    "criterios": [
      {
        "nombre": "Registro de datos y bioseguridad",
        "competencia": "Científica",
        "niveles": [
          "Registra los datos de forma completa y ordenada durante la práctica y sigue todas las normas de bioseguridad.",
          "Registra la mayoría de los datos y sigue las normas con recordatorios ocasionales.",
          "Registra datos incompletos o desordenados; necesita recordatorios frecuentes de bioseguridad.",
          "No registra los datos o incumple las normas de bioseguridad."
        ]
      },
      {
        "nombre": "Interpretación de datos y resultados",
        "competencia": "Científica",
        "niveles": [
          "Interpreta correctamente los datos, identifica patrones y tendencias, y formula conclusiones coherentes con los resultados analizados.",
          "Interpreta los datos principales y reconoce tendencias, aunque presenta alguna imprecisión o desarrolla parcialmente sus conclusiones.",
          "Describe los datos de manera general, con interpretación limitada y conexiones poco claras entre resultados y conclusiones.",
          "Presenta datos sin interpretarlos o formula conclusiones que no corresponden a los resultados."
        ]
      },
      {
        "nombre": "Uso de evidencia científica y argumentación",
        "competencia": "Comunicativa",
        "niveles": [
          "Sustenta sus afirmaciones con evidencias pertinentes, establece relaciones claras entre afirmaciones, datos y razonamientos, y utiliza fuentes científicas adecuadas.",
          "Sustenta la mayoría de sus afirmaciones con evidencia pertinente, aunque algunas relaciones entre datos y argumentos requieren mayor desarrollo.",
          "Utiliza evidencia limitada o establece relaciones débiles entre sus afirmaciones y los datos disponibles.",
          "Presenta opiniones o afirmaciones sin evidencia suficiente y no construye argumentos científicos coherentes."
        ]
      },
      {
        "nombre": "Explicación biológica del fenómeno",
        "competencia": "Científica",
        "niveles": [
          "Explica el fenómeno mediante conceptos biológicos pertinentes, relaciona variables y propone mecanismos plausibles sustentados en evidencia.",
          "Explica el fenómeno utilizando conceptos adecuados, aunque desarrolla parcialmente las relaciones entre variables o mecanismos.",
          "Menciona conceptos biológicos, pero presenta dificultades para relacionarlos con los resultados o explicar el fenómeno.",
          "Presenta explicaciones incorrectas, fragmentadas o sin relación clara con los conceptos biológicos estudiados."
        ]
      },
      {
        "nombre": "Comunicación científica y organización del informe",
        "competencia": "Comunicativa",
        "niveles": [
          "Presenta un informe claro, coherente y bien organizado, con lenguaje científico apropiado, referencias verificables y citación consistente.",
          "Presenta una estructura comprensible y lenguaje apropiado, con errores menores de redacción, organización o citación.",
          "Presenta dificultades de coherencia, organización o uso del lenguaje científico, además de inconsistencias en las referencias.",
          "El informe es desorganizado o difícil de comprender, o no permite identificar las fuentes consultadas."
        ]
      }
    ],
    "origen": "Tu rúbrica del informe de laboratorio (entrega final de Evaluación, Tabla 4), con un criterio nuevo de registro de datos y bioseguridad tomado de tu autoevaluación de laboratorio.",
    "fuentes": [
      "bolivar2016",
      "barron2005",
      "delpozo2012"
    ],
    "en": {
      "nombre": "Laboratory: Practical work and report",
      "instrumento": "Analytic rubric",
      "agente": [
        "Teacher assessment",
        "Self-assessment",
        "Peer assessment"
      ],
      "momento": "Summative",
      "uso": "Laboratory practical and its report (results, analysis or discussion, and conclusions).",
      "competencias": [
        "Scientific",
        "Communicative"
      ],
      "escala": [
        "Excellent (4)",
        "Good (3)",
        "Basic (2)",
        "Beginning (1)"
      ],
      "criterios": [
        {
          "nombre": "Data recording and biosafety",
          "competencia": "Scientific",
          "niveles": [
            "Records the data completely and in order during the practical and follows all biosafety rules.",
            "Records most of the data and follows the rules with occasional reminders.",
            "Records incomplete or disorganized data; needs frequent biosafety reminders.",
            "Does not record the data or breaks the biosafety rules."
          ]
        },
        {
          "nombre": "Interpretation of data and results",
          "competencia": "Scientific",
          "niveles": [
            "Interprets the data correctly, identifies patterns and trends, and draws conclusions consistent with the results analyzed.",
            "Interprets the main data and recognizes trends, although with some inaccuracy or partially developed conclusions.",
            "Describes the data in general terms, with limited interpretation and unclear connections between results and conclusions.",
            "Presents data without interpreting them or draws conclusions that do not match the results."
          ]
        },
        {
          "nombre": "Use of scientific evidence and argumentation",
          "competencia": "Communicative",
          "niveles": [
            "Supports claims with relevant evidence, establishes clear relationships between claims, data and reasoning, and uses appropriate scientific sources.",
            "Supports most claims with relevant evidence, although some links between data and arguments need further development.",
            "Uses limited evidence or establishes weak links between claims and the available data.",
            "Presents opinions or claims without sufficient evidence and does not build coherent scientific arguments."
          ]
        },
        {
          "nombre": "Biological explanation of the phenomenon",
          "competencia": "Scientific",
          "niveles": [
            "Explains the phenomenon with relevant biological concepts, relates variables and proposes plausible mechanisms supported by evidence.",
            "Explains the phenomenon with appropriate concepts, although relationships between variables or mechanisms are partially developed.",
            "Mentions biological concepts but has difficulty relating them to the results or explaining the phenomenon.",
            "Presents explanations that are incorrect, fragmented or without a clear relation to the biological concepts studied."
          ]
        },
        {
          "nombre": "Scientific communication and organization of the report",
          "competencia": "Communicative",
          "niveles": [
            "Presents a clear, coherent and well-organized report, with appropriate scientific language, verifiable references and consistent citation.",
            "Presents an understandable structure and appropriate language, with minor errors in writing, organization or citation.",
            "Has difficulties with coherence, organization or scientific language, as well as inconsistencies in the references.",
            "The report is disorganized or hard to understand, or the sources consulted cannot be identified."
          ]
        }
      ]
    }
  },
  {
    "id": "sustentacion-oral",
    "nombre": "Sustentación oral",
    "instrumento": "Rúbrica analítica",
    "agente": [
      "Heteroevaluación",
      "Coevaluación"
    ],
    "momento": "Sumativa",
    "uso": "Exposición y defensa de conclusiones ante el grupo y el docente, con preguntas sobre la validez de los argumentos.",
    "competencias": [
      "Científica",
      "Comunicativa"
    ],
    "escala": [
      "Excelente (4)",
      "Bueno (3)",
      "Básico (2)",
      "Inicial (1)"
    ],
    "criterios": [
      {
        "nombre": "Interpretación de evidencia",
        "competencia": "Científica",
        "niveles": [
          "Analiza rigurosamente toda la información disponible.",
          "Analiza adecuadamente la mayoría de la evidencia.",
          "Presenta un análisis limitado.",
          "Presenta errores significativos."
        ]
      },
      {
        "nombre": "Argumentación científica",
        "competencia": "Comunicativa",
        "niveles": [
          "Fundamenta todas las conclusiones con evidencia sólida y responde las preguntas con argumentos.",
          "Fundamenta la mayoría de las conclusiones.",
          "Utiliza evidencia insuficiente.",
          "No fundamenta sus afirmaciones."
        ]
      },
      {
        "nombre": "Comunicación oral",
        "competencia": "Comunicativa",
        "niveles": [
          "Expone con claridad y precisión científica.",
          "Expone adecuadamente.",
          "Presenta dificultades de claridad.",
          "La exposición resulta confusa."
        ]
      },
      {
        "nombre": "Solución propuesta",
        "competencia": "Científica",
        "niveles": [
          "Propone soluciones viables y bien argumentadas.",
          "Propone soluciones pertinentes.",
          "Propone soluciones poco desarrolladas.",
          "No propone soluciones pertinentes."
        ]
      }
    ],
    "origen": "Tu rúbrica para la sustentación oral (entrega final de Evaluación, Tabla 5).",
    "fuentes": [
      "bolivar2016",
      "barron2005"
    ],
    "en": {
      "nombre": "Oral defense",
      "instrumento": "Analytic rubric",
      "agente": [
        "Teacher assessment",
        "Peer assessment"
      ],
      "momento": "Summative",
      "uso": "Presentation and defense of conclusions before the group and the teacher, with questions about the validity of the arguments.",
      "competencias": [
        "Scientific",
        "Communicative"
      ],
      "escala": [
        "Excellent (4)",
        "Good (3)",
        "Basic (2)",
        "Beginning (1)"
      ],
      "criterios": [
        {
          "nombre": "Interpretation of evidence",
          "competencia": "Scientific",
          "niveles": [
            "Rigorously analyzes all the available information.",
            "Adequately analyzes most of the evidence.",
            "Presents a limited analysis.",
            "Makes significant errors."
          ]
        },
        {
          "nombre": "Scientific argumentation",
          "competencia": "Communicative",
          "niveles": [
            "Grounds all conclusions in solid evidence and answers questions with arguments.",
            "Grounds most of the conclusions.",
            "Uses insufficient evidence.",
            "Does not support their claims."
          ]
        },
        {
          "nombre": "Oral communication",
          "competencia": "Communicative",
          "niveles": [
            "Presents with clarity and scientific precision.",
            "Presents adequately.",
            "Has difficulties with clarity.",
            "The presentation is confusing."
          ]
        },
        {
          "nombre": "Proposed solution",
          "competencia": "Scientific",
          "niveles": [
            "Proposes viable and well-argued solutions.",
            "Proposes relevant solutions.",
            "Proposes poorly developed solutions.",
            "Does not propose relevant solutions."
          ]
        }
      ]
    }
  },
  {
    "id": "salida-campo",
    "nombre": "Prueba de competencias en campo",
    "instrumento": "Rúbrica analítica",
    "agente": [
      "Heteroevaluación",
      "Autoevaluación",
      "Coevaluación"
    ],
    "momento": "Sumativa",
    "uso": "Salidas de campo en las que se interpretan datos biológicos y se proponen explicaciones fundamentadas. La misma rúbrica sirve para las tres miradas: el docente al recibir el producto, el estudiante antes de entregarlo y un compañero que da retroalimentación.",
    "competencias": [
      "Científica",
      "Comunicativa"
    ],
    "escala": [
      "Excelente (4)",
      "Bueno (3)",
      "Básico (2)",
      "Inicial (1)"
    ],
    "criterios": [
      {
        "nombre": "Interpretación de datos biológicos",
        "competencia": "Científica",
        "niveles": [
          "Analiza rigurosamente todos los datos e identifica patrones complejos.",
          "Analiza correctamente la mayoría de los datos.",
          "Presenta un análisis parcial de los datos.",
          "Interpreta incorrectamente los datos."
        ]
      },
      {
        "nombre": "Uso de evidencia científica",
        "competencia": "Científica",
        "niveles": [
          "Sustenta todas las conclusiones con evidencia pertinente.",
          "Sustenta la mayoría de las conclusiones con evidencia.",
          "Utiliza evidencia limitada o poco pertinente.",
          "No utiliza evidencia científica."
        ]
      },
      {
        "nombre": "Explicación ecológica",
        "competencia": "Científica",
        "niveles": [
          "Relaciona adecuadamente conceptos ecológicos y causas del fenómeno observado.",
          "Presenta explicaciones correctas pero incompletas.",
          "Presenta explicaciones superficiales.",
          "Las explicaciones son incorrectas o inexistentes."
        ]
      },
      {
        "nombre": "Propuesta de conservación",
        "competencia": "Científica",
        "niveles": [
          "Formula propuestas viables, argumentadas y coherentes con el análisis realizado.",
          "Formula propuestas pertinentes con argumentación parcial.",
          "Formula propuestas poco desarrolladas.",
          "No propone acciones o son irrelevantes."
        ]
      },
      {
        "nombre": "Comunicación científica",
        "competencia": "Comunicativa",
        "niveles": [
          "Presenta información clara, organizada y con lenguaje científico apropiado.",
          "Presenta información comprensible con pocos errores.",
          "Presenta dificultades de organización o lenguaje.",
          "La comunicación dificulta la comprensión del trabajo."
        ]
      }
    ],
    "origen": "Tu prueba de competencias para salida de campo (Instrumentos de autoevaluación, punto 3).",
    "fuentes": [
      "bolivar2016",
      "barron2005",
      "panadero2016"
    ],
    "en": {
      "nombre": "Field competency assessment",
      "instrumento": "Analytic rubric",
      "agente": [
        "Teacher assessment",
        "Self-assessment",
        "Peer assessment"
      ],
      "momento": "Summative",
      "uso": "Field trips in which biological data are interpreted and well-founded explanations are proposed. The same rubric serves three perspectives: the teacher on receiving the product, the student before handing it in, and a classmate who gives feedback.",
      "competencias": [
        "Scientific",
        "Communicative"
      ],
      "escala": [
        "Excellent (4)",
        "Good (3)",
        "Basic (2)",
        "Beginning (1)"
      ],
      "criterios": [
        {
          "nombre": "Interpretation of biological data",
          "competencia": "Scientific",
          "niveles": [
            "Rigorously analyzes all the data and identifies complex patterns.",
            "Correctly analyzes most of the data.",
            "Presents a partial analysis of the data.",
            "Interprets the data incorrectly."
          ]
        },
        {
          "nombre": "Use of scientific evidence",
          "competencia": "Scientific",
          "niveles": [
            "Supports all conclusions with relevant evidence.",
            "Supports most conclusions with evidence.",
            "Uses limited or barely relevant evidence.",
            "Does not use scientific evidence."
          ]
        },
        {
          "nombre": "Ecological explanation",
          "competencia": "Scientific",
          "niveles": [
            "Properly relates ecological concepts to the causes of the observed phenomenon.",
            "Presents correct but incomplete explanations.",
            "Presents superficial explanations.",
            "Explanations are incorrect or missing."
          ]
        },
        {
          "nombre": "Conservation proposal",
          "competencia": "Scientific",
          "niveles": [
            "Makes viable, well-argued proposals consistent with the analysis.",
            "Makes relevant proposals with partial argumentation.",
            "Makes poorly developed proposals.",
            "Does not propose actions, or they are irrelevant."
          ]
        },
        {
          "nombre": "Scientific communication",
          "competencia": "Communicative",
          "niveles": [
            "Presents clear, organized information in appropriate scientific language.",
            "Presents understandable information with few errors.",
            "Has difficulties with organization or language.",
            "The communication makes the work hard to understand."
          ]
        }
      ]
    }
  },
  {
    "id": "autoevaluacion-laboratorio",
    "nombre": "Autoevaluación de laboratorio",
    "instrumento": "Escala de valoración",
    "agente": [
      "Autoevaluación"
    ],
    "momento": "Formativa",
    "uso": "Al terminar una práctica, para que cada estudiante regule su propio aprendizaje.",
    "competencias": [
      "Metacognitiva",
      "Científica"
    ],
    "escala": [
      "Totalmente de acuerdo (4)",
      "De acuerdo (3)",
      "En desacuerdo (2)",
      "Totalmente en desacuerdo (1)"
    ],
    "items": [
      "Comprendí los objetivos de la práctica de laboratorio.",
      "Revisé previamente el material de estudio.",
      "Participé activamente durante la práctica.",
      "Registré adecuadamente los datos obtenidos.",
      "Seguí las normas de bioseguridad.",
      "Relacioné los resultados con los conceptos biológicos estudiados.",
      "Contribuí al trabajo de mi equipo.",
      "Argumenté mis conclusiones utilizando evidencia.",
      "Identifiqué errores o limitaciones del procedimiento.",
      "Considero que desarrollé las competencias propuestas.",
      "Hice uso responsable de herramientas de inteligencia artificial al buscar información para el análisis."
    ],
    "reflexion": [
      "¿Qué aprendí durante esta actividad?",
      "¿Qué dificultades encontré?",
      "¿Cómo podría mejorar mi desempeño en futuras prácticas?",
      "¿Qué aspectos de la biología comprendí mejor gracias a esta actividad?"
    ],
    "origen": "Tu autoevaluación del estudiante (Instrumentos de autoevaluación, punto 2).",
    "fuentes": [
      "panadero2016"
    ],
    "en": {
      "nombre": "Laboratory self-assessment",
      "instrumento": "Rating scale",
      "agente": [
        "Self-assessment"
      ],
      "momento": "Formative",
      "uso": "At the end of a practical, so that each student regulates their own learning.",
      "competencias": [
        "Metacognitive",
        "Scientific"
      ],
      "escala": [
        "Strongly agree (4)",
        "Agree (3)",
        "Disagree (2)",
        "Strongly disagree (1)"
      ],
      "items": [
        "I understood the objectives of the practical.",
        "I reviewed the study material beforehand.",
        "I participated actively during the practical.",
        "I recorded the data properly.",
        "I followed the biosafety rules.",
        "I related the results to the biological concepts studied.",
        "I contributed to the work of my team.",
        "I argued my conclusions using evidence.",
        "I identified errors or limitations in the procedure.",
        "I believe I developed the proposed competencies.",
        "I used artificial intelligence tools responsibly when looking for information for the analysis."
      ],
      "reflexion": [
        "What did I learn during this activity?",
        "What difficulties did I find?",
        "How could I improve my performance in future practicals?",
        "Which aspects of biology did I understand better thanks to this activity?"
      ]
    }
  },
  {
    "id": "autoevaluacion-sesion",
    "nombre": "Autoevaluación de la sesión o del proyecto",
    "instrumento": "Lista de cotejo",
    "agente": [
      "Autoevaluación"
    ],
    "momento": "Formativa",
    "uso": "Cierre de una sesión de ABP o de un proyecto, antes de entregar el producto final.",
    "competencias": [
      "Metacognitiva",
      "Colaborativa",
      "Científica"
    ],
    "escala": [
      "Sí",
      "Parcialmente",
      "No"
    ],
    "items": [
      "Analicé críticamente la información científica.",
      "Participé activamente en la sesión o el proyecto.",
      "Fundamenté mis conclusiones con evidencia.",
      "Cumplí los acuerdos del equipo.",
      "Identifiqué aspectos por mejorar."
    ],
    "reflexion": [
      "¿Qué idea cambió hoy respecto a lo que pensaba al inicio?",
      "¿Qué haré distinto en la próxima sesión?"
    ],
    "origen": "Tu autoevaluación del estudiante (entrega final de Evaluación, Tabla 2), con dos preguntas de reflexión.",
    "fuentes": [
      "panadero2016"
    ],
    "en": {
      "nombre": "Session or project self-assessment",
      "instrumento": "Checklist",
      "agente": [
        "Self-assessment"
      ],
      "momento": "Formative",
      "uso": "Closing of a PBL session or a project, before handing in the final product.",
      "competencias": [
        "Metacognitive",
        "Collaborative",
        "Scientific"
      ],
      "escala": [
        "Yes",
        "Partially",
        "No"
      ],
      "items": [
        "I critically analyzed the scientific information.",
        "I participated actively in the session or project.",
        "I supported my conclusions with evidence.",
        "I kept the team agreements.",
        "I identified aspects to improve."
      ],
      "reflexion": [
        "Which idea changed today compared with what I thought at the beginning?",
        "What will I do differently in the next session?"
      ]
    }
  },
  {
    "id": "coevaluacion",
    "nombre": "Coevaluación entre compañeros",
    "instrumento": "Lista de cotejo con retroalimentación",
    "agente": [
      "Coevaluación"
    ],
    "momento": "Formativa",
    "uso": "Trabajo en equipo o en parejas: cada estudiante valora el aporte de un compañero y le deja una retroalimentación útil para mejorar.",
    "competencias": [
      "Colaborativa",
      "Comunicativa"
    ],
    "escala": [
      "Sí",
      "No"
    ],
    "items": [
      "Mi compañero participó activamente.",
      "Escuchó las opiniones del grupo.",
      "Cumplió las tareas asignadas.",
      "Aportó ideas fundamentadas.",
      "Contribuyó a la solución del problema."
    ],
    "reflexion": [
      "Algo que mi compañero hizo bien:",
      "Algo que puede mejorar y cómo hacerlo:"
    ],
    "origen": "Tu coevaluación (entrega final de Evaluación, Tabla 3), con la retroalimentación entre pares de tu estrategia formativa 2.",
    "fuentes": [
      "panadero2016"
    ],
    "en": {
      "nombre": "Peer assessment",
      "instrumento": "Checklist with feedback",
      "agente": [
        "Peer assessment"
      ],
      "momento": "Formative",
      "uso": "Team or pair work: each student assesses the contribution of a classmate and leaves useful feedback for improvement.",
      "competencias": [
        "Collaborative",
        "Communicative"
      ],
      "escala": [
        "Yes",
        "No"
      ],
      "items": [
        "My classmate participated actively.",
        "Listened to the opinions of the group.",
        "Completed the assigned tasks.",
        "Contributed well-founded ideas.",
        "Helped to solve the problem."
      ],
      "reflexion": [
        "Something my classmate did well:",
        "Something they can improve and how to do it:"
      ]
    }
  }
];

/* Referencias del banco (estado de verificación en rubricas/fuentes.md) */
window.RUBRICAS_FUENTES = {
  "barron2005": {
    "apa": "Barrón Tirado, M. C. (2005). Criterios para la evaluación de competencias en el aula. Una experiencia mexicana. <em>Perspectiva Educacional, Formación de Profesores</em>, (45), 104–121.",
    "verificada": true
  },
  "bolivar2016": {
    "apa": "Bolívar, A. (2016). <em>Evaluación de competencias versus evaluación de contenidos</em>. Harvard Deusto Learning &amp; Pedagogics.",
    "verificada": false
  },
  "delpozo2012": {
    "apa": "Del Pozo Flórez, J. A. (2012). <em>Competencias profesionales. Herramientas de evaluación: El portafolios, la rúbrica y las pruebas situacionales</em>. Narcea.",
    "verificada": false
  },
  "panadero2016": {
    "apa": "Panadero, E., Brown, G. T. L. y Strijbos, J.-W. (2016). The future of student self-assessment: A review of known unknowns and potential directions. <em>Educational Psychology Review, 28</em>(4), 803–830. https://doi.org/10.1007/s10648-015-9350-2",
    "verificada": false
  }
};
