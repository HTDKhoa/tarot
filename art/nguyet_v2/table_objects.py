"""Tách mặt bàn nhung V2 thành khăn sạch và đồ vật đứng riêng, để bàn nghiêng được đúng phối cảnh.

Bản gốc tabletop_v2_640x360.png vẽ liền ấm trà, hai cây nến và quầng nến lên khăn. Nhìn thẳng từ trên thì được, nhưng ở
góc mặt Nguyệt khăn phải nằm ngang theo phối cảnh, còn ấm và nến phải đứng thẳng. Vì vậy:
  - tabletop.png / tabletop_doc.png: khăn sạch, không có ánh nến vẽ sẵn (TablePlane trong cảnh tự chiếu nến); chỉ sách và
    bút nằm sẵn trên khăn vì chúng phẳng, nghiêng theo khăn được.
  - obj_{teapot,candle_a,candle_b}_top.png: đồ vật nhìn từ trên (góc mặt bàn), cắt nguyên điểm ảnh từ bản gốc.
  - obj_{teapot,candle_a,candle_b}_face.png: đồ vật nhìn ngang (góc mặt Nguyệt), cắt nguyên điểm ảnh từ lớp bàn của
    concept ngôi nhà (interior_table_640x360.png), bàn đó vẽ đúng phối cảnh.

Khăn đối xứng bốn góc nên phần bị đồ vật và quầng nến che lấy lại từ góc dưới trái, góc duy nhất còn trống và không ám nến.
"""
import os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOP = os.path.join(ROOT, "docs", "visual", "nguyet-v2-upgrades", "tabletop", "tabletop_v2_640x360.png")
CONCEPT = os.path.join(ROOT, "docs", "visual", "nguyet-house-concept", "layers_interior", "interior_table_640x360.png")

# điểm chân đồ vật trên khăn (toạ độ 640×360 của bản gốc): tâm phần chạm bàn
FEET = {"teapot": (190, 52), "candle_a": (542, 63), "candle_b": (574, 94)}


def load(p):
    return np.asarray(Image.open(p).convert("RGBA")).copy()


def poly(size, *shapes):
    im = Image.new("1", size)
    d = ImageDraw.Draw(im)
    for kind, pts in shapes:
        (d.polygon if kind == "p" else d.ellipse)(pts, fill=1)
    return np.array(im)


def clean_cloth(src):
    """Ghép khăn từ góc dưới trái (x 0-319, y 180-359) lật ra bốn góc."""
    q = src[180:360, 0:320]
    bottom = np.concatenate([q, q[:, ::-1]], 1)
    return np.concatenate([bottom[::-1], bottom], 0)


def flat_things(src, clean):
    """Sách và bút (kèm bóng của chúng) ở góc trên trái: chỗ nào bản gốc khác khăn sạch, trừ vùng ấm trà."""
    d = np.abs(src[..., :3].astype(int) - clean[..., :3].astype(int)).max(2) > 10
    d[:, 182:] = False
    d[146:] = False
    d[:8] = False
    pot = poly((640, 360), ("p", [(150, 0), (240, 0), (240, 90), (205, 90), (180, 74), (168, 66), (160, 52), (152, 40), (147, 26)]))
    d &= ~pot
    lab, n = nd.label(nd.binary_dilation(d, iterations=1))
    size = nd.sum(d, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if size[i] > 60])
    return nd.binary_fill_holes(keep & nd.binary_closing(d, iterations=2) | keep & d)


def cut(src, mask, foot):
    """Cắt vùng mask, trả về (ảnh, điểm chân trong ảnh)."""
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    out = src[y0:y1, x0:x1].copy()
    out[..., 3] = np.where(mask[y0:y1, x0:x1], 255, 0)
    return out, (int(foot[0] - x0), int(foot[1] - y0))


def top_objects(src, clean):
    S = (640, 360)
    d = np.abs(src[..., :3].astype(int) - clean[..., :3].astype(int)).max(2) > 9
    pot = poly(S, ("e", [160, 12, 216, 63]), ("p", [(154, 22), (158, 15), (166, 15), (173, 24), (176, 36), (164, 40), (155, 30)]),
               ("p", [(205, 40), (216, 36), (222, 33), (228, 32), (231, 36), (229, 39), (222, 42), (219, 50), (212, 53), (204, 52)]))
    hole = poly(S, ("p", [(159, 22), (163, 20), (167, 23), (168, 28), (165, 36), (162, 32), (159, 28)]))
    lum = src[..., :3].astype(int).sum(2)
    pot = pot & ~(hole & (lum < 105)) & (lum > 92)
    pot = nd.binary_opening(pot, iterations=1) | (pot & (lum > 130))
    a = poly(S, ("p", [(543, 13), (548, 28), (551, 33), (550, 39), (546, 42), (546, 52), (540, 52), (540, 42), (535, 39), (534, 33), (538, 28)]),
             ("e", [528, 49, 557, 75]))
    b = poly(S, ("p", [(573, 44), (579, 58), (582, 64), (581, 70), (577, 73), (577, 82), (570, 82), (570, 73), (565, 70), (564, 64), (568, 58)]),
             ("e", [559, 79, 588, 106]))
    return {"teapot": pot, "candle_a": a, "candle_b": b}


