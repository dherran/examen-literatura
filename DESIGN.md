# 🎨 Sistema de diseño · Centro de estudio Gabriel

Documento de referencia visual del proyecto. Su objetivo es que cualquier
persona —o herramienta de IA— que toque la interfaz mantenga el mismo aspecto
cuidado, accesible y con personalidad, sin caer en el típico diseño genérico
«hecho por IA».

Inspirado en la recopilación de recursos de diseño para IA de @okapi_fukugyo:
enfoque de **DESIGN.md** (Google Labs) como fuente única de verdad,
principios de **ui-ux-pro-max / frontend-design / Impeccable / Hallmark**
(jerarquía, espaciado y estados), **Lucide** para iconografía,
**Leonardo** para contraste y **Playwright** para comprobaciones visuales.

---

## 1. Principios

1. **Estudiar sin fricción.** El contenido manda; la decoración nunca compite
   con los apuntes ni con las preguntas.
2. **Jerarquía antes que color.** Tamaño, peso y espaciado distinguen los
   niveles; el color solo refuerza.
3. **Estados siempre visibles.** Hover, foco de teclado y página actual se
   ven sin esfuerzo.
4. **Movimiento discreto.** Transiciones cortas (150–180 ms) y respeto a
   `prefers-reduced-motion`.
5. **Sin build.** HTML, CSS y JavaScript planos. Nada de frameworks que
   exijan compilación (ver §8).

## 2. Color

| Token | Valor | Uso |
| --- | --- | --- |
| `--blue` | `#2456b8` | Acción principal, enlaces, acentos |
| `--green` | `#26845d` | Progreso, aciertos, aula |
| `--amber` | `#c18a35` | Avisos suaves, estado «en evolución» |
| `--ink` | `#17243a` | Texto principal |
| `--muted` | `#58697f` | Texto secundario |
| `--line` | `#dce4ef` | Bordes y separadores |
| `--bg` | `#f4f6fa` | Fondo general |
| Navegación | `#142743` | Barra lateral y cabecera móvil |

Reglas:

- Fondos claros con tarjetas blancas; la navegación oscura da el contraste
  de estructura.
- El ámbar y el verde no se usan para texto pequeño sobre blanco sin
  comprobar contraste (ver §6).
- Nada de degradados morados ni neones: son la firma del diseño genérico.

## 3. Tipografía

- Familia del sistema: `system-ui, -apple-system, "Segoe UI", sans-serif`.
  Carga instantánea y aspecto nativo en cada dispositivo.
- Base 16 px / 1.65 en contenido; 15 px / 1.5 en navegación.
- Titulares con `letter-spacing` ligeramente negativo y tamaños fluidos
  (`clamp()`), sin mayúsculas decorativas salvo en etiquetas pequeñas
  (`study-kicker`, cabeceras de tabla).
- Longitud de línea de lectura: máximo ~72 caracteres en párrafos y listas.

## 4. Espaciado y forma

- Escala práctica: 4 · 8 · 12 · 16 · 24 · 28 · 38 px.
- Radios: 8 px en controles, 14–18 px en tarjetas.
- Sombras muy sutiles y en dos capas; nunca sombras duras ni brillos.
- Ancho máximo de contenido: 1080 px; barra lateral de 242 px
  (colapsa a cabecera móvil bajo 900 px).

## 5. Componentes

| Componente | Clases | Notas |
| --- | --- | --- |
| Navegación | `.study-nav`, `.study-link`, `.study-subject` | Página actual con fondo `#325788` y marca lateral |
| Tarjetas | `.study-course`, `.study-note`, `.study-hero` | Borde `--line`, sombra sutil, hover con elevación de 2 px solo en cursos |
| Botones | `.study-action`, `.study-action.secondary` | Primario azul; secundario azul pálido |
| Fórmulas | `.study-formula` | Fondo azul pálido y borde izquierdo de acento |
| Tablas | `.study-table` | Cabecera en mayúsculas pequeñas, filas separadas por `--line` |
| Iconos | `.study-icon`, `.study-card-icon` | Ver §7 |

## 6. Accesibilidad y contraste (WCAG)

- Texto principal y secundario sobre fondo claro: contraste ≥ 4.5:1.
  Comprobar combinaciones nuevas con una herramienta tipo Leonardo o
  el comprobador de contraste de WebAIM antes de publicarlas.
- Foco de teclado siempre visible: contorno de 2–3 px en azul claro
  (`#91c6ff` / `#a9d1ff`) con `outline-offset`.
- Objetivos táctiles mínimos de ~40 px de alto en enlaces de navegación.
- No transmitir información solo con color (acierto/error llevan también
  texto o icono).
- Respetar `prefers-reduced-motion` en cualquier animación nueva.

## 7. Iconografía

- Estilo **Lucide**: trazo fino, esquinas redondeadas, un solo color.
- En la navegación y tarjetas se usan glifos simples dentro de una
  pastilla con fondo translúcido; mantener ese patrón antes que mezclar
  packs de iconos o emojis grandes en la interfaz de estudio.
- Los emojis se reservan para el README y materiales, no para controles.

## 8. Qué evitar (aspecto «hecho por IA»)

- Degradados morado→azul, glassmorphism gratuito y brillos neón.
- Tarjetas idénticas sin jerarquía, con el mismo radio y sombra en todo.
- Texto de relleno tipo «Descubre el poder de…» y titulares vacíos.
- Iconos de estilos mezclados o ilustraciones genéricas de stock.
- Animaciones largas, parallax o efectos que distraigan del estudio.
- Añadir Tailwind, shadcn/ui o Magic UI sin más: son excelentes, pero
  exigen build/React y este sitio es estático sin dependencias. Si algún
  día se migra, este documento es la base para el tema.

## 9. Comprobación antes de publicar

1. Revisar la página en móvil (≤900 px) y escritorio.
2. Navegar solo con teclado: el foco debe verse siempre.
3. Contraste de cualquier color nuevo (≥4.5:1 en texto).
4. Capturas antes/después con Playwright si el cambio es visual y amplio.
5. Impresión: los apuntes deben seguir imprimiendo sin navegación.
