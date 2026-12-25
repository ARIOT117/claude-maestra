# Genera producto.glb (coche compacto de juguete, geometría propia) con Blender en modo background:
#   blender -b -P generar-producto.py -- producto.glb
import bpy, sys, math

out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "producto.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgba, metal=0.0, rough=0.5, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgba
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m

pintura = mat("Pintura", (0.75, 0.12, 0.10, 1), metal=0.6, rough=0.3)
vidrio = mat("Vidrio", (0.55, 0.7, 0.8, 1), rough=0.05, alpha=0.35)
goma = mat("Goma", (0.03, 0.03, 0.03, 1), rough=0.9)
llanta = mat("Llanta", (0.7, 0.7, 0.72, 1), metal=1.0, rough=0.35)

def add(obj, name, m, bevel=0.0):
    obj.name = name
    obj.data.materials.append(m)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    if bevel:
        bpy.ops.object.modifier_add(type="BEVEL")
        obj.modifiers["Bevel"].width = bevel
        obj.modifiers["Bevel"].segments = 3
        bpy.ops.object.modifier_apply(modifier="Bevel")
    bpy.ops.object.shade_smooth()
    return obj

# Carrocería: eje X largo, Z arriba
bpy.ops.mesh.primitive_cube_add(location=(0, 0, 0.42))
c = bpy.context.object; c.scale = (1.9, 0.85, 0.28)
add(c, "Carroceria", pintura, 0.12)
bpy.ops.mesh.primitive_cube_add(location=(-0.1, 0, 0.82))
t = bpy.context.object; t.scale = (0.95, 0.7, 0.22)
add(t, "Techo", pintura, 0.12)
# Cristales: ligeramente más grandes que el techo, abajo de la línea del techo
bpy.ops.mesh.primitive_cube_add(location=(-0.1, 0, 0.8))
g = bpy.context.object; g.scale = (0.99, 0.72, 0.17)
add(g, "Cristales", vidrio, 0.08)

for i, (x, y) in enumerate([(1.15, 0.85), (1.15, -0.85), (-1.15, 0.85), (-1.15, -0.85)]):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.38, depth=0.3, location=(x, y, 0.38), rotation=(math.pi / 2, 0, 0))
    add(bpy.context.object, f"Rueda{i}", goma, 0.03)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.2, depth=0.32, location=(x, y, 0.38), rotation=(math.pi / 2, 0, 0))
    add(bpy.context.object, f"Llanta{i}", llanta)

bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True)

# Poster (opcional): solo se renderiza si se pasa un segundo argumento, p. ej. producto.webp
if len(sys.argv) > sys.argv.index("--") + 2:
    poster = sys.argv[sys.argv.index("--") + 2]
    # Misma órbita inicial del visor (40deg 72deg) y fondo #ecebe6 del escenario
    th, ph, r = math.radians(40), math.radians(72), 6.0
    bpy.ops.object.empty_add(location=(0, 0, 0.55))
    objetivo = bpy.context.object
    bpy.ops.object.camera_add(location=(r * math.sin(th) * math.sin(ph), -r * math.cos(th) * math.sin(ph), 0.55 + r * math.cos(ph)))
    cam = bpy.context.object
    t = cam.constraints.new("TRACK_TO"); t.target = objetivo; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"
    cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24
    cam.data.lens = 12 / math.tan(math.radians(22.5))  # fov vertical 45 grados, como model-viewer
    bpy.context.scene.camera = cam
    bpy.ops.object.light_add(type="SUN", location=(3, -3, 6))
    bpy.context.object.data.energy = 4
    bpy.context.object.rotation_euler = (math.radians(50), 0, math.radians(30))
    w = bpy.data.worlds.new("w"); w.use_nodes = True
    lin = lambda c: ((c / 255 + 0.055) / 1.055) ** 2.4
    w.node_tree.nodes["Background"].inputs[0].default_value = (lin(0xEC), lin(0xEB), lin(0xE6), 1)
    bpy.context.scene.world = w
    s = bpy.context.scene
    s.view_settings.view_transform = "Standard"  # el fondo sale exactamente #ecebe6
    s.render.engine = "CYCLES"; s.cycles.samples = 48; s.cycles.device = "CPU"
    s.render.resolution_x, s.render.resolution_y = 960, 720
    s.render.image_settings.file_format = "WEBP"
    s.render.image_settings.quality = 80
    s.render.filepath = poster
    bpy.ops.render.render(write_still=True)
