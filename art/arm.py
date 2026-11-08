"""Cánh tay Nguyệt chỉ vào lá (góc mặt bàn): một sprite vẽ sẵn cho mỗi góc 0°, ±15°, ±30°.

Theo ảnh mẫu chủ dự án gửi 2026-11-08 (bộ "Sprite tay chỉ"): cánh tay dài cố định ARM_LEN pixel sprite, ngón trỏ chỉ
xuống (Nguyệt ngồi phía trên bàn), vai ở ngoài màn.
- Ống tay ngoài: vải đêm thêu sao, loe như chuông ở miệng tay (rộng khoảng hai lần bàn tay), thắt nhẹ phía trên rồi nở
  dần về vai; đổ bóng hình trụ (hai mép tối, dải sáng lệch về phía nến bên phải). Miệng tay là một vành viền vàng
  cong như nụ cười (giữa võng xuống), hai góc bo tròn.
- Cổ tay áo trong: một ống hẹp hơn (khoảng 1,3 bàn tay) ló ra dưới vành, cũng viền vàng ở mép dưới.
- Bàn tay phải nhìn từ mu: to, nắm lại, chỉ ngón trỏ duỗi thẳng xuống; ngón cái khép bên trái ngón trỏ, ba ngón kia
  co lại bên phải thành ba đốt tròn. Bàn tay rộng 20 px, đúng cỡ bàn tay Nguyệt trong khung ở góc mặt Nguyệt.
- Sao thêu gắn theo toạ độ ống tay, thưa và tối dần ra hai mép; màu sao như áo nàng (au1, star, moon).

Góc ±15°, ±30° dựng từ sprite 0° theo kiểu RotSprite (phóng ×8 bằng Scale2x, xoay, lấy mẫu lại) để nét pixel không vỡ
như khi trình duyệt tự xoay. Toạ độ đầu ngón của từng ảnh ghi ra src/lib/armSprites.ts cho Arm.tsx đặt tay.
"""
import json
import math
import os
import numpy as np
from PIL import Image
from common import PAL, c, new, put, outline, save, ROOT

ARM_LEN = 760            # độ dài cả cánh tay (pixel sprite), luôn dài hơn đường chéo màn khi phóng lên
W0 = 64                  # bề ngang ảnh 0°
AX = 28                  # trục tay (đi qua đầu ngón trỏ), toạ độ mép giữa hai cột 27 và 28
TILTS = [-30, -15, 0, 15, 30]

# Bàn tay phải, nhìn từ mu, ngón trỏ chỉ xuống. x da sáng k2, k da vừa k1, c nếp / bóng k0, '.' trống.
# Ngón trỏ ở cột 5–8 (tâm ở mép giữa cột 6 và 7), ngón cái cột 1–4, ba ngón co cột 9–19.
HAND = [
    "....kxxxxxxxxxxxk.....",   # 0  cổ tay (phần trên khuất trong cổ tay áo)
    "....kxxxxxxxxxxxxk....",
    "...kxxxxxxxxxxxxxk....",
    "...kxxxxxxxxxxxxxxk...",
    "..ckxxxxxxxxxxxxxxk...",   # 4  mu bàn tay nở ra
    "..ckxxxxxxxxxxxxxxxk..",
    ".cckxxxxxxxxxxxxxxxk..",
    ".ckkxxxxxxxxxxxxxxxxk.",
    ".ckxkxxxxxxxxxxxxxxxk.",   # 8  nếp giữa ngón cái và mu bàn tay
    ".ckxxkxxxxxxxxxxxxxxk.",
    ".cxxxkxxxxxxxxxxxxxxk.",   # 10 mu bàn tay, mép trái (xa nến) tối
    ".cxxxkxxxkxxxxkxxxxxk.",   # 11 hàng khớp
    ".cxxxkxxxcxxxkcxxxkxk.",   # 12 ba ngón co gập xuống, kẽ ngón
    ".ckxxkxxkckxkkckxkkck.",   # 13 đốt giữa quay xuống: tối dần
    "..ckkkxxkcckkcckkcc...",   # 14 đầu ngón cái tì vào ngón trỏ
    "...cckxxkc.cc..cc.....",   # 15 đáy ba ngón co bo tròn
    ".....kxxk.............",   # 16 ngón trỏ duỗi
    ".....kxxk.............",
    ".....kxxk.............",
    ".....kxxk.............",
    ".....kxxk.............",
    ".....cxxk.............",   # 21 khớp giữa: nếp mờ bên bóng
    ".....kxxk.............",
    ".....kxxk.............",
    ".....kxxk.............",
    ".....cxxk.............",   # 25 khớp đầu
    ".....kxxk.............",
    "......xxk.............",   # 27 thon về đầu ngón
    "......xk..............",
    "......kk..............",   # 29 đầu ngón
]
INK = {'x': 'k2', 'k': 'k1', 'c': 'k0'}
HAND_TIP_X = 7           # mép giữa cột 6 và 7: tâm đầu ngón
HAND_BODY_X = 11         # tâm mu bàn tay (mép trái cột 11), để đặt ống tay
WRIST_ROWS = 3           # số hàng cổ tay khuất trong cổ tay áo


def rnd(seed):
    x = seed
    while True:
        x = (x * 1103515245 + 12345) & 0x7FFFFFFF
        yield x / 0x7FFFFFFF


