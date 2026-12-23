"""Cảnh xào bài: hai bàn tay Nguyệt, hai xấp bài và dòng lá rơi giữa chúng. 12 khung 200×432, 12 hình/giây.

  python art/blender/shuffle.py <thư mục làm việc> [khung,khung]      # cần Blender và scipy

Ra các lớp bai_XX, tay_gan_XX, tay_xa_XX, ao_gan_XX, ao_xa_XX (.png) để shuffle_fly.lua ghép với cửa sổ, Bấc và nến.
Hệ trục: x sang phải, y lên trên, z về phía người xem; ở mặt z = 0 một đơn vị là một điểm ảnh."""
import math
import os
import sys

import numpy as np
from PIL import Image

import geo
import hand_rig as hr
import paint
from geo import rot

W, H, D = 200, 432, 600.0
L0, S0 = 94, 51                      # cỡ lá, như hands.lua
HALF = 10                            # bề dày nửa bộ bài (39 lá, khoảng 1,3 cm)
K = 7.0                              # 1 cm = bao nhiêu đơn vị
KEY = (-0.45, 0.62, 0.64)
CAM = dict(at=(W / 2, -H / 2, D), R=np.eye(3), f=D, cx=W / 2, cy=H / 2)

# mỗi khung: tay trên lệch (ux, uy), góc xấp trên, bề dày xấp trên, độ trĩu tay dưới, bề dày xấp dưới, ngón cái dưới hé, ngón trên nới.
# Khung 11 và 0 xấp trên chìm sau xấp dưới, cạnh giấy bị che: đó là lúc nó nhặt thêm bài nên vòng lặp không lộ chỗ dày lên
FRAMES = [
    (3, 34, -9, 9.8, 2, 11.2, 0.0, 0.0),
    (2, 13, -12, 9.8, 0, 7, 0.0, 0.0),
    (0, -11, -15, 9.8, 0, 7, 0.25, 0.0),
    (-2, -26, -12, 9.8, 0, 7, 0.7, 0.35),
    (-3, -30, -9, 9, 0, 7, 1.0, 0.8),
    (-3, -31, -8, 7.6, 0, 7, 1.0, 1.0),
    (-3, -31, -8, 6.4, 1, 7.6, 1.0, 1.0),
    (-3, -29, -8, 5.3, 1, 8.4, 1.0, 1.0),
    (-2, -24, -9, 4.2, 2, 9.2, 1.0, 0.8),
    (-1, -13, -10, 3.4, 2, 10.1, 0.9, 0.4),
    (1, 5, -10, 3.1, 3, 11.2, 0.5, 0.1),
    (3, 29, -9, 5.6, 3, 11.2, 0.1, 0.0),
]
LEAN, HAND_LEAN = -14, 9             # hai xấp ngả đỉnh ra sau để lộ cạnh giấy; bàn tay ngả theo góc đã chọn dáng cầm
# mỗi lá: lúc rời tay (khung), văng ngang, nghiêng ngang, xoay trong mặt phẳng
CARDS = [(3.1, 4, 7, 5), (3.9, 11, 5, -6), (4.7, 0, 9, 5), (5.5, 12, 5, -4), (6.3, 6, 8, 7), (7.1, 10, 5, -5)]
FALL, TILT, BEND, BULGE = 3.5, 74, 9, 34
upper = lambda i: (122 + FRAMES[i][0], 88 + FRAMES[i][1], FRAMES[i][2], 0.92)
lower = lambda i: (128, 168 + FRAMES[i][4], 0, 1.2)

hx, hy = L0 / 2, S0 / 2


# ---------- dáng tay, tính theo xấp bài: gốc ở tâm lá trên cùng ----------
def place(H_, hand_pt, at):
    return np.array(at, float) - H_ @ (np.array(hand_pt, float) * K)


