"""Ép số liệu của render_passes.py về đúng lối vẽ của Nguyệt.

Học từ chính sprite của nàng (keeper_hand_rest, keeper_hd_idle): da là một mảng nền lớn, bóng là mảng thứ hai cắt gọn ở mép khuất,
sáng chỉ vài mảng nhỏ, viền ngoài tối hơn da một bậc, kẽ ngón là nét mận sẫm. Không có ánh cam, không có viền trăng trên da.
Tay áo: nền bạc ngà, nếp dài màu tím xám. Mỗi điểm ảnh gồm SS×SS mẫu: vật nào chiếm nhiều mẫu nhất thì điểm ấy là của vật đó."""
import os

import numpy as np
from PIL import Image
from scipy import ndimage as nd

hexes = lambda *h: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in h], float)
unit = lambda v: np.array(v, float) / np.linalg.norm(v)

# cảnh cận (ảnh DOM, không qua đèn): lấy đúng màu da và áo của Nguyệt đo trên màn; sprite: bảng màu gốc, đèn trong cảnh tự nhuộm
LOOK = {
    "cine": dict(
        skin=hexes("#4a2136", "#6e3c47", "#94595a", "#b0756f", "#c48e85", "#d6ab9e"),
        nail=hexes("#4c3d6e", "#7867a0", "#9c8cc6", "#cbbfe8"),
        gold=hexes("#5a3524", "#87592e", "#b98440", "#dfb566", "#f8e3a6"),
        cloth=hexes("#2a1d2c", "#4d3c5e", "#665479", "#86768e", "#ab9bab", "#c3b4bf"),
        line="#6e5c8e", lining=hexes("#1c121f", "#2a1d2c", "#3a2a3e"), ink=hexes("#5b4582", "#7261a0"),
    ),
    "sprite": dict(
        skin=hexes("#522941", "#6d434c", "#916363", "#a67d7a", "#ba9791", "#ba9791"),
        nail=hexes("#5b4582", "#6f5f92", "#8375ae", "#b9acd8"),
        gold=hexes("#6a4526", "#87643a", "#a97a3c", "#dcb463", "#f8e3a6"),
        cloth=hexes("#211724", "#3a2859", "#625678", "#827d97", "#a6a3b5", "#a6a3b5"),
        line="#716697", lining=hexes("#352a4a", "#40345a", "#4d4168"), ink=hexes("#5b4582", "#6f5f92"),
    ),
}
# lưng lá: màu lấy thẳng từ card_back.png của web, mỗi chất liệu một dải từ tối lên sáng để bóng đổ đi từng bậc trong đúng chất ấy
NEN = hexes("#0e0911", "#150f1a", "#1c1422", "#211724", "#2c2130", "#3b3040")
GOLD = hexes("#3f2c1f", "#5e442a", "#87643a", "#c7a05c", "#ecd28e")
OAI = hexes("#33264a", "#453159", "#523b6b", "#625678", "#7d5b9e")      # hoa oải hương
NGA = hexes("#7f7378", "#aa9f98", "#d4c9b8", "#e6dfd5")                 # trăng
PAPER = hexes("#2b1c28", "#594252", "#8d7468", "#c2ab93", "#e6d3b4")
NHOM = (NEN, GOLD, OAI, NGA, PAPER)
PAL = np.concatenate(NHOM)                                # bảng gộp cho lưng lá: (nhóm, bậc)
DAU = np.cumsum([0, *map(len, NHOM)])
G0, C0, E0 = DAU[1], DAU[2], DAU[4]
LO, HI = np.zeros(len(PAL), int), np.zeros(len(PAL), int)
for a, b in zip(DAU[:-1], DAU[1:]):
    LO[a:b], HI[a:b] = a, b - 1


def _lung_la():
    """card_back.png ở cỡ gốc 181×97, xoay nằm ngang (đầu lá sang trái, lưng trăng xuống dưới), mỗi điểm là chỉ số trong PAL"""
    a = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/assets/cards/card_back.png")).convert("RGB"))[2::4, 2::4]
    return np.rot90(np.abs(a[:, :, None].astype(float) - PAL[:E0]).sum(-1).argmin(-1))


LUNG = _lung_la()