def face_objects():
    """Chân nến và ấm trà nhìn ngang từ lớp bàn của concept ngôi nhà."""
    t = load(CONCEPT)
    S = (640, 360)
    pot = poly(S, ("p", [(403, 281), (405, 279), (409, 281), (412, 285), (415, 280), (419, 277), (421, 275), (426, 275), (426, 271), (430, 271), (431, 275),
                         (436, 275), (438, 278), (441, 279), (443, 280), (446, 278), (450, 278), (454, 284), (453, 290), (449, 294), (446, 294), (443, 299),
                         (438, 305), (433, 306), (424, 306), (418, 302), (414, 297), (408, 292), (407, 285)]))
    lum = t[..., :3].astype(int).sum(2)
    handle = poly(S, ("p", [(441, 282), (443, 279), (447, 279), (451, 281), (454, 286), (453, 291), (449, 295), (446, 296)]))
    handle = handle & ~poly(S, ("p", [(445, 284), (448, 282), (451, 286), (450, 290), (446, 292)])) & (t[..., 3] > 0) & (lum > 200)
    pot = pot & (t[..., 3] > 0) & (lum > 245)
    pot = nd.binary_closing(nd.binary_opening(pot), iterations=1) | handle
    lab, n = nd.label(pot)
    pot = lab == 1 + int(np.argmax(nd.sum(pot, lab, range(1, n + 1))))
    a = poly(S, ("p", [(197, 281), (206, 281), (207, 283), (205, 285), (204, 293), (203, 297), (206, 302), (206, 306), (203, 311), (203, 315), (206, 319),
                       (210, 323), (210, 326), (206, 328), (197, 328), (192, 326), (192, 323), (198, 319), (200, 315), (200, 311), (197, 306), (197, 302), (200, 297), (199, 293), (198, 286)]))
    b = poly(S, ("p", [(217, 288), (219, 286), (225, 286), (227, 288), (225, 292), (223, 296), (223, 311), (227, 314), (231, 316), (231, 319), (227, 321),
                       (217, 321), (213, 319), (213, 316), (219, 313), (221, 311), (221, 296), (219, 292)]))
    out = {}
    for k, m, foot in (("teapot", pot, (429, 303)), ("candle_a", a & (t[..., 3] > 0), (201, 325)), ("candle_b", b & (t[..., 3] > 0), (222, 318))):
        out[k] = cut(t, m, foot)
    return out


def warm(img, pal):
    """Đưa màu đồ vật của concept nhà về đúng bảng màu đồ vật trên bàn V2 (cùng độ sáng, đổi tông): hết viền ô liu."""
    out = img.copy()
    L = (out[..., :3].astype(float) * [0.299, 0.587, 0.114]).sum(2)
    pl = (pal * [0.299, 0.587, 0.114]).sum(1)
    order = np.argsort(pl)
    pal, pl = pal[order], pl[order]
    on = out[..., 3] > 0
    lo, hi = np.percentile(L[on], [2, 98])
    t = np.clip((L - lo) / max(1, hi - lo), 0, 1)
    idx = np.abs((pl[0] + t * (pl[-1] - pl[0]))[..., None] - pl).argmin(2)
    out[on, :3] = pal[idx[on]]
    return out


def palette_of(img, n):
    px = img[img[..., 3] > 0][:, :3]
    q = Image.fromarray(px[None].astype(np.uint8)).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    p = np.array(q.getpalette()[: 3 * n], float).reshape(-1, 3)
    return p


def candle_stick(holder, foot, wax_h):
    """Cắm cây nến lên chân nến: thân nến 5 px sáng dần về phía bấc, chừa chỗ cho ngọn lửa động của cảnh."""
    h, w = holder.shape[:2]
    img = np.zeros((h + wax_h, w, 4), np.uint8)
    img[wax_h:] = holder
    cx = int(round(np.nonzero(holder[1, :, 3])[0].mean()))
    cols = ["#a98a78", "#d8c4a4", "#ead9b8", "#d8c4a4", "#8d6c62"]
    for y in range(wax_h + 1):
        for i, c in enumerate(cols):
            rgb = np.array([int(c[j:j + 2], 16) for j in (1, 3, 5)], float)
            k = 1.0 if y < wax_h * 0.45 else 0.86
            img[y, cx - 2 + i] = [*(rgb * k).round().astype(int), 255]
    return img, (foot[0], foot[1] + wax_h), (cx, 0)


def build():
    """Trả về (khăn sạch 640×360 có sách và bút, đồ vật nhìn từ trên, đồ vật nhìn ngang)."""
    src = load(TOP)
    clean = clean_cloth(src)
    cloth = clean.copy()
    m = flat_things(src, clean)
    cloth[m] = src[m]
    tops = {k: cut(src, mask, FEET[k]) for k, mask in top_objects(src, clean).items()}
    faces = face_objects()
    out = {}
    for k, (img, foot) in faces.items():
        pal = palette_of(tops[k][0], 9)
        img = warm(img, pal)
        flame = None
        if k != "teapot":
            img, foot, flame = candle_stick(img, foot, 9 if k == "candle_a" else 7)
        out[k] = (img, foot, flame)
    return cloth, tops, out


