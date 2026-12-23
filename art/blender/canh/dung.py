"""Dựng cả căn phòng và Nguyệt trong Blender, đúng kích thước thật, lưu nha_nguyet.blend rồi (nếu cần) xuất ảnh.

  "E:/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P art/blender/canh/dung.py -- [--tha] [--anh <thư mục>] [--may mat|ban|ben|tren] [--dat 1]

--tha: thả lại áo choàng, tay áo (mô phỏng vải), ghi vai.npz; không có cờ này thì dùng vai.npz sẵn. 1 đơn vị Blender = 1 m."""
import argparse
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import nguyet
import phong
from khoi import SAN, hop, ong

ap = argparse.ArgumentParser()
ap.add_argument("--tha", action="store_true")
ap.add_argument("--anh", default="")
ap.add_argument("--may", default="mat")
ap.add_argument("--dat", type=int, default=0, help="1: đất sét xám để soi khối")
ap.add_argument("--mau", type=int, default=96)
ap.add_argument("--co", type=float, default=2.0, help="phóng khung 640×360")
ap.add_argument("--dang", default="nghi")
ap.add_argument("--luot", default="", help="xuất các lượt số liệu cho ep_pixel.py vào thư mục này")
ap.add_argument("--hien", default="", help="chỉ các nhóm này hiện trước máy quay (nhóm khác vẫn đổ bóng)")
ap.add_argument("--vung", default="0,0,640,360", help="x0,y0,x1,y1 của khung 640×360 (được phép vượt ra ngoài khung): chỉ vẽ vùng này")
ap.add_argument("--ban", type=float, default=67.5, help="chiều sâu mặt bàn (cm); màn dọc dùng 78.75")
ap.add_argument("--bo", default="", help="bỏ hẳn các nhóm này khỏi cảnh, kể cả bóng")
ap.add_argument("--cu", default="0,0,0", help="Bấc: quay đầu, nghiêng đầu (độ), nhắm mắt 0|1")
arg = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = "METRIC"

