"""Clip 3D rápido con Blender (EEVEE, sin interfaz): torre de monedas que crece, fondo transparente para montarla en Remotion.

V10-01, toma 7: la pila pasa de $7.400 a $12.400 → la torre crece de 15 a 25 monedas (cada moneda ≈ $500), con rebote al caer cada una.
Todo sale del número de cuadro (determinista). Vertical 1080×1920, 30 fps, 90 cuadros (3 s).
Uso: python torre_monedas.py <carpeta_salida> [--rapido]   (con bpy instalado: pip install bpy, Python 3.11)
"""
import math
import os
import sys
import time

import bpy

SAL = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "torre")
RAPIDO = "--rapido" in sys.argv
CUADROS, FPS = 90, 30
DESDE, HASTA = 15, 25  # monedas al principio y al final

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"  # EEVEE (Next) en Blender 4.2+
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = 50 if RAPIDO else 100
sc.render.fps = FPS
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.frame_start, sc.frame_end = 1, CUADROS
try:
    sc.eevee.taa_render_samples = 16 if RAPIDO else 32
except Exception:
    pass
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Punchy"
except Exception:
    pass

# materiales: oro de moneda (ámbar de la marca) y canto un poco más oscuro
def mat(nombre, color, metal, rug):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rug
    return m

ORO = mat("oro", (1.0, 0.70, 0.18), 0.85, 0.32)
CANTO = mat("canto", (0.72, 0.42, 0.06), 1.0, 0.35)

ALTO, RADIO = 0.15, 0.8
monedas = []
for i in range(HASTA):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=RADIO, depth=ALTO, location=(0, 0, 0))
    o = bpy.context.object
    o.data.materials.append(ORO)
    o.data.materials.append(CANTO)
    for p in o.data.polygons:  # tapas oro, canto más oscuro
        p.material_index = 0 if abs(p.normal.z) > 0.5 else 1
    bpy.ops.object.shade_smooth()
    bev = o.modifiers.new("bisel", "BEVEL")
    bev.width, bev.segments = 0.025, 3
    monedas.append(o)

# luces: llave cálida, relleno frío y contraluz para el brillo del canto
def luz(nombre, tipo, energia, pos, rot, color):
    l = bpy.data.lights.new(nombre, tipo)
    l.energy, l.color = energia, color
    if tipo == "AREA":
        l.size = 4
    o = bpy.data.objects.new(nombre, l)
    o.location, o.rotation_euler = pos, [math.radians(a) for a in rot]
    sc.collection.objects.link(o)

luz("llave", "AREA", 1400, (4, -4, 6), (50, 0, 45), (1.0, 0.92, 0.8))
luz("arriba", "AREA", 900, (0, 0, 9), (0, 0, 0), (1.0, 0.95, 0.85))
luz("relleno", "AREA", 300, (-5, -2, 3), (70, 0, -60), (0.7, 0.85, 1.0))
luz("contra", "AREA", 700, (0, 5, 5), (-40, 0, 180), (1.0, 0.85, 0.6))
w = bpy.data.worlds.new("mundo")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.6, 0.55, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.6

cam_d = bpy.data.cameras.new("cam")
cam_d.lens = 50
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
mira = bpy.data.objects.new("mira", None)
sc.collection.objects.link(mira)
tr = cam.constraints.new("TRACK_TO")
tr.target, tr.track_axis, tr.up_axis = mira, "TRACK_NEGATIVE_Z", "UP_Y"


def suave(k):
    k = max(0.0, min(1.0, k))
    return k * k * (3 - 2 * k)


for f in range(1, CUADROS + 1):
    t = (f - 1) / FPS
    # cuántas monedas hay: 15 al principio, llegan de a una hasta 25 entre 0,3 s y 2,4 s
    for i, o in enumerate(monedas):
        base_z = i * ALTO
        if i < DESDE:
            z = base_z
            vis = True
        else:
            llega = 0.3 + (i - DESDE) * (2.1 / (HASTA - DESDE))
            d = t - llega
            vis = d > -0.35
            if d < 0:
                z = base_z + (-d) * 9.0  # cae desde arriba
            else:
                z = base_z + abs(math.sin(d * 22)) * math.exp(-d * 9) * 0.12  # rebote
        o.location = (math.sin(i * 1.7) * 0.025, math.cos(i * 2.3) * 0.025, z)
        o.rotation_euler = (0, 0, i * 0.37 + t * 0.4)
        o.hide_render = not vis
        o.keyframe_insert("location", frame=f)
        o.keyframe_insert("rotation_euler", frame=f)
        o.keyframe_insert("hide_render", frame=f)
    # cámara: sube con la torre y gira despacio alrededor
    alto = (DESDE + (HASTA - DESDE) * suave((t - 0.3) / 2.1)) * ALTO
    ang = -0.6 + t * 0.25
    cam.location = (math.sin(ang) * 5.2, -math.cos(ang) * 5.2, alto * 0.7 + 1.2)
    mira.location = (0, 0, alto * 0.55)
    cam.keyframe_insert("location", frame=f)
    mira.keyframe_insert("location", frame=f)

os.makedirs(SAL, exist_ok=True)
sc.render.filepath = os.path.join(SAL, "c")
t0 = time.time()
bpy.ops.render.render(animation=True)
print(f"RENDER: {CUADROS} cuadros en {time.time() - t0:.1f} s ({'rápido' if RAPIDO else 'final'})")