# ---------- phối cảnh của mặt bàn (cùng công thức với src/lib/tableSpace.ts) ----------
FACE = {"a": 0.53, "k": 0.3, "b": 75, "y0": 248}   # góc mặt Nguyệt, cho bàn sâu 360 px



STEAM = (18, 46, 10)      # rộng, cao mỗi khung; số khung


def steam():
    """Hơi trà: hai sợi khói mảnh uốn theo sóng đi lên, càng cao càng loãng (rỗ theo lưới Bayer, không mờ mượt). Lặp kín."""
    w, h, n = STEAM
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    out = np.zeros((h, w * n, 4), np.uint8)
    for f in range(n):
        ph = 2 * np.pi * f / n
        for y in range(h):
            r = 1 - y / (h - 1)                       # 0 ở miệng vòi, 1 trên ngọn
            for amp, lag, width, lo, hi in ((3.6, 0.0, 2.6, 0.0, 1.0), (2.6, 2.4, 1.6, 0.25, 0.85)):
                if not lo <= r <= hi:
                    continue
                cx = 9 + amp * (0.25 + r) * np.sin(r * 7.5 - ph + lag)
                wd = width * np.sin(np.pi * np.clip((r - lo) / (hi - lo) * 0.92 + 0.08, 0, 1)) ** 0.7
                for x in range(w):
                    if abs(x - cx) <= wd / 2 + 0.2 and bayer[y % 4, x % 4] >= max(0, r - 0.42) * 1.5:
                        out[y, f * w + x] = [*(0xD9, 0xD0, 0xE4), 255]
    return out


def project(u, v, depth=360):
    """Điểm (u, v) trên khăn -> (x, y) khung 640×360 ở góc mặt Nguyệt, và tỉ lệ một px khăn tại đó."""
    s = v / 360
    w = 1 / (1 - FACE["k"] * s)
    return 320 + (u - 320) * FACE["a"] * w, FACE["y0"] + FACE["b"] * s * w, FACE["a"] * w


APRON = ["#5a3f3a", "#4a3231", "#3a2628", "#3a2628", "#2c1c22", "#2c1c22", "#21151c"]


def table_face(cloth, w=640, h=600):
    """Mặt bàn nhìn ngang (ảnh tĩnh dự phòng khi máy không có WebGL): mỗi ô khung lấy trung bình vùng khăn nó phủ."""
    d = cloth.shape[0]
    lin = (cloth[..., :3] / 255.0) ** 2.2
    out = np.zeros((h, w, 4), np.uint8)
    smax = d / 360
    for y in range(FACE["y0"], h):
        Y = y + 0.5 - FACE["y0"]
        s = Y / (FACE["b"] + FACE["k"] * Y)
        if s > smax:
            i = int(y - (FACE["y0"] + FACE["b"] * smax / (1 - FACE["k"] * smax)))
            ww = 1 / (1 - FACE["k"] * smax)
            for x in range(w):
                u = 320 + (x + 0.5 - 320) / (FACE["a"] * ww)
                if 0 <= u < 640:
                    c = APRON[min(i, len(APRON) - 1)]
                    out[y, x] = [int(c[j:j + 2], 16) for j in (1, 3, 5)] + [255]
            continue
        ww = 1 / (1 - FACE["k"] * s)
        dv = 360 * FACE["b"] / (FACE["b"] + FACE["k"] * Y) ** 2
        du = 1 / (FACE["a"] * ww)
        for x in range(w):
            u = 320 + (x + 0.5 - 320) / (FACE["a"] * ww)
            if not 0 <= u < 640:
                continue
            us = [min(639, max(0, int(u + du * f))) for f in (-0.25, 0.25)]
            vs = [min(d - 1, max(0, int(s * 360 + dv * f))) for f in (-0.4, -0.2, 0, 0.2, 0.4)]
            px = lin[np.ix_(vs, us)].reshape(-1, 3)
            hi = px[px.sum(1).argmax()]
            c = px.mean(0) * 0.62 + hi * 0.38
            out[y, x] = [*(np.clip(c, 0, 1) ** (1 / 2.2) * 255).round().astype(int), 255]
    return out


# vị trí đồ vật trên khăn trong cảnh: ấm lùi sang trái để không che khuỷu tay Nguyệt, nến nhích sang phải để không chồng lên
# hai cây nến sàn phía sau (nhìn ngang)
PLACE = {"teapot": (160, 48), "candle_a": (572, 62), "candle_b": (603, 96)}


if __name__ == "__main__":
    import sys
    cloth, tops, faces = build()
    S = Image.new("RGBA", (640, 560), (60, 0, 60, 255))
    S.alpha_composite(Image.fromarray(cloth), (0, 0))
    x = 10
    for d in (tops, faces):
        for k, v in d.items():
            S.alpha_composite(Image.fromarray(v[0]), (x, 400))
            print(k, v[0].shape, v[1:])
            x += v[0].shape[1] + 12
    S.resize((1280, 1120), 0).save(sys.argv[1])
