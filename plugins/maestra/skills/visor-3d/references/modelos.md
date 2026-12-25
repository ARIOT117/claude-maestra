# Preparar el modelo

Metas de partida para un producto en móvil. Ajústalas midiendo.

| Aspecto | Meta |
| --- | --- |
| Peso | menos de 5 MB; ideal 1 a 3 MB |
| Triángulos | menos de 100 mil |
| Texturas | 1024 px; 2048 solo donde se vea |
| Materiales | los mínimos, con nombre |

1. En Blender aplica escala y rotación, pon el origen al centro de la base y usa metros.
2. Borra lo que no se ve. Hornea detalle a un mapa normal.
3. Nombra materiales por función: `Pintura`, `Vidrio`, `Llanta`.
4. Exporta GLB.
5. Inspecciona y optimiza:

```
npx @gltf-transform/cli inspect modelo.glb
npx @gltf-transform/cli optimize modelo.glb salida.glb --texture-compress webp
```

`optimize` puede unir materiales o mallas y dejar sin efecto el cambio de color. Vuelve a inspeccionar los nombres y compara a la vista.

6. Haz un póster desde el mismo ángulo inicial.

Si se ve negro: falta luz o entorno, las normales están invertidas o la cámara quedó dentro. Si se ve lavado: revisa espacio de color y mapeo de tonos. Si `model-viewer` no carga por `file://`, sírvelo por HTTP.

En Three.js: `pixelRatio` máximo de 2, render solo cuando algo cambia, pausa fuera de pantalla y liberación al desmontar. La plantilla trae `destruir()` para eso.

Documentación: [model-viewer](https://modelviewer.dev/), [Three.js](https://threejs.org/docs/), [glTF Transform](https://gltf-transform.dev/).
