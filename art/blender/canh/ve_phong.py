"""Vẽ căn phòng theo lối 2D trên khung Blender: khung cho biết mảng nào là mặt đứng, mặt trên, mặt bên và ánh nến tới đâu; màu là mảng
phẳng ba sắc, nét viền và thớ gỗ kẻ tay. Cửa trăng, sách, bình, cuộn giấy, nến là hình vẽ tay của phòng cũ (ve/phong_goc.png) đặt vào
đúng ngăn kệ, đúng chỗ đứng trong khung mới: cửa trăng nằm ngang tầm mắt nên nhìn thẳng, hình cũ dùng được nguyên từng ô.

  python -X utf8 -W ignore art/blender/canh/ve_phong.py <thư mục làm việc của xuat.py> [ảnh soi]
Ghi public/assets/interior/{room,room_glow,moon_glow,curtains}.png (640×470, hàng 20 là đỉnh khung hình)."""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

import ep_pixel as E

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "..", "..", "..", "public", "assets")
LOP = sys.argv[1]
H, W = 470, 640
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
yy, xx = np.mgrid[:H, :W]
rng = np.random.default_rng(5)

r = E.ep(os.path.join(LOP, "phong"), nang=(1.3, 1.45, 1.3))
ten = np.array([r["ten"].get(str(i), "") for i in range(int(r["V"].max()) + 1)])[r["V"]]
phap = np.load(os.path.join(LOP, "phong", "phap.npy")).astype(np.float32).reshape(H, 4, W, 4, 3).swapaxes(1, 2).reshape(H, W, 16, 3)
phap = np.median(phap, 2)
# nến, lửa và vành cửa của khung chỉ để lấy chỗ: trả ô về tường hay mặt bệ ở sau, rồi vẽ đè hình vẽ tay
MEP_BE = int(np.nonzero(((ten == "mat_buc") & (phap[..., 2] > .5)).sum(1) > 40)[0][0])
bo = np.isin(ten, ("nen", "lua", "tim_lua", "tim_nen", "sap_chay"))
phap[bo] = (0, 0, 1)
ten = np.where(bo, np.where(yy < MEP_BE, "tuong_sau", "mat_buc"), ten)
ten = np.where(np.isin(ten, ("khung_cua", "song_cua", "troi", "trang")) | np.char.startswith(ten, "nui"), "tuong_sau", ten)
DO = ("sach", "gan_sach", "ruot_sach", "sach_nam", "ruot_nam", "binh", "cuon_giay", "vong_giay", "dai_sen", "hat_sen", "de_nghi", "dia_cau", "truc_nghi", "vong_nghi", "chan_nghi")
HANG = [4, 70, 135, 194, 255]                                         # chân đồ trên từng ván kệ
SAU = [2, 68, 133, 190, 248]                                          # mép sau của mặt ván (dưới tầm mắt mới thấy)
vat_ = np.isin(ten, DO)
for h_, s_ in zip(HANG, SAU):
    m_ = vat_ & (yy >= s_) & (yy <= h_ + 4)
    ten[m_], phap[m_] = "van_ke", (0, 0, 1)
    vat_ &= ~m_
ten[vat_] = "hau_ke"
le, n_ = nd.label(ten != "hau_ke")                                    # đốm lẻ sót lại trong ngăn
ten[np.isin(le, 1 + np.nonzero(nd.sum_labels(np.ones_like(le), le, range(1, n_ + 1)) < 60)[0])] = "hau_ke"
la = lambda *n: np.isin(ten, n)
cu = np.array(Image.open(os.path.join(HERE, "ve", "phong_goc.png")).convert("RGB"))

a = np.zeros((H, W, 3), np.uint8)
# thang gỗ: tối, mặt đứng, mặt hắt sáng, nét sáng mép; ba bậc ấm theo ánh nến (màu lấy từ tranh phòng cũ)
GO = [["#1b1220", "#271b2b", "#2f2134", "#3f2e45"], ["#24151f", "#35222d", "#442a38", "#563b44"], ["#321c2c", "#4a2b32", "#5f3a38", "#875647"]]
TUONG = ["#332d42", "#383549", "#484458", "#564957", "#65535a", "#75575a", "#8f6960"]
NGACH = ["#150f1a", "#1b1722", "#201c2b"]

