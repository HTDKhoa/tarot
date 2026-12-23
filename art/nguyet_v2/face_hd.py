"""Mặt Nguyệt trong cảnh ở đúng độ dày điểm ảnh của concept: một lớp mặt đặt chồng lên sprite ngồi 160×176.

Chân dung chính diện 362×360 và sáu biểu cảm 180×180 của nhóm vẽ là bản gốc; các bản 3x chỉ là bản phóng gần nhất của
chúng (đã so từng điểm ảnh), nên concept chỉ dày hơn sprite 1/0,58 ≈ 1,72 lần. Lớp này giữ nguyên từng điểm ảnh của concept,
không lấy mẫu lại: mỗi điểm ảnh nguồn vẽ thành một ô cạnh k điểm ảnh sprite (k = 0,58 với mặt chính, 22,04 / d với biểu
cảm có hai tâm mắt cách d), neo cùng chỗ với face_small.py. Vùng phủ là đúng vùng face_small thay trên sprite (bầu dục mặt
và dải mắt–mày): ô nguồn nào có tâm rơi vào một điểm ảnh sprite trong vùng đó thì giữ.

Chỉ chớp mắt phải ghép từ ảnh khác tỉ lệ (mi khép của biểu cảm 03, như face_small): phần ghép lấy điểm ảnh gần nhất qua toạ độ sprite; hai khung nói được mở trực tiếp từ nét cười của idle để giữ nguyên khoé miệng tự nhiên. Nốt ruồi sát đuôi mắt mà face_small bỏ (thu nhỏ thì trông như con ngươi thứ hai)
được giữ, vì ở độ dày này nó tách hẳn khỏi mắt.

InteriorScene chỉ hiện lớp này khi bộ đệm đủ dày để mỗi ô concept phủ trọn một điểm ảnh; thưa hơn (đồ họa nhẹ) thì dùng mặt
face_small trên sprite. build_web.py gọi build() sau khi dựng sprite ngồi.

    python -X utf8 art/nguyet_v2/face_hd.py [thư mục ảnh soi]
Ghi public/assets/characters/keeper_hd_*.png và src/components/scene/keeperFaceHd.json (tỉ lệ, chỗ đặt từng mặt).
"""
import json
import os
import sys

import numpy as np
from PIL import Image

import face_small as fs

ROOT = fs.ROOT
OUT = os.path.join(ROOT, "public", "assets", "characters")
META = os.path.join(ROOT, "src", "components", "scene", "keeperFaceHd.json")
# góc trên trái sprite ngồi trong khung 640×360 (InteriorScene KEEPER_AT: tâm ngang 320, hàng 156 trùng mép bàn y 250)
KEEPER_LEFT, KEEPER_TOP = 320 - 160 // 2, 250 - 156
# vùng sprite mà face_small thay (bầu dục FACE và dải mắt EYES), x [61, 97), y [30, 70)
SX0, SX1, SY0, SY1 = 61, 97, 30, 70
# trăng khuyết trong mắt trái của nàng (bên phải người xem), vẽ bằng vàng ở mọi mặt (fix_expr)
CRESCENT_BOX = (82, 93, 35, 42)
CRESCENT = {"#ECD28E", "#C7A05C"}


class Face:
    """Một ảnh nguồn đặt lên sprite: điểm neo a (toạ độ liên tục trong ảnh nguồn) trùng điểm A của sprite, tỉ lệ k."""

    def __init__(self, path, a, k, A):
        self.src = fs.load(path)
        self.a, self.k, self.A = a, k, A
        self.c0 = int(np.floor((SX0 - A[0]) / k + a[0]))
        self.c1 = int(np.ceil((SX1 - A[0]) / k + a[0]))
        self.r0 = int(np.floor((SY0 - A[1]) / k + a[1]))
        self.r1 = int(np.ceil((SY1 - A[1]) / k + a[1]))

    def sprite_xy(self, u, v):
        """Toạ độ sprite (liên tục) của tâm ô (u, v) trong lớp mặt."""
        return ((self.c0 + u + .5 - self.a[0]) * self.k + self.A[0], (self.r0 + v + .5 - self.a[1]) * self.k + self.A[1])

    def at_sprite(self, sx, sy):
        """Điểm ảnh nguồn gần nhất dưới điểm sprite (sx, sy)."""
        return self.src[int(np.floor((sy - self.A[1]) / self.k + self.a[1])), int(np.floor((sx - self.A[0]) / self.k + self.a[0]))]

    def layer(self):
        img = self.src[self.r0:self.r1, self.c0:self.c1].copy()
        h, w = img.shape[:2]
        for v in range(h):
            for u in range(w):
                sx, sy = self.sprite_xy(u, v)
                img[v, u, 3] = 255 if fs.in_face(int(np.floor(sx)), int(np.floor(sy))) else 0
        return img

    def place(self):
        """Tâm ngang và cạnh dưới của lớp mặt trong khung 640×360 (PixelSprite at), cùng tỉ lệ k."""
        w, h = self.c1 - self.c0, self.r1 - self.r0
        left = (self.c0 - self.a[0]) * self.k + self.A[0]
        top = (self.r0 - self.a[1]) * self.k + self.A[1]
        return {"k": round(self.k, 6), "x": round(KEEPER_LEFT + left + w * self.k / 2, 4), "bottom": round(KEEPER_TOP + top + h * self.k, 4)}


