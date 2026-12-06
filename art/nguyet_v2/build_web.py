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
import point_arm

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


SKY_MOON = (100, 262, 0, 105)  # khối trăng khuyết kèm quầng sáng trên lớp trời bìa rừng (x0, x1, y0, y1), trên dãy núi
SKY_MOON_DX = 30               # màn dọc 390×844 cắt mất nửa trăng ở mép trái: dời cả khối sang phải chừng này


def move_sky_moon(sky, glow):
    """Dời cả khối trăng và quầng sang phải SKY_MOON_DX px. Trời phía trên dãy núi là các dải ngang đều màu, nên dải trống
    bên trái lấp bằng màu trời cùng hàng (lấy ngay bên trái khối) mà không lộ đường nối."""
    x0, x1, y0, y1 = SKY_MOON
    dx = SKY_MOON_DX
    s, g = sky.copy(), glow.copy()
    s[y0:y1, x0 + dx:x1 + dx] = sky[y0:y1, x0:x1]
    g[y0:y1, x0 + dx:x1 + dx] = glow[y0:y1, x0:x1]
    for y in range(y0, y1):
        s[y, x0:x0 + dx, :3] = np.median(sky[y, x0 - 12:x0, :3], 0).astype(np.uint8)
    g[y0:y1, x0:x0 + dx] = 0
    return s, g


def build_forest(house):
    F = os.path.join(PUB, "forest")
    sky, sky_glow = move_sky_moon(load(os.path.join(HOUSE, "layers_exterior", "exterior_sky_far_640x360.png")),
                                  load(os.path.join(HOUSE, "layers_exterior", "exterior_sky_glow_640x360.png")))
    top = np.repeat(sky[:1], SKY_EXT, axis=0)
    save(np.concatenate([top, sky], 0), os.path.join(F, "sky.png"))
    save(sky_glow, os.path.join(F, "sky_glow.png"))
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
# Bàn nhung thêu ánh trăng V2 của nhóm vẽ, nhìn thẳng từ trên. Bản gốc là 640×360 (bản 1920×1080 đúng bằng nó phóng ×3;
# bản 800×450 là ảnh resample, pixel không đều nên không dùng), đặt 1 px ảnh = 1 px khung như Nguyệt: mặt bàn phủ đúng
# bề ngang khung, viền gỗ trên nằm ngay dưới cẳng tay nàng. Hai bên và phía dưới đệm thêm gỗ tối dần để máy lia không hụt.
TABLE_V2 = os.path.join(ROOT, "docs", "visual", "nguyet-v2-upgrades", "tabletop", "tabletop_v2_640x360.png")
LIP = 6                 # số hàng viền gỗ phía trên mép xa (y 250 của khung): cẳng tay Nguyệt tì lên viền gỗ
TABLE_SIZE = {"tabletop": (800, 450), "tabletop_doc": (800, 510)}
DOC_ROW = 165           # hàng lặng của bàn (hai cột trăng bên lề trống, cạnh oval thẳng đứng): bản dọc nhân hàng này
# đáy ngọn lửa vẽ sẵn trên hai cây nến (toạ độ bàn 640×360): ngọn lửa động trong cảnh trùm lên đúng chỗ đó
TABLE_FLAMES = [(543, 28), (574, 59)]


def build_table():
    T = os.path.join(PUB, "table")
    src = load(TABLE_V2)
    for name, (W, H) in TABLE_SIZE.items():
        board = src
        extra = H - 450
        if extra:  # bản màn dọc: oval kéo dài thành hình viên thuốc, hoa văn không bị cắt
            board = np.concatenate([src[:DOC_ROW + 1], np.repeat(src[DOC_ROW:DOC_ROW + 1], extra, 0), src[DOC_ROW + 1:]], 0)
        ox = (W - 640) // 2
        canvas = np.pad(board, ((0, H - board.shape[0]), (ox, ox), (0, 0)), mode="edge")
        # phần đệm: gỗ tối dần theo khoảng cách tới mép bàn
        yy, xx = np.mgrid[0:H, 0:W]
        d = np.maximum(np.maximum(ox - xx, xx - (ox + 639)), yy - (board.shape[0] - 1)).clip(0)
        k = 1 - 0.55 * np.minimum(1, d / 48)
        canvas[..., :3] = (canvas[..., :3] * k[..., None]).round().astype(np.uint8)
        canvas[..., 3] = 255
        save(canvas, os.path.join(T, f"{name}.png"))
    return LIP


