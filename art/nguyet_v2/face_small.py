"""Mặt Nguyệt trong cảnh (sprite ngồi 160×176): thu từ chân dung của nhóm vẽ về đúng cỡ mặt sprite.

Sprite ngồi vẽ mặt ở cỡ ~0,58 lần chân dung (hai tâm mắt cách nhau 21 px so với 36 px), nên lần ghép mặt trước
(smile_face, thu thẳng rồi khoá màu) nhoè mi, mày, khoé môi thành mảng và trông đơ. Ở đây mỗi điểm ảnh đích lấy mẫu
6×6 điểm trên ảnh nguồn rồi chọn màu theo thứ tự:
  1. nét tối (mi, mày, tròng, khoé môi) chiếm ≥ LINE_THR diện tích ô  → màu nét tối chiếm nhiều nhất;
  2. ánh sáng (trăng khuyết trong mắt, ánh vàng, da sáng) chiếm ≥ GLINT_THR → màu sáng chiếm nhiều nhất;
  3. còn lại → màu chiếm nhiều nhất trong ô.
Không pha màu mới: mọi màu ra đều có sẵn trong ảnh nguồn (bảng màu khoá của bộ Nguyệt).
Ảnh nguồn và sprite cùng nhìn thẳng, nên chỉ cần một phép co giãn đều + tịnh tiến, neo ở điểm giữa hai mắt.

Cũng thu sáu biểu cảm của nhóm vẽ (nguyet_expr_01..06) theo cùng cách để mặt Nguyệt trong cảnh đổi theo cảm xúc của câu
như ô chân dung; chớp mắt chép mi khép của biểu cảm 03, khung nói chép môi hé của biểu cảm 04.

    python -X utf8 art/nguyet_v2/face_small.py <thư mục ra>   # ảnh soi: cũ | mới | nguồn (×10) và bảng mọi khung mặt
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CH = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets_fixed")

LINE = {"#211724", "#2C2130", "#3B3040", "#522941", "#3A2859", "#482F2C",
        "#603B45", "#54313D", "#61354A", "#452237", "#1E1921"}
GLINT = {"#ECD28E", "#C7A05C", "#C2C3CC", "#E6DFD5", "#BA9791"}
LINE_THR, GLINT_THR = 0.34, 0.22
N = 6

# chân dung chính diện: tâm mắt bên trái người xem (162.5, 71.5), bên phải (198.5, 71.5) theo toạ độ liên tục (ô i phủ [i, i+1))
FRONT = os.path.join(CH, "nguyet_portrait_front_362x360.png")
FRONT_ANCHOR = (180.5, 71.5)
# sprite ngồi: tâm mắt bên trái người xem (68, 39), bên phải (88.5, 39)
KEEPER_ANCHOR = (78.25, 39.0)
K = 0.58
# vùng thay: bầu dục phủ trán dưới mái, mắt, mũi, miệng, cằm và cổ; mũ trùm, mái tóc hai bên, khuyên tai giữ của sprite.
# Cộng thêm dải mắt–mày (EYES) vì mắt sprite cũ rộng hơn mắt mới: chỉ dùng bầu dục thì đuôi mi cũ còn sót ở hai bên.
FACE = (78.5, 50.0, 16.5, 19.5)
EYES = (61, 97, 32, 42)  # x0, x1, y0, y1 (không gồm x1, y1)


def hx(c):
    return "#%02X%02X%02X" % tuple(int(v) for v in c[:3])


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def load(p):
    return np.array(Image.open(p).convert("RGBA"))


def pick(src, sx0, sy0, step):
    """Màu cho một ô đích phủ ô vuông nguồn bắt đầu ở (sx0, sy0), cạnh `step` (đơn vị điểm ảnh nguồn)."""
    cov = {}
    for j in range(N):
        for i in range(N):
            x = int(np.floor(sx0 + (i + .5) / N * step))
            y = int(np.floor(sy0 + (j + .5) / N * step))
            h = hx(src[y, x])
            cov[h] = cov.get(h, 0) + 1 / (N * N)
    line = {h: v for h, v in cov.items() if h in LINE}
    glint = {h: v for h, v in cov.items() if h in GLINT}
    if sum(line.values()) >= LINE_THR:
        return max(line, key=line.get)
    if sum(glint.values()) >= GLINT_THR:
        return max(glint, key=glint.get)
    return max(cov, key=cov.get)


def shrink(src, src_anchor, k, dst, dst_anchor, inside):
    """Thu `src` về `dst` với tỉ lệ k, điểm src_anchor trùng dst_anchor; chỉ ghi các ô (x, y) có inside(x, y)."""
    out = dst.copy()
    h, w = dst.shape[:2]
    for ty in range(h):
        for tx in range(w):
            if not inside(tx, ty):
                continue
            sx0 = (tx - dst_anchor[0]) / k + src_anchor[0]
            sy0 = (ty - dst_anchor[1]) / k + src_anchor[1]
            out[ty, tx, :3] = rgb(pick(src, sx0, sy0, 1 / k))
            out[ty, tx, 3] = 255
    return out


def in_face(x, y):
    cx, cy, rx, ry = FACE
    x0, x1, y0, y1 = EYES
    return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 or (x0 <= x < x1 and y0 <= y < y1)


# Sáu biểu cảm: neo theo điểm giữa hai cụm nét tối của mắt (đo tự động, cùng cách đo trên chân dung chính diện: giữa
# (181, 72.25), hai tâm cách 38 px), nên mặt nào cũng rơi đúng chỗ mặt chính trên sprite.
FRONT_MID, FRONT_D = (181.0, 72.25), 38.0
KEEPER_MID = (KEEPER_ANCHOR[0] + (FRONT_MID[0] - FRONT_ANCHOR[0]) * K, KEEPER_ANCHOR[1] + (FRONT_MID[1] - FRONT_ANCHOR[1]) * K)
KEEPER_D = FRONT_D * K
EXPR = {  # mã: (tên ảnh, điểm giữa hai mắt, khoảng cách hai tâm mắt)
    "01": ("01_quiet_observer", (89.5, 73.0), 40.0),
    "02": ("02_knowing_smile", (89.75, 73.0), 40.5),
    # mắt nhắm: cụm mi khép hẹp hơn mắt mở nên không đo được tỉ lệ; lấy hàng mắt và tỉ lệ của 01–02, cột giữa đo từ mi khép
    "03": ("03_moonlit_oracle", (90.5, 73.0), 40.25),
    # 04–06 nhóm vẽ vẽ lớn hơn ~10% (xem build_portrait), đo ra khoảng cách mắt lớn hơn tương ứng
    "04": ("04_quiet_wonder", (89.5, 74.5), 43.0),
    "05": ("05_playful_wit", (89.5, 74.75), 43.0),
    "06": ("06_tender_empathy", (90.5, 74.5), 44.0),
}
# trăng khuyết trong mắt trái của nàng (bên phải người xem): hai ô #ECD28E ở cột sát trái con ngươi, hàng 39–40; thu nhỏ
# làm mất ở mọi biểu cảm trừ mặt chính. Biểu cảm 05 có tròng lệch phải một cột (nhóm vẽ đặt ánh sáng ở cột 87).
CRESCENT = {"idle": 86, "01": 86, "02": 86, "04": 86, "05": 87, "06": 86}
CRESCENT_ROWS = (39, 40)
# ánh trắng mắt phải của nàng (bên trái người xem): nguồn có ở mọi mắt mở nhưng chỉ phủ 1/3 ô đích nên bị nét tròng nuốt
CATCHLIGHT = (68, 39)
# chớp mắt: dải hàng 37–41 của biểu cảm 03 (mi khép) dán lên mặt đang mở; hàng 36 giữ phấn mắt của mặt mở, và giữ nguyên
# đầu mày của 05 (mày nhíu xuống tới hàng 36)
BLINK_BAND = (61, 96, 37, 42)
# khung nói: môi hé của biểu cảm 04 (hàng 54–58, cột 73–82), giữ hai khoé cười (72, 54) và (83, 54) của mặt chính
MOUTH_BAND = (73, 83, 54, 59)


def paint(a, pts, color):
    b = a.copy()
    for (x, y) in pts:
        b[y, x, :3] = rgb(color)
        b[y, x, 3] = 255
    return b


def fix_mark(a):
    """Dấu trăng khuyết dưới mắt bên phải người xem (nguồn chính diện: chấm vàng (197, 78) giữa vòng da sáng 2 px; các biểu cảm cũng có
    vòng da sáng ấy) thu lại thành mảng da sáng 3×3, trông như vết loang: giữ đúng một chấm vàng ở tâm dấu và một ô da sáng
    bên dưới-trái làm lưng trăng. Nốt ruồi #211724 (201, 77) của bản chính diện bỏ: một ô tối sát đuôi mắt đọc thành con
    ngươi thứ hai."""
    b = a.copy()
    for y in range(42, 46):
        for x in range(85, 92):
            if hx(b[y, x]) == "#BA9791":
                b[y, x, :3] = rgb("#A67D7A")
    b = paint(b, [(88, 43)], "#C7A05C")
    return paint(b, [(87, 44)], "#BA9791")


def eyes_open(a, code):
    """Ánh trắng mắt bên trái người xem và trăng khuyết mắt bên phải (cả hai mất khi thu nhỏ, xem CATCHLIGHT, CRESCENT)."""
    b = paint(a, [CATCHLIGHT], "#C2C3CC")
    return paint(b, [(CRESCENT[code], y) for y in CRESCENT_ROWS], "#ECD28E")


def band(dst, src, box):
    x0, x1, y0, y1 = box
    b = dst.copy()
    b[y0:y1, x0:x1] = src[y0:y1, x0:x1]
    return b


def front_face(base):
    """Mặt chính của Nguyệt trong cảnh: chân dung chính diện thu về cỡ sprite rồi sửa tay hai chỗ phép thu làm hỏng."""
    return fix_mark(eyes_open(shrink(load(FRONT), FRONT_ANCHOR, K, base, KEEPER_ANCHOR, in_face), "idle"))


def expr_face(base, code):
    name, mid, d = EXPR[code]
    out = fix_mark(shrink(load(os.path.join(CH, f"nguyet_expr_{name}_1x.png")), mid, KEEPER_D / d, base, KEEPER_MID, in_face))
    return out if code == "03" else eyes_open(out, code)


SPEAK_PAL = {
    ".": (166, 125, 122),  # #A67D7A da / ánh sáng mềm trên môi dưới (đúng chuẩn idle)
    "b": (145, 99, 99),    # #916363 nét môi hồng & khoé cười
    "d": (96, 59, 69),     # #603B45 mép khoang miệng dịu (từ expr_04)
    "k": (84, 49, 61),     # #54313D lòng miệng ấm (từ expr_04)
}


def paint_mouth(img, x0, y0, grid):
    """Vẽ lưới miệng nói lên bản sao ảnh (dấu cách giữ nguyên điểm ảnh gốc)."""
    out = img.copy()
    for dy, row in enumerate(grid):
        for dx, ch in enumerate(row):
            if ch == " ":
                continue
            out[y0 + dy, x0 + dx, :3] = SPEAK_PAL[ch]
            out[y0 + dy, x0 + dx, 3] = 255
    return out


# Miệng nói cho sprite ngồi 160×176 (góc trên trái (70, 53), giữ nguyên nét cười mềm từ idle, không cắt khoé)
SM_SPEAK_ORIGIN = (70, 53)
SM_SPEAK_1 = (
    ".b....b...b...bb.",
    "..bbbbbbbbbbbb...",
    "....bbdkkkkdb....",
    ".....bbbb.bbb....",
    ".......bbbb......",
)
SM_SPEAK_2 = (
    "..b...b...b..bb..",
    "..bbbbbbbbbbbb...",
    "...bbdkkkkkkdb...",
    "....bdkkkkkdb....",
    ".....bbb..bbb....",
    " ......bbbb..... ",
)


def bare_lids(img, rows, cols):
    """Mí khép lấy từ biểu cảm 03 thay dải mắt, còn dải phấn tím ngay trên đó vẫn của mắt mở: thành một vạch tím lơ lửng trên mí
    trần, kèm vài đốm mi lẻ. Trong các hàng `rows` (tính cả hai đầu), mảng tím nằm gọn trong một khoảng cột `cols` và đốm đơn độc
    giữa da thì về màu bóng da; tóc cùng màu tím tràn ra ngoài khoảng cột nên không dính."""
    out = img.copy()
    y0, y1 = rows
    skin = [rgb("#916363"), rgb("#A67D7A")]
    lilac = (img[..., :3] == rgb("#625678")).all(-1) & (img[..., 3] > 0)
    lilac[:y0] = lilac[y1 + 1:] = False
    lab, n = nd.label(lilac)
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if any(xs.min() >= a and xs.max() <= b for a, b in cols):
            out[ys, xs, :3] = skin[0]
    for y in range(y0, y1 + 1):
        for a, b in cols:
            for x in range(a, min(b, img.shape[1] - 2) + 1):
                near = {tuple(int(v) for v in out[v0, u0, :3]) for v0 in range(y - 1, y + 2) for u0 in range(x - 1, x + 2) if (v0, u0) != (y, x)}
                if near <= set(skin):
                    out[y, x, :3] = skin[0] if tuple(int(v) for v in out[y, x, :3]) not in skin else out[y, x, :3]
    return out


def frames(base):
    """Mọi khung mặt của sprite ngồi (chưa khoét vùng tay): idle, blink, speak_1, speak_2, 01..06 và XX_blink (trừ 03)."""
    idle = front_face(base)
    idle[38, 90, :3] = rgb("#3B3040")            # điểm xanh lá lạc trên mí
    ex = {c: expr_face(base, c) for c in EXPR}
    ex["03"][46:48, 77, :3] = rgb("#A67D7A")     # vệt sáng gãy trên sống mũi
    lids = lambda f: bare_lids(band(f, ex["03"], BLINK_BAND), (35, 37), ((64, 72), (84, 93)))
    out = {"idle": idle, "blink": lids(idle)}
    # nói: mở nhẹ ngay từ nét cười của idle (1 hàng khe ấm cho mức 1, 2 hàng thuôn mềm cho mức 2) để không bị cắt khoé cười
    out["speak_1"] = paint_mouth(idle, *SM_SPEAK_ORIGIN, SM_SPEAK_1)
    out["speak_2"] = paint_mouth(idle, *SM_SPEAK_ORIGIN, SM_SPEAK_2)
    for c, f in ex.items():
        out[c] = f
        if c != "03":
            out[f"{c}_blink"] = lids(f)
    return out


def glow(shape, code):
    """Mặt nạ ánh mắt (Portrait/scene nhuộm theo cảm xúc): đúng hai ô trăng khuyết; mặt nhắm mắt không có."""
    g = np.zeros(shape, np.uint8)
    if code in CRESCENT:
        for y in CRESCENT_ROWS:
            g[y, CRESCENT[code]] = (255, 255, 255, 255)
    return g


if __name__ == "__main__":
    dst = sys.argv[1]
    base = load(os.path.join(CH, "..", "final_assets", "nguyet_seated_keeper_1x.png"))
    cur = load(os.path.join(ROOT, "public", "assets", "characters", "keeper_head_idle.png"))
    fr = frames(base)
    s = 10
    box = (54, 18, 104, 74)
    a = Image.fromarray(cur).crop(box)
    b = Image.fromarray(fr["idle"]).crop(box)
    w, h = a.size
    # nguồn cùng vùng theo tỉ lệ K để so cùng cỡ
    sx0 = (box[0] - KEEPER_ANCHOR[0]) / K + FRONT_ANCHOR[0]
    sy0 = (box[1] - KEEPER_ANCHOR[1]) / K + FRONT_ANCHOR[1]
    c = Image.open(FRONT).convert("RGBA").crop((round(sx0), round(sy0), round(sx0 + w / K), round(sy0 + h / K)))
    sheet = Image.new("RGBA", (3 * w * s + 40, h * s), (20, 18, 30, 255))
    for i, im in enumerate((a, b, c)):
        sheet.alpha_composite(im.resize((w * s, h * s), Image.NEAREST), (i * (w * s + 20), 0))
    sheet.save(os.path.join(dst, "mat_cu_moi_nguon.png"))
    # bảng mọi khung mặt, phóng ×6
    keys = list(fr)
    s, box = 6, (58, 24, 100, 66)
    w, h = box[2] - box[0], box[3] - box[1]
    cols = 5
    rows = (len(keys) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * (w * s + 10), rows * (h * s + 10)), (20, 18, 30, 255))
    for i, k in enumerate(keys):
        im = Image.fromarray(fr[k]).crop(box).resize((w * s, h * s), Image.NEAREST)
        sheet.alpha_composite(im, ((i % cols) * (w * s + 10), (i // cols) * (h * s + 10)))
    sheet.save(os.path.join(dst, "khung_mat.png"))
    print(" ".join(keys))
