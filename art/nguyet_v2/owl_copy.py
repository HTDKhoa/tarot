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


def save_all(owl):
    frames = [owl, breathe(owl), blink(owl), tilt(owl)]
    for i, fr in enumerate(frames):
        Image.fromarray(fr).save(os.path.join(OUT, f"owl_idle_{i}.png"))
    Image.fromarray(glow(owl)).save(os.path.join(OUT, "owl_glow.png"))
    Image.fromarray(tilt(glow(owl))).save(os.path.join(OUT, "owl_glow_tilt.png"))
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
    for i, fr in enumerate(frames + [glow(owl)]):
        sheet.alpha_composite(Image.fromarray(fr).resize((w * 6, h * 6), Image.NEAREST), (i * (w * 6 + 10), 0))
    sheet.save(os.path.join(TMP, "owlc_sheet.png"))
    return w, h, feet_point(owl)


def main():
    frame = sample_grid()
    owl = quantize(cut(frame))
    Image.fromarray(owl).save(os.path.join(TMP, "owl_copy_base.png"))
    w, h, feet = save_all(owl)
    print("cỡ", w, "x", h, "màu", len({tuple(p) for p in owl[owl[..., 3] > 0][:, :3].tolist()}), "chân", feet)


if __name__ == "__main__":
    os.makedirs(TMP, exist_ok=True)
    main()
