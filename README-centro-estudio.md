# Centro de estudio · versión 3

## Subida segura (recomendada)

1. Descomprime el ZIP. Sube las carpetas `inicio/`, `estudio/` y `economia/` al directorio que publica Netlify (habitualmente la raíz). Si GitHub ya contiene `economia/`, reemplaza sus archivos con los del ZIP. **No sustituyas ni borres el `index.html` original de Literatura.**
2. Haz commit en la rama que publica Netlify. Comprueba que el nuevo despliegue figura como Published.
3. Visita `https://examen-literatura.netlify.app/inicio/`. Desde allí se puede acceder a Literatura (la raíz), apuntes de Economía y examen de Economía.
4. Para incorporar el menú también en Literatura, abre el `index.html` original de Literatura en GitHub y edítalo (lápiz). Antes de `</head>` añade estas tres líneas, sin eliminar nada más:

```html
<link rel="stylesheet" href="/estudio/menu.css">
<script defer src="/estudio/asignaturas.js"></script>
<script defer src="/estudio/menu.js"></script>
```

Si la página tiene otras páginas HTML, añade las mismas tres líneas en cada una. Comprueba que el diseño no se solape con el menú; no hemos tenido acceso a su HTML/CSS original. El menú añade 242px de espacio a la izquierda en escritorio y una barra superior en móvil.

## Si deseas que la portada sea la raíz del dominio (opcional)

No es necesario para usar el centro. Haz primero una copia del sitio. Si Literatura es un HTML estático independiente en la raíz y no depende de la URL `/` para su funcionamiento, renombra el `index.html` original a `literatura.html` **en la misma carpeta** (para no cambiar la resolución de sus recursos relativos). Copia el contenido de `inicio/index.html` a un nuevo `index.html` en la raíz. En `estudio/asignaturas.js`, cambia `home: '/inicio/'` por `home: '/'` y el enlace de Literatura de `href:'/'` a `href:'/literatura.html'`. Actualiza también los enlaces de navegación sin JS en la portada, y el enlace explícito a `/inicio/` del examen si quieres que apunte a `/`. La ruta `/inicio/` seguirá disponible. Comprueba que Literatura funciona antes de dar por finalizado este cambio. Si usa rutas especiales o un framework, comparte primero su código para adaptar la integración.

## Archivos

- `inicio/index.html`: portada general, las tarjetas se generan desde el catálogo.
- `estudio/asignaturas.js`: catálogo central de asignaturas y enlaces.
- `estudio/menu.js` y `estudio/menu.css`: menú compartido, desplegable y adaptable.
- `estudio/contenido.css`: diseño de portada y apuntes.
- `economia/index.html`, `styles.css`, `app.js`, `questions.js`: examen de 150 preguntas conservado de la versión anterior.
- `economia/apuntes.html` y `apuntes.js`: apuntes completos, búsqueda e impresión.

## Añadir asignaturas o contenido

Crea la carpeta de la nueva asignatura con sus páginas, incorpora las tres líneas del menú compartido en sus páginas y añade un objeto al array `subjects` de `estudio/asignaturas.js`. Por ejemplo, después de la entrada anterior y separado por coma:

```js
{id:'historia', name:'Historia', icon:'H', description:'Apuntes y práctica.', links:[{label:'Apuntes',href:'/historia/apuntes.html'},{label:'Examen interactivo',href:'/historia/'}]}
```

El menú y la portada se actualizan automáticamente. No se muestran materias ficticias que todavía no tienen archivos. Para ampliar Economía, edita `questions.js` (IDs nuevos y únicos, no cambies el orden de opciones ya contestadas) o `apuntes.html`. Para conservar el progreso, mantenemos la clave localStorage original `economia-global-70-v1` y los 150 IDs. Los datos se guardan por origen del navegador y no se sincronizan entre dispositivos. Exporta una copia desde el examen antes de actualizar.

## Prueba local

Desde la carpeta que contiene `inicio/`, `estudio/` y `economia/`, ejecuta `python -m http.server 8000` y visita `http://localhost:8000/inicio/`. Los enlaces usan rutas absolutas desde la raíz publicada, por lo que abrir archivos directamente mediante `file://` no es adecuado. Literatura no está incluida en el ZIP: se enlaza al sitio existente.

Cuando quieras otra actualización, comparte el repositorio o un ZIP de todos los archivos publicados, incluyendo Literatura y las carpetas de las asignaturas nuevas.
