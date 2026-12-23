"""Lấy phần thân trên (đầu, cổ, ngực, vai) từ khối người nữ CC0 của Blender (Human Base Meshes, Dan Ulrich) ra body.npz, đơn vị cm.
Chạy một lần:

  "E:/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup --disable-autoexec <bundle.blend> -P art/blender/body_extract.py"""
import os

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
src = bpy.data.objects["GEO-body_female_realistic"]
src.hide_viewport = src.hide_render = False
for m in src.modifiers:
    if m.type == "MULTIRES":
        m.levels = m.render_levels = 2
q = src.copy()
bpy.context.scene.collection.objects.link(q)
q.hide_viewport = False
bpy.context.view_layer.update()
ev = q.evaluated_get(bpy.context.evaluated_depsgraph_get())
me = ev.to_mesh()
co = np.empty(len(me.vertices) * 3, np.float32)
me.vertices.foreach_get("co", co)
co = co.reshape(-1, 3) * 100
F = np.array([list(p.vertices) for p in me.polygons], np.int32)
ok = (co[:, 2] > 92) & (np.abs(co[:, 0]) < 19.5) & ~((co[:, 2] < 122) & (np.abs(co[:, 0]) > 15.6))
keep = ok[F].all(1)
F = F[keep]
use = np.unique(F)
idx = np.full(len(co), -1, np.int32)
idx[use] = np.arange(len(use))
out = dict(V=co[use].astype(np.float32), F=idx[F])
o0 = src.matrix_world.translation
for s in "LR":
    e = bpy.data.objects[f"GEO-body_female_realistic.eye.{s}"]
    ec = np.empty(len(e.data.vertices) * 3, np.float32)
    e.data.vertices.foreach_get("co", ec)
    ec = ec.reshape(-1, 3)
    w = np.array(e.matrix_world)
    ec = (ec @ w[:3, :3].T + w[:3, 3] - np.array(o0)) * 100
    out["mat_" + s] = np.array([*(ec.max(0) + ec.min(0)) / 2, *(ec.max(0) - ec.min(0)) / 2], np.float32)
    print("MAT", s, out["mat_" + s])
np.savez_compressed(os.path.join(HERE, "body.npz"), **out)
print("XONG", len(use), len(F))
