// Se carga únicamente al abrir una copia histórica dentro del centro.
for (const name of ['menu', 'buscador', 'interfaz']) {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = '/estudio/' + name + '.css?v=integral1';
  document.head.append(stylesheet);
}
for (const name of ['interfaz', 'asignaturas', 'contenido', 'menu', 'buscador']) {
  await import('/estudio/' + name + '.js?v=integral1');
}
