"""Bày tranh căn phòng ra đúng chiều sâu của khung Blender, để máy đi từ hiên qua cửa tới ghế khách (qua_cua.py là bản khối soi trước).

Mỗi mảng là tranh 2D đang dùng trong nhà, đặt đúng quãng xa của nó tính từ ghế khách (mắt ở y = -200, cao hơn khăn 64 cm, tiêu cự 500 px,
chân trời hàng 88): đứng ở ghế nhìn vào thì khớp từng ô với cảnh trong nhà. Vẽ thêm phần ngồi ở ghế không thấy: phần trên của kệ và rèm,
trần, tường bên, sàn từ cửa tới bàn, chân bàn trước.

  python -X utf8 art/blender/canh/ve_loi_vao.py
Đọc public/assets/{interior,table,characters}, ghi public/assets/loi/*.png. src/components/scene/DoorRoom.tsx đặt các mảng này."""
import json
import os
import re

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.join(HERE, "..", "..", "..")
PUB = os.path.join(GOC, "public", "assets")
RA = os.path.join(PUB, "loi")
os.makedirs(RA, exist_ok=True)
F, HANG0, MAT_Z, SAN, TRAN = 500.0, 88.0, 64.0, -74.0, 200.0
rng = np.random.default_rng(7)
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
mo = lambda p: np.array(Image.open(os.path.join(PUB, p)).convert("RGBA"))
luu = lambda a, n, duoi=".png", **k: Image.fromarray(np.clip(np.rint(a), 0, 255).astype(np.uint8)).save(os.path.join(RA, n + duoi), **(k or {"optimize": True}))
s2l = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
l2s = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
hang = lambda z, xa: HANG0 + (MAT_Z - z) * F / xa                      # cao z (cm), xa mắt `xa` cm: hàng trong khung
TS = lambda f: open(os.path.join(GOC, "src", "lib", f), encoding="utf-8").read()
du_lieu = lambda s, ten: json.loads(re.search(ten + r"[^=]*= ([{].*?[}]);", s, re.S).group(1))
KA, TT = TS("keeperArt.ts"), TS("tableThings.ts")
N, BAC, SH, FACE, DO = du_lieu(KA, "const NGUYET"), du_lieu(KA, "const OWL"), du_lieu(KA, "const SHEETS"), du_lieu(KA, "const FACE"), du_lieu(TT, "const TABLE_THINGS")


def de(a, im, x, y):
    """dán im lên a, góc trên trái ở (x, y)"""
    x, y = int(round(x)), int(round(y))
    h, w = im.shape[:2]
    y0, x0, y1, x1 = max(0, y), max(0, x), min(a.shape[0], y + h), min(a.shape[1], x + w)
    s = im[y0 - y:y1 - y, x0 - x:x1 - x].astype(float)
    k = s[..., 3:] / 255
    d = a[y0:y1, x0:x1]
    d[..., :3] = d[..., :3] * (1 - k) + s[..., :3] * k
    if a.shape[2] == 4:
        d[..., 3:] = np.maximum(d[..., 3:], s[..., 3:])


def khung(ten, khung_):
    s = SH[ten]
    i = s["frames"].index(khung_)
    return mo(s["src"].replace("/assets/", ""))[i * (s["h"] + 1):i * (s["h"] + 1) + s["h"]]


# ---------------------------------------------------------------- vách sau và kệ: cách mắt 318 cm, rộng cả phòng (±250 cm), từ trần tới sàn
XA = 318
W, tren = 2 * 393, int(-hang(TRAN, XA))
H = tren + int(round(hang(SAN, XA)))
a = np.zeros((H, W, 3))
r = mo("interior/room.png")[..., :3].astype(float)
g = mo("interior/room_glow.png").astype(float) / 255
rl = s2l(r / 255) + s2l(g[..., :3]) * g[..., 3:] * .9
g = mo("interior/moon_glow.png").astype(float) / 255
rl += s2l(g[..., :3]) * g[..., 3:] * .9
r = l2s(np.clip(rl, 0, 1)) * 255
X0, Y0 = 393 - 320, tren - 20                                          # góc của room.png trong mảng này
GO, NGACH, TUONG = ["#24151f", "#35222d", "#442a38", "#563b44"], "#1b1722", ["#332d42", "#383549"]
a[:] = hexa(TUONG[0])
a[Y0:, X0:X0 + 640] = r[:H - Y0]
giua = slice(X0 + 176, X0 + 464)                                       # giữa hai cột: tường và vành cửa trăng
BUOC = 66                                                              # một ngăn kệ
a[Y0 + 4 - BUOC:Y0 + 4, X0:X0 + 139] = r[4:4 + BUOC, 639:500:-1]           # ngăn trên cùng: đồ của kệ bên kia, soi gương
a[Y0 + 4 - BUOC:Y0 + 4, X0 + 501:X0 + 640] = r[4:4 + BUOC, 138::-1]
y = Y0 + 4 - BUOC
a[:y, X0:X0 + 640] = hexa(NGACH)
a[Y0:Y0 + 4, X0 + 139:X0 + 501] = r[:4, 139:501]
a[:Y0, giua] = hexa(TUONG[1])
for c in list(range(X0 + 139, X0 + 176)) + list(range(X0 + 464, X0 + 501)):    # cột hai bên chạy thẳng lên xà
    a[:Y0, c] = r[0, c - X0]
