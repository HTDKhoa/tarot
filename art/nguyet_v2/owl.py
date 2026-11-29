"""Bấc vẽ lại theo bộ visual mới: cú nhỏ 26×30 (vừa vai Nguyệt mới), không viền đen, sáng từ trái (nến ở mép trái bàn).
4 khung như bộ cũ: 0–1 thở, 2 chớp mắt, 3 nghiêng đầu; mask mắt phát sáng cho khung 0/1 và 3. Lưu kèm .aseprite.

    python -X utf8 art/nguyet_v2/owl.py
"""
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "assets", "characters")
ASE = os.path.join(ROOT, "art", "aseprite", "nguyet_house_v2")
TMP = os.path.join(ROOT, "art", "nguyet_v2", "_layers")
W, H = 26, 30
PAL = {
    "0": "#1E1520", "1": "#2C2130", "2": "#3E3238", "3": "#5A4A4E", "4": "#7A6662", "5": "#A08C80",
    "6": "#CDBFAF", "7": "#E6D9C6", "e": "#ECD28E", "E": "#C7A05C", "p": "#1E1520", "b": "#87643A",
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


class G:
    def __init__(self):
        self.g = [[" "] * W for _ in range(H)]

    def mask(self, fn):
        m = Image.new("L", (W, H), 0)
        fn(ImageDraw.Draw(m))
        return np.array(m) > 0

    def fill(self, m, c):
        for y, x in zip(*np.nonzero(m)):
            self.g[y][x] = c

    def put(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.g[y][x] = c

    def shade(self, m, x0, x1, tones):
        """Tô vùng m theo vị trí ngang: trái sáng, phải tối (tones từ sáng tới tối)."""
        for y, x in zip(*np.nonzero(m)):
            t = (x - x0) / max(1, x1 - x0)
            self.g[y][x] = tones[min(len(tones) - 1, int(t * len(tones)))]

    def img(self):
        a = np.zeros((H, W, 4), np.uint8)
        for y in range(H):
            for x in range(W):
                c = self.g[y][x]
                if c != " ":
                    a[y, x] = rgb(PAL[c]) + (255,)
        return a


def draw(blink=False, tilt=False):
    g = G()
    hx = 1 if tilt else 0
    # thân trước, đầu sau (đầu đè lên vai)
    body = g.mask(lambda d: d.ellipse((5, 14, 20, 28), fill=1))
    g.shade(body, 5, 20, "4332")
    wl = g.mask(lambda d: d.ellipse((4, 15, 9, 27), fill=1))
    g.shade(wl, 4, 9, "432")
    wr = g.mask(lambda d: d.ellipse((16, 15, 21, 27), fill=1))
    g.shade(wr, 16, 21, "211")
    belly = g.mask(lambda d: d.ellipse((8, 16, 17, 27), fill=1))
    g.shade(belly, 8, 17, "6665")
    for y in range(17, 27):  # bụng chuyển tông: mép ngoài trung gian, giữa sáng
        for x in range(8, 18):
            if belly[y, x] and (not belly[y, x - 1] or not belly[y, x + 1]):
                g.put(x, y, "5")
    for y in (18, 21, 24):  # vằn ngực chữ v thưa
        for x in (10, 14):
            g.put(x, y, "4")
            g.put(x + 1, y + 1, "4")
    for x in (9, 10, 11, 14, 15, 16):
        g.put(x, 28, "b")
    for x in (9, 11, 14, 16):
        g.put(x, 29, "2")
    # đầu
    head = g.mask(lambda d: d.ellipse((3 + hx, 3, 22 + hx, 17), fill=1))
    g.shade(head, 3 + hx, 22 + hx, "44332")
    for x in range(7 + hx, 18 + hx):
        g.put(x, 3, "5" if x < 13 + hx else "4")  # đỉnh đầu bắt sáng
    tl = g.mask(lambda d: d.polygon([(4 + hx, 0), (9 + hx, 5), (5 + hx, 6)], fill=1))
    g.fill(tl, "3")
    g.put(4 + hx, 0, "4")
    tr = g.mask(lambda d: d.polygon([(21 + hx, 0), (16 + hx, 5), (20 + hx, 6)], fill=1))
    g.fill(tr, "2")
    g.put(21 + hx, 0, "3")
    # đĩa mặt: bên trái sáng, bên phải trong bóng
    dl = g.mask(lambda d: d.ellipse((6 + hx, 7, 12 + hx, 13), fill=1))
    g.fill(dl, "6")
    dr = g.mask(lambda d: d.ellipse((13 + hx, 7, 19 + hx, 13), fill=1))
    g.fill(dr, "5")
    for (cx, side) in ((9 + hx, "L"), (16 + hx, "R")):
        if blink:
            for x in range(cx - 2, cx + 3):
                g.put(x, 10, "3")
                g.put(x, 11, "4" if side == "L" else "3")
            continue
        # mắt tròn 3×3: tròng vàng, con ngươi 1 px, một điểm phản quang dịu ở góc trên phía nguồn sáng
        for (dx, dy, c) in ((-1, 0, "e"), (0, 0, "e"), (1, 0, "E"), (-1, 1, "e"), (0, 1, "p"), (1, 1, "E"),
                            (-1, 2, "E"), (0, 2, "E"), (1, 2, "E")):
            g.put(cx + dx, 9 + dy, c)
        g.put(cx - 1, 9, "7")
    # mày chữ V và mỏ
    for (x, y) in ((6, 7), (11, 8), (14, 8), (19, 7)):
        g.put(x + hx, y, "2")
    for (x, y, c) in ((12, 11, "b"), (13, 11, "E"), (12, 12, "b"), (13, 12, "b"), (12, 13, "2")):
        g.put(x + hx, y, c)
    return g.img()


def glow(a):
    m = np.zeros_like(a)
    sel = (a[..., :3] == rgb(PAL["e"])).all(-1) | (a[..., :3] == rgb(PAL["E"])).all(-1)
    m[sel] = (255, 255, 255, 255)
    return m


def breathe(a):
    """Khung thở: thân và đầu hạ 1 px, chân giữ nguyên."""
    b = np.zeros_like(a)
    b[1:28] = a[0:27]
    b[28:] = a[28:]
    return b


def main():
    # vẽ sáng từ trái rồi lật: Bấc đậu vai bên phải người xem, sát ngọn nến bên phải bàn
    f0 = draw()[:, ::-1].copy()
    frames = [f0, breathe(f0), draw(blink=True)[:, ::-1].copy(), draw(tilt=True)[:, ::-1].copy()]
    for i, f in enumerate(frames):
        Image.fromarray(f).save(os.path.join(OUT, f"owl_idle_{i}.png"))
    Image.fromarray(glow(f0)).save(os.path.join(OUT, "owl_glow.png"))
    Image.fromarray(glow(frames[3])).save(os.path.join(OUT, "owl_glow_tilt.png"))
    # .aseprite: 4 khung trên một sprite
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(ASE, exist_ok=True)
    paths = []
    for i, f in enumerate(frames):
        p = os.path.join(TMP, f"owl_{i}.png")
        Image.fromarray(f).save(p)
        paths.append(p.replace(chr(92), "/"))
    lua = [f"local spr = Sprite({W}, {H}, ColorMode.RGB)", "spr.layers[1].name = 'Bấc'"]
    for i, p in enumerate(paths):
        if i > 0:
            lua.append("spr:newEmptyFrame()")
        lua.append(f'spr:newCel(spr.layers[1], {i + 1}, Image{{ fromFile = "{p}" }}, Point(0, 0))')
    lua.append(f'spr:saveAs("{os.path.join(ASE, "bac_owl.aseprite").replace(chr(92), "/")}")')
    lp = os.path.join(TMP, "owl.lua")
    open(lp, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([r"E:/Aseprite-v1.3.18.6-Windows/aseprite.exe", "-b", "--script", lp], check=True)
    sheet = Image.new("RGBA", (W * 4 * 8 + 30, H * 8), (40, 34, 52, 255))
    for i, f in enumerate(frames):
        sheet.alpha_composite(Image.fromarray(f).resize((W * 8, H * 8), Image.NEAREST), (i * (W * 8 + 10), 0))
    sheet.save(os.path.join(TMP, "owl_sheet.png"))


if __name__ == "__main__":
    main()
