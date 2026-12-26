"""Tay Nguyệt đặt lá ngay trên bàn, và cánh cửa nhà mở được.

  aseprite -b --script-param src=art/aseprite/nguyet_shuffle/<tệp>.aseprite --script-param out=<lớp> --script-param tag=<dat|bo> --script art/nguyet_v2/tach_lop.lua
  python art/nguyet_v2/tay_dat.py <lớp>

- public/assets/table/hand_place.png: khung 1–9 của place.aseprite, chỉ tay và tay áo (nền trong), bỏ nhịp máy lia, tay áo kéo dài lên
  trên để với tới mép màn ở mọi hàng lá; hàng dưới là bóng của chính dáng ấy. Lá không vẽ: trên bàn là lá DOM thật.
- public/assets/table/laydown.png: thêm khung cuối chỉ còn khăn, để cả bộ nhấc khỏi ô cận mà không để lại bản sao.
- public/assets/forest/door_leaf.png, door_in.png: cánh cửa cắt từ house.png và khoảng sáng sau cửa."""
import sys

import numpy as np
from PIL import Image

L = sys.argv[1]
T = "public/assets/table/"
EXT = 260                     # tay áo dài thêm (px)
# khung -> số hàng đầu tay áo còn nguyên sọc vải, trước khi tới mép cổ tay
FR = {1: 22, 2: 44, 3: 60, 4: 70, 5: 84, 6: 94, 7: 94, 8: 84, 9: 22}


def pan(f):
    s = max(0.0, (f - 8) / 8)
    return round(200 * s * s * (3 - 2 * s))


def lop(tag, name, f):
    try:
        return Image.open(f"{L}/{tag}_{name}_{f:02d}.png").convert("RGBA")
    except FileNotFoundError:
        return Image.new("RGBA", (200, 432))


cells, held = [], []
for f, p in FR.items():
    big = Image.new("RGBA", (460, 432 + EXT))
    arm = lop("dat", "tay", f)
    ao = lop("dat", "ao", f)
    arm.alpha_composite(ao)
    big.paste(arm, (130 + pan(f), EXT))
    a = np.array(ao)
    # tay áo nối dài: lấy hàng vải trên cùng, giữ các sọc chạy tiếp theo đúng hai mép áo (áo rộng dần về phía vai)
    rows = [np.flatnonzero(a[y, :, 3]) for y in range(p)]
    lo = np.polyfit(range(p), [r[0] for r in rows], 1)
    hi = np.polyfit(range(p), [r[-1] for r in rows], 1)
    top = a[0, rows[0][0]:rows[0][-1] + 1]
    b = np.array(big)
    for n in range(1, EXT + 1):
        x0 = rows[0][0] - lo[0] * n
        x1 = rows[0][-1] - hi[0] * n
        for x in range(round(x0), round(x1) + 1):
            t = x + 130 + pan(f)
            if 0 <= t < 460:
                b[EXT - n, t] = top[min(len(top) - 1, max(0, round((x - x0) / (x1 - x0) * (len(top) - 1))))]
    cells.append(b)
    if f <= 5:
        x0, _, x1, y1 = lop("dat", "bai", f).getbbox()
        held.append((f, (x0 + x1) / 2 + 130, y1 + EXT, x1 - x0))
op = np.max([c[:, :, 3] for c in cells], axis=0)
xs, ys = np.flatnonzero(op.max(0)), np.flatnonzero(op.max(1))
X0, X1, Y1 = xs[0] - 1, xs[-1] + 2, ys[-1] + 2
w, h = X1 - X0, Y1
sheet = np.zeros((h * 2, w * len(cells), 4), np.uint8)
for i, c in enumerate(cells):
    k = c[:Y1, X0:X1]
    sheet[:h, i * w:(i + 1) * w] = k
    s = np.zeros_like(k)
    s[k[:, :, 3] > 0] = (11, 4, 8, 255)
    sheet[h:, i * w:(i + 1) * w] = s
im = Image.fromarray(sheet)
im.quantize(64, method=Image.Quantize.FASTOCTREE).save(T + "hand_place.png", optimize=True)
print("ô", w, h, "| lá nằm xuống: tâm x", 122.5 + 130 - X0, "đáy y", 332 + EXT)
for f, x, y, ww in held:
    print("khung", f, "lá cầm lệch", round(x - 122.5 - 130, 1), y - 332 - EXT, "rộng", ww)

d = Image.open(T + "laydown.png")
if d.width == 4800:
    e = lop("bo", "nen", 23)
    for n in ("bac_va_nen", "khan"):
        e.alpha_composite(lop("bo", n, 23))
    full = Image.new("RGB", (5000, 432))
    full.paste(d.convert("RGB"), (0, 0))
    full.paste(e.convert("RGB"), (4800, 0))
    full.quantize(256, dither=Image.Dither.NONE).save(T + "laydown.png", optimize=True)

house = Image.open("public/assets/forest/house.png").convert("RGBA")
house.crop((309, 221, 331, 260)).save("public/assets/forest/door_leaf.png")
# trong cửa: ánh nến theo bậc quanh một ngọn nến thấp, tối dần ra khung
W, H = 22, 39
ink = [(255, 226, 150), (246, 188, 104), (226, 142, 76), (184, 98, 60), (126, 62, 50), (74, 36, 42)]
inn = Image.new("RGB", (W, H))
for y in range(H):
    for x in range(W):
        r = np.hypot((x - 11.5) / 11, (y - 25) / 19)
        inn.putpixel((x, y), ink[min(5, int(r * 4.6 + ((x + y) % 2) * 0.35))])
inn.save("public/assets/forest/door_in.png")