cu = np.array(Image.open(os.path.join(HERE, "ve", "phong_goc.png")).convert("RGB")).astype(float)
yy, xx = np.mgrid[:H, :W]
dia = (np.hypot(xx - X0 - 319.5, yy - Y0 + 27 - 139.5) < 127.6) & (yy < Y0)
a[dia] = cu[yy[dia] - Y0 + 27, xx[dia] - X0]
for s in (-1, 1):                                                      # đầu kệ ngoài cùng (x = 216 cm) rồi tới tường
    q = (xx - 392.5) * s
    a[(q > 320) & (q < 332)] = hexa(NGACH)
    for k in range(-1, 5):
        v = Y0 + [4, 70, 135, 194, 255][max(k, 0)] - (BUOC if k < 0 else 0)
        a[(q > 320) & (q < 332) & (yy >= v) & (yy < v + 5)] = hexa(GO[1])
    a[(q >= 332) & (q < 340)] = hexa(GO[1])
    a[(q >= 339) & (q < 340)] = hexa(GO[0])
    a[(q > 160) & (q < 340) & (yy < y + 4) & (yy >= y - 3)] = hexa(GO[1])
    a[(q > 160) & (q < 340) & (yy < y - 3)] = hexa(TUONG[0])
xa1, xa0 = int(tren + hang(178, XA)), int(tren + hang(192, XA))        # xà ngang
a[xa0:xa1], a[xa0], a[xa1 - 1], a[:xa0] = hexa(GO[1]), hexa(GO[3]), hexa(GO[0]), hexa(TUONG[0])
a[xa1:xa1 + 5] *= .72
for _ in range(60):
    v, x, n = rng.integers(xa0 + 2, xa1 - 2), rng.integers(0, W - 30), rng.integers(6, 28)
    a[v, x:x + n] = hexa(GO[2 if rng.random() < .5 else 0])
luu(a, "vach")

# ---------------------------------------------------------------- sàn, trần, tường bên: nhìn thẳng góc, 1 px = 1 cm; hàng 0 ở chân vách, hàng cuối ở cửa
SAU = 448                                                              # y 118 .. -330
SANG = ["#1b1220", "#211725", "#271b2b", "#2d2032", "#352737"]
nhip = [2, 3, 2, 1, 3, 2, 2, 3, 1, 2, 3]
x = np.arange(500) - 249.5
tam = np.floor(x / 19.83 + .5).astype(int)
xa = XA + np.arange(SAU) - .0
san = np.zeros((SAU, 500, 3))
for t in np.unique(tam):
    c = tam == t
    san[:, c] = hexa(SANG[nhip[t % 11]])
    for zc in np.arange(80 + (t * 37) % 90, 420, 118) / .4638:         # mối nối ván, cùng chỗ với ve_phong.py
        d = 200 - zc                                                   # y của mối nối
        i = int(118 - d)
        if 0 <= i < SAU:
            san[i, c] = hexa(SANG[0])
for _ in range(620):
    i, j, n = rng.integers(0, SAU), rng.integers(1, 499), rng.integers(8, 34)
    if tam[j] == tam[j - 1]:
        san[i:i + n, j] = hexa(SANG[min(4, nhip[tam[j] % 11] + (1 if rng.random() < .4 else -1))])
for _ in range(90):                                                    # trăng hắt qua cửa sổ: nét ngang đứt
    i, j, n = rng.integers(26, 150), rng.integers(205, 290), rng.integers(5, 20)
    san[i, j:j + n] = hexa("#383549" if rng.random() < .7 else "#454a63")
san[:, np.r_[False, tam[1:] != tam[:-1]]] = hexa(SANG[0])
san[:5] = hexa(SANG[0])
k = np.ones((SAU, 500, 1))
k[92:190, 186:314], k[98:184, 194:306] = .74, .56                        # bóng bàn đổ xuống sàn
luu(san * k, "san")

tr = np.zeros((SAU, 500, 3))
tr[:] = hexa("#1f1621")
tr[:, ::25] = hexa("#150f1a")
for i in range(40, SAU, 96):                                           # xà ngang trên trần
    tr[i:i + 14], tr[i + 14] = hexa("#2b1c28"), hexa("#120c17")
luu(tr, "tran")

