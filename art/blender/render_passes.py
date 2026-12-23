"""Chạy trong Blender: nhận một tệp cảnh (pickle do geo.py ghi, chỉ toàn lưới điểm đã tạo dáng) và ra năm lượt số liệu mỗi khung.

  "E:/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P art/blender/render_passes.py -- <canh.pkl> <thư mục ra>

Không tô màu ở đây. Mỗi điểm ảnh chia SS×SS, không khử răng cưa: code (hai toạ độ trên vật và mã vật), normal, pos, ao (chỗ
khuất), sun (nắng chính có bóng đổ). paint.py lấy các lượt ấy ép về bảng màu của Nguyệt."""
import math
import os
import pickle
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

SRC, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
job = pickle.load(open(SRC, "rb"))
os.makedirs(OUT, exist_ok=True)
(W, H), SS = job["size"], job["ss"]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = 1
sc.cycles.use_denoising = False
sc.cycles.use_adaptive_sampling = False
sc.cycles.pixel_filter_type = "BOX"
sc.cycles.filter_width = 0.01
sc.cycles.max_bounces = 0
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W * SS, H * SS, 100
sc.view_settings.view_transform = "Raw"
sc.render.image_settings.file_format = "OPEN_EXR"
sc.render.image_settings.color_mode = "RGB"
sc.render.image_settings.color_depth = "32"
sc.world = bpy.data.worlds.new("den")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0

cam = bpy.data.objects.new("may", bpy.data.cameras.new("may"))
cam.data.sensor_fit = "VERTICAL"
cam.data.clip_end = 10000
sc.collection.objects.link(cam)
sc.camera = cam
sun = bpy.data.objects.new("nang", bpy.data.lights.new("nang", "SUN"))
sun.data.energy = math.pi
sun.data.angle = 0
sc.collection.objects.link(sun)


def dat_may(c, key):
    """đặt máy quay và hướng sáng của một khung"""
    cam.data.angle = 2 * math.atan(H / 2 / c["f"])           # f tính bằng điểm ảnh
    cam.data.shift_x, cam.data.shift_y = (W / 2 - c["cx"]) / H, (c["cy"] - H / 2) / H
    R = np.array(c["R"])                                      # cột: phải, lên, lùi về sau máy
    cam.matrix_world = Matrix([[*R[i], c["at"][i]] for i in range(3)] + [[0, 0, 0, 1]])
    sun.rotation_euler = Vector(key).to_track_quat("Z", "Y").to_euler()


def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    nt.links.new(build(nt), nt.nodes.new("ShaderNodeOutputMaterial").inputs[0])
    return m


def emission(nt, socket):
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(socket, em.inputs[0])
    return em.outputs[0]


def shifted(nt, sock, mul):
    v = nt.nodes.new("ShaderNodeVectorMath")
    v.operation = "MULTIPLY_ADD"
    nt.links.new(sock, v.inputs[0])
    v.inputs[1].default_value = (mul,) * 3
    v.inputs[2].default_value = (0.5,) * 3
    return emission(nt, v.outputs[0])


def m_code(nt):
    a = nt.nodes.new("ShaderNodeAttribute")
    a.attribute_name = "code"
    return emission(nt, a.outputs["Vector"])


def m_ao(nt):
    a = nt.nodes.new("ShaderNodeAmbientOcclusion")
    a.samples = 64
    a.inputs["Distance"].default_value = job["ao"]
    return emission(nt, a.outputs["Color"])


def m_sun(nt):
    d = nt.nodes.new("ShaderNodeBsdfDiffuse")
    d.inputs[0].default_value = (1, 1, 1, 1)
    return d.outputs[0]


geo = lambda nt, k: nt.nodes.new("ShaderNodeNewGeometry").outputs[k]
MATS = {
    "code": material("code", m_code),
    "normal": material("normal", lambda nt: shifted(nt, geo(nt, "Normal"), 0.5)),
    "pos": material("pos", lambda nt: shifted(nt, geo(nt, "Position"), 0.001)),
    "ao": material("ao", m_ao),
    "sun": material("sun", m_sun),
}

for name, objs in job["frames"].items():
    dat_may(job["may"][name]["cam"], job["may"][name]["key"])
    obs = []
    for o in objs:
        me = bpy.data.meshes.new("m")
        me.from_pydata(np.asarray(o["V"]).tolist(), [], o["F"])
        me.attributes.new("code", "FLOAT_VECTOR", "POINT").data.foreach_set("vector", np.asarray(o["C"], dtype=np.float32).ravel())
        me.materials.append(MATS["code"])
        ob = bpy.data.objects.new("m", me)
        sc.collection.objects.link(ob)
        if o["smooth"]:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            m = ob.modifiers.new("min", "SUBSURF")
            m.levels = m.render_levels = o["smooth"]
        obs.append(ob)
    for tag, mat in MATS.items():
        sc.view_layers[0].material_override = mat
        path = os.path.join(OUT, f"{tag}_{name}")
        sc.render.filepath = path + ".exr"
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(path + ".exr")
        im.colorspace_settings.name = "Non-Color"
        buf = np.empty(im.size[0] * im.size[1] * 4, dtype=np.float32)
        im.pixels.foreach_get(buf)
        np.save(path + ".npy", buf.reshape(im.size[1], im.size[0], 4)[::-1, :, :3])
        bpy.data.images.remove(im)
        os.remove(path + ".exr")
    for ob in obs:
        bpy.data.meshes.remove(ob.data)
