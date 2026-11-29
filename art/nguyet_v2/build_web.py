"""Dựng asset web từ bộ visual mới của Nguyệt (docs/visual/nguyet-character-concept + nguyet-house-concept).

Nguồn: final_assets_fixed/ (đã vá bằng art/nguyet_fix/fix_assets.py) và các lớp nhà đã tách. Bước này vá thêm lớp nhà
(lỗ, đốm, đèn đá trùng giữa lớp nhà và lớp đất, ghế lơ lửng ở tiền cảnh), lưu bản vá + .aseprite nhiều lớp,
rồi xuất đúng tên và cỡ mà code cảnh đang đọc trong public/assets/.

    python -X utf8 art/nguyet_v2/build_web.py
"""
import json
import os
import subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CH = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets_fixed")
HOUSE = os.path.join(ROOT, "docs", "visual", "nguyet-house-concept")
HOUSE_FIXED = os.path.join(HOUSE, "layers_fixed")
PUB = os.path.join(ROOT, "public", "assets")
ASE = os.path.join(ROOT, "art", "aseprite", "nguyet_house_v2")
TMP = os.path.join(ROOT, "art", "nguyet_v2", "_layers")
ASEPRITE = r"E:/Aseprite-v1.3.18.6-Windows/aseprite.exe"


def load(p):
    return np.array(Image.open(p).convert("RGBA"))


def git_png(rel, rev="main"):
    import io
    data = subprocess.run(["git", "show", f"{rev}:{rel}"], cwd=ROOT, capture_output=True, check=True).stdout
    return np.array(Image.open(io.BytesIO(data)).convert("RGBA"))


def save(a, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    Image.fromarray(a.astype(np.uint8)).save(p, optimize=True)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def lum(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


# ======================= vá lớp nhà =======================
def fill_small_holes(a, max_px=12):
    """Lỗ kín nhỏ (≤ max_px) trong silhouette: tô loang bằng màu láng giềng đục."""
    op = a[..., 3] > 0
    lab, n = nd.label(~op)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    sizes = nd.sum(~op, lab, range(1, n + 1))
    holes = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if i + 1 not in border and s <= max_px])
    out = np.zeros_like(a)
    cur = a.copy()
    for _ in range(10):
        ys, xs = np.nonzero(holes & (cur[..., 3] == 0))
        if not len(ys):
            break
        for y, x in zip(ys, xs):
            nb = [cur[yy, xx] for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))
                  if 0 <= yy < a.shape[0] and 0 <= xx < a.shape[1] and cur[yy, xx, 3] > 0]
            if nb:
                c = min(nb, key=lambda c: int(lum(c[None])[0]))  # lấy tông tối hơn: lỗ là khe bóng
                out[y, x] = c
                cur[y, x] = c
    return out


def drop_specks(a, max_px=3):
    """Đốm đục rời (≤ max_px) giữa vùng trong suốt: bỏ đi (vụn tách nền)."""
    op = a[..., 3] > 0
    lab, n = nd.label(op, structure=np.ones((3, 3)))
    sizes = nd.sum(op, lab, range(1, n + 1))
    return np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s <= max_px])


