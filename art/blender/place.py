"""Cảnh đặt bài: tay phải của Nguyệt kẹp hai mép dài của một lá úp (ngón cái một bên, ngón giữa và áp út bên kia, trỏ tựa mặt lá), hạ
cho cạnh gần khách chạm khăn trước rồi hạ nốt cạnh kia, mở ngón, nhấc tay về phía mình, máy lia sang chỗ lá kế. 12 khung 200×432.

  python art/blender/place.py <thư mục làm việc> [khung,khung]

Ra các lớp dat_bai_XX, dat_tay_XX, dat_ao_XX, dat_bong_XX (.png) để place.lua ghép với khăn, bụi, Bấc và nến. Đơn vị cm; gốc ở
tâm chỗ đặt lá, x sang phải, y ra xa người xem, z lên trên."""
import math
import os
import sys

import numpy as np
from scipy import ndimage as nd
from PIL import Image

import geo
import hand_rig as hr
import paint
from geo import rot

W, H = 200, 432
S2 = math.sqrt(0.5)
CAMH = 34.7
# máy cúi 45 độ, chân trời ở hàng -141: khớp phép phối cảnh của khăn trong place.lua
CAM = dict(at=(-2.3, -0.692 * CAMH, CAMH), R=np.array([[1, 0, 0], [0, S2, -S2], [0, S2, S2]]), f=357.0, cx=100, cy=216)
KEY = (-0.42, 0.30, 0.86)
LONG, WIDE = 12.7, 6.9

# mỗi khung: tay rút về bao xa dọc theo cẳng tay (up), lá đang cầm hay đã nằm (held), cạnh gần khách chúc xuống (chui, độ), ngón mở khỏi
# mép lá (open 0..1), bàn tay thả lỏng (relax 0..1)
F = [
    dict(up=0.86, held=1, chui=10),
    dict(up=0.52, held=1, chui=12),
    dict(up=0.26, held=1, chui=14),
    dict(up=0.09, held=1, chui=15),
    dict(up=0, held=1, chui=14),                                     # cạnh gần chạm khăn
    dict(up=0, held=1, chui=6),                                      # hạ nốt cạnh kia
    dict(up=0, chui=0, open=0.35),                                   # lá nằm phẳng: khung chạm khăn trong cinema.ts
    dict(up=0.03, chui=-2, open=0.9),
    dict(up=0.12, chui=0, open=1, relax=0.15),
    dict(up=0.32, chui=4, open=0.9, relax=0.45),
    dict(up=0.66, chui=8, open=0.7, relax=0.8),
    dict(up=1.12, chui=10, relax=1),
    dict(up=1.60, chui=10, relax=1),
    dict(up=1.95, held=1, chui=8),                                   # tay khuất ngoài khung, quay lại với lá kế
    dict(up=1.68, held=1, chui=8),
    dict(up=1.26, held=1, chui=9),
]
PAN, DI = 200, 8.0                    # máy lia đúng một chỗ lá (px), bắt đầu sau khung DI và về tới nơi ở khung 0 vòng sau


def pan(f):
    """máy lia êm: chậm lúc rời lá cũ, chậm lại khi tới chỗ lá mới"""
    s = max(0.0, (f - DI) / (len(F) - DI))
    return round(PAN * s * s * (3 - 2 * s))


GLOW = {6: 0.38, 7: 0.17, 8: 0.06}
# tay buông thõng: các ngón gập dần từ trỏ tới út
RELAX = dict(thumb=(10, 16, 12, 0, 0), index=(12, 22, 13, 2, 0), middle=(20, 30, 18, 0, 0), ring=(26, 35, 21, -1, 0), pinky=(30, 37, 22, -3, 0))
LIFT = np.array([-10.0, 15.0, 7.0])   # tay rút về phía vai nàng, đúng hướng cẳng tay nên cả cánh tay trượt trên một đường
PX = 8.6                              # px mỗi cm ở chỗ đặt lá

# thế cầm, toạ độ theo tâm lá đang nằm ngang: gốc ngón giữa ở `at`; mỗi ngón: điểm bụng ngón chạm, hướng móng, góc khởi đầu. Hướng tay
# và chỗ đặt gốc ngón lấy từ một lượt dò: cả năm ngón chạm đúng chỗ mà khớp vẫn ở tầm thoải mái
RIA = WIDE / 2
GRIP = dict(x=(0.043, -0.994, -0.098), z=(0.295, 0.0, 0.955), at=(0.29, 2.09, 6.38), fore=(-0.15, 0.93, 0.32))
HOLD = dict(thumb=((RIA, 3.41, -0.1), (0.8, 0.0, 0.6), (15, 15, 15, -10, 0), 0.3), index=((0.64, -3.97, 0.05), (0, -0.4, 0.9), (25, 30, 16, 0, 0), 0.2),
            middle=((-RIA, -1.19, -0.1), (-0.75, -0.2, 0.6), (35, 45, 26, -4, 0), 0.2), ring=((-RIA, 0.71, -0.1), (-0.75, 0.0, 0.6), (42, 50, 28, -6, 0), 0.2),
            pinky=((-RIA - 0.3, 2.41, 0.5), (-0.75, 0.0, 0.6), (46, 50, 28, -8, 0), 0.2))