# ---------------------------------------------------------------- gỗ: bậc ấm theo ánh nến của khung, ranh bậc là đường cong liền
SUON = la("than_ke", "van_ke", "vach_ke", "cot", "mat_buc", "nep_buc", "than_buc")
nen = np.log2(np.maximum(r["E"][..., 1], 1e-3))
w = nd.gaussian_filter(SUON.astype(float), 6) + 1e-6
am = np.digitize(nd.gaussian_filter(np.where(SUON, nen, 0), 6) / w, [-1.9, .1])
am = nd.median_filter(am, 9)
tren, ben, duoi = phap[..., 2] > .5, np.abs(phap[..., 0]) > .6, phap[..., 2] < -.5
sac = np.where(tren, 2, np.where(ben | duoi, 0, 1))
G = np.array([[hexa(c) for c in t] for t in GO], np.uint8)
a[SUON] = G[am, sac][SUON]
hau = la("hau_ke") | (~SUON & (ten == ""))
a[hau] = hexa(NGACH[1])


def cham(q, mau):
    q = q & (yy >= 0)
    a[q] = hexa(mau) if isinstance(mau, str) else mau


# hậu kệ: bóng của ván trên và vách trái đổ thành mảng thẳng
bong_tren = np.zeros((H, W), bool)
for k in range(1, 9):
    bong_tren |= hau & np.roll(la("van_ke"), k, 0)
bong_ben = np.zeros((H, W), bool)
for k in range(1, 7):
    bong_ben |= hau & (np.roll(la("than_ke", "vach_ke"), k, 1) | np.roll(la("than_ke", "vach_ke"), -k, 1))
cham(bong_tren | bong_ben, NGACH[0])

# thớ gỗ: nét đứt dài ngắn theo chiều ván, chỉ trên mặt đứng và mặt trên
dung = la("than_ke", "cot", "vach_ke")                                # ván đứng: thớ dọc; còn lại thớ ngang
for _ in range(520):
    y, x = rng.integers(0, H), rng.integers(0, W)
    if not SUON[y, x]:
        continue
    n = int(rng.integers(4, 15))
    ys, xs = (np.arange(y, min(H, y + n)), np.full(min(H, y + n) - y, x)) if dung[y, x] else (np.full(min(W, x + n) - x, y), np.arange(x, min(W, x + n)))
    q = (ten[ys, xs] == ten[y, x]) & (sac[ys, xs] == sac[y, x])
    a[ys[q], xs[q]] = G[am[ys[q], xs[q]], max(0, sac[y, x] - 1) if rng.random() < .7 else sac[y, x] + (sac[y, x] > 0)]

# nét: mép ván hắt sáng ở cạnh trên của mặt đứng, viền tối ở cạnh dưới và chỗ giáp vật khác
mat = la("van_ke", "mat_buc") & (sac == 1)
cham_mep = mat & ~np.roll(mat, 1, 0)
a[cham_mep] = G[am, 3][cham_mep]
cham_day = mat & ~np.roll(mat, -1, 0)
a[cham_day] = G[am, 0][cham_day]
for n in ("than_ke", "cot", "vach_ke"):
    m = la(n) & (sac == 1)
    trai, phai = m & ~np.roll(m, 1, 1), m & ~np.roll(m, -1, 1)
    gan_nen = np.where(xx < 320, phai, trai)                          # cạnh quay về phía nến thì bắt sáng
    xa_nen = np.where(xx < 320, trai, phai)
    a[xa_nen & m] = G[am, 0][xa_nen & m]
    a[gan_nen & m] = G[am, 3][gan_nen & m]

# thân bệ dưới cửa: năm ô ván, mỗi ô một khung chìm
be = la("than_buc")
y0, y1 = np.nonzero(be.any(1))[0][[0, -1]]
x0, x1 = np.nonzero(be.any(0))[0][[0, -1]]
moc = np.linspace(x0, x1 + 1, 7).round().astype(int)
for i, j in zip(moc[:-1], moc[1:]):
    trong = la("than_buc", "nep_buc") & (xx >= i) & (xx < j)
    cham(trong, GO[1][1] if i >= moc[1] and j <= moc[5] else GO[1][1])
    cham(trong & ((xx == i) | (xx == j - 1)), GO[0][0])
    o = trong & (xx >= i + 6) & (xx < j - 6) & (yy >= y0 + 8) & (yy <= y1 - 8)
    cham(o, "#2b1a24")
    cham(o & ((yy == y0 + 8) | (xx == (i + 6 if (i + j) / 2 < 320 else j - 7))), GO[1][0])
