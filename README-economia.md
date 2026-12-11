# Economía · Examen global interactivo

Versión 2 — 150 preguntas (70 originales + 80 nuevas), 8 bloques de 1.º de Bachillerato. Corrección inmediata, explicaciones, filtros, repaso de contestadas o errores y copia de seguridad del progreso. No requiere instalar dependencias ni ejecutar una compilación.

## Añadir a tu web existente de GitHub y Netlify

1. Descomprime este ZIP. Dentro encontrarás `economia/` y este documento.
2. En GitHub, abre el repositorio que ya está conectado a tu sitio de Netlify. Comprueba qué rama y directorio de publicación utiliza Netlify. Si publica la raíz del repositorio, añade la carpeta `economia/` en la raíz; si publica `public/`, colócala dentro de `public/` (o en el directorio que realmente llegue al sitio publicado).
3. En GitHub puedes usar **Add file → Upload files**. Arrastra la carpeta `economia` completa o crea sus cuatro archivos dentro de ella. No reemplaces el `index.html` de Literatura ni la configuración de Netlify. Haz commit en la rama que publica el sitio (o crea una pull request y fusiónala).
4. Si el repositorio ya está vinculado a Netlify con despliegue continuo, el commit desencadenará un despliegue. Comprueba el apartado Deploys de tu sitio. Si lo publicaste manualmente, vincula el repositorio desde Netlify o vuelve a desplegar la carpeta de publicación completa, no solo Economía.
5. Una vez publicado, visita `https://TU-SITIO.netlify.app/economia/` (sustituye el dominio). Para añadir un enlace desde Literatura, edita su página principal e inserta `<a href="/economia/">Examen de Economía</a>` en un lugar adecuado. Si el proyecto utiliza un framework con compilación, asegúrate de que la carpeta se copie al directorio de salida.

## Archivos

- `economia/index.html`: estructura de la página.
- `economia/styles.css`: diseño adaptable.
- `economia/questions.js`: banco completo editable, nombres de los bloques y respuestas con explicación.
- `economia/app.js`: corrección, filtros, gráficas originales y guardado del progreso.

## Ampliar el banco sin perder las respuestas

En GitHub, abre `economia/questions.js` y pulsa el lápiz de edición. Al final de `QUESTIONS`, añade una coma después de la última pregunta existente y una nueva entrada como esta (ejemplo, no incluido en el banco):

```js
{
  "id": 151,
  "block": 1,
  "text": "Una empresa produce 120 unidades con 6 trabajadores. ¿Cuál es la productividad?",
  "options": ["10", "20", "30", "60"],
  "correct": "B",
  "explanation": "120 / 6 = 20 unidades por trabajador."
}
```

`block` va de 0 a 7, según el orden de `BLOCK_NAMES`. Conserva los ID originales y utiliza un número nuevo para cada pregunta. No reutilices IDs ni cambies el orden de las opciones de preguntas ya contestadas sin considerar que el progreso guarda letras A–D. Si cambias sustancialmente una pregunta, usa un nuevo ID. El número total, los filtros, el progreso y las notas se recalculan automáticamente. No es necesario editar `app.js` para añadir preguntas de texto. Las gráficas originales se conservan; una nueva gráfica requiere ampliar la función `stimulus` en `app.js`.

## Progreso y repaso

- Los perfiles nuevos del centro comienzan con el banco sin contestar. El botón «Cargar 27 respuestas de ejemplo» sigue disponible con confirmación. La copia de recuperación de 71 también requiere confirmación y sus respuestas concretas son reconstruidas.
- Las respuestas se conservan en el almacenamiento local del navegador, por dominio. Si el dominio es el mismo que en la versión anterior, se intenta cargar el progreso anterior automáticamente. No hay sincronización en la nube.
- Exporta el progreso en JSON antes de cambiar de dominio/dispositivo o borrar datos del navegador; importa el archivo desde la nueva web. La importación sustituye el progreso local previa confirmación.
- El modo repaso permite repetir las contestadas o los errores, tantas veces como quieras, sin cambiar la nota del examen. No mezcla preguntas automáticamente en el examen principal.
- Las preguntas nuevas son ejercicios originales basados en los temas ya trabajados; no son preguntas oficiales de un examen.

## Futuras actualizaciones

Para que ChatGPT amplíe el banco, comparte el ZIP actualizado del proyecto o el archivo `questions.js` (y `app.js` si necesitas cambios funcionales). Si quieres integrar cambios en Literatura o en la portada general, comparte también esos archivos. No es necesario enviar tu archivo de progreso personal para añadir preguntas.

## Prueba local

Abre `economia/index.html` en un navegador o, desde la raíz de la carpeta descomprimida, ejecuta `python -m http.server 8000` y visita `http://localhost:8000/economia/`. El almacenamiento local depende del navegador y del origen.
