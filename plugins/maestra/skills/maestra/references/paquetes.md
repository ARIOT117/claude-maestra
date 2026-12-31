# Paquetes opcionales

Se instalan en el proyecto que los necesita. Así no gastan contexto en los demás.

| Paquete | Trae | Necesita |
| --- | --- | --- |
| `3d` | img2threejs, threejs-skills, gsap-skills | Node |
| `blender` | mcp-for-blender | Blender, uv. Ejecuta Python en el equipo |
| `experimental` | sculta | Node. Proyecto muy nuevo de autor anónimo |
| `video` | hyperframes, remotion, earshot | Node, ffmpeg, Python para earshot |
| `juegos` | gamedev-unity, gamedev-godot, godogen | El motor correspondiente |
| `backend` | supabase (skills oficiales) | Proyecto con Supabase |
| `pagos` | mercadopago (plugin oficial) | Python 3 y cuenta de Mercado Pago |
| `negocio` | seo, marketing | Python para algunas auditorías |
| `movil` | expo | Node, cuenta de Expo para EAS |

Con el repo clonado:

```
bash scripts/instalar.sh --paquete 3d
bash scripts/instalar.sh --paquete juegos --motor godot
```

Sin clonarlo, plugin por plugin:

```
claude plugin install threejs-skills@claude-maestra --scope project
```

Notas:

- `mercadopago` revisa con un script local cada lectura y edición para que no se escapen claves, y se conecta a `mcp.mercadopago.com`. Instálalo solo en la tienda que lo usa.
- `img2threejs` puede usar un generador de pago (Tripo). Para trabajar gratis pide la ruta `procedural-generic`.
- `godogen` usa servicios de pago para generar algunos recursos.
- Remotion tiene licencia propia: gratis para personas y equipos pequeños, de pago para empresas. Revísala antes de vender un trabajo.
- `earshot` necesita su programa aparte: `pip install "earshot @ git+https://github.com/Leonxlnx/earshot"`. El paquete `earshot` de PyPI es otro proyecto.
- `seo` es el más pesado: unos 3,600 tokens fijos por sesión.