def card_back(u, v, nz):
    """lưng lá đúng như trên web, trả chỉ số trong PAL; nz: lá quay thẳng về máy là 1, càng nghiêng càng nhỏ. Lá nghiêng nhiều thì bỏ
    lưới mảnh và hoa, chỉ giữ khung và trăng: ép dẹt lại chúng thành nhiễu"""
    h, w = LUNG.shape
    out = LUNG[np.clip((v * h).astype(int), 0, h - 1), np.clip((u * w).astype(int), 0, w - 1)]
    if nz < 0.5:
        x, y = np.abs(u - 0.5) * w, np.abs(v - 0.5) * h
        out = np.where((x < 72) & (y < 35) & (out < C0 + len(OAI)) & ((out < G0) | (out >= C0)), 2, out)
    return out


def tidy(tone, mask, least=5):
    """cụm cùng bậc nhỏ hơn `least` điểm thì nhập vào bậc bao quanh nó"""
    for _ in range(3):
        for t in np.unique(tone[mask]):
            lab, n = nd.label(mask & (tone == t))
            size = nd.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
            for i in np.nonzero(size < least)[0]:
                m = lab == i + 1
                ring = nd.binary_dilation(m, np.ones((3, 3))) & ~m & mask
                if ring.any():
                    tone[m] = np.bincount(tone[ring]).argmax()
    return tone


def smooth(a, part, sigma):
    """làm mềm trong lòng từng vật, không lem qua mép"""
    out = a.copy()
    for k in np.unique(part[part > 0]):
        m = (part == k).astype(float)
        out[part == k] = (nd.gaussian_filter(a * m, sigma) / np.maximum(nd.gaussian_filter(m, sigma), 1e-6))[part == k]
    return out


SHIFT = ((0, 1), (0, -1), (1, 0), (-1, 0))


