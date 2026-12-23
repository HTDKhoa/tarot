"""Cảnh xào xong đặt xuống luôn: nối thẳng từ khung cuối của vòng xào (shuffle.py). Xấp trên nhập vào sau bộ bài, tay phải trượt lên
ôm cả bộ (ngón cái giữ cạnh trên, các ngón giữ cạnh dưới), hạ xuống và ngả ra cho bộ nằm úp trên khăn, mở ngón rồi rút tay về. Máy
quay vòng lên trên theo bộ bài trong cùng một cú, trễ hơn tay một nhịp. 24 khung 200×432, 16 hình/giây (nhanh hơn vòng xào để máy đi êm).

  python art/blender/dat_bo.py <thư mục làm việc> [soi] [khung,khung]

`soi`: chỉ xem khối, hai góc (máy quay thật và từ hông). `do`: dò lại thế ôm. Không có thì ra các lớp như shuffle.py cộng khan_XX (khăn),
bong_XX và mep_XX.txt (hàng mép bàn, chỗ đáy bộ bài trên màn) cho dat_bo.lua. Hệ trục và đơn vị như shuffle.py: x sang phải, y lên trên, z về phía người xem, 7 đơn vị = 1 cm."""
import math
import os
import sys

import numpy as np
from PIL import Image

import geo
import hand_rig as hr
import paint
import shuffle as xao
from geo import rot
from hand_rig import unit

KHUNG = 24                                # số khung của dải; mọi mốc dưới đây tính theo nhịp t, mỗi khung đi 11/15 nhịp
NHIP = lambda f: f * 11 / 15
N = 18
W, H, D, K = xao.W, xao.H, xao.D, xao.K
hx, hy = xao.hx, xao.hy
DAY = 17.0                                # bề dày cả bộ khi hai xấp đã nhập
KHAN, MEP = -342.0, -61.0                 # độ cao mặt khăn; mép xa của bàn (z): lúc xào mép bàn nằm đúng hàng 330 như room.lua
CHAM = 11                                 # nhịp bộ bài nằm hẳn xuống khăn: khung 15 (khớp ring trong dat_bo.lua)
DICH = np.array([112.0, KHAN + DAY, 100.0])      # tâm mặt trên bộ bài khi đã nằm
CHUC = 47.0                               # máy cúi tới chừng này độ


def em(a, b, t):
    """0 trước a, 1 sau b, vào ra êm"""
    s = min(1.0, max(0.0, (t - a) / (b - a)))
    return s * s * s * (s * (6 * s - 15) + 10)


def lui(a, b, t):
    """nhanh dần rồi đáp nhẹ: tay buông theo sức nặng của bộ bài"""
    s = min(1.0, max(0.0, (t - a) / (b - a)))
    return s * s * (3 - 2 * s) * 0.55 + (1 - (1 - s) ** 2.4) * s * 0.45


def slerp(A, B, t):
    M = B @ A.T
    g = math.degrees(math.acos(max(-1, min(1, (np.trace(M) - 1) / 2))))
    if g < 1e-4:
        return A
    truc = np.array([M[2, 1] - M[1, 2], M[0, 2] - M[2, 0], M[1, 0] - M[0, 1]])
    return hr.axis_rot(truc, g * t) @ A


def may(t):
    """máy quay: lúc xào nhìn ngang; vòng lên quanh bộ bài và cúi xuống, giữ cùng khoảng cách nên bài không đổi cỡ"""
    u = em(3.0, 13.5, t)
    p = math.radians(CHUC * u)
    back, up = np.array([0, math.sin(p), math.cos(p)]), np.array([0, math.cos(p), -math.sin(p)])
    dau, cuoi = np.array([W / 2, -H / 2, 100.0]), DICH + np.array([-10.0, 0, 0]) - np.array([0, math.cos(math.radians(CHUC)), -math.sin(math.radians(CHUC))]) * 16
    ngam = dau * (1 - u) + cuoi * u
    return dict(at=ngam + back * 500.0, R=np.column_stack([[1, 0, 0], up, back]), f=D, cx=W / 2, cy=H / 2)


def nang(t):
    u = em(3.0, 13.5, t)
    return unit(np.array(xao.KEY) * (1 - u) + np.array([-0.46, 0.80, 0.18]) * u)


