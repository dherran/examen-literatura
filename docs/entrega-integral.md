# Entrega integral de las fases 2 a 7

Base de integración y punto de recuperación del código: `242b4d4`. Las funcionalidades de esta actualización se agrupan en una PR. El dominio habitual sigue siendo `examen-literatura.netlify.app`. GitHub observó comprobaciones de Netlify procedentes de ese proyecto y de `centro-estudio-gabriel`. Ambas integraciones podrían consumir créditos.

## Inventario y módulos

- Seis asignaturas y 63 apartados en el catálogo original. Se preservan las 449 preguntas de opción múltiple y se incorporan 18 actividades al aula, para 467 reactivos y actividades en su motor común. Los ejercicios y materiales de las rutas históricas siguen disponibles.
- **Aprendizaje y evaluación.** Siete modalidades, historial, filtros, selección de cantidad, mezcla de preguntas y opciones, temporizador, ayudas orientativas y reutilización del diagnóstico. Flashcards, agenda espaciada e importación y exportación común.
- **Seguimiento.** Datos por asignatura y tema, objetivos, nota media, evolución, estimación de dominio, errores recurrentes, próximos repasos e itinerarios con acceso a los apuntes.
- **Docencia e investigación.** Códigos, importación local, comparaciones, observaciones, actividades de refuerzo, diagnósticos, evaluación final y retención, cuatro instrumentos, versiones, exportaciones y plantilla de informe.
- **Internacionalización y acceso.** Interfaz principal y portfolio trilingües, modo oscuro, ajuste del tamaño de texto, navegación por teclado y tablas desplazables. Las prácticas originales y los apuntes conservan su idioma.
- **Herramientas avanzadas.** Asistente extractivo con enlaces a los apuntes, perfiles locales, recuperación conservadora, copias portátiles y recursos pedagógicos.

## Progreso, riesgos y límites

La clave nueva del aula coexiste con el almacenamiento original. La lectura y la copia son idempotentes, y restaurar desde un archivo solo rellena claves originales vacías. Las restauraciones voluntarias de Economía y Filosofía conservan procedencia y permanecen fuera del cálculo de dominio observado del aula. Los registros anteriores sin marcador quedan con procedencia no verificable. Los perfiles adicionales separan los intentos del aula. Al abrir prácticas originales se usa el registro histórico del navegador.

Se comprobó que completar un repaso deja intacta la calificación del examen, que dos pestañas no duplican un intento al vencer el temporizador y que una copia de progreso malformada no sustituye el estado. Los informes excluyen borradores. La exportación para investigación omite de forma predeterminada simulaciones, reconstrucciones y archivos históricos.

Para cuentas, sincronización, autorización docente centralizada, almacenamiento remoto e IA generativa quedan los requisitos de diseño descritos en [Arquitectura](arquitectura.md). El sistema vigente es local y extractivo. Las dificultades se estiman con reglas explícitas. Quedan la validación pedagógica, psicométrica y lingüística y una revisión manual con lectores de pantalla. El despliegue no requiere nuevas dependencias, APIs, funciones o servicios de pago.

## Verificación

Las suites locales contienen 22 casos. Cubren las 13 rutas HTML, enlaces y fragmentos, móvil, buscador, inventario, ejercicios, corrección y temporizador, historial, dos pestañas, flashcards, recuperación voluntaria, copias, validación de formatos, investigación y tres idiomas. Se revisó la sintaxis de los recursos y se compararon los bancos, apuntes, PDF y configuración de Netlify con la base. El análisis automatizado con axe cubrió 34 estados de rutas y buscador en móvil oscuro y escritorio claro. La inspección del dominio habitual depende del acceso de red del entorno.

## Archivos

- Nuevos módulos. `aula/index.html`, `estudio/aula/{aula,bancos,actividades,datos,practica,progreso,docencia,ui}.mjs`, `estudio/aula/aula.css`, `estudio/interfaz.js`, `estudio/interfaz.css` y `economia/estimulos.js`.
- Nueva documentación. `README.en.md`, `README.de.md`, `docs/arquitectura.md`, `docs/aula.md`, `docs/investigacion.md`, `docs/privacidad.md` y este informe.
- Nuevas pruebas. `tests/aula.cjs` y `tests/datos.mjs`.
- Modificados. `README.md`, `AGENTS.md`, `CHANGELOG.md`, `docs/roadmap.md`, `tests/fase1.cjs`, `estudio/{archivo,buscador,inicio,menu}.js`, `economia/app.js` y las doce páginas HTML existentes para integrar recursos y navegación.

Para restaurar el código o trasladar el progreso, sigue los [procedimientos de recuperación](privacidad.md).
