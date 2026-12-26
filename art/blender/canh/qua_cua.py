"""Khung hình dung cú máy từ hiên nhà qua cửa tới ghế khách, dựng trên nha_nguyet.blend (chỉ để soi tỉ lệ, không phải tranh lên web).

  blender -b art/blender/canh/nha_nguyet.blend -P art/blender/canh/qua_cua.py -- <thư mục ảnh>

Số đo (m): cửa rộng 1,13 cao 2,00 (22×39 px trong tranh ngôi nhà) ở y = -3,30, cách mép xa của bàn 3,3 m; ghế khách ở y = -2,00."""
import math
import sys

import bpy
from mathutils import Vector

RA = sys.argv[sys.argv.index("--") + 1]
CUA_Y, RONG, CAO, SAN = -3.30, 1.13, 2.00, -0.74
sc = bpy.context.scene


def mau(ten, c, sang=0.0):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1)
    b.inputs["Roughness"].default_value = .9
    if sang:
        b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (*c, 1), sang
    return m


def hop(ten, x, y, z, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(sum(x) / 2, sum(y) / 2, sum(z) / 2))
    o = bpy.context.object
    o.name, o.scale = ten, (x[1] - x[0], y[1] - y[0], z[1] - z[0])
    o.data.materials.append(m)


go, vien, hien = mau("vach_ngoai", (.10, .035, .03)), mau("khuon", (.20, .07, .04)), mau("hien", (.16, .06, .03))
y0, y1, dinh = CUA_Y - .12, CUA_Y, SAN + CAO
hop("vach_trai", (-4, -RONG / 2), (y0, y1), (SAN, 2), go)
hop("vach_phai", (RONG / 2, 4), (y0, y1), (SAN, 2), go)
hop("vach_tren", (-RONG / 2, RONG / 2), (y0, y1), (dinh, 2), go)
for s in (-1, 1):
    hop("khuon_dung", tuple(sorted((s * RONG / 2, s * (RONG / 2 + .10)))), (y0 - .04, y0), (SAN, dinh + .1), vien)
hop("khuon_tren", (-RONG / 2, RONG / 2), (y0 - .04, y0), (dinh, dinh + .1), vien)
hop("hien", (-4, 4), (y0 - 1.6, y0), (SAN - .1, SAN), hien)
for ten, at, w, c in (("den_hien", (.95, y0 - .5, .9), 14, (1, .5, .2)), ("den_phong", (0, -2.4, 1.6), 30, (1, .72, .5))):
    l = bpy.data.lights.new(ten, "POINT")
    l.energy, l.color, l.shadow_soft_size = w, c, .15
    o = bpy.data.objects.new(ten, l)
    o.location = at
    sc.collection.objects.link(o)

cam = bpy.data.cameras.new("di")
o = bpy.data.objects.new("di", cam)
sc.collection.objects.link(o)
o.rotation_euler = (math.pi / 2, 0, 0)
cam.sensor_fit, cam.clip_start, cam.clip_end = "VERTICAL", .05, 60
sc.camera = o
sc.cycles.samples = 24
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 640, 360, 100
# khung nghỉ trong nhà: tiêu cự 500 px trên 360 hàng, chân trời ở hàng 88; ngoài hiên nhìn thẳng (chân trời giữa khung)
for i, y in enumerate((-9.0, -7.0, -5.6, -4.7, -4.1, -3.7, -3.3, -2.8, -2.35, -2.0)):
    u = max(0, min(1, (y + 4.7) / 2.7))
    u = u * u * (3 - 2 * u)
    o.location = (0, y, .64 + .12 * (1 - u))
    cam.angle = 2 * math.atan(180 / 500)
    cam.shift_y = -(92 / 360) * u
    sc.render.filepath = f"{RA}/k{i}.png"
    bpy.ops.render.render(write_still=True)