def paste(dst_face, img, other, box):
    """Ô nào của lớp mặt có tâm rơi trong khung sprite `box` thì lấy điểm ảnh của mặt `other` ở cùng chỗ trên sprite."""
    x0, x1, y0, y1 = box
    out = img.copy()
    h, w = img.shape[:2]
    for v in range(h):
        for u in range(w):
            sx, sy = dst_face.sprite_xy(u, v)
            if out[v, u, 3] and x0 <= sx < x1 and y0 <= sy < y1:
                out[v, u, :3] = other.at_sprite(sx, sy)[:3]
    return out


def glow(face, img):
    """Mặt nạ ánh mắt: các ô trăng khuyết trong mắt bên phải người xem."""
    g = np.zeros_like(img)
    h, w = img.shape[:2]
    for v in range(h):
        for u in range(w):
            sx, sy = face.sprite_xy(u, v)
            c = fs.hx(img[v, u])
            if img[v, u, 3] and c in CRESCENT and CRESCENT_BOX[0] <= sx < CRESCENT_BOX[1] and CRESCENT_BOX[2] <= sy < CRESCENT_BOX[3]:
                g[v, u] = (255, 255, 255, 255)
    return g


# Miệng nói cho lớp mặt HD 63×70 (góc trên trái (17, 40)): giữ khoé cười và viền môi hồng của idle, mở 1 px -> 2 px hình hạnh nhân mềm
HD_SPEAK_ORIGIN = (17, 40)
HD_SPEAK_1 = (
    ".b.......................b.",
    ".bb.......b....b.bb....bbb.",
    ".bbbbbbbbbbbbbbbbbbbbbbbbb.",
    "...bbbbbbdkkkkkkdbbbbbb....",
    "......bbbbbbbbbbbbbbb......",
    ".......bbbbbb....bbb.......",
    "........bbbb......b........",
    ".........bbbbbbbbb.........",
    "...........bbbbbb..........",
)
HD_SPEAK_2 = (
    " .b.....................b. ",
    " .bb......b....b.bb...bbb. ",
    " .bbbbbbbbbbbbbbbbbbbbbbb. ",
    " ...bbbbdkkkkkkkkkkdbbbb.. ",
    " .....bbddkkkkkkkkddbb.... ",
    " ......bbbbbbbbbbbbbbb.... ",
    " ........bbbbb...bbbb..... ",
    " .........bbbbbbbbbb...... ",
    " ...........bbbbbb........ ",
)


SKIN, SKIN_HI, SKIN_SHADE = "#A67D7A", "#BA9791", "#916363"
IRIS_INK = {"S": "#5B4582", "d": "#ECD28E", "D": "#C7A05C", "m": "#3A2859"}
_T, _M = "SSdDmS", "SdSmmS"
# tròng mắt có trăng khuyết vàng: góc trên trái trong lớp mặt, rồi từng hàng
IRIS = {
    "01": (45, 17, (_T, _M, _M, _T)),
    "02": (45, 17, (_T, _M, _M, _T)),
    "04": (49, 17, (_T, _M, _M, _M, _T, "SSSSSS")),
    "05": (50, 18, (_T, _M, _M, _M, _T)),
    "06": (50, 19, (_T, _M, _M, _M, _T)),
}
# trăng xăm trên má (góc trên trái) và nốt ruồi
CHEEK = {"01": (48, 24, 54, 23), "02": (48, 24, 54, 23), "03": (48, 24, 54, 23), "04": (51, 26, 58, 25), "05": (52, 26, 58, 25), "06": (52, 27, 58, 26)}


def put(img, pts, color):
    for x, y in pts:
        img[y, x, :3] = fs.rgb(color)


def fix_idle(img):
    """Mặt chính: sáu điểm xanh lá lạc ở chân mày và mí, một đốm má, và môi trên lệch."""
    put(img, [(16, 7), (40, 8), (22, 9), (23, 9), (50, 15), (51, 15), (38, 18)], "#3B3040")
    put(img, [(8, 22), (27, 41), (34, 41), (35, 41)], SKIN)
    put(img, [(28, 41), (29, 41), (32, 41), (33, 41)], SKIN_SHADE)
    return img