# màu gốc (sRGB), độ nhám, ánh kim, độ tự sáng
VL = {
    "vach": ("#5a5470", .95), "go_cua": ("#4a2a33", .7), "go_ke": ("#412733", .75), "hau_ke": ("#1f1825", .9), "san": ("#3b2836", .6), "toi": ("#0e0a12", 1),
    "bia_do": ("#5d2c36", .7), "bia_kem": ("#9a8478", .8), "bia_nau": ("#6e4a42", .75), "bia_xanh": ("#3d4666", .75), "bia_tim": ("#4e3a5c", .75),
    "chi_vang": ("#a87b46", .5, .5), "giay_cu": ("#a8917f", .9), "giay_toi": ("#6b5450", .9), "giay": ("#c8b09a", .9), "gom": ("#8e8496", .55), "sen_kho": ("#5e4238", .9), "lo_sen": ("#2b1b1e", 1),
    "dong": ("#a8703f", .38, .75), "vang": ("#d29a45", .35, .7), "sap": ("#e2b58a", .6), "lua": ("#ffb04a", 1, 0, 9.0), "tim_lua": ("#fff0b8", 1, 0, 16.0),
    "man": ("#2a2230", .95), "khan": ("#2a1b2e", .95), "go_ban": ("#51303a", .6), "dat_nung": ("#6a4438", .5), "tra": ("#7a4a22", .1), "go_ghe": ("#4c2c2b", .6),
    "troi": ("#8fa4c8", 1, 0, .8), "nui_0": ("#7f93b8", 1, 0, .8), "nui_1": ("#667ba2", 1, 0, .8), "nui_2": ("#50638a", 1, 0, .8), "nui_3": ("#3a4a6c", 1, 0, .8), "trang": ("#f4f2ff", 1, 0, 3.2),
    "da": ("#b07a72", .55), "da_tay": ("#b07a72", .55), "mong": ("#8f86c8", .3), "mat": ("#c9bfd6", .12), "toc": ("#a7a2c6", .5), "toc_toi": ("#584a63", .7), "ke_mat": ("#241627", .7),
    "lua_ao": ("#aaa3bd", .62), "dai": ("#6a2c40", .6), "cho_choang": ("#3a2d44", .85),
    "long_cu": ("#3b3040", .9), "uc_cu": ("#4e4152", .9), "canh_cu": ("#322738", .85), "mat_cu": ("#a9a4bb", .9), "ho_phach": ("#e2a33c", .15, 0, .25),
}
tuyen = lambda h: [((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)]
MATS = {}


def vat_lieu(ten):
    if ten in MATS:
        return MATS[ten]
    mau, nham, *r = VL[ten]
    kim, sang = (list(r) + [0, 0])[:2]
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    m.pass_index = list(VL).index(ten) + 1
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    c = (*tuyen(mau), 1)
    b.inputs["Base Color"].default_value = c
    m.diffuse_color = c
    b.inputs["Roughness"].default_value = nham
    b.inputs["Metallic"].default_value = kim
    b.inputs["Specular IOR Level"].default_value = 0.25 if nham > .5 else .5
    if sang:
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = sang
    if ten in ("da", "mat") or ten.startswith(("nui", "troi")):
        a = nt.nodes.new("ShaderNodeAttribute")
        a.attribute_name = "mau"
        nt.links.new(a.outputs["Color"], b.inputs["Emission Color" if sang else "Base Color"])
        if sang:
            b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    if ten in ("da", "da_tay"):
        b.inputs["Subsurface Weight"].default_value = 0.12
        b.inputs["Subsurface Radius"].default_value = (0.012, 0.005, 0.003)
    if ten == "khan":
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = anh_khan()
        t.interpolation = "Closest"
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if ten == "tim_lua":
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*tuyen("#ffdf90"), 1)
    a = nt.nodes.new("ShaderNodeOutputAOV")                          # màu gốc và nếp vải cho ep_pixel.py
    a.aov_name = "goc"
    src = b.inputs["Emission Color" if sang else "Base Color"]
    if src.is_linked:
        nt.links.new(src.links[0].from_socket, a.inputs["Color"])
    else:
        a.inputs["Color"].default_value = src.default_value
    a = nt.nodes.new("ShaderNodeOutputAOV")
    a.aov_name = "nep"
    if ten == "lua_ao":
        t = nt.nodes.new("ShaderNodeAttribute")
        t.attribute_name = "nep"
        nt.links.new(t.outputs["Fac"], a.inputs["Value"])
    else:
        a.inputs["Value"].default_value = 1
    MATS[ten] = m
    return m