cham(la("than_buc", "nep_buc") & (yy < y0 + 3), GO[0][0])

# ---------------------------------------------------------------- tường vôi: phẳng, quầng nến là các vòng đồng tâm, vài vết bay
tuong = la("tuong_sau")
cham(tuong, TUONG[1])
d = np.minimum(np.hypot(xx - 204, (yy - 222) / 1.15), np.hypot(xx - 418, (yy - 226) / 1.15))
for i, R in enumerate((64, 50, 36, 21)):
    cham(tuong & (d < R), TUONG[2 + i])
for x, y, n, c in ((186, 34, 9, 0), (205, 60, 6, 2), (181, 96, 7, 0), (190, 128, 5, 2), (452, 40, 8, 0), (436, 26, 6, 2), (455, 92, 7, 2), (448, 132, 6, 0), (183, 158, 6, 0), (460, 160, 5, 2)):
    cham(tuong & (yy == y) & (xx >= x) & (xx < x + n), TUONG[c])
cham(tuong & np.roll(la("cot"), 1, 1), TUONG[0])
cham(tuong & np.roll(la("cot"), 2, 1), TUONG[0])
cham(tuong & np.roll(la("cot"), -1, 1), TUONG[0])

# ---------------------------------------------------------------- cửa trăng: đĩa vẽ tay của phòng cũ, tâm (320, 139) dời lên ngang tầm mắt
DY = 27
dia = np.hypot(xx - 319.5, yy + DY - 139.5) < 127.6
nguon = np.clip(yy + DY, 0, 359)
o = dia & (yy + DY < 360) & (yy < 239)
a[o] = cu[nguon[o], xx[o]]
vanh = np.hypot(xx - 319.5, yy + DY - 139.5)
cham(tuong & (vanh >= 127.6) & (vanh < 129) & (yy > 60), TUONG[0])   # bóng khung hắt lên tường
cua = o & (vanh < 113)

# ---------------------------------------------------------------- mặt bệ: dải phản chiếu trăng và nến vẽ tay của phòng cũ
mb = la("mat_buc") & (sac == 2)
Y0 = np.nonzero(mb.any(1))[0][0]
q = mb & (yy >= Y0)
a[q] = cu[(yy[q] - Y0) + 274, np.clip(np.where(xx[q] < 320, xx[q] - 14, xx[q] + 8), 0, 639)]
cham(mb & (yy == Y0), "#1e1420")

# ---------------------------------------------------------------- sàn: ván chạy về điểm tụ (320, 108)
san = la("van_san", "duoi_san")
s = (yy - 108.0).clip(1)
u = (xx + .5 - 320) / s / .1437 + .5
tam = np.floor(u).astype(int)
SAN = ["#1b1220", "#211725", "#271b2b", "#2d2032", "#352737"]
nhip = np.array([2, 3, 2, 1, 3, 2, 2, 3, 1, 2, 3])
for t in np.unique(tam[san]):
    cham(san & (tam == t), SAN[nhip[t % 11]])
ke = san & (np.roll(tam, 1, 1) != tam)
cham(ke, SAN[0])
sau = 500 * 64 / s                                                    # quãng xa của điểm trên sàn: mối nối ván, thớ gỗ
for t in np.unique(tam[san]):
    for zc in np.arange(80 + (t * 37) % 90, 420, 118):
        m = san & (tam == t) & (np.abs(sau - zc) < np.maximum(.5 * sau / s, .1))
        cham(m, SAN[0])
for _ in range(260):                                                  # thớ gỗ: nét đứt dọc theo ván
    y, x = int(rng.integers(306, H)), rng.uniform(0, W)
    k = (x - 320) / (y - 108)
    c = SAN[min(4, nhip[int(np.floor(k / .1437 + .5)) % 11] + (1 if rng.random() < .4 else -1))]
    for yk in range(y, min(H, y + int(rng.integers(5, 16)))):
        xk = int(320 + k * (yk - 108))
        if 0 <= xk < W and san[yk, xk] and not ke[yk, xk]:
            a[yk, xk] = hexa(c)
