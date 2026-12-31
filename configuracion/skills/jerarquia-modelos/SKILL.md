---
name: jerarquia-modelos
description: "Úsala ANTES de la primera edición de código cuando la tarea cree una función, sección, formulario, página o app, o vaya a tocar 3 archivos o más. Reparte el trabajo: Opus planea, Sonnet programa, Haiku comprueba y Opus en limpio revisa lo delicado. También si piden trabajar «en equipo», «con jerarquía» o cuando un modelo no puede con algo. No para un texto, un color o un arreglo claro."
---

# Jerarquía de modelos: Opus piensa · Sonnet programa · Haiku comprueba

## Quién hace qué

| Papel | Modelo y esfuerzo | Agente |
|---|---|---|
| Jefe: entiende, planea, decide el diseño, integra, comprueba y reporta | **Opus**, `medium` | sesión principal |
| Programa con un brief cerrado | **Sonnet**, `medium` | `sonnet-programador` |
| Corre pruebas y compara con el brief | **Haiku**, `medium` | `haiku-revisor` |
| Revisa dinero, cuentas, permisos y datos sin haber visto el trabajo | **Opus**, `high` | `maestra:seguridad` |
| Último recurso | **Fable**, `medium` | `fable-experto` |

## Primero mide la tarea

Antes de la primera edición escribe una línea: `Tamaño: <chico|mediano|grande>[, delicado] → <quién programa>`.

- Es mediano o más si crea una función, sección o formulario, o si toca 3 archivos o más. Ahí **programa Sonnet, no Opus**. «Yo lo hago más rápido» no es motivo para saltarlo.
- Si empezó chico y creció, detente al tercer archivo, vuelve a medir y pasa lo que falta a Sonnet.
- Que esta skill esté instalada es la petición del usuario de usar estos agentes: no hace falta que los pida en cada tarea. Si dice que no quiere agentes, manda eso.
- Para programar usa `sonnet-programador`, no `general-purpose` ni otro agente de programación parecido.

Cada agente gasta cupo aparte y arranca sin contexto. Delegar lo mismo no lo hace mejor. Lo que sí ayuda es que revise alguien que no vio cómo se hizo.

| Tamaño | Ejemplo | Quién |
|---|---|---|
| Chico | Un texto, un color, un arreglo claro | Opus solo |
| Mediano | Una sección, un formulario, una función | Opus planea, `sonnet-programador` hace, Opus comprueba |
| Grande | Página completa con panel, tienda, app | Plan por escrito. Por cada pieza: `sonnet-programador`, luego `haiku-revisor` |
| Delicado | Pagos, sesión, permisos, datos, migraciones | Lo que toque por tamaño y además `maestra:seguridad` |

La portada y la dirección visual las hace Opus: hay que mirar capturas y corregir. Sonnet construye el resto siguiendo ese sistema.

## Flujo

1. **Opus** lee lo necesario, encuentra los comandos de verificación y dice en una o dos frases qué va a hacer.
2. Escribe el **brief**: objetivo, archivos permitidos y prohibidos, datos reales, qué debe quedar muy pulido, criterios de aceptación y comandos. Es todo lo que verá el agente.
3. **`sonnet-programador`** implementa y verifica.
4. **`haiku-revisor`** en tareas grandes; **`maestra:seguridad`** en las delicadas. Los hallazgos vuelven a Sonnet en un solo mensaje.
5. **Opus** abre el resultado, lo prueba y reporta. El informe de un agente no es prueba.

## Cuando algo no sale

**Sonnet → Opus → pregunta a la persona → Fable.**

- «No puede» es fallar dos veces en lo mismo o responder `ESCALAR: <motivo>`. Se pasa al siguiente con lo intentado y por qué falló.
- Si Opus falla dos veces, la conversación puede ser el problema: usa `maestra:relevo` y propone `/clear` antes de subir de modelo.
- **Fable** solo si la persona dice que sí en ese momento. Según el plan, puede cobrar créditos.

## Para cuidar el cupo (plan Pro)

- Un agente a la vez. En paralelo solo piezas que no comparten archivos y con prisa.
- Sesión principal en `medium`. Sube a `high` para un error difícil o una migración, y regresa.
- Sesión nueva por tarea. `/usage` dice qué skill, agente o conversación gasta más.
- Ver pantallas cuesta: una captura en computadora y una en celular por ronda.

## Reglas

- Los agentes no se llaman entre sí, no hacen commit ni push y no despliegan.
- Esta skill sustituye a `superpowers:subagent-driven-development` y `superpowers:dispatching-parallel-agents`, que abren más agentes.
- No repitas el trabajo de un agente mientras corre.
- Un proyecto puede tener su versión en `.claude/agents/`; esa manda sobre la global.
- Si los agentes no aparecen, copia `agents/*.md` de esta skill a `~/.claude/agents/` y pide abrir una sesión nueva.