def solve_grip():
    h = geo.HANDS.setdefault(True, hr.Hand(True))
    H_ = hr.frame(GRIP["x"], GRIP["z"])
    o = np.array(GRIP["at"], float) - H_ @ np.array([8.5, 0, 0])
    hold = {}
    for n, t in HOLD.items():
        hold[n], miss = hr.solve(h, n, t[0], H_, o, 1.0, t[1], t[2], wn=t[3])
        print(n, hold[n], round(miss, 2))
    a = lambda n, *d: tuple(np.array(hold[n], float) + d)
    # mở: ngón cái và ba ngón kia dang khỏi mép lá, trỏ nhấc khỏi mặt lá
    free = dict(thumb=a("thumb", -8, -4, -4, -16, 0), index=a("index", -8, -8, -5, 0, 0), middle=a("middle", -10, -5, -3, -5, 0),
                ring=a("ring", -11, -5, -3, -5, 0), pinky=a("pinky", -11, -5, -3, -4, 0))
    return H_, o, hold, free


def touch(chui):
    """tâm lá khi chúc `chui` độ mà cạnh gần khách vừa chạm khăn"""
    r = math.radians(max(chui, 0))
    return np.array([0, -LONG / 2 * (1 - math.cos(r)), LONG / 2 * math.sin(r) + 0.12])


def placed(f):
    """hệ trục bàn tay và cổ tay ở khung f"""
    fr = F[f]
    H_, o0 = SOLVED[:2]
    Rh = rot("z", -7.0 * fr["up"]) @ rot("x", fr["chui"])
    c = (touch(fr["chui"]) if fr.get("held") else np.array([0, 0, 0.12])) + LIFT * fr["up"]
    return Rh @ H_, Rh @ o0 + c, Rh, c


def scene(f):
    fr = F[f]
    _, _, hold, free = SOLVED
    k, r = fr.get("open", 0), fr.get("relax", 0)
    p = {n: tuple((np.array(hold[n]) * (1 - k) + np.array(free[n]) * k) * (1 - r) + np.array(RELAX[n], float) * r) for n in hr.FINGERS}
    H_, o, Rh, c = placed(f)
    objs = geo.plane(400, 0.0)
    if fr.get("held"):
        objs += geo.slab(100, c, Rh @ rot("z", 90), (LONG, WIDE), 0.0, 0.12, arch=0.10)
    if not fr.get("held"):
        objs += geo.slab(100, np.array([-pan(f) / PX, 0, 0.12]), rot("z", 90), (LONG, WIDE), 0.0, 0.12)
    elif pan(f):
        objs += geo.slab(101, np.array([-pan(f) / PX, 0, 0.12]), rot("z", 90), (LONG, WIDE), 0.0, 0.12)
    fore = rot("z", -7.0 * fr["up"]) @ rot("x", fr["chui"] * 0.4) @ np.array(GRIP["fore"])
    objs += geo.hand(True, H_, o, 1.0, p, fore, 200, [("index", 0.6)])
    ax = hr.unit(fore)
    objs += geo.sleeve(o, o + ax * 10, (0.0, -0.35, -1.0), 300, open_at=6.6, length=170, r0=4.5, r1=11.0, k=1.0, hang=0.5, folds=5, amp=0.24, phase=0.7 + 0.3 * math.sin(2 * math.pi * f / len(F)), slant=0.5)
    return objs


if __name__ == "__main__":
    SOLVED = solve_grip()
    work = sys.argv[1]
    only = [int(v) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(len(F))
    src = geo.render(work, (W, H), CAM, KEY, {f"{f:02d}": scene(f) for f in only}, ao=2.3)
    for f in only:
        name = f"{f:02d}"
        img, pid = paint.paint(src, name, KEY, (0, -S2, S2), tattoo=(placed(f)[0], 4.9, 0.1, 1.25), cm=1.0, along=True, sigma=1.3, least=10, skin_cut=(0.18, 0.32, 0.54, 0.93, 1.05), cloth_cut=(0.22, 0.38, 0.52, 0.66, 0.80), goc=1.5, loc=4)
        da = (pid >= 200) & (pid < 300)
        lab, n = nd.label(da)                                         # cẳng tay thẳng chọc ra khỏi ống tay cong ở mép ảnh: bỏ, chỉ giữ bàn tay
        to = 1 + np.argmax(nd.sum_labels(np.ones_like(lab), lab, range(1, n + 1)))
        da &= ~np.isin(lab, [i for i in np.unique(np.r_[lab[0], lab[:, 0]]) if i != to])
        for layer, m in (("bai", (pid == 100) | (pid == 101)), ("tay", da), ("ao", pid == 300)):
            a = np.where(m[..., None], img, 0).astype(float)
            if layer == "bai" and f in GLOW:                 # loé sáng nến lúc chạm khăn rồi nguội dần
                a[m, :3] += (np.array([248, 214, 150]) - a[m, :3]) * GLOW[f]
            Image.fromarray(a.astype(np.uint8)).save(os.path.join(work, f"dat_{layer}_{name}.png"))
        s = paint.shadow(src, name, 400)
        a = np.zeros((H, W, 4), np.uint8)
        a[s > 0.5] = (30, 18, 37, 255) if F[f]["up"] < 0.5 else (42, 26, 50, 255)     # tay còn cao thì bóng nhạt
        Image.fromarray(a).save(os.path.join(work, f"dat_bong_{name}.png"))