def build(right, H_, o, targets, fore, loose):
    h = geo.HANDS.setdefault(right, hr.Hand(right))
    pose, miss = {}, {}
    for n in hr.FINGERS:
        t = targets[n]
        if "ang" in t:
            pose[n] = t["ang"]
        else:
            pose[n], miss[n] = hr.solve(h, n, t["at"], H_, o, K, t.get("nail"), t.get("start", (20, 30, 18, 0, 0)), wn=t.get("wn", 0.6))
    pose2 = dict(pose)
    for n, t in loose.items():
        pose2[n], miss[n + "*"] = hr.solve(h, n, t["at"], H_, o, K, t.get("nail"), pose[n], wn=0.2)
    print({k: round(v, 1) for k, v in miss.items()})
    return dict(right=right, H=H_, o=o, pose=pose, loose=pose2, fore=np.array(fore, float))


# tay gần (phải): lòng bàn tay ngửa đỡ cạnh dưới xấp bài, ngón cái đè mặt trước, ngón trỏ chạy dọc cạnh dưới, ba ngón kia xoè so le
_H = hr.frame((0.965, 0.10, 0.10), (-0.08, -0.05, 0.99))
NEAR = build(True, _H, place(_H, (8.6, 2.6, 0.0), (-2, -hy - 7, 6)), {
    "thumb": dict(at=(30, -hy + 12, 2), nail=(0.1, 0.35, 0.95), start=(0, 8, 5, -20, 0), wn=0.35),
    "index": dict(ang=(12, 20, 12, -10, 0)),
    "middle": dict(ang=(24, 30, 18, -4, 0)),
    "ring": dict(ang=(34, 40, 24, 2, 0)),
    "pinky": dict(ang=(42, 46, 26, 8, 0)),
}, (-0.90, -0.40, 0.16), {"thumb": dict(at=(26, -hy + 22, 20), nail=(0.1, 0.5, 0.8))})
# tay xa (trái): lòng bàn tay úp sau lưng xấp bài, ngón cái đè lên mặt trước, ngón trỏ duỗi quá cạnh trên, các ngón kia ôm đầu phải
_H = hr.frame((0.80, 0.56, 0.06), (0.10, -0.04, -1.0))
FAR = build(False, _H, place(_H, (6.5, 0.6, -1.5), (-14, -16, -HALF - 10)), {
    "thumb": dict(at=(-hx + 7, -2, 2), nail=(-0.35, 0.3, 0.88), start=(0, 12, 20, 10, 0), wn=0.3),
    "index": dict(at=(20, hy + 16, -HALF - 6), nail=(0.2, 0.3, -0.9), start=(8, 14, 8, 6, 0)),
    "middle": dict(at=(hx + 1, 13, -2), nail=(0.92, 0.1, 0.38), start=(25, 50, 32, 0, 0)),
    "ring": dict(at=(hx + 1, -3, -2), nail=(0.92, 0, 0.38), start=(25, 50, 32, 0, 0)),
    "pinky": dict(at=(hx - 2, -hy + 4, -5), nail=(0.9, -0.3, 0.3), start=(25, 50, 32, 0, 0)),
}, (-0.86, -0.50, -0.06), {
    "middle": dict(at=(hx + 5, 17, -3)), "ring": dict(at=(hx + 6, 0, -3)), "pinky": dict(at=(hx + 3, -hy + 5, -7)),
    "thumb": dict(at=(-hx + 3, 1, 5), nail=(-0.35, 0.3, 0.88)), "index": dict(at=(23, hy + 19, -HALF - 7), nail=(0.2, 0.3, -0.9)),
})


# ---------- cảnh ----------
lerp = lambda a, b, t: a + (b - a) * t


def world(px, py, z):
    k = (D - z) / D
    return np.array([W / 2 + (px - W / 2) * k, -H / 2 - (py - H / 2) * k, z])


def spot(spec, lean=LEAN):
    x, y, ang, k = spec
    return world(x, y, D * (1 - 1 / k)), rot("z", -ang) @ rot("x", lean)


