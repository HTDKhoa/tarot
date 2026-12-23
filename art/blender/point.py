"""Cánh tay trái của Nguyệt chỉ vào lá đang đọc: ba hướng (left, center, right), mỗi hướng ba khung (0 nhấc tay, 1 vươn tới, 2 chạm lá).
Tay phải là bản soi gương trong cảnh. Khuỷu ở yên dưới mép áo choàng, cẳng tay xoay quanh khuỷu, cổ tay dẫn trước, ngón trỏ duỗi sau.

  python art/blender/point.py <thư mục làm việc> [face|table] [hướng]

Ra art/nguyet_v2/arm_3d/{face,table}_{left,center,right}.png, mỗi tệp ba khung xếp ngang (104×96 và 156×144). Đơn vị cm; x sang phải
người xem, y ra xa người xem, z lên trên; mặt bàn z = 0."""
import math
import os
import sys

import numpy as np
from PIL import Image

import geo
import hand_rig as hr
import paint
from hand_rig import unit

DIRS = ("left", "center", "right")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "nguyet_v2", "arm_3d")
# ngón trỏ duỗi hơi cong, ba ngón kia cuộn dần, ngón cái thả sát ngón giữa. Khung 0 ngón trỏ còn co. Nhìn từ trên xuống thì ba ngón
# kia chỉ cuộn hờ, không thì bàn tay ra một cục cụt ngón
POSE = {
    "face": [
        dict(thumb=(18, 26, 26, -6, 0), index=(18, 30, 17, 0, 0), middle=(36, 50, 29, 0, 0), ring=(44, 56, 33, 0, 0), pinky=(48, 56, 33, 2, 0)),
        dict(thumb=(20, 26, 28, -8, 0), index=(14, 20, 11, 0, 0), middle=(42, 58, 33, 0, 0), ring=(50, 62, 36, 0, 0), pinky=(53, 61, 36, 2, 0)),
        dict(thumb=(20, 26, 28, -8, 0), index=(10, 14, 7, 0, 0), middle=(45, 61, 35, 0, 0), ring=(53, 65, 38, 0, 0), pinky=(56, 64, 38, 2, 0)),
    ],
    "table": [
        dict(thumb=(6, 14, 14, 6, 0), index=(16, 26, 15, -3, 0), middle=(20, 34, 20, 0, 0), ring=(27, 40, 23, 2, 0), pinky=(32, 42, 24, 5, 0)),
        dict(thumb=(8, 16, 16, 3, 0), index=(8, 12, 7, -3, 0), middle=(26, 46, 27, 0, 0), ring=(34, 52, 30, 1, 0), pinky=(38, 52, 30, 4, 0)),
        dict(thumb=(9, 17, 18, 2, 0), index=(3, 8, 4, -3, 0), middle=(29, 50, 30, 0, 0), ring=(37, 56, 32, 1, 0), pinky=(41, 55, 32, 4, 0)),
    ],
}

PHI = math.radians(33)
DIST = 160.0


def tilted(phi, s, cx, cy, dist):
    """máy nhìn chúi xuống `phi`, gốc toạ độ rơi vào (cx, cy) của ảnh, s px mỗi cm ở gốc"""
    b = np.array([0, -math.cos(phi), math.sin(phi)])
    return dict(at=b * dist, R=np.array([[1, 0, 0], [0, math.sin(phi), -math.cos(phi)], [0, math.cos(phi), math.sin(phi)]]), f=s * dist, cx=cx, cy=cy)


VIEW = {
    # góc mặt: gốc ở mép xa của bàn (hàng 156 của sprite 160×176), khung đặt tại (74, 118)
    "face": dict(size=(104, 96), cam=tilted(PHI, 1.95, 51, 38, DIST), key=(0.52, -0.12, 0.80), tip={"left": (10, 82), "center": (46, 85), "right": (82, 83)},
                 elbow={"left": (1.5, -2.0, 13.0), "center": (3.0, 0.0, 13.0), "right": (1.5, 0.0, 13.0)}, shoulder=(1.0, 6.0, 27.0), droop=(24, 27, 27),
                 lift=((5.5, 6.5), (1.8, 2.8), (0, 0))),
    # góc bàn: nhìn thẳng từ trên xuống
    "table": dict(size=(156, 144), cam=tilted(math.pi / 2, 4.2, 78, 60, 220.0), key=(0.40, 0.34, 0.85), tip={"left": (34, 135), "center": (78, 140), "right": (124, 135)},
                  elbow={"left": (15.0, 24.0, 8.0), "center": (5.0, 26.0, 8.0), "right": (-7.0, 25.0, 8.0)}, shoulder=None, droop=(16, 12, 10),
                  lift=((6.0, 6.0), (2.0, 2.6), (0, 0))),
}


