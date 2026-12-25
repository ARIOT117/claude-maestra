---
name: configurar
description: Configura el kit Maestra para esta persona o proyecto.
disable-model-invocation: true
---

# Configurar Maestra

1. Revisa sin cambiar nada: `claude plugin list`, si existen `~/.claude/CLAUDE.md` y el `CLAUDE.md` del proyecto, y qué hay instalado (Node, uv, ffmpeg, Blender).
2. Avisa de plugins repetidos con distinto origen, por ejemplo `superpowers@claude-plugins-official` y `superpowers@claude-maestra`. Da el comando para desactivar la copia de fuera. La de `claude-maestra` se queda: el kit depende de ella y sin ella no carga. No lo ejecutes sin permiso.
3. Pregunta en un solo mensaje: idioma de las respuestas, qué suele construir y si quiere reparto entre modelos.
4. Propón un texto de menos de 25 líneas para su CLAUDE.md con esas respuestas. Sin secretos ni datos personales. Muestra el cambio exacto y guárdalo solo si acepta. Conserva lo que ya tenía.
5. Recomienda como máximo dos paquetes según lo que construye y explica por qué.
6. Si quiere menos preguntas de permiso, propón solo comandos de lectura y pruebas del proyecto. No propongas modos que se salten los permisos.
7. Cierra diciendo qué cambió, qué no y cómo revertirlo.