# ---------- bộ bài: tâm mặt trước và hướng ----------
c0, R0 = xao.spot(xao.lower(11))
c0 = c0 + R0 @ np.array([0, 0, xao.FRAMES[11][5] - xao.HALF])


def bo(t):
    s = lui(3.5, CHAM, t)
    lech = -14 - 76 * em(4.0, CHAM + 0.15, t)
    c = c0 * (1 - s) + DICH * s
    c = c + np.array([0, 0, 16.0]) * math.sin(math.pi * s)         # đưa ra trước một chút rồi mới đặt
    R = rot("x", lech)
    thap = min((c + R @ np.array([0, y, z]))[1] for y in (-hy, hy) for z in (0, -DAY))
    if thap < KHAN:                                                   # cạnh gần chạm khăn trước, rồi cả bộ ngả xuống
        c = c + np.array([0, KHAN - thap, 0])
    return c, R


# ---------- thế ôm cả bộ, toạ độ theo mặt trước bộ bài (x phải, y cạnh trên, z về phía lưng bàn tay) ----------
OM = dict(thumb=((-16, hy, -7), (0, 0.75, 0.6), (15, 15, 15, -10, 0), 0.3), index=((36, -12, 1), (0.3, -0.2, 0.9), (22, 32, 18, 4, 0), 0.2),
          middle=((24, -hy, -7), (0, -0.75, 0.6), (35, 45, 26, 0, 0), 0.2), ring=((8, -hy, -7), (0, -0.75, 0.6), (42, 50, 28, -2, 0), 0.2),
          pinky=((-8, -hy - 1, -4), (0, -0.75, 0.6), (46, 50, 28, -4, 0), 0.2))


def the_om(yaw, cui, nga, at):
    """hướng tay: yaw độ (0 = ngón chỉ sang phải, âm = chúc xuống cạnh dưới), cui: ngón chúc vào lá, nga: mu tay ngả về phía cạnh trên"""
    a, b = math.radians(yaw), math.radians(cui)
    x = np.array([math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), -math.sin(b)])
    H_ = hr.frame(x, rot("x", -nga) @ np.array([0, 0, 1.0]))
    o = np.array(at, float) - H_ @ np.array([8.5, 0, 0]) * K
    h = geo.HANDS.setdefault(True, hr.Hand(True))
    pose, hut = {}, 0
    for n, (p, mong, dau, wn) in OM.items():
        pose[n], m = hr.solve(h, n, p, H_, o, K, mong, dau, wn=wn)
        hut += m
    cang = sum(max(0, abs(pose[n][3]) - 9) + max(0, pose[n][0] - 60) * .5 + max(0, 6 - pose[n][1]) for n in hr.FINGERS if n != "thumb")
    return H_, o, pose, hut, cang


OM_AT = (-21.9, 2.4, 1.9, (-5.7, -6.3, 41.6))        # tốt nhất trong lượt dò (`do`)
H1, o1, P1, *_ = the_om(*OM_AT)
_a = lambda n, *d: tuple(np.array(P1[n], float) + d)
MO = dict(thumb=_a("thumb", -10, -5, -4, -14, 0), index=_a("index", -6, -10, -6, 2, 0), middle=_a("middle", -13, -9, -5, 1, 0),
          ring=_a("ring", -14, -10, -6, 0, 0), pinky=_a("pinky", -14, -10, -6, -2, 0))
BUONG = dict(thumb=(10, 16, 12, 0, 0), index=(12, 20, 12, 1, 0), middle=(18, 28, 17, 0, 0), ring=(24, 33, 20, -1, 0), pinky=(28, 35, 21, -2, 0))
tron = lambda A, B, u: {n: tuple(np.array(A[n], float) * (1 - u) + np.array(B[n], float) * u) for n in hr.FINGERS}
_Rh = xao.spot(xao.lower(11), xao.HAND_LEAN)[1]
_cl = xao.spot(xao.lower(11))[0] + np.array([0, 0, 8.0])
_fr = xao.FRAMES[11]


