"""Tư thế chỉ bài của Nguyệt ngồi (sprite 160×176): tay trái của nàng (bên phải người xem) rời thế đan, cả cánh tay
(ống tay áo + cẳng tay + bàn tay) vươn ra từ dưới mép áo choàng theo MỘT trục thẳng, ngón trỏ chỉ xuống khăn.

Vì sao phải thay cả tay áo: tay áo của sprite ngồi vẽ cho dáng nghỉ, miệng tay áo mở sang trái (cẳng tay nằm ngang trước
bụng). Gắn một cẳng tay chĩa xuống vào chính tay áo ấy thì chỗ cổ tay áo gập 90 độ, trông như tay gãy. Nên khi chỉ bài,
tay áo dáng nghỉ biến mất cùng cẳng tay nghỉ, và cánh tay mới mang theo ống tay áo của chính nó.

Cách ghép trong cảnh (InteriorScene.tsx), mọi lớp cùng thang 1 px sprite = 1 px khung:
  - keeper_*.png: mọi khung đều khoét sẵn "vùng tay trái" (khe tối giữa thân và tay, tay áo, cẳng tay; giới hạn phải là
    viền vàng mép áo choàng) và bàn tay đan.
  - keeper_hand_rest.png / keeper_hand_rest_up.png: phần đã khoét, phủ lên khi nghỉ (hình y như sprite gốc); bản _up đi
    cùng khung thở nhích 1 px.
  - keeper_point_fill.png: nền của vùng tay khi chỉ bài (lòng áo choàng tối), nằm SAU cánh tay.
  - keeper_point_{left,center,right}.png: cánh tay chép từ ảnh tham chiếu (arm_copy.py), nằm sau sprite Nguyệt nên đầu
    trên của ống tay áo tự khuất dưới mép áo choàng, kể cả khi áo nhích theo nhịp thở.

Chạy riêng để soi:  python -X utf8 art/nguyet_v2/point_arm.py <thư mục ra>
"""
import os
import numpy as np