b = np.zeros((274, SAU, 3))                                            # tường bên: cột 0 ở chân vách; phần chân ốp gỗ
b[:] = hexa(TUONG[0])
b[:14], b[196:] = hexa(GO[1]), hexa("#2b1a24")
b[14], b[196], b[197:199] = hexa(GO[0]), hexa(GO[2]), hexa(GO[1])
for j in range(0, SAU, 40):
    b[198:, j] = hexa(GO[0])
for j in (150, 300):
    b[:, j:j + 9], b[:, j] = hexa(GO[1]), hexa(GO[2])
for _ in range(46):
    i, j, n = rng.integers(20, 190), rng.integers(0, SAU - 20), rng.integers(5, 16)
    b[i, j:j + n] = hexa(TUONG[1])
luu(b, "hong")

# ---------------------------------------------------------------- rèm: cách mắt 270 cm, treo từ trần, gấu chạm sàn; hai mép ngoài lấy lại phần đã cắt
RXA = 270
RH, ROW0 = int(round(hang(SAN, RXA) - hang(TRAN, RXA))), hang(TRAN, RXA)
goc = np.array(Image.open(os.path.join(HERE, "ve", "rem_goc.png")).convert("RGBA"))
trai, phai = goc[:, :180].copy(), goc[:, 460:].copy()
trai[255:] = phai[255:, ::-1]
c = np.zeros((RH, 724, 4))
d0 = int(round(-ROW0))
for im, x0 in ((trai, 0), (phai, 544)):
    c[d0:d0 + 360, x0:x0 + 180] = im[:min(360, RH - d0)]
    c[:d0, x0:x0 + 180] = im[0]
c = c[:RH]
q = c[-7:, :, 3] > 0
c[-7:, :, :3] *= .7                                                    # gấu rèm
c[:9][c[:9, :, 3] > 0] = [*hexa(GO[0]), 255]
luu(c, "rem")

# ---------------------------------------------------------------- khăn: ánh nến của TablePlane.tsx, sổ và hai cánh tay nằm trên khăn trải ngược phép chiếu ra mặt bàn
A_, K_, B_, Y_ = 0.46875, 0.3375, 54.0, 248.0
nguoi = np.zeros((360, 640, 4))
bong = np.zeros((360, 640, 4))
dat = lambda a, im, at: de(a, im, at["x"] - im.shape[1] / 2, at["bottom"] - im.shape[0])
dat(bong, khung("bong", "nghi"), N["shadow"])
dat(nguoi, mo("characters/nguyet_dau.png"), N["head"])
dat(nguoi, khung("matnho", FACE["mo_kep"]["low"]), N["face_low"])
dat(nguoi, khung("duoi", "nghi"), N["lower"])
dat(nguoi, khung("tren", "nghi"), N["upper"])
dat(nguoi, mo("characters/bac_duoi.png"), BAC)
dat(nguoi, mo("characters/bac_0.png"), BAC)
t = DO["book"]
im, f = mo("table/book_face.png"), t["face"]["foot"]
w = 1 / (1 - K_ * t["v"] / 360)
so = np.zeros((360, 640, 4))
de(so, im, round(320 + (t["u"] - 320) * A_ * w) - f[0], round(Y_ + B_ * t["v"] / 360 * w) - f[1])
UV_NEN = np.array([(DO["candle_a"][k] + DO["candle_b"][k]) / 2 for k in "uv"])
R_BONG = dict(teapot=27, cup=20, candle_a=15, candle_b=15)
for ten, sau in (("khan_ngang", 360), ("khan_doc", 420)):
    k = mo("table/tabletop.png" if sau == 360 else "table/tabletop_doc.png")[..., :3] / 255.0
    v, u = np.mgrid[:sau, :640] + .5
    theu = np.clip((k[..., 0] - k[..., 2] - .1) / .2, 0, 1) * ((u > 14) & (u < 626) & (v > 14) & (v < sau - 14))    # nét thêu vàng, trừ viền gỗ
    m = s2l(k)
    for n, R in R_BONG.items():
        p = np.array([DO[n]["u"], DO[n]["v"]], float)
        di = p - UV_NEN + [.01, 0]
        di /= np.hypot(*di)
        q = np.hypot(u - p[0] - di[0] * R * .35, v - p[1] - di[1] * R * .35)
        z = np.clip((q - R * .7) / (R * .65), 0, 1)
        m *= (1 - .55 * (1 - z * z * (3 - 2 * z)))[..., None]
    pool = 1 / (1 + (np.hypot(u - UV_NEN[0], v - UV_NEN[1]) / 105) ** 2.2)
    st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    trang = st(170, 6, v) * st(300, 60, np.abs(u - 320))
    m = m * (np.array([.7, .66, .82]) + pool[..., None] * [1.35, .72, .3] + trang[..., None] * [.26, .34, .58])
    m += pool[..., None] * [.105, .036, .0095] + trang[..., None] * [.006, .0085, .017]
    m = l2s(np.clip(m, 0, 1)) * 255
    w = 1 / (1 - K_ * v / 360)
    px, py = np.floor(320 + (u - 320) * A_ * w).astype(int), np.floor(Y_ + B_ * v / 360 * w).astype(int)
    trong = (px >= 0) & (px < 640) & (py < 360)
    for lop in (bong, so, nguoi):
        s = np.where(trong[..., None], lop[np.clip(py, 0, 359), np.clip(px, 0, 639)], 0)
        al = s[..., 3:] / 255
        m = m * (1 - al) + s[..., :3] * al
        theu = theu * (1 - al[..., 0])
    luu(np.dstack([m, 255 - theu * 100]), ten, ".webp", lossless=True, quality=100, method=6, exact=True)                        # độ đục 155..255 ghi chỗ nét thêu, cho vệt sáng chạy qua

