"""Đặt Nguyệt và Bấc (nét vẽ đã duyệt, art/nguyet_v2/web_cu) vào căn phòng dựng phối cảnh bằng Blender (art/blender/canh/ve_phong.py).

Blender chỉ là khung tham chiếu: cho biết mép bàn ở đâu, lá bài nằm hàng nào, nến ở phía nào. Mọi thứ người xem thấy là nét pixel 2D:
  - đầu, mặt, tóc, mũ trùm, áo choàng: nguyên điểm ảnh của bản đã duyệt;
  - cánh tay chỉ: can từ khung động tác (art/blender/canh/tay_chi.py), tô bằng bảng màu và nét của sprite, luồn dưới vạt áo choàng;
  - chớp mắt có khung mi hạ nửa, nói có bốn khẩu hình; vẽ trên chính lưới điểm ảnh của lớp mặt HD (face_hd.py).
Ánh nến bên phải người xem nhuộm ấm dần theo bậc, cho nàng thuộc về căn phòng.

    python -X utf8 art/nguyet_v2/vao_phong.py [ảnh soi.png]
Ghi public/assets/characters/{nguyet,bac}_*.png, owl_icon.png, src/lib/keeperArt.ts; sau đó chạy art/blender/canh/anh_tinh.py."""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

import face_hd as hd
import face_small as fs
import mi_mo

ROOT = fs.ROOT
PUB = os.path.join(ROOT, "public", "assets")
RA = os.path.join(PUB, "characters")
CU = os.path.join(ROOT, "art", "nguyet_v2", "web_cu", "characters")
KHOI = os.path.join(ROOT, "art", "nguyet_v2", "khoi")            # ảnh khung từ Blender: tay nhìn từ trên xuống, nền phòng không người
GX, GY = 240, 94                                                  # góc trên trái sprite ngồi 160×176 trong khung 640×360
CHIA = 208                                                        # hàng khung chia thân trên (nhấc theo hơi thở) và thân dưới (yên trên bàn)
DA, DA_TOI, DA_SANG, DA_NET = "#a67d7a", "#916363", "#ba9791", "#6d434c"
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
doc = lambda n: np.array(Image.open(os.path.join(CU, n + ".png")).convert("RGBA"))
hexs = lambda a: (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]
la = lambda a, *mau: (a[..., 3] > 0) & np.isin(hexs(a), [int(m[1:], 16) for m in mau])


def khung():
    return np.zeros((360, 640, 4), np.uint8)


def dat(nen, a, x, y, giu=None):
    """đặt ảnh a lên nền tại (x, y); giu: mặt nạ khung, chỉ vẽ ở đó"""
    h, w = a.shape[:2]
    y0, x0 = max(0, -y), max(0, -x)
    a = a[y0:min(h, 360 - y), x0:min(w, 640 - x)]
    y, x = y + y0, x + x0
    q = a[..., 3] > 0
    if giu is not None:
        q &= giu[y:y + a.shape[0], x:x + a.shape[1]]
    nen[y:y + a.shape[0], x:x + a.shape[1]][q] = a[q]


# ---------------------------------------------------------------- ánh sáng trong phòng
NEN = (452, 200)                                                  # hai ngọn nến trên bàn


def sang(a, x0, y0, k=1.0, suc=1.0):
    """nhuộm ấm theo khoảng cách tới nến, chia bậc rộng để mảng màu vẫn phẳng; (x0, y0) góc ảnh trong khung, k cỡ một ô"""
    h, w = a.shape[:2]
    yy, xx = np.mgrid[:h, :w]
    d = np.hypot(x0 + (xx + .5) * k - NEN[0], (y0 + (yy + .5) * k - NEN[1]) * 1.1)
    m = np.round(.46 * suc * np.exp(-(d / 98) ** 2) / .05) * .05
    c = a[..., :3] / 255 * (np.array([1.02, .99, 1.05]) + m[..., None] * [1.0, .50, .14])
    b = a.copy()
    b[..., :3] = (np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)
    return b