# ---------- Nguyệt trong cảnh: ngồi sau bàn, hai tay đan đặt lên mép bàn ----------
KEEPER_H = 176
SHADOW_ALPHA = None  # dáng ngồi nghỉ (build_keeper ghi), add_hand_shadow dùng để đổ bóng lên khăn
FOREARM_ROW = 156   # hàng dưới cùng của cẳng tay trong sprite ngồi: trùng mép xa của bàn (y 250 của khung)


MOUTH_PAL = {".": "#A67D7A", "s": "#916363", "h": "#BA9791", "d": "#603B45", "k": "#522941"}
PORTRAIT_MOUTH = (           # chân dung, góc trên trái (38, 61)
    "........................",
    "....................s...",
    "...s.....ss..ss....s....",
    "....ssssssssssssssss....",
    "......ssssssssssss......",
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
    # chỉ vùng mắt và lông mày (hàng 28–46): mặt M1 đặt mũi, miệng cao hơn sprite ~3 hàng nên cằm dài ra (trông móm);
    # mũi, miệng, cằm giữ nguyên tỉ lệ của nhóm vẽ, nụ cười làm bằng cách nhếch khoé môi gốc
    cx, cy, rx, ry = 79.5, 37, 16.5, 9.5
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


def build_keeper():
    """Nguồn: nguyet_seated_keeper_1x.png (160×176, nhóm vẽ chốt). Cẳng tay tì mép bàn, bàn tay đan nằm trên khăn.
    Khung thở chỉ nhích phần trên cẳng tay (tay đặt trên bàn đứng yên); chớp mắt, nói, glow mắt trăng khuyết."""
    C = os.path.join(PUB, "characters")
    base = load(os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets", "nguyet_seated_keeper_1x.png"))
    # môi gốc: cung môi hàng 54 (x76,77,80,81), khe môi hàng 55 (x75–82), môi dưới hàng 56; nhếch hai khoé lên một hàng
    base = paint_pts(smile_face(base), [(74, 54), (83, 54)], "#916363")
    base = paint_pts(base, [(73, 53), (84, 53)], "#A67D7A")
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

    # Khung nói cho Nguyệt ngồi: khe môi thuôn tròn tự nhiên có sáng môi dưới (#BA9791) thay vì khối chữ nhật cứng.
    speak_1 = paint_pts(base, [(76, 56), (77, 56), (80, 56), (81, 56), (80, 58), (81, 58)], "#A67D7A")
    speak_1 = paint_pts(speak_1, [(x, 55) for x in (76, 77, 80, 81)] + [(78, 57), (79, 57)], "#916363")
    speak_1 = paint_pts(speak_1, [(78, 56), (79, 56)], "#BA9791")
    speak_1 = paint_pts(speak_1, [(78, 55), (79, 55)], "#522941")

    speak_2 = paint_pts(base, [(76, 56), (81, 56), (77, 57), (80, 57), (77, 58), (80, 58), (81, 58)], "#A67D7A")
    speak_2 = paint_pts(speak_2, [(76, 55), (81, 55), (77, 56), (80, 56), (78, 58), (79, 58)], "#916363")
    speak_2 = paint_pts(speak_2, [(78, 57), (79, 57)], "#BA9791")
    speak_2 = paint_pts(speak_2, [(77, 55), (78, 55), (79, 55), (80, 55), (78, 56), (79, 56)], "#522941")

    frames = {
        "keeper_idle_0": base,
        "keeper_idle_1": up1(base),
        "keeper_idle_2": up1(base),
        "keeper_idle_3": base,
        "keeper_blink": seated_blink(base),
        "keeper_speak_0": base,
        "keeper_speak_1": speak_1,
        "keeper_speak_2": speak_2,
    }
    # bàn tay đặt trên khăn (hàng 156 trở xuống, x 62–108) và cả vùng tay bên phải người xem (tay áo + cẳng tay dáng
    # nghỉ, point_arm.zone_mask): tách ra lớp riêng để đổi tư thế nghỉ <-> chỉ bài mà không cần nhân đôi mọi khung thở /
    # nói / chớp. Vùng tay vắt qua hàng thở nên lỗ khoét và lớp nghỉ đều có bản nhích 1 px đi cùng khung thở.
    hand = np.zeros(base.shape[:2], bool)
    hand[156:, 62:109] = base[156:, 62:109, 3] > 0
    hole, hole_rest, arm_meta = point_arm.build(base, C, save)
    build_point_aseprite(base)
    global SHADOW_ALPHA
    SHADOW_ALPHA = (base[..., 3] > 0) & ~hand   # bóng đổ lên khăn tính theo dáng ngồi nghỉ (còn cẳng tay, chưa có bàn tay)
    for k in list(frames):
        f = frames[k].copy()
        f[up1(hand | hole) if k in ("keeper_idle_1", "keeper_idle_2") else hand | hole] = 0
        frames[k] = f
    rest = hole_rest.copy()
    rest[hand] = base[hand]
    save(rest, os.path.join(C, "keeper_hand_rest.png"))
    save(up1(rest), os.path.join(C, "keeper_hand_rest_up.png"))
    for k, v in frames.items():
        save(v, os.path.join(C, f"{k}.png"))
    # mắt trái của nàng (bên phải người xem) có trăng khuyết sáng ở (89,38)–(89,39): glow đúng hai pixel đó
    g = np.zeros_like(base)
    for (x, y) in ((89, 38), (89, 39)):
        g[y, x] = (255, 255, 255, 255)
    save(g, os.path.join(C, "keeper_glow.png"))
    save(up1(g), os.path.join(C, "keeper_glow_up.png"))
    save(np.zeros_like(base), os.path.join(C, "keeper_glow_blink.png"))
    return {"w": W, "h": KEEPER_H, "forearm_row": FOREARM_ROW, "eye": [89, 38.5], "mouth": [79, 52]}, arm_meta


def build_point_aseprite(base):
    """Tư thế chỉ bài thành file nhiều lớp cho họa sĩ sửa tay: art/aseprite/nguyet_v2/nguyet_seated_point.aseprite."""
    os.makedirs(TMP, exist_ok=True)
    layers = point_arm.aseprite_layers(base)
    h, w = layers[0][1].shape[:2]
    lua = [f"local spr = Sprite({w}, {h}, ColorMode.RGB)\nlocal first = spr.layers[1]"]
    for i, (name, img) in enumerate(layers):
        lp = os.path.join(TMP, f"point__{i}.png").replace(chr(92), "/")
        save(img, lp)
        hide = "; l.isVisible = false" if "ẩn" in name else ""
        lua.append(f'do local img = Image{{ fromFile = "{lp}" }}\n  local l = spr:newLayer(); l.name = "{name}"; spr:newCel(l, 1, img, Point(0, 0)){hide} end')
    dst = os.path.join(ROOT, "art", "aseprite", "nguyet_v2", "nguyet_seated_point.aseprite").replace(chr(92), "/")
    lua.append(f'spr:deleteLayer(first)\nspr:saveAs("{dst}")\nspr:close()')
    sp = os.path.join(TMP, "point.lua")
    open(sp, "w", encoding="utf-8").write("\n".join(lua))
    subprocess.run([ASEPRITE, "-b", "--script", sp], check=True)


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
    """Ô chân dung 96×96 đồng nhất tỉ lệ khuôn mặt ở mọi biểu cảm (idle, blink, speak_0..2, expr_01..06):
    - neo chung từ biểu cảm 02 cắt ở (42, 33) 96×96 nên không có đường ghép hay lệch tỉ lệ khi nói ↔ đổi biểu cảm;
    - chớp mắt lấy hàng mí khép vẽ tay của 03 ghép lên băng mắt của 02;
    - nói mở miệng bầu dục thuôn tròn ngay dưới nếp cười của 02;
    - biểu cảm 04–06 vẽ lớn hơn ~10% trong ảnh gốc 180×180 nên cắt 106×106 từ (37, 30) rồi thu Nearest về 96×96
      để giữ đúng hàng mắt, đỉnh mũ trùm, đáy cằm và khuyên tai trong sai số ≤ 1 px.
    Hiện ×1 trên desktop (ruột ô 96 px), ×2 trên điện thoại DPR3."""
    P = os.path.join(PUB, "portrait")
    X0, Y0 = 42, 33
    c2 = load(os.path.join(CH, "nguyet_expr_02_knowing_smile_1x.png"))[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()
    c3 = load(os.path.join(CH, "nguyet_expr_03_moonlit_oracle_1x.png"))[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()

    # mặt cười chính (idle): nền biểu cảm 02 + ánh trăng khuyết vàng dịu trong mắt trái của nàng (phía phải người xem)
    crop = paint_pts(c2.copy(), [(63, 40), (63, 41)], "#FFF4D6")
    crop = paint_pts(crop, [(64, 39), (64, 42)], "#F3D68B")
    save(crop, os.path.join(P, "nguyet_idle.png"))

    # ánh mắt: trăng khuyết sáng tại đúng 4 điểm ảnh vừa vẽ để Portrait.tsx nhuộm màu theo tag cảm xúc
    g = np.zeros_like(crop)
    for x, y in [(64, 39), (63, 40), (63, 41), (64, 42)]:
        g[y, x] = (255, 255, 255, 255)
    save(g, os.path.join(P, "nguyet_glow.png"))

    # chớp mắt: ghép dải mí khép vẽ tay của 03 lên đúng băng mắt của mặt cười chính
    blink = crop.copy()
    blink[34:46, 20:77] = c3[34:46, 20:77]
    save(blink, os.path.join(P, "nguyet_blink.png"))

    # nói: giữ khoé cười tự nhiên của 02 và tách môi theo đúng đường ngậm (hàng 66) thành bầu dục thuôn tròn
    save(crop, os.path.join(P, "nguyet_speak_0.png"))
    p_clear = paint_pts(crop, [(x, y) for y in range(67, 71) for x in range(41, 55)], "#A67D7A")
    p_speak_1 = paint_pts(
        p_clear,
        [(43, 66), (44, 66), (51, 66), (52, 66), (44, 67), (45, 67), (50, 67), (51, 67)] + [(x, 68) for x in range(46, 50)],
        "#916363",
    )
    p_speak_1 = paint_pts(p_speak_1, [(x, 67) for x in range(46, 50)], "#BA9791")
    p_speak_1 = paint_pts(p_speak_1, [(x, 66) for x in range(45, 51)], "#522941")
    save(p_speak_1, os.path.join(P, "nguyet_speak_1.png"))

    p_speak_2 = paint_pts(
        p_clear,
        [(43, 66), (52, 66), (43, 67), (44, 67), (51, 67), (52, 67), (44, 68), (45, 68), (50, 68), (51, 68)] + [(x, 69) for x in range(46, 50)],
        "#916363",
    )
    p_speak_2 = paint_pts(p_speak_2, [(x, 68) for x in range(46, 50)], "#BA9791")
    p_speak_2 = paint_pts(p_speak_2, [(x, 66) for x in range(44, 52)] + [(x, 67) for x in range(45, 51)], "#522941")
    save(p_speak_2, os.path.join(P, "nguyet_speak_2.png"))

    # biểu cảm 01–06 của nhóm vẽ: 01–03 cắt nguyên bản 96×96; 04–06 thu Nearest từ 106×106 tại (37, 30) cho đồng đều kích thước mặt
    for name in ("01_quiet_observer", "02_knowing_smile", "03_moonlit_oracle", "04_quiet_wonder", "05_playful_wit", "06_tender_empathy"):
        src = load(os.path.join(CH, f"nguyet_expr_{name}_1x.png"))
        if name[:2] in ("01", "02", "03"):
            ex = src[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()
        else:
            sub = src[30:30 + 106, 37:37 + 106]
            ex = np.array(Image.fromarray(sub).resize((PORTRAIT, PORTRAIT), Image.NEAREST))
        save(ex, os.path.join(P, f"nguyet_expr_{name[:2]}.png"))


# ---------- tay chỉ bài ----------
def build_arms(meta):
    """Cánh tay chỉ bài là một phần của sprite Nguyệt trong cảnh (art/nguyet_v2/point_arm.py), dùng chung cho góc mặt
    Nguyệt và góc mặt bàn. Ghi src/lib/armSprites.ts: cỡ sprite, điểm neo đầu ngón, cột đầu ngón của từng hướng."""
    ts = os.path.join(ROOT, "src", "lib", "armSprites.ts")
    body = json.dumps(meta, indent=2, ensure_ascii=False)
    open(ts, "w", encoding="utf-8", newline="\n").write(
        "// Sinh bởi art/nguyet_v2/build_web.py (point_arm.py): cánh tay chỉ bài của Nguyệt trong cảnh, 1 px sprite = 1 px khung.\n"
        "// Mỗi hướng có hai ảnh cùng cỡ w×h: src cho góc mặt Nguyệt, tableSrc cho góc mặt bàn (ống tay áo kéo thẳng tới mép trên).\n"
        "// Góc mặt Nguyệt: góc trên trái ảnh đặt tại (sleeveX, sleeveY) của khung 640×360, sau thân nàng nên đầu ống tay áo tự\n"
        "// khuất dưới áo choàng; ax, ay là đầu ngón trỏ trong ảnh; front (nếu có) là phần tay vẽ trước thân. Góc mặt bàn: tax, tay\n"
        "// là đầu ngón trong tableSrc, đặt ở cột lớp DOM chọn (armRig.want.x), lộ tối đa reach hàng tính từ mép trên màn.\n"
        'export type ArmDir = "left" | "center" | "right";\n'
        f"export const POINT_ARM: {{ w: number; h: number; sleeveX: number; sleeveY: number; clipY: number; dirs: Record<ArmDir, {{ src: string; tableSrc: string; ax: number; ay: number; sx: number; sy: number; tax: number; tay: number; reach: number; front?: string }}> }} = {body};\n"
        "/** Cột đầu ngón của một hướng ở góc mặt Nguyệt (khung 640×360). */\n"
        "export function armTipX(dir: ArmDir) {\n"
        "  const d = POINT_ARM.dirs[dir];\n"
        "  return POINT_ARM.sleeveX + d.ax - d.sx;\n"
        "}\n"
        "/** Hàng đầu ngón ở góc mặt Nguyệt. */\n"
        "export function armFaceTipY(dir: ArmDir) {\n"
        "  const d = POINT_ARM.dirs[dir];\n"
        "  return POINT_ARM.sleeveY + d.ay - d.sy;\n"
        "}\n")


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
    k[..., 3] = np.where(SHADOW_ALPHA, 255, 0)
    fr = meta["keeper"]["forearm_row"]
    left = 320 - k.shape[1] // 2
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
    flames = [[x, 250 - LIP + y] for (x, y) in TABLE_FLAMES]
    k, arm_meta = build_keeper()
    build_portrait()
    build_arms(arm_meta)
    build_owl_icon()
    add_hand_shadow({"keeper": {"forearm_row": FOREARM_ROW}, "lip": LIP})
    meta = {"lip": lip, "keeper": k, "flames": flames, "owl_feet": [120, 86], "owl_feet_sprite": [13, 66], "room_bottom": 360 - ROOM_SHIFT}
    json.dump(meta, open(os.path.join(ROOT, "art", "nguyet_v2", "_meta.json"), "w"), indent=1)
    build_fallback_and_manifest(meta)
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