# ---------------------------------------------------------------- Nguyệt và Bấc: ở mép xa của bàn (cách mắt 200 cm); dưới mặt bàn là bóng váy và chân ghế
day = int(round(hang(SAN, 200)))
ng = np.zeros((day, 640, 4))
ng[:248] = nguoi[:248]
yy, xx = np.mgrid[:day, :640]
vay = (yy >= 248) & (np.abs(xx - 319.5) < 34 + (yy - 248) * .06)
ng[vay] = [*hexa("#1a121e"), 255]
ng[vay & np.isin(np.rint((xx - 319.5) / (34 + (yy - 248) * .06) * 34), (-21, -8, 15))] = [*hexa("#120c17"), 255]
for x0 in (262, 372):
    ng[(yy >= 262) & (xx >= x0) & (xx < x0 + 6)] = [*hexa("#150d14"), 255]
ng[(yy >= 262) & (yy < 269) & (xx >= 258) & (xx < 382) & ~vay] = [*hexa("#1c1118"), 255]
luu(ng[56:, 200:440], "nguoi")                                         # khung x 200..440, y 56..đáy
for ten, k in (("mat_mo", "mo_kep"), ("mat_nua", "nua_kep"), ("mat_nham", "nham_kep")):
    luu(khung("mat", k), ten)
luu(khung("mat_sang", "mo_kep"), "mat_sang")

# ---------------------------------------------------------------- thành bàn: mặt trước và hai chân trước (đủ tới sàn), hai chân sau riêng một mảng
for ten, sau, goc_ in (("ban_ngang", 67.5, "table_wood"), ("ban_doc", 78.75, "table_wood_doc")):
    im = mo(f"interior/{goc_}.png").astype(float)
    h, w, _ = im.shape
    r0 = 450 - h                                                       # hàng khung của mép trên ảnh
    xt = 200 - sau - 1.5                                               # mặt trước bàn cách mắt chừng này
    truoc = int(round(hang(0, 200 - sau)))                             # mép gần của khăn
    full = np.zeros((int(round(hang(SAN, xt))) - truoc, w, 4))
    phan = im[truoc - r0:]
    full[:len(phan)] = phan
    al = phan[..., 3] > 0
    diem = len(al) - 1
    while al[diem].sum() < w * .5:                                     # hàng cuối của diềm: dưới nó chỉ còn chân bàn
        diem -= 1
    dau, cuoi = np.nonzero(al[diem])[0][[0, -1]]
    chan = np.zeros_like(full)
    vung = np.zeros(w, bool)
    vung[dau:dau + 34] = vung[cuoi - 33:cuoi + 1] = True
    full[diem + 1:, ~vung] = 0
    than = im[truoc - r0 + diem + 1:] * vung[None, :, None]
    n, can = len(than), len(full) - diem - 1
    v = diem + 1 + n
    lap = np.concatenate([than[::-1], than])                           # con tiện lặp lại soi gương cho tới sàn
    j = 0
    while v < len(full):
        full[v] = lap[j % len(lap)]
        full[v, :, :3] *= .92
        v, j = v + 1, j + 1
    luu(full, ten)
    if ten == "ban_ngang":
        sau_ = im.copy()
        sau_[:truoc - r0 + diem + 1] = 0
        sau_[:, vung] = 0
        ys = np.nonzero(sau_[..., 3].any(1))[0]
        luu(sau_[ys[0]:], "chan_sau")
        print("chan_sau: hang", r0 + ys[0], "tới 450, rộng", w)
    print(ten, "hang", truoc, "cao", len(full), "rộng", w, "xa", xt)
print("vach", W, H, "tren", tren, "| rem", RH, "hang", round(ROW0, 1), "| nguoi day", day)
print(sum(os.path.getsize(os.path.join(RA, f)) for f in os.listdir(RA)) // 1024, "KiB")