def anh_khan():
    """hoạ tiết khăn trải bàn đang dùng trên web, nửa trái soi gương từ nửa phải vì ở đó sổ và bút được vẽ dính vào khăn"""
    im = bpy.data.images.load(os.path.join(HERE, "../../../public/assets/table/tabletop.png"))
    w, h = im.size
    a = np.empty(w * h * 4, np.float32)
    im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)
    a[:, : w // 2] = a[:, w // 2:][:, ::-1]
    n = bpy.data.images.new("khan_sach", w, h)
    n.pixels.foreach_set(a.ravel())
    n.pack()
    bpy.data.images.remove(im)
    return n


BO = {}


def bo(ten):
    if ten not in BO:
        BO[ten] = bpy.data.collections.new(ten)
        sc.collection.children.link(BO[ten])
    return BO[ten]


def them(o, nhom):
    me = bpy.data.meshes.new(o["ten"])
    me.from_pydata((o["V"] * 0.01).tolist(), [], o["F"])
    me.polygons.foreach_set("use_smooth", [bool(o["smooth"])] * len(me.polygons))
    if "mau" in o:
        at = me.attributes.new("mau", "FLOAT_COLOR", "POINT")
        q = np.where(o["mau"] <= .04045, o["mau"] / 12.92, ((o["mau"] + .055) / 1.055) ** 2.4)
        at.data.foreach_set("color", np.column_stack([q, np.ones(len(q))]).astype(np.float32).ravel())
    if "nep" in o:
        me.attributes.new("nep", "FLOAT", "POINT").data.foreach_set("value", np.asarray(o["nep"], np.float32))
    if "uv" in o:
        uv = me.uv_layers.new(name="uv")
        for lp in me.loops:
            uv.data[lp.index].uv = o["uv"][lp.vertex_index]
    me.materials.append(vat_lieu(o["mat"]))
    ob = bpy.data.objects.new(o["ten"], me)
    bo(nhom).objects.link(ob)
    if o.get("bevel"):
        m = ob.modifiers.new("vat_canh", "BEVEL")
        m.width, m.segments, m.limit_method = o["bevel"] * .01, 2, "ANGLE"
    if o.get("day"):
        m = ob.modifiers.new("be_day", "SOLIDIFY")
        m.thickness, m.offset = o["day"] * .01, -1
    if o["mat"].startswith(("nui", "troi", "trang")):
        ob.visible_shadow = ob.visible_diffuse = False
    return ob


# ---------------------------------------------------------------- vật
phong.BAN = (phong.BAN[0], arg.ban)
t0 = time.time()
p, lua_phong = phong.phong()
for o in p:
    them(o, "Phong")
for o in phong.man(-1) + phong.man(1):
    them(o, "Man")
do, lua_ban = phong.chan_nen()
for o in phong.ban():
    them(o, "Ban")
for o in phong.am() + phong.so_tay() + do:
    them(o, "DoTrenBan")
for o in phong.ghe():
    them(o, "Ghe")
nguoi, than = nguyet.nguoi()
tay, xuong = nguyet.tay(arg.dang)
for o in nguoi + nguyet.toc(than) + nguyet.mu():
    them(o, "Nguyet")
for o in tay:
    them(o, "Tay")
q = [float(a) for a in arg.cu.split(",")]
for o in nguyet.cu(q[0], q[1], bool(q[2])):
    them(o, "Bac")

# ---------------------------------------------------------------- vải
KHO = os.path.join(HERE, "vai.npz")
kho = dict(np.load(KHO)) if os.path.exists(KHO) else {}


def chan(ob, day=0.004):
    m = ob.modifiers.new("chan", "COLLISION")
    ob.collision.thickness_outer = day
    ob.collision.thickness_inner = 0.02
    ob.collision.cloth_friction = 12


def tha_vai(o, khung, cung, day, tu_cham=False):
    ob = them(dict(o, day=0), "Chan")
    g = ob.vertex_groups.new(name="ghim")
    for i in np.nonzero(o["ghim"] > 0)[0]:
        g.add([int(i)], float(o["ghim"][i]), "REPLACE")
    m = ob.modifiers.new("vai", "CLOTH")
    s = m.settings
    s.quality, s.mass, s.air_damping = 6, .22, 1.5
    s.tension_stiffness = s.compression_stiffness = 18
    s.shear_stiffness, s.bending_stiffness = 6, cung
    s.vertex_group_mass = "ghim"
    c = m.collision_settings
    c.collision_quality, c.distance_min = 2, day
    c.use_self_collision, c.self_distance_min = tu_cham, day * .8
    m.point_cache.frame_start, m.point_cache.frame_end = 1, khung
    sc.frame_start, sc.frame_end = 1, khung
    for f in range(1, khung + 1):
        sc.frame_set(f)
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    V = np.array([v.co for v in ev.data.vertices]) * 100
    bpy.data.objects.remove(ob)
    sc.frame_set(1)
    return V


def khoa(o):
    """vải rơi lại theo từng dáng tay; tay đang nghỉ thì giữ nguyên tay áo của dáng nghỉ"""
    yen = o["ten"].startswith("tay_ao") and nguyet.dang_cua(arg.dang)[o["ten"][7:]] is nguyet.DANG["nghi"][o["ten"][7:]]
    return o["ten"] + "_" + ("nghi" if yen else arg.dang)


vai = nguyet.tay_ao(xuong) + nguyet.ao_choang()
if arg.tha:
    kho = {}
if any(khoa(o) not in kho for o in vai):
    cot = []
    for ben, (v, k, c) in xuong.items():
        for a, b, r0, r1 in ((v, k, 5.0, 4.4), (k, c, 4.3, 2.9)):
            cot.append(them(ong("chan_tay", "toi", [a, a * .5 + b * .5, b], [r0, (r0 + r1) / 2, r1], 14), "Chan"))
    cot.append(them(hop("chan_ban", "toi", (-61.5, 61.5), (-69, 1.5), (-4.5, 0.0), 0), "Chan"))
    cot += [them(nguyet.nguoi_tho(than), "Chan"), bpy.data.objects["vanh_ghe"]]
    for ob in cot:
        chan(ob)
    for o in vai:
        if khoa(o) not in kho:
            lua = o["ten"].startswith("tay_ao")
            V = tha_vai(o, 36 if lua else 70, .06 if lua else .5, .0035 if lua else .006)
            kho[khoa(o)] = V.astype(np.float32)
            print("VAI", o["ten"], V.min(0).round(1), V.max(0).round(1), round(time.time() - t0, 1), "s", flush=True)
        chan(them(dict(o, V=kho[khoa(o)].astype(float), day=0), "Chan"))
    np.savez_compressed(KHO, **kho)
    for ob in list(bo("Chan").objects):
        bpy.data.objects.remove(ob)
    for ob in bpy.data.objects:
        for m in [m for m in ob.modifiers if m.type == "COLLISION"]:
            ob.modifiers.remove(m)
for o in vai:
    V = kho[khoa(o)].astype(float)
    if o["ten"].startswith("tay_ao"):
        V, o["nep"] = nguyet.xep_nep(o["ten"], V)
    else:
        G = V.reshape(-1, nguyet.COT[o["ten"]], 3)                    # gỡ chỗ rối ở mép vạt
        for _ in range(3):
            G[1:-1] = (G[:-2] + 2 * G[1:-1] + G[2:]) / 4
            G[:, 1:-1] = (G[:, :-2] + 2 * G[:, 1:-1] + G[:, 2:]) / 4
        V = nguyet.nep_choang(o["ten"], G).reshape(-1, 3)
    nhom = "Tay" if o["ten"].startswith("tay_ao") else "Nguyet"
    ob = them(dict(o, V=V, day=0), nhom)
    m = ob.modifiers.new("muot", "SUBSURF")
    m.levels = m.render_levels = 1
    m = ob.modifiers.new("be_day", "SOLIDIFY")
    m.thickness, m.offset = o["day"] * .01, 1
    if o.get("vien"):                                               # nẹp vàng theo mép vạt và gấu
        nt = nguyet.COT[o["ten"]]
        G = V.reshape(-1, nt, 3)
        dau = 2
        mep = np.vstack([G[dau:, 1], G[-1, 2:-2], G[dau:, -2][::-1]])
        mep += nguyet.unit_rows(mep - np.array([0, 22, mep[:, 2].mean()]) * [1, 1, 0] - np.array([0, 0, 1]) * mep[:, 2:3]) * .35
        for _ in range(4):
            mep[1:-1] = (mep[:-2] + 2 * mep[1:-1] + mep[2:]) / 4
        them(ong("nep_" + o["ten"], "vang", mep, .32, 6), nhom)

# ---------------------------------------------------------------- đèn
DEN = bo("Den")


def den(ten, kieu, W, mau, at, co=None, nham=None, nhom=""):
    l = bpy.data.lights.new(ten, kieu)
    l.energy, l.color = W, tuyen(mau)
    ob = bpy.data.objects.new(ten, l)
    ob.location = Vector(at) * .01
    if nham is not None:
        ob.rotation_euler = (Vector(at) - Vector(nham)).to_track_quat("Z", "Y").to_euler()
    if kieu == "AREA":
        l.size = co * .01
    elif kieu == "POINT":
        l.shadow_soft_size = (co or 1.5) * .01
    elif kieu == "SUN":
        l.angle = math.radians(co)
    DEN.objects.link(ob)
    ob.lightgroup = nhom
    return ob


den("trang_roi", "SUN", 3.2, "#a9bdf0", (-75, 200, 150), 2.5, (0, 0, 0), "trang")
den("troi_hat", "AREA", 22, "#8ea6dc", (0, 139, 74), 175, (0, -60, 20), "trang")
for i, q in enumerate(lua_ban):
    den(f"nen_ban_{i}", "POINT", 8.5, "#ff9d4d", q, 1.6, nhom="nen")
for i, q in enumerate(lua_phong):
    den(f"nen_buc_{i}", "POINT", 2.6, "#ff9445", q, 1.4, nhom="nen")
for k in (-1, 1):                                                       # ánh sáng hắt lên hai kệ, để đồ trên kệ đọc được
    den(f"den_ke_{k}", "AREA", 9, "#d8a99a", (k * 120, 20, 95), 60, (k * 166, 130, 20), "nen_diu")
den("den_chinh", "AREA", 13, "#f0d2c6", (-70, -190, 120), 70, (0, 5, 38), "nen_diu")
den("den_bu", "AREA", 15, "#8d86c4", (60, -260, 150), 200, (0, 60, 20), "nen_diu")
sc.world = bpy.data.worlds.new("dem")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (*tuyen("#2a2a52"), 1)
sc.world.node_tree.nodes["Background"].inputs[1].default_value = .05
sc.world.lightgroup = "nen_diu"

# ---------------------------------------------------------------- máy quay
MAY = bo("May")
VX0, VY0, VX1, VY1 = map(int, arg.vung.split(","))
RONG, DOC = VX1 - VX0, VY1 - VY0


def may(ten, at, R, f, cx, cy):
    W, H, cx, cy = RONG, DOC, cx - VX0, cy - VY0
    c = bpy.data.cameras.new(ten)
    c.sensor_fit = "VERTICAL"
    c.angle = 2 * math.atan(H / 2 / f)
    c.shift_x, c.shift_y = (W / 2 - cx) / H, (cy - H / 2) / H
    c.clip_start, c.clip_end = .05, 60
    ob = bpy.data.objects.new(ten, c)
    ob.matrix_world = Matrix([[*R[i], at[i] * .01] for i in range(3)] + [[0, 0, 0, 1]])
    if ten == "may_mat_ban":
        c.clip_start = 1.2                                             # nhìn xuyên trần nhà
    MAY.objects.link(ob)
    return ob


ngang = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)           # nhìn thẳng về +y
MAYS = {
    # góc mặt Nguyệt: mắt khách ngồi trước bàn, cao hơn mặt bàn 64 cm; ống kính dời xuống nên mọi đường đứng vẫn đứng
    "mat": may("may_mat_nguyet", (0, -200, 64), ngang, 500, 320, 88),
    # góc mặt bàn: nhìn thẳng từ trên xuống
    "ban": may("may_mat_ban", (0, -33.75, 300), np.eye(3), 640 / 120 * 300, 320, 180),
}