PAL = {
    "i": "#87643A", "h": "#482F2C", "b": "#522941", "l": "#916363",   # các màu của viền vàng mép áo choàng
    "g": "#211724", "j": "#2C2130", "a": "#3B3040",                   # lòng áo choàng
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


DARK = {rgb(PAL[k]) for k in "gja"}
TRIM = {rgb(PAL[k]) for k in "ihbl"}
BREATH_CUT = 140     # khung thở nhích các hàng phía trên hàng này lên 1 px (build_web.up1)
TABLE_ROW = 156      # mép xa của bàn trong sprite ngồi

# ---------- vùng tay trái ở dáng nghỉ: phần sprite gốc phải nhường chỗ khi cánh tay vươn ra ----------
ZONE_ROWS = (118, 159)
# hàng 144 trở xuống: mép trái của cẳng tay nghỉ (giáp các ngón của bàn tay kia); các hàng trên: tính từ pixel tối đầu
# tiên của khe giữa thân và tay
FOREARM_LEFT = {144: 107, 145: 105, 146: 103, 147: 101, 148: 101, 149: 100, 150: 98, 151: 98, 152: 98, 153: 99, 154: 100,
                155: 99, 156: 108, 157: 108, 158: 108}
HEM_RIGHT = 140      # hàng 156-158 (gấu tay áo rủ qua mép bàn): tới hết cột này


def trim_x(base, y):
    """Cột đầu tiên của viền vàng mép áo choàng ở hàng y."""
    for x in range(108 if y < 144 else 125, 150):
        if base[y, x, 3] and tuple(int(v) for v in base[y, x, :3]) in TRIM:
            return x
    return None


def zone_mask(base):
    m = np.zeros(base.shape[:2], bool)
    for y in range(*ZONE_ROWS):
        right = trim_x(base, y) if y < TABLE_ROW else HEM_RIGHT
        left = FOREARM_LEFT.get(y)
        if left is None:
            left = next((x for x in range(100, 125) if base[y, x, 3] and tuple(int(v) for v in base[y, x, :3]) in DARK), None)
        if left is not None and right is not None:
            m[y, left:right] = base[y, left:right, 3] > 0
    return m


def split_keeper(base):
    """Trả về (mask vùng tay, lớp nghỉ = pixel gốc trong vùng tay, lớp nền khi chỉ bài)."""
    m = zone_mask(base)
    rest = np.zeros_like(base)
    rest[m] = base[m]
    # nền: lòng áo choàng tối. Phủ rộng hơn vùng tay 1 px về phía trên vì ở khung thở lỗ khoét nhích lên theo thân;
    # dưới mép bàn để trống cho khăn hiện ra.
    cover = m.copy()
    cover[:BREATH_CUT - 1] |= m[1:BREATH_CUT]
    fill = np.zeros_like(base)
    for y, x in zip(*np.nonzero(cover)):
        if y >= TABLE_ROW:
            continue
        c = tuple(int(v) for v in base[y, x, :3])
        if not (m[y, x] and c in DARK):
            c = rgb(PAL["j"]) if (x * 7 + y * 13) % 17 == 0 else rgb(PAL["g"])   # vài điểm nhiễu, không phẳng lì
        fill[y, x, :3] = c
        fill[y, x, 3] = 255
    return m, rest, fill


# ---------- cánh tay chỉ: tái cấu trúc ống tay áo liền vai từ `arm_v3/` ----------
# Giữ nguyên bàn tay trái + cẳng tay + gấu tay áo loe sắc nét của `arm_v3/`, chỉ chỉnh lại góc nghiêng tự nhiên
# và may nối ống tay áo xếp ly trên bám khít khe vai áo choàng vàng -> gấu tay áo (không hở hốc đen, không gãy khuỷu).
import scipy.ndimage as nd
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ARMS = os.path.join(HERE, "arm_v3")
DIRS = ("left", "center", "right")

CW, CH = 104, 96                # khung chung rộng rãi chứa trọn cả 3 hướng không cắt ngón
ORIGIN_FACE = (74, 118)         # gốc (0, 0) của canvas tay góc mặt trong toạ độ keeper 160×176
REACH = {"left": 74, "center": 76, "right": 74}

# Bảng màu khoá 14 sắc của bộ tay arm_v3 + áo choàng
ARM_PAL = np.array([
    [0xA6, 0xA3, 0xB5], [0x82, 0x7D, 0x97], [0x71, 0x66, 0x97], [0x62, 0x56, 0x78], [0x3A, 0x28, 0x59],
    [0xBA, 0x97, 0x91], [0xA6, 0x7D, 0x7A], [0x91, 0x63, 0x63], [0x48, 0x2F, 0x2C], [0x52, 0x29, 0x41],
    [0xC7, 0xA0, 0x5C], [0x87, 0x64, 0x3A], [0x3B, 0x30, 0x40], [0x2C, 0x21, 0x30],
], dtype=np.float32)

C_HI  = rgb("#A6A3B5")
C_MID = rgb("#827D97")
C_SHD = rgb("#716697")
C_RIM = rgb("#625678")


def _snap_arm_pal(rgb_arr, alpha_bin):
    h, w, _ = rgb_arr.shape
    flat = rgb_arr.reshape(-1, 3).astype(np.float32)
    weights = np.array([2.2, 4.0, 3.0], dtype=np.float32)
    diff = flat[:, None, :] - ARM_PAL[None, :, :]
    idx = np.argmin(np.sum((diff ** 2) * weights[None, None, :], axis=2), axis=1)
    out = ARM_PAL[idx].reshape(h, w, 3).astype(np.uint8)
    out[alpha_bin == 0] = 0
    return out


def _remove_speckles(a_bin):
    pad = np.pad(a_bin > 0, 1, mode="constant", constant_values=False)
    neigh = (
        pad[:-2, 1:-1].astype(np.int32)
        + pad[2:, 1:-1].astype(np.int32)
        + pad[1:-1, :-2].astype(np.int32)
        + pad[1:-1, 2:].astype(np.int32)
    )
    out = a_bin.copy()
    out[(out > 0) & (neigh == 0)] = 0
    return out


def _load_lower_arm(name, rotate_deg=0.0):
    """Lấy phần gấu tay áo loe + cẳng tay + bàn tay từ arm_v3 (bỏ đoạn ống trên bị cong/dẹt) và xoay nhẹ nếu cần."""
    raw = np.array(Image.open(os.path.join(ARMS, f"arm_point_{name}.png")).convert("RGBA"))
    cut_y = 33 if name == "center" else 27
    raw[:cut_y] = 0
    # Đổ lại thành mảnh liên thông lớn nhất
    a = raw[..., 3] > 0
    lab, n = nd.label(a, structure=np.ones((3, 3)))
    sizes = nd.sum(a, lab, range(1, n + 1))
    raw[lab != (int(np.argmax(sizes)) + 1)] = 0

    if abs(rotate_deg) > 0.1:
        pad = 24
        big = np.zeros((raw.shape[0] + pad * 2, raw.shape[1] + pad * 2, 4), np.uint8)
        big[pad:pad + raw.shape[0], pad:pad + raw.shape[1]] = raw
        im = Image.fromarray(big, mode="RGBA")
        w4, h4 = im.width * 4, im.height * 4
        im4 = im.resize((w4, h4), Image.Resampling.NEAREST)
        ys, xs = np.where(big[..., 3] > 0)
        top_y = int(ys.min())
        cx = float(xs[ys <= top_y + 10].mean()) * 4.0
        cy = (top_y + 6.0) * 4.0
        rot4 = im4.rotate(rotate_deg, resample=Image.Resampling.BICUBIC, center=(cx, cy))
        down = rot4.resize((im.width, im.height), Image.Resampling.LANCZOS)
        arr = np.array(down)
        a_bin = _remove_speckles(np.where(arr[..., 3] >= 135, 255, 0).astype(np.uint8))
        rgb_snap = _snap_arm_pal(arr[..., :3], a_bin)
        res = np.dstack([rgb_snap, a_bin])
        # Cắt bỏ lề trống dư thừa
        ry, rx = np.where(res[..., 3] > 0)
        res = res[ry.min():ry.max() + 1, rx.min():rx.max() + 1]
    else:
        ry, rx = np.where(raw[..., 3] > 0)
        res = raw[ry.min():ry.max() + 1, rx.min():rx.max() + 1]

    # Đo tâm gấu trên (y=0..8) và đầu ngón tay trỏ (hàng đáy)
    ys, xs = np.where(res[..., 3] > 0)
    cuff_cx = float(xs[ys <= 6].mean())
    row_ref = 5 if (ys == 5).any() else int(ys.min())
    cuff_top_span = (int(xs[ys == row_ref].min()), int(xs[ys == row_ref].max()))
    tip_y = int(ys.max())
    tip_x = int(round(float(xs[ys == tip_y].mean())))
    return res, cuff_cx, cuff_top_span, (tip_x, tip_y)


def _fill_pleated_sleeve(canvas, row_bounds, y_top, y_bot, cloak_rim_x_fn=None, fold_shift=0.0, creases=(0.24, 0.54, 0.80)):
    """Vẽ vải tay áo xếp ly mềm mại nối từ vai áo choàng xuống gấu tay áo (giữ bảng màu 4 sắc bạc)."""
    import math
    span_y = max(1, y_bot - y_top)
    c1_pos, c2_pos, c3_pos = creases
    for y in range(y_top, y_bot + 1):
        if y < 0 or y >= canvas.shape[0]:
            continue
        x0, x1 = row_bounds(y)
        if x1 <= x0 + 1:
            continue
        t = (y - y_top) / span_y
        w = x1 - x0 + 1
        rim_x = cloak_rim_x_fn(y) if cloak_rim_x_fn is not None else None
        for x in range(x0, x1 + 1):
            if x < 0 or x >= canvas.shape[1]:
                continue
            u = (x - x0) / max(1, w - 1)
            drift = fold_shift * (1.0 - t)
            ripple = math.sin(t * 5.2 + u * 3.8)
            # Nếp gấp dọc mềm mại hội tụ mượt xuống gấu tay áo
            c1 = abs(u - (c1_pos + drift * 0.35 + 0.022 * ripple))
            c2 = abs(u - (c2_pos + drift * 0.20 - 0.020 * ripple))
            c3 = abs(u - (c3_pos + drift * 0.10 + 0.018 * ripple))
            min_c = min(c1, c2, c3)
            if x == x0 or x == x1:
                col = C_RIM
            elif u < 0.09:
                col = C_SHD
            elif min_c < 0.052 and (t > 0.10 or w >= 8):
                col = C_SHD
            elif u > 0.89:
                col = C_MID if x < x1 - 1 else C_SHD
            elif min_c > 0.10 and u > 0.18:
                col = C_HI if (u > 0.32 or ripple > -0.15) else C_MID
            else:
                col = C_MID

            # Đổ bóng mềm chuyển bậc tự nhiên dưới mép áo choàng (dùng dither nhẹ tránh ngấn ngang)
            if rim_x is not None and x != x0 and x != x1:
                d_rim = rim_x - x
                shade_lvl = max(0.0, (0.24 - t) / 0.24) + max(0.0, (2.2 - d_rim) / 2.2) * 0.65
                bayer = ((x & 1) ^ (y & 1)) * 0.16
                if shade_lvl > 0.95 + bayer:
                    col = C_RIM
                elif shade_lvl > 0.58 + bayer:
                    col = C_SHD if col != C_RIM else C_RIM
                elif shade_lvl > 0.28 + bayer and col == C_HI:
                    col = C_MID

            canvas[y, x] = (*col, 255)


REFINED = os.path.join(HERE, "arm_refined")


def _build_face_arm(name, base):
    """Tạo tay chỉ góc mặt Nguyệt (104×96 tại ORIGIN_FACE). Ưu tiên bản tinh chỉnh từ Aseprite trong arm_refined/."""
    refined_path = os.path.join(REFINED, f"face_{name}.png")
    if os.path.exists(refined_path):
        canvas = np.array(Image.open(refined_path).convert("RGBA"))
        ys, xs = np.where(canvas[..., 3] > 0)
        ax = int(round(float(xs[ys == ys.max()].mean())))
        ay = int(ys.max())
        return canvas, ax, ay

    rot = {"left": 6.0, "center": 0.0, "right": -15.0}[name]
    lower, cuff_cx, (c_x0, c_x1), (ltip_x, ltip_y) = _load_lower_arm(name, rot)

    cuff_target_k = {
        "left":   (123, 145),
        "center": (123, 148),
        "right":  (122, 137),
    }[name]
    lx_in_k = int(round(cuff_target_k[0] - cuff_cx))
    ly_in_k = int(round(cuff_target_k[1] - 5))

    lx = lx_in_k - ORIGIN_FACE[0]
    ly = ly_in_k - ORIGIN_FACE[1]

    cuff_k_x0 = lx_in_k + c_x0
    cuff_k_x1 = lx_in_k + c_x1
    ys_l, xs_l = np.where(lower[..., 3] > 0)
    if name == "right":
        join_r = 7 if (ys_l == 7).any() else 5
        cuff_k_x0 = lx_in_k + int(xs_l[ys_l == join_r].min())
        cuff_k_x1 = lx_in_k + int(xs_l[ys_l == join_r].max())
        y_top_k, y_bot_k = 119, ly_in_k + join_r + 2
    elif name == "left":
        join_r = 5 if (ys_l == 5).any() else int(ys_l.min())
        cuff_k_x0 = lx_in_k + int(xs_l[ys_l == join_r].min())
        cuff_k_x1 = lx_in_k + int(xs_l[ys_l == join_r].max())
        y_top_k, y_bot_k = 119, ly_in_k + join_r + 4
    else:
        y_top_k, y_bot_k = 119, ly_in_k + 6

    canvas = np.zeros((CH, CW, 4), np.uint8)

    def cloak_tx(ky):
        t_val = trim_x(base, min(TABLE_ROW - 1, max(118, ky)))
        return t_val if t_val is not None else 139

    def cloak_outer_x(ky):
        row = base[min(TABLE_ROW - 1, max(118, ky)), :, 3] > 0
        return int(np.where(row)[0].max()) if row.any() else 142

    def bounds(y):
        ky = y + ORIGIN_FACE[1]
        t = max(0.0, min(1.0, (ky - y_top_k) / max(1, y_bot_k - y_top_k)))
        tx = cloak_tx(ky)
        ox = cloak_outer_x(ky)
        # Bám khe tối bên thân áo trắng (x≈113 ở vai trên) và trượt gọn xuống mép trái gấu tay áo
        sx0 = 113.5 if ky < 128 else (112.0 if ky < 136 else 110.5)
        sx1 = float(tx + 2)
        if name == "center" and ky > 136:
            u_c = min(1.0, (ky - 136) / max(1, y_bot_k - 136))
            x1_k = (1.0 - u_c) * sx1 + u_c * cuff_k_x1
        elif name == "left" and ky > 136:
            u_l = min(1.0, (ky - 136) / max(1, y_bot_k - 136))
            x1_k = (1.0 - u_l) * sx1 + u_l * max(float(cuff_k_x1), 137.0)
        else:
            x1_k = (1.0 - t) * sx1 + t * cuff_k_x1

        x0_k = (1.0 - t) * sx0 + t * cuff_k_x0
        if ky < 126:
            x0_k = min(x0_k, float(tx - 3))
            x1_k = max(x1_k, float(tx + 1))
        # Tuyệt đối không tràn ra ngoài đường viền áo choàng lưng ở góc phải trên
        x1_k = min(x1_k, float(tx + 2), float(ox - 2))

        return int(round(x0_k)) - ORIGIN_FACE[0], int(round(x1_k)) - ORIGIN_FACE[0]

    def rim_x_canvas(y):
        ky = y + ORIGIN_FACE[1]
        return cloak_tx(ky) - ORIGIN_FACE[0]

    fold_cfg = {
        "left":   (-0.08, (0.21, 0.56, 0.79)),
        "center": ( 0.00, (0.19, 0.45, 0.72)),
        "right":  ( 0.09, (0.25, 0.52, 0.82)),
    }[name]
    _fill_pleated_sleeve(
        canvas,
        bounds,
        y_top_k - ORIGIN_FACE[1],
        y_bot_k - ORIGIN_FACE[1],
        cloak_rim_x_fn=rim_x_canvas,
        fold_shift=fold_cfg[0],
        creases=fold_cfg[1],
    )

    for j in range(lower.shape[0]):
        for i in range(lower.shape[1]):
            if lower[j, i, 3] and 0 <= ly + j < CH and 0 <= lx + i < CW:
                canvas[ly + j, lx + i] = lower[j, i]

    ax, ay = lx + ltip_x, ly + ltip_y
    return canvas, ax, ay


def _build_table_arm(name):
    """Tạo tay chỉ góc mặt bàn (104×96): dùng phần cẳng tay đã tinh chỉnh từ Aseprite + nối ống tay áo xếp ly lên y=0."""
    refined_path = os.path.join(REFINED, f"face_{name}.png")
    if os.path.exists(refined_path):
        sub = np.array(Image.open(refined_path).convert("RGBA"))
        cut_ky = {"left": 143, "center": 144, "right": 138}[name]
        sub[:cut_ky - ORIGIN_FACE[1]] = 0
        ry, rx = np.where(sub[..., 3] > 0)
        lower = sub[ry.min():ry.max() + 1, rx.min():rx.max() + 1]
        ys, xs = np.where(lower[..., 3] > 0)
        cuff_cx = float(xs[ys <= 6].mean())
        row_ref = 3 if (ys == 3).any() else int(ys.min())
        c_x0, c_x1 = int(xs[ys == row_ref].min()), int(xs[ys == row_ref].max())
        ltip_y = int(ys.max())
        ltip_x = int(round(float(xs[ys == ltip_y].mean())))
    else:
        rot = {"left": 6.0, "center": 0.0, "right": -15.0}[name]
        lower, cuff_cx, (c_x0, c_x1), (ltip_x, ltip_y) = _load_lower_arm(name, rot)
        ys, xs = np.where(lower[..., 3] > 0)

    ty = 93 if name == "center" else 90
    tx = 22 if name == "left" else 82 if name == "right" else 52
    lx = tx - ltip_x
    ly = ty - ltip_y
    # Tìm trục cẳng tay từ gấu tay tới đầu ngón để kéo ống tay áo thẳng tắp lên y=0
    top_x_local = float(xs[ys <= 6].mean())
    bot_x_local = float(ltip_x)
    dx_per_y = (top_x_local - bot_x_local) / max(1.0, float(ltip_y - 3))

    canvas = np.zeros((CH, CW, 4), np.uint8)
    cuff_k_x0 = lx + c_x0
    cuff_k_x1 = lx + c_x1
    cuff_y = ly + 6

    def t_bounds(y):
        dy = cuff_y - y
        shift = dy * dx_per_y
        # Thon nhẹ 1.5px lên phía trên vai cho tự nhiên
        shrink = min(2.0, dy * 0.04)
        return int(round(cuff_k_x0 + shift + shrink)), int(round(cuff_k_x1 + shift - shrink))

    creases = {
        "left":   (0.21, 0.56, 0.79),
        "center": (0.19, 0.45, 0.72),
        "right":  (0.25, 0.52, 0.82),
    }[name]
    _fill_pleated_sleeve(canvas, t_bounds, 0, cuff_y, creases=creases)
    for j in range(lower.shape[0]):
        for i in range(lower.shape[1]):
            if lower[j, i, 3] and 0 <= ly + j < CH and 0 <= lx + i < CW:
                canvas[ly + j, lx + i] = lower[j, i]

    return canvas, tx, ty


def _face_front_arm(name, base, face_arm):
    """Chỉ cho hướng `right` nếu có phần da/móng vượt sang phải viền vàng áo choàng (x >= 138, y >= 145) thì vẽ trước thân."""
    if name != "right":
        return None
    skin_set = {rgb("#BA9791"), rgb("#A67D7A"), rgb("#916363"), rgb("#482F2C"), rgb("#522941"), rgb("#C7A05C"), rgb("#87643A")}
    out = np.zeros_like(face_arm)
    for j in range(face_arm.shape[0]):
        ky = ORIGIN_FACE[1] + j
        if ky < 146:
            continue
        tx = trim_x(base, min(TABLE_ROW - 1, ky)) or 139
        for i in range(face_arm.shape[1]):
            kx = ORIGIN_FACE[0] + i
            if face_arm[j, i, 3] and kx >= tx and tuple(int(v) for v in face_arm[j, i, :3]) in skin_set:
                out[j, i] = face_arm[j, i]
    if not (out[..., 3] > 0).any():
        return None
    return out


def arm_sprite(name, base=None):
    if base is None:
        return np.array(Image.open(os.path.join(ARMS, f"arm_point_{name}.png")).convert("RGBA"))
    a, _, _ = _build_face_arm(name, base)
    return a


def face_tip(name, base=None):
    """Đầu ngón (toạ độ sprite ngồi) ở góc mặt Nguyệt."""
    if base is None:
        return (120, 190)
    _, ax, ay = _build_face_arm(name, base)
    return ORIGIN_FACE[0] + ax, ORIGIN_FACE[1] + ay


def paste_arm(canvas, arm, anchor, tip_xy):
    """Dán cánh tay lên canvas RGBA sao cho điểm neo trùng tip_xy (dùng cho ảnh soi)."""
    ax, ay = anchor
    x0, y0 = int(round(tip_xy[0] - ax)), int(round(tip_xy[1] - ay))
    for j in range(arm.shape[0]):
        for i in range(arm.shape[1]):
            if arm[j, i, 3] and 0 <= y0 + j < canvas.shape[0] and 0 <= x0 + i < canvas.shape[1]:
                canvas[y0 + j, x0 + i] = arm[j, i]


def build(base, out_dir, save):
    """Xuất lớp nền vùng tay, bộ tay góc mặt và bộ tay góc bàn vào out_dir; trả về (mask vùng tay, lớp nghỉ, metadata)."""
    m, rest, fill = split_keeper(base)
    save(fill, os.path.join(out_dir, "keeper_point_fill.png"))
    kx, ky = 320 - base.shape[1] // 2, 250 - TABLE_ROW
    dirs = {}
    for name in DIRS:
        f_arm, ax, ay = _build_face_arm(name, base)
        t_arm, tax, tay = _build_table_arm(name)
        save(f_arm, os.path.join(out_dir, f"keeper_point_{name}.png"))
        save(t_arm, os.path.join(out_dir, f"keeper_table_{name}.png"))
        entry = {
            "src": f"/assets/characters/keeper_point_{name}.png",
            "tableSrc": f"/assets/characters/keeper_table_{name}.png",
            "ax": int(ax), "ay": int(ay), "sx": 0, "sy": 0,
            "tax": int(tax), "tay": int(tay), "reach": REACH[name],
        }
        fr = _face_front_arm(name, base, f_arm)
        if fr is not None:
            save(fr, os.path.join(out_dir, f"keeper_point_{name}_front.png"))
            entry["front"] = f"/assets/characters/keeper_point_{name}_front.png"
        dirs[name] = entry
    meta = {"w": CW, "h": CH, "sleeveX": kx + ORIGIN_FACE[0], "sleeveY": ky + ORIGIN_FACE[1], "clipY": ky, "dirs": dirs}
    return m, rest, meta


def aseprite_layers(base):
    """Các lớp (dưới lên trên) trên canvas 160×250 để lưu art/aseprite/nguyet_v2/nguyet_seated_point.aseprite."""
    m, rest, fill = split_keeper(base)
    hgt = 250

    def canvas(a=None):
        c = np.zeros((hgt, base.shape[1], 4), np.uint8)
        if a is not None:
            c[:a.shape[0]] = a
        return c

    body = base.copy()
    hand = np.zeros(base.shape[:2], bool)
    hand[TABLE_ROW:, 62:109] = base[TABLE_ROW:, 62:109, 3] > 0
    body[m | hand] = 0
    rest_full = rest.copy()
    rest_full[hand] = base[hand]
    layers = [("1 nền vùng tay", canvas(fill))]
    for label, name in (("phải (ẩn)", "right"), ("giữa (ẩn)", "center"), ("trái", "left")):
        c = canvas()
        f_arm, ax, ay = _build_face_arm(name, base)
        paste_arm(c, f_arm, (ax, ay), (ORIGIN_FACE[0] + ax, ORIGIN_FACE[1] + ay))
        layers.append((f"2 tay chỉ {label}", c))
    layers.append(("3 Nguyệt (khoét vùng tay)", canvas(body)))
    layers.append(("4 tay áo và tay đan lúc nghỉ (ẩn)", canvas(rest_full)))
    return layers


if __name__ == "__main__":
    import sys
    out = sys.argv[1]
    ROOT = os.path.dirname(os.path.dirname(HERE))
    A = os.path.join(ROOT, "public", "assets")
    k0 = np.array(Image.open(os.path.join(A, "characters", "keeper_idle_0.png")).convert("RGBA"))
    hr = np.array(Image.open(os.path.join(A, "characters", "keeper_hand_rest.png")).convert("RGBA"))
    full = k0.copy()
    full[hr[..., 3] > 0] = hr[hr[..., 3] > 0]
    m, rest, fill = split_keeper(full)
    tt = np.array(Image.open(os.path.join(A, "table", "tabletop.png")).convert("RGBA"))
    tiles = []
    for name in DIRS:
        c = np.zeros((176 + 80, 160, 4), np.uint8)
        c[..., :3] = (20, 12, 22)
        c[..., 3] = 255
        ox = (tt.shape[1] - 640) // 2 + 240
        c[150:, :] = tt[:106, ox:ox + 160]   # mép xa (hàng 6 của ảnh bàn) trùng hàng 156
        sel = fill[..., 3] > 0
        c[:176][sel] = fill[sel]
        f_arm, ax, ay = _build_face_arm(name, full)
        paste_arm(c, f_arm, (ax, ay), (ORIGIN_FACE[0] + ax, ORIGIN_FACE[1] + ay))
        body = k0.copy()
        body[m] = 0
        body[hr[..., 3] > 0] = 0
        sel = body[..., 3] > 0
        c[:176][sel] = body[sel]
        fr = _face_front_arm(name, full, f_arm)
        if fr is not None:
            paste_arm(c, fr, (ax, ay), (ORIGIN_FACE[0] + ax, ORIGIN_FACE[1] + ay))
        tiles.append(Image.fromarray(c).crop((20, 60, 160, 230)))
    sheet = Image.new("RGBA", (140 * 3, 170), (0, 0, 0, 255))
    for i, t in enumerate(tiles):
        sheet.paste(t, (i * 140, 0))
    sheet.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(os.path.join(out, "point_sheet.png"))

    t_sheet = Image.new("RGBA", (120 * 3, 96 * 2), (26, 16, 28, 255))
    for r_idx, reach in enumerate((48, 68)):
        for c_idx, name in enumerate(DIRS):
            tile = np.zeros((96, 120, 4), np.uint8)
            tile[..., :3] = (26, 16, 28)
            tile[..., 3] = 255
            t_arm, tax, tay = _build_table_arm(name)
            paste_arm(tile, t_arm, (tax, tay), (60, reach))
            t_sheet.paste(Image.fromarray(tile), (c_idx * 120, r_idx * 96))
    t_sheet.resize((t_sheet.width * 3, t_sheet.height * 3), Image.NEAREST).save(os.path.join(out, "table_arm_sheet.png"))
