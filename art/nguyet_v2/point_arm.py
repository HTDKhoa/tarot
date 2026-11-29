"""Tư thế chỉ bài của Nguyệt ngồi (sprite 160×176): tay trái của nàng (bên phải người xem) rời thế đan, cẳng tay trần
trượt ra từ miệng ống tay áo, ngón trỏ chỉ xuống khăn. Vẽ từng pixel bằng lưới ký tự, đúng bảng màu khoá của sprite.

Cách ghép trong cảnh (InteriorScene.tsx), mọi lớp cùng thang 1 px sprite = 1 px khung:
  - keeper_*.png: mọi khung đều khoét sẵn "ô tay" (cẳng tay phải người xem + mép dưới miệng tay áo, hàng 144–158).
  - keeper_hand_rest.png: bàn tay đan + phần đã khoét, phủ lên khi nghỉ (hình y như sprite gốc).
  - keeper_point_fill.png: nền của ô tay khi chỉ bài (bóng trong lòng áo choàng, mép tay áo), nằm SAU cánh tay.
  - keeper_point_{left,center,right}.png: cẳng tay + bàn tay chỉ, nằm sau sprite Nguyệt nên phần trên tự khuất dưới
    ống tay áo; cả cánh tay trượt dọc trục của nó (1:2, 1:4, thẳng đứng) nên vươn ngắn hay dài vẫn là một hình.

Chạy riêng để soi:  python -X utf8 art/nguyet_v2/point_arm.py <thư mục ra>
"""
import os
import numpy as np

