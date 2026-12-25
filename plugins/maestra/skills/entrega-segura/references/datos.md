# Datos y permisos

- **Contrato:** método, ruta, quién puede, campos permitidos, respuesta y errores. En listas, límite, orden estable y paginación. Moneda, unidad y zona horaria explícitas.
- **Permiso:** se comprueba en servidor por recurso y operación. En multiempresa, toda consulta y exportación se filtra por la empresa autorizada.
- **Estados:** estado anterior, acción, quién, resultado y qué pasa si se repite. Orden, pago y entrega son estados separados.
- **Duplicados:** clave de idempotencia o restricción única dentro de una transacción. Deshabilitar el botón ayuda, pero no evita el duplicado. Para reservas, la base de datos impide el traslape.
- **Integraciones:** define quién es la fuente de verdad, tiempo de espera, reintentos, eventos repetidos y manejo manual.
- **Sin conexión:** identificador creado en el dispositivo, cola local y regla de conflicto. Prueba registrar sin red, reiniciar y reenviar.
- **Migraciones:** agrega lo nuevo, copia y valida, cambia lectores y escritores, retira lo viejo en otra entrega. Ensaya con datos parecidos a los reales.

## Archivos grandes

Sube del navegador al almacenamiento sin pasar por el servidor:

1. La API revisa sesión, tipo y tamaño, elige la clave y firma una URL que vence en minutos.
2. El bucket permite por CORS solo tu dominio y el método necesario.
3. El navegador sube el archivo y avisa.
4. El servidor confirma que existe, revisa tamaño y tipo reales y lo asocia a su dueño.

Limpia lo que se subió y nunca se confirmó.

Referencias: [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/), [OWASP API Security](https://owasp.org/API-Security/).
