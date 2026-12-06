"""Cánh tay chỉ bài của Nguyệt, chép từng pixel từ ảnh tham chiếu của chủ dự án (art/nguyet_v2/ref/arm_point_ref_1376x768.webp:
ba dáng trái / giữa / phải trên nền xanh; mỗi dáng là ống tay áo + cẳng tay + bàn tay nằm trên MỘT trục thẳng).

Bước 1 lấy mẫu theo lưới pixel của ảnh (bước 7,17, lệch 5,9 / 3,0; trung vị 3×3 ở tâm ô để khử nhiễu nén).
Bước 2 đổi từng ô sang bảng màu khoá của Nguyệt theo ngưỡng cố định, không vẽ lại hình:
  da: N sáng / m nền / l bóng / b kẽ ngón; nét tối kề da -> h (sprite ngồi cũng viền bàn tay phía bóng bằng h);
  vải: F e d c (4 bậc gom theo màu), nét tối kề vải -> c hoặc d (phía sáng); lòng tay áo a q j; xăm F, móng e.
Bước 3 các sửa tay, có ghi lý do ở từng chỗ: nhẫn vàng, vá vùng dấu mờ của công cụ sinh ảnh, lật gương dáng giữa
(ảnh gốc vẽ nhầm TAY PHẢI; cánh tay chỉ bài là TAY TRÁI của nàng: ngón cái phải ở phía thân nàng).

    python -X utf8 art/nguyet_v2/arm_copy.py            -> art/nguyet_v2/arm_v3/arm_point_{left,center,right}.png
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, "ref", "arm_point_ref_1376x768.webp")
OUT = os.path.join(HERE, "arm_v3")
GRID, OX, OY = 7.17, 5.9, 3.0
PAL = {"F": "#A6A3B5", "e": "#827D97", "d": "#716697", "c": "#625678", "q": "#3A2859", "N": "#BA9791", "m": "#A67D7A",
       "l": "#916363", "h": "#482F2C", "b": "#522941", "O": "#C7A05C", "i": "#87643A", "a": "#3B3040", "j": "#2C2130"}
RUNS = {"left": (6, 65), "center": (84, 105), "right": (125, 185)}   # cột của từng dáng trong ảnh đã lấy mẫu
ROW0 = 9                                                              # hàng đầu có hình
LUM = np.array([0.299, 0.587, 0.114])


def sample():
    a = np.array(Image.open(REF).convert("RGB")).astype(float)
    cols, rows = int((a.shape[1] - OX) / GRID), int((a.shape[0] - OY) / GRID)
    out = np.zeros((rows, cols, 3), np.uint8)
    for j in range(rows):
        y0 = int(round(OY + (j + 0.5) * GRID - 1))
        for i in range(cols):
            x0 = int(round(OX + (i + 0.5) * GRID - 1))
            out[j, i] = np.median(a[y0:y0 + 3, x0:x0 + 3].reshape(-1, 3), 0)
    return out.astype(int)


def classify(s):
    """Ảnh đã lấy mẫu -> lưới ký tự bảng khoá ('.' là trong suốt)."""
    H, W = s.shape[:2]
    r, g, b = s[..., 0], s[..., 1], s[..., 2]
    L = s @ LUM
    bg = (g > 150) & (r < 130) & (b < 130)
    opaque = ~bg & ~((g > r + 25) & (g > b + 25))      # bỏ cả ô ngả xanh (dấu mờ của công cụ sinh ảnh)
    outline = opaque & (L < 62)
    warm = opaque & ~outline & (r > b + 22)
    cool = opaque & ~outline & ~warm
    inner = cool & (L < 95)
    light = cool & ~inner
    lab, n = nd.label(light, structure=np.ones((3, 3)))
    sizes = nd.sum(light, lab, range(1, n + 1))
    sleeve = np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= 40])
    small = light & ~sleeve                              # hình xăm, móng
    out = np.full((H, W), ".", dtype="<U1")

    def ramp(mask, chars):
        cent, lab_ = kmeans2(s[mask].astype(float), len(chars), minit="++", seed=0)
        rank = np.empty(len(chars), int)
        rank[np.argsort(-(cent @ LUM))] = np.arange(len(chars))
        idx = np.full(mask.shape, -1)
        idx[mask] = rank[lab_]
        for _ in range(2):                               # ô lẻ khác bậc với mọi ô kề (nhiễu nén) theo số đông
            for y, x in zip(*np.nonzero(mask)):
                nb = [v for v in idx[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1) if v >= 0]
                if nb.count(idx[y, x]) <= 1 and len(nb) >= 6:
                    idx[y, x] = max(set(nb), key=nb.count)
        for i, ch in enumerate(chars):
            out[mask & (idx == i)] = ch

    ramp(sleeve, "Fedc")
    ramp(inner, "aqj")
    out[warm & (L >= 186)] = "N"
    out[warm & (L >= 140) & (L < 186)] = "m"
    out[warm & (L >= 96) & (L < 140)] = "l"
    out[warm & (L < 96)] = "b"
    out[small & (L >= 160)] = "F"
    out[small & (L < 160)] = "e"

    def at(y, x):
        return out[y, x] if 0 <= y < H and 0 <= x < W else "."

    def around(y, x):
        return [at(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]

    pend = {}
    for y, x in zip(*np.nonzero(outline)):
        nb = around(y, x)
        sk, cl, inn = sum(c in "Nmlb" for c in nb), sum(c in "Fedc" for c in nb), sum(c in "aqj" for c in nb)
        lit = not (y > 0 and opaque[y - 1, x]) or not (x + 1 < W and opaque[y, x + 1])
        edge = lit or not (y + 1 < H and opaque[y + 1, x]) or not (x > 0 and opaque[y, x - 1])
        if sk > 0 and sk >= cl:
            pend[(y, x)] = "h"
        elif cl > 0 and cl >= inn:
            pend[(y, x)] = "d" if edge and lit else "c"
        elif inn > 0:
            pend[(y, x)] = "j"
        else:
            pend[(y, x)] = "?"
    for (y, x), ch in pend.items():
        out[y, x] = ch
    for _ in range(3):                                   # mảng nét dày: ô giữa lấy theo ô nét kề nó
        for (y, x) in pend:
            if out[y, x] == "?":
                nb = [c for c in around(y, x) if c in "hcdj"]
                if nb:
                    out[y, x] = max(set(nb), key=nb.count)
    out[out == "?"] = "h"
    return out


def cut(out, name):
    a, b = RUNS[name]
    sub = out[:, a:b]
    last = np.nonzero((sub != ".").any(1))[0].max()
    return [list(row) for row in sub[ROW0:last + 1]]


def put(m, x, y, s):
    for i, ch in enumerate(s):
        m[y][x + i] = ch


def soften(m):
    """Chấm b lẻ (chấm rải ở khớp ngón, điểm tối lẻ trên mép sáng) -> l: sprite ngồi không có chấm tối rời trên da."""
    def get(x, y):
        return m[y][x] if 0 <= y < len(m) and 0 <= x < len(m[0]) else "."
    todo = []
    for y in range(len(m)):
        for x in range(len(m[0])):
            if m[y][x] == "b":
                n4 = [get(x, y - 1), get(x + 1, y), get(x, y + 1), get(x - 1, y)]
                n8 = [get(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]
                if not any(c in "bh" for c in n4) and sum(c in "bh" for c in n8) <= 1:
                    todo.append((x, y))
    for x, y in todo:
        m[y][x] = "l"
    return m


def build():
    out = classify(sample())
    # TRÁI: đúng tay trái (ngón trỏ ở mép trên-trái, ba ngón co ở phía người xem). Nhẫn vàng vắt chéo gốc ngón trỏ.
    left = soften(cut(out, "left"))
    put(left, 5, 72, "iO")
    put(left, 6, 73, "i")
    # GIỮA: ảnh gốc là tay phải (ngón cái bên phải người xem) -> lật gương cả dáng. Nhẫn vắt ngang ngón trỏ.
    center = soften(cut(out, "center"))
    put(center, 11, 82, "iOii")
    center = [list(reversed(r)) for r in center]
    # PHẢI: đúng tay trái (ngón cái ở phía người xem, chĩa xuống). Dấu mờ của công cụ sinh ảnh đè lên ngón giữa co
    # (dải mỏng lộ dưới gốc ngón trỏ, nét dưới chạy chéo từ (46,77) tới (53,80)) và đầu ngón cái: vá lại theo các ô còn rõ.
    right = soften(cut(out, "right"))
    put(right, 50, 74, "iO")
    put(right, 46, 77, "hhllh")
    put(right, 48, 78, "hllh")
    put(right, 49, 79, "hll")
    put(right, 50, 80, "hh")
    put(right, 43, 80, "ce")
    put(right, 44, 81, "eb")
    put(right, 44, 82, ".b")
    return {"left": left, "center": center, "right": right}


def to_image(m):
    a = np.zeros((len(m), len(m[0]), 4), np.uint8)
    for y, row in enumerate(m):
        for x, ch in enumerate(row):
            if ch in PAL:
                h = PAL[ch]
                a[y, x] = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    return a


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, m in build().items():
        a = to_image(m)
        Image.fromarray(a).save(os.path.join(OUT, f"arm_point_{name}.png"))
        print(name, a.shape[1], "x", a.shape[0])
