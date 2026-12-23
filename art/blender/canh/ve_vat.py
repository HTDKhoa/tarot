"""Vẽ bàn gỗ và đồ trên bàn theo lối 2D: mảng phẳng, bóng hình lưỡi liềm ở phía khuất nến, nét viền sẫm, chi tiết kẻ tay. Khung Blender
chỉ cho phối cảnh của bàn và quyển sổ; ấm, chén, chân nến góc ngang vẽ lại ở đây; bản nhìn từ trên của ấm, sổ, chân nến là hình vẽ tay
cắt từ khăn cũ (ve/khan_goc.png).

  python -X utf8 -W ignore art/blender/canh/ve_vat.py <thư mục làm việc của xuat.py> [ảnh soi]
Ghi interior/table_wood{,_doc}.png, table/{ấm, chén, sổ, nến}_{face,top}.png, table/tabletop{,_doc}.png, src/lib/{sceneArt,tableThings}.ts."""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

import ep_pixel as E

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PUB = os.path.join(ROOT, "public", "assets")
LOP = sys.argv[1]
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
thang = lambda s: [hexa(c) for c in s.split()]
doi = lambda m, dx, dy: nd.shift(m.astype(np.uint8), (dy, dx), order=0, cval=0) > 0
SS = 8


class Hinh:
    """một món đồ: vẽ từng mảng lên lưới w × h"""

    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
        s.yy, s.xx = np.mgrid[:h, :w]

    def mang(s, ve):
        """mảng ô mà hình vẽ phủ quá nửa"""
        im = Image.new("L", (s.w * SS, s.h * SS))
        ve(ImageDraw.Draw(im))
        return np.asarray(im, float).reshape(s.h, SS, s.w, SS).mean((1, 3)) > 127

    def bd(s, cx, cy, rx, ry):
        return ((s.xx - cx) / rx) ** 2 + ((s.yy - cy) / ry) ** 2 <= 1

    def dg(s, *p):
        return s.mang(lambda d: d.polygon([(x * SS, y * SS) for x, y in p], fill=255))

    def to(s, m, c):
        s.a[m] = (*(hexa(c) if isinstance(c, str) else c), 255)

    def khoi(s, m, t, sang=(3, -2), day=0):
        """t: viền, bóng, nền, sáng. Bóng là lưỡi liềm ở phía khuất nến, viền sẫm chạy quanh, mỏng dần ở phía được chiếu"""
        s.to(m, t[2])
        s.to(m & ~doi(m, *sang), t[1])
        trong = nd.binary_erosion(m, iterations=2)
        s.to(trong & ~doi(trong, -max(1, sang[0] // 2), -min(-1, sang[1] // 2)) & ~(m & ~doi(m, *sang)), t[3])
        ria = m & ~nd.binary_erosion(m)
        s.to(ria, t[1])
        s.to(ria & ~doi(m, 1, -1), t[0])


def cat(a):
    y, x = np.nonzero(a[..., 3])
    return a[y.min():y.max() + 1, x.min():x.max() + 1], int(x.min()), int(y.min())


def luu(a, p):
    Image.fromarray(a).save(os.path.join(PUB, p), optimize=True)


VAT = {}
nho = {}


def ghi(ten, kieu, a, chan, lua=None):
    c, x0, y0 = cat(a)
    d = dict(w=c.shape[1], h=c.shape[0], foot=[int(chan[0] - x0), int(chan[1] - y0)])
    if lua:
        d["flame"] = [int(lua[0] - chan[0]), int(lua[1] - chan[1])]
    VAT.setdefault(ten, {})[kieu] = d
    nho[ten, kieu] = c
    luu(c, f"table/{ten}_{kieu}.png")


# ---------------------------------------------------------------- góc mặt Nguyệt: đồ đứng thẳng, nến ở bên phải
DAT = thang("#1a1018 #33222b #4b3236 #6b4842")                        # ấm đất nung
MEN = thang("#1d1826 #4a4560 #766e87 #a498a6")                        # chén men xám lam, cùng loại với bình trên kệ
THAU = thang("#24141c #56352c #8f6239 #c8964c")                       # chân nến thau
SAP = thang("#8f6248 #cfa27a #f0d6a8 #fff3d2")

h = Hinh(60, 36)
quai = h.mang(lambda d: d.arc([37 * SS, 7 * SS, 57 * SS, 27 * SS], -165, 150, fill=255, width=int(3.6 * SS)))
h.khoi(quai, DAT, (1, -1))
voi = h.dg((1.5, 10), (7.5, 8.4), (10, 13), (15, 18), (20, 19), (20, 30), (12, 26.5), (6, 19))
h.khoi(voi, DAT, (2, -1))
h.to(h.dg((1.5, 9.8), (7.5, 8.3), (8, 9.8), (2.2, 11.4)), DAT[0])
than = h.bd(30, 21, 17, 12) & (h.yy < 32) | h.dg((20, 30), (40, 30), (39, 34), (21, 34))
h.khoi(than, DAT, (6, -3))
h.to(h.bd(30, 11.6, 10, 2.4) & ~h.bd(30, 10.8, 10, 2.4), DAT[0])       # khe nắp
h.khoi(h.bd(30, 9.6, 8.6, 3.6) & (h.yy < 12), DAT, (3, -1))
h.khoi(h.bd(30, 4.6, 2.4, 2.4), DAT, (1, -1))
h.to(than & h.bd(37.5, 15.5, 2.6, 2.2), "#8b6353")                     # đốm men bắt nến
h.to(than & h.bd(38.4, 15, 1.2, 1.2), "#c39a77")
h.to(than & (h.yy == 33), DAT[0])
for x, y in ((24, 22), (25, 21), (26, 21), (27, 22), (28, 23), (29, 23), (30, 22), (27, 24), (26, 25)):      # cành khắc trên thân
    h.a[y, x, :3] = DAT[1]
ghi("teapot", "face", h.a, (30, 32))
voi_dinh = (4 - 30, 9 - 32)

h = Hinh(32, 20)
h.khoi(h.bd(15.5, 15, 14.5, 3.6), MEN, (3, -1))
h.khoi(h.bd(15.5, 14.4, 8.5, 1.8), MEN, (2, -1))
h.khoi(h.mang(lambda d: d.arc([21 * SS, 5 * SS, 29 * SS, 13 * SS], -100, 110, fill=255, width=int(1.7 * SS))), MEN, (1, -1))
h.khoi(h.dg((6, 5), (25, 5), (23.5, 11), (20, 14.8), (11, 14.8), (7.5, 11)), MEN, (4, -1))
h.khoi(h.bd(15.5, 5, 9.6, 2.7), [MEN[1], MEN[2], MEN[3], MEN[3]], (2, 0))
h.to(h.bd(15.5, 5.3, 7.8, 1.7), "#4a2a22")
h.to(h.bd(18.5, 5.3, 3, .8), "#a8683a")
h.to((h.yy == 9) & (h.xx > 8) & (h.xx < 23) & (h.xx % 3 > 0), "#3d4a78")   # đường men lam
ghi("cup", "face", h.a, (15, 15))


def chan_nen(w, tien, day_sap, dinh_sap, r_sap):
    """chân nến tiện: `tien` là (hàng, bán kính) từ đĩa hứng xuống đế"""
    c = (w - 1) / 2
    h = Hinh(w, tien[-1][0] + 4)
    ys = [t[0] for t in tien]
    r = np.interp(np.arange(h.h), ys, [t[1] for t in tien], left=0)
    r[tien[-1][0] + 1:] = 0
    m = np.abs(h.xx - c) <= r[:, None]
    m |= h.bd(c, tien[-1][0], tien[-1][1] - .4, 1.7)
    lech = (h.xx - c) / np.maximum(r[:, None], 1)
    h.to(m, THAU[2])
    h.to(m & (lech < -.35), THAU[1])
    h.to(m & (lech > .1) & (lech < .5) & (r[:, None] > 1.4), THAU[3])
    ria = m & ~nd.binary_erosion(m) & (r[:, None] > 1.4)
    h.to(ria & (lech < 0), THAU[0])
    h.to(ria & (lech >= 0), THAU[1])
    for y in range(1, h.h - 1):                                        # ngấn tiện: chỗ thắt thì tối
        if r[y] and r[y] < r[y - 1] and r[y] <= r[y + 1] and r[y] < 3:
            h.to(m & (h.yy == y), THAU[0])
    s = (np.abs(h.xx - c) <= r_sap) & (h.yy >= dinh_sap) & (h.yy < day_sap)
    h.to(s, SAP[2])
    h.to(s & (h.xx < c - r_sap + 1.5), SAP[1])
    h.to(s & (h.yy < dinh_sap + 5), SAP[3])                            # sáp trong lên gần lửa
    h.to(s & (h.yy < dinh_sap + 5) & (h.xx < c - r_sap + 1), SAP[2])
    h.to(s & (h.yy > day_sap - 4) & (h.xx < c), SAP[0])
    for x, n in ((int(c + r_sap), 7), (int(c - r_sap + 1), 11)):       # sáp chảy
        h.to((h.xx == x) & (h.yy >= dinh_sap + 1) & (h.yy < dinh_sap + n), SAP[2])
        h.to((h.xx == x) & (h.yy == dinh_sap + n), SAP[1])
    h.to((h.xx == int(c)) & (h.yy >= dinh_sap - 2) & (h.yy < dinh_sap), "#2a171c")
    return h, (int(c), tien[-1][0] - 1), (int(c), dinh_sap - 2)


h, chan, lua = chan_nen(21, [(24, 7.5), (25, 7.5), (26, 6), (27, 2.5), (29, 1.5), (31, 1.5), (33, 3), (34, 3), (36, 1.5), (39, 4), (42, 4.5), (45, 3), (48, 1.5), (50, 1.5), (51, 3), (53, 2.5), (54, 4), (55, 5.5), (56, 6.5), (57, 7), (58, 9.5), (60, 9.5)], 24, 3, 2.5)
ghi("candle_a", "face", h.a, chan, lua)
h, chan, lua = chan_nen(21, [(18, 7), (19, 7), (20, 5.5), (21, 2.5), (23, 1.5), (26, 1.5), (28, 3), (30, 3.4), (32, 2.4), (34, 1.5), (39, 1.5), (40, 3), (42, 2.5), (43, 4), (44, 5.5), (45, 6.5), (46, 7), (47, 9), (49, 9)], 18, 3, 2.5)
ghi("candle_b", "face", h.a, chan, lua)

# quyển sổ mở: hình phối cảnh lấy từ khung, thu còn 0,8; chữ chạy theo mặt giấy cong
r = E.ep(os.path.join(LOP, "do_mat"))
ten = np.array([r["ten"].get(str(i), "") for i in range(int(r["V"].max()) + 1)])[r["V"]][124:166, 258:368]
hh, ww = int(ten.shape[0] * .8), int(ten.shape[1] * .8)
ten = ten[(np.arange(hh) / .8 + .4).astype(int)][:, (np.arange(ww) / .8 + .4).astype(int)]
h = Hinh(ww, hh)
bia, giay, mep = ten == "bia_so", nd.binary_closing(ten == "trang_so", np.ones((3, 3))), ten == "mep_giay"
h.to(bia, "#4d2430")
h.to(bia & ~doi(bia, 0, 1), "#7a3f49")
h.to(bia & ~doi(bia, 0, -1), "#2a1420")
h.to(mep, "#a98b78")
h.to(mep & (h.yy % 2 == 0), "#7d6258")
h.to(giay, "#d3b698")
dinh = np.where(giay.any(0), giay.argmax(0), 0)
gay = (ww * .515 + (h.yy - 6) * .2).astype(int)                       # gáy sổ
xa = h.xx - gay
h.to(giay & (xa < 0) & (xa > -5), "#b3967f")
h.to(giay & (xa >= 0) & (xa < 3), "#c2a48a")
h.to(giay & (np.abs(xa) < 1), "#7d6258")
h.to(giay & (h.yy == dinh[None]), "#ecd5b4")
dong = h.yy - dinh[None]
chu = giay & (dong > 2) & (dong % 3 == 1) & (np.abs(xa) > 6) & nd.binary_erosion(giay, np.ones((3, 9)))
h.to(chu & ((h.xx * 5 + dong * 11) % 13 < 9), "#93705f")
but = np.isin(ten, ("but", "ngoi_but"))
h.to(but, "#1d1420")
h.to(but & ~doi(but, -1, 0), "#54384a")
h.to(ten == "ngoi_but", "#c8964c")
y, x = np.nonzero(giay | bia | mep)
ghi("book", "face", h.a, ((x.min() + x.max()) // 2, (y.min() + y.max()) // 2 + 2))

# ---------------------------------------------------------------- góc mặt bàn: hình vẽ tay của khăn cũ
khan = np.array(Image.open(os.path.join(HERE, "ve", "khan_goc.png")).convert("RGB"))


def khoanh(x0, y0, k, *da_giac, hinh=()):
    """khoanh vùng trên ảnh phóng k lần cắt từ (x0, y0)"""
    im = Image.new("L", (khan.shape[1] * 4, khan.shape[0] * 4))
    d = ImageDraw.Draw(im)
    for p in da_giac:
        d.polygon([((x / k + x0) * 4, (y / k + y0) * 4) for x, y in p], fill=255)
    for a, b, c, e in hinh:
        d.ellipse([((a / k + x0) * 4), (b / k + y0) * 4, (c / k + x0) * 4, (e / k + y0) * 4], fill=255)
    return np.asarray(im, float).reshape(khan.shape[0], 4, khan.shape[1], 4).mean((1, 3)) > 127


def tren(ten_, m, chan, lua=None, lat=False, bong=True):
    a = np.dstack([khan, m * np.uint8(255)])
    a[~m] = 0
    if bong:                                                           # bóng tiếp xúc: nến ở trên, bên phải
        q = doi(m, 3 if lat else -3, 3) & ~m
        a[q] = (12, 6, 14, 120)
    if lat:
        a = a[:, ::-1]
        chan = (khan.shape[1] - 1 - chan[0], chan[1])
    ghi(ten_, "top", a, chan, lua)


nen_khan = np.linalg.norm(khan.astype(float) - (37, 23, 36), axis=-1) < 9
am = khoanh(90, 0, 5, [(716, 100), (735, 76), (775, 74), (812, 86), (850, 66), (930, 62), (990, 85), (1025, 130), (1034, 188), (1062, 168), (1100, 162), (1114, 180), (1100, 202), (1080, 214), (1056, 250), (1030, 264), (1010, 268), (980, 300), (930, 322), (870, 320), (815, 290), (780, 240), (768, 205), (735, 170)])
lo = nd.label(am & nen_khan & (np.mgrid[:450, :800][1] < 252))[0]      # lỗ quai ấm nhìn thấy khăn
if lo.max():
    am &= lo != 1 + np.argmax(nd.sum_labels(np.ones_like(lo), lo, range(1, lo.max() + 1)))
tren("teapot", am, (270, 48), lat=True)
so = khoanh(90, 0, 5, [(540, 138), (735, 452), (727, 472), (510, 582), (470, 606), (435, 602), (215, 716), (195, 706), (38, 388), (48, 366), (62, 350), (215, 262), (280, 260), (314, 262), (330, 225), (480, 152)], [(660, 194), (690, 192), (750, 290), (752, 312), (826, 440), (816, 452), (785, 415), (664, 214)])
tren("book", so, (170, 86), lat=True)
tren("candle_a", khoanh(590, 0, 8, [(222, 226), (310, 226), (310, 300), (222, 300)], [(226, 325), (306, 325), (306, 420), (226, 420)], hinh=[(140, 392, 386, 606), (192, 214, 338, 338)]), (622, 61), (623, 28))
tren("candle_b", khoanh(590, 0, 8, [(468, 474), (552, 474), (552, 540), (468, 540)], [(464, 570), (550, 570), (550, 660), (464, 660)], hinh=[(386, 634, 642, 868), (438, 462, 586, 582)]), (654, 93), (653, 58))
h = Hinh(46, 44)
h.khoi(h.bd(22, 25, 20, 15), MEN, (4, -3))
h.to(h.bd(22, 24.4, 14, 10) & ~h.bd(22, 23.9, 13, 9.3), MEN[1])
h.khoi(h.mang(lambda d: d.arc([30 * SS, 13 * SS, 42 * SS, 24 * SS], -120, 120, fill=255, width=int(2.4 * SS))), MEN, (1, -1))
h.khoi(h.bd(22, 22, 12, 9.6), MEN, (5, -3))
h.khoi(h.bd(22, 17.5, 13, 9.6), [MEN[0], MEN[2], MEN[3], hexa("#cdbdbb")], (3, -2))
h.to(h.bd(22, 18, 10.6, 7.4), "#2c1820")
h.to(h.bd(22, 18.8, 9.8, 6.5), "#5a3224")
h.to(h.bd(26, 16.8, 4.6, 2.4), "#8a5230")
h.to(h.bd(27.6, 16, 1.7, .9), "#e0a868")
q = doi(h.a[..., 3] > 0, -3, 3) & (h.a[..., 3] == 0)
h.a[q] = (12, 6, 14, 120)
ghi("cup", "top", h.a, (22, 25))

# khăn: bỏ sổ và bút vẽ dính trong ảnh (nửa trái soi gương nửa phải)
for f in ("tabletop.png", "tabletop_doc.png"):
    a = np.array(Image.open(os.path.join(HERE, "khan", f)).convert("RGB"))
    a[:, :320] = a[:, 320:][:, ::-1]
    Image.fromarray(a).save(os.path.join(PUB, "table", f), optimize=True)

# ---------------------------------------------------------------- gỗ bàn: mặt trên, gờ, diềm và chân, mỗi mảng một sắc, thớ kẻ tay
GO = thang("#150d15 #25161f #35212a #4a2e33 #6a433d")
TW = {}
rng = np.random.default_rng(8)
for t, f in (("ban_go", "table_wood"), ("ban_go_doc", "table_wood_doc")):
    r = E.ep(os.path.join(LOP, t))
    ten = np.array([r["ten"].get(str(i), "") for i in range(int(r["V"].max()) + 1)])[r["V"]]
    p = np.load(os.path.join(LOP, t, "phap.npy")).astype(np.float32)
    H, W = ten.shape
    p = np.median(p.reshape(H, 4, W, 4, 3).swapaxes(1, 2).reshape(H, W, 16, 3), 2)
    yy, xx = np.mgrid[:H, :W]
    a = np.zeros((H, W, 4), np.uint8)
    mt, ch, di = ten == "mat_ban", ten == "chan_ban", ten == "diem_ban"
    khan_ = ten == "khan"
    truoc = mt & (yy > np.nonzero(khan_.any(1))[0].max())               # gờ trước của mặt bàn
    y0, y1 = np.nonzero(truoc.any(1))[0][[0, -1]]
    to = lambda m, i: a.__setitem__(m, (*GO[i], 255))
    to(mt, 2)
    to(mt & ~truoc & (xx > W // 2), 3)
    to(truoc, 2)
    to(truoc & (yy == y0), 4)
    to(truoc & (yy == y0 + 1), 3)
    to(truoc & (yy == y1 - 4), 1)
    to(truoc & (yy == y1), 0)
    to(di, 1)
    d0 = np.nonzero(di.any(1))[0]
    to(di & (yy <= d0[0] + 5), 0)                                       # bóng mặt bàn đổ xuống diềm
    to(di & (yy == d0[-1]), 0)
    to(di & (yy == d0[-1] - 2), 2)
    lab, n = nd.label(ch)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 60:
            continue
        cot = np.nonzero(m.any(0))[0]
        truoc_ = m.any(1).nonzero()[0][0] <= d0[0] + 2 or cot[-1] - cot[0] > 22
        sang = 1 if cot.mean() < W / 2 else -1                           # chân bàn bắt sáng ở cạnh quay vào trong
        to(m, 1 if truoc_ else 0)
        if truoc_:
            to(m & ~doi(m, 7 * sang, 0), 0)
            tr = nd.binary_erosion(m, iterations=3)
            to(tr & ~doi(tr, -3 * sang, 0), 2)
            to(m & (yy <= d0[0] + 5), 0)
    for _ in range(90):                                                  # thớ gỗ
        y, x, n = int(rng.integers(y0 + 2, d0[-1])), int(rng.integers(0, W)), int(rng.integers(6, 30))
        q = (yy == y) & (xx >= x) & (xx < x + n) & (ten == ten[y, x]) & (truoc | (di & (yy > d0[0] + 6)))
        to(q, (1 if rng.random() < .7 else 3) if truoc[y, x] else (0 if rng.random() < .6 else 2))
    a[khan_] = 0
    c, x, y = cat(a)
    TW[f] = dict(x=60 + x + c.shape[1] / 2, bottom=236 + y + c.shape[0])
    luu(c, f"interior/{f}.png")
    nho[f, ""] = c

# ---------------------------------------------------------------- toạ độ cho code
CHAN = {"teapot": (-44.5, -11.0), "cup": (-50.0, -31.0), "book": (45.5, -46.0), "candle_a": (45.0, -10.5), "candle_b": (54.0, -19.0)}   # cm trên bàn, khớp dung.py
THINGS = {n: dict(u=round(320 + x * 640 / 120), v=round(-y * 640 / 120), top=VAT[n]["top"], face=VAT[n]["face"]) for n, (x, y) in CHAN.items()}
ghi_ = lambda n, s: open(os.path.join(ROOT, "src", "lib", n), "w", encoding="utf-8", newline="\n").write(s)
ghi_("sceneArt.ts", f"""// Sinh bởi art/blender/canh/ve_vat.py: chỗ đặt phòng và gỗ bàn trong khung 640×360 (x: tâm ngang, bottom: cạnh dưới).
export const ROOM = {{ x: 320, bottom: 450 }};
export const TABLE_WOOD = {json.dumps(TW)};
/** Miệng vòi ấm so với điểm chân ấm, góc mặt Nguyệt. */
export const SPOUT = {json.dumps(voi_dinh)};
""")
ghi_("tableThings.ts", f"""// Sinh bởi art/blender/canh/ve_vat.py: đồ vật đứng trên bàn. (u, v) là điểm chân trên khăn (px khăn);
// mỗi thứ có bản nhìn từ trên (top) và bản nhìn ngang (face), foot là điểm chân trong ảnh, flame là đáy ngọn lửa so với chân.
export interface ThingArt {{ w: number; h: number; foot: number[]; flame?: number[] }}
export type ThingName = "teapot" | "cup" | "book" | "candle_a" | "candle_b";
export const TABLE_THINGS: Record<ThingName, {{ u: number; v: number; top: ThingArt; face: ThingArt }}> = {json.dumps(THINGS, indent=2)};
""")

if len(sys.argv) > 2:
    W = Image.new("RGB", (1560, 1330), (52, 34, 52))
    x = y = 6
    cao = 0
    for (n, k), c in sorted(nho.items(), key=lambda e: (e[0][1] == "", e[0][1])):
        im = Image.fromarray(c)
        s = 3 if k == "" else 6
        im = im.resize((im.width * s, im.height * s), 0)
        if x + im.width > 1550:
            x, y, cao = 6, y + cao + 10, 0
        W.paste(im, (x, y), im)
        x, cao = x + im.width + 14, max(cao, im.height)
    W.save(sys.argv[2])