def tay_gan(t):
    """tay phải: từ thế đỡ cạnh dưới (shuffle.py) trượt lên ôm cả bộ, đi theo bộ bài, rồi mở ngón rút về phía nàng"""
    c, R = bo(t)
    m = em(0.0, 4.6, t)
    ve = R @ R0.T
    Ha, oa = ve @ _Rh @ xao.NEAR["H"], c + ve @ (_Rh @ xao.NEAR["o"] + _cl - c0)
    Hb, ob = R @ H1, c + R @ o1
    H_ = slerp(Ha, Hb, m)
    o = oa * (1 - m) + ob * m + R @ np.array([-4, -6, 26.0]) * math.sin(math.pi * m)      # vòng ra trước mặt bài, không xuyên qua lá
    A = {n: np.array(xao.NEAR["pose"][n]) * (1 - _fr[6]) + np.array(xao.NEAR["loose"][n]) * _fr[6] for n in hr.FINGERS}
    ho = math.sin(math.pi * m) * .55                                  # đang trượt thì ngón hé ra
    pose = tron(tron(A, P1, m), MO, ho)
    fa, fb = _Rh @ xao.NEAR["fore"], unit(-(R @ H1)[:, 0] + np.array([0, .22, -.05]))
    fore = unit(fa * (1 - m) + fb * m)
    mo, di = em(CHAM + .3, CHAM + 2.0, t), em(CHAM + 1.2, N - 1.6, t)
    pose = tron(tron(pose, MO, mo), BUONG, em(CHAM + 2, N - 1, t))
    o = o + np.array([0, 9.0, 0]) * mo + np.array([-290.0, 96, -90]) * di
    H_ = rot("z", 9 * di) @ H_
    return H_, o, pose, rot("z", 6 * di) @ fore


def xa_spec(t):
    """xấp trên cùng: chìm hẳn xuống sau xấp dưới rồi nhập làm một"""
    a, b = xao.upper(0), (xao.lower(11)[0], xao.lower(11)[1] + 1, 0, 1.165)
    u = em(-.6, 3.0, t)
    return tuple(p * (1 - u) + q * u for p, q in zip(a, b))


def tay_xa_lui(t):
    """tay trái thả xấp trên cùng rồi rút hẳn về trước khi tay phải ôm xong, để hai cánh tay không chồng thành một mảng"""
    return em(1.7, 5.2, t)


def scene(t):
    c, R = bo(t)
    nhap = t >= 3
    objs = geo.plane(400, 0)
    for o in objs:                                                    # mặt khăn nằm ngang trong hệ trục này
        o["V"] = np.array([[-900, KHAN, 900], [900, KHAN, 900], [900, KHAN, MEP], [-900, KHAN, MEP]], float)
    objs += geo.slab(100, c, R, (xao.L0, xao.S0), 0, DAY if nhap else 11.2)
    if not nhap:
        cu, Ru = xao.spot(xa_spec(t))
        objs += geo.slab(101, cu, Ru, (xao.L0, xao.S0), 0, DAY - 11.2)
    di = tay_xa_lui(t)
    if di < .999:
        cu, Ru = xao.spot(xa_spec(t), xao.HAND_LEAN)
        cu = cu + np.array([-270.0, -50, -60]) * di
        objs += xao.arm(dict(xao.FAR, loose=tron(xao.FAR["loose"], BUONG, em(4, 8, t))), 210, cu, rot("z", -10 * di) @ Ru, em(.8, 3.0, t), (),
                        dict(open_at=7.2, length=26, r0=6.6, r1=8.4, hang=.75, folds=6, amp=.13, phase=.4 + .2 * math.sin(t * .5), slant=.5))
    H_, o, pose, fore = tay_gan(t)
    objs += geo.hand(True, H_, o, K, pose, fore, 200, [("index", .6)])
    objs += geo.sleeve(o, o + fore * 10, (.12, -1, 0), 300, open_at=7.0, length=30, r0=6.2, r1=8.0, k=K, hang=.8, folds=7, amp=.13, phase=1.1 - .12 * math.sin(t * .5), slant=.5)
    return objs


HONG = dict(at=(700.0, -80, 120), R=geo.look((700, -80, 120), (100, -230, 60), (0, 1, 0)), f=520, cx=110, cy=110)


