# Lista de lanzamiento

Marca cada punto como **comprobado**, **falla**, **no aplica** o **sin comprobar**. «El código parece correcto» es sin comprobar.

## Acceso y datos

| Punto | Cómo comprobarlo |
| --- | --- |
| El servidor decide identidad y rol | Llama al endpoint sin sesión y con un usuario normal. Debe rechazar aunque la pantalla oculte el botón |
| Cada recurso valida a su dueño | Con el usuario A pide por id un registro de B: leer, editar, borrar y exportar |
| RLS en Supabase o Postgres | Tablas expuestas con RLS activo y políticas por operación. Consulta con la clave pública. Activar RLS sin probar políticas no basta |
| No se aceptan campos de más | Envía `role`, `price` o `user_id` en el cuerpo. Deben ignorarse o rechazarse |
| Entradas validadas y consultas parametrizadas | Tamaño, tipo y rango en servidor. Busca SQL armado con texto |
| Texto de usuarios escapado | Guarda `<img src=x onerror=alert(1)>` y revisa dónde se muestra |
| Archivos | Límite de tamaño, tipo verificado por contenido, almacenamiento privado, enlaces que vencen |

## Sesión

| Punto | Cómo comprobarlo |
| --- | --- |
| Cookie `HttpOnly`, `Secure`, `SameSite` | Herramientas del navegador |
| Cerrar sesión la invalida | Reutiliza la cookie anterior |
| Contraseñas con hash fuerte | Argon2id, scrypt o bcrypt. Mejor un proveedor de identidad probado |
| Códigos de un solo uso | Vencen, sirven una vez y se bloquean tras varios fallos |
| Límite de intentos | Por cuenta y por IP. Repite hasta recibir 429 |
| CSRF | Si la sesión va en cookie, las escrituras validan origen o token |

## Secretos y cabeceras

| Punto | Cómo comprobarlo |
| --- | --- |
| Sin claves en el cliente | Busca en el build. Todo lo que empieza con `VITE_`, `NEXT_PUBLIC_` o `EXPO_PUBLIC_` es público |
| Sin claves en git | Revisa el historial completo. Si hubo una, rótala |
| Source maps | No publicados, o publicados a propósito. No sustituyen a los permisos |
| CORS | Lista exacta de orígenes. CORS no autentica: limita qué páginas leen la respuesta desde un navegador |
| Cabeceras | HSTS, CSP, `nosniff`, `Referrer-Policy`, `frame-ancestors`. Prueba CSP en modo reporte antes |
| Errores y logs | Sin trazas, tokens ni datos personales |

## Dinero y servicios

- El precio y el total se calculan en servidor.
- Los webhooks verifican firma y toleran eventos repetidos o en desorden.
- APIs de IA, correo y SMS tienen límite por usuario y tope de gasto.
- Hay tiempo de espera y mensaje claro si el proveedor cae.

## Operación

- Pruebas de punta a punta de registro, entrada, tarea principal y pago de prueba.
- Respaldo automático **restaurado al menos una vez** en otro lugar.
- Aviso de errores y de caída que llega a una persona.
- Prueba con la carga esperada, no con «miles» por costumbre.
- Versión anterior identificada y forma de volver a ella.
- Dependencias sin vulnerabilidades altas conocidas que apliquen.

## Personas y legales

- Recorrido principal con teclado, foco visible y contraste.
- Privacidad, términos y cookies según el país y los datos que se usan. Esto orienta; no sustituye a un abogado.
- Forma de pedir la eliminación de la cuenta.
- Licencias de fotos, fuentes, música y modelos 3D.
