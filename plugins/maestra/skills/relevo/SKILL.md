---
name: relevo
description: Guarda en una nota corta lo necesario para seguir en una conversación limpia y da el mensaje para retomar después de /clear. Úsala para «ya no está jalando», «haz un relevo», «voy a hacer clear», «se está perdiendo» o al cerrar una tarea larga. Use for session handoff before /clear.
---

# Relevo: cerrar sin perder lo aprendido

1. Comprueba el estado real (`git status`, `git diff --stat` y la última verificación). No lo escribas de memoria.
2. Escribe `.claude/relevo.md` en el proyecto, reemplazando el anterior. Máximo 40 líneas, sin claves ni datos personales:
   - **Objetivo:** qué quiere la persona, con sus palabras.
   - **Hecho y comprobado:** qué funciona y cómo se comprobó.
   - **Intentado sin éxito:** qué se probó, qué pasó y por qué se cree que falló. Es lo más valioso: evita repetirlo.
   - **Decisiones:** diseño, tipografías, colores, stack y límites ya aprobados.
   - **Archivos:** rutas completas.
   - **Siguiente paso:** uno, concreto, con el comando que demuestra que quedó.
3. Si el proyecto usa git y la nota no está ignorada, dilo; no cambies `.gitignore` sin permiso.
4. Termina con esto y nada más:

> Haz `/clear` y pega: «Lee `.claude/relevo.md` y sigue desde "Siguiente paso". No repitas lo que ya falló.»

Si el problema fue solo el último cambio, ofrece `/rewind` en lugar de `/clear`.
