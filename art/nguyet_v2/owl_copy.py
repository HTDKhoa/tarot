"""Bấc chép từng pixel từ ảnh tham chiếu của chủ dự án (art/nguyet_v2/ref/owl_concept_1376x768.webp).

Ảnh tham chiếu là khung pixel 640×360 phóng ×2,15. Bước 1 dò lưới (bước 2,15, lệch 0,75 / 1,0), lấy trung vị 2×2 ở tâm
mỗi ô để khử nhiễu nén webp -> art/nguyet_v2/ref/owl_concept_640.png. Bước 2 cắt vùng cú, khoanh viền: phía trời tách
theo màu, phía giáp tóc / mũ trùm / áo choàng của Nguyệt khoanh tay. Bước 3 gom màu về một bảng nhỏ lấy từ chính cú
(giữ màu gốc), dọn vài pixel nhiễu nén; không vẽ lại hình. Bước 4 sinh khung thở / chớp mắt / nghiêng đầu và mask mắt.

    python -X utf8 art/nguyet_v2/owl_copy.py
"""
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(ROOT, "art", "nguyet_v2", "ref")
OUT = os.path.join(ROOT, "public", "assets", "characters")
ASE = os.path.join(ROOT, "art", "aseprite", "nguyet_house_v2")
TMP = os.path.join(ROOT, "art", "nguyet_v2", "_layers")
CROP = (326, 118, 392, 220)   # vùng cú trên khung 640 đã lấy mẫu
# viền cú trong toạ độ vùng cắt: đỉnh hai túm tai -> mép phải (giáp trời) -> mũi đuôi -> mép trái đuôi ->
# đáy móng (giáp áo choàng) -> mép trái thân (giáp tóc và mũ trùm)
OUTLINE = [(12, 9), (47, 9), (48, 14), (49, 30), (51, 45), (52, 60), (51, 75), (50, 86), (47, 93), (41, 96), (36, 93),
           (33, 85), (33, 79), (28, 80), (22, 79), (17, 77), (16, 70), (17, 62), (15, 55), (15, 40), (14, 25), (13, 15)]
FACE_BOX = (17, 16, 43, 36)   # đĩa mặt sáng: không tách theo màu trời


def sample_grid():
    src = np.array(Image.open(os.path.join(REF, "owl_concept_1376x768.webp")).convert("RGB")).astype(float)
    s, ox, oy = 2.15, 0.75, 1.0
    h, w = int((src.shape[0] - oy) / s), int((src.shape[1] - ox) / s)
    out = np.zeros((h, w, 3), np.uint8)
    for j in range(h):
        y = int(oy + j * s + s / 2 - 0.5)
        for i in range(w):
            x = int(ox + i * s + s / 2 - 0.5)
            out[j, i] = np.median(src[y:y + 2, x:x + 2].reshape(-1, 3), 0)
    Image.fromarray(out).save(os.path.join(REF, "owl_concept_640.png"))
    return out


def cut(frame):
    c = frame[CROP[1]:CROP[3], CROP[0]:CROP[2]].astype(int)
    h, w = c.shape[:2]
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon(OUTLINE, fill=1)
    mask = np.array(m) > 0
    L = c @ np.array([0.299, 0.587, 0.114])
    fx0, fy0, fx1, fy1 = FACE_BOX
    face = np.zeros_like(mask)
    face[fy0:fy1, fx0:fx1] = True
    # pixel sáng (trời xanh xám, tóc lavender) chỉ bỏ khi nối liền ra ngoài viền; sao trên cánh nằm trong nên được giữ
    light = (L > 88) & ~face
    for _ in range(6):
        outside = ~mask
        grow = light & mask & nd.binary_dilation(outside, structure=np.ones((3, 3)))
        if not grow.any():
            break
        mask &= ~grow
    # giữ khối liền lớn nhất, lấp lỗ nhỏ, bỏ gai 1 px ở mép
    lab, n = nd.label(mask)
    mask = lab == (1 + int(np.argmax(nd.sum(mask, lab, range(1, n + 1)))))
    mask = nd.binary_fill_holes(mask)
    nb = nd.convolve(mask.astype(int), np.ones((3, 3), int), mode="constant") - 1
    mask &= ~(nb <= 2)
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((h, w, 4), np.uint8)
    rgba[mask, :3] = c[mask]
    rgba[mask, 3] = 255
    return rgba[y0:y1, x0:x1]


