---
name: visor-3d
description: "Visor 3D de producto, cambio de color y escenas Three.js con scroll: «que el cliente gire el producto», «muestra este GLB». Use for 3D product viewers, GLB, model-viewer, scroll 3D. No para video ni impresión 3D."
---

# 3D en la web que ayuda a decidir

Si te piden una página completa y no solo el visor, usa primero `direccion-visual` para decidir la composición. Esta skill resuelve la pieza 3D.

## 1. ¿Hace falta 3D?

| Necesidad | Usa |
| --- | --- |
| Girar un producto, cambiar color, verlo en AR | `<model-viewer>`: parte de [visor-producto.html](assets/visor-producto.html) |
| Escena propia movida por scroll, varios objetos | Three.js: parte de [escena-scroll.html](assets/escena-scroll.html) |
| Profundidad ligera con una sola foto | Foto y mapa de profundidad con un shader. Movimiento máximo de unos 24 px |
| Un recorrido idéntico para todos | Secuencia de imágenes o video |
| Solo enseñar el objeto | Buenas fotos |

En React, `@react-three/fiber` conviene si la escena comparte estado con la app. Para un visor basta `model-viewer`.

## 2. Consigue el modelo

Pide el GLB original del producto. Si no existe: `blender` para modelarlo, `img2threejs` para aproximarlo desde una foto. Di que es una aproximación. No uses modelos con marca o licencia que la persona no tenga.

Prepara el archivo siguiendo [modelos](references/modelos.md). Lo que cambia de color necesita su propio material con nombre (`Pintura`), separado de vidrio, goma o metal.

## 3. Adapta la plantilla

Copia la plantilla al proyecto y cambia su bloque de configuración. Conserva:

- nombre, precio y acción en HTML, visibles aunque falle el 3D;
- póster mientras carga y mensaje si no carga;
- botones además del arrastre, foco visible y color anunciado con texto;
- scroll vertical libre en el teléfono;
- versión sin movimiento y versión sin WebGL.

En una escena con scroll, la posición se calcula a partir del avance, no se acumula. Así subir y bajar da siempre lo mismo. Una rueda gira `distancia / radio`.

Fija la versión de la librería. En producción sírvela desde el proyecto si la política de seguridad o la privacidad lo piden.

## 4. Comprueba

Abre en navegador a 390 y 1440 px. Prueba arrastre, botones, teclado, cada color, movimiento reducido, archivo inexistente y WebGL desactivado. La consola queda sin errores. Mira una captura: un canvas puede cargar y verse negro. Prueba en un teléfono real si es para un cliente; un emulador no mide bien el rendimiento.
