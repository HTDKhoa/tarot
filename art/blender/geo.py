"""Lưới dựng sẵn cho các cảnh tay của Nguyệt (numpy thuần): bàn tay đã tạo dáng, tay áo lụa, lá bài và xấp bài, máy quay. Mỗi vật
là một dict V (điểm), F (mặt), C (toạ độ trên vật và mã vật), smooth. render() đưa cả cảnh sang Blender."""
import os
import pickle
import subprocess

import numpy as np

import hand_rig as hr
from hand_rig import axis_rot, frame, unit

BLENDER = os.environ.get("BLENDER", "E:/Blender Foundation/Blender 5.3/blender.exe")
HERE = os.path.dirname(os.path.abspath(__file__))
# mã vật: 1..99 lá rời, 100.. xấp bài, 200/210 da (phần lẻ ×10 là đốt ngón), +1 móng, +2 nhẫn, 300.. tay áo (+0,5 lòng áo)
rot = lambda ax, deg: axis_rot({"x": (1, 0, 0), "y": (0, 1, 0), "z": (0, 0, 1)}[ax], deg)
HANDS = {}


def hand(right, H, o, k, pose, fore, code, rings=(), cut=99):
    """bàn tay: H, o, k đặt hệ trục bàn tay (cm) vào cảnh; pose: góc từng ngón; fore: hướng cẳng tay trong cảnh (từ cổ tay về khuỷu);
    cut: bỏ phần cẳng tay xa cổ tay hơn chừng này (cm), chỗ đã khuất trong tay áo gập khuỷu"""
    h = HANDS.setdefault(right, hr.Hand(right))
    H, o = np.asarray(H, float), np.asarray(o, float)
    turn = H.T @ hr.between(H @ np.array([-1.0, 0, 0]), fore) @ H
    put = lambda v: (np.asarray(v) * k) @ H.T + o
    v = h.skin(pose, turn)
    skin = h.F if cut > 40 else [f for f in h.F if min(-h.V[i, 0] for i in f) < cut]
    out = [dict(V=put(v), F=skin, C=np.column_stack([h.V[:, 0] * 0.01 + 0.5, h.V[:, 1] * 0.01 + 0.5, code + h.part * 0.1]), smooth=2)]
    for n in hr.FINGERS:
        a, f = h.nail(n)
        i = np.arange(len(a))
        out.append(dict(V=put(a), F=f, C=np.column_stack([i // 9 / 12, i % 9 / 8, np.full(len(a), code + 1)]), smooth=1))
    for n, at in rings:
        a, f = h.ring(n, at)
        out.append(dict(V=put(a), F=f, C=np.column_stack([np.zeros(len(a)), np.zeros(len(a)), np.full(len(a), code + 2)]), smooth=1))
    return out


def sleeve(wrist, elbow, down, code, open_at, length, r0, r1, k, hang=0.55, folds=7, amp=0.10, phase=0.0, slant=0.35, flat=0.82, bend=(0, 0, 0), knee=0.0):
    """tay áo lụa miệng rộng quanh cẳng tay: miệng áo cách cổ tay `open_at` cm, mép dưới chảy xuống theo `down`, nếp dọc nông dần
    về khuỷu; `bend`: đầu khuỷu lệch khỏi trục thẳng bao nhiêu (cm) để cả ống cong mềm,
    bắt đầu cong từ `knee` (0..1 dọc ống). Có lớp lòng áo tối ở trong. Toạ độ trên áo: (góc quanh ống, dọc ống) để
    paint.py kẻ nét nếp đúng đáy từng nếp"""
    ax = unit(np.asarray(elbow, float) - wrist)
    g = np.asarray(down, float)
    g = unit(g - (g @ ax) * ax)
    e2 = np.cross(ax, g)
    ns, nt = 20, 96
    th = np.arange(nt) * 2 * np.pi / nt
    low = (1 + np.cos(th)) / 2                              # 1 ở mép dưới
    V, C, F = [], [], []
    for layer in (0, 1):
        for i in range(ns + 1):
            s = i / ns
            r = r0 + (r1 - r0) * (1 - (1 - s) ** 2.2)
            wave = np.cos(folds * th + phase + 0.9 * np.sin(2.6 * s + phase) + 0.35 * np.sin(2 * th + 1))
            rr = r * (1 + amp * (1 - 0.55 * s) * (0.35 + 0.65 * low) * (1 - 2 * np.abs(wave) ** 0.7))
            rr = rr * (1 + hang * (1 - s) ** 1.5 * low ** 1.8)
            if layer:
                rr = rr - 0.16
            rim = 0.35 * (1 - s) ** 3 * np.cos(folds * 2 * th + phase * 2)      # mép áo lượn theo nếp
            x = open_at + rim - slant * r0 * low * (1 - s) ** 1.2 * (1 if layer == 0 else 0.97) + s * length
            p = np.asarray(wrist) + (ax[None] * x[:, None] + g[None] * (rr * np.cos(th))[:, None] + e2[None] * (rr * flat * np.sin(th))[:, None] + np.asarray(bend, float) * (max(0.0, s - knee) / (1 - knee)) ** 1.6) * k
            V.append(p)
            # sóng nếp: 0 ở đáy nếp; giữ trong toạ độ để vẽ nét
            C.append(np.column_stack([np.full(nt, 0.0) + (folds * th + phase + 0.9 * np.sin(2.6 * s + phase) + 0.35 * np.sin(2 * th + 1)) / 100, np.full(nt, s), np.full(nt, code + 0.5 * layer)]))
        b = layer * (ns + 1) * nt
        for i in range(ns):
            for j in range(nt):
                q = [b + i * nt + j, b + i * nt + (j + 1) % nt, b + (i + 1) * nt + (j + 1) % nt, b + (i + 1) * nt + j]
                F.append(q if layer == 0 else q[::-1])
    return [dict(V=np.vstack(V), F=F, C=np.vstack(C), smooth=1)]


def slab(code, centre, R, size, bend=0.0, thick=1.0, arch=0.0):
    """một lá hay cả xấp: lưng lá ở mặt +z, bề dày lùi ra sau; mã +0,25 là cạnh giấy, +0,5 là mặt lá. `size`: bề ngang, bề cao; `bend`:
    hai đầu u cong xuống; `arch`: hai mép v cong xuống (lá bị bóp ở hai mép)"""
    NU, NV = 20, 8
    pts, vec, faces, grid = [], [], [], {}
    for side, (off, tag) in enumerate(((0, 0.0), (-thick, 0.5))):
        for j in range(NV + 1):
            for i in range(NU + 1):
                u, v = i / NU, j / NV
                grid[side, i, j] = len(pts)
                pts.append(centre + R @ np.array([(u - 0.5) * size[0], (0.5 - v) * size[1], off - bend * (2 * u - 1) ** 2 - arch * (2 * v - 1) ** 2]))
                vec.append((u, v, code + tag))
        for j in range(NV):
            for i in range(NU):
                q = [grid[side, i, j], grid[side, i, j + 1], grid[side, i + 1, j + 1], grid[side, i + 1, j]]
                faces.append(q if side == 0 else q[::-1])
    rim = [(i, 0) for i in range(NU + 1)] + [(NU, j) for j in range(1, NV + 1)] + [(i, NV) for i in range(NU - 1, -1, -1)] + [(0, j) for j in range(NV - 1, 0, -1)]
    base, n = len(pts), len(rim)
    for k, (i, j) in enumerate(rim):
        for side in (0, 1):
            pts.append(pts[grid[side, i, j]])
            vec.append((k / n, side, code + 0.25))
    for k in range(n):
        a, b = base + 2 * k, base + 2 * ((k + 1) % n)
        faces.append([a, b, b + 1, a + 1])
    return [dict(V=np.array(pts), F=faces, C=np.array(vec), smooth=0)]


def plane(code, z, r=400.0):
    """mặt khăn, chỉ để hứng bóng"""
    return [dict(V=np.array([[-r, -r, z], [r, -r, z], [r, r, z], [-r, r, z]]), F=[[0, 1, 2, 3]], C=np.array([[0, 0, code]] * 4, float), smooth=0)]


def look(at, target, up=(0, 0, 1)):
    """ma trận máy quay nhìn từ `at` tới `target`"""
    b = unit(np.asarray(at, float) - target)
    r = unit(np.cross(up, b))
    return np.stack([r, np.cross(b, r), b], 1)


def screen(cam, p):
    """toạ độ điểm ảnh của điểm p"""
    q = (np.atleast_2d(p) - cam["at"]) @ np.asarray(cam["R"])
    return np.column_stack([cam["cx"] + cam["f"] * q[:, 0] / -q[:, 2], cam["cy"] - cam["f"] * q[:, 1] / -q[:, 2]])


def render(work, size, cam, key, frames, ao=16.0, ss=5):
    """frames: {tên: danh sách vật}; cam và key dùng chung, hoặc {tên: ...} khi máy quay đi động. Trả về thư mục chứa số liệu"""
    gon = lambda c: dict(c, at=np.asarray(c["at"], float).tolist(), R=np.asarray(c["R"]).tolist())
    rieng = lambda n: dict(cam=gon(cam if "at" in cam else cam[n]), key=[float(v) for v in (key[n] if isinstance(key, dict) else key)])
    os.makedirs(work, exist_ok=True)
    out = os.path.join(work, "pass")
    os.makedirs(out, exist_ok=True)
    src = os.path.join(work, "canh.pkl")
    with open(src, "wb") as f:
        pickle.dump(dict(size=size, ss=ss, may={n: rieng(n) for n in frames}, ao=ao, frames=frames), f)
    r = subprocess.run([BLENDER, "-b", "--factory-startup", "-P", os.path.join(HERE, "render_passes.py"), "--", src, out], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if "Error" in r.stderr or "Traceback" in r.stderr + r.stdout:
        raise RuntimeError((r.stdout + r.stderr)[-3000:])
    return out