def nhin(at, toi):
    b = np.array(at, float) - toi
    b /= np.linalg.norm(b)
    r = np.cross((0, 0, 1), b)
    r /= np.linalg.norm(r)
    return np.stack([r, np.cross(b, r), b], 1)


MAYS["ben"] = may("may_ben_hong", (-235, -10, 40), nhin((-235, -10, 40), (0, 0, 5)), 420, 320, 180)
MAYS["tren"] = may("may_bao_quat", (-215, -300, 190), nhin((-215, -300, 190), (10, 10, 5)), 520, 320, 180)
sc.camera = MAYS["mat"]

sc.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for d in pr.devices:
    d.use = d.type == "OPTIX"
sc.cycles.device = "GPU"
sc.cycles.samples = arg.mau
sc.cycles.use_denoising = True
sc.cycles.max_bounces, sc.cycles.diffuse_bounces, sc.cycles.glossy_bounces, sc.cycles.transmission_bounces = 4, 3, 2, 0
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = RONG, DOC, int(100 * arg.co)
sc.view_settings.view_transform = "Standard"
sc.render.film_transparent = False
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "nha_nguyet.blend"), compress=True)
bak = os.path.join(HERE, "nha_nguyet.blend1")
if os.path.exists(bak):
    os.remove(bak)
