"""Tư thế chỉ bài của Nguyệt ngồi (sprite 160×176): tay trái của nàng (bên phải người xem) rời thế đan, cánh tay
trượt ra từ miệng ống tay áo, ngón trỏ chỉ xuống khăn. Cánh tay lấy từ bộ tay V2 của nhóm vẽ (cùng bảng màu khoá).

Cách ghép trong cảnh (InteriorScene.tsx), mọi lớp cùng thang 1 px sprite = 1 px khung:
  - keeper_*.png: mọi khung đều khoét sẵn "ô tay" (cẳng tay phải người xem + mép dưới miệng tay áo, hàng 144–158).
  - keeper_hand_rest.png: bàn tay đan + phần đã khoét, phủ lên khi nghỉ (hình y như sprite gốc).
  - keeper_point_fill.png: nền của ô tay khi chỉ bài (bóng trong lòng áo choàng, mép tay áo), nằm SAU cánh tay.
  - keeper_point_{left,center,right}.png: ống tay áo + cẳng tay + bàn tay chỉ, nằm sau sprite Nguyệt nên phần trên tự
    khuất dưới ống tay áo của nàng; cả cánh tay trượt thẳng đứng nên vươn ngắn hay dài vẫn là một hình.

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


# ---------- cánh tay chỉ: bộ tay V2 của nhóm vẽ (docs/visual/nguyet-v2-upgrades/arms/, 104×108) ----------
# Mỗi hướng là cả cánh tay từ vai: vạt áo choàng ở đầu ảnh, ống tay áo xếp ly loe, cẳng tay chĩa theo hướng, bàn tay úp
# với ngón trỏ duỗi. Dùng nguyên ảnh, không cắt không nối: một cánh tay ngồi sau bàn chỉ vươn được chừng ấy.
#   - Góc mặt Nguyệt: cả ba hướng neo cùng một điểm, miệng tay áo trái của nàng (SLEEVE, toạ độ sprite ngồi), nên tay
#     luôn mọc ra từ đúng tay áo; phần trên điểm neo khuất sau thân nàng (chỉ vẽ từ CLIP_ROW).
#   - Góc mặt bàn: nguyên cánh tay thò xuống từ mép trên màn (vai và vạt áo choàng nằm ngoài màn), InteriorScene đặt.
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V2_ARMS = os.path.join(ROOT, "docs", "visual", "nguyet-v2-upgrades", "arms")
DIRS = ("left", "center", "right")
TIP = {"left": (18, 90), "center": (51, 103), "right": (83, 93)}       # móng ngón trỏ trong ảnh
# tâm ống tay áo ngay dưới vạt áo choàng; hướng trái lệch sang phải 6 px để cẳng tay ló ra từ dưới mép tay áo,
# không dính vào đầu ngón bàn tay kia đang đặt trên bàn (họa sĩ duyệt 2026-11-30)
ANCHOR = {"left": (62, 40), "center": (51, 43), "right": (35, 40)}
SLEEVE = (115, 142)   # miệng tay áo trái của Nguyệt (bên phải người xem) trong sprite ngồi 160×176: neo ngay trong
#                       miệng tay áo để đầu ngón dừng ở y 286–296 của khung, trên mép khăn


def arm_sprite(name):
    from PIL import Image
    return np.array(Image.open(os.path.join(V2_ARMS, f"arm_point_{name}_1x.png")).convert("RGBA"))


def face_tip(name):
    """Đầu ngón (toạ độ sprite ngồi) ở góc mặt Nguyệt, khi điểm neo trùng miệng tay áo."""
    (tx, ty), (sx, sy) = TIP[name], ANCHOR[name]
    return SLEEVE[0] + tx - sx, SLEEVE[1] + ty - sy


# góc mặt Nguyệt chỉ vẽ cánh tay từ hàng này của sprite ngồi trở xuống (ngay trên điểm neo): vai và vạt áo choàng của
# ảnh cánh tay khuất sau thân nàng, không thò ra ngoài viền áo
CLIP_ROW = SLEEVE[1] - 3


# Hướng phải: cẳng tay đi qua vạt tay áo đang rủ của nàng, vẽ sau thân thì trông như đâm thủng vải. Phần da phía dưới
# đường chéo x + y = FRONT_CUT (toạ độ sprite ngồi, vuông góc với cẳng tay) vẽ lên TRƯỚC thân nàng, kèm một mép cổ tay áo
# 3 px (c, f, e) nằm ngay trên đường cắt: cẳng tay đặt đè lên vạt áo, chui ra từ cổ tay áo.
FRONT_CUT = {"right": 286}
SKIN = {rgb(PAL[k]) for k in "nmlio"} | {rgb(PAL["h"])}
CUFF = ("c", "f", "e")


def front_sprite(name):
    """Lớp vẽ trước thân Nguyệt (cùng khung với ảnh cánh tay), hoặc None nếu hướng này không cần."""
    if name not in FRONT_CUT:
        return None
    arm = arm_sprite(name)
    (tx, ty), (fx, fy) = TIP[name], face_tip(name)
    dx, dy = fx - tx, fy - ty  # ảnh cánh tay -> sprite ngồi
    yy, xx = np.mgrid[0:arm.shape[0], 0:arm.shape[1]]
    s = (xx + dx) + (yy + dy)
    skin = np.array([[tuple(int(v) for v in px[:3]) in SKIN for px in row] for row in arm]) & (arm[..., 3] > 0)
    out = np.zeros_like(arm)
    sel = skin & (s > FRONT_CUT[name])
    out[sel] = arm[sel]
    for k, ch in enumerate(CUFF):
        for (y, x) in zip(*np.nonzero(s == FRONT_CUT[name] - k)):
            if arm[y, x, 3] and skin[max(0, y - 2):y + 3, max(0, x - 2):x + 3].any():
                out[y, x, :3] = rgb(PAL[ch])
                out[y, x, 3] = 255
    return out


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
    kx, ky = 320 - base.shape[1] // 2, 250 - 156
    dirs = {}
    for name in DIRS:
        arm = arm_sprite(name)
        save(arm, os.path.join(out_dir, f"keeper_point_{name}.png"))
        (tx, ty), (sx, sy) = TIP[name], ANCHOR[name]
        dirs[name] = {"src": f"/assets/characters/keeper_point_{name}.png", "ax": tx, "ay": ty, "sx": sx, "sy": sy}
        front = front_sprite(name)
        if front is not None:
            save(front, os.path.join(out_dir, f"keeper_point_{name}_front.png"))
            dirs[name]["front"] = f"/assets/characters/keeper_point_{name}_front.png"
    meta = {
        "w": int(arm.shape[1]), "h": int(arm.shape[0]),
        "sleeveX": kx + SLEEVE[0], "sleeveY": ky + SLEEVE[1], "clipY": ky + CLIP_ROW,
        "dirs": dirs,
    }
    return m, rest, meta


def aseprite_layers(base):
    """Các lớp (dưới lên trên) trên canvas 160×250 để lưu art/aseprite/nguyet_v2/nguyet_seated_point.aseprite:
    tên có chữ "ẩn" thì lớp tắt sẵn. Cánh tay đặt như ở góc mặt Nguyệt (neo ở miệng tay áo)."""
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
    for label, name in (("phải (ẩn)", "right"), ("giữa (ẩn)", "center"), ("trái", "left")):
        c = canvas()
        paste_arm(c, arm_sprite(name), TIP[name], face_tip(name), CLIP_ROW)
        layers.append((f"2 tay chỉ {label}", c))
    layers.append(("3 Nguyệt (khoét ô tay)", canvas(body)))
    for label, name in (("phải (ẩn)", "right"),):
        c = canvas()
        paste_arm(c, front_sprite(name), TIP[name], face_tip(name), CLIP_ROW)
        layers.append((f"4 cẳng tay vẽ trước thân, {label}", c))
    layers.append(("5 tay đan lúc nghỉ (ẩn)", canvas(rest_full)))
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
    for name in DIRS:
        c = np.zeros((176 + 80, 160, 4), np.uint8)
        c[..., :3] = (20, 12, 22)
        c[..., 3] = 255
        ox = (tt.shape[1] - 640) // 2 + 240
        c[150:, :] = tt[:106, ox:ox + 160]   # mép xa (hàng 6 của ảnh bàn) trùng hàng 156
        sel = fill[..., 3] > 0
        c[:176][sel] = fill[sel]
        paste_arm(c, arm_sprite(name), TIP[name], face_tip(name), CLIP_ROW)
        body = k0.copy()
        body[m] = 0
        body[hr[..., 3] > 0] = 0
        sel = body[..., 3] > 0
        c[:176][sel] = body[sel]
        fr = front_sprite(name)
        if fr is not None:
            paste_arm(c, fr, TIP[name], face_tip(name), CLIP_ROW)
        tiles.append(Image.fromarray(c).crop((20, 60, 160, 230)))
    sheet = Image.new("RGBA", (140 * 3, 170), (0, 0, 0, 255))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 140, 0))
    sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(os.path.join(out, "point_sheet.png"))
