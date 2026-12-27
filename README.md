# Claude Maestra

Un kit para Claude Code que decide qué herramienta usar en diseño, seguridad, 3D y entrega, en vez de tener treinta skills compitiendo entre sí.

*[English summary below](#english)*

## Instalar

Necesitas [Claude Code](https://code.claude.com/docs) y Node.

```
claude plugin marketplace add ARIOT117/claude-maestra
claude plugin install maestra@claude-maestra
```

Abre una sesión nueva y escribe `/maestra:configurar`. Es opcional: revisa tu equipo y propone ajustes sin aplicar nada por su cuenta.

Después trabaja normal: «hazme la portada de mi cafetería», «quiero que el cliente gire el producto», «revisa mi app antes de lanzarla».

## Mi configuración completa

`configuracion/` deja otro equipo trabajando igual: reglas globales, el equipo de modelos (skill `jerarquia-modelos` y sus tres agentes), plugins encendidos o apagados y las skills sueltas de terceros. Necesitas Claude Code, Node y git.

```
git clone https://github.com/ARIOT117/claude-maestra
bash claude-maestra/configuracion/instalar.sh --simular
bash claude-maestra/configuracion/instalar.sh
```

- No pisa tu `CLAUDE.md`, tus skills ni tus agentes: si ya existen y son distintos, avisa y los deja.
- Los plugins sí quedan encendidos o apagados como dice [`plugins.txt`](configuracion/plugins.txt), aunque antes los tuvieras de otra forma.
- Las skills de [`skills.txt`](configuracion/skills.txt) se bajan de su repo en un commit fijado; aquí no hay copia. A `thermo-nuclear-code-quality-review` se le quita `disable-model-invocation` para que Claude pueda usarla solo.
- Varios plugins de `plugins.txt` son de otros autores, no están fijados a un commit y no pasaron por la revisión descrita en [Seguridad](#seguridad). Lee la lista antes de instalar.
- Para la memoria de proyecto, escribe la carpeta de tu bóveda de Obsidian en `~/.claude/obsidian-vault-path`.

## Qué trae

**Skills propias**

| Skill | Para qué |
| --- | --- |
| `maestra` | Elige la ruta y evita que dos skills opinen de lo mismo |
| `direccion-visual` | Decide composición, color, tipografía y movimiento. Incluye las señales típicas de diseño hecho con IA |
| `visor-3d` | Dos plantillas probadas: visor de producto y escena movida por scroll |
| `entrega-segura` | Permisos, datos, lista de lanzamiento con cómo comprobar cada punto, despliegue |
| `configurar` | Ajuste inicial, solo cuando la llamas |

También tres agentes: `programador`, `revisor` y `experto`.

**Núcleo de otros autores**, que se instala solo: superpowers, ponytail, impeccable, una selección de Emil Kowalski, frontend-design, security-guidance, security-audit de Cloudflare y Playwright.

Las skills propias ocupan unos 500 tokens fijos. Con todo el núcleo son cerca de 4,000 por sesión, según `claude plugin details`.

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
| `negocio` | SEO, conversión, textos, precios |
| `movil` | Expo |

`instalar.sh --lista` muestra el detalle, `--simular` enseña los comandos sin ejecutarlos y `--desinstalar` los quita.

## Seguridad

- Cada herramienta ajena del catálogo está fijada a un commit (los plugins de `configuracion/plugins.txt` no). No cambia hasta que este catálogo la actualice.
- Se escanearon las skills del núcleo y de los paquetes con [SkillSpector](https://github.com/NVIDIA/SkillSpector) y se revisaron a mano hooks, servidores MCP y hallazgos altos del núcleo. En los paquetes grandes (HyperFrames, Expo, SEO) solo se leyó una muestra. Eso reduce el riesgo; no lo elimina ni equivale a una auditoría.
- Taste y Hallmark están en el catálogo como alternativas, pero su escaneo no terminó. Revísalas antes de instalarlas.
- Impeccable descarga su motor la primera vez y comprueba su hash.
- Security-guidance lee cada mensaje que envías, prepara un entorno de Python la primera vez y pide a Claude que revise tus cambios al terminar, lo que gasta parte de tu uso.
- Playwright usa `@playwright/mcp@latest`, así que esa pieza sí se actualiza sola.
- Ponytail guarda un registro local de tareas en `~/.config/ponytail/`. Se apaga con `claude plugin configure ponytail@claude-maestra`.
- `scripts/revisar-skill.sh <carpeta o URL>` sirve para revisar otras skills antes de instalarlas.

## Lo que no incluye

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

## Desinstalar

```
claude plugin uninstall maestra@claude-maestra
claude plugin prune
```

## English

A Spanish-first Claude Code kit. One router skill picks the right tool for visual direction, web 3D, security and delivery, so overlapping skills stop competing. Third-party plugins are linked, not copied, and pinned to specific commits. Skills trigger in Spanish and English. Install with the two commands at the top; add project-scoped packs with `scripts/instalar.sh --paquete <name>`.

## Licencia

El contenido propio usa [MIT](LICENSE). Cada herramienta enlazada conserva la suya: ver [CREDITOS.md](CREDITOS.md).