def on_table(cam, px, z=0.5):
    """điểm trên mặt phẳng z ứng với điểm ảnh px"""
    R, at = np.asarray(cam["R"]), np.asarray(cam["at"], float)
    d = R @ np.array([px[0] + 0.5 - cam["cx"], cam["cy"] - px[1] - 0.5, -cam["f"]])
    return at + d * (z - at[2]) / d[2]


def scene(view, name, k):
    v = VIEW[view]
    h = geo.HANDS.setdefault(False, hr.Hand(False))
    E = np.array(v["elbow"][name], float)
    T = on_table(v["cam"], v["tip"][name])
    u = unit((T - E) * [1, 1, 0])
    back, up = v["lift"][k]
    T = T - u * back + np.array([0, 0, up])
    p = math.radians(v["droop"][k])
    X = u * math.cos(p) + np.array([0, 0, -math.sin(p)])
    side = np.cross([0, 0, 1.0], u)
    Z = np.cross(X, side)
    Z = Z if Z[2] > 0 else -Z
    # mu bàn tay ngả nhẹ về phía ngón út, như tay thật khi chỉ
    H = hr.frame(X, unit(Z - 0.16 * side))
    tip = h.tip("index", POSE[view][k]["index"])[0]
    o = T - H @ np.asarray(tip)
    ax = unit(E - o)
    objs = geo.hand(False, H, o, 1.0, POSE[view][k], ax, 200, [("index", 0.62)], cut=20)
    if view == "face":
        L = 30.0
        reach = float(np.linalg.norm(E - o))
        bend = np.array(v["shoulder"]) - (o + ax * (6.0 + L))
        # mép trên miệng áo trùm ra trước, mép dưới rủ lùi lại: nhìn từ trước không thấy lòng áo há ra
        objs += geo.sleeve(o, E, (0, -0.1, -1), 300, open_at=6.0, length=L, r0=5.8, r1=5.6, k=1.0, hang=0.85, folds=5, amp=0.15, phase=0.5 + 0.5 * k, slant=-0.7, bend=bend, knee=min(0.6, (reach - 6.0) / L * 0.7))
    else:
        objs += geo.sleeve(o, E, (0, -0.2, -1), 300, open_at=7.0, length=34, r0=5.6, r1=7.8, k=1.0, hang=0.6, folds=6, amp=0.16, phase=0.5 + 0.5 * k, slant=-0.3, bend=(-9, 2, 0), knee=0.12)
    return objs, H, geo.screen(v["cam"], T)[0]


if __name__ == "__main__":
    work = sys.argv[1]
    views = [a for a in sys.argv[2:] if a in VIEW] or list(VIEW)
    names = [a for a in sys.argv[2:] if a in DIRS] or DIRS
    os.makedirs(OUT, exist_ok=True)
    for view in views:
        v = VIEW[view]
        W, H = v["size"]
        got = {(n, k): scene(view, n, k) for n in names for k in range(3)}
        src = geo.render(os.path.join(work, view), v["size"], v["cam"], v["key"], {f"{n}{k}": g[0] for (n, k), g in got.items()}, ao=2.3, ss=8)
        for n in names:
            strip = np.zeros((H, W * 3, 4), np.uint8)
            for k in range(3):
                back = np.asarray(v["cam"]["R"])[:, 2]
                img, _ = paint.paint(src, f"{n}{k}", v["key"], back, look="sprite", ss=8, tattoo=(got[n, k][1], 4.9, 0.1, 1.5), cm=1.0,
                                     **(dict(sigma=0.6, least=4, gap=0.10, scrap=1, skin_cut=(0.12, 0.28, 0.56, 0.97, 1.1), cloth_cut=(0.12, 0.24, 0.40, 0.62, 2.0)) if view == "face"
                                        else dict(sigma=0.9, least=6, gap=0.12, scrap=2, skin_cut=(0.14, 0.26, 0.44, 0.90, 1.1), cloth_cut=(0.12, 0.24, 0.36, 0.58, 2.0))))
                strip[:, k * W:(k + 1) * W] = img
                print(view, n, k, "dau ngon", got[n, k][2].round(1))
            Image.fromarray(strip).save(os.path.join(OUT, f"{view}_{n}.png"))
