# Centro de estudio · 1.º de Bachillerato

## [Abrir centro de estudio en Netlify](https://centro-estudio-gabriel.netlify.app/inicio/)

[![Entrar al centro de estudio](https://img.shields.io/badge/Abrir-Centro%20de%20estudio-2456B8?style=for-the-badge)](https://centro-estudio-gabriel.netlify.app/inicio/)

| Asignatura | Apuntes | Examen |
| --- | --- | --- |
| Literatura | [Apuntes](https://centro-estudio-gabriel.netlify.app/apuntes.html) | [Examen](https://centro-estudio-gabriel.netlify.app/) |
| Economía | [Apuntes](https://centro-estudio-gabriel.netlify.app/economia/apuntes.html) | [Examen](https://centro-estudio-gabriel.netlify.app/economia/) |
| Inglés | [Temas y apuntes](https://centro-estudio-gabriel.netlify.app/ingles/) | [Test](https://centro-estudio-gabriel.netlify.app/ingles/#repaso) |
| Historia | [Temas y apuntes](https://centro-estudio-gabriel.netlify.app/historia/) | [Test](https://centro-estudio-gabriel.netlify.app/historia/#repaso) |

La portada general está en `/inicio/` y el menú compartido está disponible en las cuatro asignaturas. Economía cuenta con 150 preguntas y apuntes digitales. Inglés e Historia disponen de carpetas temáticas desplegables, ejercicios con corrección inmediata y progreso local independiente. Para ampliar el centro, edita `estudio/asignaturas.js`; para actualizar Economía, edita `economia/questions.js` o `economia/apuntes.html`. No es necesario crear otro proyecto en Netlify.

## Guía original de Literatura Universal

Plataforma de estudio con apuntes, PDF, 97 preguntas tipo test, 10 ejercicios de desarrollo y 2 comentarios de texto. Incluye corrección inmediata, explicaciones, filtros por tema y repaso de errores. Sitio estático: no necesita instalar Node.js, dependencias ni un servidor propio.

## 1. Archivos del proyecto

Los siguientes archivos corresponden a Literatura y se conservan en la raíz. El centro general añade las carpetas `inicio/`, `estudio/`, `economia/`, `ingles/` e `historia/`.

```text
examen-literatura/
├── index.html
├── preguntas.js
├── apuntes.html
├── apuntes.pdf
├── netlify.toml
└── README.md
```

- `index.html`: interfaz y lógica del examen.
- `preguntas.js`: banco de preguntas (`q`), comentarios (`texts`) y desarrollo (`open`).
- `apuntes.html`: apuntes digitales.
- `apuntes.pdf`: apuntes descargables.
- `netlify.toml`: configuración de publicación y caché.
- `README.md`: esta guía.

## 2. Publicar en Netlify desde GitHub

1. Entra en https://app.netlify.com/ e inicia sesión.
2. En **Projects**, elige **Add new project** (en algunas interfaces, **Add new site**).
3. Selecciona **Import an existing project**, **Import a Git repository** o **Import from Git**, según la interfaz.
4. Elige **GitHub**. Autoriza la conexión si se solicita; concede acceso al repositorio de literatura.
5. Busca y selecciona el repositorio que contiene los archivos.
6. Configura los campos como se indica abajo. Si no aparece un campo opcional, no es necesario buscarlo.

| Campo | Valor |
| --- | --- |
| Project name / Site name | A tu elección, por ejemplo `examen-literatura` si está disponible |
| Branch to deploy | `main` (o la rama real de producción) |
| Base directory | Vacío |
| Package directory | Vacío, si aparece |
| Build command | Vacío |
| Publish directory | `.` (un punto) |
| Functions directory | No se necesita; deja el valor por defecto o vacío |
| Environment variables | Ninguna |

El archivo `netlify.toml` incluido ya especifica `publish = "."`. No introduzcas `npm run build`, `dist` ni `build`: este proyecto no requiere compilación.

7. Pulsa **Publish**, **Deploy project** o el botón equivalente.
8. En **Deploys**, comprueba que el despliegue de producción figura como publicado. Abre el enlace `netlify.app` asignado al proyecto.
9. Verifica que puedes responder una pregunta, abrir los apuntes y descargar el PDF. Si el proyecto está configurado como privado, revisa su visibilidad si deseas compartirlo.

## 3. Actualizar el test sin cambiar el enlace

1. Abre el mismo repositorio en GitHub y selecciona `preguntas.js`.
2. Pulsa el icono del lápiz (Edit this file) o sustituye el archivo por una versión nueva con el mismo nombre.
3. Añade o modifica preguntas dentro del apartado `q`, manteniendo el formato de los objetos.
4. Pulsa **Commit changes** y confirma los cambios en la rama de producción (normalmente `main`). Si trabajas en otra rama, fusiona los cambios en la rama de producción.
5. En Netlify, abre **Deploys** y comprueba que el nuevo despliegue se publica correctamente. Conservas la misma dirección web; no necesitas crear otro proyecto.

Ejemplo de una pregunta nueva (inserta el objeto dentro del array `q`, separado de los demás por una coma):

```js
{
  "cat": "Romanticismo",
  "prompt": "¿Quién escribió Ivanhoe?",
  "correct": "Walter Scott",
  "options": ["Walter Scott", "Goethe", "Victor Hugo", "Mary Shelley"],
  "exp": "Walter Scott es considerado iniciador de la novela histórica romántica."
}
```

La respuesta `correct` debe coincidir exactamente con una de las cuatro opciones. Conserva los nombres de las categorías y evita duplicados. Para actualizar los apuntes, modifica `apuntes.html` y sustituye también `apuntes.pdf` si corresponde.

## 4. Si algo falla

| Problema | Solución |
| --- | --- |
| No aparece el repositorio | Comprueba los permisos de la aplicación Netlify en GitHub y concede acceso al repositorio correcto. |
| Error 404 | Comprueba que `index.html` está en la raíz y Publish directory es `.`. |
| Error de compilación | Deja Build command vacío y revisa el Deploy log. |
| No se actualiza al hacer commit | Revisa que el repositorio esté vinculado, la rama de producción sea correcta y los builds estén activos. |
| Aparecen preguntas antiguas | Comprueba que el último deploy está publicado y recarga la página. |

Puedes revisar la configuración desde **Project configuration → Developer settings → Continuous deployment**. Para un proyecto desplegado manualmente, vincula el repositorio desde el apartado **Repository** si quieres actualizaciones automáticas.

## 5. Progreso y límites

El progreso se guarda localmente por navegador y dominio. No se sincroniza entre dispositivos. Cuando cambia el banco de preguntas, se reinicia la ronda activa y se conservan los fallos y preguntas vistas que siguen siendo identificables. Las respuestas abiertas se comparan con soluciones orientativas; no se califican automáticamente. Si cambias el orden de los ejercicios escritos, conviene borrar sus borradores locales para evitar asociaciones incorrectas.

Netlify publica automáticamente los cambios confirmados en GitHub cuando el despliegue continuo está habilitado. No genera preguntas nuevas por sí solo.

## Documentación oficial

- [Crear un proyecto en Netlify](https://docs.netlify.com/manage/projects/add-new-project/)
- [Desplegar desde un repositorio](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)
- [Configuración de compilación](https://docs.netlify.com/build/configure-builds/overview/)
- [Despliegue de producción](https://docs.netlify.com/deploy/deploy-types/production-deploy/)
