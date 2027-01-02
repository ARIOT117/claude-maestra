<div align="center">

# Claude Maestra

**Kit en español para Claude Code: una sola skill elige la herramienta correcta**

![Claude Code](https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat&logo=claude&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat&logo=nodedotjs&logoColor=white)
![Bash](https://img.shields.io/badge/Bash-4EAA25?style=flat&logo=gnubash&logoColor=white)
![Versión 0.4.0](https://img.shields.io/badge/versión-0.4.0-2a479a?style=flat)
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-2ea44f?style=flat)

[Instalar](#instalar) · [Qué trae](#qué-trae) · [Seguridad](#seguridad) · [English](#english) · [Reportar un error](https://github.com/ARIOT117/claude-maestra/issues)

</div>

---

Un kit para Claude Code que decide qué herramienta usar en diseño, backend, seguridad y entrega, en vez de tener treinta skills compitiendo entre sí. Reparte el trabajo entre modelos y avisa cuándo conviene hacer `/clear`.

![Página de ejemplo de una cafetería: taza de peltre azul con vapor sobre rojo de cocina, en computadora y celular](docs/cafe.webp)

La página de arriba es la [muestra incluida](plugins/maestra/skills/direccion-visual/assets/ejemplo-cafe/index.html). El vapor se mueve, responde al cursor y pesa unos 10 KB, sin librerías.

*[English summary below](#english)*

## Instalar

Necesitas [Claude Code](https://code.claude.com/docs) y Node.

```
claude plugin marketplace add ARIOT117/claude-maestra
claude plugin install maestra@claude-maestra
```

Abre una sesión nueva y escribe `/maestra:configurar`. Es opcional: revisa tu equipo y propone ajustes sin aplicar nada por su cuenta.

Después trabaja normal: «hazme la portada de mi cafetería y que salga humo del café», «necesito una agenda de citas», «quiero cobrar en línea», «revisa mi app antes de lanzarla».

### Actualizar

```
claude plugin marketplace update claude-maestra
claude plugin update maestra@claude-maestra
```

## Mi configuración completa

`configuracion/` deja otro equipo trabajando igual: reglas globales, el equipo de modelos (skill `jerarquia-modelos` y sus tres agentes), plugins encendidos o apagados y las skills sueltas de terceros. Necesitas Claude Code, Node y git.

```
git clone https://github.com/ARIOT117/claude-maestra
bash claude-maestra/configuracion/instalar.sh --simular
bash claude-maestra/configuracion/instalar.sh
```

- No pisa tu `CLAUDE.md`, tus skills ni tus agentes: si ya existen y son distintos, avisa y los deja.
- Con `--actualizar` renueva `jerarquia-modelos` y sus agentes. Lo anterior queda en `~/.claude/respaldo-maestra/`. Tu `CLAUDE.md` nunca se toca.
- Está pensado para un plan con cupo corto. claude-council, vercel y pr-review-toolkit vienen apagados porque gastan tokens fijos en cada sesión. claude-mem viene encendido: guarda el historial de tus sesiones. Si no lo quieres, `claude plugin disable claude-mem@thedotmack --scope user`. Para usar los apagados en un proyecto: `claude plugin enable vercel@claude-plugins-official --scope local`.
- Las skills de [`skills-manuales.txt`](configuracion/skills-manuales.txt) siguen disponibles con `/nombre`, pero ya no se cargan solas. Se cambia en `/skills`.
- Los plugins sí quedan encendidos o apagados como dice [`plugins.txt`](configuracion/plugins.txt), aunque antes los tuvieras de otra forma.
- Las skills de [`skills.txt`](configuracion/skills.txt) se bajan de su repo en un commit fijado; aquí no hay copia. A `thermo-nuclear-code-quality-review` se le quita `disable-model-invocation` para que Claude pueda usarla solo.
- Varios plugins de `plugins.txt` son de otros autores, no están fijados a un commit y no pasaron por la revisión descrita en [Seguridad](#seguridad). Lee la lista antes de instalar.
- Para [retomar donde te quedaste](#qué-trae), escribe la carpeta de tu bóveda de Obsidian en `~/.claude/obsidian-vault-path`.

## Qué trae

**Skills propias**

| Skill | Para qué |
| --- | --- |
| `maestra` | Elige la ruta y evita que dos skills opinen de lo mismo |
| `direccion-visual` | Decide composición, color, tipografía y movimiento a partir del giro del negocio. Trae cinco efectos ligeros (vapor, humo, brasas, polvo y agua) y las señales típicas de diseño hecho con IA |
| `visor-3d` | Dos plantillas probadas: visor de producto y escena movida por scroll |
| `entrega-segura` | Qué usar según el proyecto, reservas sin traslapes para Supabase, pagos, cuentas, permisos, datos, lista de lanzamiento con cómo comprobar cada punto, despliegue |
| `presentar-repo` | Arma el README de un repo: encabezado con insignias, capturas reales, tablas y enlaces comprobados |
| `relevo` | Guarda en Obsidian, o en el proyecto, dónde quedó el trabajo |
| `configurar` | Ajuste inicial, solo cuando la llamas |

**Agentes**

| Agente | Modelo | Para qué |
| --- | --- | --- |
| `programador` | Sonnet, `medium` | Implementa un brief cerrado |
| `revisor` | Haiku, `medium` | Corre pruebas y compara con el brief |
| `seguridad` | Opus, `high` | Revisa dinero, cuentas, permisos y datos sin haber visto cómo se hizo |
| `experto` | Opus, `high` | Un problema que resistió dos intentos |

La sesión principal, con Opus en `medium`, piensa, decide el diseño y comprueba. Lo chico lo hace sola: cada agente gasta cupo aparte.

**Retomar donde te quedaste**

Al abrir una sesión o hacer `/clear`, un script local lee la sección «Dónde nos quedamos» de la nota del proyecto y se la pasa a Claude. Escribes «sigamos» y continúa, sin explicar todo de nuevo. También le dice qué cambió en git desde esa nota.

1. Escribe la carpeta de tu bóveda en `~/.claude/obsidian-vault-path`.
2. La nota va en `10 - Proyectos/<Proyecto>/<Proyecto>.md`. El nombre se compara con el de la carpeta del proyecto sin contar mayúsculas, acentos ni guiones.
3. `/maestra:relevo` actualiza la sección, o crea la nota si no existe. El resto de la nota no se toca.

Carga como máximo 3,500 caracteres y no abre otras notas. Sin Obsidian usa `.claude/relevo.md` del proyecto. Si cierras sin hacer relevo, la nota queda como estaba la última vez. Se apaga con `MAESTRA_RETOMAR=0`.

**Aviso de `/clear`**

Un script local te avisa cuando corriges dos veces seguidas lo mismo, cuando hay seis errores en un turno o cuando la conversación pasa de unos 120 mil tokens. No llama a ningún modelo ni manda datos. Se ajusta con `MAESTRA_AVISO_TOKENS` y se apaga con `MAESTRA_AVISO_CLEAR=0`.

**Núcleo de otros autores**, que se instala solo: superpowers, ponytail, impeccable, una selección de Emil Kowalski, frontend-design, security-guidance, security-audit de Cloudflare y Playwright.

Las skills y los agentes propios ocupan unos 930 tokens fijos por sesión. El núcleo de terceros suma aparte, según `claude plugin details`.

## Qué cambia

El mismo pedido, el mismo modelo (Sonnet) y el mismo archivo 3D. A la izquierda sin el kit; a la derecha con `maestra`, frontend-design y Emil.

![Dos versiones de la misma landing: sin el kit el visor queda en la segunda sección; con el kit abre la página](docs/comparacion.webp)

Es una sola corrida de cada lado, así que sirve de ejemplo y no de medición.

## Paquetes opcionales

Se instalan en el proyecto donde los necesitas.

```
git clone https://github.com/ARIOT117/claude-maestra
cd tu-proyecto
bash ../claude-maestra/scripts/instalar.sh --paquete 3d
```

| Paquete | Trae |
| --- | --- |
| `3d` | img2threejs, threejs-skills, GSAP |
| `blender` | MCP para Blender. Ejecuta Python en tu equipo |
| `experimental` | Sculta. Proyecto de semanas de vida y autor anónimo |
| `video` | HyperFrames, Remotion, Earshot |
| `juegos` | Unity, Godot, Godogen. Pide `--motor unity` o `--motor godot` |
| `backend` | Skills oficiales de Supabase |
| `pagos` | Plugin oficial de Mercado Pago |
| `negocio` | SEO, conversión, textos, precios, psicología de compra |
| `movil` | Expo |

`instalar.sh --lista` muestra el detalle, `--simular` enseña los comandos sin ejecutarlos y `--desinstalar` los quita.

## Seguridad

- Cada herramienta ajena del catálogo está fijada a un commit (los plugins de `configuracion/plugins.txt` no). No cambia hasta que este catálogo la actualice.
- Se escanearon las skills del núcleo y de los paquetes con [SkillSpector](https://github.com/NVIDIA/SkillSpector) y se revisaron a mano hooks, servidores MCP y hallazgos altos del núcleo. En los paquetes grandes (HyperFrames, Expo, SEO) solo se leyó una muestra. Eso reduce el riesgo; no lo elimina ni equivale a una auditoría.
- Taste y Hallmark están en el catálogo como alternativas, pero su escaneo no terminó. Revísalas antes de instalarlas.
- Impeccable descarga su motor la primera vez y comprueba su hash.
- Security-guidance lee cada mensaje que envías, prepara un entorno de Python la primera vez y pide a Claude que revise tus cambios al terminar, lo que gasta parte de tu uso.
- Playwright usa `@playwright/mcp@latest`, así que esa pieza sí se actualiza sola.
- Mercado Pago (paquete `pagos`) revisa con un script local cada lectura y edición, y se conecta a su servidor. Instálalo solo en la tienda que lo usa. SkillSpector le marca hallazgos altos; se leyeron sus dos hooks y su conexión, no todo lo demás.
- Lo que se lee de Obsidian entra a la conversación con Claude, como cualquier archivo que abra. No guardes claves en esa sección; `relevo` rechaza las que reconoce.
- El aviso de `/clear` lee el archivo local de la sesión para contar correcciones, errores y tokens.
- Ponytail guarda un registro local de tareas en `~/.config/ponytail/`. Se apaga con `claude plugin configure ponytail@claude-maestra`.
- `scripts/revisar-skill.sh <carpeta o URL>` sirve para revisar otras skills antes de instalarlas.

## Lo que no incluye

- [EA](https://github.com/mattpocock/skills), porque reparte el trabajo a su manera y choca con la jerarquía de este kit.
- [Last 30 Days](https://github.com/mvanhorn/last30days-skill). Sirve para investigar un tema, pero puede pedir las cookies de tu navegador para leer X. Si lo instalas aparte, di que no.
- Quitamarcas de IA, trucos contra detectores y activadores de software.
- Clonadores de apps.
- Intermediarios «gratis e ilimitados» para modelos. Reciben tu código y tus claves.
- Agentes de ataque. Tienen uso legítimo, pero no en un kit que instala cualquiera.
- Skills sin licencia que permita compartirlas.

## Límites

- El kit completo funciona en Claude Code. El chat de claude.ai carga skills, pero no agentes, hooks ni MCP locales.
- Si ya tienes alguno de estos plugins desde otro catálogo, quedará repetido. `/maestra:configurar` lo detecta. Desactiva la copia de fuera, no la del kit.
- No sustituye el criterio de quien diseña, una auditoría profesional ni asesoría legal.

## Probar los cambios

`claude plugin eval` carga el plugin sin sus dependencias y entonces Claude Code lo descarta. Usa una copia sin ellas:

```
cp -r plugins/maestra /tmp/maestra-eval
node -e 'const f="/tmp/maestra-eval/.claude-plugin/plugin.json",fs=require("fs"),d=JSON.parse(fs.readFileSync(f));delete d.dependencies;fs.writeFileSync(f,JSON.stringify(d))'
claude plugin eval /tmp/maestra-eval --ablation none
```

Los casos comprueban que cada pedido active la skill correcta y que cinco pedidos comunes no activen ninguna. Las plantillas 3D se prueban con `evals/visor/prueba.mjs`; el uso está al inicio del archivo.

```
node evals/aviso-clear.mjs         # aviso de /clear, con conversaciones simuladas
node evals/retomar.mjs             # Obsidian, con una bóveda de mentira
bash evals/reservas.sh             # reservas.sql en un Postgres desechable
node evals/efectos/prueba.mjs      # muestra de la cafetería; pide playwright
```

## Desinstalar

```
claude plugin uninstall maestra@claude-maestra
claude plugin prune
```

## English

A Spanish-first Claude Code kit. One router skill picks the right tool for visual direction, light effects, backend, security and delivery, so overlapping skills stop competing. It splits work between models (Opus plans, Sonnet builds, Haiku checks, a clean Opus reviews security) and warns you when it is time to `/clear`. Third-party plugins are linked, not copied, and pinned to specific commits. Skills trigger in Spanish and English. Install with the two commands at the top; add project-scoped packs with `scripts/instalar.sh --paquete <name>`.

---

## Licencia

El contenido propio usa [MIT](LICENSE). Cada herramienta enlazada conserva la suya: ver [CREDITOS.md](CREDITOS.md).

---

<div align="center">

<sub>Hecho por <a href="https://github.com/ARIOT117">Diego Esparza (ARIOT117)</a> · Chihuahua, México · <a href="https://ariot117.vercel.app">Portafolio</a></sub>

</div>