def at_frame(seq, t):
    i = min(int(t), len(FRAMES) - 1)
    a, b = seq(i), seq(min(i + 1, len(FRAMES) - 1))
    return [lerp(p, q, t - i) for p, q in zip(a, b)]


def arm(q, code, c, R, loose, rings, cuff):
    pose = {n: tuple(np.array(q["pose"][n]) * (1 - loose) + np.array(q["loose"][n]) * loose) for n in hr.FINGERS}
    o, fore = R @ q["o"] + c, R @ q["fore"]
    # tay áo trễ sau cẳng tay: chỉ theo một phần góc xoay
    return geo.hand(q["right"], R @ q["H"], o, K, pose, fore, code, rings) + geo.sleeve(o, o + fore * 10, (0.12, -1, 0.0), 300 + code // 10 % 10, k=K, **cuff)


def scene(f):
    fr = FRAMES[f]
    (cu, Ru), (cl, Rl) = spot(upper(f)), spot(lower(f))
    objs = geo.slab(101, cu, Ru, (L0, S0), 0, fr[3]) + geo.slab(100, cl + Rl @ np.array([0, 0, fr[5] - HALF]), Rl, (L0, S0), 0, fr[5])
    swing = math.sin(2 * math.pi * f / 12)
    objs += arm(FAR, 210, cu, spot(upper(f), HAND_LEAN)[1], fr[7], (), dict(open_at=7.2, length=20, r0=6.6, r1=8.4, hang=0.75, folds=6, amp=0.13, phase=0.4 + 0.25 * swing, slant=0.5))
    objs += arm(NEAR, 200, cl + np.array([0, 0, 8]), spot(lower(f), HAND_LEAN)[1], fr[6], [("index", 0.6)], dict(open_at=7.0, length=20, r0=6.4, r1=8.2, hang=0.8, folds=7, amp=0.13, phase=1.1 - 0.12 * swing, slant=0.5))
    for c, (t0, sw, yaw, roll) in enumerate(CARDS):
        s = (f - t0) / FALL
        if not 0 <= s < 1:
            continue
        (x0, y0, a0, k0), (x1, y1, a1, k1) = at_frame(upper, t0), lower(f)
        g, arc = 0.35 * s + 0.65 * s * s, math.sin(math.pi * s)      # rơi nhanh dần
        # tới gần người xem ngay từ nửa đầu đường rơi, để lá sau luôn nằm trước lá đã đáp
        z = lerp(D * (1 - 1 / k0) + 3, D * (1 - 1 / k1) + 3, 1 - (1 - s) ** 2.6) + BULGE * arc
        p = world(lerp(x0, x1, s) + sw * arc, lerp(y0 + 6, y1, g), z)
        tilt = LEAN * (1 - arc) - TILT * math.sin(math.pi * min(1, s * 1.08)) ** 0.8
        objs += geo.slab(c + 1, p, rot("z", -lerp(a0, a1, s) + roll * arc) @ rot("y", yaw * arc) @ rot("x", tilt), (L0, S0), BEND * arc, 1.1)
    return objs


if __name__ == "__main__":
    work = sys.argv[1]
    only = [int(v) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(len(FRAMES))
    src = geo.render(work, (W, H), CAM, KEY, {f"{f:02d}": scene(f) for f in only})
    for f in only:
        img, pid = paint.paint(src, f"{f:02d}", KEY, (0, 0, 1), tattoo=(spot(lower(f), HAND_LEAN)[1] @ NEAR["H"], 4.9, 0.1, 1.25))
        for name, m in (("bai", (pid > 0) & (pid < 190)), ("tay_gan", (pid >= 200) & (pid < 210)), ("tay_xa", (pid >= 210) & (pid < 300)), ("ao_gan", pid == 300), ("ao_xa", pid == 301)):
            Image.fromarray(np.where(m[..., None], img, 0).astype(np.uint8)).save(os.path.join(work, f"{name}_{f:02d}.png"))
