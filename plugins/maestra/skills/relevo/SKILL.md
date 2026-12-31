---
name: relevo
description: "Guarda en Obsidian dónde quedó el proyecto para retomarlo sin volver a explicar: «ya no está jalando», «haz un relevo», «guarda dónde nos quedamos», «voy a hacer clear», o al cerrar una tarea larga. Use for session handoff before /clear."
---

# Relevo: cerrar sin perder lo aprendido

La próxima sesión carga esta nota sola. Solo sabrá lo que escribas aquí.

1. Comprueba el estado real (`git status`, `git diff --stat` y la última verificación). No lo escribas de memoria.
2. Mira dónde se guarda:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/hooks/retomar.mjs" donde
   ```

   Si no hay nota pero sí bóveda, revisa si el proyecto ya está en la lista con otro nombre y pregunta: usar esa, o crear una nueva. Con su respuesta agrega `--crear "Nombre exacto"` al guardar. Si no hay bóveda, se guarda en `.claude/relevo.md`.
3. Guarda. El comando pone la fecha y el commit, y reemplaza solo la sección «Dónde nos quedamos»; el resto de la nota no se toca. Conserva de la nota anterior lo que siga vigente.

   ```
   node "${CLAUDE_PLUGIN_ROOT}/hooks/retomar.mjs" guardar <<'NOTA'
   **Objetivo:** qué quiere la persona, con sus palabras.
   **Siguiente paso:** uno, concreto, con el comando que demuestra que quedó.
   **Hecho y comprobado:** qué funciona y cómo se comprobó.
   **Intentado sin éxito:** qué se probó, qué pasó y por qué se cree que falló.
   **Decisiones:** diseño, tipografías, colores, stack y límites ya aprobados.
   **Archivos:** rutas clave.
   NOTA
   ```

   Máximo 30 líneas. Sin claves ni datos personales de clientes. Quita lo que no aplique.
4. Termina con una frase: dónde se guardó y que ya puede hacer `/clear` y escribir «sigamos».

Si el problema fue solo el último cambio, ofrece `/rewind` en lugar de `/clear`.
