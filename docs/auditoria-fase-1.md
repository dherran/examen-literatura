# Auditoría técnica y funcional de la fase 1

La revisión partió de `faab1b8`, con el árbol limpio en la rama local `work` y la referencia `origin/main` en la misma revisión. Se inventariaron HTML, estilos, scripts, bancos, PDF, documentación y configuraciones de Netlify. No había manifiesto de dependencias, compilación, backend ni suite de pruebas. Los resultados observados en el navegador corresponden a un servidor estático local.

## Inventario verificado

| Asignatura | Apartados de origen | Preguntas | Fuente del banco | Guardado |
| --- | ---: | ---: | --- | --- |
| Literatura Universal | 14 | 97 | `preguntas.js` | `lit-bachillerato-v2` |
| Economía | 10 | 150 | `economia/questions.js` | `economia-global-70-v1` |
| Inglés | 6 | 18 | `ingles/index.html#topic-data` | `study-topics-v1:ingles` |
| Historia | 12 | 43 | `historia/index.html#topic-data` | `study-topics-v1:historia` |
| Filosofía | 15 | 99 | `filosofia/index.html#topic-data` | `study-topics-v1:filosofia` |
| Lengua Castellana | 6 | 42 | `lengua/index.html#topic-data` | `study-topics-v1:lengua` |
| Total | 63 | 449 | | |

Cada selección temática usa las mismas preguntas que el repaso global de su asignatura. El recuento excluye los cinco resúmenes incorporados como apartados complementarios, el repaso global y los controles de recuperación. Los 63 apartados incluyen unidades de repaso y el simulacro escrito existentes. Las copias históricas contienen los mismos bancos y un duplicado byte a byte del PDF de Literatura. Se conservan sus rutas y los contenidos de ambas distribuciones.

## Hallazgos y resolución

| Hallazgo de partida | Resultado en fase 1 |
| --- | --- |
| La raíz ya era el examen histórico. `/inicio/` tenía solo tarjetas básicas y tres enlaces si JavaScript estaba desactivado. | Se mantiene la raíz con un enlace de portada al comienzo. La portada reúne recuentos, estado local, acceso directo a exámenes, visita reciente y refuerzo basado en errores guardados. |
| La búsqueda funcionaba para tildes y varias preguntas naturales. Fallaba con `hominizazion`, carecía de filtro temático y no todas las rutas publicadas tenían acceso. El filtro local de Economía podía ocultar un destino del buscador global. | Búsqueda por asignatura y apartado, una edición o transposición de tolerancia, navegación por teclado, reapertura de filtros y reintento de fuentes fallidas. Las copias históricas cargan la lupa cuando se sirven dentro del centro. |
| No había navegación por apartados de Literatura y Economía en el menú lateral. Literatura excedía el ancho de 320 px en 1 px por el selector de bloques. | Menú común con carpetas, enlace para saltar al contenido, estado de navegación y ajuste del selector. |
| Lengua y algunos apartados ofrecían ideas clave. Su presentación variaba. | Las seis asignaturas tienen un resumen accesible desde la navegación y una lista de autoevaluación local. Los apartados incorporan síntesis de los apuntes cuando son necesarias. |
| Economía cargaba 27 respuestas históricas de práctica en perfiles nuevos. El examen histórico también podía volver a guardar el estado del origen y perder la marca de reconstrucción. | Los perfiles nuevos del centro comienzan vacíos. Las 27 respuestas siguen disponibles con confirmación. Se mantiene la marca del archivo de recuperación de 71 y la copia histórica la conserva en el origen compartido. La revisión final reprodujo y corrigió una sobrescritura al guardar desde una pestaña histórica abierta antes de la recuperación. |
| Filosofía podía registrar las seis respuestas comunicadas de hominización, con el mismo formato que una respuesta introducida en el examen. | El registro voluntario anota cuáles se completaron por esa vía. Una respuesta introducida en el ejercicio sustituye su marca. Los registros previos sin procedencia mantienen su formato. |
| Literatura conservaba pendientes y borradores, pero descartaba la ronda si cambiaban las identidades del banco, incluso al añadir preguntas. | La ronda compatible se remapea por identidad. Las entradas incompatibles que se detecten conservan una copia local antes de sustituir el registro. |
| La documentación mezclaba el proyecto activo con instrucciones de distribuciones antiguas y no describía toda la búsqueda. | README, historial, roadmap, guía permanente y prueba reproducible. |

## Compatibilidad y alcance