PAL = {
    "n": "#BA9791", "m": "#A67D7A", "l": "#916363",          # da: sáng, giữa, bóng
    "i": "#87643A", "o": "#C7A05C", "h": "#482F2C", "b": "#522941",  # kẽ ngón / vòng vàng, nét tối
    "e": "#827D97", "c": "#625678", "d": "#716697", "f": "#A6A3B5",  # móng, vải tay áo
    "g": "#211724", "j": "#2C2130", "a": "#3B3040",          # lòng áo choàng
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


# ---------- ô tay: phần sprite gốc phải nhường chỗ khi cánh tay vươn ra ----------
# (hàng, x đầu, x cuối) tính cả hai đầu: cẳng tay bên phải người xem và dải bóng dưới miệng tay áo nằm trên mép bàn
HOLE = [
    (144, 107, 113), (145, 105, 115), (146, 103, 117), (147, 101, 117), (148, 101, 118), (149, 100, 119),
    (150, 98, 119), (151, 98, 119), (152, 98, 120), (153, 99, 120), (154, 100, 124), (155, 99, 124),
    (156, 108, 124), (157, 108, 124), (158, 108, 124),
]
# nền ô tay khi chỉ bài: lòng áo choàng tối; cột sát miệng tay áo giữ một nét bóng vải, dải dưới miệng tay áo giữ nguyên
FILL_DARK = "g"


def hole_mask(shape):
    m = np.zeros(shape[:2], bool)
    for (y, x0, x1) in HOLE:
        m[y, x0:x1 + 1] = True
    return m


def split_keeper(base):
    """Trả về (mask ô tay, lớp nghỉ = pixel gốc trong ô tay, lớp nền khi chỉ bài)."""
    m = hole_mask(base.shape) & (base[..., 3] > 0)
    rest = np.zeros_like(base)
    rest[m] = base[m]
    fill = np.zeros_like(base)
    skin = {rgb(PAL[k]) for k in "nml"} | {rgb(PAL["i"]), rgb(PAL["h"]), rgb(PAL["b"])}
    for (y, x0, x1) in HOLE:
        for x in range(x0, x1 + 1):
            if not m[y, x]:
                continue
            c = tuple(int(v) for v in base[y, x, :3])
            # vải (dải bóng dưới miệng tay áo) giữ nguyên; da và nét của cẳng tay cũ thành bóng lòng áo
            keep = c not in skin and c != rgb(PAL["f"]) or (y >= 154 and x >= 113 and c not in skin)
            fill[y, x, :3] = c if keep else rgb(PAL[FILL_DARK])
            fill[y, x, 3] = 255
    # vài điểm nhiễu tối như phần lòng áo phía trên (không để một mảng phẳng lì)
    for (x, y) in ((104, 147), (109, 149), (102, 151), (113, 152), (106, 153), (116, 150), (111, 146)):
        if m[y, x] and tuple(int(v) for v in fill[y, x, :3]) == rgb(PAL[FILL_DARK]):
            fill[y, x, :3] = rgb(PAL["j"])
    return m, rest, fill


# ---------- cánh tay chỉ: lưới thẳng đứng, đầu ngón ở dưới cùng ----------
# Tay trái của nàng úp xuống, nhìn từ trên: ngón cái bên trái người xem, ngón trỏ duỗi, ba ngón còn lại co.
GW = 23           # bề ngang lưới
AXIS_COL = 11     # tâm cẳng tay
TIP_COL = 9       # pixel đầu ngón trỏ
HAND = (
    ".......lmmmmmmmm.......",   # cổ tay, hai hàng chấm sáng là vòng xăm bạc như ở tay kia
    ".......lmnmnmnmm.......",
    ".......lnmnmnmnm.......",
    ".......lmmmmmmmm.......",
    "......llmmmmmmmmm......",   # mu bàn tay nở dần
    ".....lmmmmmmmmmmmm.....",
    "....lmmlmmmmmmmnmmm....",   # gốc ngón cái tách ra bên trái
    "...lmmlimmmmmmmmnmmm...",
    "...lmmlmmmmmmmmmmmmm...",
    "...lmmlmmmmmmmmmmmmm...",
    "...lmlimmmmmmmmmmmml...",
    "...lmlimmmlmmlmmlmml...",   # hàng khớp: bóng nhỏ giữa các đốt
    "...lmmimmmimmimmimml...",
    "....lmhmmmimmimmilll...",   # ba ngón co: út ngắn nhất, giữa dài nhất, mép dưới tối chéo dần lên
    "....llhmmmimmillihh....",
    ".....h.lmmmllihhh......",
    ".......lmmm.hh.........",
    ".......lmmm............",
    ".......lmmm............",
    ".......lmmm............",
    ".......lmmm............",
    "........lmm............",
    "........lmm............",
    "........lee............",   # móng
    "........lec............",
    ".........l.............",
)
BARE_ROWS = 15       # đoạn cẳng tay trần giữa gấu tay áo và cổ tay
SLEEVE_ROWS = 66     # ống tay áo trắng đi cùng cánh tay (phần lớn khuất sau ống tay áo tĩnh khi tay rút ngắn)
FOLDS = (7, 12, 16)  # cột nếp gấp chạy dọc ống tay
H = len(HAND) + BARE_ROWS + SLEEVE_ROWS
W = GW + H // 2 + 2
SLOPES = {"left": 2, "center": 4, "right": 0}   # cứ `den` hàng đi lên thì lệch phải 1 px; 0 = thẳng đứng


def arm_grid():
    rows = []
    # --- ống tay áo: 17 px, loe 19 px ở gấu ---
    for r in range(SLEEVE_ROWS):
        k = SLEEVE_ROWS - 1 - r          # 0 = hàng gấu
        row = ["."] * GW
        x0, x1 = (2, 20) if k < 5 else (3, 19)
        for x in range(x0, x1 + 1):
            row[x] = "f"
        row[x0] = "c"
        row[x0 + 1] = "e"
        # nếp gấp: nếp chính liền, hai nếp phụ đứt quãng lệch nhịp (không thành kẻ sọc đều)
        if k % 17 != 9:
            row[FOLDS[0]] = "e"
        if (k + 4) % 13 < 9:
            row[FOLDS[1]] = "e"
        if (k + 2) % 11 < 5 and k > 2:
            row[FOLDS[2]] = "e"
        if k in (1, 2):                    # sát gấu: nếp chính sẫm lại
            row[FOLDS[0]] = "d"
        if k == 0:                         # gấu: một nét tối viền quanh miệng ống
            for x in range(x0 + 1, x1 + 1):
                row[x] = "e"
            row[x0] = "c"
            row[x1] = "c"
        rows.append("".join(row))
    # --- cẳng tay trần: 11 px, thon về 9 px ở cổ tay; hai hàng đầu là lòng ống tay và bóng gấu đổ lên da ---
    for r in range(BARE_ROWS):
        row = ["."] * GW
        x0, x1 = (6, 16) if r < BARE_ROWS - 6 else (7, 16) if r < BARE_ROWS - 2 else (7, 15)
        for x in range(x0, x1 + 1):
            row[x] = "m"
        row[x0] = "l"
        if r == 0:
            for x in range(3, 20):
                if row[x] == ".":
                    row[x] = "c" if x not in (5, 17) else "a"
            for x in range(x0, x1 + 1):
                row[x] = "l"
        elif r == 1:
            row[5] = row[17] = "c"
            for x in range(x0 + 1, x1 + 1):
                row[x] = "l" if x % 2 else "m"
        elif r % 4 == 2 and r < BARE_ROWS - 3:
            row[x1 - 2] = "n"
        rows.append("".join(row))
    return rows + list(HAND)


def arm_sprite(den):
    g = arm_grid()
    a = np.zeros((H, W, 4), np.uint8)
    n = len(g)
    for j, row in enumerate(g):
        up = n - 1 - j
        sh = up // den if den else 0
        for i, ch in enumerate(row):
            if ch == ".":
                continue
            x = i + sh
            if 0 <= x < W:
                a[j, x, :3] = rgb(PAL[ch])
                a[j, x, 3] = 255
    return a, (TIP_COL, n - 1)


# trục cẳng tay đi qua tâm miệng tay áo (x 113, hàng 146 của sprite Nguyệt) ở mọi hướng
PIVOT = (113, 146)


def tip_x(den, tip_row):
    """x đầu ngón (toạ độ sprite Nguyệt) khi đầu ngón ở hàng tip_row."""
    lean = (tip_row - PIVOT[1]) / den if den else 0
    return int(round(PIVOT[0] - (AXIS_COL - TIP_COL) - lean))


# cảnh chỉ vẽ phần cánh tay từ hàng này của sprite Nguyệt trở xuống: phía trên luôn khuất sau ống tay áo, và nếu vẽ cả
# thì đầu trên của cánh tay thò ra ngoài vạt áo choàng khi tay rút ngắn
CLIP_ROW = 142


def paste_arm(canvas, arm, anchor, tip_xy, clip_row=0):
    """Dán cánh tay lên canvas RGBA sao cho điểm neo trùng tip_xy (dùng cho ảnh soi)."""
    ax, ay = anchor
    x0, y0 = int(round(tip_xy[0] - ax)), int(round(tip_xy[1] - ay))
    for j in range(arm.shape[0]):
        if y0 + j < clip_row:
            continue
        for i in range(arm.shape[1]):
            if arm[j, i, 3] and 0 <= y0 + j < canvas.shape[0] and 0 <= x0 + i < canvas.shape[1]:
                canvas[y0 + j, x0 + i] = arm[j, i]


def build(base, out_dir, save):
    """Xuất lớp nền ô tay và ba cánh tay vào out_dir; trả về (mask ô tay, lớp nghỉ, metadata cho armSprites.ts).
    Toạ độ trong metadata là pixel khung 640×360 (sprite Nguyệt đặt tại x 240, y 94)."""
    m, rest, fill = split_keeper(base)
    save(fill, os.path.join(out_dir, "keeper_point_fill.png"))
    dirs = {}
    anchor = None
    for name, den in SLOPES.items():
        arm, anchor = arm_sprite(den)
        save(arm, os.path.join(out_dir, f"keeper_point_{name}.png"))
        dirs[name] = {"src": f"/assets/characters/keeper_point_{name}.png", "den": den}
    kx, ky = 320 - base.shape[1] // 2, 250 - 156
    meta = {
        "w": W, "h": H, "ax": anchor[0], "ay": anchor[1],
        "pivotX": kx + PIVOT[0] - (AXIS_COL - TIP_COL), "pivotY": ky + PIVOT[1],
        "clipY": ky + CLIP_ROW, "maxY": ky + CLIP_ROW + H - 2,
        "dirs": dirs,
    }
    return m, rest, meta


def aseprite_layers(base, tip_row=204):
    """Các lớp (dưới lên trên) trên canvas 160×250 để lưu art/aseprite/nguyet_v2/nguyet_seated_point.aseprite:
    tên có chữ "ẩn" thì lớp tắt sẵn. Cánh tay đặt ở tầm vươn vừa (đầu ngón hàng tip_row)."""
    m, rest, fill = split_keeper(base)
    hgt = 250

    def canvas(a=None):
        c = np.zeros((hgt, base.shape[1], 4), np.uint8)
        if a is not None:
            c[:a.shape[0]] = a
        return c

    body = base.copy()
    hand = np.zeros(base.shape[:2], bool)
    hand[156:, 62:109] = base[156:, 62:109, 3] > 0
    body[m | hand] = 0
    rest_full = rest.copy()
    rest_full[hand] = base[hand]
    layers = [("1 nền ô tay", canvas(fill))]
    for name, den in (("phải (ẩn)", 0), ("giữa (ẩn)", 4), ("trái", 2)):
        c = canvas()
        arm, anchor = arm_sprite(den)
        paste_arm(c, arm, anchor, (tip_x(den, tip_row), tip_row), CLIP_ROW)
        layers.append((f"2 tay chỉ {name}", c))
    layers.append(("3 Nguyệt (khoét ô tay)", canvas(body)))
    layers.append(("4 tay đan lúc nghỉ (ẩn)", canvas(rest_full)))
    return layers


if __name__ == "__main__":
    import sys
    from PIL import Image
    out = sys.argv[1]
    ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    A = os.path.join(ROOT, "public", "assets")
    k0 = np.array(Image.open(os.path.join(A, "characters", "keeper_idle_0.png")).convert("RGBA"))
    hr = np.array(Image.open(os.path.join(A, "characters", "keeper_hand_rest.png")).convert("RGBA"))
    full = k0.copy()
    full[hr[..., 3] > 0] = hr[hr[..., 3] > 0]
    m, rest, fill = split_keeper(full)
    tt = np.array(Image.open(os.path.join(A, "table", "tabletop.png")).convert("RGBA"))
    tiles = []
    for name, den in SLOPES.items():
        arm, anchor = arm_sprite(den)
        for tip_row in (167, 204, 230):
            c = np.zeros((176 + 70, 160, 4), np.uint8)
            c[..., :3] = (20, 12, 22)
            c[..., 3] = 255
            ox = (tt.shape[1] - 640) // 2 + 240
            c[126:, :] = tt[:120, ox:ox + 160]   # mép xa (hàng 30 của ảnh bàn) trùng hàng 156
            sel = fill[..., 3] > 0
            c[:176][sel] = fill[sel]
            paste_arm(c, arm, anchor, (tip_x(den, tip_row), tip_row), CLIP_ROW)
            body = k0.copy()
            body[m] = 0
            body[hr[..., 3] > 0] = 0
            sel = body[..., 3] > 0
            c[:176][sel] = body[sel]
            tiles.append(Image.fromarray(c).crop((40, 96, 160, 246)))
    sheet = Image.new("RGBA", (120 * 9, 150), (0, 0, 0, 255))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 120, 0))
    sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(os.path.join(out, "point_sheet.png"))
    for i, nm in enumerate(SLOPES):
        row = Image.new("RGBA", (3 * 80, 110), (0, 0, 0, 255))
        for k in range(3):
            row.paste(tiles[i * 3 + k].crop((30, 36, 110, 146)), (k * 80, 0))
        row.resize((row.width * 8, row.height * 8), Image.NEAREST).save(os.path.join(out, f"point_{nm}.png"))
    arm, _ = arm_sprite(0)
    Image.fromarray(arm).crop((0, 30, 24, H)).resize((24 * 10, (H - 30) * 10), Image.NEAREST).save(os.path.join(out, "hand12.png"))
