"""Tay Nguyệt đặt lá ngay trên bàn, và cánh cửa nhà mở được.

  aseprite -b --script-param src=art/aseprite/nguyet_shuffle/<tệp>.aseprite --script-param out=<lớp> --script-param tag=<dat|bo> --script art/nguyet_v2/tach_lop.lua
  python art/nguyet_v2/tay_dat.py <lớp>

- public/assets/table/tay_dat.png: khung 1–9 của place.aseprite, chỉ tay và tay áo (nền trong), bỏ nhịp máy lia, tay áo vẽ lại
  bằng tay_ao.py cho dài tới mép màn ở mọi hàng lá; hàng dưới là bóng của chính dáng ấy. Lá không vẽ: trên bàn là lá DOM thật.
- public/assets/forest/door_leaf.png: cánh cửa cắt từ house.png."""
import sys

import numpy as np
from PIL import Image

import tay_ao

L = sys.argv[1]
T = "public/assets/table/"
EXT = 410                     # chỗ cho tay áo dài thêm lên trên (px)
# khung -> số hàng đầu tay áo cũ còn nguyên sọc vải (đo hướng cẳng tay từ đó)
FR = {1: 22, 2: 44, 3: 60, 4: 70, 5: 84, 6: 94, 7: 94, 8: 84, 9: 22}

# cửa tay đong đưa theo đà: thu vào lúc hạ xuống, xòe ra lúc chạm khăn (px)
SWAY = {1: -3, 2: -2, 3: 0, 4: 3, 5: 4, 6: 3, 7: 1, 8: -1, 9: -3}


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
    arm = lop("dat", "tay", f)
    a = np.array(lop("dat", "ao", f))
    mid = [np.flatnonzero(a[y, :, 3])[[0, -1]].mean() for y in range(p)]
    lean = np.degrees(np.arctan(np.polyfit(range(p), mid, 1)[0]))
    # cửa tay nằm ngay trên cổ tay, che mép da
    skin = np.array(arm)[:, :, 3]
    y0 = np.flatnonzero(skin.any(1))[0] + 22
    row = np.flatnonzero(skin[y0])
    back, front = tay_ao.draw((432 + EXT, 460), (row[[0, -1]].mean() + 130 + pan(f), y0 + EXT), lean, SWAY[f])
    big = Image.fromarray(back)
    big.alpha_composite(arm, (130 + pan(f), EXT))
    big.alpha_composite(Image.fromarray(front))
    b = np.array(big)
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
im.quantize(64, method=Image.Quantize.FASTOCTREE).save(T + "tay_dat.png", optimize=True)
print("ô", w, h, "| lá nằm xuống: tâm x", 122.5 + 130 - X0, "đáy y", 332 + EXT)
for f, x, y, ww in held:
    print("khung", f, "lá cầm lệch", round(x - 122.5 - 130, 1), y - 332 - EXT, "rộng", ww)

house = Image.open("public/assets/forest/house.png").convert("RGBA")
house.crop((309, 221, 331, 260)).save("public/assets/forest/door_leaf.png")