- El guardado sigue siendo local al origen. La portada solo lee las respuestas de los exámenes. Usa `study-last-visit-v1` para el último apartado y `study-concepts-v1:<asignatura>` para las marcas de ideas clave. La recuperación de Filosofía añade una propiedad opcional al objeto existente. Economía mantiene el JSON `economia-progress-v1` con marcas de procedencia opcionales.
- La portada excluye de aciertos y refuerzo los datos con procedencia registrada como reconstrucción, comunicación o ejemplo. El examen conserva sus estadísticas y su lógica de calificación. La procedencia de un registro antiguo sin marca no puede reconstruirse con fiabilidad.
- El refuerzo de portada agrupa errores de respuestas vigentes. Literatura expone la ronda actual y Economía el examen global. Los cuatro bancos temáticos conservan la última respuesta. El historial y el dominio por tema requieren la fase 2.
- La búsqueda comparte las fuentes HTML y consulta solo los apuntes del catálogo. Los enlaces ordinales `study-hit-…` se conservan para los fragmentos existentes. En nuevas ediciones que reordenen párrafos, asigna primero al contenido afectado su identificador de fragmento publicado para evitar enlaces desplazados.
- Los exámenes mantienen sus métodos de evaluación. Economía tiene exportación e importación JSON voluntarias. La exportación común, el modo examen sin corrección inmediata y el historial de intentos se abordan en la fase siguiente.
- `netlify.toml` publica `.` y define cabeceras para `/index.html` y `/preguntas.js`. Las rutas de directorio se sirven estáticamente. La fase no cambia la configuración ni requiere compilación. Cloudflare Pages puede usar el mismo directorio en un dominio raíz. GitHub Pages bajo `/repositorio/` requeriría adaptar las rutas absolutas. Cambiar de dominio u origen separa las claves de almacenamiento.
- WCAG 2.2 AA sigue siendo un objetivo. Las comprobaciones automatizadas y las interacciones con teclado cubren una parte del objetivo. Quedan la revisión con lector de pantalla y el modo oscuro y de texto configurable en los tres motores de examen.
- La plataforma sigue sin cuentas, telemetría ni dependencias de ejecución externas. Cuentas, sincronización e investigación con estudiantes requieren diseño, autorización y presupuesto revisados por Diego. El contenido original no acredita la plataforma ni demuestra su impacto.

## Pruebas y revisión

La suite `tests/fase1.cjs` prueba las doce rutas HTML, anchura móvil de 320 px, navegación con teclado, inventario, unicidad de IDs, búsquedas, filtros, apertura y resaltado de fragmentos, checklist, rondas de Literatura, guardado temático, importación/exportación de Economía, recuperaciones, cancelación y aislamiento de escrituras entre pestañas. Las instrucciones de ejecución están en el README. También se compararon los bancos, PDF y apuntes con la revisión de partida y se validó la sintaxis de los recursos. Se aplicó axe a las doce rutas y al buscador abierto, en 320 y 1280 px. El estado de producción solo se comprobará al preparar una publicación autorizada.

El coste adicional de ejecución de esta fase es cero en dependencias, APIs y servicios. Las pruebas usan herramientas locales. La portada y el buscador comparten las lecturas de los seis documentos de apuntes dentro de la misma página.

## Archivos de la entrega

- Nuevos en la raíz y documentación. `AGENTS.md`, `CHANGELOG.md`, `docs/auditoria-fase-1.md` y `docs/roadmap.md`.
- Recursos nuevos. `estudio/archivo.js`, `estudio/contenido.js`, `estudio/icono.png`, `estudio/ideas.css`, `estudio/ideas.js`, `estudio/inicio.css` y `estudio/inicio.js`.
- Suite nueva. `tests/fase1.cjs`.
- Páginas modificadas. `index.html`, `inicio/index.html`, `apuntes.html`, `economia/index.html`, `economia/apuntes.html`, `ingles/index.html`, `historia/index.html`, `filosofia/index.html`, `lengua/index.html`, `literatura_github_netlify/index.html`, `literatura_github_netlify/apuntes.html` y `economia_github_netlify_150/economia/index.html`.
- Recursos existentes modificados. `economia/app.js`, `economia/apuntes.js`, `economia_github_netlify_150/economia/app.js`, `estudio/asignaturas.js`, `estudio/buscador.css`, `estudio/buscador.js`, `estudio/contenido.css`, `estudio/menu.css`, `estudio/menu.js` y `estudio/temas.js`.
- Guías actualizadas. `README.md` y `README-economia.md`.
