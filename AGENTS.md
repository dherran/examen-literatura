# Centro de estudio Gabriel

Repositorio de Diego para un centro de estudio de 1.º de Bachillerato. Trabaja sobre el sitio estático existente (HTML, CSS, JavaScript, GitHub y Netlify). La portada es `/inicio/` y la raíz mantiene el examen histórico de Literatura con un acceso visible a la portada. El proyecto es personal, está relacionado con el TFG «Capacitando a los docentes con Inteligencia Artificial: Estrategias para la enseñanza del futuro» y carece de aval o evaluación institucional. Las prácticas, el TFM y una futura presentación en Heidelberg son posibilidades.

## Antes de editar

- Ejecuta `git status --short --branch`. Respeta los cambios previos del responsable. Revisa las rutas, el catálogo, los bancos, el almacenamiento, Netlify y la documentación que afecte al encargo.
- Trabaja por fases con cambios incrementales y reversibles. Consulta [el roadmap](docs/roadmap.md). Mantén Netlify estático y prioriza soluciones gratuitas, mantenibles y accesibles. Presenta alternativas y costes antes de introducir servicios externos, tratamiento centralizado o cambios importantes de arquitectura.
- Cuando Diego solicite una pull request, usa una rama de revisión con destino a `main`. La fusión, la publicación y los cambios de dominio, proveedor o configuración de producción requieren su autorización.

## Contenido, navegación y evaluación

- Conserva las rutas, los fragmentos publicados, los archivos originales, las preguntas, opciones, explicaciones, actividades y borradores. Mantén los IDs, el orden del banco de Literatura y el de las opciones de Economía. Si una evolución exige cambiar identidades o formatos, prepara y prueba una migración versionada, idempotente y reversible.
- Añade ampliaciones dentro del tema y diferencia lo aportado por Diego de las ampliaciones, correcciones y ejemplos. Resume información existente en «Ideas clave» y verifica preguntas y soluciones. Para respuestas abiertas ofrece criterios, rúbricas o modelos orientativos.
- Usa el catálogo `estudio/asignaturas.js`, el adaptador de `estudio/aula/bancos.mjs` y las convenciones del README. Deriva los contadores de las fuentes reales. Comprueba los enlaces y la indexación de apuntes nuevos, incluidas las páginas de examen.
- Mantén una identidad común, navegación jerárquica y acceso a Inicio. Prueba móvil, teclado, foco visible, contraste y reducción de movimiento. WCAG 2.2 AA es el objetivo de diseño.
- Fundamenta la búsqueda en los apuntes y muestra su procedencia. Comunica cuando faltan coincidencias. Favorece la búsqueda local sin API.
- Mantén los resultados de distintos modos cuando un repaso pueda alterar una calificación. Si añades importación, valida formatos y solicita confirmación para sustituir datos. Conserva una ruta de exportación y borrado.
- Cuando llegue la traducción, centraliza los mensajes de interfaz en español, inglés y alemán. Conserva la lengua original de la asignatura hasta que se revise la traducción del temario.

## Progreso, privacidad y evidencia

- Mantén `lit-bachillerato-v2`, `economia-global-70-v1` y `study-topics-v1:<asignatura>`. Prueba la lectura de estados anteriores en el mismo origen, guardado, recarga, reinicio explícito, importación/exportación cuando exista y las recuperaciones especiales. Verifica qué ocurre al cancelar una recuperación y al usar dos pestañas del mismo origen, incluidas las versiones históricas.
- La recuperación de Economía (71 respuestas reconstruidas, 64 aciertos y 7 fallos) y la de Filosofía (seis aciertos de hominización comunicados) son voluntarias. Conserva su procedencia. Los datos reconstruidos, comunicados y de ejemplo no equivalen a respuestas observadas.
- Mantén separados los intentos observados, las recuperaciones y las medidas comunicadas. Las exportaciones docentes omiten los borradores. Minimiza datos. Evita información personal, credenciales y seguimiento en el repositorio. Antes de cuentas, recogida centralizada o trabajo con datos de alumnado, define permisos de servidor, protección de datos, autorización, conservación y eliminación. La seudonimización no equivale a anonimización.
- Usa los resultados para apoyar al docente y orientar el refuerzo. Evita diagnósticos clínicos, clasificaciones públicas, atribuciones causales sin evidencias y afirmaciones de aval, cumplimiento legal o resultados que no se hayan verificado.

## Entrega

Actualiza el README, sus versiones internacionalizadas y el historial cuando corresponda. Para entregas agrupadas usa una rama y una única PR. Ejecuta las suites fase1, aula y datos antes de integrar. Ejecuta las comprobaciones estáticas y de navegador del README. Describe qué cambió y dónde, qué errores se corrigieron, pruebas y resultados, compatibilidad del progreso, limitaciones, decisiones, costes, pendientes, siguiente fase, mensaje de commit y forma de revisión previa a la publicación.
