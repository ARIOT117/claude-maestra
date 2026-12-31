---
name: entrega-segura
description: "Backend, datos, reservas, tienda, pagos, cuentas, permisos, seguridad y despliegue: «quiero cobrar en línea», «agenda de citas», «revisa mi app antes de lanzar», «un usuario ve datos de otro». Use for backend, auth, RLS, payments, bookings, launch checks, deploys. No para diseño visual."
---

# De la función al lanzamiento

Lee el repo, su estado en git y sus comandos. Reutiliza su stack. Escribe una condición de aceptación que la persona pueda repetir.

| Trabajo | Abre |
| --- | --- |
| Elegir stack, reservas, tienda, pagos, cuentas | [Recetas](references/recetas.md) |
| Endpoint, datos, roles, archivos, integraciones | [Datos y permisos](references/datos.md) |
| Revisión de seguridad o lanzamiento | [Lista de lanzamiento](references/lanzamiento.md) |
| Despliegue, migración, vuelta atrás | [Despliegue](references/despliegue.md) |

## Mientras construyes

1. Dibuja la frontera: qué es público, qué es transacción y qué es privado.
2. Haz primero un recorrido completo y corto: pantalla, validación, permiso en servidor, guardado y relectura en una sesión nueva.
3. Prueba el caso feliz, el ajeno (otro usuario), el repetido (doble clic, reintento) y el caído (proveedor sin responder).
4. Corre las pruebas del proyecto y lee la salida.

## Revisión de seguridad

Quien escribió el código no es buen juez de su propio trabajo. Si el cambio toca dinero, cuentas, permisos o datos personales, pásalo al agente `maestra:seguridad`. Para una app que se va a lanzar ofrece la skill `security-audit`: usa varios agentes y consume bastante, así que avisa antes. Una pasada limpia no demuestra que no haya fallas.

Prueba solo sistemas propios o con autorización, con cuentas y datos de prueba.

Reporta cada hallazgo con archivo, cómo reproducirlo, impacto y arreglo. Lo que no pudiste reproducir va como sospecha. Si aparece una clave expuesta, no la copies en el informe: di dónde está y que hay que **rotarla**. Borrarla del código no basta porque sigue en el historial.

## Al cerrar

Di en qué estado quedó: compilado, probado en local, en vista previa o verificado en producción. Son distintos. Producción, migraciones destructivas, compras y envíos reales necesitan permiso explícito.