def paint(src, name, key, view, look="cine", ss=5, skin_cut=(0.20, 0.34, 0.50, 0.80, 0.93), cloth_cut=(0.16, 0.30, 0.42, 0.56, 0.86),
          sigma=0.9, least=7, cover=0.5, tattoo=None, cards=True, contour=True, cm=7.0, gap=0.35, scrap=5, goc=None, loc=0):
    """trả về (ảnh RGBA, mã vật từng điểm). view: hướng từ cảnh về máy; tattoo: (hệ trục bàn tay, tâm x, tâm y, bán kính cm); cm: 1 cm
    bằng bao nhiêu đơn vị cảnh; gap: ngón sau thấp hơn ngón trước chừng này (cm) thì kẻ nét kẽ ngón; scrap: bỏ nét ngắn hơn chừng này;
    goc: chỗ ngón nối vào mu bàn tay phải hụt sâu hơn chừng này (cm) mới kẻ nét; loc: trong chừng này điểm quanh mu bàn tay thì không kẻ
    nét kẽ ngón (mã đốt ngón ở gốc ngón là số nội suy, kẻ ra thành vòng giả)"""
    L = LOOK[look]
    g = {k: np.load(os.path.join(src, f"{k}_{name}.npy")) for k in ("code", "normal", "pos", "ao", "sun")}
    Hh, Ww = g["code"].shape[0] // ss, g["code"].shape[1] // ss
    cells = lambda a: a.reshape(Hh, ss, Ww, ss, *a.shape[2:]).swapaxes(1, 2).reshape(Hh, Ww, ss * ss, *a.shape[2:])
    code = g["code"][..., 2]
    ids = np.floor(code + 1e-3).astype(int)
    frac = code - ids
    keys = [0] + sorted(set(np.unique(ids)) - {0})
    slot = cells(np.searchsorted(keys, ids))
    empty = (slot == 0).mean(-1)
    img = np.zeros((Hh, Ww, 4), np.uint8)
    if len(keys) == 1:
        return img, np.zeros((Hh, Ww), int)
    k = np.stack([(slot == i).sum(-1) for i in range(1, len(keys))], -1).astype(float)
    for i, c in enumerate(keys[1:]):
        if c in (201, 211):
            k[..., i] *= 1.25                               # móng và nhẫn là điểm nhấn, đừng để da nuốt
        if c in (202, 212):
            k[..., i] *= 1.7
    part = np.where(empty > cover, 0, k.argmax(-1) + 1)
    pid = np.array(keys)[part]
    same = slot == part[..., None]
    w = np.maximum(same.sum(-1), 1)
    mean = lambda a: (cells(a) * (same if a.ndim == 2 else same[..., None])).sum(2) / (w if a.ndim == 2 else w[..., None])

    n = g["normal"] * 2 - 1
    d = n @ unit(key)
    cast = (d > 0.06) & (g["sun"][..., 0] < 0.02)
    AO, D, CAST = mean(g["ao"][..., 0]), mean(d), mean(cast.astype(float))
    Z = mean(((g["pos"] - 0.5) * 1000) @ unit(view))
    RX, RY = mean((g["code"][..., 0] - 0.5) * 100), mean((g["code"][..., 1] - 0.5) * 100)

    def put(m, rgb):
        img[m, :3], img[m, 3] = rgb, 255

    half = np.clip(D * 0.5 + 0.5, 0, 1) ** 1.5
    lit = (0.10 + 0.92 * half) * (1 - 0.40 * CAST) * (0.40 + 0.60 * np.clip(AO, 0, 1) ** 1.2)
    val = smooth(lit, part, sigma)

    # ---- da
    skin = np.isin(pid, (200, 210))
    if skin.any():
        fing = np.round(np.where(np.isin(ids, (200, 210)), frac, 0) * 10).astype(int)
        fc = cells(fing)
        cnt = np.stack([((fc == i) & same).sum(-1) for i in range(6)], -1)
        F = cnt.argmax(-1)
        tone = tidy(np.digitize(val, skin_cut), skin, least)
        # viền ngoài tối hơn một bậc, đậm hơn ở phía khuất sáng; kẽ giữa hai ngón là nét sẫm nằm trên ngón ở sau
        rim, deep = np.zeros(skin.shape, bool), np.zeros(skin.shape, bool)
        goc_ngon = nd.binary_dilation(skin & (F == 0), np.ones((3, 3)), iterations=loc) if loc else np.zeros(skin.shape, bool)
        for dy, dx in SHIFT:
            pp, zz, ff = (np.roll(a, (dy, dx), (0, 1)) for a in (pid, Z, F))
            own = pp // 10 == pid // 10
            rim |= skin & ~own & (zz < Z)
            hut = gap if goc is None else np.where((ff == 0) | (F == 0) | goc_ngon, goc, gap)
            deep |= skin & own & np.isin(pp, (200, 210)) & (ff != F) & (zz - Z > hut * cm)
            deep |= skin & ~own & (pp > 0) & (zz - Z > 2.5 * cm)
        lab, cnt2 = nd.label(deep, np.ones((3, 3)))
        deep = np.isin(lab, np.nonzero(nd.sum_labels(np.ones_like(lab), lab, range(1, cnt2 + 1)) > scrap)[0] + 1)    # bỏ nét vụn
        if contour:
            tone = np.where(rim, np.minimum(tone, np.where(val < 0.42, 1, 2)), tone)
        tone = np.where(deep, np.minimum(tone, 1), tone)
        rgb = L["skin"][tone]
        if tattoo is not None:
            H, tx, ty, r0 = tattoo
            r, q = np.hypot(RX - tx, RY - ty), np.hypot(RX - tx - 0.36 * r0, RY - ty - 0.36 * r0)
            N = mean(n)
            ink = (pid == 200) & (r < r0) & (q > r0 * 0.86) & (N @ np.asarray(H)[:, 2] > 0.2)
            rgb = np.where(ink[..., None], L["ink"][(tone >= 3).astype(int)], rgb)
        put(skin, rgb[skin])

    # ---- móng, nhẫn
    nail = np.isin(pid, (201, 211))
    if nail.any():
        t, b = mean(g["code"][..., 0]), mean(g["code"][..., 1])
        nt = np.digitize(val, (0.24, 0.42)) + ((val > 0.52) & (b > 0.18) & (b < 0.52) & (t > 0.14) & (t < 0.72))
        put(nail, L["nail"][nt][nail])
    ring = np.isin(pid, (202, 212))
    put(ring, L["gold"][np.clip(np.digitize(val, (0.12, 0.24, 0.40, 0.56)), 0, 4)][ring])

    # ---- tay áo: mảng nền sáng, nếp là nét dài; lòng áo tối
    cloth = (pid >= 300) & (pid < 400)
    if cloth.any():
        inner = mean((frac > 0.3).astype(float)) > 0.5
        ct = tidy(np.digitize(val, cloth_cut), cloth & ~inner, least + 5)
        rgb = L["cloth"][ct]
        rim = np.zeros(cloth.shape, bool)
        for dy, dx in SHIFT:
            pp, ii = np.roll(pid, (dy, dx), (0, 1)), np.roll(inner, (dy, dx), (0, 1))
            rim |= cloth & ~inner & ((pp < 300) | ii)
        rgb = np.where(rim[..., None], L["cloth"][np.minimum(ct, 2)], rgb)
        # nét nếp vải: chỗ đáy nếp đi qua, dài ngắn khác nhau, không nét nào chạy hết ống tay
        wave, down = mean(g["code"][..., 0]) * 100, mean(g["code"][..., 1])
        turn = np.round(wave / np.pi - 0.0)
        near = wave / np.pi - turn
        crease = np.zeros(cloth.shape, bool)
        for dy, dx in ((0, 1), (1, 0)):
            q, qp = np.roll(near, (-dy, -dx), (0, 1)), np.roll(turn, (-dy, -dx), (0, 1))
            hit = (qp == turn) & (np.sign(q) != np.sign(near)) & (np.abs(q - near) < 0.4) & (np.roll(pid, (-dy, -dx), (0, 1)) == pid)
            crease |= hit & (np.abs(near) <= np.abs(q)) | np.roll(hit & (np.abs(near) > np.abs(q)), (dy, dx), (0, 1))
        far = 0.30 + 0.62 * np.abs(np.sin(turn * 2.4 + 0.8))
        crease &= cloth & ~inner & ~rim & (down > 0.05) & (down < far)
        rgb = np.where(crease[..., None], np.where((ct >= 4)[..., None], L["cloth"][3], hexes(L["line"])[0]), rgb)
        rgb = np.where(inner[..., None], L["lining"][np.digitize(val, (0.2, 0.4))], rgb)
        put(cloth, rgb[cloth])

    # ---- bài
    card = (pid > 0) & (pid < 190)
    if cards and card.any():
        ci = np.zeros(ids.shape, int)
        for c in keys[1:]:
            if c >= 190:
                continue
            m = ids == c
            face = m & (frac < 0.12)
            nz = np.abs(n[face] @ unit(view)).mean() if face.any() else 1
            ci[face] = card_back(g["code"][..., 0][face], g["code"][..., 1][face], float(nz))
            edge = m & (frac > 0.12) & (frac < 0.4)
            # cạnh giấy: một dải sáng, một dải tối; kẻ từng lá thì xấp nào xoay nghiêng cũng ra răng cưa
            ci[edge] = np.where(g["code"][..., 1][edge] < 0.6, E0 + 3, E0 + 1)
            ci[m & (frac > 0.4)] = E0 + 4
        cc = np.where(same, cells(ci), -1)
        cnt = np.stack([(cc == i).sum(-1) for i in range(len(PAL))], -1).astype(float)
        cnt[..., G0:C0] *= 1.35                             # nét vàng mảnh dễ bị nền nuốt
        idx = cnt.argmax(-1)
        step = np.where(CAST > 0.5, -1, 0) + np.where(AO < 0.5, -1, 0) + np.where((D > 0.86) & (pid < 100), 1, 0) + np.where((D < 0.25) & (pid < 100), -1, 0)
        behind = np.zeros(card.shape, bool)                 # mép vật khuất sát vật nằm trước: tối một bậc
        for dy, dx in SHIFT:
            zz, pp = np.roll(Z, (dy, dx), (0, 1)), np.roll(part, (dy, dx), (0, 1))
            behind |= (pp > 0) & (part > 0) & (zz - Z > 0.6 * cm)
        put(card, PAL[np.clip(idx + step - behind, LO[idx], HI[idx])][card])
    return img, pid


def shadow(src, name, code, ss=5):
    """tỉ lệ bóng đổ trên mặt khăn mang mã `code` (0..1)"""
    c, nrm, s = (np.load(os.path.join(src, f"{k}_{name}.npy")) for k in ("code", "normal", "sun"))
    Hh, Ww = c.shape[0] // ss, c.shape[1] // ss
    m = (np.floor(c[..., 2] + 1e-3) == code) & (s[..., 0] < 0.02)
    return m.reshape(Hh, ss, Ww, ss).mean((1, 3))
