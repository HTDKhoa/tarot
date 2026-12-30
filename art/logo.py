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
BRASS, GOLD, FLAME = hx("#87643a"), hx("#c7a05c"), hx("#ecd28e")
BONE, PEARL = hx("#d4c9b8"), hx("#e6dfd5")
MARK, MARK_HI = hx("#573f72"), hx("#6a4d8a")  # bản nhỏ cần vết sáng hơn một bậc
LILAC = hx("#c3b0dc")

N = 48
yy, xx = np.mgrid[0:N, 0:N].astype(float)


def grow(m):
    q = m.copy()
    q[1:] |= m[:-1]
    q[:-1] |= m[1:]
    q[:, 1:] |= m[:, :-1]
    q[:, :-1] |= m[:, 1:]
    return q


def card(x0, y0, x1, y1):
    """Thân lá: viền vàng hai ô, ô ngoài bắt sáng từ trái trên; góc vát. Trả về ảnh và vùng viền."""
    a, edge = np.zeros((N, N, 4), "uint8"), np.zeros((N, N), bool)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            left, top, right, low = x - x0, y - y0, x1 - x, y1 - y
            dx, dy = min(left, right), min(top, low)
            if dx + dy < 2:
                continue
            outer = min(dx, dy) == 0 or dx + dy == 2
            inner = min(dx, dy) == 1 or dx + dy == 3
            a[y, x] = (FLAME if min(left, top) <= min(right, low) else BRASS) if outer else GOLD if inner else NIGHT
            edge[y, x] = outer or inner
    return a, edge


# vầng trăng: đĩa bán kính R, khoét đĩa bán kính HR lệch (HX, HY)
R, HX, HY, HR = 11.2, 4.75, -2.75, 9.4


def crescent(cx, cy):
    m = (np.hypot(xx - cx, yy - cy) <= R) & (np.hypot(xx - cx - HX, yy - cy - HY) > HR)
    # đuôi phải gọt tay cho mượt: phép tính để lại một khấc lõm
    for dx, dy in ((3.5, 6.5), (4.5, 6.5), (5.5, 6.5), (8.5, 5.5)):
        m[int(cy + dy), int(cx + dx)] = True
    return m


def logo():
    a, _ = card(3, 5, 33, 46)
    # vết còn lại trong lá: đúng dáng và cỡ của vầng trăng, để nhìn là hiểu trăng từ đó bước ra
    a[crescent(17.5, 31.5)] = MARK
    cx, cy = 32.5, 13.5
    d = np.hypot(xx - cx, yy - cy)
    hollow = np.hypot(xx - cx - HX, yy - cy - HY)
    # khung hở ra quanh trăng, nền lá chạy liền tới viền tối của trăng; ngoài lá thì để trong
    near = (d <= R + 2.9) & (a[..., 3] > 0)
    a[near] = NIGHT
    a[(hollow <= HR) | ((d <= R + 1.05) & (xx > cx + 4) & (yy < cy))] = 0
    moon = crescent(cx, cy)
    a[grow(moon) & ~moon] = NIGHT
    a[moon] = PEARL
    a[moon & (hollow <= HR + 1.25)] = BONE
    rim = moon & (d > R - 1.12)
    a[rim] = GOLD
    a[rim & (yy < cy - 1)] = FLAME
    return Image.fromarray(a)


SMALL = """
.........fff....
........fppn....
fffffffnfppn....
fgggggnfppn.....
fgnnnnngppn.....
fgnnnnngpppn..n.
fgnnnnngppppnngn
fgnnvnnnggpppgn.
fgnvvnnnnngggn..
fgnvvnnnnnnnn...
fgnvvvnnnngb....
fgnnvvvvnngb....
fgnnnnnnnngb....
ggggggggggbb....
.bbbbbbbbbb.....
................
"""


def small():
    ink = {".": (0, 0, 0, 0), "f": FLAME, "g": GOLD, "b": BRASS, "n": NIGHT, "p": PEARL, "v": MARK_HI}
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
    on(up(big, 15), 1024, DUSK).save(os.path.join(DOC, "anh-dai-dien.png"), optimize=True)


if __name__ == "__main__":
    main()
