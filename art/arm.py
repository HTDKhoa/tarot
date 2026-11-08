"""Cánh tay Nguyệt chỉ vào lá (góc mặt bàn): một sprite vẽ sẵn cho mỗi góc 0°, ±15°, ±30°.

Cánh tay dài cố định ARM_LEN pixel sprite, ngón trỏ chỉ xuống (Nguyệt ngồi phía trên bàn).
- Ống tay hình thang: rộng ở vai, thu dần về cổ tay; ở cổ tay rộng khoảng 1,5 lần bàn tay.
- Đổ bóng hình trụ: hai mép tối 1–2 px, dải giữa sáng (lệch nhẹ về phía nến bên phải).
- Sao thêu gắn theo toạ độ ống tay: thưa dần và mờ dần ra hai mép.
- Ba nếp vải dồn lại ngay trên cổ tay, cong theo vành tay áo.
- Viền vàng ở cổ tay vuông góc với trục tay, cong như một elip dẹt ôm quanh cổ tay, rộng đúng bằng đầu tay áo.
- Bàn tay: bản đồ POINT_HAND của table.py (trục tay đi qua đầu ngón trỏ).

Góc ±15°, ±30° dựng từ sprite 0° theo kiểu RotSprite (phóng ×8 bằng Scale2x, xoay, lấy mẫu lại) để nét pixel không vỡ
như khi trình duyệt tự xoay. Toạ độ đầu ngón của từng ảnh ghi ra src/lib/armSprites.ts cho Arm.tsx đặt tay.
"""
import json
import math
import os
import numpy as np
from PIL import Image
from common import PAL, c, new, put, outline, save, ROOT
from table import POINT_HAND, INK

ARM_LEN = 600            # độ dài cả cánh tay (pixel sprite), luôn dài hơn đường chéo màn khi phóng lên
W0 = 48                  # bề ngang ảnh 0°
AXIS = 24                # trục tay (đi qua đầu ngón trỏ)
HAND_DX = AXIS - 12      # cột 12 của POINT_HAND (tâm đầu ngón) nằm trên trục
TIP_ROW = 54             # hàng đầu ngón trong POINT_HAND
WRIST_ROW = 30           # hàng cổ tay trong POINT_HAND
TILTS = [-30, -15, 0, 15, 30]


def hw(u):
    """Nửa bề ngang ống tay ở khoảng cách u (pixel sprite) phía trên cổ tay: 10.5 ở cổ tay (≈21 px, 1,5 lần bàn tay),
    nở nhanh rồi chậm dần tới 19.5 ở vai."""
    return 10.5 + 9.0 * (1 - math.exp(-max(u, 0) / 60))


def rnd(seed):
    x = seed
    while True:
        x = (x * 1103515245 + 12345) & 0x7FFFFFFF
        yield x / 0x7FFFFFFF


def arm0():
    H = ARM_LEN
    img = new(W0, H)
    tip_y = H - 2                       # hàng đầu ngón (viền nằm ở hàng cuối)
    yw = tip_y - (TIP_ROW - WRIST_ROW)  # hàng cổ tay
    # bàn tay vẽ trước; ống tay và viền vàng phủ lên phần cổ tay
    for y, x0, row in POINT_HAND:
        for i, ch in enumerate(row):
            put(img, x0 + i + HAND_DX, y - TIP_ROW + tip_y, INK[ch])
    rim = lambda t: -1.6 * (1 - t * t)          # mép dưới vành tay áo: giữa cong xuống phía bàn tay (elip dẹt)
    p = img.load()
    for y in range(0, yw + 2):
        u = yw - y                               # khoảng cách lên trên cổ tay
        half = hw(u)
        for x in range(W0):
            dx = x + 0.5 - AXIS
            if abs(dx) > half:
                continue
            t = dx / half
            if u < rim(t):                       # dưới vành: thuộc về bàn tay
                continue
            edge = half - abs(dx)
            col = 'n1' if edge < 1.6 else ('n3' if 0.1 * half <= dx <= 0.5 * half else 'n2')
            # vành tay áo: dải vàng 3 hàng ôm quanh cổ tay, hàng dưới sẫm, hàng trên có chấm sáng
            k = u - rim(t)
            if k < 3:
                col = 'au0' if k < 1 else 'au1'
                if 2 <= k < 3 and x % 3 == 1:
                    col = 'au2'
            # ba nếp vải dồn lại ngay trên vành, cong cùng chiều với vành; mỗi nếp có gờ sáng phía trên
            else:
                for uf in (4.5, 8.0, 12.5):
                    f = uf + rim(t) * 0.8
                    if abs(u - f) < 0.5 and abs(t) < 0.92:
                        col = 'n1'
                    elif abs(u - (f + 1)) < 0.5 and abs(t) < 0.6:
                        col = 'n3'
            p[x, y] = c(col)
    # sao thêu: rải theo toạ độ ống tay (u dọc trục, t ngang), thưa và mờ dần ra hai mép
    g = rnd(17)
    for _ in range(420):
        u = 16 + next(g) * (yw - 20)
        t = next(g) * 2 - 1
        if next(g) > (1 - t * t) ** 1.5:
            continue
        x = int(AXIS + t * hw(u))
        y = int(yw - u)
        if p[x, y][3] == 0 or p[x, y][:3] not in (PAL['n1'], PAL['n2'], PAL['n3']):
            continue
        if abs(t) < 0.35 and next(g) < 0.25:
            # sao lớn hơn ở giữa: dấu cộng nhỏ
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if p[x + ddx, y + ddy][:3] in (PAL['n2'], PAL['n3']):
                    put(img, x + ddx, y + ddy, 'n4')
            put(img, x, y, 'cr')
        else:
            put(img, x, y, 'cr' if abs(t) < 0.55 else 'n4')
    return outline(img), (AXIS, H)       # đầu ngón: mép dưới của viền ngón, giữa trục