def soi(work, ds, nhin):
    """khối trơn, chưa vẽ: xem tư thế và đường đi"""
    mau = {40: (52, 40, 70), 10: (60, 48, 110), 20: (186, 128, 116), 21: (165, 110, 106), 30: (196, 190, 210), 31: (160, 154, 184)}
    hang = []
    for ten, cam, co in nhin:
        o = geo.render(os.path.join(work, ten), co, cam, {f"{f:02d}": nang(NHIP(f)) for f in ds}, {f"{f:02d}": scene(NHIP(f)) for f in ds}, ss=2)
        cot = []
        for f in ds:
            g = {k: np.load(os.path.join(o, f"{k}_{f:02d}.npy")) for k in ("code", "sun", "ao")}
            ma = np.floor(g["code"][..., 2] + 1e-3).astype(int)
            im = np.zeros((*ma.shape, 3)) + [24, 20, 34]
            for k, v in mau.items():
                im[(ma // 10 == k) | ((k == 30) & (ma == 300)) | ((k == 31) & (ma == 301))] = v
            im[ma == 301] = mau[31]
            im[np.isin(ma, (201, 211))] = (150, 136, 200)
            im *= (.45 + .5 * np.clip(g["sun"][..., :1], 0, 1) + .2 * g["ao"][..., :1]) * np.where(ma > 0, 1, 1 / .65)[..., None]
            v = np.round(g["code"][..., 2] * 10)
            net = (np.abs(np.diff(v, axis=0, prepend=v[:1])) > .5) | (np.abs(np.diff(v, axis=1, prepend=v[:, :1])) > .5)
            im[net & (ma > 0) & (ma != 400)] *= .5
            cot.append(np.pad(np.clip(im, 0, 255).astype(np.uint8), ((2, 2), (2, 2), (0, 0))))
        hang.append(np.hstack(cot))
    return hang


# ---------- khăn: nhung tối, viền thêu dọc mép xa, sao thêu; vẽ theo toạ độ thật của mặt bàn nên mở ra đúng phối cảnh khi máy cúi ----------
hx3 = lambda *cs: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in cs])
NHUNG = hx3("#26172c", "#301d37", "#3b2542", "#48304c", "#5c3f56")
VANG = hx3("#6a4526", "#a97a3c")
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
SAO = [(20, 95, 9), (182, 122, 8), (40, 262, 10), (150, 300, 10), (-24, 190, 8), (228, 215, 8), (96, 372, 10), (206, 402, 9), (-6, 420, 9)]


