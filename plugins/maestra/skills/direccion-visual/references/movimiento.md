# Movimiento

Por cada animación escribe qué cambia, qué debe entender la persona, qué la dispara, cómo se interrumpe y cómo queda sin movimiento.

| Uso | Duración orientativa |
| --- | --- |
| Respuesta a un toque | 100 a 180 ms |
| Menú, detalle, cambio de vista | 150 a 320 ms |
| Demostración del producto | 320 a 550 ms |
| Acción muy repetida | nada o casi nada |

- Entradas con desaceleración. Salidas más cortas que las entradas. Lineal solo para progreso o giro continuo.
- Los popovers nacen cerca de escala 0.95 desde su origen, nunca de 0.
- El rebote se guarda para un momento de celebración.
- Anima `transform` y `opacity`. CSS basta para lo simple. GSAP o Motion cuando haya secuencia, scroll o gestos.
- El título y la acción principal se ven sin esperar a JavaScript.
- Con `prefers-reduced-motion` quita desplazamiento, parallax, zoom y bucles; conserva el cambio de estado.
- Lo que se mueve solo más de cinco segundos necesita pausa.
- Prueba clic rápido, volver atrás, teclado y un teléfono modesto.

## Imágenes y mapas

- AVIF o WebP, con `srcset` y `sizes`. Ancho y alto declarados.
- Imagen principal con `fetchpriority="high"` y sin `loading="lazy"`. Las de abajo sí van diferidas.
- Un mapa con la marca se logra con MapLibre GL y OpenFreeMap, sin clave. Conserva la atribución, la dirección en texto y un enlace para llegar.
