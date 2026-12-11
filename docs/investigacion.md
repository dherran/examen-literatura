# Investigación educativa y metodología

La línea propuesta es estudiar cómo una plataforma de apoyo puede facilitar la evaluación formativa y la atención individualizada. El proyecto da continuidad al TFG de Diego, «Capacitando a los docentes con Inteligencia Artificial: Estrategias para la enseñanza del futuro», presentado en la Universidad de Salamanca. La posible intervención durante prácticas o un TFM sigue pendiente de autorización, diseño metodológico y revisión institucional.

## Secuencia de trabajo

1. Define la pregunta de investigación, la población, la medida principal, el periodo y las condiciones de aplicación. Asigna códigos sin identificadores. Custodia por separado cualquier tabla de equivalencias.
2. Aplica la evaluación de diagnóstico. Registra el banco, la modalidad, los temas y las condiciones de aplicación.
3. Documenta las actividades, su duración y los apoyos. Los cuatro instrumentos locales recogen motivación, satisfacción, observación de la autonomía y tiempo de preparación. Las escalas de 1 a 5 son plantillas de ítem único y carecen de validación.
4. Aplica la evaluación final y la de retención con una demora predefinida. El aula permite reutilizar las preguntas del diagnóstico. El panel señala si las preguntas coinciden y compara por alumno, asignatura, banco y temas.
5. Exporta el CSV (separador de punto y coma, UTF-8 con BOM, compatible con Excel) o JSON. El informe individual se puede imprimir o guardar como PDF. Documenta pérdidas de datos, diferencias de aplicación y cualquier selección de registros.

Una mejora entre dos mediciones puede reflejar otros cambios, incluidos familiaridad con las preguntas, intervenciones concurrentes y diferencias entre participantes. Define el tratamiento de ausencias antes de analizar. Las diferencias que muestra el panel son descriptivas y deben interpretarse con supervisión educativa.

## Diccionario de variables

| Variable | Descripción |
| --- | --- |
| `registro` | `attempt`, `instrument` o `historical` |
| `codigo` | Código seudónimo local |
| `intento`, `pregunta`, `asignatura`, `tema` | Identificadores separados y estables dentro del banco |
| `formato` | Modalidad del intento |
| `banco`, `apuntes` | Versiones del banco y del texto de los apartados en el momento de iniciar el intento. El campo de apuntes puede faltar en archivos anteriores |
| `fecha` | Momento UTC de cierre o registro. Vacío para registros históricos sin fecha |
| `resultado` | `right`, `wrong`, `blank` o `manual` |
| `instrumento`, `fase`, `valor` | Instrumento, momento de medición y valor en la escala o minutos |
| `procedencia` | `observed` para un intento registrado en el aula, `reported` para dato comunicado, `reconstructed` para reconstrucción, `example` para práctica de ejemplo, `legacy` para procedencia antigua no verificable y `simulated` para demostración |

La exportación de investigación omite por defecto las respuestas con procedencia no verificable, ejemplos, restauraciones históricas y medidas marcadas como demostración. Las mediciones manuales admitidas se declaran como comunicadas. Las notas libres quedan fuera de CSV y JSON de investigación. Una importación local carece de firma. La etiqueta de procedencia es descriptiva y su autenticidad exige comprobar la fuente. La opción de ampliar la exportación mantiene cada categoría explícita.

## Plantilla de informe

Título y versión · Pregunta de investigación · Diseño y autorizaciones · Muestra y selección · Instrumentos y banco · Procedimiento · Análisis de datos faltantes · Resultados descriptivos y gráficos · Limitaciones · Conclusiones · Condiciones de conservación y eliminación.
