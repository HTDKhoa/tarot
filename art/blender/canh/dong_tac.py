"""Khung tham chiếu động tác tay của Nguyệt: chỉ dựng khối (thân, tay, tay áo, bàn, lá bài) để soi tư thế và đường đi, không phải
hình cuối. Hình cuối vẽ 2D theo các khung này.

  python -X utf8 art/blender/canh/dong_tac.py <thư mục làm việc> <ảnh ra> [chi|dat]

Mỗi cột một khung hình, ba hàng ba góc: mắt khách, từ hông, từ trên. Toạ độ cảnh như khoi.py (cm, mặt bàn z = 0, mép xa y = 0)."""
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import geo
import hand_rig as hr
import nguyet
from khoi import hop, unit

VAI, DUOI = nguyet.VAI, 24.5                                     # vai; độ dài cẳng tay


def khuyu(W, k):
    """khuỷu khi ngồi vào bàn: tì ngay sau mép bàn, sát sườn (nằm trọn trong vạt áo choàng), cách cổ tay đúng một cẳng tay. k: 1 tay trái, -1 tay phải"""
    x, z = np.clip(abs(W[0]) * .3 + 14.5, 15.5, 21.5), min(.8, W[2] - 1)
    return np.array([x * k, W[1] + np.sqrt(max(DUOI**2 - (x - W[0] * k) ** 2 - (z - W[2]) ** 2, 100)), z])


def ban_tay(huong, chui, nga, k):
    """hệ trục bàn tay: ngón hướng `huong` (độ, 0 = thẳng về phía khách, dương = sang phải người xem), chúc xuống `chui` độ, mu tay ngả ra ngoài `nga` độ"""
    a, p = np.radians(huong), np.radians(chui)
    u = np.array([np.sin(a), -np.cos(a), 0])
    X = u * np.cos(p) - np.array([0, 0, np.sin(p)])
    n = np.cross(np.cross(X, [0, 0, 1.0]), X)
    s = np.cross(X, unit(n))
    s = s if s[0] * k > 0 else -s                                 # phía ngoài của tay này
    r = np.radians(nga)
    return hr.frame(X, unit(n) * np.cos(r) + s * np.sin(r))


# ngón: gập 3 khớp, xoè, xoay
NGHI = dict(thumb=(10, 14, 10, 4, 0), index=(6, 14, 8, -4, 0), middle=(8, 18, 10, 0, 0), ring=(10, 20, 11, 2, 0), pinky=(12, 20, 11, 6, 0))
RU = dict(thumb=(16, 18, 14, 0, 0), index=(20, 26, 15, -2, 0), middle=(27, 33, 19, 0, 0), ring=(33, 37, 21, 1, 0), pinky=(37, 38, 22, 4, 0))       # nhấc lên: ngón rủ
# chỉ: trỏ duỗi, ba ngón kia buông so le nhưng vẫn thấy đủ đốt. Cuộn sâu quá thì chỉ còn mẩu cụt, bàn tay thành cục vuông
CHI = dict(index=(0, 6, 4, -5, 0), middle=(33, 42, 24, 0, 0), ring=(38, 45, 25, 3, 0), pinky=(36, 44, 24, 7, 0))
TREO = dict(index=(3, 9, 6, -5, 0), middle=(30, 37, 21, 0, 0), ring=(34, 40, 22, 3, 0), pinky=(31, 38, 21, 8, 0))
CHI_TREN = dict(thumb=(4, 8, 10, 8, 0), index=(0, 5, 4, -3, 0), middle=(9, 17, 12, 1, 0), ring=(14, 24, 14, 5, 0), pinky=(16, 26, 15, 10, 0))
TREO_TREN = dict(thumb=(6, 10, 10, 6, 0), index=(4, 9, 6, -3, 0), middle=(8, 16, 11, 1, 0), ring=(12, 21, 13, 5, 0), pinky=(13, 23, 14, 10, 0))
# theo cột lá (cm), góc mắt khách: hướng bàn tay (độ), mu tay ngả (độ), ngón cái. Lá càng ra ngoài, tay càng vươn chéo ra, mu tay ngả về phía khách
# và cái khép dọc theo trỏ; để cái xoè ở hai cột ngoài thì cái và trỏ thành càng cua
COT_LA = (0, 8, 16, 24, 32)
HUONG, HUONG_TREN = (-40, -27, -10, 12, 30), (-36, -22, -8, 6, 18)
NGA = (22, 20, 14, 4, -12)
CAI = ((10, 14, 12, 4, 0), (12, 14, 12, 0, 0), (18, 16, 12, -8, 0), (30, 20, 14, -20, 0), (30, 20, 14, -20, 0))
CO = .8                                                           # góc mắt khách: bàn tay thu lại cho vừa đôi tay đang nghỉ