def fix_house_layers():
    os.makedirs(HOUSE_FIXED, exist_ok=True)
    out = {}
    lua_jobs = []
    # --- nhà + liễu: hai đèn đá dưới thềm trùng với đèn trên lớp đất (lệch nhau khi parallax) -> vẽ lại bậc thềm ---
    a = load(os.path.join(HOUSE, "layers_exterior", "exterior_house_willow_640x360.png"))
    patch = np.zeros_like(a)
    for (x0, x1), src_dx in (((246, 271), 34), ((361, 389), -32)):
        for y in range(262, 281):
            for x in range(x0, x1):
                s = a[y, x + src_dx]
                patch[y, x] = s if s[3] else (0, 0, 0, 0)
                if not s[3]:
                    patch[y, x, 3] = 0
    erase = np.zeros(a.shape[:2], bool)
    for (x0, x1) in ((246, 271), (361, 389)):
        erase[262:281, x0:x1] = True
    cur = a.copy()
    cur[erase] = patch[erase]
    holes = fill_small_holes(cur, 12)
    cur = np.where(holes[..., 3:] > 0, holes, cur)
    # nối đất dưới chân hiên và gốc liễu (y 280–305): khi máy tiến vào cửa, lớp đất (z −0.6) trượt xuống nhanh hơn lớp nhà
    # (z −1.4); phần nối lấy đúng màu lớp đất ở chỗ đó nên lúc đứng yên không thấy, lúc trượt không lộ khe trời
    ground0 = load(os.path.join(HOUSE, "layers_exterior", "exterior_ground_640x360.png"))
    dark = ground0[300:340, 120:180][ground0[300:340, 120:180, 3] > 0]
    dark_c = np.median(dark[:, :3], 0).astype(np.uint8) if len(dark) else np.array([24, 28, 44], np.uint8)
    ext = np.zeros_like(a)
    for x in range(a.shape[1]):
        if cur[279, x, 3] == 0:
            continue
        for y in range(280, 306):
            ext[y, x] = ground0[y, x] if ground0[y, x, 3] else np.append(dark_c, 255)
    cur = np.where(ext[..., 3:] > 0, ext, cur)
    out["house"] = cur
    # mask phát sáng của nhà: chỉ cửa sổ tròn, cửa chính, đèn hiên (điểm ấm rất sáng trong thân nhà), bỏ tua liễu ánh cam
    r, g, b = [cur[..., i].astype(int) for i in range(3)]
    L = lum(cur[..., :3].astype(float))
    warm = (cur[..., 3] > 0) & (r > 170) & (r - b > 70) & (L > 120)
    body = np.zeros(warm.shape, bool)
    body[100:285, 205:445] = True
    hg = np.zeros_like(cur)
    hg[warm & body] = cur[warm & body]
    out["house_glow"] = hg
    # mask đèn đá trên lớp đất (lối đèn là "lối mòn" mà nút bấm nhắc tới)
    gr, gg, gb = [ground0[..., i].astype(int) for i in range(3)]
    gl = (ground0[..., 3] > 0) & (gr > 170) & (gr - gb > 60)
    gglow = np.zeros_like(ground0)
    gglow[gl] = ground0[gl]
    out["ground_glow"] = gglow
    lua_jobs.append(("exterior_house_willow", a, {"1 thay đèn đá bằng bậc thềm": np.where(erase[..., None], patch, 0), "2 vá lỗ nhỏ": holes, "3 nối đất dưới chân nhà": ext}))
    # --- tiền cảnh lá liễu: bỏ vụn rời, vá lỗ nhỏ ---
    a = load(os.path.join(HOUSE, "layers_exterior", "exterior_near_640x360.png"))
    sp = drop_specks(a, 3)
    cur = a.copy()
    cur[sp] = 0
    holes = fill_small_holes(cur, 6)
    cur = np.where(holes[..., 3:] > 0, holes, cur)
    op = cur[..., 3] > 0
    lift = (cur[..., :3].astype(float) * 0.72 + np.array([30, 34, 58]) * 0.28).round().astype(np.uint8)
    cur[op, :3] = lift[op]
    out["near"] = cur
    rm = np.zeros_like(a)
    rm[sp] = (255, 0, 200, 255)
    lua_jobs.append(("exterior_near", a, {"1 vụn đã bỏ (đánh dấu hồng, ẩn)": rm, "2 vá lỗ nhỏ": holes}))
    # --- mặt đất: 2 lỗ nhỏ ---
    a = load(os.path.join(HOUSE, "layers_exterior", "exterior_ground_640x360.png"))
    holes = fill_small_holes(a, 12)
    out["ground"] = np.where(holes[..., 3:] > 0, holes, a)
    lua_jobs.append(("exterior_ground", a, {"2 vá lỗ nhỏ": holes}))
    # --- tiền cảnh trong nhà: bỏ ghế lơ lửng góc trái dưới (đè lên mặt bàn khi máy lia xuống) và giọt vụn ---
    a = load(os.path.join(HOUSE, "layers_interior", "interior_props_front_640x360.png"))
    chair = np.zeros(a.shape[:2], bool)
    chair[262:, :150] = True
    op = a[..., 3] > 0
    # giữ phần rèm trái (cột x < 30 phía trên ghế vẫn là rèm): chỉ xoá khối nối với lưng ghế
    lab, _ = nd.label(op & chair, structure=np.ones((3, 3)))
    ids = set(np.unique(lab[300:, 40:150])) - {0}
    chair_px = np.isin(lab, list(ids)) & (np.arange(a.shape[1])[None, :] >= 24)
    cur = a.copy()
    cur[chair_px] = 0
    out["props_front"] = cur
    rm = np.zeros_like(a)
    rm[chair_px] = a[chair_px]
    lua_jobs.append(("interior_props_front", a, {"1 ghế đã bỏ (ẩn)": rm}))
    for k, v in out.items():
        save(v, os.path.join(HOUSE_FIXED, f"{k}_640x360.png"))
    build_aseprite(lua_jobs)
    return out


