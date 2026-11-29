"""Sửa bộ asset Nguyệt mới (docs/visual/nguyet-character-concept/final_assets) và dựng file .aseprite nhiều lớp.

Lỗi đã soi (2026-11-29):
- Toàn thân đứng/ngồi: chóp mũ, vạt áo choàng, gấu váy chạm và bị cắt ở mép canvas.
- Toàn thân đứng: khe trong suốt xuyên áo choàng ở vai, khoảng hở giữa áo choàng và tay áo.
- Toàn thân ngồi: mất phần cổ dưới cằm (lỗ kín ~131 px).
- Mất tông sáng nhất #C2C3CC (tóc, áo) ở 4 biểu cảm và hai ảnh toàn thân;
  mất điểm sáng vàng #ECD28E ở 4 biểu cảm và ảnh ngồi.

Không ghi đè bản gốc: xuất ra final_assets_fixed/ (1× và 3× nearest) và art/aseprite/nguyet_v2/*.aseprite
(lớp: 0 gốc · 1 nối mép · 2 vá lỗ · 3 tông sáng · 4 điểm vàng). Chạy: python -X utf8 art/nguyet_fix/fix_assets.py
"""
import os
import subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets")
OUT = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets_fixed")
ASE_DIR = os.path.join(ROOT, "art", "aseprite", "nguyet_v2")
LAYER_DIR = os.path.join(ROOT, "art", "nguyet_fix", "_layers")
ASEPRITE = r"E:/Aseprite-v1.3.18.6-Windows/aseprite.exe"


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


HAIR_HI, HAIR_LT = rgb("#C2C3CC"), rgb("#A6A3B5")
GOLD_HI, GOLD, GOLD_DK = rgb("#ECD28E"), rgb("#C7A05C"), rgb("#87643A")
CAPE = [rgb("#211724"), rgb("#2C2130"), rgb("#3B3040")]
SKIN = [rgb("#916363"), rgb("#A67D7A"), rgb("#BA9791")]


def is_col(a, c):
    return (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2])


def runs(mask):
    idx = np.nonzero(mask)[0]
    if not len(idx):
        return []
    out, s = [], idx[0]
    for i in range(1, len(idx)):
        if idx[i] != idx[i - 1] + 1:
            out.append((s, idx[i - 1]))
            s = idx[i]
    out.append((s, idx[-1]))
    return out


# ---------- 1. nối mép bị cắt: thêm lề rồi khép silhouette bằng một nắp thu hẹp dần ----------
def cap_edges(a, pad):
    """Thêm lề `pad` mỗi phía; mỗi đoạn chạm mép được nối thêm các hàng/cột thu hẹp dần,
    màu chép từ đúng hàng/cột mép (hai đầu giữ màu viền của mép)."""
    h, w, _ = a.shape
    big = np.zeros((h + 2 * pad, w + 2 * pad, 4), np.uint8)
    big[pad:pad + h, pad:pad + w] = a
    ext = np.zeros_like(big)
    edges = [
        (a[0], lambda k, i: (pad - 1 - k, pad + i)),
        (a[-1], lambda k, i: (pad + h + k, pad + i)),
        (a[:, 0], lambda k, i: (pad + i, pad - 1 - k)),
        (a[:, -1], lambda k, i: (pad + i, pad + w + k)),
    ]
    for line, at in edges:
        for s, e in runs(line[:, 3] > 0):
            step = 2 if e - s > 10 else 1
            for k in range(pad):
                s2, e2 = s + step * (k + 1), e - step * (k + 1)
                if s2 > e2:
                    break
                for i in range(s2, e2 + 1):
                    src = line[s] if i == s2 else line[e] if i == e2 else line[i]
                    y, x = at(k, i)
                    ext[y, x] = src
    return big, ext


# ---------- 2. vá lỗ và khe trong suốt bên trong silhouette ----------
def fill_holes(a, fill_cols, radius=3):
    """Pixel trong suốt bị lấp khi đóng hình thái (khe, lỗ kín) -> tô loang từ mép bằng màu đa số của láng giềng."""
    op = a[..., 3] > 0
    st = nd.iterate_structure(nd.generate_binary_structure(2, 1), radius)
    holes = nd.binary_closing(op, structure=st) & ~op
    lab, n = nd.label(~op)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    for i in range(1, n + 1):
        if i not in border:
            holes |= lab == i
    return spread(a, holes, fill_cols)


def spread(a, holes, fill_cols):
    out = np.zeros_like(a)
    cur = a.copy()
    todo = holes.copy()
    for _ in range(40):
        if not todo.any():
            break
        nxt = todo.copy()
        for y, x in zip(*np.nonzero(todo)):
            cnt = {}
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < a.shape[0] and 0 <= xx < a.shape[1] and cur[yy, xx, 3] > 0:
                        c = tuple(int(v) for v in cur[yy, xx, :3])
                        if c in fill_cols:
                            cnt[c] = cnt.get(c, 0) + 1
            if cnt:
                c = max(cnt, key=cnt.get)
                out[y, x] = c + (255,)
                cur[y, x] = c + (255,)
                nxt[y, x] = False
        todo = nxt
    return out


def fill_neck(a, mask):
    """Cổ dưới cằm: hàng trên (sát hàm) là bóng đậm, xuống dưới là da trung tính, mép trái (sau gáy) tối."""
    out = np.zeros_like(a)
    ys, xs = np.nonzero(mask)
    if not len(ys):
        return out
    y0 = ys.min()
    for y, x in zip(ys, xs):
        c = SKIN[0] if y - y0 < 3 else SKIN[1]
        if not mask[y, max(0, x - 2)]:
            c = SKIN[0]
        out[y, x] = c + (255,)
    return out


