# Despliegue

Usa el destino que el proyecto ya tiene. Para uno nuevo: sitio estático si no hay datos privados; plataforma con funciones si hay API corta; contenedor si hay procesos largos o disco; EAS para apps Expo.

## Antes

- Rama y commit exactos, lockfile, tipos, pruebas y compilación.
- Variables comprobadas por nombre, sin imprimir valores.
- Vista previa con datos de prueba y credenciales que no sean de producción.
- Migración ensayada y versión anterior identificada.

## Después

- Recorre la tarea principal en la URL real.
- Recarga una ruta profunda y abre una que no existe: debe dar 404.
- Revisa consola, registros y una lectura real de datos.
- Confirma que no se heredó `noindex` de la vista previa.
- Revisa que lo privado pida sesión. `noindex` y `robots.txt` no protegen nada.

## Si falla

Vuelve a la versión sana si el esquema sigue siendo compatible. Si no, usa el arreglo o la restauración que ensayaste. Comprueba la ruta principal y anota hora, versión y causa.

Listo para indexar no es indexado, y desplegado no es verificado.
