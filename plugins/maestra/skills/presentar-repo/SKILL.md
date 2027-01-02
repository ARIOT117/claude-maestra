---
name: presentar-repo
description: "Diseña el README de un repo para que se vea profesional: encabezado centrado, insignias, capturas reales y tablas. «Haz el README», «sube el proyecto a GitHub», «que el repo se vea presentable», «se ve puro texto». Use when creating or rewriting a README or publishing a repo. No para el README de perfil ni para corregir una línea."
---

# Presentar un repo

Quien abre el repo debe saber en diez segundos qué es, cómo se ve y cómo probarlo.

## Antes de escribir

1. Lee el README actual, el manifiesto (`package.json`, `Cargo.toml`, `pyproject.toml`…), la licencia y los scripts. Todo dato sale de ahí.
2. Conserva lo que ya sirve: instalación, problemas frecuentes, límites, créditos y los títulos que otros enlaces usan como ancla.
3. Usa el idioma que ya tiene el repo. No mezcles títulos en inglés con texto en español.
4. Mira las capturas. Si faltan o son viejas, abre la app y toma otras con datos de muestra, sin nombres, correos, rutas ni cuentas de nadie.

## Orden

| Parte | Qué lleva | Cuándo |
| --- | --- | --- |
| Encabezado centrado | Nombre o logo, una frase en negrita, insignias y enlaces | Siempre |
| Captura principal | El producto en uso, a todo lo ancho | Si tiene algo que ver |
| Qué es | De dos a cuatro frases: qué hace, para quién y en qué estado está | Siempre |
| Funciones | Tabla de dos columnas: función y qué hace | Con tres o más |
| Capturas | Tabla de 2 × 2, o de 3 columnas si son de celular, con pie | Con dos o más |
| Instalar | Requisitos y comandos que se copian y funcionan | Si se puede correr |
| Hecho con | Tabla de tecnología y para qué se usa | Si hay código |
| Estructura | Árbol corto de las carpetas que importan | Si hay código |
| Límites, licencia y autor | Lo que no hace, la licencia real y quién lo hizo | Siempre |

Un repo chico lleva menos partes. No rellenes una sección para que exista.

## Encabezado

```html
<div align="center">

# Nombre

**Qué es, en una frase que entienda alguien de fuera**

![Rust](https://img.shields.io/badge/Rust-000000?style=flat&logo=rust&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-MIT-2ea44f?style=flat)
![Estado](https://img.shields.io/badge/estado-beta-f59e0b?style=flat)

[Ver demo](https://…) · [Instalar](#instalar) · [Reportar un error](https://github.com/USUARIO/REPO/issues)

</div>

---
```

- Entre cuatro y siete insignias, todas `style=flat`: tecnologías principales, licencia y estado. El color es el de cada marca.
- La versión va solo si coincide con el manifiesto. Sin archivo de licencia no hay insignia de licencia.
- De dos a cuatro enlaces. Si no hay demo, no se pone.
- Solo se centran el encabezado y el pie. El texto va a la izquierda.

## Reglas

- Nada inventado: ni cifras, ni usuarios, ni funciones por venir presentadas como listas.
- Si es escolar, de hackathon o en equipo, dilo y nombra a cada quien con lo que hizo.
- Cada captura lleva texto alternativo que describe lo que se ve. Guárdalas en `docs/capturas/`, en WebP y de menos de 400 KB.
- Sin emojis como viñeta ni insignias de adorno (visitas, «hecho con amor»).
- Si el código es privado, dilo arriba con una insignia.

## Comprobar

1. Abre cada enlace, también la demo. Uno caído se corrige o se quita.
2. Abre cada insignia: debe responder 200 y mostrar su logo. Si Shields no conoce el logo, deja solo el texto.
3. Comprueba que existan las rutas de las imágenes y que las anclas lleven a su título.
4. Mira el README dibujado por GitHub, en claro y en oscuro: `gh api markdown -f mode=markdown -F text=@README.md`. Un logo de letras oscuras desaparece en el tema oscuro.
5. Revisa descripción, sitio y temas del repo; propón los que falten.

Subir a `main` puede disparar un despliegue. Averígualo antes, y publica solo si la persona lo pidió.