def vien(a, ten, mau, suc):
    """viền sáng vẽ sẵn của sprite ngồi (nến bên phải, trăng bên trái) cộng thẳng vào ảnh"""
    r = khung()
    dat(r, doc(ten), GX, GY)
    q = (r[..., 3] > 0) & (a[..., 3] > 0)
    c = a[..., :3].astype(float)
    c[q] += (r[..., 3:4] / 255 * r[..., :3] / 255 * np.array(rgb(mau)) * suc)[q]
    a[..., :3] = np.clip(c, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- cánh tay chỉ (tay_chi.py đã can và tô), thân ở từng dáng
MOC = json.load(open(os.path.join(KHOI, "tay_moc.json"), encoding="utf-8"))
DANG_T, DANG_P = ["nhac_T", "T0", "T8", "T16", "T24", "T32"], ["nhac_P", "P-8", "P-16", "P-24", "P-32"]
DANG = ["nghi"] + [v for d in DANG_T + DANG_P for v in ([d] if "_" in d else ["treo_" + d, d])]


def lop_tay(g, d):
    """(ống tay áo, da, bóng) của dáng d ở góc g, trong khung 640×360"""
    x, y, _, _ = MOC["vung"][g + d.split("_")[-1][0]]
    o = []
    for l in ("ao", "da", "bong"):
        a = np.array(Image.open(os.path.join(KHOI, f"tay_{g}_{l}_{d}.png")))
        if l == "bong":
            b = np.zeros((360, 640), bool)
            b[y:y + a.shape[0], x:x + a.shape[1]] = a > 0
        else:
            b = khung()
            dat(b, a, x, y)
        o.append(b)
    return o


def than(d):
    """thân (không đầu) trong khung ở dáng d. Trả về (ảnh, ô thuộc cánh tay chỉ)"""
    a = khung()
    if d == "nghi":
        dat(a, doc("keeper_body_0"), GX, GY)
        dat(a, doc("keeper_hand_rest"), GX, GY)
        return a, np.zeros((360, 640), bool)
    ben = d.split("_")[-1][0]
    ho = khung()                                                  # khoảng hở dưới vạt áo choàng, chỗ cánh tay vừa rời đi
    if ben == "T":
        dat(a, doc("keeper_point_fill"), GX, GY)
        dat(a, doc("keeper_body_0"), GX, GY)
        dat(ho, doc("keeper_point_fill"), GX, GY)
    else:
        dat(a, doc("keeper_body_0"), GX, GY)
        dat(a, doc("keeper_mirror_back"), GX, GY)
        dat(a, doc("keeper_mirror_front"), GX, GY)
        dat(ho, doc("keeper_point_fill"), GX, GY)
        ho = ho[:, ::-1]
    ho = ho[..., 3] > 0
    ao, da, _ = lop_tay("mat", d)
    # Vạt áo choàng phủ vai và khuỷu: ống tay luồn ra từ dưới mép vạt, bàn tay luôn ở trước. Mép vạt nằm yên ở phía trong; chỗ cánh tay
    # luồn qua thì vạt vắt ngang ống tay, chạy tiếp từ mép cũ ra tới sườn áo.
    X = np.arange(640)
    u = X if ben == "T" else 639 - X                              # tính ở phía tay trái rồi soi gương
    mep = {int(u[x]): int(np.nonzero(ho[:, x])[0].min()) for x in np.nonzero(ho.sum(0) > 6)[0]}
    nga = max(k for k in mep if k <= 366)
    vat = np.zeros((360, 640), bool)
    for x in range(640):
        y = mep[nga] + (u[x] - nga) // 4 if u[x] > nga else mep.get(int(u[x]), 0)
        vat[:y, x] = u[x] > 340
    vat &= a[..., 3] > 0
    than_ = a.copy()
    dat(a, ao, 0, 0, ~vat)
    for x in np.nonzero(u > nga)[0]:                              # mép vàng và nét tối của vạt trên ống tay
        y = mep[nga] + (u[x] - nga) // 4
        if vat[y - 1, x] and ao[y, x, 3]:
            a[y - 1, x] = (*rgb("#87643a"), 255)
            a[y - 2, x] = (*rgb("#482f2c"), 255)
    dat(a, da, 0, 0)
    return a, (a != than_).any(-1)


def bong(a, da, d):
    """bóng trên khăn, một mức đậm ở chân, một mức nhạt ngoài: bóng người đổ về phía khách, lệch trái vì nến ở bên phải; bóng cánh tay
    chỉ là bóng đổ thật của khung động tác, nhạt khi tay còn treo trên lá"""
    m = (a[..., 3] > 0) & ~da
    ban = np.arange(360)[:, None] >= 250
    s = np.zeros((360, 640, 4), np.uint8)
    s[..., :3] = (12, 5, 16)
    xa = np.zeros_like(m)
    for i in range(1, 6):
        xa |= np.roll(m, (i, -i), (0, 1))
    gan = np.roll(m, (1, -1), (0, 1)) | np.roll(m, (2, -2), (0, 1))
    al = np.where(gan, 140, np.where(xa, 70, 0))
    if d != "nghi":
        t = lop_tay("mat", d)[2]
        al = np.maximum(al, np.where(t, 78 if "_" in d else 130, 0))
    s[..., 3] = np.where(ban, al, 0)
    return s


# ---------------------------------------------------------------- mặt
TOI = [int(m[1:], 16) for m in ("#211724", "#2c2130", "#3b3040")]
MIENG_TRON = (                                                    # "o", "u": môi chúm, khoé thu vào
    "...........................",
    "..........bb...bb..........",
    ".........bbbbbbbbb.........",
    "........bbdkkkkkdbb........",
    "........bbkkkkkkkbb........",
    "........bbdkkkkkdbb........",
    ".........bbbbbbbbb.........",
    "..........bb...bb..........",
    "...........bbbbb...........",
)


def mi_nua(mo, nham):
    """khung mi hạ nửa: đường mi trên là cung nằm giữa mi mở và mi khép; phía trên là mí của mắt nhắm, phía dưới là tròng mắt đang mở"""
    ra = mo.copy()
    h, w = mo.shape[:2]
    yy = np.arange(h)[:, None]
    dai = yy < h * .34
    khac = (hexs(mo) != hexs(nham)) & (mo[..., 3] > 0) & dai
    for a, b in ((0, w // 2), (w // 2, w)):
        cot = np.array([x for x in range(a, b) if khac[:, x].any()])
        tren, khep, duoi = [], [], []
        for x in cot:
            m = [v for v in np.nonzero(np.isin(hexs(mo[:, x]), TOI) & dai[:, 0])[0] if v >= h * .15]
            k = [v for v in np.nonzero(np.isin(hexs(nham[:, x]), TOI) & dai[:, 0])[0] if v >= h * .17]
            tren.append(m[0] if m else np.nan)
            khep.append(k[0] if k else np.nan)
            duoi.append(np.nonzero(khac[:, x])[0].max())
        tren, khep = np.array(tren, float), np.array(khep, float)
        ok = ~np.isnan(tren) & ~np.isnan(khep)
        c1, c2 = (np.polyfit(cot[ok], v[ok], 3) for v in (tren, khep))
        trai, phai = cot[ok].min(), cot[ok].max()
        for x, d in zip(cot, duoi):
            if not trai <= x <= phai:
                ra[:, x][khac[:, x]] = nham[:, x][khac[:, x]]
                continue
            y = int(round(np.polyval(c1, x) * .48 + np.polyval(c2, x) * .52))
            tr = khac[:, x] & (yy[:, 0] < y)
            ra[tr, x] = nham[tr, x]
            lot = tr & np.isin(hexs(ra[:, x]), TOI)
            ra[lot, x, :3] = rgb(DA_TOI)
            t = (x - trai) / max(phai - trai, 1)
            ra[y, x, :3] = rgb("#2c2130")
            if .18 < t < .9 and y + 1 <= d:
                ra[y + 1, x, :3] = rgb("#3b3040")
    return ra


def luu(a, ten):
    a = a.copy()
    a[a[..., 3] == 0] = 0
    U, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    p = os.path.join(RA, ten)
    if len(U) <= 256:
        im = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), "P")
        im.putpalette(U[:, :3].astype(np.uint8).tobytes())
        im.save(p, optimize=True, transparency=bytes(U[:, 3].astype(np.uint8).tolist()))
    else:
        Image.fromarray(a).save(p, optimize=True)


DAI = {}


def luu_dai(ten, ks, neo_day=False):
    """Xếp các khung (tên -> ảnh) chồng dọc vào một tệp, cách nhau một hàng trống: khung gần giống nhau nén được cùng nhau, và cả bộ chỉ tốn
    một lần tải. Khung nhỏ hơn ô nằm ở góc trên trái; neo_day: giữa theo bề ngang và sát đáy (mặt đặt chỗ theo tâm và cạnh dưới)."""
    w, h = max(a.shape[1] for a in ks.values()), max(a.shape[0] for a in ks.values())
    tam = np.zeros((len(ks) * (h + 1), w, 4), np.uint8)
    for i, a in enumerate(ks.values()):
        ah, aw = a.shape[:2]
        assert not neo_day or (w - aw) % 2 == 0, (ten, "lệch nửa ô")
        x, y = ((w - aw) // 2, h - ah) if neo_day else (0, 0)
        tam[i * (h + 1) + y:i * (h + 1) + y + ah, x:x + aw] = a
    luu(tam, f"nguyet_{ten}.png")
    DAI[ten] = dict(src=f"/assets/characters/nguyet_{ten}.png", w=w, h=h, frames=list(ks))


def hop(ds):
    y, x = np.nonzero(np.max([d[..., 3] for d in ds], 0))
    return int(x.min()), int(y.min()), int(x.max()) + 1, int(y.max()) + 1


def main():
    for f in glob.glob(os.path.join(RA, "nguyet_*.png")) + glob.glob(os.path.join(RA, "bac_*.png")):
        os.remove(f)
    NG = {}
    # đầu
    dau = khung()
    dat(dau, doc("keeper_head_idle"), GX, GY)
    dau = sang(dau, 0, 0)
    vien(dau, "keeper_rim_warm_0", "#ff9a4a", .5)
    vien(dau, "keeper_rim_cool_0", "#7f9be8", .34)
    x0, y0, x1, y1 = hop([dau])
    y1 = GY + 81
    luu(dau[y0:y1, x0:x1], "nguyet_dau.png")
    NG["head"] = dict(x=(x0 + x1) / 2, bottom=y1)

    # thân, tay, bóng
    T, B = {}, {}
    for d in DANG:
        a, da = than(d)
        B[d] = bong(a, da, d)
        nhe = sang(a, 0, 0, suc=.5)                               # tay ở sát nến: chỉ ấm vừa để không cháy màu
        a = sang(a, 0, 0)
        a[da] = nhe[da]
        giu = a.copy()
        vien(a, "keeper_rim_warm_0", "#ff9a4a", .5)
        vien(a, "keeper_rim_cool_0", "#7f9be8", .34)
        a[da] = giu[da]
        T[d] = a
    bx0, by0, bx1, by1 = hop(T.values())
    sx0, sy0, sx1, sy1 = hop(B.values())
    luu_dai("tren", {d: T[d][by0:CHIA, bx0:bx1] for d in ("nghi", "nhac_T", "nhac_P")})  # tay chỉ nằm trọn dưới hàng chia: thân trên chỉ có ba ảnh
    luu_dai("duoi", {d: T[d][CHIA - 1:by1, bx0:bx1] for d in DANG})
    luu_dai("bong", {d: B[d][sy0:sy1, sx0:sx1] for d in DANG})
    NG["upper"] = dict(x=(bx0 + bx1) / 2, bottom=CHIA)
    NG["lower"] = dict(x=(bx0 + bx1) / 2, bottom=by1)
    NG["shadow"] = dict(x=(sx0 + sx1) / 2, bottom=sy1)

    # mặt HD: nền biểu cảm × mắt × miệng
    meta = json.load(open(os.path.join(ROOT, "art", "nguyet_v2", "khoi", "keeperFaceHd.json"), encoding="utf-8"))
    F = {}
    mo, nham = mi_mo.nang_hd(doc("keeper_hd_idle"), "idle"), doc("keeper_hd_blink")
    xuong = mi_mo.nang_hd(doc("keeper_hd_idle"), "xuong")              # nhìn xuống lá
    for mat, goc in (("mo", mo), ("xuong", xuong), ("nua", mi_nua(mo, nham)), ("nham", nham)):
        for mieng, luoi in (("kep", None), ("he", hd.HD_SPEAK_1), ("mo", hd.HD_SPEAK_2), ("tron", MIENG_TRON)):
            F[f"{mat}_{mieng}"] = (goc if luoi is None else fs.paint_mouth(goc, *hd.HD_SPEAK_ORIGIN, luoi), "idle", "blink" if mat in ("nua", "nham") else {"kep": "idle", "he": "speak_1", "mo": "speak_2", "tron": "speak_1"}[mieng])
    for e in ("01", "02", "04", "05", "06"):
        mo, nham = mi_mo.nang_hd(doc(f"keeper_hd_{e}"), e), doc(f"keeper_hd_{e}_blink")
        if e in ("01", "02"):
            nham = fs.bare_lids(nham, (10, 13), ((6, 26), (38, 60)))  # vệt phấn tím còn lơ lửng trên mí khép
        for mat, a in (("mo", mo), ("nua", mi_nua(mo, nham)), ("nham", nham)):
            F[f"{mat}_{e}"] = (a, e, e if mat == "mo" else f"{e}_blink")
    F["nham_03"] = (doc("keeper_hd_03"), "03", "03")
    FACE, nho, mat_hd, mat_sang = {}, set(), {}, {}
    for k, (a, goc, thap) in F.items():
        m = meta[goc]
        h, w = a.shape[:2]
        x, y = m["x"] - w * m["k"] / 2, m["bottom"] - h * m["k"]
        mat_hd[k] = sang(a, x, y, m["k"])
        FACE[k] = dict(k=m["k"], x=m["x"], bottom=m["bottom"], low=thap)
        # ánh trong mắt trăng khuyết
        g = np.zeros_like(a)
        yy, xx = np.mgrid[:h, :w]
        g[la(a, "#ecd28e", "#c7a05c") & (xx > w * .55) & (yy > h * .17) & (yy < h * .29)] = 255
        if g[..., 3].any() and k.split("_")[1] in ("kep", "01", "02", "04", "05", "06"):
            mat_sang[k] = g
        if g[..., 3].any():
            FACE[k]["glow"] = k if k.split("_")[1] not in ("he", "mo", "tron") else k.split("_")[0] + "_kep"
        nho.add(thap)
    luu_dai("mat", mat_hd, neo_day=True)
    luu_dai("mat_sang", mat_sang, neo_day=True)
    # mặt ở lưới sprite cho mức đồ họa nhẹ
    bx = (59, 26, 101, 70)
    luu_dai("matnho", {t: sang(mi_mo.nang_nho(doc(f"keeper_head_{t}"), t)[bx[1]:bx[3], bx[0]:bx[2]], GX + bx[0], GY + bx[1]) for t in sorted(nho)})
    NG["face_low"] = dict(x=GX + (bx[0] + bx[2]) / 2, bottom=GY + bx[3])

    # Bấc: đúng bản đã duyệt; đuôi rủ sau vai là một lớp riêng
    neo = json.load(open(os.path.join(CU, "anchors.json"), encoding="utf-8"))
    ox, oy = GX + neo["owl_feet_in_keeper"][0] - neo["owl_feet_in_owl_sprite"][0], GY + neo["owl_feet_in_keeper"][1] - neo["owl_feet_in_owl_sprite"][1]
    for i in range(4):
        luu(sang(doc(f"owl_idle_{i}"), ox, oy, suc=.7), f"bac_{i}.png")
        g = {0: "owl_glow", 1: "owl_glow_breath", 3: "owl_glow_tilt"}.get(i)
        luu(doc(g) if g else np.zeros_like(doc("owl_glow")), f"bac_glow_{i}.png")
    luu(sang(doc("owl_tail"), ox, oy, suc=.7), "bac_duoi.png")
    luu(doc("owl_icon"), "owl_icon.png")
    BAC = dict(x=ox + 20, bottom=oy + 84)

    # tay nhìn từ trên xuống: cũng những dáng ấy, can ở góc mặt bàn
    DIEM, ban = {}, {}
    for d in DANG_T + DANG_P:
        if "_" in d:
            continue
        x, y = MOC["mui"][d]["mat"]
        DIEM[d] = dict(x=round(x), y=round(y))
        for t in (d, "treo_" + d):
            vx, vy, _, _ = MOC["vung"]["ban" + d[0]]
            a, da = (np.array(Image.open(os.path.join(KHOI, f"tay_ban_{l}_{t}.png"))) for l in ("ao", "da"))
            q = da[..., 3] > 0
            a[q] = da[q]
            yy, xx = np.nonzero(a[..., 3])
            x0, y0, x1, y1 = xx.min(), 0, xx.max() + 1, yy.max() + 1
            ban[t] = a[y0:y1, x0:x1]
            m = MOC["mui"][t]["ban"]
            DIEM[d]["cham" if t == d else "treo"] = dict(w=int(x1 - x0), h=int(y1 - y0), tx=int(round(m[0] - vx - x0)), ty=int(round(m[1] - vy - y0)))

    luu_dai("ban", ban)

    js = lambda v: json.dumps(v, ensure_ascii=False)
    open(os.path.join(ROOT, "src", "lib", "keeperArt.ts"), "w", encoding="utf-8", newline="\n").write(f"""// Sinh bởi art/nguyet_v2/vao_phong.py: chỗ đặt Nguyệt và Bấc trong khung 640×360 (x: tâm ngang, bottom: cạnh dưới).
export const OWL = {js(BAC)};
/** Đầu, thân trên (nhấc theo hơi thở), thân dưới và hai tay (yên trên bàn), bóng đổ lên khăn, mặt ở lưới sprite (đồ họa nhẹ). */
export const NGUYET = {js(NG)};
/** Mặt theo "mắt_miệng" (hoặc "mắt_biểu cảm"): lớp mặt giữ điểm ảnh concept, mỗi ô bằng k điểm ảnh khung; low: mặt ở lưới sprite; glow: ánh mắt. */
export const FACE = {js(FACE)};
export type FaceKey = keyof typeof FACE;
/** Dáng chỉ bài: T là tay trái của nàng (bên phải người xem), P là tay phải; số là cột lá trên bàn (cm). x, y: đầu ngón ở góc mặt Nguyệt;
 * cham, treo: ảnh nhìn từ trên xuống lúc chạm lá và lúc còn treo trên lá (tx, ty: đầu ngón trong ảnh ấy). */
export const POINT = {js(DIEM)};
export type PointPose = keyof typeof POINT;
/** Các khung của Nguyệt chồng dọc trong một tệp mỗi bộ: ô w×h, cách nhau một hàng trống, frames là tên khung từ trên xuống. */
export type Sheet = {{ src: string; w: number; h: number; frames: string[] }};
export const SHEETS: Record<{' | '.join(map(js, DAI))}, Sheet> = {js(DAI)};
""")
    if len(sys.argv) > 1:
        soi(sys.argv[1], T, B, dau, F, meta, ox, oy)


def soi(p, T, B, dau, F, meta, ox, oy):
    """ảnh soi: các dáng tay trên nền phòng, và các mặt"""
    nen = np.full((360, 640, 4), (70, 86, 140, 255), np.uint8)
    o = []
    for d in DANG:
        a = nen.copy()
        k = B[d][..., 3:] / 255
        a[..., :3] = a[..., :3] * (1 - k) + B[d][..., :3] * k
        dat(a, dau, 0, 0)
        dat(a, T[d], 0, 0)
        o.append(Image.fromarray(a[175:295, 225:425 if d[0] != "P" else 425]))
    W = Image.new("RGB", (5 * 600, 5 * 370))
    for i, im in enumerate(o):
        W.paste(im.resize((600, 360), 0).convert("RGB"), (i % 5 * 600, i // 5 * 370))
    W.save(p)
    W = Image.new("RGB", (7 * 300, 4 * 340), (30, 24, 40))
    for i, (k, (a, _, _)) in enumerate(F.items()):
        im = Image.fromarray(a).resize((a.shape[1] * 4, a.shape[0] * 4), 0)
        W.paste(im, (i % 7 * 300, i // 7 * 340), im)
    W.save(p.replace(".png", "_mat.png"))


if __name__ == "__main__":
    main()
