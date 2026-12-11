# Privacidad, exportación y recuperación

El sitio estático guarda progreso y registros docentes en el navegador, bajo el dominio desde el que se abre. El asistente recupera fragmentos de los documentos del mismo sitio. La aplicación no envía respuestas a servicios externos. La recuperación de datos depende de los archivos exportados y del acceso al navegador original.

Usa un código seudónimo y evita nombres, correos, datos clínicos u otros identificadores en códigos, notas, objetivos y observaciones. Un código seudónimo sigue siendo un dato personal si alguien puede identificar a la persona. Las copias JSON, CSV y PDF son archivos legibles y deben custodiarse como los registros que contienen. Un usuario con acceso a la misma sesión o al almacenamiento del navegador puede ver los perfiles locales. El proyecto no certifica el cumplimiento del RGPD. El uso con datos reales exige autorización, base jurídica, responsabilidades, plazos de conservación y medidas apropiadas del centro.

## Recuperar o trasladar el progreso

1. En Aula → Configuración, descarga la copia personal. Esta copia puede contener borradores y claves de los exámenes originales. Guárdala en un lugar privado.
2. En el otro navegador o dominio, importa en un perfil nuevo. Puedes combinar si lo haces sobre un perfil existente sin conflictos. Ante un conflicto de intentos o estados históricos, importa en un perfil distinto y conserva ambos. Un archivo malformado o de otra versión se rechaza.
3. Desde el perfil que recibió la copia, «Recuperar en las rutas originales vacías» copia únicamente valores compatibles a claves que aún no existen. Nunca sustituye un registro previo. Para Economía también funciona la importación propia de su ruta original, con su confirmación.
4. El perfil original enlaza con las claves históricas. Los demás perfiles separan sus sesiones del aula, tarjetas y objetivos. Una copia inicial las deja intactas y conserva los datos compatibles en el formato original. Los informes docentes no contienen esas copias ni borradores.
5. Para eliminar datos hay un control con confirmación en Configuración y otro para el registro docente seleccionado. Eliminar el perfil original también borra el historial local de las rutas originales, si eliges ese perfil. El navegador puede eliminar todos los datos del dominio.

Economía conserva voluntariamente sus 71 respuestas reconstruidas (64 aciertos y 7 fallos), y el ejemplo separado de 27. Filosofía conserva la recuperación comunicada de hominización. Los registros antiguos sin marcador quedan con procedencia histórica no verificable. Un resultado sin fecha de intento permanece sin fecha y queda fuera de las series longitudinales.

## Incidencias de publicación

El punto de restauración de la fase 1 es el commit `242b4d4`. Exporta tus registros antes de intervenir. Si una publicación presenta un fallo crítico, el responsable puede restaurar en Netlify el último despliegue satisfactorio o preparar una reversión del merge en GitHub. El rollback del código no borra el almacenamiento local de ese dominio. El aula y las rutas originales usan claves distintas. Al recuperar el código posterior, reaparecerán los perfiles del aula si se mantuvo el almacenamiento.
