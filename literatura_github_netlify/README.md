# Literatura universal · 1.º Bachillerato

Sitio estático sin dependencias ni compilación. Incluye apuntes, PDF y examen interactivo: 97 preguntas tipo test, 10 de desarrollo y 2 comentarios de texto.

## Publicar y actualizar automáticamente
1. Descomprime el ZIP y sube **todos los archivos** de esta carpeta a la raíz de un repositorio de GitHub (no subas solamente el ZIP).
2. En Netlify, añade un proyecto importando un repositorio existente de GitHub. Autoriza el acceso y selecciona el repositorio.
3. Rama de producción: main (o la rama que uses). Directorio base: vacío; comando de compilación: vacío; directorio de publicación: `.`. `netlify.toml` ya contiene esta configuración.
4. Publica el sitio. Al hacer commit y push a la rama de producción, Netlify volverá a desplegarlo, siempre que los despliegues automáticos estén habilitados.

## Archivos
- `index.html`: test y lógica de corrección, navegación, repaso y guardado.
- `preguntas.js`: banco editable. `q`: tipo test; `texts`: comentarios; `open`: desarrollo.
- `apuntes.html`: apuntes digitales por bloques.
- `apuntes.pdf`: apuntes imprimibles (si editas el HTML, actualiza el PDF también).
- `netlify.toml`: configuración y revalidación de caché.

## Añadir preguntas
En `preguntas.js`, dentro de `q`, añade objetos con la misma estructura:
```js
{"cat":"Romanticismo","prompt":"¿Quién escribió Ivanhoe?","correct":"Walter Scott","options":["Walter Scott","Goethe","Victor Hugo","Mary Shelley"],"exp":"Walter Scott es considerado iniciador de la novela histórica romántica."}
```
Separa los objetos con comas, mantén las cuatro opciones distintas y una única respuesta correcta. No cambies los nombres de categorías existentes si quieres conservar el filtro prioritario. Evita duplicados. Guarda los cambios y haz commit a GitHub.

El progreso se guarda localmente por navegador y dominio. Cuando cambia el banco de preguntas, se reinicia la ronda activa y se conservan los fallos y preguntas vistas que siguen siendo identificables. No sincroniza el progreso entre dispositivos. Las preguntas abiertas se autocotejan con pautas; no hay calificación automática de redacciones. Si editas el orden de los ejercicios escritos, sus borradores locales pueden dejar de corresponder: conviene borrarlos antes.

También puedes abrir `index.html` localmente, manteniendo todos los archivos juntos. No hay un servicio que genere nuevas preguntas por sí solo: las actualizaciones requieren modificar el banco y publicar el commit.
