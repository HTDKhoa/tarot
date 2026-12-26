"""Chiếu sáng cảnh cận xào bài và đặt bộ bài theo đúng ánh sáng của căn phòng (src/components/scene/roomLight.ts). Không vẽ lại nét nào:
nền là chính mảnh tranh phòng, sáng quanh trăng và quanh nến như nhìn từ ghế khách; tay, bài và khăn ăn nến từ đôi chân nến góc phải.

  aseprite -b --script-param src=art/aseprite/nguyet_shuffle/shuffle.aseprite --script-param out=<lớp> --script-param tag=xao --script art/nguyet_v2/tach_lop.lua
  aseprite -b --script-param src=art/aseprite/nguyet_shuffle/dat_bo.aseprite --script-param out=<lớp> --script-param tag=bo --script art/nguyet_v2/tach_lop.lua
  python art/nguyet_v2/sang_xao.py <lớp> [xao|bo]

Ra public/assets/table/shuffle.webp (12 khung) và laydown.webp (24 khung, thêm khung cuối chỉ còn khăn). Đổi roomLight.ts thì sửa phong() rồi chạy lại."""
import os
import sys

import numpy as np
from PIL import Image

L = sys.argv[1]
A = "public/assets/"
W, H = 200, 432
X0, Y0 = 230, 33              # mảnh cắt của room.png (art/blender/cine_bg.py)
MEP = 330                     # mép bàn lúc xào; nền dính vào mép bàn khi máy cúi xuống
NEN = np.array([176, -62])    # giữa hai ngọn nến trên bàn, tính từ mép bàn


def lin(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def blob(x, y, ax, ay, rx, ry):
    return np.exp(-(((x - ax) / rx) ** 2) - ((y - ay) / ry) ** 2)


def pool(x, y, ax, ay, r):
    v = 1 / (1 + (np.hypot(x - ax, y - ay) / r) ** 2.5)
    k = smooth(0.2, 0.45, v)
    return v * (1 - k) + np.floor(v * 14 + 0.5) / 14 * k


mau = lambda *c: np.array(c, float)
nhan = lambda a, c: a[..., None] * mau(*c)


def phong(x, y):
    """roomLight() của roomLight.ts, trong khung 640×360 (bỏ vệt sáng trên người Nguyệt)"""
    edge = smooth(0.2, 1.05, np.hypot((x - 330) / 290, (y - 185) / 190))[..., None]
    base = mau(0.2, 0.19, 0.31) * (1 - edge) + mau(0.028, 0.032, 0.085) * edge
    trang = mau(0.13, 0.17, 0.36) + nhan(blob(x, y, 273, 66, 62, 58), (0.3, 0.38, 0.55))
    k = (1 - smooth(108, 116, np.hypot(x - 320, y - 93)))[..., None]
    base = base * (1 - k) + trang * k
    return base + nhan(pool(x, y, 454, 204, 80) + 0.6 * pool(x, y, 199, 207, 46), (1, 0.62, 0.35))


y, x = np.mgrid[0:H, 0:W] + 0.5
mo = lambda n: np.array(Image.open(f"{A}interior/{n}.png").convert("RGBA"))[Y0:Y0 + MEP, X0:X0 + W]
quang = lambda a, s, c=(255, 255, 255): lin(a[..., :3]) * (a[..., 3:] / 255) * s * lin(c)
fy, fx = np.mgrid[0:MEP, 0:W] + 0.5
fx, fy = fx + X0, fy + Y0 - 20
nen = lin(mo("room")[..., :3]) * np.minimum(phong(fx, fy), 1.08) + quang(mo("moon_glow"), 0.9, (223, 230, 255)) + quang(mo("room_glow"), 0.85)
# dưới bệ cửa: trong phòng chỗ này khuất sau bàn; ở đây chỉ đôi nến trên bàn soi tới
duoi = lin(mo("room")[..., :3]) * (mau(0.09, 0.085, 0.16) + nhan(pool(fx - X0, fy + 20 - Y0, NEN[0], MEP + NEN[1], 46), (1.5, 0.72, 0.34)))
k = smooth(216, 224, fy + 20 - Y0)[..., None]
nen = nen * (1 - k) + duoi * k


def lop(tag, name, f):
    p = f"{L}/{tag}_{name}_{f:02d}.png"
    a = np.array(Image.open(p).convert("RGBA")) if os.path.exists(p) else np.zeros((H, W, 4), np.uint8)
    return lin(a[..., :3]), a[..., 3:] / 255


def bac(v, n):
    """ánh nến đổi theo bậc phẳng, như bóng vẽ tay"""
    return np.floor(v * n + 0.5) / n


def khung(tag, f, names):
    kh = lop(tag, "khan", f)
    mep = int(np.flatnonzero(kh[1][:, 100, 0])[0])
    o = np.zeros((H, W, 3))
    o[:mep] = nen[MEP - mep:]
    nx, ny = NEN[0], mep + NEN[1]
    gan = 1 / (1 + (np.hypot(x - nx, y - ny) / 120) ** 2.5)
    xa = blob(x, y, 20, mep - 270, 130, 150)
    tay = mau(0.36, 0.33, 0.46) + nhan(gan, (0.86, 0.56, 0.3)) + nhan(xa, (0.1, 0.13, 0.26))
    la = mau(0.62, 0.58, 0.72) + nhan(gan, (0.75, 0.5, 0.26))
    khan = mau(0.42, 0.36, 0.42) + nhan(pool(x, y, nx, mep + 6, 60), (1.5, 0.72, 0.3))
    ban = mau(0.34, 0.31, 0.42) + nhan(pool(x, y, nx, ny, 34), (1.0, 0.75, 0.52))
    anh = {"khan": khan, "bui": khan, "bong": khan, "bac_va_nen": ban, "bai": la}
    for n in names:
        c, al = lop(tag, n, f)
        o = o * (1 - al) + c * np.minimum(anh.get(n, tay), 9 if n in ("khan", "bui", "bong") else 1.12) * al
        if n == "bac_va_nen":
            o = o + nhan(bac(blob(x, y, nx, ny - 6, 34, 34), 6), (0.05, 0.02, 0.005)) * (y < mep)[..., None]
    return srgb(o)


def dai(tag, n, names, ten, cuoi=False):
    cells = [khung(tag, f, names) for f in range(n)]
    if cuoi:
        cells.append(khung(tag, n - 1, ["khan", "bac_va_nen"]))
    # gộp màu về 250 cho nhẹ; màu nào bị kéo đi xa (trăng ngoài cửa, móng tay và trăng tím trên mu bàn tay) thì giữ lấy màu của nó
    a = np.clip(np.rint(np.concatenate(cells, 1)), 0, 255).astype(np.uint8)
    im = Image.fromarray(a)
    b = np.array(im.quantize(250, kmeans=2, dither=Image.Dither.NONE).convert("RGB"))
    xa = np.abs(b.astype(int) - a).max(-1) > 12
    b[xa] = a[xa] // 8 * 8 + 4
    im = Image.fromarray(b)
    im.save(A + "table/" + ten, lossless=True, quality=100, method=6)
    print(ten, im.size, os.path.getsize(A + "table/" + ten) // 1024, "KB")


TAY = ["tay_xa", "ao_xa", "bai", "tay_gan", "ao_gan"]
if "bo" not in sys.argv[2:]:
    dai("xao", 12, ["khan", "bac_va_nen", *TAY], "shuffle.webp")
if "xao" not in sys.argv[2:]:
    dai("bo", 24, ["khan", "bui", "bong", "bac_va_nen", *TAY], "laydown.webp", True)
