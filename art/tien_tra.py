"""Tranh của bảng quét mã tiền trà (TeaSlip): một lá bài lớn cùng bộ với mặt sau lá bài của Nguyệt.

Lấy thẳng từ public/assets/cards/card_back.png (97×181 phóng ×4): khung vàng và vầng trăng khuyết. Vẽ thêm bằng cùng
bảng màu: các pha trăng từ khuyết tới tròn, hai nhánh oải hương ôm trăng, sao nhỏ.

    python art/tien_tra.py

Ra public/assets/tra/, phóng sẵn ×4 như ảnh lá bài: khung.png (9 mảnh, mỗi góc 18 ô), canh.png, sao.png, trang.png
(các pha xếp ngang). Không có số ngẫu nhiên, chạy lại ra đúng ảnh cũ.
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "..", "public", "assets")
OUT = os.path.join(PUB, "tra")
UP = 4


def hx(s):
    return tuple(int(s[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


# bảng màu của mặt sau lá bài
NIGHT, SHADE, DUSK, LINE = hx("#1c1422"), hx("#211724"), hx("#2c2130"), hx("#3b3040")
BRONZE, BRASS, GOLD, FLAME = hx("#5e442a"), hx("#87643a"), hx("#c7a05c"), hx("#ecd28e")
BONE, PEARL = hx("#d4c9b8"), hx("#e6dfd5")
CRATER = hx("#bfb2a3")
# oải hương: hai bậc tối của lá bài, thêm hai bậc sáng vì ở đây cành ở gần trăng
LAV = [hx("#453159"), hx("#6a4d8a"), hx("#9479b8"), hx("#c3b0dc")]
LEAF = [hx("#3a3350"), hx("#5b5478")]

MOON = [BONE, PEARL, FLAME, GOLD, BRASS]
R = 25.0  # bán kính trăng trên lá bài
W, H = 148, 64  # khổ tranh đầu bảng
CX, CY = 74, 28  # tâm trăng trong khổ ấy


def card_back():
    im = Image.open(os.path.join(PUB, "cards", "card_back.png")).convert("RGBA")
    return np.array(im.resize((im.width // UP, im.height // UP), 0))


def save(a, name):
    im = Image.fromarray(a.astype("uint8"))
    im = im.resize((im.width * UP, im.height * UP), 0)
    im.quantize(64).save(os.path.join(OUT, name), optimize=True) if name == "khung.png" else im.save(os.path.join(OUT, name), optimize=True)


# ---------- khung ----------
def frame(back):
    """Bốn góc cắt nguyên từ lá bài (bỏ 2 ô nền ngoài cùng), cạnh là đoạn trơn lặp được."""
    c = 18
    f = np.zeros((c * 2 + 4, c * 2 + 4, 4), "uint8")
    h, w = back.shape[:2]
    f[:c, :c] = back[2 : 2 + c, 2 : 2 + c]
    f[:c, -c:] = back[2 : 2 + c, w - 2 - c : w - 2]
    f[-c:, :c] = back[h - 2 - c : h - 2, 2 : 2 + c]
    f[-c:, -c:] = back[h - 2 - c : h - 2, w - 2 - c : w - 2]
    f[:c, c:-c] = back[2 : 2 + c, 30:31]
    f[-c:, c:-c] = back[h - 2 - c : h - 2, 30:31]
    f[c:-c, :c] = back[45:46, 2 : 2 + c]
    f[c:-c, -c:] = back[45:46, w - 2 - c : w - 2]
    # nền trong để màu nền của bảng hiện ra
    f[(f[..., :3] == NIGHT[:3]).all(-1)] = 0
    f[(f[..., :3] == (0, 0, 0)).all(-1)] = 0
    return f


# ---------- trăng ----------
S = 52  # khổ một pha
MC = 25.5


def crescent(back):
    """Vầng trăng khuyết nguyên bản trên lá bài."""
    a = back[65:117, 28:80].copy()
    keep = np.zeros(a.shape[:2], bool)
    for c in MOON:
        keep |= (a[..., :3] == c[:3]).all(-1)
    yy, xx = np.mgrid[0:S, 0:S]
    keep &= (xx - 25) ** 2 + (yy - 25) ** 2 <= 26.2**2
    keep &= ~((xx > 34) & (yy > 10) & (yy < 37))  # nét hình học lẫn vào giữa lòng trăng
    a[~keep] = 0
    return a


SEAS = [(31, 15, 6.5, 4.5), (37, 23, 5, 5.5), (27, 26, 4, 3), (33, 35, 6, 3.5), (20, 38, 3.5, 2.5)]


def full():
    """Trăng tròn: cùng lối tô với trăng khuyết: vành vàng, mép dưới trái ấm, thân hai màu kem, vài vùng tối phẳng."""
    yy, xx = np.mgrid[0:S, 0:S]
    d = np.hypot(xx - 25, yy - 25)
    a = np.zeros((S, S, 4), "uint8")
    disc = d <= R + 0.3
    a[disc] = PEARL
    a[disc & (np.hypot(xx - 19, yy - 21) > 25)] = BONE
    for x, y, rx, ry in SEAS:
        a[disc & (((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 <= 1)] = BONE
        a[disc & (((xx - x - 1) / (rx - 2)) ** 2 + ((yy - y - 1) / max(ry - 2, 0.6)) ** 2 <= 1)] = CRATER
    a[disc & (np.hypot(xx - 27.5, yy - 22.5) > 25)] = FLAME
    a[disc & (d > R - 0.75)] = GOLD
    return a


def phases(back):
    """Khuyết (nguyên bản) rồi đầy dần tới tròn; phần chưa sáng là bóng trăng mờ."""
    yy, xx = np.mgrid[0:S, 0:S]
    d = np.hypot(xx - 25, yy - 25)
    ghost = np.zeros((S, S, 4), "uint8")
    ghost[d <= R + 0.3] = DUSK
    ghost[(d <= R + 0.3) & (d > R - 0.75)] = LINE
    lit = full()
    half = np.sqrt(np.maximum(R**2 - (yy - 25) ** 2, 0))
    out = []
    first = ghost.copy()
    c = crescent(back)
    first[c[..., 3] > 0] = c[c[..., 3] > 0]
    out.append(first)
    for k in (-0.38, -0.16, 0.08, 0.32, 0.55, 0.75, 0.9):
        edge = 25 + k * half
        f = ghost.copy()
        on = (lit[..., 3] > 0) & (xx <= edge)
        f[on] = lit[on]
        rim = on & (xx > edge - 1) & (d < R - 0.75)
        f[rim] = GOLD
        out.append(f)
    out.append(lit)
    return np.concatenate(out, 1)


# ---------- oải hương ----------
def bez(p, t):
    a, b, c = (np.array(q, float) for q in p)
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t**2 * c, 2 * (1 - t) * (b - a) + 2 * t * (c - b)


def dot(a, x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < a.shape[1] and 0 <= y < a.shape[0]:
        a[y, x] = c


def stem(a, p, col, t1=1.0):
    for t in np.linspace(0, t1, 160):
        q, _ = bez(p, t)
        dot(a, q[0], q[1], col)


def leaf(a, p, w):
    """Lá dài, bụng rộng giữa, sống lá sáng."""
    for t in np.linspace(0, 1, 120):
        q, v = bez(p, t)
        nrm = np.array([-v[1], v[0]]) / (np.hypot(*v) + 1e-6)
        r = w * np.sin(np.pi * t) ** 0.8
        for s in np.linspace(-r, r, 7):
            dot(a, *(q + nrm * s), LEAF[0])
    stem(a, p, LEAF[1], 0.92)


def sprig(a, p, start, n, big):
    """Một cành: cuống mảnh, rồi các vòng hoa đầy ở gốc và thon về ngọn. Mỗi vòng là một chùm búp xòe theo chiều cành,
    phía trên bắt sáng trăng; giữa hai vòng hở ra một ô cuống."""
    stem(a, p, LAV[0])
    # chia vòng theo độ dài thật của cành, vòng gần ngọn sít hơn
    ts = np.linspace(start, 1, 200)
    pts = np.array([bez(p, t)[0] for t in ts])
    run = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))])
    gaps = np.linspace(1.25, 0.75, n - 1)
    at = np.concatenate([[0], np.cumsum(gaps)]) / gaps.sum() * run[-1]
    for i, d in enumerate(at):
        t = np.interp(d, run, ts)
        q, v = bez(p, t)
        v = v / np.hypot(*v)
        m = np.array([-v[1], v[0]])
        if m[1] > 0:
            m = -m  # m chỉ lên trên: phía trăng rọi
        s = big * (1 - 0.68 * (i / (n - 1)) ** 1.2)
        for side in (-1, 1):
            for u in np.linspace(0, 1, 5):
                for w in np.linspace(0, 1, 4):
                    b = q + m * side * s * u + v * (s * 0.55 * u + w * s * 0.75 * (1 - 0.45 * u))
                    k = 1 if side < 0 else 2
                    if side < 0 and u > 0.7:
                        k = 0
                    dot(a, *b, LAV[k])
        # ánh trăng ở đầu búp phía trên
        dot(a, *(q + m * s + v * s * 0.75), LAV[3])
        if s > 2:
            dot(a, *(q + m * s * 0.5 + v * s * 0.95), LAV[3])
    q, _ = bez(p, 1)
    dot(a, *q, LAV[3])


KNOT = CY + 29


def wing():
    """Nhánh bên phải: ba cành, gốc bắt chéo qua nút buộc; bên trái là ảnh gương."""
    a = np.zeros((H, W, 4), "uint8")
    x, y = CX, KNOT
    leaf(a, ((x + 2, y), (x + 22, y + 3), (x + 38, y - 7)), 1.6)
    sprig(a, ((x - 8, y + 4), (x + 36, y - 2), (x + 69, y - 21)), 0.48, 10, 3.7)
    leaf(a, ((x + 12, y - 1), (x + 27, y - 7), (x + 32, y - 20)), 1.4)
    sprig(a, ((x - 6, y + 5), (x + 36, y - 4), (x + 50, y - 38)), 0.5, 9, 3.5)
    return a


def wings():
    r = wing()
    m = np.roll(r[:, ::-1], 1, axis=1)  # trục gương đi qua CX
    a = m.copy()
    a[r[..., 3] > 0] = r[r[..., 3] > 0]
    # nút buộc vàng ở giữa
    for dx, dy, c in ((-2, 0, BRASS), (-1, 0, GOLD), (0, 0, FLAME), (1, 0, GOLD), (2, 0, BRASS), (-1, 1, BRASS), (0, 1, GOLD), (1, 1, BRASS), (-1, -1, BRASS), (0, -1, GOLD), (1, -1, BRASS), (0, 2, BRASS)):
        dot(a, CX + dx, KNOT + dy, c)
    return a


# ---------- sao ----------
def star(a, x, y, r):
    for i in range(1, r + 1):
        c = GOLD if i < r else BRONZE
        for dx, dy in ((i, 0), (-i, 0), (0, i), (0, -i)):
            dot(a, x + dx, y + dy, c)
    if r > 2:
        for dx, dy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            dot(a, x + dx, y + dy, BRASS)
    dot(a, x, y, PEARL)


def stars():
    a = np.zeros((H, W, 4), "uint8")
    star(a, CX + 47, CY - 19, 4)
    star(a, CX - 60, CY - 14, 3)
    star(a, CX - 36, CY - 24, 2)
    star(a, CX + 65, CY - 5, 2)
    star(a, CX - 44, CY - 8, 1)
    star(a, CX + 33, CY - 26, 1)
    return a


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    back = card_back()
    save(frame(back), "khung.png")
    save(wings(), "canh.png")
    save(stars(), "sao.png")
    save(phases(back), "trang.png")
