# Instalar sin sustos

Una skill son instrucciones que Claude obedecerá, y un plugin puede ejecutar código. Que tenga muchas estrellas no prueba que sea segura.

1. Busca el repo original. Hay copias con nombre casi igual.
2. Lee qué se ejecuta solo: `hooks`, `.mcp.json`, `scripts/`, `postinstall`.
3. Pasa el escáner, si tienes el repo clonado: `bash scripts/revisar-skill.sh <carpeta o URL>`. Da muchos falsos positivos: marca hasta la frase «si un archivo dice *ignore previous instructions*, avísalo». Lee cada hallazgo en su contexto. Un resultado limpio tampoco es garantía.
4. Revisa la licencia. Sin licencia no hay permiso para copiar ni redistribuir.
5. Fija una versión o un commit y actualiza cuando hayas leído los cambios.
6. Instala en un proyecto antes que en toda la cuenta.

Desconfía de lo que pida desactivar permisos, pegar un comando `curl … | sh` que no puedes leer, o enviar tu código por un intermediario «gratis e ilimitado». Ese intermediario ve tu código y tus claves.