def chi_bai(x, y=-25.0, tren=False):
    """tay trái chỉ lá ở cột x, bốn dáng: nghỉ; nhấc (tay rút sang bên rồi cổ tay kéo lên, ngón rủ theo); treo trên lá, trỏ đang duỗi;
    chạm (cổ tay hạ, ba ngón kia cuộn thêm). `tren`: bản cho góc nhìn từ trên. Mỗi dáng: hệ trục bàn tay, cổ tay, ngón"""
    h = geo.HANDS.setdefault(False, hr.Hand(False))
    d0 = nguyet.DANG["nghi"]["trai"]
    H0, W0 = hr.frame(d0["X"], d0["Z"]), np.array(d0["co"], float)
    theo = lambda b: np.array([np.interp(x, COT_LA, c) for c in np.atleast_2d(np.array(b, float).T)])
    huong, k = float(theo(HUONG_TREN if tren else HUONG)[0]), 1.0 if tren else CO

    def toi(cao, lui, chui, nga, ngon, xoay=0):
        H = ban_tay(huong + xoay, chui, nga, 1)
        u = np.array([np.sin(np.radians(huong)), -np.cos(np.radians(huong)), 0])
        T = np.array([x, y, .35]) + [0, 0, cao] - u * lui
        return H, T - H @ np.asarray(h.tip("index", ngon["index"])[0]) * k, ngon

    nhac = (ban_tay(-30, 33, 16, 1), np.array([13.5, -6.5, 9.0]), RU)
    if tren:                                                         # góc nhìn từ trên: bàn tay ngả thấp gần song song mặt bàn, trỏ duỗi dọc khăn
        return [(H0, W0, NGHI), nhac, toi(4.2, 2.2, 10, 6, TREO_TREN, -3), toi(0, 0, 13, 8, CHI_TREN)]
    nga, cai = float(theo(NGA)[0]), dict(thumb=tuple(theo(CAI)))
    return [(H0, W0, NGHI), nhac, toi(4.2, 2.2, 20, nga - 2, TREO | cai, -3), toi(0, 0, 23, nga, CHI | cai)]


def vat_tho(ma, *o):
    return [dict(V=q["V"], F=q["F"], C=np.full((len(q["V"]), 3), float(ma)), smooth=0) for q in o]


NGUOI = None


def canh(tay, la=(), kem=True):
    global NGUOI
    if NGUOI is None:
        v = nguyet._than()
        NGUOI = vat_tho(50, dict(V=nguyet.vao_canh(v[0]), F=v[1]))
    o = list(NGUOI) if kem else []
    o += vat_tho(40, hop("ban", "", (-61.5, 61.5), (-69, 0), (-2, 0)))
    for ben, (H, W, ngon) in tay.items():
        phai, k = ben == "phai", -1.0 if ben == "phai" else 1.0
        S, E = VAI[ben], khuyu(W, k)
        ax = unit(E - W)
        m = 200 + 10 * phai
        o += geo.hand(phai, H, W, CO, ngon, ax, m, [("middle", .62)], cut=22)
        o += geo.sleeve(W, E, (0, -.1, -1), 300 + 10 * phai, open_at=8.5, length=22, r0=5.6, r1=5.6, k=1.0, hang=.7, folds=6, amp=.12, slant=.2, bend=(S - E) * .35, knee=.55)
    for c, R, s in la:
        o += geo.slab(100, c, R, s, 0, .12)
    return o