# ---------------------------------------------------------------- RotSprite
def pack(img):
    a = np.array(img, dtype=np.uint8)
    return (a[..., 0].astype(np.uint32) << 24) | (a[..., 1].astype(np.uint32) << 16) | (a[..., 2].astype(np.uint32) << 8) | a[..., 3]


def unpack(v):
    return Image.fromarray(np.stack([(v >> 24) & 255, (v >> 16) & 255, (v >> 8) & 255, v & 255], -1).astype(np.uint8), "RGBA")


def scale2x(P):
    A = np.pad(P, 1, mode="edge")
    up, down, left, right = A[:-2, 1:-1], A[2:, 1:-1], A[1:-1, :-2], A[1:-1, 2:]
    e0 = np.where((left == up) & (left != down) & (up != right), up, P)
    e1 = np.where((up == right) & (up != left) & (right != down), right, P)
    e2 = np.where((down == left) & (down != right) & (left != up), left, P)
    e3 = np.where((right == down) & (right != up) & (down != left), down, P)
    out = np.empty((P.shape[0] * 2, P.shape[1] * 2), dtype=P.dtype)
    out[0::2, 0::2], out[0::2, 1::2], out[1::2, 0::2], out[1::2, 1::2] = e0, e1, e2, e3
    return out


def rotsprite(img, anchor, deg_css):
    """Xoay `deg_css` độ theo chiều kim đồng hồ (như CSS rotate). Trả ảnh mới và toạ độ đầu ngón trong ảnh ấy."""
    if deg_css == 0:
        return img, anchor
    big = pack(img)
    for _ in range(3):
        big = scale2x(big)
    bimg = unpack(big)
    W, H = bimg.size
    rot = bimg.rotate(-deg_css, resample=Image.NEAREST, expand=True)
    W2, H2 = rot.size
    # toạ độ đầu ngón sau khi xoay quanh tâm ảnh (PIL đặt tâm cũ vào tâm ảnh mới)
    a = math.radians(deg_css)
    dx, dy = anchor[0] * 8 - W / 2, anchor[1] * 8 - H / 2
    bx = math.cos(a) * dx - math.sin(a) * dy + W2 / 2
    by = math.sin(a) * dx + math.cos(a) * dy + H2 / 2
    w, h = math.ceil(W2 / 8), math.ceil(H2 / 8)
    pad = Image.new("RGBA", (w * 8, h * 8))
    pad.paste(rot, (0, 0))
    arr = np.array(pad)[4::8, 4::8]
    return Image.fromarray(arr, "RGBA"), (bx / 8, by / 8)


def name(t):
    return "arm_0" if t == 0 else f"arm_{'p' if t > 0 else 'm'}{abs(t)}"


def build():
    base, anchor = arm0()
    out = {}
    for t in TILTS:
        im, (ax, ay) = rotsprite(base, anchor, t)
        im = save(im, f"table/{name(t)}.png")
        out[str(t)] = {"src": f"/assets/table/{name(t)}.png", "w": im.width, "h": im.height, "ax": round(ax, 2), "ay": round(ay, 2)}
        # kiểm tra: ngay trên đầu ngón phải là viền ngón (không trong suốt)
        px = im.getpixel((min(im.width - 1, int(ax)), max(0, int(ay - 0.6))))
        print(name(t), im.size, (round(ax, 1), round(ay, 1)), "trên đầu ngón:", px[3])
    ts = os.path.join(ROOT, "..", "..", "src", "lib", "armSprites.ts")
    body = (
        "// Sinh bởi art/arm.py: cánh tay Nguyệt vẽ sẵn cho từng góc (độ, theo chiều kim đồng hồ như CSS rotate).\n"
        "// ax, ay: đầu ngón trỏ (mép dưới viền ngón, giữa trục) trong ảnh, tính bằng pixel sprite.\n"
        f"export const ARM_LEN = {ARM_LEN};\n"
        f"export const ARM_SPRITES: Record<string, {{ src: string; w: number; h: number; ax: number; ay: number }}> = {json.dumps(out, indent=2)};\n"
    )
    open(os.path.normpath(ts), "w", encoding="utf-8", newline="\n").write(body)
    print("arm ok")


if __name__ == "__main__":
    build()