def fix_expr(c, img):
    """Sáu biểu cảm: ảnh gốc vẽ mắt trăng, trăng xăm và nốt ruồi mỗi mặt một kiểu; đưa cả sáu về đúng thiết kế của mặt chính."""
    if c in IRIS:
        x0, y0, rows = IRIS[c]
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                put(img, [(x0 + i, y0 + j)], IRIS_INK[ch])
    x, y, mx, my = CHEEK[c]
    put(img, [(u, v) for v in range(y, y + 5) for u in range(x - 1, x + 5) if fs.hx(img[v, u]) == SKIN_HI], SKIN)
    put(img, [(x + 1, y), (x + 3, y), (x, y + 1), (x + 1, y + 1), (x, y + 2), (x + 1, y + 2), *((x + i, y + 3) for i in range(4))], SKIN_HI)
    put(img, [(x + 2, y)], "#C7A05C")
    if c in ("01", "02", "03"):
        put(img, [(mx - 1, my)], SKIN)
    if c == "02":
        put(img, [(55, 23)], SKIN)
    if c == "03":
        put(img, [(30, 31), (30, 32)], SKIN)
        put(img, [(30, 35), (30, 36)], SKIN_SHADE)
    put(img, [(mx, my)], "#211724")
    return img


def lids(key, img):
    rows = {"idle": (10, 12), "01": (10, 13), "06": (12, 14)}.get(key, (11, 13))
    return fs.bare_lids(img, rows, ((6, 26), (38, 64 if key in ("04", "05", "06") else 57)))


def build():
    front = Face(fs.FRONT, fs.FRONT_ANCHOR, fs.K, fs.KEEPER_ANCHOR)
    ex = {c: Face(os.path.join(fs.CH, f"nguyet_expr_{n}_1x.png"), mid, fs.KEEPER_D / d, fs.KEEPER_MID) for c, (n, mid, d) in fs.EXPR.items()}
    layers, faces = {}, {}
    idle = fix_idle(front.layer())
    layers["idle"], faces["idle"] = idle, front
    layers["blink"], faces["blink"] = lids("idle", paste(front, idle, ex["03"], fs.BLINK_BAND)), front
    layers["speak_1"], faces["speak_1"] = fs.paint_mouth(idle, *HD_SPEAK_ORIGIN, HD_SPEAK_1), front
    layers["speak_2"], faces["speak_2"] = fs.paint_mouth(idle, *HD_SPEAK_ORIGIN, HD_SPEAK_2), front
    for c, f in ex.items():
        img = fix_expr(c, f.layer())
        layers[c], faces[c] = img, f
        if c != "03":
            layers[f"{c}_blink"], faces[f"{c}_blink"] = lids(c, paste(f, img, ex["03"], fs.BLINK_BAND)), f
    meta = {}
    for key, img in layers.items():
        Image.fromarray(img).save(os.path.join(OUT, f"keeper_hd_{key}.png"))
        m = faces[key].place()
        if "blink" not in key and key != "03":
            g = glow(faces[key], img)
            if g[..., 3].any():
                Image.fromarray(g).save(os.path.join(OUT, f"keeper_hd_glow_{key}.png"))
                m["glow"] = True
        meta[key] = m
    with open(META, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=1)
    return layers, faces


def preview(dst, layers, faces):
    """Ảnh soi: sprite hiện tại với lớp mặt đặt đúng chỗ, phóng ×12 (mỗi điểm ảnh sprite = 12 điểm ảnh soi)."""
    s = 12
    base = fs.load(os.path.join(OUT, "keeper_head_idle.png"))
    box = (56, 22, 102, 74)
    W, H = (box[2] - box[0]) * s, (box[3] - box[1]) * s
    keys = ["idle", "blink", "speak_1", "speak_2", "01", "02", "03", "04", "05", "06"]
    cols = 5
    sheet = Image.new("RGBA", (cols * (W + 12), ((len(keys) + cols - 1) // cols) * (H + 12)), (20, 18, 30, 255))
    for i, key in enumerate(keys):
        canvas = Image.fromarray(base).crop(box).resize((W, H), Image.NEAREST)
        f, img = faces[key], layers[key]
        h, w = img.shape[:2]
        left = (f.c0 - f.a[0]) * f.k + f.A[0]
        top = (f.r0 - f.a[1]) * f.k + f.A[1]
        lay = Image.fromarray(img).resize((round(w * f.k * s), round(h * f.k * s)), Image.NEAREST)
        canvas.alpha_composite(lay, (round((left - box[0]) * s), round((top - box[1]) * s)))
        sheet.alpha_composite(canvas, ((i % cols) * (W + 12), (i // cols) * (H + 12)))
    sheet.save(os.path.join(dst, "mat_hd.png"))


if __name__ == "__main__":
    layers, faces = build()
    if len(sys.argv) > 1:
        preview(sys.argv[1], layers, faces)
    print(json.dumps(json.load(open(META, encoding="utf-8"))))
