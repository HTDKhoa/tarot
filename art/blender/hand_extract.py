"""Lấy cẳng tay và bàn tay trái từ "GEO-body_female_realistic" (Blender Human Base Meshes, CC0, tác giả Dan Ulrich), đặt khớp theo
ranh giới các đốt, tính trọng số da rồi ghi hand_left.npz cho hand_rig.py dùng.

  blender -b --factory-startup --disable-autoexec <human_base_meshes_bundle.blend> -P art/blender/hand_extract.py -- <hand_left.npz>

Hệ trục của bàn tay (đơn vị cm): gốc ở cổ tay, X theo hướng ngón, Z phía mu bàn tay, ngón cái ở phía -Y."""
import sys

import bpy
import numpy as np
from mathutils import Vector

OUT = sys.argv[-1]
src = bpy.data.objects["GEO-body_female_realistic"]
me = src.data
co = np.empty(len(me.vertices) * 3)
me.vertices.foreach_get("co", co)
co = co.reshape(-1, 3) * 100
fs = np.empty(len(me.polygons), dtype=np.int32)
me.attributes[".sculpt_face_set"].data.foreach_get("value", fs)
polys = [list(p.vertices) for p in me.polygons]
# mã đốt: ngón út 64.., áp út 68.., giữa 72.., trỏ 76.., cái 80.. (gốc, giữa, đầu, móng)
FING = {"thumb": 80, "index": 76, "middle": 72, "ring": 68, "pinky": 64}


def verts_of(*sets):
    return {v for f, p in zip(fs, polys) if f in sets for v in p}


def ring(a, b):
    """tâm đường ranh giữa hai nhóm đốt"""
    r = sorted(verts_of(*a) & verts_of(*b))
    return co[r].mean(0)


rest = set(int(k) for k in np.unique(fs)) - {k + i for k in FING.values() for i in range(4)}
J = {}
for name, k in FING.items():
    web = ring((k,), rest)
    pip = ring((k,), (k + 1,))
    dip = ring((k + 1,), (k + 2,))
    pts = co[sorted(verts_of(k + 2, k + 3))]
    d = dip - pip
    d /= np.linalg.norm(d)
    tip = dip + d * ((pts - dip) @ d).max()
    J[name] = [web, pip, dip, tip]
    print(name, "dot", [round(float(np.linalg.norm(b - a)), 2) for a, b in zip(J[name], J[name][1:])])

mid = J["middle"]
# hệ trục: X từ cổ tay tới khớp ngón giữa; Z là pháp tuyến mu bàn tay (hướng các móng)
nail = []
for name in ("index", "middle", "ring"):
    k = FING[name] + 3
    for f, p in zip(fs, polys):
        if f == k:
            a, b, c = co[p[0]], co[p[1]], co[p[2]]
            n = np.cross(b - a, c - a)
            nail.append(n / np.linalg.norm(n))
zdir = np.mean(nail, 0)
knuck = {n: J[n][0] - (J[n][1] - J[n][0]) / np.linalg.norm(J[n][1] - J[n][0]) * (1.7 if n != "pinky" else 1.4) for n in FING if n != "thumb"}
elbow_side = co[(co[:, 0] > 26) & (co[:, 2] > 98) & (co[:, 2] < 102)].mean(0)
x0 = knuck["middle"] - elbow_side
x0 /= np.linalg.norm(x0)
wrist = knuck["middle"] - x0 * 8.6
# cổ tay nằm giữa thiết diện cẳng tay
sec = co[(co[:, 0] > 26) & (np.abs((co - wrist) @ x0) < 0.8)]
print("thiet dien co tay", len(sec), sec.min(0).round(2), sec.max(0).round(2))
wrist = sec.mean(0)
X = knuck["middle"] - wrist
X /= np.linalg.norm(X)
Z = zdir - (zdir @ X) * X
Z /= np.linalg.norm(Z)
Y = np.cross(Z, X)
R = np.stack([X, Y, Z])                     # hàng: trục mới

keep = [i for i, p in enumerate(polys) if all(co[v][0] > 26 and (co[v] - wrist) @ X > -21 for v in p)]
used = sorted({v for i in keep for v in polys[i]})
idx = {v: i for i, v in enumerate(used)}
V = (co[used] - wrist) @ R.T
F = np.array([[idx[v] for v in polys[i]] + ([-1] if len(polys[i]) == 3 else []) for i in keep])
FS = fs[keep]
loc = lambda p: (p - wrist) @ R.T
joints = {n: [loc(knuck[n])] + [loc(p) for p in J[n][1:]] for n in knuck}
t = [loc(p) for p in J["thumb"]]
print("ngon cai", [p.round(2) for p in t])
cmc = np.array([1.9, -1.9, -0.9])
joints["thumb"] = [cmc, t[1] if np.linalg.norm(t[1] - t[2]) > 2 else t[0], t[2], t[3]]
for n, p in joints.items():
    print(n, [q.round(2).tolist() for q in p])

# trọng số da: để Blender tính theo nhiệt (heat) trên lưới gốc
for o in list(bpy.data.objects):
    o.select_set(False) if o.name in bpy.context.view_layer.objects else None
sc = bpy.data.scenes.new("tay")
bpy.context.window.scene = sc
m2 = bpy.data.meshes.new("tay")
m2.from_pydata(V.tolist(), [], [[v for v in f if v >= 0] for f in F.tolist()])
ob = bpy.data.objects.new("tay", m2)
sc.collection.objects.link(ob)
arm = bpy.data.objects.new("xuong", bpy.data.armatures.new("xuong"))
sc.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
eb = arm.data.edit_bones


def bone(name, a, b, parent=None):
    e = eb.new(name)
    e.head, e.tail = Vector(a), Vector(b)
    if parent:
        e.parent = eb[parent]


bone("fore", (-20, 0, 0), (0, 0, 0))
for n, p in joints.items():
    if n == "thumb":
        continue
    bone(f"{n}_m", (0.6, p[0][1] * 0.45, 0), p[0], "fore")
for n, p in joints.items():
    par = f"{n}_m" if n != "thumb" else "fore"
    for i in range(3):
        bone(f"{n}_{i}", p[i], p[i + 1], par)
        par = f"{n}_{i}"
bpy.ops.object.mode_set(mode="OBJECT")
ob.select_set(True)
arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type="ARMATURE_AUTO")
names = [b.name for b in arm.data.bones]
W = np.zeros((len(V), len(names)))
gi = {g.index: names.index(g.name) for g in ob.vertex_groups}
for v in ob.data.vertices:
    for g in v.groups:
        W[v.index, gi[g.group]] = g.weight
print("diem khong trong so", int((W.sum(1) < 1e-4).sum()), "tong", W.sum(1).min().round(3), len(V), len(F))
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
np.savez_compressed(OUT, V=V, F=F, FS=FS, W=W, names=np.array(names), **{f"J_{n}": np.array(p) for n, p in joints.items()})
print("GHI", OUT, V.min(0).round(1), V.max(0).round(1))
