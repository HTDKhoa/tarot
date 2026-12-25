"""Dựng asset web từ bộ visual mới của Nguyệt (docs/visual/nguyet-character-concept + nguyet-house-concept).

Nguồn: final_assets_fixed/ (đã vá bằng art/nguyet_fix/fix_assets.py) và các lớp nhà đã tách. Bước này vá thêm lớp nhà
(lỗ, đốm, đèn đá trùng giữa lớp nhà và lớp đất, ghế lơ lửng ở tiền cảnh), lưu bản vá + .aseprite nhiều lớp,
rồi xuất đúng tên và cỡ mà code cảnh đang đọc trong public/assets/.

    python -X utf8 art/nguyet_v2/build_web.py
"""
import csv
import json
import os
import subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # art/: png_lossless
import face_hd
import face_small
import mi_mo
import png_lossless
import point_arm
import table_objects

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


FLOOR_EXT = 110  # sàn nối dài xuống dưới ảnh gốc: bàn có bề ngang thật nên hai bên bàn thấy sàn, màn dọc thấy tới y ~425


def extend_floor(room):
    """Nối sàn gỗ xuống dưới: lặp các hàng sàn cuối của ảnh gốc, tối dần theo bậc (sàn gần khách nằm ngoài ánh nến)."""
    src = room[-34:]
    ext = np.concatenate([src] * (FLOOR_EXT // 34 + 1), 0)[:FLOOR_EXT].copy()
    k = 1 - 0.62 * np.minimum(1, (np.arange(FLOOR_EXT) // 8 + 1) / 9)
    ext[..., :3] = (ext[..., :3] * k[:, None, None]).round().astype(np.uint8)
    return np.concatenate([room, ext], 0)


def build_room(house):
    I = os.path.join(PUB, "interior")
    room = load(os.path.join(HOUSE, "layers_interior", "interior_room_clean_640x360.png"))
    room = move_moon(room)
    save(extend_floor(room), os.path.join(I, "room.png"))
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
# Bàn nhung thêu ánh trăng V2 của nhóm vẽ (tabletop_v2_640x360.png), tách bằng table_objects.py: khăn sạch chỉ còn sách và
# bút, còn ấm trà và hai cây nến thành sprite đứng riêng, mỗi thứ một bản nhìn từ trên (góc mặt bàn) và một bản nhìn ngang
# (góc mặt Nguyệt). Cảnh (TablePlane) nghiêng khăn theo phối cảnh nên ảnh không đệm lề và không vẽ sẵn ánh nến.
LIP = 6                 # số hàng viền gỗ phía trên mép xa (y 250 của khung): cẳng tay Nguyệt tì lên viền gỗ
DOC_ROW = 165           # hàng lặng của bàn (hai cột trăng bên lề trống, cạnh oval thẳng đứng): bản dọc nhân hàng này
DOC_EXTRA = 60
# đáy ngọn lửa vẽ sẵn trên hai cây nến nhìn từ trên (toạ độ bàn 640×360): ngọn lửa động trong cảnh trùm lên đúng chỗ đó
TOP_FLAMES = {"candle_a": (543, 28), "candle_b": (574, 59)}


def build_table():
    T = os.path.join(PUB, "table")
    cloth, tops, faces = table_objects.build()
    save(cloth, os.path.join(T, "tabletop.png"))
    # bản màn dọc: oval kéo dài thành hình viên thuốc, hoa văn không bị cắt
    save(np.concatenate([cloth[:DOC_ROW + 1], np.repeat(cloth[DOC_ROW:DOC_ROW + 1], DOC_EXTRA, 0), cloth[DOC_ROW + 1:]], 0),
         os.path.join(T, "tabletop_doc.png"))
    things = {}
    for k, (u, v) in table_objects.PLACE.items():
        top, tfoot = tops[k]
        face, ffoot, fflame = faces[k]
        save(top, os.path.join(T, f"{k}_top.png"))
        save(face, os.path.join(T, f"{k}_face.png"))
        t = {"u": u, "v": v, "top": {"w": top.shape[1], "h": top.shape[0], "foot": list(tfoot)},
             "face": {"w": face.shape[1], "h": face.shape[0], "foot": list(ffoot)}}
        if fflame:
            fx, fy = TOP_FLAMES[k]
            ox, oy = table_objects.FEET[k]
            t["top"]["flame"] = [fx - ox, fy - oy]           # đáy ngọn lửa so với điểm chân
            t["face"]["flame"] = [fflame[0] - ffoot[0], fflame[1] - ffoot[1] + 1]
        things[k] = t
    save(table_objects.steam(), os.path.join(T, "steam.png"))
    ts = os.path.join(ROOT, "src", "lib", "tableThings.ts")
    open(ts, "w", encoding="utf-8", newline="\n").write(
        "// Sinh bởi art/nguyet_v2/build_web.py (table_objects.py): đồ vật đứng trên bàn. (u, v) là điểm chân trên khăn (px khăn);\n"
        "// mỗi thứ có bản nhìn từ trên (top) và bản nhìn ngang (face), foot là điểm chân trong ảnh, flame là đáy ngọn lửa so với chân.\n"
        "export interface ThingArt { w: number; h: number; foot: number[]; flame?: number[] }\n"
        "export const TABLE_THINGS: Record<\"teapot\" | \"candle_a\" | \"candle_b\", { u: number; v: number; top: ThingArt; face: ThingArt }> = "
        + json.dumps(things, indent=2) + ";\n")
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


def fix_rest_hands(a):
    """Hai bàn tay đan của bản gốc viền bằng những đoạn vàng ô liu, tím mận đứt quãng và vệt sáng xước nên trông gân guốc: theo
    bảng sửa từng điểm ảnh (rest_hand_fixes.csv: x, y, màu cũ, màu mới) về cùng nét với tay chỉ bài. Dây buộc bím tóc đang mang
    màu da (trông như lỗ thủng) thì đổi về vàng."""
    with open(os.path.join(ROOT, "art", "nguyet_v2", "rest_hand_fixes.csv"), encoding="utf-8") as f:
        for x, y, old, new in csv.reader(list(f)[1:]):
            x, y = int(x), int(y)
            if new == "transparent":
                a[y, x] = 0
                continue
            assert tuple(int(v) for v in a[y, x, :3]) == tuple(rgb(old)), (x, y, old, a[y, x])
            a[y, x] = [*rgb(new), 255]
    for x0, x1, y in ((52, 52, 152), (51, 53, 153), (50, 53, 154), (48, 52, 155)):      # vệt sẫm dưới cẳng tay
        a[y, x0:x1 + 1, :3] = rgb("#625678")
    for x0, x1, y in ((63, 67, 75), (64, 66, 76), (66, 68, 90), (65, 68, 91)):
        for x in range(x0, x1 + 1):
            swap = {rgb("#916363"): "#87643A", rgb("#A67D7A"): "#C7A05C"}.get(tuple(int(v) for v in a[y, x, :3]))
            if swap:
                a[y, x, :3] = rgb(swap)


# Nhịp thở của Nguyệt (InteriorScene BREATH): bốn thế (đầu, thân) nhích lên 0 hay 1 px. Ngực nâng trước, đầu theo sau, rồi ngực hạ
# trước, đầu hạ sau; đuôi bím tóc và khuyên trăng bên mũ đi theo đầu nên trễ hơn ngực một nhịp.
POSES = ((0, 0), (0, 1), (1, 1), (1, 0))
NECK = 80                                        # hàng thắt của mũ trùm: trên là đầu, từ đây xuống là thân
SWAY = ((60, 71, 106, 134), (45, 51, 82, 89))    # đuôi bím tóc, khuyên trăng: x0, x1, y0, y1


def up1(a):
    b = a.copy()
    cut = 140                                    # từ cẳng tay trở xuống tì trên bàn, đứng yên
    b[:cut - 1] = a[1:cut]
    return b


def build_keeper():
    """Nguồn: nguyet_seated_keeper_1x.png (160×176, nhóm vẽ chốt). Cẳng tay tì mép bàn, bàn tay đan nằm trên khăn.
    Mặt thu từ chân dung chính diện và sáu biểu cảm của nhóm vẽ về đúng cỡ sprite (face_small.py): mặt chính, chớp mắt,
    hai mức nói, mặt theo cảm xúc (kèm bản chớp mắt). Đầu (keeper_head_*, cắt tới hàng NECK) và thân (keeper_body_0..3, theo
    POSES) là hai lớp, nên mọi mặt dùng chung một nhịp thở; glow mắt trăng khuyết theo từng mặt."""
    C = os.path.join(PUB, "characters")
    raw = load(os.path.join(ROOT, "docs", "visual", "nguyet-character-concept", "final_assets", "nguyet_seated_keeper_1x.png"))
    raw[(raw[..., :3] == rgb("#566B58")).all(-1)] = [*rgb("#625678"), 255]      # ba điểm xanh lá lạc trong bím tóc của bản gốc
    fix_rest_hands(raw)
    face = face_small.frames(raw)
    base = face["idle"]
    W = base.shape[1]

    # bàn tay đặt trên khăn (hàng 156 trở xuống, x 62–108) và cả vùng tay bên phải người xem (tay áo + cẳng tay dáng
    # nghỉ, point_arm.zone_mask): tách ra lớp riêng để đổi tư thế nghỉ <-> chỉ bài mà không cần nhân đôi mọi khung thở /
    # nói / chớp. Vùng tay vắt qua hàng thở nên lỗ khoét và lớp nghỉ đều có bản nhích 1 px đi cùng khung thở.
    hand = np.zeros(base.shape[:2], bool)
    hand[156:, 62:109] = base[156:, 62:109, 3] > 0
    hole, hole_rest, arm_meta = point_arm.build(base, C, save)
    build_point_aseprite(base)
    global SHADOW_ALPHA
    SHADOW_ALPHA = base[..., 3] > 0   # bóng đổ lên khăn tính theo dáng ngồi nghỉ
    body = base.copy()
    body[hand | hole] = 0
    rest = hole_rest.copy()
    rest[hand] = base[hand]
    fill = load(os.path.join(C, "keeper_point_fill.png"))
    # mẩu tay áo tím sót sau đầu ngón khi tay kia đưa đi chỉ bài: theo lớp nghỉ, chỗ ấy lấp lòng áo choàng; móng út vẽ trọn qua mép bàn
    tooth = np.zeros(base.shape[:2], bool)
    for y, x0, x1 in ((144, 100, 103), (145, 99, 104), (146, 99, 102), (147, 99, 100), (148, 100, 100)):
        tooth[y, x0:x1 + 1] = True
    rest[tooth] = base[tooth]
    body[tooth] = 0
    fill[tooth] = [*rgb("#211724"), 255]
    fill = paint_pts(paint_pts(fill, [(88, 156)], "#916363"), [(89, 156), (90, 156)], "#8375AE")
    back, front = build_mirror(body, fill)
    front = paint_pts(front, [(50, 118), (48, 119)], "#87643A")      # viền vàng gấu áo đứt hai điểm ở chỗ nối
    for suffix, f in (("", lambda a: a), ("_up", up1)):
        save(f(back), os.path.join(C, f"keeper_mirror_back{suffix}.png"))
        save(f(front), os.path.join(C, f"keeper_mirror_front{suffix}.png"))
    build_rim(base)
    # gấu tay áo bên trái người xem rủ qua mép bàn (hàng 156-158): rời khỏi thân, theo lớp nghỉ và lớp nền chỉ bài, để lúc
    # nàng chỉ bằng tay phải thì vệt gấu áo cũ không còn nằm trơ trên khăn
    hem = np.zeros(base.shape[:2], bool)
    hem[156:, :62] = base[156:, :62, 3] > 0
    body[hem] = 0
    rest[hem] = base[hem]
    fill[hem] = base[hem]
    save(fill, os.path.join(C, "keeper_point_fill.png"))
    save(rest, os.path.join(C, "keeper_hand_rest.png"))
    save(up1(rest), os.path.join(C, "keeper_hand_rest_up.png"))
    for k, f in face.items():
        save(f[:NECK + 1], os.path.join(C, f"keeper_head_{k}.png"))
    body[:NECK] = 0
    for i, (h, b) in enumerate(POSES):
        out = up1(body) if b else body.copy()
        for x0, x1, y0, y1 in SWAY:
            out[y0 - h:y1 - h, x0:x1] = body[y0:y1, x0:x1]
        save(out, os.path.join(C, f"keeper_body_{i}.png"))
    # mắt trái của nàng (bên phải người xem) có trăng khuyết sáng hai ô: glow đúng hai pixel đó, theo từng mặt
    for c in face_small.CRESCENT:
        save(face_small.glow(base.shape, c), os.path.join(C, "keeper_glow.png" if c == "idle" else f"keeper_glow_expr_{c}.png"))
    eye = [face_small.CRESCENT["idle"], sum(face_small.CRESCENT_ROWS) / 2]
    return {"w": W, "h": KEEPER_H, "forearm_row": FOREARM_ROW, "eye": eye, "mouth": [78, 55]}, arm_meta


MIRROR_FROM = 138     # từ hàng đai lưng trở xuống lấy bản soi gương; phía trên chỉ lấy hai vùng tay áo hai bên
MIRROR_SIDE = 46
MIRROR_TOP = 104      # đủ cao để vạt áo choàng soi gương che hết chóp ống tay áo


def build_mirror(frame, fill):
    """Khi lá nằm bên trái người xem, Nguyệt chỉ bằng tay phải. Thân sprite ngồi cân đối (hai mép áo choàng lệch nhau dưới
    2 px) nên nửa dưới (đai lưng, hai tay áo, cẳng tay nghỉ) lấy bản soi gương của chính nó; đầu, bím tóc và ngực giữ nguyên.
    Trả về (lớp che dưới cánh tay, lớp thân trước cánh tay)."""
    h, w = frame.shape[:2]
    region = np.zeros((h, w), bool)
    region[MIRROR_FROM:] = True
    region[MIRROR_TOP:MIRROR_FROM, :MIRROR_SIDE] = True
    region[MIRROR_TOP:MIRROR_FROM, w - MIRROR_SIDE:] = True
    zone = fill[..., 3] > 0                      # vùng tay áo của cả hai bên, để không sót mảnh tay áo cũ trên nền áo choàng
    region[118:MIRROR_FROM] |= (zone | zone[:, ::-1])[118:MIRROR_FROM]
    front = np.where(region[..., None], frame[:, ::-1], 0).astype(np.uint8)
    # lớp che: lòng áo choàng tối ở vùng tay áo vừa rời đi, và mọi chỗ thân gốc còn thò ra ngoài bản soi gương
    back = np.where(region[..., None], fill[:, ::-1], 0).astype(np.uint8)
    left = region & (frame[..., 3] > 0) & (front[..., 3] == 0) & (back[..., 3] == 0)
    left[156:] = False
    back[left] = [*rgb("#211724"), 255]
    return back, front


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


def portrait_cheek(a, y0):
    """Trăng xăm trên má và nốt ruồi: một kiểu cho mọi mặt (ảnh gốc mỗi biểu cảm vẽ một khác, có mặt đứt nét, có mặt mất hẳn)."""
    a = a.copy()
    box = a[44:52, 60:69]
    box[(box[..., :3] == rgb("#BA9791")).all(-1)] = [*rgb("#A67D7A"), 255]
    a = paint_pts(a, [(64, y0), (66, y0), (63, y0 + 1), (64, y0 + 1), (63, y0 + 2), (64, y0 + 2), *((x, y0 + 3) for x in range(63, 67))], "#BA9791")
    return paint_pts(paint_pts(a, [(65, y0)], "#C7A05C"), [(70, 45 if y0 == 46 else 46)], "#603B45")


def build_portrait():
    """Ô chân dung 96×96 đồng nhất tỉ lệ khuôn mặt ở mọi biểu cảm (idle, blink, speak_0..2, expr_01..06):
    - neo chung từ biểu cảm 02 cắt ở (42, 33) 96×96 nên không có đường ghép hay lệch tỉ lệ khi nói ↔ đổi biểu cảm;
    - chớp mắt lấy hàng mí khép vẽ tay của 03 ghép lên băng mắt của 02;
    - nói mở miệng bầu dục thuôn tròn ngay dưới nếp cười của 02;
    - biểu cảm 04–06 vẽ lớn hơn ~10% trong ảnh gốc 180×180 nên cắt 106×106 từ (37, 30) rồi thu Nearest về 96×96
      để giữ đúng hàng mắt;
    - ngoài bầu dục mặt (mũ trùm, tóc, khuyên tai) mọi biểu cảm lấy nguyên mặt cười chính, nên đổi biểu cảm thì chỉ mặt đổi.
    Hiện ×1 trên desktop (ruột ô 96 px), ×2 trên điện thoại DPR3."""
    P = os.path.join(PUB, "portrait")
    X0, Y0 = 42, 33
    c2 = load(os.path.join(CH, "nguyet_expr_02_knowing_smile_1x.png"))[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()
    c3 = load(os.path.join(CH, "nguyet_expr_03_moonlit_oracle_1x.png"))[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()

    # mặt cười chính (idle): nền biểu cảm 02 + ánh trăng khuyết vàng dịu trong mắt trái của nàng (phía phải người xem)
    crop = paint_pts(mi_mo.nang_chan_dung(c2), [(63, 40), (63, 41)], "#FFF4D6")
    crop = paint_pts(crop, [(64, 39), (64, 42)], "#F3D68B")
    crop = portrait_cheek(crop, 46)
    save(crop, os.path.join(P, "nguyet_idle.png"))

    # ánh mắt: trăng khuyết sáng tại đúng 4 điểm ảnh vừa vẽ để Portrait.tsx nhuộm màu theo tag cảm xúc
    g = np.zeros_like(crop)
    for x, y in [(64, 39), (63, 40), (63, 41), (64, 42)]:
        g[y, x] = (255, 255, 255, 255)
    save(g, os.path.join(P, "nguyet_glow.png"))

    # chớp mắt: ghép dải mí khép vẽ tay của 03 lên đúng băng mắt của mặt cười chính
    low = portrait_cheek(c2, 46)  # mi của ảnh gốc: nền cho mắt khép và cho viền quanh mặt của 03–06
    blink = low.copy()
    blink[34:46, 20:77] = c3[34:46, 20:77]
    blink = face_small.bare_lids(blink, (33, 33), ((22, 32), (60, 72)))
    save(blink, os.path.join(P, "nguyet_blink.png"))

    # nói: giữ khoé cười và má lúm tự nhiên của 02, mở khe môi ấm 1 px (mức 1) -> 2 px thuôn hình hạnh nhân (mức 2)
    save(crop, os.path.join(P, "nguyet_speak_0.png"))
    pt_speak_1 = (
        "bb........................bb",
        "bbb.......b....bb........bb.",
        ".bbbbbbbbbbb...bbbbbbbbbbbb.",
        "..bbbbbbbbbbbbbbbbbbbbbbb...",
        ".....bbbbdkkkkkkdbbbbb......",
        "......bbbbbbbbbbbbbbb.......",
        ".......bbbbbbbb...bbb.......",
        "........bbbbb.....bb........",
        ".........bbbb.bbbbb.........",
        "..........bbbbbbbb..........",
    )
    pt_speak_2 = (
        "bb........................bb",
        ".bb.......b....bb........b..",
        "..bbbbbbbbbb...bbbbbbbbbbb..",
        "...bbbbbbbbbbbbbbbbbbbbb....",
        "....bbbbdkkkkkkkkkkdbbbb....",
        "......bbddkkkkkkkkddbb......",
        ".......bbbbbbbbbbbbbb.......",
        "........bbbbbb...bbbb.......",
        ".........bbbbbbbbbbb........",
        "...........bbbbbbb..........",
    )
    save(face_small.paint_mouth(crop, 34, 63, pt_speak_1), os.path.join(P, "nguyet_speak_1.png"))
    save(face_small.paint_mouth(crop, 34, 63, pt_speak_2), os.path.join(P, "nguyet_speak_2.png"))

    # trăng khuyết vàng trong mắt trái của nàng ở mọi biểu cảm: (cột mũi trăng, hàng mũi trên, hàng mũi dưới)
    crescent = {"01": (63, 39, 42), "02": (64, 39, 42), "04": (63, 39, 43), "05": (63, 40, 43), "06": (63, 40, 43)}
    # chỗ mái tóc của biểu cảm 04–06 (vẽ to hơn) gặp mái tóc của mặt chính, lọn tóc chồng đôi: gỡ từng điểm ảnh theo bảng
    with open(os.path.join(ROOT, "art", "nguyet_v2", "portrait_bangs.csv"), encoding="utf-8") as f:
        bangs = list(csv.reader(f))[1:]
    # biểu cảm 01–06 của nhóm vẽ: 01–03 cắt nguyên bản 96×96; 04–06 thu Nearest từ 106×106 tại (37, 30) cho đồng đều kích thước mặt
    for name in ("01_quiet_observer", "02_knowing_smile", "03_moonlit_oracle", "04_quiet_wonder", "05_playful_wit", "06_tender_empathy"):
        src = load(os.path.join(CH, f"nguyet_expr_{name}_1x.png"))
        if name[:2] in ("01", "02", "03"):
            ex = src[Y0:Y0 + PORTRAIT, X0:X0 + PORTRAIT].copy()
            if name[:2] == "03":
                ex = paint_pts(ex, [(46, 53), (46, 54)], "#A67D7A")
            else:
                ex = mi_mo.nang_chan_dung(ex)
        else:
            sub = src[30:30 + 106, 37:37 + 106]
            ex = np.array(Image.fromarray(sub).resize((PORTRAIT, PORTRAIT), Image.NEAREST))
        yy, xx = np.mgrid[0:PORTRAIT, 0:PORTRAIT]
        own = ((xx - 48.5) / 25.5) ** 2 + ((yy - 50) / 31) ** 2 <= 1
        if name[:2] == "03":
            own[34:46, 20:77] = True              # hàng mi khép dài hơn bầu dục
        ex = np.where(own[..., None], ex, crop if name[:2] in ("01", "02") else low).astype(np.uint8)
        if name[:2] == "03":
            ex = face_small.bare_lids(ex, (33, 33), ((22, 32), (60, 72)))
        ex = portrait_cheek(ex, 46 if name[:2] in ("01", "02", "03") else 47)
        if name[:2] in crescent:
            x, y0, y1 = crescent[name[:2]]
            mid = range(y0 + 1, y1)
            ex = paint_pts(ex, [(x - 1, y0), (x - 1, y1), *((x - 2, y) for y in mid)], "#5B4582")
            ex = paint_pts(ex, [(x, y) for y in mid], "#3A2859")
            ex = paint_pts(ex, [(x, y0), (x, y1)], "#F3D68B")
            ex = paint_pts(ex, [(x - 1, y) for y in mid], "#FFF4D6")
        for f, x, y, old, new in bangs:
            if f == f"nguyet_expr_{name[:2]}.png":
                assert tuple(int(v) for v in ex[int(y), int(x), :3]) == tuple(rgb(old)), (f, x, y, old)
                ex[int(y), int(x), :3] = rgb(new)
        save(ex, os.path.join(P, f"nguyet_expr_{name[:2]}.png"))


# ---------- tay chỉ bài ----------
def build_arms(meta):
    """Cánh tay chỉ bài là một phần của sprite Nguyệt trong cảnh (art/nguyet_v2/point_arm.py), dùng chung cho góc mặt
    Nguyệt và góc mặt bàn. Ghi src/lib/armSprites.ts: cỡ sprite, điểm neo đầu ngón, cột đầu ngón của từng hướng."""
    ts = os.path.join(ROOT, "src", "lib", "armSprites.ts")
    body = json.dumps(meta, indent=2, ensure_ascii=False)
    open(ts, "w", encoding="utf-8", newline="\n").write(
        "// Sinh bởi art/nguyet_v2/build_web.py (point_arm.py): cánh tay chỉ bài của Nguyệt trong cảnh, 1 px sprite = 1 px khung.\n"
        "// Mỗi hướng có hai ảnh: src (w×h) cho góc mặt Nguyệt, tableSrc (tw×th, lớn gấp 1,5) cho góc mặt bàn (ống tay áo kéo thẳng\n"
        "// tới mép trên). Lá nằm bên trái người xem thì cảnh soi gương cả cánh tay: nàng chỉ bằng tay phải.\n"
        "// Góc mặt Nguyệt: góc trên trái ảnh đặt tại (sleeveX, sleeveY) của khung 640×360, sau thân nàng nên đầu ống tay áo tự\n"
        "// khuất dưới áo choàng; ax, ay là đầu ngón trỏ trong ảnh; front (nếu có) là phần tay vẽ trước thân. Góc mặt bàn: tax, tay\n"
        "// là đầu ngón trong tableSrc, đặt ở cột lớp DOM chọn (armRig.want.x), lộ tối đa reach hàng tính từ mép trên màn.\n"
        'export type ArmDir = "left" | "center" | "right";\n'
        f"export const POINT_ARM: {{ w: number; h: number; tw: number; th: number; sleeveX: number; sleeveY: number; clipY: number; dirs: Record<ArmDir, {{ src: string; tableSrc: string; ax: number; ay: number; sx: number; sy: number; tax: number; tay: number; reach: number; front?: string }}> }} = {body};\n"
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
                               "keeper_top_left": [320 - meta["keeper"]["w"] // 2, 250 - meta["keeper"]["forearm_row"]], "owl_feet_in_keeper": meta["owl_feet"]}
    json.dump(m, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


def build_rim(base):
    """Viền sáng 1 px trên dáng Nguyệt (hai lớp phát sáng, cảnh cho lớp ấm lay theo nến): ấm ở mép phải người xem vì hai cây
    nến đứng bên đó, lạnh ở đỉnh mũ và mép trái vì trăng ngoài cửa sổ. Chỉ lấy dáng ngoài, không đụng nét vẽ bên trong."""
    a = base[..., 3] > 0
    h, w = a.shape
    pad = np.pad(a, 1)
    right_open, left_open, up_open = ~pad[1:-1, 2:], ~pad[1:-1, :-2], ~pad[:-2, 1:-1]
    yy, xx = np.mgrid[0:h, 0:w]
    warm = a & right_open & (xx > 90) & (yy > 14) & (yy < 156)
    cool = a & ~warm & (left_open | up_open) & (yy < 150) & (xx < 104)
    C = os.path.join(PUB, "characters")
    for name, m, k in (("warm", warm, np.clip((yy - 14) / 90, 0.25, 1)), ("cool", cool, np.clip((150 - yy) / 110, 0.15, 1))):
        out = np.zeros((h, w, 4), np.uint8)
        steps = np.ceil(k * 4) / 4          # bốn bậc sáng, không chuyển màu mượt
        out[..., :3] = (steps[..., None] * 255).astype(np.uint8)
        out[..., 3] = np.where(m, 255, 0)
        out[~m] = 0
        for i, (hd, bd) in enumerate(POSES):
            p = up1(out) if bd else out.copy()
            p[:NECK] = (up1(out) if hd else out)[:NECK]
            save(p, os.path.join(C, f"keeper_rim_{name}_{i}.png"))


def build_hand_shadow():
    """Bóng hai cánh tay nghỉ đổ xuống khăn: dáng tay lệch (1, 2) px, chỉ từ mép xa của bàn trở xuống. Lớp riêng (không vẽ
    vào khăn) vì khăn nghiêng theo góc máy, và khi nàng đưa tay chỉ bài thì bóng này phải đi mất."""
    sh = np.zeros((KEEPER_H, SHADOW_ALPHA.shape[1], 4), np.uint8)
    m = np.zeros(SHADOW_ALPHA.shape, bool)
    m[2:, 1:] = SHADOW_ALPHA[:-2, :-1]
    m[:FOREARM_ROW - 2] = False
    sh[m] = [*rgb("#0b0408"), 255]
    save(sh, os.path.join(PUB, "characters", "keeper_hand_shadow.png"))


def build_owl_icon():
    """Icon Bấc cho sổ, trang lá bài, nhật ký: cắt đầu và ngực (40×34) từ khung nghỉ, hiện ×1 (không bóp méo sprite 40×84)."""
    o = load(os.path.join(PUB, "characters", "owl_idle_0.png"))
    save(o[0:34], os.path.join(PUB, "characters", "owl_icon.png"))


def main():
    house = fix_house_layers()
    build_forest(house)
    build_room(house)
    lip = build_table()
    k, arm_meta = build_keeper()
    face_hd.build()  # lớp mặt giữ điểm ảnh concept, chồng lên mặt sprite khi bộ đệm đủ dày (InteriorScene)
    build_portrait()
    build_arms(arm_meta)
    build_owl_icon()
    build_hand_shadow()
    meta = {"lip": lip, "keeper": k, "owl_feet": [120, 86], "owl_feet_sprite": [13, 66], "room_bottom": 360 - ROOM_SHIFT}
    json.dump(meta, open(os.path.join(ROOT, "art", "nguyet_v2", "_meta.json"), "w"), indent=1)
    build_fallback_and_manifest(meta)
    # cuối cùng nén lại mọi PNG trong public/ (kể cả ảnh point_arm, owl_copy ghi thẳng vào), không đổi điểm ảnh nào
    png_lossless.shrink_dir(PUB)
    print(json.dumps(meta))


if __name__ == "__main__":
    # từ 2026-12-23 cảnh trong nhà dựng từ Blender (art/blender/canh); chạy lại bản này sẽ ghi đè room.png, mặt bàn, ảnh tĩnh bằng bản cũ
    if "--cu" not in sys.argv:
        sys.exit("Bộ dựng cũ. Cảnh hiện tại: art/blender/canh/ve_phong.py, ve_vat.py và art/nguyet_v2/vao_phong.py. Muốn chạy bản cũ thì thêm --cu.")
    main()
