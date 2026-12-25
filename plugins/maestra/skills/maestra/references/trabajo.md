# Forma de trabajo

## Reparto entre modelos

| Papel | Agente | Modelo |
| --- | --- | --- |
| Entiende, planea, reparte y comprueba | sesión principal | el que eligió la persona |
| Implementa con un brief cerrado | `maestra:programador` | Sonnet 5.6 |
| Revisa sin editar | `maestra:revisor` | Haiku |
| Problema que ya resistió dos intentos | `maestra:experto` | Opus |

Delega cuando el trabajo se pueda describir completo o cuando leer muchos archivos llenaría el contexto. Un cambio corto hazlo directamente: escribir el brief cuesta más.

El brief lleva objetivo, archivos permitidos, datos reales, criterio de aceptación y comandos de verificación. Es todo lo que verá el agente. Varios a la vez solo si no tocan los mismos archivos. Comprueba tú el resultado; el informe del agente no es la prueba.

Si un modelo no está incluido en el plan de la persona, usa el de la sesión. Tras dos intentos fallidos con el mismo problema, cambia de enfoque o sube de nivel. Avisa antes de usar un modelo más caro.

## Contexto

- Si algo salió mal, vuelve atrás (`/rewind`) en vez de corregir encima tres veces.
- Al cambiar de tarea, sesión nueva. Antes deja una nota: qué se decidió, qué se comprobó y qué falta.
- Cerca de 60 % de contexto conviene cerrar o resumir. Es una regla práctica, no una medición.
- Convierte un PDF largo a texto si solo importa el texto. Si importan tablas o figuras, mira las páginas.

## CLAUDE.md

Corto, con lo que Claude no puede averiguar solo: comandos, restricciones, decisiones y su motivo. Sin «revisa todo dos veces» ni mayúsculas para insistir. Si una regla debe cumplirse siempre, usa un hook o un permiso; el texto solo orienta.

## Permisos

Permite por adelantado comandos de lectura que se repiten (`git status`, `git diff`, pruebas). Deja con confirmación lo que borra, publica, gasta o envía. No propongas saltarse todos los permisos para ir más rápido.
