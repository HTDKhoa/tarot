"""Bấc bản concept mới (docs/visual/nguyet-character-concept/owl): cú mận đen, đĩa mặt sáng hình tim, mắt vàng dưới mày
chữ V, hai túm lông tai, đốm sao bạc trên cánh, 48×88, đậu vai trái Nguyệt (bên phải người xem).

Sprite giao kèm là ảnh thu nhỏ còn nhiễu (≈416 màu, mép vụn, đỉnh đầu dẹt như đội mũ, mắt là hai khe tối, móng nhoè
lồi ra mép trái, khung thở trùng khung nghỉ). Bản này vẽ lại bằng hình khối theo đúng tạo hình concept, giữ cỡ và tư thế
của sprite giao kèm (lưu làm lớp tham chiếu ẩn trong .aseprite). Sáng từ phải (cụm nến bên phải bàn).

    python -X utf8 art/nguyet_v2/owl_v2.py
"""
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "owl")
OUT = os.path.join(ROOT, "public", "assets", "characters")
ASE = os.path.join(ROOT, "art", "aseprite", "nguyet_house_v2")
TMP = os.path.join(ROOT, "art", "nguyet_v2", "_layers")
W, H = 48, 88
FEET = (21, 68)  # điểm bám  # giữa hai bàn chân, toạ độ trong sprite (neo lên vai Nguyệt)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


B0, B1, B2, B3, B4 = (rgb(h) for h in ("#17101C", "#221A2A", "#30263A", "#43384F", "#5C4F6E"))  # thân: tối -> rìa sáng
F0, F1, F2, F3 = (rgb(h) for h in ("#6A6280", "#9894AA", "#BFBFCA", "#D8D7E0"))               # đĩa mặt
EG, EGD, BRZ, BRZD = rgb("#ECD28E"), rgb("#C7A05C"), rgb("#A98348"), rgb("#6E5030")            # mắt vàng, đồng
STAR, STAR_HI = rgb("#B9BACB"), rgb("#E2E0E8")
# 6 tông thêm (20 màu): vân lông giữa các mảng thân, rìa ấm ánh nến, điểm sáng sắc của mắt, sáng ngón và móng sừng
FT1, FT2 = rgb("#291F31"), rgb("#3A2F46")                                                        # vân lông
RIM = rgb("#7A6070")                                                                              # rìa ấm phía nến
EGH = rgb("#F8E8B4")                                                                              # điểm sáng mắt
BRZH, CLAW = rgb("#CFA466"), rgb("#625058")  # móng sừng xám ấm: nổi trên vải áo choàng tối                                                       # sáng ngón, móng sừng


