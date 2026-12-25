# Color

1. Parte de una a tres señales reales: logo, fotos, material, uniforme, empaque.
2. Asigna papeles: superficie dominante, zona secundaria, acento para una acción o dato decisivo, texto. Los estados de error, aviso y éxito van aparte. 60-30-10 ayuda a repartir peso; no es una cuota ni predice ventas.
3. Declara tokens por función: `--surface`, `--surface-alt`, `--text`, `--text-muted`, `--action-bg`, `--action-fg`, `--focus`, `--border`, `--status-error`.
4. Baja la saturación en superficies grandes y concentra el acento.
5. Mide los pares que se usan de verdad, incluido el peor fondo bajo una foto o degradado. WCAG 2.2 AA: 4.5:1 en texto normal, 3:1 en texto grande y en controles. Dos pares correctos no hacen accesible todo el sitio.

## Modo oscuro

No inviertas los colores; reconstruye los pares.

- Usa un gris muy oscuro en vez de negro puro para superficies extensas.
- La sombra casi no se ve: separa capas con una superficie un poco más clara y un borde fino.
- Baja la saturación del acento y vuelve a medir contraste.
- El texto claro se ve más grueso: prueba un peso menor en títulos.
- Revisa logos, fotos, gráficas y campos de formulario.