CAMS = {
    "mat": (dict(at=(0, -200, 64), R=np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float), f=500, cx=320 - 220, cy=88 - 130), (200, 175), (.45, -.45, .78)),
    "hong": (dict(at=(230, -40, 45), R=geo.look((230, -40, 45), (0, -8, 9)), f=700, cx=100, cy=85), (200, 150), (.6, -.5, .62)),
    "tren": (dict(at=(8, -14, 260), R=np.eye(3), f=1050, cx=100, cy=75), (200, 170), (.4, .3, .86)),
}
MAU = {40: "#4a5a86", 50: "#6b5a70", 100: "#d8c9a8", 200: "#b98578", 210: "#a06f68", 201: "#9c8cc6", 211: "#9c8cc6", 202: "#dcb463", 212: "#dcb463", 300: "#c9c5d6", 310: "#a29dbb"}


def soi(work, khung, ra, ss=3):
    hang = []
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as ex:                              # ba góc dựng song song
        list(ex.map(lambda t: geo.render(os.path.join(work, t), CAMS[t][1], CAMS[t][0], CAMS[t][2], {f"{i:02d}": q for i, q in enumerate(khung)}, ao=6, ss=ss), CAMS))
    for ten, (cam, co, key) in CAMS.items():
        o = os.path.join(work, ten, "pass")
        cot = []
        for i in range(len(khung)):
            D = {t: np.load(os.path.join(o, f"{t}_{i:02d}.npy")) for t in ("code", "sun", "ao")}
            ma = D["code"][..., 2]
            goc = np.floor(ma + 1e-3).astype(int)
            im = np.zeros((*goc.shape, 3)) + [30, 26, 40]
            for m, c in MAU.items():
                q = goc == m if m not in (200, 210) else (ma >= m - .01) & (ma < m + .95)
                im[q] = [int(c[j:j + 2], 16) for j in (1, 3, 5)]
            sang = .42 + .42 * np.clip(D["sun"][..., 0], 0, 1) + .28 * (D["ao"][..., 0] - .5)
            im *= np.where(goc > 0, sang, 1)[..., None]
            v = np.round(ma * 10)
            net = (np.abs(np.diff(v, axis=0, prepend=v[:1])) > .5) | (np.abs(np.diff(v, axis=1, prepend=v[:, :1])) > .5)
            im[net & (goc > 0)] *= .45
            cot.append(np.pad(np.clip(im, 0, 255).astype(np.uint8), ((2, 2), (2, 2), (0, 0))))
        hang.append(np.hstack(cot))
    Image.fromarray(np.vstack(hang)).save(ra)


if __name__ == "__main__":
    work, ra, viec = sys.argv[1], sys.argv[2], sys.argv[3]
    d = nguyet.DANG["nghi"]["phai"]
    kia = (hr.frame(d["X"], d["Z"]), np.array(d["co"], float), d["ngon"])
    dung_ = hr.axis_rot((0, 0, 1), 90)
    if viec == "chi":
        K = []
        for x in map(float, sys.argv[4].split(",")):
            la = [(np.array([c, -25.0, .12]), dung_, (12.7, 6.9)) for c in (x - 16, x, x + 16)]
            K += [canh(dict(phai=kia, trai=t), la) for t in chi_bai(x)[0 if not K else 2:]]
        soi(work, K, ra)
    elif viec == "dat":                                           # soi cảnh cận đặt bài (art/blender/place.py) từ góc máy của nó, từ hông và từ trên
        import place
        place.SOLVED = place.solve_grip()
        CAMS.clear()
        CAMS.update(
            may=(dict(place.CAM, f=190.0, cx=100, cy=86), (200, 172), place.KEY),
            hong=(dict(at=(20, -95, 14), R=geo.look((20, -95, 14), (-6, 0, 6)), f=560, cx=100, cy=85), (200, 150), (.3, -.6, .7)),
            tren=(dict(at=(-6, 3, 120), R=np.eye(3), f=640, cx=100, cy=85), (200, 170), (.4, .3, .86)))
        MAU.update({101: MAU[100], 400: MAU[40]})
        soi(work, [place.scene(f) for f in map(int, sys.argv[4].split(","))], ra)