# ---------- 3. trả tông sáng nhất cho tóc và áo ----------
def restore_highlight(a, light, hi, min_size=3, erode=1):
    """Lõi của mảng sáng nhất (pixel `light` có đủ 8 láng giềng cùng màu) -> `hi`.
    Cách tham chiếu đặt tông sáng nhất: ở lõi mảng sáng, không rải lấm tấm."""
    m = is_col(a, light) & (a[..., 3] > 0)
    core = nd.binary_erosion(m, structure=np.ones((3, 3)), iterations=erode)
    lab, n = nd.label(core)
    sizes = nd.sum(core, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= min_size])
    out = np.zeros_like(a)
    out[keep] = hi + (255,)
    return out


# ---------- 4. một điểm sáng vàng trên mỗi món trang sức ----------
def gold_specs(a, min_size=6):
    g = (is_col(a, GOLD) | is_col(a, GOLD_DK) | is_col(a, GOLD_HI)) & (a[..., 3] > 0)
    lab, n = nd.label(g, structure=np.ones((3, 3)))
    out = np.zeros_like(a)
    for i in range(1, n + 1):
        comp = lab == i
        if comp.sum() < min_size or (is_col(a, GOLD_HI) & comp).any():
            continue
        cand = np.argwhere(comp & is_col(a, GOLD))
        if not len(cand):
            continue
        y, x = min(cand.tolist(), key=lambda p: (p[0] + p[1], p[0]))  # góc trên-trái: phía nguồn sáng
        out[y, x] = GOLD_HI + (255,)
    return out


def over(base, *layers):
    r = base.copy()
    for l in layers:
        m = l[..., 3] > 0
        r[m] = l[m]
    return r


def save(arr, path):
    Image.fromarray(arr).save(path, optimize=True)


def fix_one(f):
    a = np.array(Image.open(os.path.join(SRC, f)).convert("RGBA"))
    layers = {}
    base = a
    cur = a.copy()
    if "fullbody" in f:
        pad = 6
        base, ext = cap_edges(a, pad)
        layers["1 nối mép"] = ext
        cur = over(base, ext)
        fills = fill_holes(cur, set(CAPE) | {GOLD, GOLD_DK} | set(SKIN), radius=3)
        if "seated" in f:
            op = cur[..., 3] > 0
            lab, _ = nd.label(~op)
            lid = lab[66 + pad, 134 + pad]
            if lid:
                neck = lab == lid
                fills[neck] = fill_neck(cur, neck)[neck]
        layers["2 vá lỗ"] = fills
        cur = over(cur, fills)
    # chỉ trả màu cho ảnh thật sự mất tông đó (ảnh còn đủ thì giữ nguyên: thêm vào sẽ làm áo trắng bệch, loang)
    if is_col(cur, HAIR_HI).sum() < 8:
        hi = restore_highlight(cur, HAIR_LT, HAIR_HI, min_size=6, erode=2 if "portrait" in f else 1)
        layers["3 tông sáng"] = hi
        cur = over(cur, hi)
    if not is_col(cur, GOLD_HI).any():
        sp = gold_specs(cur)
        layers["4 điểm vàng"] = sp
        cur = over(cur, sp)
    return base, layers, cur


def main():
    for d in (OUT, ASE_DIR, LAYER_DIR):
        os.makedirs(d, exist_ok=True)
    jobs = []
    for f in sorted(os.listdir(SRC)):
        if not (f.endswith("_1x.png") or f.endswith("_362x360.png")):
            continue
        name = f.replace("_1x.png", "").replace(".png", "")
        base, layers, cur = fix_one(f)
        save(cur, os.path.join(OUT, f))
        big = Image.fromarray(cur).resize((cur.shape[1] * 3, cur.shape[0] * 3), Image.NEAREST)
        big.save(os.path.join(OUT, f.replace("_1x", "_3x").replace("_362x360", "_1086x1080")), optimize=True)
        lp = [("0 gốc", os.path.join(LAYER_DIR, f"{name}__0.png"))]
        save(base, lp[0][1])
        for k, v in layers.items():
            if (v[..., 3] > 0).any():
                p = os.path.join(LAYER_DIR, f"{name}__{k[0]}.png")
                save(v, p)
                lp.append((k, p))
        jobs.append((name, cur.shape[1], cur.shape[0], lp))
        print(f, a_shape(base), "->", cur.shape[1], "x", cur.shape[0], {k: int((v[..., 3] > 0).sum()) for k, v in layers.items()})
    lua = []
    for name, w, h, lp in jobs:
        lua.append(f"do\n  local spr = Sprite({w}, {h}, ColorMode.RGB)\n  local first = spr.layers[1]")
        for k, p in lp:
            lua.append(f'  do local img = Image{{ fromFile = "{p.replace(chr(92), "/")}" }}\n'
                       f'    local l = spr:newLayer(); l.name = "{k}"; spr:newCel(l, 1, img, Point(0, 0)) end')
        dst = os.path.join(ASE_DIR, name + ".aseprite").replace(chr(92), "/")
        lua.append(f'  spr:deleteLayer(first)\n  spr:saveAs("{dst}")\n  spr:close()\nend')
    lua_path = os.path.join(LAYER_DIR, "build.lua")
    open(lua_path, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([ASEPRITE, "-b", "--script", lua_path], check=True)


def a_shape(x):
    return f"{x.shape[1]}x{x.shape[0]}"


if __name__ == "__main__":
    main()