def hw(u):
    """Nửa bề ngang ống tay ngoài ở khoảng cách u (pixel sprite) phía trên vành: phồng như chuông quanh u ≈ 7
    (rộng nhất ~22, khoảng hai lần bàn tay), thắt còn ~16,5 phía trên, rồi nở chậm về vai."""
    u = max(u, 0)
    return 16.5 + 5.5 * math.exp(-(((u - 7) / 11) ** 2)) + 4.0 * (1 - math.exp(-u / 220))


def arm0():
    H = ARM_LEN
    img = new(W0, H)
    p = img.load()
    tip_y = H - 2                                   # hàng đầu ngón; viền nằm ở hàng cuối
    hy = tip_y - (len(HAND) - 1)                    # hàng trên cùng của bàn tay
    hx = AX - HAND_TIP_X                            # cột trái của bàn tay
    for r, row in enumerate(HAND):
        for i, ch in enumerate(row):
            if ch != '.':
                put(img, hx + i, hy + r, INK[ch])
    sx = hx + HAND_BODY_X                           # trục ống tay: giữa mu bàn tay (mép giữa hai cột)

    # cổ tay áo trong: ống hẹp, mép dưới viền vàng hai hàng hơi võng giữa, phủ lên cổ tay
    cb = hy + WRIST_ROWS                            # mép dưới cổ tay áo (ở giữa)
    ch_half = 9.5
    for y in range(cb - 16, cb + 2):
        for x in range(W0):
            dx = x + 0.5 - sx
            if abs(dx) > ch_half:
                continue
            t = dx / ch_half
            edge = cb + 1.5 * (1 - t * t) - 1.5      # mép dưới cong: giữa thấp hơn hai bên
            k = edge - y                             # khoảng cách lên trên mép dưới
            if k < 0:
                continue
            col = 'n1' if abs(t) > 0.82 else ('n3' if 0.15 < t < 0.55 else 'n2')
            if k < 1:
                col = 'au0'
            elif k < 2:
                col = 'au2' if 0.1 < t < 0.6 else 'au1'
            p[x, y] = c(col)

    # ống tay ngoài: vành vàng ở miệng tay nằm trên cổ tay áo trong 3 hàng
    rim = cb - 9
    for y in range(0, rim + 5):
        for x in range(W0):
            dx = x + 0.5 - sx
            u0 = rim - y                             # khoảng cách lên trên vành (ở giữa)
            half = hw(u0)
            if abs(dx) > half:
                continue
            t = dx / half
            bottom = 4.0 * (1 - t * t)               # vành võng giữa xuống 4 px (nụ cười)
            u = u0 + bottom                          # khoảng cách lên trên mép vành tại cột này
            if u < 0:
                continue
            # bo tròn hai góc dưới (bán kính 4 px)
            ex = half - abs(dx)
            if u < 5 and ex < 5 and (5 - ex) ** 2 + (5 - u) ** 2 > 25:
                continue
            edge = ex
            col = 'n1' if edge < 2 else ('n3' if 0.12 * half <= dx <= 0.5 * half else 'n2')
            if edge < 0.9 and dx < 0:
                col = 'n0'                           # mép xa nến chìm hẳn
            # phần chuông cụp vào phía dưới (ngay trên vành) quay khỏi nến: tối hơn; chỗ phồng nhất bắt sáng
            if u < 3.5 and edge >= 2:
                col = 'n1' if u < 2.5 or dx < 0 else col
            elif 5.5 <= u < 9.5 and 0 <= dx <= 0.6 * half and edge >= 2:
                col = 'n3'
            # vải dồn ở hai bên chuông: hai nếp ngắn cong song song với vành, mỗi nếp có gờ sáng phía trên
            for uf, lo, hi in ((5.0, 0.42, 0.86), (9.0, 0.5, 0.8)):
                if lo < abs(t) < hi and edge >= 2:
                    if abs(u - uf) < 0.5:
                        col = 'n1'
                    elif abs(u - uf - 1) < 0.5 and dx > 0:
                        col = 'n3'
            # vành vàng 3 hàng: dưới sẫm, giữa vàng, trên có ánh nến phía phải
            if u < 3:
                col = 'au0' if u < 1 else ('au1' if u < 2 else ('au2' if 0.05 < t < 0.65 else 'au1'))
            p[x, y] = c(col)
    # sao thêu theo toạ độ ống tay (u dọc trục, t ngang), thưa và tối dần ra hai mép
    g = rnd(23)
    for _ in range(620):
        u = 16 + next(g) * (rim - 16)
        t = next(g) * 2 - 1
        if next(g) > (1 - t * t) ** 1.6:
            continue
        x = int(sx + t * hw(u))
        y = int(rim - u)
        if p[x, y][3] == 0 or p[x, y][:3] not in (PAL['n1'], PAL['n2'], PAL['n3']):
            continue
        r = next(g)
        if abs(t) > 0.6:
            put(img, x, y, 'au0' if r < 0.6 else 'n4')
        elif abs(t) < 0.4 and r < 0.12:
            # sao lớn ở giữa: dấu cộng vàng
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if p[x + ddx, y + ddy][:3] in (PAL['n2'], PAL['n3']):
                    put(img, x + ddx, y + ddy, 'au0')
            put(img, x, y, 'au2')
        else:
            put(img, x, y, 'au1' if r < 0.55 else ('star' if r < 0.8 else 'moon'))
    return outline(img), (AX, H)                     # đầu ngón: mép dưới của viền ngón, giữa trục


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
        print(name(t), im.size, (round(ax, 1), round(ay, 1)))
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
