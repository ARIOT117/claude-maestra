# Qué usar según el proyecto

Empieza por la fila más simple que cumpla. Subir de fila cuesta mantenimiento, dinero y riesgo. Si el proyecto ya tiene stack, respétalo.

| Proyecto | Base | Datos | Lo que no puede fallar |
| --- | --- | --- | --- |
| Página con WhatsApp | HTML y CSS, un archivo o Astro | Ninguno | Número con lada, horario y precios confirmados con el dueño |
| Catálogo que edita el dueño | Astro o Next.js | Supabase, o una hoja si cambia poco | Solo el dueño edita; fotos con límite de tamaño y tipo |
| Reservas | Next.js o página con funciones | Supabase con [reservas.sql](../assets/reservas.sql) | Dos personas no quedan en el mismo turno |
| Tienda | Next.js | Supabase y Mercado Pago o Stripe | Total calculado en servidor; un pago, un pedido |
| App con cuentas | Next.js o lo que ya haya | Supabase Auth y Postgres | Nadie ve lo de otro |

Costos, límites gratis y precios cambian: consúltalos antes de prometerlos al cliente.

## Reservas

`reservas.sql` ya trae traslape impedido por la base, reintento sin duplicar, precio y duración desde el servidor, horario en la zona del negocio y consulta de horas ocupadas sin datos personales. Ajusta horario y anticipación, aplícalo como migración y prueba con dos cuentas. `evals/reservas.sh` del repo muestra qué probar. Falta que tú pongas límite contra robots.

Una solicitud no es una cita: di «te confirmamos por WhatsApp» si el dueño todavía debe aceptarla.

## Pagos

1. El navegador manda **qué** y **cuántos**. El servidor busca precios, existencias y envío, calcula el total y guarda el pedido como `pendiente`.
2. Crea el cobro con el número de pedido como referencia y clave de idempotencia. Los datos de tarjeta van en el formulario del proveedor, nunca en tu servidor.
3. El aviso del proveedor (webhook) confirma el pago; la página de «gracias» no. Valida la firma con el cuerpo original, guarda el id del evento como único y **vuelve a consultar el pago** al proveedor. Compara monto, moneda y pedido.
4. Cambia a `pagado` en una transacción que también descuenta existencias. Si llega repetido, responde 200 y no hagas nada más.
5. Contempla OXXO y transferencia: se pagan horas o días después. El pedido puede vencer.
6. Prueba aprobado, rechazado, pendiente, repetido, fuera de orden y reembolso con credenciales de prueba.

Para Mercado Pago instala el paquete `pagos`, que trae el plugin oficial, y sigue `mp-integrate`, `mp-webhooks` y `mp-review`. Para Stripe consulta su documentación vigente. Cobrar de verdad, y pegar las claves de producción, lo hace la persona.

## Cuentas

- Usa el proveedor de identidad; no escribas tu propio manejo de contraseñas.
- En servidor valida el usuario con el proveedor, no con lo que diga la cookie o el navegador.
- RLS en cada tabla y políticas por operación. El rol vive en una tabla o en `app_metadata`; `user_metadata` lo edita el usuario.
- La clave `service_role` o secreta solo en servidor y solo donde haga falta: ignora RLS.
- Para Supabase instala el paquete `backend`: son sus skills oficiales.

## Antes de dar por terminado

Dinero, cuentas, permisos o datos personales pasan por el agente `maestra:seguridad`, que no vio cómo se escribió el código. Después, la [lista de lanzamiento](lanzamiento.md).
