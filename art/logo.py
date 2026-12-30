"""Logo "trăng rời lá": vầng trăng khuyết vừa bước khỏi khung lá bài, trong lá còn lại vết (chủ dự án chọn 2026-12-30).

Vẽ ở ô gốc 48×48 bằng bảng màu mặt sau lá bài, phóng nearest. Bản 16 ô vẽ riêng vì thu nhỏ bản 48 thì nát.

    python art/logo.py

Ra: src/app/favicon.ico (16, 32, 48), src/app/apple-icon.png, public/assets/logo/nho.png (góc trái đầu trang),
public/assets/logo/chia-se.png (ảnh khi chia sẻ link, 1200×630) và docs/visual/logo/ (bản lớn nền trong, ảnh đại diện).
Không có số ngẫu nhiên, chạy lại ra đúng ảnh cũ.
"""
import io
import os

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
PUB = os.path.join(ROOT, "public", "assets")
DOC = os.path.join(ROOT, "docs", "visual", "logo")


def hx(s):
    return tuple(int(s[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


NIGHT, DUSK = hx("#1c1422"), hx("#2c2130")
BRONZE, BRASS, GOLD, FLAME = hx("#5e442a"), hx("#87643a"), hx("#c7a05c"), hx("#ecd28e")
BONE, PEARL = hx("#d4c9b8"), hx("#e6dfd5")
LAV, LAV_HI = hx("#453159"), hx("#6a4d8a")
LILAC = hx("#c3b0dc")

N = 48
yy, xx = np.mgrid[0:N, 0:N].astype(float)


def disc(cx, cy, r):
    return np.hypot(xx - cx, yy - cy) <= r


def grow(m):
    q = m.copy()
    q[1:] |= m[:-1]
    q[:-1] |= m[1:]
    q[:, 1:] |= m[:, :-1]
    q[:, :-1] |= m[:, 1:]
    return q


def card(a, x0, y0, x1, y1):
    """Thân lá: viền vàng hai ô bắt sáng từ trái trên, một đường chỉ đồng bên trong, góc vát."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            left, top = x - x0, y - y0
            dx, dy = min(left, x1 - x), min(top, y1 - y)
            if dx + dy < 2:
                continue
            c = NIGHT
            if min(dx, dy) == 0 or dx + dy == 2:
                c = FLAME if top == 0 or (left == dx and left <= y1 - y and dy > 0) or (left < 3 and top < 3) else BRASS
            elif min(dx, dy) == 1 or dx + dy == 3:
                c = GOLD if left <= 2 or top <= 2 else BRASS
            elif min(dx, dy) == 3:
                c = BRONZE
            a[y, x] = c


def logo():
    a = np.zeros((N, N, 4), "uint8")
    card(a, 4, 7, 31, 46)
    # vết trăng còn lại trong lá, nằm gọn trong đường chỉ
    mark = disc(17, 29.5, 9.4) & ~disc(21, 27.2, 7.9) & (xx >= 8) & (xx <= 27) & ~((xx > 25) & (yy < 33))
    a[mark] = LAV
    # vầng trăng đã đi: khung hở ra quanh nó, viền tối một ô để còn rõ trên nền sáng
    cx, cy, r = 32.5, 14.5, 12.2
    a[disc(cx, cy, r + 2.1)] = 0
    d = np.hypot(xx - cx, yy - cy)
    moon = disc(cx, cy, r) & ~disc(cx + 5.2, cy - 3, 10.2)
    a[grow(moon) & ~moon] = NIGHT
    a[moon] = PEARL
    a[moon & disc(cx + 5.2, cy - 3, 11.5)] = BONE
    a[moon & (d > r - 1.15)] = GOLD
    a[moon & (d > r - 1.15) & (yy < cy - 1)] = FLAME
    return Image.fromarray(a)


SMALL = """
........fffn....
.......fppn.....
fffffnfppn......
gnnnngppon......
gnnnngpppn......
gnnnngpppon..ng.
gnnvnngppppoopgn
gnvvnnngppppppn.
gnvvnnnnggggggn.
gnvvvnnnnnnnn...
gnnvvvvnnb......
gnnnvvvnnb......
gnnnnnnnnb......
gnnnnnnnnb......
.bbbbbbbb.......
................
"""


def small():
    ink = {".": (0, 0, 0, 0), "f": FLAME, "g": GOLD, "b": BRASS, "n": NIGHT, "p": PEARL, "o": BONE, "v": LAV_HI}
    im = Image.new("RGBA", (16, 16))
    im.putdata([ink[c] for c in SMALL if c != "\n"])
    return im


def up(im, k):
    return im.resize((im.width * k, im.height * k), 0)


def on(im, size, color):
    """Đặt giữa một nền vuông kín, canh theo phần có hình."""
    box = im.getbbox()
    im = im.crop(box)
    out = Image.new("RGBA", (size, size), color)
    out.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return out.convert("RGB")


def text(s, color, k):
    """Chữ VT323 ở đúng cỡ gốc 16 ô, phóng nearest."""
    f = TTFont(os.path.join(ROOT, "src", "app", "fonts", "vt323-400.woff2"))
    f.flavor = None
    raw = io.BytesIO()
    f.save(raw)
    raw.seek(0)
    font = ImageFont.truetype(raw, 16)
    m = Image.new("1", (8 * len(s) + 8, 24))
    d = ImageDraw.Draw(m)
    d.fontmode = "1"
    d.text((3, 3), s, 1, font=font)
    m = m.crop(m.getbbox())
    out = Image.new("RGBA", m.size)
    out.paste(color, mask=m)
    return up(out, k)


def share(mark):
    """Bìa rừng với ngôi nhà sáng đèn, logo và tên nằm trên nền đất tối."""
    w, h = 1200, 630
    scene = up(Image.open(os.path.join(PUB, "fallback", "rung-ngang.png")).convert("RGB"), 2)
    a = np.array(scene.crop((40, 0, 40 + w, h))).astype(float)
    # nền đất tối dần xuống theo từng bậc 6 điểm, cho chữ nổi mà không thành dải mờ mịn
    t = np.clip((np.arange(h) // 6 * 6 - 420) / 72, 0, 1)[:, None, None] * 0.88
    a = a * (1 - t) + np.array(NIGHT[:3]) * 0.55 * t
    im = Image.fromarray(a.astype("uint8")).convert("RGBA")
    mark = up(mark.crop(mark.getbbox()), 3)
    name, house = text("Stray Cards", FLAME, 6), text("Ngôi Nhà Bên Gốc Liễu", LILAC, 3)
    gap = 32
    left = (w - mark.width - gap - max(name.width, house.width)) // 2
    top = h - mark.height - 16
    im.alpha_composite(mark, (left, top))
    x = left + mark.width + gap
    y = top + (mark.height - name.height - 12 - house.height) // 2
    im.alpha_composite(name, (x, y))
    im.alpha_composite(house, (x, y + name.height + 12))
    return im.convert("RGB")


def main():
    for d in (os.path.join(PUB, "logo"), DOC):
        os.makedirs(d, exist_ok=True)
    big, tiny = logo(), small()
    app = os.path.join(ROOT, "src", "app")
    big.save(os.path.join(app, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=[tiny, up(tiny, 2)])
    on(up(big, 3), 180, DUSK).save(os.path.join(app, "apple-icon.png"), optimize=True)
    tiny.save(os.path.join(PUB, "logo", "nho.png"), optimize=True)
    share(big).save(os.path.join(PUB, "logo", "chia-se.png"), optimize=True)
    up(big, 20).save(os.path.join(DOC, "trang-roi-la.png"), optimize=True)
    on(up(big, 14), 1024, DUSK).save(os.path.join(DOC, "anh-dai-dien.png"), optimize=True)


if __name__ == "__main__":
    main()