class Sprite:
    def __init__(self):
        self.a = np.zeros((H, W, 4), np.uint8)

    def mask(self, fn):
        m = Image.new("L", (W, H), 0)
        fn(ImageDraw.Draw(m))
        return np.array(m) > 0

    def fill(self, m, c):
        self.a[m, :3] = c
        self.a[m, 3] = 255

    def put(self, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            self.a[y, x, :3] = c
            self.a[y, x, 3] = 255

    def shade_x(self, m, tones, x0, x1):
        """Tô theo vị trí ngang: trái tối, phải sáng (ánh nến bên phải)."""
        for y, x in zip(*np.nonzero(m)):
            t = (x - x0) / max(1, x1 - x0)
            self.put(x, y, tones[min(len(tones) - 1, max(0, int(t * len(tones))))])


def draw(blink=False, hx=0, hy=0):
    s = Sprite()
    # --- thân bầu dục nghiêng nhẹ như đang đậu, đuôi rủ xuống quá vai ---
    # ngực đầy ở trên, thon dần xuống đuôi
    body = s.mask(lambda d: (d.ellipse((5, 22, 41, 66), fill=1), d.polygon([(9, 50), (39, 48), (35, 74), (14, 70)], fill=1)))
    tail = s.mask(lambda d: d.polygon([(16, 66), (36, 62), (33, 86), (25, 87)], fill=1))
    s.shade_x(body | tail, [B1, B1, B2, B2, B3], 7, 41)
    # cánh phải (phía người xem) là một mảng dài phủ hông tới đuôi, mép trước sáng ánh nến
    wing = s.mask(lambda d: d.polygon([(28, 29), (36, 33), (40, 42), (41, 56), (37, 74), (31, 86), (27, 70), (25, 52), (26, 38)], fill=1))
    s.shade_x(wing, [B2, B3, B3, B4], 27, 41)
    for y in range(32, 84):  # mép trước của cánh: một nét tối tách cánh khỏi ngực
        xs = np.nonzero(wing[y])[0]
        if len(xs):
            s.put(xs.min(), y, B0)
    # vảy lông trên ngực: các vòm nhỏ so le, tông giữa hai mảng thân, thưa dần xuống dưới
    for row, y in enumerate(range(33, 64, 4)):
        for x in range(9 + (row % 2) * 3, 27, 6):
            if body[y, x] and body[y + 1, x - 2] and body[y + 1, x + 2] and not wing[y, x]:
                for dx, dy in ((-2, 1), (-1, 0), (0, 0), (1, 0), (2, 1)):
                    s.put(x + dx, y + dy, FT1 if y > 48 else FT2)
    # sọc lông dài dọc cánh, chéo theo hướng rủ của cánh
    for x0 in (30, 33, 36, 39):
        for k in range(0, 40, 1):
            x, y = x0 - k // 9, 40 + k
            if wing[y, x] and k % 7 < 5:
                s.put(x, y, FT2 if x0 < 36 else B3)
    # khe lông đuôi
    for (x0, y0) in ((26, 72), (29, 70), (32, 71)):
        for k in range(12):
            if tail[y0 + k, x0] or body[y0 + k, x0]:
                s.put(x0, y0 + k, B0 if k % 4 else FT1)
    # ngực: vài vằn chữ V thưa, so le, nhạt dần xuống dưới
    for (x, y) in ((14, 35), (21, 37), (11, 42), (18, 44), (15, 51), (21, 55), (12, 58)):
        if body[y, x] and not wing[y, x]:
            c = B3 if y < 50 else B2
            s.put(x, y, c)
            s.put(x - 1, y - 1, c)
            s.put(x + 1, y - 1, c)
    # --- bàn chân vẽ tay từng pixel: ống chân phủ lông, mu bàn đồng, ngón xoè quặp qua mép vai (sáng mép phải,
    #     phía nến), móng sừng tối cong quặp vào trong. Bàn trước lớn, bàn sau nhỏ nửa khuất sau ngực ---
    FOOT_FRONT = (
        ".....gGg......",
        "....gfGGg.....",
        "...dbhhbhbd...",
        "..dbh.bh..hbd.",
        ".dbh..bh...hb.",
        ".bh...bh....hb",
        "db....bd....bd",
        "c.....bd.....c",
        "c.....dc....c.",
        ".c.....c......",
    )
    FOOT_BACK = (
        "..gGg....",
        ".dbhhbd..",
        "db.bh.hbd",
        "b..bd...b",
        "b..bd...b",
        "c..dc...c",
        ".c..c..c.",
    )
    pal = {"g": B2, "G": B3, "f": FT2, "b": BRZ, "h": BRZH, "d": BRZD, "c": CLAW}
    for stamp, (x0, y0) in ((FOOT_BACK, (FEET[0] + 3, FEET[1] - 5)), (FOOT_FRONT, (FEET[0] - 11, FEET[1] - 7))):
        for j, row in enumerate(stamp):
            for i, ch in enumerate(row):
                if ch != ".":
                    s.put(x0 + i, y0 + j, pal[ch])
    # --- đầu tròn, hai túm lông tai nhọn ---
    head = s.mask(lambda d: d.ellipse((6 + hx, 4 + hy, 38 + hx, 31 + hy), fill=1))
    s.shade_x(head, [B1, B2, B2, B2, B3], 6 + hx, 38 + hx)
    for (poly, tip) in (([(8, 12), (5, 0), (16, 7)], (5, 0)), ([(36, 12), (39, 0), (28, 7)], (39, 0))):
        m = s.mask(lambda d, poly=poly: d.polygon([(x + hx, y + hy) for x, y in poly], fill=1))
        s.fill(m, B1)
        s.put(tip[0] + hx, tip[1] + hy, B3 if tip[0] > 20 else B2)
    for x, y in ((37, 2), (38, 4), (36, 6)):  # mép túm tai phải bắt sáng
        s.put(x + hx, y + hy, B3)
    # đĩa mặt hình tim: hai nửa tròn sáng, rìa ngoài tông trung gian, khe giữa trán tối
    disc = s.mask(lambda d: (d.ellipse((9 + hx, 11 + hy, 23 + hx, 27 + hy), fill=1), d.ellipse((21 + hx, 11 + hy, 35 + hx, 27 + hy), fill=1)))
    s.shade_x(disc, [F0, F1, F1, F2, F2, F1], 9 + hx, 35 + hx)
    rim = disc & ~nd.binary_erosion(disc)
    s.fill(rim, F0)
    for y in range(9 + hy, 14 + hy):  # khe trán giữa hai nửa đĩa
        s.put(22 + hx, y, B1)
    # mày chữ V tối kéo từ góc ngoài xuống gốc mỏ
    for (x0, y0, x1, y1) in ((9, 12, 20, 17), (35, 12, 24, 17)):
        n = abs(x1 - x0)
        for k in range(n + 1):
            x = x0 + (k if x1 > x0 else -k)
            y = y0 + round(k * (y1 - y0) / n)
            s.put(x + hx, y + hy, B0)
            if k < n - 2:
                s.put(x + hx, y - 1 + hy, B1)
    # mắt hạnh nhân mí nặng: mí trên tối phủ nửa mắt, chỉ hở một dải vàng hẹp, con ngươi một vạch dọc;
    # khép mắt là một nét mí cong. Ánh nhìn nửa khép giữ vẻ bí ẩn của concept (không mở tròn)
    for cx, side in ((15 + hx, "L"), (29 + hx, "R")):
        cy = 18 + hy
        if blink:
            for dx in range(-3, 4):
                s.put(cx + dx, cy + (1 if abs(dx) == 3 else 0), B0)
                s.put(cx + dx, cy - 1, F1)
            continue
        # mi trên dày phủ một phần tròng; tròng vàng 2 tông + một điểm sáng sắc; con ngươi khe dọc 2 px phía trong;
        # góc trong thấp hơn góc ngoài một hàng (xếch xuống về mỏ) như trong ảnh tham chiếu
        L_ = ("BBBBBB   ", "BBEhee@BB", " BEEeE@BB", "   BBBBB ")
        rows = L_ if side == "L" else tuple(r[::-1] for r in L_)
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != " ":
                    s.put(cx - 4 + i, cy - 1 + j, {"e": EG, "E": EGD, "h": EGH, "@": B0, "B": B0}[ch])
        for i in range(1, 7):  # bóng mi trên đĩa mặt
            s.put(cx - 4 + (i if side == "L" else 8 - i), cy - 2, F0)
    # mỏ móc đồng giữa hai mắt
    for (x, y, c) in ((22, 19, BRZ), (23, 19, BRZD), (22, 20, BRZ), (23, 20, BRZD), (22, 21, BRZD), (22, 22, B0)):
        s.put(x + hx, y + hy, c)
    # --- rìa ấm: mép phải của thân/cánh từ ngang ngực trở xuống bắt ánh nến bên phải bàn ---
    sil = s.a[..., 3] > 0
    for y in range(34, 80):
        xs = np.nonzero(sil[y])[0]
        if len(xs) and xs.max() > 30:
            s.put(xs.max(), y, RIM)
    # --- đốm sao bạc thưa trên cánh (concept), hai sao chữ thập ---
    inner = nd.binary_erosion(wing, iterations=2)
    for (x, y) in ((33, 40), (36, 47), (31, 52), (35, 58), (32, 66), (34, 72), (30, 44)):
        if inner[y, x]:
            s.put(x, y, STAR)
    for (x, y) in ((35, 50), (32, 61)):
        if inner[y, x]:
            s.put(x, y, STAR_HI)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                s.put(x + dx, y + dy, STAR)
    return s.a


def breathe(a):
    """Thở: đầu và ngực hạ 1 px, chân và đuôi giữ nguyên."""
    b = a.copy()
    b[1:FEET[1] - 4] = a[0:FEET[1] - 5]
    b[0] = 0
    return b


def glow(a):
    m = np.zeros_like(a)
    sel = ((a[..., :3] == EG).all(-1) | (a[..., :3] == EGD).all(-1) | (a[..., :3] == EGH).all(-1)) & (np.arange(H)[:, None] < 26)
    m[sel] = (255, 255, 255, 255)
    return m


def main():
    f0 = draw()
    frames = [f0, breathe(f0), draw(blink=True), draw(hx=1, hy=1)]
    for i, fr in enumerate(frames):
        Image.fromarray(fr).save(os.path.join(OUT, f"owl_idle_{i}.png"))
    Image.fromarray(glow(f0)).save(os.path.join(OUT, "owl_glow.png"))
    Image.fromarray(glow(frames[3])).save(os.path.join(OUT, "owl_glow_tilt.png"))
    # .aseprite: 4 khung Bấc + lớp tham chiếu sprite giao kèm (ẩn, mờ 50%)
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(ASE, exist_ok=True)
    ref = os.path.join(SRC, "owl_idle_0.png").replace(chr(92), "/")
    lua = [f"local spr = Sprite({W}, {H}, ColorMode.RGB)", "local bac = spr.layers[1]", "bac.name = 'Bấc'",
           "local ref = spr:newLayer(); ref.name = '0 tham chiếu (sprite giao kèm)'; ref.isVisible = false; ref.opacity = 128"]
    for i, fr in enumerate(frames):
        p = os.path.join(TMP, f"owl2_{i}.png")
        Image.fromarray(fr).save(p)
        if i > 0:
            lua.append("spr:newEmptyFrame()")
        lua.append(f'spr:newCel(bac, {i + 1}, Image{{ fromFile = "{p.replace(chr(92), "/")}" }}, Point(0, 0))')
        lua.append(f'spr:newCel(ref, {i + 1}, Image{{ fromFile = "{ref}" }}, Point(0, 0))')
    lua.append(f'spr:saveAs("{os.path.join(ASE, "bac_owl.aseprite").replace(chr(92), "/")}")')
    lp = os.path.join(TMP, "owl2.lua")
    open(lp, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([r"E:/Aseprite-v1.3.18.6-Windows/aseprite.exe", "-b", "--script", lp], check=True)
    sheet = Image.new("RGBA", (4 * (W * 6 + 10), H * 6), (59, 34, 54, 255))
    for i, fr in enumerate(frames):
        sheet.alpha_composite(Image.fromarray(fr).resize((W * 6, H * 6), Image.NEAREST), (i * (W * 6 + 10), 0))
    sheet.save(os.path.join(TMP, "owl2_sheet.png"))
    print("màu:", len({tuple(p) for p in f0[f0[..., 3] > 0][:, :3].tolist()}), "chân:", FEET)


if __name__ == "__main__":
    main()