def quantize(a, k_cool=18, k_warm=5):
    """Gom màu lấy từ chính cú (median cut, không dither), tách hai nhóm: lạnh (lông, đĩa mặt, sao) và ấm (móng, mỏ,
    ánh hổ phách trong mắt) để màu đồng không bị gộp vào tím xám. Rồi dọn pixel nhiễu nén đứng lẻ."""
    op = a[..., 3] > 0
    c = a[..., :3].astype(int)
    warm = op & (c[..., 0] - c[..., 2] > 12) & (c[..., 0] > 70)
    out = a.copy()
    for sel, k in ((op & ~warm, k_cool), (warm, k_warm)):
        if not sel.any():
            continue
        px = a[sel][:, :3]
        q = Image.fromarray(px.reshape(-1, 1, 3)).quantize(colors=min(k, len(px)), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
        out[sel, :3] = np.array(q).reshape(-1, 3)
    cols = out[..., :3].astype(int)
    L = cols @ np.array([0.299, 0.587, 0.114])
    for _ in range(2):
        snap = out.copy()
        for y in range(1, a.shape[0] - 1):
            for x in range(1, a.shape[1] - 1):
                if not op[y, x]:
                    continue
                c = tuple(snap[y, x, :3])
                nb = [tuple(snap[y + dy, x + dx, :3]) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and op[y + dy, x + dx]]
                if nb.count(c) == 0 and abs(L[y, x] - np.mean([sum(v) / 3 for v in nb])) < 40:  # lẻ nhưng không phải điểm nhấn
                    out[y, x, :3] = max(set(nb), key=nb.count)
    return out


EYES = [(6, 15, 9, 16), (18, 28, 9, 16)]   # hộp hai mắt (x0, x1, y0, y1) trong sprite đã cắt
HEAD_ROWS = 30                              # hàng đầu (dùng cho nghiêng đầu)
CHEST_ROWS = 50                             # phần trên ngực nhích khi thở; chân và đuôi đứng yên


def lum(a):
    return a[..., :3].astype(int) @ np.array([0.299, 0.587, 0.114])


def eye_core(a):
    """Tâm mắt: trong mỗi hộp mắt, pixel tối nhất (khe mắt) và pixel ấm/sáng nhất trong khe (ánh hổ phách)."""
    out = []
    L = lum(a)
    for (x0, x1, y0, y1) in EYES:
        sub = L[y0:y1, x0:x1]
        dark = (sub < np.percentile(sub, 30)) & (a[y0:y1, x0:x1, 3] > 0)
        out.append((x0, y0, dark))
    return out


def blink(a):
    """Khép mắt: khe tối lấy màu đĩa mặt ngay dưới mắt, rồi một nét mí tối ở hàng thấp nhất của khe."""
    b = a.copy()
    for (x0, y0, dark) in eye_core(a):
        ys, xs = np.nonzero(dark)
        if not len(ys):
            continue
        low = y0 + ys.max()
        for y, x in zip(ys, xs):
            b[y0 + y, x0 + x] = a[min(a.shape[0] - 1, low + 2), x0 + x]
        for x in range(xs.min(), xs.max() + 1):
            b[low, x0 + x, :3] = a[y0 + ys[0], x0 + xs[0], :3]
            b[low, x0 + x, 3] = 255
    return b


def breathe(a):
    b = a.copy()
    b[1:CHEST_ROWS] = a[0:CHEST_ROWS - 1]
    b[0] = 0
    return b


def tilt(a):
    b = a.copy()
    b[:HEAD_ROWS, 1:] = a[:HEAD_ROWS, :-1]
    b[:HEAD_ROWS, 0] = 0
    return b


def glow(a):
    """Ánh mắt: 1–2 pixel sáng nhất trong khe mỗi mắt (ánh hổ phách của ảnh tham chiếu), để cảnh cộng ánh vàng nhẹ."""
    m = np.zeros_like(a)
    L = lum(a)
    for (x0, x1, y0, y1) in EYES:
        sub = L[y0:y1, x0:x1].copy()
        op = a[y0:y1, x0:x1, 3] > 0
        dark = (sub < np.percentile(sub[op], 35)) & op
        cand = nd.binary_dilation(dark) & op & ~dark  # mép trong khe
        warm = cand & ((a[y0:y1, x0:x1, 0].astype(int) - a[y0:y1, x0:x1, 2].astype(int)) > -10)
        pick = warm if warm.any() else dark
        ys, xs = np.nonzero(pick)
        order = np.argsort(-sub[ys, xs])[:2]
        for k in order:
            m[y0 + ys[k], x0 + xs[k]] = (255, 255, 255, 255)
    return m


def feet_point(a):
    """Điểm bám: giữa hai cụm móng đồng ở nửa dưới, hàng thấp nhất của móng."""
    c = a[..., :3].astype(int)
    warm = (a[..., 3] > 0) & (c[..., 0] - c[..., 2] > 12) & (np.arange(a.shape[0])[:, None] > a.shape[0] * 0.5)
    ys, xs = np.nonzero(warm)
    return int(round(xs.mean())), int(ys.max())


def hx(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.uint8)


def recolor(a, src, dst):
    m = (a[..., :3] == hx(src)).all(-1) & (a[..., 3] > 0)
    a[m, :3] = hx(dst)


def setp(a, pts, color=None):
    for (x, y) in pts:
        if color is None:
            a[y, x] = 0
        else:
            a[y, x, :3] = hx(color)
            a[y, x, 3] = 255


CLAW_COLS = {"#4a3133", "#533b3b", "#5a4644", "#645149", "#86746a"}
CAPE_COLS = {"#2b1d31", "#281c30", "#261a2e"}


def artist_fixes(a):
    """Sửa theo duyệt của họa sĩ pixel (docs/visual/integration/README.md): sót nền, móng và mỏ, đốm cánh, bảng màu, rìa nến."""
    a = a.copy()
    hexof = lambda x, y: "#%02x%02x%02x" % tuple(a[y, x, :3])
    # 3. sót tóc / viền mũ trùm / vải áo bên trái; mảng áo choàng nướng sẵn dưới chân (móng phải bám vào vải thật của cảnh)
    setp(a, [(3, 41), (4, 42), (3, 43), (4, 43), (5, 43), (3, 44), (4, 44), (5, 44), (5, 52), (5, 53), (5, 54), (6, 54), (7, 54), (5, 55), (6, 55)])
    setp(a, [(8, 54), (9, 54), (10, 54)], "#211527")
    for y in range(59, 69):
        for x in range(4, 13):
            if a[y, x, 3] and hexof(x, y) not in CLAW_COLS:
                a[y, x] = 0
    for y in (67, 68):
        for x in range(8, 20):
            if a[y, x, 3] and hexof(x, y) in CAPE_COLS:
                a[y, x] = 0
    setp(a, [(16, 69)])
    # 5. chấm trời sót ở mép phải và núm đuôi
    setp(a, [(32, 24), (33, 26), (35, 30), (37, 35), (37, 36), (37, 37), (38, 38)], "#1e1124")
    setp(a, [(37, 73), (35, 74), (36, 74), (37, 74), (35, 75), (36, 75), (37, 75), (28, 80)])
    setp(a, [(30, 7)], "#22182b")
    setp(a, [(22, 0)], "#2b2236")
    # 6. đốm cánh 1 px như tham chiếu, không thành khối
    setp(a, [(24, 37), (25, 37), (26, 37), (25, 38), (26, 38)], "#2b1f34")
    setp(a, [(28, 46), (27, 47), (28, 47)], "#261a2e")
    # 4. móng và mỏ về ramp đồng (bước gom màu đã kéo về xám bùn)
    for src, dst in (("#86746a", "#d1a25a"), ("#645149", "#a8743e"), ("#5a4644", "#7d5232"), ("#533b3b", "#5e3a2a"), ("#4a3133", "#3f2620")):
        recolor(a, src, dst)
    # 9. gộp các tông gần trùng nhau; thêm một tông giữa cho đĩa mặt ở má dưới-phải (phía nến)
    for src in ("#281c30", "#291d31", "#2b1d31", "#2b1f34", "#2b2236"):
        recolor(a, src, "#2a1e33")
    for src in ("#211527", "#22182b"):
        recolor(a, src, "#22172a")
    # má sáng phía nến: một dải chéo sát mép đĩa (không thành ô chữ nhật)
    for (x, y) in ((26, 17), (27, 17), (25, 18), (26, 18), (24, 19), (25, 19), (23, 20), (24, 20), (22, 21), (23, 21)):
        if a[y, x, 3] and hexof(x, y) == "#848195":
            a[y, x, :3] = hx("#9894a8")
    # vòng 2: tách hai ngón móng trái, lấp lỗ cạnh móng phải; pixel xám sót; mũi đuôi một pixel
    setp(a, [(8, 56), (8, 57)], "#22172a")
    setp(a, [(12, 59)], "#15091a")
    setp(a, [(10, 53), (11, 54)], "#22172a")
    setp(a, [(34, 36)], "#2a1e33")
    setp(a, [(6, 53), (30, 82), (32, 82)])
    # vòng 2 (duyệt tổng thể): giữ màu đồng của móng như tham chiếu; một hàng tối ngay dưới móng tách móng khỏi viền vàng
    # của áo choàng (hàng này vẽ đè lên vai áo trong cảnh), đầu móng sừng xám
    claw = ("#d1a25a", "#a8743e", "#7d5232")
    for x in range(a.shape[1]):
        ys = [y for y in range(55, 68) if a[y, x, 3] and hexof(x, y) in claw]
        if ys:
            y = max(ys)
            if hexof(x, y) == "#d1a25a":
                a[y, x, :3] = hx("#9a8a80")
            if y + 1 < a.shape[0]:
                a[y + 1, x, :3] = hx("#2a2026")
                a[y + 1, x, 3] = 255
    # thân cú tách khỏi áo choàng: viền ấm phía nến (phải), viền trăng lạnh phía mũ trùm (trái), hàng 24–65
    for y in range(24, 66):
        xs = np.nonzero(a[y, :, 3])[0]
        if len(xs) < 4:
            continue
        if hexof(xs.max(), y) not in claw + ("#9a8a80",):
            a[y, xs.max(), :3] = hx("#7a4a32")
        # viền trăng lạnh phía mũ trùm: chấm cách hàng, chỉ phần đầu và vai trên, để không thành một đường dây
        if y < 46 and y % 2 == 0 and hexof(xs.min(), y) not in claw + ("#9a8a80",):
            a[y, xs.min(), :3] = hx("#4e4a6e")
    # 10. rìa ấm ánh nến: chỉ ở mép chéo dưới đuôi (phía cụm nến), không thành một cột thẳng dọc cánh
    setp(a, [(38, y) for y in range(40, 63)])
    setp(a, [(36, y) for y in range(63, 73)], "#2a1e33")
    for y in range(73, 82):
        xs = np.nonzero(a[y, :, 3])[0]
        if len(xs):
            a[y, xs.max(), :3] = hx("#4a3133")
    return a


def blink_fixed(a):
    b = blink(a)
    setp(b, [(8, 13), (11, 11), (12, 12), (13, 13), (21, 12), (22, 11), (24, 13), (25, 13), (18, 9), (18, 14), (19, 14)], "#848195")
    setp(b, [(x, 14) for x in range(8, 14)] + [(x, 14) for x in range(20, 26)], "#22172a")
    return b


def breathe_fixed(a):
    """Thở: chỉ đầu và ngực trên (hàng 0–32) hạ 1 px, đè lên hàng 33 (hai hàng gần như giống nhau nên không lộ mối)."""
    b = a.copy()
    b[1:34] = a[0:33]
    b[0] = 0
    return b


def tilt_fixed(a):
    """Nghiêng đầu: đầu và đĩa mặt (hàng 0–23) sang phải 1 px, túm tai trái hạ 1 px, túm phải giữ nguyên."""
    b = a.copy()
    b[:24, 1:] = a[:24, :-1]
    b[:24, 0] = 0
    tuft = b[0:6, 1:10].copy()
    b[0:6, 1:10] = 0
    b[1:7, 1:10] = np.where(tuft[..., 3:] > 0, tuft, b[1:7, 1:10])
    return b


def glow_pts(pts):
    m = np.zeros((83, 39, 4), np.uint8)
    for (x, y) in pts:
        m[y, x] = (255, 255, 255, 255)
    return m


def pad(a):
    """Chừa lề 1 px phía trên và bên phải (tai chạm y=0, cánh chạm x=38): 39×83 -> 40×84."""
    out = np.zeros((a.shape[0] + 1, a.shape[1] + 1, 4), np.uint8)
    out[1:, :-1] = a
    return out


RIM_ROWS = (3, 62)   # thân và đầu (bỏ chỏm tai và hàng móng: móng giữ màu đồng riêng)


def rim(a):
    """Viền sáng 1 px để Bấc tách khỏi khung cửa gỗ tối: điểm viền tối ngoài cùng mỗi hàng đổi sang ánh trăng ở mép trái
    (#827D97, phía cửa sổ) và ánh nến ở mép phải (#87643A, phía chân nến). Chỉ đổi màu, không thêm pixel ra ngoài
    nên dáng và điểm bám vai giữ nguyên."""
    out = a.copy()
    # mép cánh phải của bản gốc bị cắt thẳng đứng theo khung ảnh: vát dần vào cho ra dáng cánh khép
    for y in range(44, a.shape[0]):
        x = np.nonzero(a[y, :, 3])[0].max()
        cut = max(0, x - (37 - (y - 38) // 6))
        out[y, x - cut + 1:] = 0
    a = out.copy()
    L = lum(a[..., :3].astype(float))
    for y in range(*RIM_ROWS):
        xs = np.nonzero(a[y, :, 3])[0]
        if len(xs) < 4:
            continue
        for x, c in ((xs.min(), "#827D97"), (xs.max(), "#87643A")):
            if y > 40 and x > 20 and y % 6 > 3:
                continue            # ánh nến bắt theo từng lớp lông, không thành một vạch liền
            if L[y, x] < 70:
                out[y, x, :3] = hx(c)
    # mép trái sát mũ trùm: một sắc lạnh liền, không xen kẽ hai màu thành chuỗi chấm
    for y in range(24, 42):
        x = np.nonzero(a[y, :, 3])[0].min()
        out[y, x, :3] = hx("#4E4A6E")
    return out


def save_all(owl):
    owl = artist_fixes(owl)
    frames = [rim(pad(f)) for f in (owl, breathe_fixed(owl), blink_fixed(owl), tilt_fixed(owl))]
    # đuôi (dưới hàng móng) rủ ra sau vai Nguyệt: tách thành lớp riêng vẽ sau nàng, các khung chỉ giữ đầu, thân, móng
    TAIL_FROM = 69
    tail = frames[0].copy()
    tail[:TAIL_FROM - 2] = 0  # chồng lên thân 2 hàng (nằm sau, không thấy): hai quad giáp mép ở tỉ lệ lẻ sẽ lọt nền thành vệt
    Image.fromarray(tail).save(os.path.join(OUT, "owl_tail.png"))
    for i, fr in enumerate(frames):
        f2 = fr.copy()
        f2[TAIL_FROM:] = 0
        Image.fromarray(f2).save(os.path.join(OUT, f"owl_idle_{i}.png"))
    eyes = [(10, 11), (11, 12), (23, 11), (22, 12)]
    glows = {"owl_glow": eyes, "owl_glow_breath": [(x, y + 1) for x, y in eyes], "owl_glow_tilt": [(x + 1, y) for x, y in eyes]}
    for name, pts in glows.items():
        Image.fromarray(pad(glow_pts(pts))).save(os.path.join(OUT, f"{name}.png"))
    owl = frames[0]
    h, w = owl.shape[:2]
    ref = os.path.join(REF, "owl_concept_640.png")
    crop = np.array(Image.open(ref).convert("RGBA"))[CROP[1]:CROP[3], CROP[0]:CROP[2]]
    cp = os.path.join(TMP, "owl_ref_crop.png")
    Image.fromarray(crop).save(cp)
    lua = [f"local spr = Sprite({w}, {h}, ColorMode.RGB)", "local bac = spr.layers[1]", "bac.name = 'Bấc'",
           "local ref = spr:newLayer(); ref.name = '0 ảnh tham chiếu (lưới gốc, ẩn)'; ref.isVisible = false"]
    for i, fr in enumerate(frames):
        p = os.path.join(TMP, f"owlc_{i}.png")
        Image.fromarray(fr).save(p)
        if i > 0:
            lua.append("spr:newEmptyFrame()")
        lua.append(f'spr:newCel(bac, {i + 1}, Image{{ fromFile = "{p.replace(chr(92), "/")}" }}, Point(0, 0))')
    lua.append(f'spr:newCel(ref, 1, Image{{ fromFile = "{cp.replace(chr(92), "/")}" }}, Point(0, 0))')
    lua.append(f'spr:saveAs("{os.path.join(ASE, "bac_owl.aseprite").replace(chr(92), "/")}")')
    lp = os.path.join(TMP, "owlc.lua")
    open(lp, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([r"E:/Aseprite-v1.3.18.6-Windows/aseprite.exe", "-b", "--script", lp], check=True)
    sheet = Image.new("RGBA", (5 * (w * 6 + 10), h * 6), (59, 34, 54, 255))
    for i, fr in enumerate(frames + [pad(glow_pts([(10, 11), (11, 12), (23, 11), (22, 12)]))]):
        sheet.alpha_composite(Image.fromarray(fr).resize((w * 6, h * 6), Image.NEAREST), (i * (w * 6 + 10), 0))
    sheet.save(os.path.join(TMP, "owlc_sheet.png"))
    return w, h, (13, 66)


def main():
    frame = sample_grid()
    owl = quantize(cut(frame))
    Image.fromarray(owl).save(os.path.join(TMP, "owl_copy_base.png"))
    w, h, feet = save_all(owl)
    print("cỡ", w, "x", h, "màu", len({tuple(p) for p in owl[owl[..., 3] > 0][:, :3].tolist()}), "chân", feet)


if __name__ == "__main__":
    os.makedirs(TMP, exist_ok=True)
    main()
