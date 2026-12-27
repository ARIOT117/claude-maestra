---
name: jerarquia-modelos
description: Usa esta skill cuando el usuario pida trabajar "en equipo de modelos", "con jerarquía", "Opus jefe / Sonnet programa / Haiku revisa", o al empezar una tarea de programación de varios pasos en un proyecto que adopte esta regla. Define cómo Opus orquesta, Sonnet implementa, Haiku revisa, cuándo llamar a Fable y cómo escalar cuando un modelo no puede.
---

# Jerarquía de modelos: Opus jefe · Sonnet programa · Haiku revisa · Fable experto

## Roles

| Rol | Modelo | Agente |
|---|---|---|
| Sub-jefe: entiende, planifica, reparte, integra, verifica y reporta | **Opus** (sesión principal) | — |
| Programa / implementa | **Sonnet** | `sonnet-programador` |
| Revisa todo lo que se entrega | **Haiku** | `haiku-revisor` |
| Problemas muy grandes | **Fable** | `fable-experto` |

## Flujo por tarea

1. **Opus** investiga lo necesario y escribe un brief completo para el programador: objetivo, archivos permitidos y prohibidos, datos reales, criterios de aceptación y comandos de verificación. El brief es todo el contexto que tendrá el agente.
2. **`sonnet-programador`** implementa y corre typecheck, tests y build del proyecto.
3. **`haiku-revisor`** revisa el diff (`git diff`), corre las verificaciones y devuelve `OK` o hallazgos con `archivo:línea — problema — cómo reproducir`.
4. Si hay hallazgos, vuelven a `sonnet-programador` para corregirlos y después hay una nueva revisión de Haiku.
5. **Opus** verifica el resultado final por sí mismo (tests en verde y prueba real si aplica) y reporta al usuario.

Tareas triviales (una línea, una lectura, una pregunta) las resuelve Opus directamente, sin delegar.

## Escalado en cadena

**Haiku → Sonnet → Opus → Fable.** Cada nivel que no puede, pasa al siguiente.

- "No puede" = 2 intentos fallidos sobre el mismo problema, o el agente responde `ESCALAR: <motivo>`.
- Los subagentes no se llaman entre sí. Devuelven `ESCALAR` y **Opus** relanza la tarea con el modelo siguiente, pasándole todo lo intentado y por qué falló.
- **Fable** solo para problemas grandes: arquitectura, un bug que resistió a Opus o un cambio transversal en muchos módulos. Opus avisa al usuario cuando llama a Fable.

## Instalación (global, para cualquier proyecto)

1. Copia esta carpeta a `~/.claude/skills/jerarquia-modelos/`.
2. Copia `agents/*.md` a `~/.claude/agents/`. Los agentes son genéricos: descubren solos los comandos de verificación de cada proyecto (`package.json`, `Makefile`, `pyproject.toml`, README, CLAUDE.md).
3. Añade a `~/.claude/CLAUDE.md` una sección «Equipo de modelos» que diga que se use esta skill en toda tarea de programación de varios pasos.
4. Reinicia la sesión de Claude Code para que aparezcan los agentes.

Si al usar la skill los agentes `sonnet-programador`, `haiku-revisor` o `fable-experto` no aparecen en la lista de agentes, Opus copia `agents/*.md` de esta skill a `~/.claude/agents/` y pide al usuario reiniciar la sesión; mientras tanto usa el agente general con `model: sonnet` / `haiku` / `fable`.

Un proyecto puede tener su propia versión en `<proyecto>/.claude/agents/` con comandos específicos; esa versión tiene prioridad sobre la global.

## En cada proyecto nuevo

Antes de delegar, Opus averigua los comandos de verificación del proyecto (typecheck, tests, lint, build) y los incluye en el brief de Sonnet y en el de Haiku.

## Reglas para Opus al delegar

- Un solo programador cuando los archivos se tocan entre sí; varios en paralelo solo si las tareas son independientes.
- No repetir el trabajo de un agente mientras corre; esperar su notificación.
- No dar por bueno un resultado sin verificarlo: los informes de los agentes se revisan contra el código y las pruebas.
- Los subagentes no hacen commits ni push; eso lo decide Opus con permiso del usuario.