print("DUNG", round(time.time() - t0, 1), "s", len(bpy.data.objects), "vat", flush=True)

for n in filter(None, arg.bo.split(",")):
    for ob in list(BO[n].objects):
        bpy.data.objects.remove(ob)
if arg.hien:
    for n, c in BO.items():
        for ob in c.objects:
            if n not in arg.hien.split(","):
                ob.visible_camera = False

if arg.luot:
    os.makedirs(arg.luot, exist_ok=True)
    vl = sc.view_layers[0]
    vl.use_pass_normal = vl.use_pass_z = vl.use_pass_material_index = vl.use_pass_object_index = True
    for n in ("trang", "nen", "nen_diu"):
        vl.lightgroups.add(name=n)
    for n, k in (("goc", "COLOR"), ("nep", "VALUE")):
        q = vl.aovs.add()
        q.name, q.type = n, k
    for i, ob in enumerate(o for o in bpy.data.objects if o.type == "MESH"):
        ob.pass_index = i + 1
    sc.cycles.use_denoising = False
    sc.render.image_settings.file_format = "OPEN_EXR"
    nt = bpy.data.node_groups.new("ghep", "CompositorNodeTree")
    sc.compositing_node_group = nt
    rl = nt.nodes.new("CompositorNodeRLayers")
    fo = nt.nodes.new("CompositorNodeOutputFile")
    print("LOP", [s.name for s in rl.outputs if s.enabled], flush=True)
    LAY = {"trang": "Combined_trang", "nen": "Combined_nen", "diu": "Combined_nen_diu", "goc": "goc", "nep": "nep", "z": "Depth", "phap": "Normal", "vl": "Material Index", "vat": "Object Index"}
    fo.directory, fo.file_name = arg.luot, ""
    fo.format.media_type = "IMAGE"
    fo.format.file_format, fo.format.color_depth = "OPEN_EXR", "32"
    co = {s.name: s for s in rl.outputs}
    for n, k in LAY.items():
        s_ = co.get(k) or co.get(k.replace("Combined_", "")) or co.get(k.replace("Material Index", "IndexMA").replace("Object Index", "IndexOB"))
        kieu = {"RGBA": "RGBA", "VALUE": "FLOAT", "VECTOR": "VECTOR"}[s_.type]
        fo.file_output_items.new(kieu, n)
        nt.links.new(s_, fo.inputs[n])
    sc.camera = MAYS[arg.may]
    bpy.ops.render.render()
    import glob
    for n in LAY:
        f = sorted(glob.glob(os.path.join(arg.luot, n + "*.exr")))[-1]
        im = bpy.data.images.load(f)
        a = np.empty(len(im.pixels), np.float32)
        im.pixels.foreach_get(a)
        a = a.reshape(im.size[1], im.size[0], -1)[::-1]
        a = a[..., :3] if n in ("trang", "nen", "diu", "goc", "phap") else a[..., 0]
        np.save(os.path.join(arg.luot, n + ".npy"), a.astype(np.float32 if n in ("z", "vat") else np.float16))
        os.remove(f)
    import json
    from bpy_extras.object_utils import world_to_camera_view as wc

    def chieu(q):
        v = wc(sc, sc.camera, Vector(np.asarray(q, float) * .01))
        return [round(v.x * RONG + VX0, 2), round((1 - v.y) * DOC + VY0, 2)]

    dau = lambda q: chieu(nguyet.vao_canh(np.array([q], float), 1)[0])
    moc = dict(vung=[VX0, VY0], ml=dau(nguyet.MAT[-1] + [0, -1.6, 0]), mr=dau(nguyet.MAT[1] + [0, -1.6, 0]), mui=dau((0, -15.6, 149.7)), mieng=dau((0, -15.4, 147.4)),
               lua_ban=[chieu(q) for q in lua_ban], lua_phong=[chieu(q) for q in lua_phong])
    json.dump(dict(moc=moc, vl=list(VL), vat={ob.pass_index: ob.name for ob in bpy.data.objects if ob.type == "MESH"}), open(os.path.join(arg.luot, "ten.json"), "w"))
    print("LUOT", round(time.time() - t0, 1), "s", flush=True)

if arg.anh:
    os.makedirs(arg.anh, exist_ok=True)
    if arg.dat:
        m = bpy.data.materials.new("dat_set")
        m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.52, .5, .48, 1)
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .9
        for ob in bpy.data.objects:
            if ob.type == "MESH" and not ob.name.startswith(("lua", "tim_lua", "troi", "nui", "trang.", "trang")):
                ob.data.materials.clear()
                ob.data.materials.append(m)
        den("soi", "AREA", 60, "#ffffff", (-180, -260, 230), 200, (0, 0, 10))
    for q in arg.may.split(","):
        sc.camera = MAYS[q]
        sc.render.filepath = os.path.join(arg.anh, f"{q}{'_dat' if arg.dat else ''}.png")
        bpy.ops.render.render(write_still=True)
        print("ANH", q, round(time.time() - t0, 1), "s", flush=True)