def build_aseprite(jobs):
    os.makedirs(ASE, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    lua = []
    for name, base, layers in jobs:
        h, w = base.shape[:2]
        p0 = os.path.join(TMP, f"{name}__0.png")
        save(base, p0)
        lua.append(f"do\n  local spr = Sprite({w}, {h}, ColorMode.RGB)\n  local first = spr.layers[1]")
        lua.append(f'  do local img = Image{{ fromFile = "{p0.replace(chr(92), "/")}" }}\n    local l = spr:newLayer(); l.name = "0 gốc"; spr:newCel(l, 1, img, Point(0, 0)) end')
        for k, v in layers.items():
            if not (v[..., 3] > 0).any():
                continue
            p = os.path.join(TMP, f"{name}__{k[0]}.png")
            save(v, p)
            hide = "; l.isVisible = false" if "ẩn" in k else ""
            lua.append(f'  do local img = Image{{ fromFile = "{p.replace(chr(92), "/")}" }}\n    local l = spr:newLayer(); l.name = "{k}"; spr:newCel(l, 1, img, Point(0, 0)){hide} end')
        dst = os.path.join(ASE, name + ".aseprite").replace(chr(92), "/")
        lua.append(f'  spr:deleteLayer(first)\n  spr:saveAs("{dst}")\n  spr:close()\nend')
    lp = os.path.join(TMP, "build.lua")
    open(lp, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([ASEPRITE, "-b", "--script", lp], check=True)


# ======================= rừng =======================
SKY_EXT = 60      # hàng trời kéo thêm phía trên khung
GROUND_EXT = 60   # hàng đất chuyển bậc về bóng tối phía dưới khung


def build_forest(house):
    F = os.path.join(PUB, "forest")
    sky = load(os.path.join(HOUSE, "layers_exterior", "exterior_sky_far_640x360.png"))
    top = np.repeat(sky[:1], SKY_EXT, axis=0)
    save(np.concatenate([top, sky], 0), os.path.join(F, "sky.png"))
    save(load(os.path.join(HOUSE, "layers_exterior", "exterior_sky_glow_640x360.png")), os.path.join(F, "sky_glow.png"))
    save(house["house"], os.path.join(F, "house.png"))
    save(house["house_glow"], os.path.join(F, "house_glow.png"))
    save(house["ground_glow"], os.path.join(F, "ground_glow.png"))
    gnd = house["ground"]
    base = np.median(gnd[-6:][gnd[-6:, :, 3] > 0][:, :3], 0)
    night = np.array([12, 14, 26], float)
    ext = np.zeros((GROUND_EXT, gnd.shape[1], 4), np.uint8)
    for y in range(GROUND_EXT):
        t = min(1.0, (y // 15 + 1) / 4)  # 4 bậc, mỗi bậc 15 hàng
        ext[y, :, :3] = (base * (1 - t) + night * t).round().astype(np.uint8)
        ext[y, :, 3] = 255
    save(np.concatenate([gnd, ext], 0), os.path.join(F, "ground.png"))
    save(house["near"], os.path.join(F, "near.png"))


# ======================= trong nhà =======================
ROOM_SHIFT = 20  # phòng neo đáy ở y 340: hàng nến sàn và vệt nước hiện ngay trên mép xa của bàn (y 250)


def move_moon(room):
    """Trăng khuyết trong ô cửa tròn nằm quá cao (khung desktop chỉ thấy từ y ~84 của phòng).
    Xoá trăng bằng trời cùng hàng lấy từ bên trái, rồi đặt lại thấp và lệch trái (cạnh đầu Nguyệt, không bị che)."""
    r = room.copy()
    L = lum(room[..., :3].astype(float))
    x0, x1, y0, y1 = 296, 345, 48, 92
    sub = L[y0:y1, x0:x1]
    m = nd.binary_dilation(sub > 196, iterations=1)  # trăng ~217, trời quanh trăng ~181
    ys, xs = np.nonzero(m)
    moon = room[y0:y1, x0:x1].copy()
    for y in range(y1 - y0):
        row = room[y0 + y, x0:x1, :3]
        sky = row[(L[y0 + y, x0:x1] > 160) & (L[y0 + y, x0:x1] < 196)]
        if len(sky):
            r[y0 + y, x0:x1][m[y], :3] = np.median(sky, 0).astype(np.uint8)
    dx, dy = -48, 40  # khoảng trời trống giữa song cửa trái (x 250–257) và mũ trùm của Nguyệt
    for y, x in zip(ys, xs):
        r[y0 + y + dy, x0 + x + dx] = moon[y, x]
    return r


def build_room(house):
    I = os.path.join(PUB, "interior")
    room = load(os.path.join(HOUSE, "layers_interior", "interior_room_clean_640x360.png"))
    room = move_moon(room)
    save(room, os.path.join(I, "room.png"))
    # mask phát sáng: trăng, ngọn nến sàn, vệt nến trên nước (pixel sáng ấm hoặc sáng lạnh rất sáng)
    L = lum(room[..., :3].astype(float))
    r, g, b = [room[..., i].astype(int) for i in range(3)]
    warm = (r > 200) & (g > 150) & (r - b > 60)
    moon = (L > 205)
    glow = np.zeros_like(room)
    m = warm | moon
    glow[m] = room[m]
    save(glow, os.path.join(I, "room_glow.png"))
    save(house["props_front"], os.path.join(I, "props_front.png"))


# ---------- mặt bàn ----------
TABLE_SRC = os.path.join(HOUSE, "layers_interior", "interior_table_640x360.png")
SRC_FAR = 292           # mép xa của bàn trong ảnh bàn gốc
LIP = 30                # số hàng phía trên mép xa (đạo cụ nhô lên)
PROP_BOXES = [(188, 214, 276, 330), (212, 234, 283, 323), (400, 454, 269, 308), (353, 454, 305, 355)]
CLOTH = [rgb("#2B1929"), rgb("#351B29"), rgb("#3B2236"), rgb("#432737"), rgb("#4C2C3E"), rgb("#57374A")]
GOLDS = [rgb("#87643A"), rgb("#C7A05C"), rgb("#ECD28E")]
WOOD = [rgb("#1E1520"), rgb("#2C1E26"), rgb("#3E2A2E"), rgb("#56393A")]
# chân nến: thân sáp ngà + bấc, đặt trên miệng hai chân nến đồng (toạ độ ảnh bàn gốc)
CANDLES = [(199, 279, 11), (221, 286, 8)]   # (tâm x, y miệng chân nến, chiều cao sáp)


def recolor_by_rank(a, mask, ramp):
    """Đổi màu các pixel trong mask sang dải `ramp` theo thứ hạng độ sáng (giữ hoa văn, đổi bảng màu)."""
    L = lum(a[..., :3].astype(float))
    vals = np.unique(L[mask])
    out = a.copy()
    if not len(vals):
        return out
    qs = np.quantile(vals, np.linspace(0, 1, len(ramp) + 1)[1:-1]) if len(vals) > len(ramp) else vals[:-1]
    idx = np.searchsorted(qs, L, side="right")
    for i, c in enumerate(ramp):
        sel = mask & (idx == i)
        out[sel, :3] = c
    return out


def build_table():
    T = os.path.join(PUB, "table")
    src = load(TABLE_SRC)
    for name, h in (("tabletop", 420), ("tabletop_doc", 480)):
        old = git_png(f"public/assets/table/{name}.png")  # luôn dựng từ bản gốc trong git, chạy lại không chồng màu
        W = old.shape[1]
        L = lum(old[..., :3].astype(float))
        r, g, b = [old[..., i].astype(int) for i in range(3)]
        goldm = (r - b > 50) & (r > 120)
        # vùng khăn: hàng trên mép gần (dò hàng viền vàng dài nhất)
        rows_gold = goldm.sum(1)
        near = int(np.argmax(rows_gold[40:])) + 40
        cloth_m = np.zeros(old.shape[:2], bool)
        cloth_m[:near] = True
        cloth_m &= ~goldm & (old[..., 3] > 0)
        wood_m = np.zeros(old.shape[:2], bool)
        wood_m[near:] = True
        wood_m &= ~goldm & (old[..., 3] > 0)
        new = recolor_by_rank(old, cloth_m, CLOTH)
        new = recolor_by_rank(new, wood_m, WOOD)
        new = recolor_by_rank(new, goldm & (old[..., 3] > 0), GOLDS)
        canvas = np.zeros((h + LIP, W, 4), np.uint8)
        canvas[LIP:LIP + old.shape[0]] = new[:h]
        # tách đạo cụ từ ảnh bàn gốc, đổ bóng tiếp xúc ngay dưới đáy thật của từng món, rồi dán lên khăn mới
        ox = (W - 640) // 2
        cloth_cols = [tuple(c) for c in CLOTH]
        tab = src[SRC_FAR:][src[SRC_FAR:, :, 3] > 0][:, :3]
        cols, cnt = np.unique(tab, axis=0, return_counts=True)
        cloth_pal = {tuple(c) for c, n in zip(cols.tolist(), cnt) if n >= 120}
        props = []
        for (x0, x1, y0, y1) in PROP_BOXES:
            blk = src[y0:y1, x0:x1]
            bl = lum(blk[..., :3].astype(float))
            not_cloth = np.array([[tuple(p[:3]) not in cloth_pal for p in row] for row in blk.tolist()])
            br, bb = blk[..., 0].astype(int), blk[..., 2].astype(int)
            # đồng thau (ngả cam rõ), sứ và giấy (sáng), phần tối của chính món đồ (không phải màu khăn) sát bên phần sáng
            brass = (br - bb > 28) & (bl > 58)
            pale = bl > 100
            m = (blk[..., 3] > 0) & (brass | pale | (not_cloth & (bl < 60)))
            lab, n = nd.label(m, structure=np.ones((3, 3)))
            sizes = nd.sum(m, lab, range(1, n + 1))
            m = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 12])
            core = nd.binary_dilation((blk[..., 3] > 0) & (brass | pale), iterations=2)
            m = nd.binary_fill_holes(nd.binary_closing(m & core, structure=np.ones((3, 3)))) & (blk[..., 3] > 0)
            if x1 - x0 < 30:  # chân nến: thân đồng mảnh và tối, lấy theo cột sáng của chính nó để không lộ khăn xuyên qua
                cols_lit = np.nonzero((brass | pale).any(0))[0]
                if len(cols_lit):
                    stem = np.zeros_like(m)
                    stem[:, cols_lit.min():cols_lit.max() + 1] = True
                    m |= stem & not_cloth & (blk[..., 3] > 0)
                    m = nd.binary_fill_holes(m)
            # lật gương: chân nến sang phải (ánh nến của cả hệ lá bài DOM chiếu từ góc trên phải), ấm trà và sổ sang trái
            props.append((639 - (x0 + blk.shape[1] - 1), y0, blk[:, ::-1], m[:, ::-1], (m & (brass | pale))[:, ::-1]))
        for x0, y0, blk, m, light in props:
            # đáy thật = đáy của mảng sáng lớn nhất (bỏ vài pixel sáng lẻ của mép giấy, bóng không bị đẩy xuống)
            ll, nl = nd.label(light, structure=np.ones((3, 3)))
            if nl:
                big = 1 + int(np.argmax(nd.sum(light, ll, range(1, nl + 1))))
                light = ll == big
            ys, xs = np.nonzero(light)
            if not len(ys):
                continue
            # sổ mở nằm phẳng: gáy và mép bìa dưới tối, không tách được khỏi khăn, nên bóng nhích lên nằm dưới thân sổ
            cy = y0 + ys.max() - SRC_FAR + LIP + 1 - (4 if xs.max() - xs.min() > 60 else 0)
            cx = x0 + (xs.min() + xs.max()) / 2 + ox
            rx = (xs.max() - xs.min()) / 2 + 2
            for y in range(cy - 2, cy + 3):
                for x in range(int(cx - rx), int(cx + rx) + 1):
                    if ((x - cx) / rx) ** 2 + ((y - cy) / 2.2) ** 2 <= 1 and 0 <= y < canvas.shape[0]:
                        c = tuple(int(v) for v in canvas[y, x, :3])
                        if c in cloth_cols:
                            canvas[y, x, :3] = CLOTH[max(0, cloth_cols.index(c) - 2)]
        for k, (x0, y0, blk, m, _) in enumerate(props):
            for yy, xx in zip(*np.nonzero(m)):
                Y, X = y0 + yy - SRC_FAR + LIP, x0 + xx + ox
                if 0 <= Y < canvas.shape[0]:
                    canvas[Y, X] = blk[yy, xx]
            if blk.shape[1] < 30:  # chân nến: thân đồng tối tách khỏi khăn, sáng 1 px phía nến (phải), bóng dưới đế
                bottom = -1
                for yy in range(m.shape[0]):
                    xs_ = np.nonzero(m[yy])[0]
                    if not len(xs_):
                        continue
                    bottom = yy
                    Y = y0 + yy - SRC_FAR + LIP
                    for xx in xs_:
                        X = x0 + xx + ox
                        if lum(canvas[Y, X, :3][None].astype(float))[0] < 110:
                            canvas[Y, X, :3] = rgb("#7a5a32")
                    canvas[Y, x0 + xs_.min() + ox, :3] = rgb("#3b2a1c")
                    canvas[Y, x0 + xs_.max() + ox, :3] = rgb("#e0a84a")
                    if len(xs_) >= 5:  # đoạn rộng (cổ chén, bầu đế): một điểm sáng ở mép phải bên trong
                        canvas[Y, x0 + xs_.max() + ox - 1, :3] = rgb("#f4d08a")
                if bottom >= 0:
                    xs_ = np.nonzero(m[bottom])[0]
                    Y = y0 + bottom - SRC_FAR + LIP
                    for dy in (1, 2):
                        for X in range(x0 + xs_.min() + ox - 1, x0 + xs_.max() + ox + 2):
                            if 0 <= Y + dy < canvas.shape[0] and tuple(int(v) for v in canvas[Y + dy, X, :3]) in cloth_cols:
                                canvas[Y + dy, X, :3] = rgb("#1a0d14")
        # mép xa của khăn: một hàng sáng mảnh để đọc ra cạnh bàn phía trước Nguyệt; bóng nàng đổ lên khăn ngay sau mép
        # dải mép cũ (tối, chỉ vàng ở hàng +7) dựng lại thành cạnh bàn đọc rõ: 2 hàng khăn sáng, chỉ vàng, rồi khăn thường
        edge = [CLOTH[5], CLOTH[4], GOLDS[1], GOLDS[0], CLOTH[2], CLOTH[3], CLOTH[3], CLOTH[3]]
        base_cols = {tuple(c) for c in CLOTH + GOLDS}
        for i, c in enumerate(edge):
            row = canvas[LIP + i]
            # chỉ đổi màu khăn/chỉ vàng của mặt bàn, không đè lên đạo cụ đã dán (thân chân nến, đáy ấm trà)
            is_base = np.array([tuple(int(v) for v in px[:3]) in base_cols for px in row]) & (row[:, 3] > 0)
            row[is_base, :3] = c
        ccx = W // 2
        for y in range(LIP + 4, LIP + 14):
            half = 96 - (y - LIP - 4) * 5
            for x in range(ccx - half, ccx + half):
                c = tuple(int(v) for v in canvas[y, x, :3])
                if c in cloth_cols:
                    canvas[y, x, :3] = CLOTH[max(0, cloth_cols.index(c) - (3 if y - LIP < 9 else 2))]
        # thân nến sáp ngà trên hai chân nến đồng
        for (cx, top, hgt) in CANDLES:
            X = (639 - cx) + ox
            Y1 = top - SRC_FAR + LIP
            for y in range(Y1 - hgt, Y1):
                for dx, c in ((-1, rgb("#C9B7A4")), (0, rgb("#E6D7C2")), (1, rgb("#A8927E"))):
                    canvas[y, X + dx] = c + (255,)
            canvas[Y1 - hgt - 1, X] = rgb("#3A2620") + (255,)   # bấc
            canvas[Y1 - hgt, X - 1] = rgb("#E6D7C2") + (255,)     # mép sáp chảy
        save(canvas, os.path.join(T, f"{name}.png"))
    return LIP


# ---------- Nguyệt trong cảnh: ngồi sau bàn, hai tay đan đặt lên mép bàn ----------
KEEPER_H = 176
FOREARM_ROW = 156   # hàng dưới cùng của cẳng tay trong sprite ngồi: trùng mép xa của bàn (y 250 của khung)


MOUTH_PAL = {".": "#A67D7A", "s": "#916363", "h": "#BA9791", "d": "#603B45", "k": "#522941"}
PORTRAIT_MOUTH = (           # chân dung, góc trên trái (38, 61)
    "........................",
    "....................s...",
    "....s....ss..ss....s....",
    ".....ssssssddssssss.....",
    "........................",
    "...........hh...........",
    "........ssssssss........",
    "..........ssss..........",
    "........................",
)
KEEPER_MOUTH = (             # sprite trong cảnh, góc trên trái (72, 50): nét cong ngắn, không lõi tối
    "..........s...",
    "...s.....s....",
    "....sssss.....",
    ".....hhh......",
    ".....sss......",
    "..............",
)


def paint_grid(a, grid, x0, y0, pal=MOUTH_PAL):
    b = a.copy()
    for j, row in enumerate(grid):
        for i, ch in enumerate(row):
            b[y0 + j, x0 + i, :3] = rgb(pal[ch])
            b[y0 + j, x0 + i, 3] = 255
    return b


def paint_pts(a, pts, color):
    b = a.copy()
    for (x, y) in pts:
        b[y, x, :3] = rgb(color)
        b[y, x, 3] = 255
    return b


def smile_face(base):
    """Nụ cười M1 (nguyet_master_face_transplant_sheet.png, ô đầu): lấy lại từng pixel từ ô phóng ×7 (art/nguyet_v2/ref/
    smile_m1_face.png, 44×48, khớp sprite ngồi tại (57,16)). Chỉ ghép phần mặt bên trong (mắt cười, mũi, miệng, cằm) trong
    hình bầu dục; tóc mái, khuyên tai, mũ trùm giữ của sprite. Sửa màu: bản M1 mất tông da sáng nên mặt phẳng, trả tông
    sáng #BA9791 ở những chỗ sprite gốc có (gò má, sống mũi, trán) nếu M1 ở đó là da trung tính."""
    f = load(os.path.join(ROOT, "art", "nguyet_v2", "ref", "smile_m1_face.png"))
    out = base.copy()
    X0, Y0 = 57, 16
    cx, cy, rx, ry = 79.5, 46, 16.5, 18.5
    SK_LT, SK_MID = rgb("#BA9791"), rgb("#A67D7A")
    for j in range(1, f.shape[0]):
        for i in range(1, f.shape[1] - 1):
            x, y = X0 + i, Y0 + j
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1 or base[y, x, 3] == 0:
                continue
            c = tuple(int(v) for v in f[j, i, :3])
            if c == SK_MID and tuple(int(v) for v in base[y, x, :3]) == SK_LT:
                c = SK_LT
            out[y, x, :3] = c
            out[y, x, 3] = 255
    return out


def build_point_hands(base, hand, C):
    """Bàn tay chỉ bài: giữ mu bàn tay và gốc các ngón của bàn tay gốc (tới hàng 165) để đọc ra các ngón co lại,
    bo đáy gốc ngón bằng một hàng bóng, rồi duỗi ngón trỏ 3 px có sáng tối, móng tím như tay gốc, theo hướng lá
    (left / center / right, khớp ARM_SPRITES ở góc mặt bàn). Glow ở móng ngón trỏ, vàng ấm như tay chỉ bài DOM."""
    A, M, E, K, G = rgb("#A67D7A"), rgb("#BA9791"), rgb("#916363"), rgb("#482F2C"), rgb("#522941")
    NAIL, NAIL_D = rgb("#827D97"), rgb("#625678")
    back = np.zeros_like(base)
    keep = hand.copy()
    keep[166:] = False
    back[keep] = base[keep]
    # đáy gốc ngón (hàng 165): bo bằng bóng, đọc ra ngón đang co
    for x in np.nonzero(back[165, :, 3])[0]:
        if tuple(int(v) for v in back[165, x, :3]) in (A, M):
            back[165, x, :3] = E

    def put(a, x, y, c):
        if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]:
            a[y, x, :3] = c
            a[y, x, 3] = 255

    for d, slope in (("left", -0.34), ("center", 0.0), ("right", 0.34)):
        a = back.copy()
        cx = 75
        tip = None
        n = 9
        for i in range(n):
            y = 164 + i
            x = int(round(cx + slope * i))
            if i < n - 2:   # thân ngón: viền tối, sáng trái, da, bóng phải, viền tối
                for dx, c in ((-2, K), (-1, M), (0, A), (1, E), (2, K)):
                    put(a, x + dx, y, c)
            else:           # móng tím như tay gốc, viền tối
                for dx, c in ((-2, K), (-1, NAIL), (0, NAIL), (1, NAIL_D), (2, K)):
                    put(a, x + dx, y, c)
            tip = (x, y)
        put(a, tip[0], tip[1] + 1, G)
        put(a, tip[0] - 1, tip[1] + 1, G)
        save(a, os.path.join(C, f"keeper_hand_point_{d}.png"))
        g = np.zeros_like(base)
        for (x, y) in ((tip[0] - 1, tip[1]), (tip[0], tip[1])):
            g[y, x] = (255, 255, 255, 255)
        save(g, os.path.join(C, f"keeper_hand_point_{d}_glow.png"))


def build_keeper():
    """Nguồn: nguyet_seated_keeper_1x.png (160×176, nhóm vẽ chốt). Cẳng tay tì mép bàn, bàn tay đan nằm trên khăn.
    Khung thở chỉ nhích phần trên cẳng tay (tay đặt trên bàn đứng yên); chớp mắt, nói, glow mắt trăng khuyết."""
    C = os.path.join(PUB, "characters")
    base = load(os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets", "nguyet_seated_keeper_1x.png"))
    base = paint_grid(smile_face(base), KEEPER_MOUTH, 72, 50)
    W = base.shape[1]
    SKIN = [rgb("#916363"), rgb("#A67D7A"), rgb("#BA9791")]
    EYE_L, EYE_R = (62, 75, 34, 41), (83, 97, 34, 41)

    def up1(a):
        b = a.copy()
        cut = 140  # phía trên cẳng tay
        b[:cut - 1] = a[1:cut]
        return b

    def seated_blink(a):
        """Khép mắt: lấp hốc mắt (hàng 36–40) bằng da ngay dưới mắt theo từng cột, rồi một nét mí cong tối,
        hai đầu nhích lên một hàng; bóng mí nhạt ở hàng trên. Xoá luôn điểm trăng khuyết sáng."""
        b = a.copy()
        for (x0, x1) in ((63, 75), (84, 97)):
            for x in range(x0, x1):
                if not (int(a[44, x, 0]) > int(a[44, x, 2]) + 15):  # cột không phải da (tóc ở mép) thì để nguyên
                    continue
                for y in range(36, 42):
                    b[y, x, :3] = SKIN[1]
                    b[y, x, 3] = 255
            for x in range(x0 + 1, x1 - 1):
                end = x in (x0 + 1, x1 - 2)
                b[38 if end else 39, x, :3] = (82, 41, 65)
                b[38 if end else 39, x, 3] = 255
                if not end:
                    b[38, x, :3] = SKIN[0]
        return b

    frames = {
        "keeper_idle_0": base,
        "keeper_idle_1": up1(base),
        "keeper_idle_2": up1(base),
        "keeper_idle_3": base,
        "keeper_blink": seated_blink(base),
        "keeper_speak_0": base,
        "keeper_speak_1": paint_pts(paint_pts(paint_pts(base, [(77, 53), (78, 53), (79, 53)], "#522941"),
                                              [(77, 54), (78, 54), (79, 54)], "#BA9791"), [(77, 55), (78, 55), (79, 55)], "#916363"),
        "keeper_speak_2": paint_pts(paint_pts(paint_pts(base, [(77, 53), (78, 53), (79, 53), (78, 54)], "#522941"),
                                              [(77, 55), (78, 55), (79, 55)], "#BA9791"), [(77, 56), (78, 56), (79, 56)], "#916363"),
    }
    # bàn tay đặt trên khăn (hàng 156 trở xuống, x 62–108) giống nhau ở mọi khung: tách ra lớp riêng để đổi tư thế
    # nghỉ <-> chỉ bài mà không cần nhân đôi mọi khung thở / nói / chớp
    hand = np.zeros(base.shape[:2], bool)
    hand[156:, 62:109] = base[156:, 62:109, 3] > 0
    for k in list(frames):
        f = frames[k].copy()
        f[hand] = 0
        frames[k] = f
    rest = np.zeros_like(base)
    rest[hand] = base[hand]
    save(rest, os.path.join(C, "keeper_hand_rest.png"))
    build_point_hands(base, hand, C)
    for k, v in frames.items():
        save(v, os.path.join(C, f"{k}.png"))
    # mắt trái của nàng (bên phải người xem) có trăng khuyết sáng ở (89,38)–(89,39): glow đúng hai pixel đó
    g = np.zeros_like(base)
    for (x, y) in ((89, 38), (89, 39)):
        g[y, x] = (255, 255, 255, 255)
    save(g, os.path.join(C, "keeper_glow.png"))
    save(up1(g), os.path.join(C, "keeper_glow_up.png"))
    save(np.zeros_like(base), os.path.join(C, "keeper_glow_blink.png"))
    return {"w": W, "h": KEEPER_H, "forearm_row": FOREARM_ROW, "eye": [89, 38.5], "mouth": [79, 52]}


# ---------- chân dung hội thoại ----------
PORTRAIT = 96


def eye_blink(a, boxes, skin_dark, h=4):
    """Khép mắt: theo từng cột, từ mí trên (pixel rất tối đầu tiên) xuống h hàng lấy màu da ngay dưới mắt;
    mí khép là một nét tối thấp hơn mí trên 2 hàng (giữ đường cong của mí), hàng trên nó là bóng mí."""
    b = a.copy()
    for (x0, x1, y0, y1) in boxes:
        L = lum(a[y0:y1, x0:x1, :3].astype(float))
        for cx in range(x1 - x0):
            dark = np.nonzero(L[:, cx] < 58)[0]
            if not len(dark):
                continue
            top = y0 + dark.min()
            skin = a[y1 + 1, x0 + cx].copy()
            for y in range(top, min(top + h, y1 + 1)):
                b[y, x0 + cx] = skin
            b[top + 2, x0 + cx] = (82, 41, 65, 255)
            b[top + 1, x0 + cx] = skin_dark + (255,)
    return b


def mouth_open(a, lip_row, x0, x1, level, skin_dark):
    """Mở miệng ở khe giữa môi trên và môi dưới: mức 1 là khe tối, mức 2 thêm một hàng lòng miệng."""
    b = a.copy()
    for x in range(x0, x1):
        b[lip_row, x] = (58, 40, 89, 255) if level == 2 else (82, 41, 65, 255)
        if level == 2 and x0 < x < x1 - 1:
            b[lip_row + 1, x] = (82, 41, 65, 255)
    b[lip_row, x0 - 1] = skin_dark + (255,)
    b[lip_row, x1] = skin_dark + (255,)
    return b


def iris_mask(a, box):
    """Tròng mắt trái (tím hoàng hôn #716697 / #5B4582) trong hộp mắt: 2–3 pixel, đủ để ánh mắt đổi màu theo cảm xúc."""
    x0, x1, y0, y1 = box
    g = np.zeros_like(a)
    sub = a[y0:y1, x0:x1, :3]
    m = np.zeros(sub.shape[:2], bool)
    for h in ("#716697", "#5B4582"):
        m |= (sub == rgb(h)).all(-1)
    g[y0:y1, x0:x1][m] = (255, 255, 255, 255)
    return g


def build_portrait():
    """Ô chân dung 96×96, mỉm cười theo M1 (nguyet_master_face_transplant_sheet.png, hàng 1 ô đầu: mặt gốc ×3, lấy lại
    từng pixel thành art/nguyet_v2/ref/smile_m1_master.png 106×86). Mặt cười phủ lên biểu cảm 01 tại (40,35) (cùng tỉ lệ
    và tư thế), cắt khung từ hàng 33: hai hàng trên và tám hàng dưới cùng là của biểu cảm 01 (mũ trùm, cổ áo).
    Hiện ×1 trên desktop (ruột ô 96 px), ×2 trên điện thoại DPR3."""
    P = os.path.join(PUB, "portrait")
    e = load(os.path.join(CH, "nguyet_expr_01_quiet_observer_1x.png"))
    m = load(os.path.join(ROOT, "art", "nguyet_v2", "ref", "smile_m1_master.png"))
    e[35:35 + m.shape[0], 40:40 + m.shape[1]] = m
    X0, Y0 = 42, 33
    crop = e[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()
    sk = rgb("#916363")
    crop = paint_grid(crop, PORTRAIT_MOUTH, 38, 61)
    # mắt cười theo: bỏ hai đầu vệt bóng dưới mắt (còn một nếp cong ngắn), má nâng lên một chút
    crop = paint_pts(crop, [(28, 43), (29, 43), (30, 43), (39, 43), (40, 43), (41, 43), (62, 43), (71, 43), (72, 43), (73, 43)], "#A67D7A")
    crop = paint_pts(crop, [(33, 44), (34, 44), (35, 44)], "#BA9791")
    save(crop, os.path.join(P, "nguyet_idle.png"))

    # chớp mắt: lấp hốc mắt (hàng 37–43) bằng da ngay dưới mắt theo từng cột, nét mí cong tối ở hàng 41, hai đầu nhích lên
    blink = crop.copy()
    for (x0, x1) in ((29, 45), (57, 72)):
        for x in range(x0, x1):
            under = np.array(rgb("#A67D7A") + (255,), np.uint8)  # mí khép là một mảng da trung tính đồng đều
            for y in range(37, 44):
                blink[y, x] = under
        for x in range(x0 + 1, x1 - 1):
            end = x in (x0 + 1, x1 - 2)
            blink[40 if end else 41, x, :3] = (82, 41, 65)
            blink[40 if end else 41, x, 3] = 255
            if not end:
                blink[40, x, :3] = sk
    save(blink, os.path.join(P, "nguyet_blink.png"))

    # nói: mở miệng ngay dưới khe môi cười (hàng 64), giữ khoé miệng nhếch
    save(crop, os.path.join(P, "nguyet_speak_0.png"))
    def lip_down(a, dy):
        """Dời khối môi dưới (2 px sáng hàng 66, bóng hàng 67–68) xuống dy hàng, hàng cũ trả về da."""
        b = paint_pts(a, [(x, y) for y in (66, 67, 68) for x in range(46, 54)], "#A67D7A")
        b = paint_pts(b, [(49, 66 + dy), (50, 66 + dy)], "#BA9791")
        b = paint_pts(b, [(x, 67 + dy) for x in range(46, 54)], "#916363")
        return paint_pts(b, [(x, 68 + dy) for x in range(48, 52)], "#916363")
    save(paint_pts(lip_down(crop, 1), [(x, 65) for x in range(47, 53)], "#522941"), os.path.join(P, "nguyet_speak_1.png"))
    save(paint_pts(paint_pts(lip_down(crop, 2), [(x, 65) for x in range(47, 53)] + [(x, 66) for x in range(47, 53)], "#522941"), [(46, 65), (53, 65)], "#916363"),
         os.path.join(P, "nguyet_speak_2.png"))

    # ánh mắt: trăng khuyết sáng trong mắt trái của nàng (cột 64–66, hàng 38–43)
    L = lum(crop[..., :3].astype(float))
    g = np.zeros_like(crop)
    for y in range(38, 44):
        for x in range(63, 68):
            if L[y, x] > 170:
                g[y, x] = (255, 255, 255, 255)
    save(g, os.path.join(P, "nguyet_glow.png"))


# ---------- tay chỉ trên mặt bàn ----------
HANDS = os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "hands")


def build_arms():
    """Bộ tay của nhóm vẽ (tay áo chuông trắng, vạt áo choàng, hình xăm bạc ở cổ tay): chép nguyên 4 tư thế 120×120
    sang public/assets/table và sinh lại src/lib/armSprites.ts từ toạ độ đầu ngón trong arm_sprites_config.json."""
    T = os.path.join(PUB, "table")
    cfg = json.load(open(os.path.join(HANDS, "arm_sprites_config.json"), encoding="utf-8"))
    for n in ("idle", "left", "center", "right"):
        save(load(os.path.join(HANDS, f"arm_{n}.png")), os.path.join(T, f"arm_{n}.png"))
    ts = os.path.join(ROOT, "src", "lib", "armSprites.ts")
    body = json.dumps(cfg, indent=2, ensure_ascii=False)
    open(ts, "w", encoding="utf-8", newline="\n").write(
        "// Sinh bởi art/nguyet_v2/build_web.py từ docs/visual/nguyet-character-concept/hands/ (bộ tay mới của Nguyệt):\n"
        "// 4 trạng thái (idle, left, center, right). ax, ay: điểm neo đầu ngón trong ảnh, tính bằng pixel sprite.\n"
        'export type ArmOrientation = "idle" | "left" | "center" | "right";\n'
        "export const ARM_LEN = 120;\n"
        f"export const ARM_SPRITES: Record<ArmOrientation, {{ src: string; w: number; h: number; ax: number; ay: number }}> = {body};\n")


# ---------- ảnh tĩnh dự phòng (không có WebGL) và manifest ----------
def build_fallback_and_manifest(meta):
    from PIL import Image as I_
    sys_path = os.path.join(ROOT, "art", "nguyet_v2")
    import sys
    sys.path.insert(0, sys_path)
    import preview  # ghép theo đúng toạ độ cảnh
    F = os.path.join(PUB, "fallback")
    inside = preview.interior(meta, meta["owl_feet"]).crop((0, 0, 640, 360)).convert("RGB")
    forest = preview.forest().convert("RGB")
    for name, img in (("trong-nha", inside), ("rung", forest)):
        img.save(os.path.join(F, f"{name}-ngang.png"), optimize=True)
        # màn dọc: lát giữa 180×320 quanh Nguyệt / cửa nhà, phóng ×2 nearest = 360×640
        img.crop((230, 20, 410, 340)).resize((360, 640), I_.NEAREST).save(os.path.join(F, f"{name}-doc.png"), optimize=True)
    mp = os.path.join(PUB, "manifest.json")
    m = json.load(open(mp, encoding="utf-8"))
    files = []
    for dp, _, fs in os.walk(PUB):
        for f in sorted(fs):
            if f.endswith(".png") and "proto" not in dp:
                full = os.path.join(dp, f)
                w, h = I_.open(full).size
                files.append({"path": os.path.relpath(full, PUB), "w": w, "h": h})
    m["files"] = sorted(files, key=lambda x: x["path"])
    m["layout"]["forest"] = {"frame": [640, 360], "order": ["sky", "sky_glow", "house", "house_glow", "ground", "near"],
                             "full_frame_layers_at": [0, 0], "door_center": [320, 240]}
    m["layout"]["interior"] = {"frame": [640, 360], "room_bottom": meta["room_bottom"], "table_far_edge": 250,
                               "tabletop_lip": meta["lip"], "keeper_frame": [meta["keeper"]["w"], meta["keeper"]["h"]],
                               "keeper_top_left": [320 - meta["keeper"]["w"] // 2, 250 - meta["keeper"]["forearm_row"]], "flames_bottom_center": meta["flames"],
                               "owl_feet_in_keeper": meta["owl_feet"]}
    json.dump(m, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


def add_hand_shadow(meta):
    k = load(os.path.join(PUB, "characters", "keeper_idle_0.png"))
    fr = meta["keeper"]["forearm_row"]
    left = 320 - k.shape[1] // 2
    cloth_cols = {tuple(c) for c in CLOTH}
    for name in ("tabletop", "tabletop_doc"):
        p = os.path.join(PUB, "table", f"{name}.png")
        t = load(p)
        ox = (t.shape[1] - 640) // 2
        dark = np.array(rgb("#1a0d14"), float)
        done = set()
        for y in range(fr - 6, k.shape[0]):
            for x in range(k.shape[1]):
                if k[y, x, 3] == 0:
                    continue
                X, Y = left + x + ox + 1, (250 + (y - fr)) - 250 + meta["lip"] + 2
                if (X, Y) in done or not (0 <= Y < t.shape[0] and 0 <= X < t.shape[1]):
                    continue
                if tuple(int(v) for v in t[Y, X, :3]) in cloth_cols:
                    t[Y, X, :3] = (t[Y, X, :3] * 0.4 + dark * 0.6).round().astype(np.uint8)
                    done.add((X, Y))
        save(t, p)


def build_owl_icon():
    """Icon Bấc cho sổ, trang lá bài, nhật ký: cắt đầu và ngực (40×34) từ khung nghỉ, hiện ×1 (không bóp méo sprite 40×84)."""
    o = load(os.path.join(PUB, "characters", "owl_idle_0.png"))
    save(o[0:34], os.path.join(PUB, "characters", "owl_icon.png"))


def main():
    house = fix_house_layers()
    build_forest(house)
    build_room(house)
    lip = build_table()
    flames = [[639 - cx, 250 + (top - SRC_FAR) - hgt + 3] for (cx, top, hgt) in CANDLES]
    k = build_keeper()
    build_portrait()
    build_arms()
    build_owl_icon()
    add_hand_shadow({"keeper": {"forearm_row": FOREARM_ROW}, "lip": LIP})
    meta = {"lip": lip, "keeper": k, "flames": flames, "owl_feet": [120, 86], "owl_feet_sprite": [13, 66], "room_bottom": 360 - ROOM_SHIFT}
    json.dump(meta, open(os.path.join(ROOT, "art", "nguyet_v2", "_meta.json"), "w"), indent=1)
    build_fallback_and_manifest(meta)
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