trang_san = (np.abs(xx - 320 - (yy - 108) * .02) < 40 + (yy - 305) * .55) & san & (yy > 330)      # ánh trăng hắt: nét ngang đứt
for _ in range(80):
    y, x, n = int(rng.integers(334, H)), int(rng.integers(230, 420)), int(rng.integers(6, 26))
    m = trang_san & (yy == y) & (xx >= x) & (xx < x + n) & ~ke
    cham(m, "#383549" if rng.random() < .7 else "#454a63")
cham(san & (np.roll(la("than_buc", "than_ke", "van_ke"), 1, 0) | np.roll(la("than_buc", "than_ke", "van_ke"), 3, 0)), SAN[0])

# ---------------------------------------------------------------- đồ trên kệ: cắt từ phòng cũ, đặt lại theo ngăn mới
sang_cu = cu.astype(int).sum(-1)


def dat(x0, y0, x1, y1, x, day, lat=False):
    """cắt (x0..x1, y0..y1) của phòng cũ, bỏ nền ngăn, chân đồ đứng ở hàng `day`, mép trái ở x"""
    m = cu[y0:y1, x0:x1]
    ro = sang_cu[y0:y1, x0:x1]
    nen_ = np.isin(m[..., 0].astype(int) << 16 | m[..., 1].astype(int) << 8 | m[..., 2], [c[0] << 16 | c[1] << 8 | c[2] for c in map(tuple, NEN_NGACH)])
    lab, n = nd.label(nen_)
    bien = np.unique(np.r_[lab[0], lab[:, 0], lab[:, -1], lab[-1]])   # nền ngăn: mảng tối thông ra mép; mảng tối nằm trong đồ thì giữ
    q = ~np.isin(lab, bien[bien > 0])
    q = nd.binary_opening(q, np.ones((2, 2))) & (ro > 90)
    lab, n = nd.label(q)
    for i in range(1, n + 1):
        if (lab == i).sum() < 14:
            q[lab == i] = False
    hs = np.nonzero(q.any(1))[0]
    q, m = q[: hs[-1] + 1], m[: hs[-1] + 1]
    if lat:
        q, m = q[:, ::-1], m[:, ::-1]
    h, w_ = q.shape
    oy = day - h + 1
    vien = np.zeros((H, W), bool)
    for j, i in zip(*np.nonzero(q)):
        Y, X = oy + j, x + i
        if 0 <= Y < H and 0 <= X < W and trong_ngan[Y, X]:
            a[Y, X] = m[j, i]
            vien[Y, X] = True
    bao = nd.binary_dilation(vien) & ~vien & trong_ngan & (yy <= day)
    cham(bao, "#120c17")
    cham(trong_ngan & (yy == day + 1) & nd.binary_dilation(vien, np.ones((3, 5))), GO[0][0])


TOI = [(x, y) for y in range(24, 250, 3) for x in list(range(54, 170, 3)) + list(range(470, 586, 3))]
dem = {}
for x, y in TOI:
    c = tuple(int(v) for v in cu[y, x])
    dem[c] = dem.get(c, 0) + 1
NEN_NGACH = [c for c, n in dem.items() if sum(c) < 118]
trong_ngan = hau | (la("van_ke") & (sac == 2)) | (la("than_ke", "vach_ke") & (sac == 0))

for x0, y0, x1, y1, x, h in (
        (103, 206, 172, 253, 58, 0), (53, 206, 101, 253, 8, 0), (468, 206, 542, 253, 505, 0), (468, 206, 520, 253, 582, 0),          # hàng sát trần
        (52, 25, 172, 79, 16, 1), (52, 86, 106, 146, 16, 2), (113, 86, 171, 146, 78, 2), (52, 153, 171, 200, 14, 3),
        (52, 207, 102, 253, 14, 4), (103, 207, 139, 253, 83, 4), (154, 207, 171, 253, 120, 4), (113, 207, 125, 253, 0, 4),
        (468, 25, 587, 79, 504, 1), (468, 86, 526, 130, 503, 2), (533, 86, 587, 146, 583, 2), (468, 137, 526, 200, 506, 3), (533, 153, 587, 200, 584, 3), (468, 207, 587, 253, 504, 4)):
    dat(x0, y0, x1, y1, x, HANG[h])

