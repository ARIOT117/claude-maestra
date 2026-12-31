# Efectos ligeros

Un efecto por página, y que muestre algo cierto del producto: el café está caliente, la carne va al carbón. Si no dice nada, no va.

## Atmósfera

[atmosfera.js](../assets/atmosfera.js) dibuja en un canvas transparente, sin librerías (unos 12 KB). Va encima de una **foto o render del producto real**; no intenta dibujar el producto.

| `tipo` | Sirve para | Arranque |
| --- | --- | --- |
| `vapor` | Café, sopa, pan, plancha | `ancho 0.2, alto 0.93, fuerza 0.95`, color cálido casi blanco |
| `humo` | Carbón, ahumado | `ancho 0.2, alto 0.95, fuerza 0.7`, gris cálido |
| `brasas` | Asador, soldadura, forja | `ancho 0.45, alto 1`, naranja |
| `polvo` | Luz de ventana, talco, harina, magnesio | `origen [0.3, 0], ancho 0.28, alto 1.1, fuerza 0.75` |
| `agua` | Spa, alberca, purificadora | `origen [0.5, 0.5], ancho 0.8, alto 0.6, fuerza 0.6` |

Para que se vea real:

- **El origen toca el objeto.** `origen` es una fracción del canvas. Pon el canvas para que ese punto caiga en la superficie del café o en el comal, no en el aire.
- **El fondo contrasta.** El vapor blanco sobre blanco no existe. Necesita un fondo medio u oscuro, o una zona oscura detrás.
- **El canvas es más grande que el efecto,** para que nunca se corte en un borde.
- **Color tomado de la luz de la foto.** Luz cálida, vapor cálido.
- El título y el botón van por encima (`z-index`); el vapor puede pasar por detrás o rozar el título.

Ya resuelve: movimiento reducido, ahorro de datos, pestaña oculta, fuera de pantalla, equipos lentos y falta de WebGL. A ti te toca:

- `aria-hidden="true"` y `pointer-events: none` en el canvas;
- un botón visible para detenerlo (`pausar()` y `seguir()`), porque dura más de cinco segundos;
- que la página se vea completa sin el efecto.

En una página de un solo archivo, pega el script dentro. Copia [ejemplo-cafe](../assets/ejemplo-cafe/index.html) solo como referencia de montaje.

## Otros efectos que cuestan poco

- **Profundidad:** dos o tres capas recortadas que se mueven 8 a 24 px con el puntero o el scroll.
- **Luz que recorre:** un degradado que cruza la foto una vez al entrar. Metal, vidrio, esmalte.
- **Material como fondo:** motas, tejido o grano en SVG, tomado del objeto. Nunca detrás de texto corrido.
- **Elegir y ver:** cambiar el color, el sabor o el corte y que la foto responda. Es el efecto que más ayuda a vender.

Un modelo 3D completo pesa más y casi nunca hace falta: usa `visor-3d` solo si la persona lo pide o si girar el producto ayuda a decidir.

## Sin foto buena

Pídela primero: luz de ventana, fondo liso, celular reciente. Si no hay, un render hecho en Blender es honesto si se identifica como ilustración ([generar-taza.py](../assets/ejemplo-cafe/generar-taza.py) es un ejemplo). No presentes una imagen generada como si fuera el producto del cliente.

## Comprueba

Captura a 390 y 1440 px a los tres segundos, cuando el efecto ya se formó. Revisa movimiento reducido, WebGL apagado y el botón de detener. El texto que quede bajo el efecto se mide en su peor momento.
