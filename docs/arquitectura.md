# Arquitectura técnica y mantenimiento

Netlify publica la raíz estática desde `main`. El centro funciona con HTML, CSS y JavaScript, sin compilación, funciones, cuentas ni dependencias de ejecución externas.

| Componente | Responsabilidad |
| --- | --- |
| `estudio/asignaturas.js`, `estudio/contenido.js` | Catálogo, rutas y lectura compartida de apuntes |
| `estudio/menu.js`, `estudio/buscador.js` | Navegación, índice léxico y pasajes del asistente extractivo |
| `estudio/interfaz.js`, `estudio/interfaz.css` | Recursos en español, inglés y alemán, tema, escala y preferencias de movimiento |
| `estudio/aula/bancos.mjs`, `actividades.mjs` | Adaptadores de las tres fuentes originales, versiones reproducibles del banco y del texto de los apuntes y 18 actividades adicionales |
| `estudio/aula/datos.mjs` | Formatos versionados, importación local validada, exportación, recuperación conservadora, historial y cálculo |
| `estudio/aula/practica.mjs`, `progreso.mjs`, `docencia.mjs` | Motor de práctica, seguimiento, herramientas docentes e investigación |

Los reactivos se cargan bajo demanda y comparten la lectura de los apuntes cuando un módulo necesita ambos. En Economía se reutilizan las gráficas y tablas de la práctica original. El identificador de Literatura en el aula deriva del orden histórico, que debe conservarse, y su adaptador usa la identidad del formato original cuando está disponible. Conserva los IDs de las demás asignaturas y sus anclas.

## Añadir un tema

Agrega el tema y su ancla estable al contenido, documenta las fuentes e integra el banco del tema según el README. Para una actividad adicional, usa el esquema de `actividades.mjs`, con código estable, asignatura, tema, dificultad editorial, formato, enunciado, respuesta y explicación. En desarrollo usa un modelo orientativo en la explicación. Para materiales nuevos valida los estímulos, variantes de respuesta y traducciones de interfaz. Los apuntes y los enunciados conservan su idioma de origen.

## Almacenamiento y evolución futura

La clave `gabriel-aula-v1` guarda el aula y sus registros locales. Las seis claves de respuesta existentes conservan su formato. La copia compatible de esas claves se incorpora de forma idempotente al abrir el aula con datos históricos. El código intenta serializar operaciones mediante Web Locks cuando el navegador lo permite. Mantiene una comprobación de la revisión local para evitar sobrescrituras cuando detecta una edición concurrente. La restauración escribe solo claves vacías y revierte las escrituras propias si falla. Las preferencias de presentación viven en otra clave.

Para introducir sincronización en el futuro, revisa identidad y control de acceso en un servidor, separación entre instituciones y roles, auditoría, cifrado, retención y revocación. Conserva exportación portable y migraciones reversibles, con versionado de los materiales y resultados. Una futura IA generativa deberá recuperar fuentes del catálogo, citar los fragmentos y trabajar sin transferir respuestas de estudiantes sin autorización. No hay integraciones ni credenciales activas para esas funciones.

## Despliegue y verificación

Usa un servidor HTTP local y ejecuta la suite del README. Prepara una sola rama y una PR agrupada. Se observaron dos proyectos de Netlify vinculados (`examen-literatura` y `centro-estudio-gabriel`). Una sola PR o fusión puede generar actividad en ambos, y su posible consumo depende de la configuración externa. Los cambios de esa configuración se deciden por separado. Tras la fusión comprueba el SHA en el despliegue automático y verifica en el dominio habitual los apuntes, el aula y el buscador. Evita disparar una publicación adicional mientras se ejecuta la automática.
