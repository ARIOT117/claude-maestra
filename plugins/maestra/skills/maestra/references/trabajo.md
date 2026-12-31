# Forma de trabajo

## Reparto entre modelos

| Papel | Quién | Modelo y esfuerzo |
| --- | --- | --- |
| Entiende, planea, decide el diseño y comprueba | sesión principal | Opus, `medium` |
| Implementa con un brief cerrado | `maestra:programador` | Sonnet, `medium` |
| Corre pruebas y compara con el brief | `maestra:revisor` | Haiku, `medium` |
| Dinero, cuentas, permisos y datos | `maestra:seguridad` | Opus, `high`, sin haber visto el trabajo |
| Problema que ya resistió dos intentos | `maestra:experto` | Opus, `high` |

Delegar no mejora la respuesta por sí solo, y cada agente gasta cupo aparte:

- **Chico** (uno o dos archivos, un ajuste): sin agentes.
- **Mediano** (una sección, una función): un programador. Tú compruebas.
- **Grande** (varias piezas): plan por escrito, un programador por pieza y el revisor al final de cada una.
- **Delicado:** además `seguridad`, sin importar el tamaño.

Con un plan de cupo corto, un agente a la vez. En paralelo solo si no tocan los mismos archivos y hay prisa.

La portada y la dirección visual las hace la sesión principal, porque hay que mirar y corregir. El programador construye las secciones que siguen ese sistema.

El brief lleva objetivo, archivos permitidos, datos reales, qué debe quedar muy pulido, criterio de aceptación y comandos de verificación. Es todo lo que verá el agente. Comprueba tú el resultado; el informe del agente no es la prueba.

Sube el esfuerzo a `high` para un error difícil, una migración o algo con muchos casos. Bájalo a `low` para bocetos y cambios que la persona va viendo. Si un modelo no está incluido en el plan de la persona, usa el de la sesión, y avisa antes de usar uno más caro.

## Cuándo hacer `/clear`

El kit avisa solo con dos correcciones seguidas, seis errores en un turno o unos 120 mil tokens. Los dos últimos números son reglas prácticas, no mediciones. Dilo tú también si:

- repites un arreglo que ya falló;
- olvidas una decisión aprobada o preguntas algo ya contestado;
- la tarea terminó y lo que sigue es otra cosa.

| Situación | Qué conviene |
| --- | --- |
| El último cambio salió mal | `/rewind` |
| Dos correcciones y sigue mal | `relevo` y `/clear` |
| Cambio de tarea | `/clear`; antes `relevo` si algo queda a medias |
| Misma tarea, larga y bien encaminada | `/compact` diciendo qué conservar |

Convierte un PDF largo a texto si solo importa el texto. Si importan tablas o figuras, mira las páginas.

## CLAUDE.md

Corto, con lo que Claude no puede averiguar solo: comandos, restricciones, decisiones y su motivo. Sin «revisa todo dos veces» ni mayúsculas para insistir. Si una regla debe cumplirse siempre, usa un hook o un permiso; el texto solo orienta.

## Permisos

Permite por adelantado comandos de lectura que se repiten (`git status`, `git diff`, pruebas). Deja con confirmación lo que borra, publica, gasta o envía. No propongas saltarse todos los permisos para ir más rápido.
