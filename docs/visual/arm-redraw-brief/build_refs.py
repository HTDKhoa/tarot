"""Dựng ảnh tham chiếu để nhờ ChatGPT/Gemini vẽ lại cánh tay chỉ bài của Nguyệt.
python -X utf8 docs/visual/arm-redraw-brief/build_refs.py <thư mục ra>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = r"E:\Web\tarot"
A = os.path.join(ROOT, "public", "assets")
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(ROOT, "art", "nguyet_v2"))
import point_arm as P  # noqa: E402

F = lambda s, b=False: ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf" if b else r"C:\Windows\Fonts\arial.ttf", s)
S = 4                       # phóng ảnh tham chiếu ×4 (nearest)
CROP = (220, 80, 460, 330)  # vùng khung 640×360 quanh Nguyệt và mép bàn
SLEEVE = (355, 236)         # miệng tay áo trái của Nguyệt (khung)
TIPS = {"LEFT": (318, 293), "CENTER": (355, 297), "RIGHT": (392, 293)}
PAL = ["#A6A3B5", "#827D97", "#716697", "#625678", "#5B4582", "#3A2859",   # vải tay áo, sáng -> tối
       "#BA9791", "#A67D7A", "#916363", "#482F2C", "#522941",              # da, sáng -> tối, nét tối
       "#C7A05C", "#87643A",                                               # vàng nhẫn / viền
       "#3B3040", "#2C2130", "#211724"]                                    # áo choàng tối


def load(p):
    return Image.open(os.path.join(A, p)).convert("RGBA")


def scene(pointing_base=False):
    """Nguyệt ngồi + mặt bàn, theo đúng toạ độ cảnh. pointing_base: thân nàng lúc chỉ bài nhưng chưa có cánh tay."""
    c = Image.new("RGBA", (640, 420), (18, 12, 24, 255))
    room = load("interior/room.png")
    c.alpha_composite(room, (0, 340 - room.height))
    tt = load("table/tabletop.png")
    c.alpha_composite(tt, (320 - tt.width // 2, 250 - 6))
    k = load("characters/keeper_idle_0.png")
    if pointing_base:
        c.alpha_composite(load("characters/keeper_point_fill.png"), (240, 94))
        c.alpha_composite(k, (240, 94))
    else:
        c.alpha_composite(k, (240, 94))
        c.alpha_composite(load("characters/keeper_hand_rest.png"), (240, 94))
    owl = load("characters/owl_idle_0.png")
    c.alpha_composite(owl, (240 + 120 - 13, 94 + 86 - 66 - 1))
    return c.crop(CROP).resize(((CROP[2] - CROP[0]) * S, (CROP[3] - CROP[1]) * S), Image.NEAREST)


def to_crop(p):
    return ((p[0] - CROP[0]) * S, (p[1] - CROP[1]) * S)


def label(d, xy, text, size=26, fill=(255, 255, 255), bold=True, bg=(0, 0, 0, 170)):
    f = F(size, bold)
    x, y = xy
    box = d.textbbox((x, y), text, font=f)
    d.rectangle((box[0] - 6, box[1] - 4, box[2] + 6, box[3] + 4), fill=bg)
    d.text((x, y), text, font=f, fill=fill)


def titled(img, title, sub=None):
    h = 70 if sub else 46
    out = Image.new("RGBA", (img.width, img.height + h), (12, 10, 18, 255))
    out.paste(img, (0, h))
    d = ImageDraw.Draw(out)
    d.text((14, 8), title, font=F(28, True), fill=(243, 214, 139))
    if sub:
        d.text((14, 40), sub, font=F(20), fill=(220, 214, 230))
    return out


# 1. Nguyệt ngồi, chỗ cánh tay chui ra
r1 = scene(False)
d = ImageDraw.Draw(r1)
sx, sy = to_crop(SLEEVE)
d.ellipse((sx - 46, sy - 34, sx + 46, sy + 34), outline=(255, 60, 60), width=5)
label(d, (sx - 300, sy + 60), "Her LEFT sleeve opening (viewer's right).", 24)
label(d, (sx - 300, sy + 96), "The pointing forearm comes OUT of here.", 24)
r1 = titled(r1, "REF 1 - Nguyet seated behind the table (game sprite, 4x)", "Same character, same scale, same pixel density as the arm we need.")

# 2. trục cẳng tay mong muốn cho ba hướng
r2 = scene(True)
d = ImageDraw.Draw(r2)
colors = {"LEFT": (90, 200, 255), "CENTER": (255, 220, 90), "RIGHT": (120, 255, 140)}
for name, tip in TIPS.items():
    tx, ty = to_crop(tip)
    d.line((sx, sy, tx, ty), fill=colors[name], width=6)
    d.ellipse((tx - 9, ty - 9, tx + 9, ty + 9), fill=colors[name])
    label(d, (tx - 60, ty + 18), name, 26, fill=colors[name])
d.ellipse((sx - 10, sy - 10, sx + 10, sy + 10), fill=(255, 60, 60))
label(d, (20, 20), "Each arrow = ONE straight forearm, from sleeve opening (red) to index fingertip.", 22)
label(d, (20, 56), "Wrist straight, no visible elbow, no sideways bend at the cuff.", 22)
label(d, (20, 92), "Length sleeve opening -> fingertip: about 60 px at 1x (about 240 px in this 4x image).", 22)
r2 = titled(r2, "REF 2 - Wanted pose: three pointing directions", "Seen from the front and slightly above, like the table. Hand palm-down, index finger pointing at the cloth.")

# 3. ví dụ sai hiện tại (ba hướng, ghép trong cảnh)
cur = Image.new("RGBA", (3 * 120, 120), (18, 12, 24, 255))
base = np.array(scene(True).resize(((CROP[2] - CROP[0]), (CROP[3] - CROP[1])), Image.NEAREST))
for i, name in enumerate(("left", "center", "right")):
    c = base.copy()
    arm = P.arm_sprite(name)
    canvas = np.zeros((420, 640, 4), np.uint8)
    tip = P.face_tip(name)
    P.paste_arm(canvas, arm, P.TIP[name], (tip[0] + 240, tip[1] + 94), P.CLIP_ROW + 94)
    canvas = canvas[CROP[1]:CROP[3], CROP[0]:CROP[2]]
    k = np.array(load("characters/keeper_idle_0.png"))
    body = np.zeros_like(canvas)
    body[94 - CROP[1]:94 - CROP[1] + 176, 240 - CROP[0]:240 - CROP[0] + 160] = k
    lay = c.copy()
    m = canvas[..., 3] > 0
    lay[m] = canvas[m]
    mb = body[..., 3] > 0
    lay[mb] = body[mb]
    tile = Image.fromarray(lay).crop((70, 120, 190, 240))
    cur.paste(tile, (i * 120, 0))
r3 = cur.resize((cur.width * 4, cur.height * 4), Image.NEAREST)
d = ImageDraw.Draw(r3)
for i in range(3):
    d.ellipse((i * 480 + 150, 90, i * 480 + 330, 250), outline=(255, 60, 60), width=5)
label(d, (16, r3.height - 80), "WRONG: a vertical hanging sleeve, and the forearm kinks sideways out of the cuff.", 22)
label(d, (16, r3.height - 44), "Reads like a broken arm. Do NOT copy this pose.", 22)
r3 = titled(r3, "REF 3 - Current arm in the game (wrong pose)")

# 4. chất liệu cần giữ: bộ tay V2
v2 = Image.new("RGBA", (3 * 110, 110), (0, 255, 0, 255))
for i, name in enumerate(("left", "center", "right")):
    v2.alpha_composite(Image.fromarray(P.arm_sprite(name)), (i * 110 + 3, 1))
r4 = v2.resize((v2.width * 4, v2.height * 4), Image.NEAREST)
d = ImageDraw.Draw(r4)
label(d, (16, r4.height - 116), "KEEP: skin tones, silver crescent-moon tattoo on wrist and back of hand,", 21)
label(d, (16, r4.height - 82), "thin gold ring, lavender-grey nails, white-lavender pleated sleeve fabric.", 21)
label(d, (16, r4.height - 48), "DO NOT KEEP: the dark cape on the shoulder, the hanging bell sleeve, the pose.", 21)
r4 = titled(r4, "REF 4 - Materials and details to keep (old arm art, 4x)")

# 5. bảng màu khoá
sw = Image.new("RGBA", (8 * 150, 2 * 110 + 20), (12, 10, 18, 255))
d = ImageDraw.Draw(sw)
for i, hx in enumerate(PAL):
    x, y = (i % 8) * 150 + 10, (i // 8) * 110 + 10
    rgb = tuple(int(hx[j:j + 2], 16) for j in (1, 3, 5))
    d.rectangle((x, y, x + 130, y + 70), fill=rgb, outline=(255, 255, 255))
    d.text((x, y + 76), hx, font=F(22, True), fill=(235, 235, 235))
r5 = titled(sw, "REF 5 - Locked palette (16 colours). Use only these.", "Swatches 1-6 sleeve fabric light->dark, 7-9 skin light->dark, 10-11 dark lines, 12-13 gold, 14-16 dark (shadow inside sleeve).")

names = ["ref1_nguyet_ngoi.png", "ref2_truc_tay_ba_huong.png", "ref3_tay_hien_tai_SAI.png", "ref4_chat_lieu_giu_lai.png", "ref5_bang_mau.png"]
imgs = [r1, r2, r3, r4, r5]
for n, im in zip(names, imgs):
    im.save(os.path.join(OUT, n))

# tờ gộp: hai ảnh cảnh cạnh nhau, rồi ba ảnh còn lại xếp dọc, cùng bề ngang
W = r1.width + r2.width + 20
rows = [r3, r4, r5]
scaled = [im.resize((W, int(im.height * W / im.width)), Image.NEAREST) for im in rows]
H = max(r1.height, r2.height) + 20 + sum(im.height + 20 for im in scaled)
sheet = Image.new("RGBA", (W, H), (12, 10, 18, 255))
sheet.alpha_composite(r1, (0, 0))
sheet.alpha_composite(r2, (r1.width + 20, 0))
y = max(r1.height, r2.height) + 20
for im in scaled:
    sheet.alpha_composite(im, (0, y))
    y += im.height + 20
sheet.save(os.path.join(OUT, "ref0_tong_hop.png"))
print("ok", [Image.open(os.path.join(OUT, n)).size for n in names + ["ref0_tong_hop.png"]])