def khan(t):
    """(ảnh khăn, hàng mép bàn)"""
    m = may(t)
    y, x = np.mgrid[0:H, 0:W] + 0.5
    tia = np.stack([(x - m["cx"]) / m["f"], (m["cy"] - y) / m["f"], -np.ones_like(x)], -1) @ np.asarray(m["R"]).T
    s = np.where(tia[..., 1] < -1e-4, (KHAN - m["at"][1]) / np.minimum(tia[..., 1], -1e-4), 0)
    X, V = m["at"][0] + tia[..., 0] * s, m["at"][2] + tia[..., 2] * s - MEP
    on = (s > 0) & (V >= 0)
    mep = int(np.argmax(on.any(1)))
    u = em(3.0, 13.5, t)
    g = 1.1 - np.hypot(x - 168, (y - mep - 20) * 1.5) / 190
    bac = np.clip(np.floor(g * 4 + (np.tile(BAYER, (H // 4, W // 4)) - 0.5) * 0.8), 0, 4) * u      # nhìn ngang thì khăn tối, cúi xuống mới bắt nến
    a = NHUNG[np.floor(bac + np.tile(BAYER, (H // 4, W // 4)) * 0.6 * (u < 1)).astype(int).clip(0, 4)]
    dong = np.abs(np.diff(V, axis=0, append=V[-1:] + 1))                                             # một hàng điểm ảnh dài bao nhiêu trên bàn
    for v in (24, 40):
        a[(V >= v) & (V < v + np.maximum(dong, 1.1)) & (X % 10 < 7.5)] = VANG[1]
    a[(np.abs((X % 20) - 10) / 10 + np.abs(V - 32.6) / 6.4 < 0.55)] = VANG[1]
    for sx, sv, r in SAO:
        dx, dv = np.abs(X - sx), np.abs(V - sv)
        net = ((dx < r) & (dv < np.maximum(dong, 1.1) / 2)) | ((dv < r) & (dx < 0.75))
        a[net] = np.where((np.maximum(dx, dv) < 3)[..., None], VANG[1], VANG[0])[net]
    a[mep] = hx3("#6a4048")[0] * (1 - u) + hx3("#80555a")[0] * u
    return np.dstack([a, np.where(on, 255, 0)]).astype(np.uint8), mep


def toi(a, bac):
    """hạ da và vải xuống `bac` bậc"""
    ra = a.copy()
    for day in (paint.LOOK["cine"]["skin"], paint.LOOK["cine"]["cloth"]):
        for i, c in enumerate(day):
            ra[(a[..., :3] == c).all(-1) & (a[..., 3] > 0), :3] = day[max(0, i - bac)]
    return ra


def ve(work, ds):
    ten = lambda f: f"{f:02d}"
    src = geo.render(work, (W, H), {ten(f): may(NHIP(f)) for f in ds}, {ten(f): nang(NHIP(f)) for f in ds}, {ten(f): scene(NHIP(f)) for f in ds})
    for f in ds:
        t = NHIP(f)
        u = em(0, 5, t)                                               # từ cách chia sắc của vòng xào sang của cảnh đặt bài
        cat = tuple(a * (1 - u) + b * u for a, b in zip((0.20, 0.34, 0.50, 0.80, 0.93), (0.18, 0.32, 0.54, 0.98, 1.08)))
        img, pid = paint.paint(src, ten(f), nang(t), may(t)["R"][:, 2], tattoo=(tay_gan(t)[0], 4.9, 0.1, 1.25), skin_cut=cat, sigma=0.9 + 0.7 * u, least=7 + round(5 * u),
                               goc=1.5, loc=4 if t > 2 else 0)
        for name, m in (("bai", (pid > 0) & (pid < 190)), ("tay_gan", (pid >= 200) & (pid < 210)), ("tay_xa", (pid >= 210) & (pid < 300)), ("ao_gan", pid == 300), ("ao_xa", pid == 301)):
            a = np.where(m[..., None], img, 0).astype(np.uint8)
            if name.endswith("_xa"):                                  # lùi vào bóng của tay kia: tối dần từng bậc trong chính bảng màu
                a = toi(a, (tay_xa_lui(t) > 0.12) + (tay_xa_lui(t) > 0.5))
            Image.fromarray(a).save(os.path.join(work, f"{name}_{ten(f)}.png"))
        k, mep = khan(t)
        Image.fromarray(k).save(os.path.join(work, f"khan_{ten(f)}.png"))
        b = np.zeros((H, W, 4), np.uint8)
        trong = (paint.shadow(src, ten(f), 400) > 0.5) & (k[..., 3] > 0)
        b[trong] = (30, 18, 37, 255)
        b[trong & (k[..., 0] > 100)] = (*VANG[0], 255)                 # chỉ vàng trong bóng vẫn thấy, chỉ sẫm đi
        Image.fromarray(b).save(os.path.join(work, f"bong_{ten(f)}.png"))
        c, R = bo(t)
        q = geo.screen(may(t), c + R @ np.array([0, 0, -DAY]))[0]
        open(os.path.join(work, f"mep_{ten(f)}.txt"), "w").write(f"{mep} {round(q[0])} {round(q[1])}")


if __name__ == "__main__":
    if "do" in sys.argv:                                              # dò thế ôm: mọi ngón chạm đúng chỗ mà khớp vẫn thoải mái
        rng = np.random.default_rng(4)
        kq = []
        for _ in range(420):
            q = (rng.uniform(-42, -8), rng.uniform(-6, 22), rng.uniform(-18, 18), (rng.uniform(-6, 22), rng.uniform(-10, 14), rng.uniform(26, 48)))
            _, _, _, hut, cang = the_om(*q)
            kq.append((hut + cang * .4, hut, cang, [np.round(v, 1).tolist() if isinstance(v, tuple) else round(v, 1) for v in q]))
        for k in sorted(kq, key=lambda k: k[0])[:8]:
            print(k)
    elif "soi" in sys.argv:
        ds = [int(v) for v in sys.argv[-1].split(",")] if sys.argv[-1] != "soi" else range(KHUNG)
        for i, h in enumerate(soi(sys.argv[1], ds, [("that", {f"{f:02d}": may(NHIP(f)) for f in ds}, (W, H)), ("hong", HONG, (220, 220))])):
            Image.fromarray(h).save(os.path.join(sys.argv[1], f"soi_{i}_{ds[0]:02d}.png"))
    else:
        ve(sys.argv[1], [int(v) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(KHUNG))
