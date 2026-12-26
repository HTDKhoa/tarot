"""Nén lại ảnh cảnh mà không đổi điểm ảnh nào: tấm từ 256 màu trở xuống chuyển sang PNG bảng màu, còn lại ghi lại PNG cho gọn.

Chạy sau khi vẽ lại ảnh trong public/assets:  python art/nen_anh.py
Tệp nào nén ra không nhỏ hơn, hoặc giải nén ra khác bản gốc dù một điểm, thì giữ nguyên.
"""
import io
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "public" / "assets"
DIRS = ("loi", "table", "interior", "characters", "forest")


def packed(im: Image.Image) -> bytes:
    rgba = im.convert("RGBA")
    found = rgba.getcolors(256)
    out = io.BytesIO()
    if found:
        # màu trong suốt đứng đầu để bảng độ trong ngắn nhất
        colors = sorted((c for _, c in found), key=lambda c: c[3])
        at = {c: i for i, c in enumerate(colors)}
        p = Image.new("P", rgba.size)
        p.putdata([at[c] for c in rgba.getdata()])
        p.putpalette([v for c in colors for v in c[:3]])
        alpha = bytes(c[3] for c in colors)
        p.save(out, "PNG", optimize=True, **({"transparency": alpha} if alpha[0] < 255 else {}))
    else:
        (rgba if rgba.getextrema()[3][0] < 255 else rgba.convert("RGB")).save(out, "PNG", optimize=True)
    return out.getvalue()


def shrink(path: Path) -> tuple[str, int, int]:
    before = path.stat().st_size
    im = Image.open(path)
    im.load()
    data = packed(im)
    same = Image.open(io.BytesIO(data)).convert("RGBA").tobytes() == im.convert("RGBA").tobytes()
    if same and len(data) < before * 0.97:
        path.write_bytes(data)
        return path.name, before, len(data)
    return path.name, before, before


if __name__ == "__main__":
    files = [p for d in DIRS for p in (ASSETS / d).glob("*.png")]
    with ProcessPoolExecutor(6) as pool:
        done = list(pool.map(shrink, files))
    for name, a, b in done:
        if b < a:
            print(f"{name}: {a // 1024} -> {b // 1024} KB")
    print(f"tổng {sum(a for _, a, _ in done) // 1024} -> {sum(b for *_, b in done) // 1024} KB")