# ---------------------------------------------------------------- nến trên bệ: năm cây, sáp chảy, vũng sáp dưới chân
SAP = [hexa(c) for c in ("#8f5f49", "#c8895c", "#e6b57c", "#f7dba6", "#ff9d45", "#ffe9a8", "#3a2027")]
for x, chan, rong, cao in ((187, 253, 5, 14), (204, 250, 8, 25), (221, 254, 6, 18), (419, 251, 7, 21), (406, 254, 5, 12)):
    trai, dinh = x - rong // 2, chan - cao
    nen_phai = x < 320                                                # cạnh khuất ánh trăng thì sẫm hơn
    for i in range(rong):
        k = i if nen_phai else rong - 1 - i
        a[dinh:chan + 1, trai + i] = SAP[1 if k == 0 else 3 if k == rong // 2 else 2]
        a[dinh:dinh + 3, trai + i] = SAP[3]
    a[dinh, trai] = a[dinh + 1, trai] = a[dinh - 1, trai + 1:trai + 3] = SAP[2]                    # miệng nến lõm một bên
    for k, n in ((rong - 1, cao // 2), (1, cao // 3)):                # giọt sáp chảy
        a[dinh + 1:dinh + n, trai + k] = SAP[3]
        a[dinh + n, trai + k] = SAP[0]
    a[chan - 2:chan + 1, trai:trai + rong // 2] = SAP[0]
    a[chan + 1, trai - 1:trai + rong + 1] = SAP[1]
    a[chan + 2, trai:trai + rong] = SAP[6]
    a[dinh - 2:dinh, x] = SAP[6]
    for j, hang in enumerate(("..o..", "..o..", ".oy..", ".oyo.", ".yyo.", "..y..")):
        for i, c in enumerate(hang):
            if c != ".":
                a[dinh - 8 + j, x - 2 + i] = SAP[4 if c == "o" else 5]

luu = lambda im, n: Image.fromarray(im).save(os.path.join(PUB, "interior", n + ".png"), optimize=True)
phong = np.dstack([a, np.full((H, W), 255, np.uint8)])
luu(phong, "room")

# quầng nến lay theo lửa (lớp cộng sáng)
g = np.zeros((H, W, 4), np.uint8)
g[..., :3] = (255, 176, 104)
for R, t in ((64, 14), (50, 26), (36, 40), (21, 58)):                  # trùng vòng sáng vẽ trên tường, không lem lên kệ và khung cửa
    g[(d < R) & tuong & ~o, 3] = t
luu(g, "room_glow")
t = np.zeros((H, W, 4), np.uint8)
tr = cua & (a.astype(int).sum(-1) > 610) & (np.abs(xx - 273) < 20) & (np.abs(yy - 83) < 22)
t[tr] = (226, 232, 255, 255)
luu(t, "moon_glow")

# ---------------------------------------------------------------- rèm và chùm oải hương: hình vẽ tay của phòng cũ, kéo ra hai mép
goc = np.array(Image.open(os.path.join(HERE, "ve", "rem_goc.png")).convert("RGBA"))
RA = 42                                                                # số cột dời ra ngoài cho kệ thoáng
c = np.zeros((H, W, 4), np.uint8)
phai = goc[:, 460:].copy()
trai = goc[:, :180].copy()
trai[255:] = phai[255:, ::-1]                                         # chân rèm trái của ảnh cũ dính lưng ghế: lấy chân rèm phải soi gương
for im, x in ((trai, -RA), (phai, 460 + RA)):
    cot = np.arange(im.shape[1]) + x
    k = (cot >= 0) & (cot < W)
    c[20:380, cot[k]] = im[:, k]
c[:20] = c[20]                                                         # trên đỉnh khung: nếp chạy thẳng lên
c[380:] = c[379]
luu(c, "curtains")

if len(sys.argv) > 2:
    im = Image.fromarray(phong)
    im.alpha_composite(Image.fromarray(c))
    im.crop((0, 0, 640, 400)).resize((1920, 1200), 0).convert("RGB").save(sys.argv[2])
print("mau phong", len(np.unique(a.reshape(-1, 3), axis=0)))
