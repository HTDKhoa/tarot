"""Nén PNG không mất dữ liệu cho asset web: ảnh ≤ 256 màu RGBA ghi thành PNG bảng màu (mỗi màu RGBA một ô, kèm tRNS),
còn lại ghi RGBA/RGB với zlib tối đa. Pixel art của dự án hầu hết dưới 256 màu nên nhỏ đi 30–60% mà không đổi điểm ảnh
nào; trình duyệt và three.js giải mã ra đúng RGBA như cũ.

    python -X utf8 art/png_lossless.py public/assets     # nén lại mọi PNG trong thư mục (chạy sau khi dựng lại ảnh)

Chỉ ghi đè khi bản mới nhỏ hơn VÀ giải mã ra trùng từng điểm ảnh với bản cũ. art/nguyet_v2/build_web.py tự gọi
shrink_dir(public/assets) ở bước cuối.
"""
import io
import os
import sys
import numpy as np
from PIL import Image


def encode(img):
    """Bytes PNG nhỏ nhất không mất dữ liệu cho `img` (PIL Image hoặc mảng uint8 H×W×3/4)."""
    if not isinstance(img, Image.Image):
        img = Image.fromarray(np.asarray(img).astype(np.uint8))
    rgba = img.convert("RGBA")
    cands = []
    cols = rgba.getcolors(256)
    if cols is not None:
        lut = {c: i for i, (_, c) in enumerate(cols)}
        pal = Image.new("P", rgba.size)
        pal.putdata([lut[c] for c in rgba.getdata()])
        pal.putpalette([v for _, c in cols for v in c[:3]])
        alpha = bytes(c[3] for _, c in cols)
        b = io.BytesIO()
        if all(a == 255 for a in alpha):
            pal.save(b, "PNG", optimize=True)
        else:
            pal.save(b, "PNG", optimize=True, transparency=alpha)
        cands.append(b.getvalue())
    opaque = rgba.getextrema()[3][0] == 255
    b = io.BytesIO()
    (rgba.convert("RGB") if opaque else rgba).save(b, "PNG", optimize=True)
    cands.append(b.getvalue())
    return min(cands, key=len)


def same_pixels(a, b):
    x = np.asarray(Image.open(io.BytesIO(a)).convert("RGBA"))
    y = np.asarray(Image.open(io.BytesIO(b)).convert("RGBA"))
    return x.shape == y.shape and bool((x == y).all())


def shrink_file(path):
    """Nén lại một file tại chỗ; trả về số byte bớt được (0 nếu giữ nguyên)."""
    old = open(path, "rb").read()
    new = encode(Image.open(io.BytesIO(old)))
    if len(new) >= len(old) or not same_pixels(old, new):
        return 0
    with open(path, "wb") as f:
        f.write(new)
    return len(old) - len(new)


def shrink_dir(root):
    total = saved = n = 0
    for d, _, files in os.walk(root):
        for name in files:
            if name.lower().endswith(".png"):
                p = os.path.join(d, name)
                total += os.path.getsize(p)
                s = shrink_file(p)
                saved += s
                n += s > 0
    print(f"png_lossless: {n} file nhỏ đi, bớt {saved // 1024} KB / {total // 1024} KB")


if __name__ == "__main__":
    shrink_dir(sys.argv[1])
