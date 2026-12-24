"""Cánh tay chỉ bài của Nguyệt, can từ khung động tác (dong_tac.py) rồi tô bằng bảng màu và nét của sprite nàng (paint.py). Mỗi lá một dáng
treo và một dáng chạm, thêm dáng nhấc dùng chung; tay trái T, tay phải P. Hai góc: mat (mắt khách) và ban (nhìn thẳng từ trên xuống).

  python -X utf8 art/blender/canh/tay_chi.py <thư mục làm việc> [mat|ban] [to] [soi]

Có `to` thì chỉ tô lại từ số liệu đã dựng; `soi` ghi thêm ảnh xem. Ra art/nguyet_v2/khoi/tay_{mat,ban}_{da,ao,bong}_<dáng>.png và tay.json."""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import dong_tac as dt
import geo
import hand_rig as hr
import paint
from khoi import unit
from scipy import ndimage as nd

RA = os.path.join(HERE, "..", "..", "nguyet_v2", "khoi")
COT = {"T": (0, 8, 16, 24, 32), "P": (-8, -16, -24, -32)}
M = np.diag([-1.0, 1, 1])
SS = {"mat": 6, "ban": 5}
CO = {"mat": dt.CO, "ban": 1.0}
# góc trên trái và cỡ khung ảnh trong khung 640×360 của cảnh, máy quay như dung.py
GOC = {
    "mat": dict(o=(0, 180), co=(0, 0), at=(0, -200, 64), R=np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float), f=500, c=(320, 88), key=(.50, -.42, .76)),
    "ban": dict(o=(0, 0), co=(0, 0), at=(0, -33.75, 300), R=np.eye(3), f=1600, c=(320, 180), key=(.42, .34, .84)),
}
VUNG = {("mat", "T"): (296, 186, 136, 104), ("mat", "P"): (208, 186, 136, 104), ("ban", "T"): (276, -44, 260, 204), ("ban", "P"): (104, -44, 260, 204)}


def dang(goc):
    """{tên: (bên, tư thế, đầu ngón)}"""
    o = {}
    for b, cot in COT.items():
        for i, x in enumerate(cot):
            K = dt.chi_bai(abs(x), tren=goc == "ban")
            for ten, q in ([("nhac_" + b, K[1])] if i == 0 else []) + [(f"treo_{b}{x}", K[2]), (f"{b}{x}", K[3])]:
                if b == "P":
                    H, W, ngon = q
                    q = (hr.frame(M @ H[:, 0], M @ H[:, 2]), M @ W, ngon)
                h = geo.HANDS.setdefault(b == "P", hr.Hand(b == "P"))
                o[ten] = (b, q, q[1] + q[0] @ np.asarray(h.tip("index", q[2]["index"])[0]) * CO[goc])
    return o


def thon(o, H, W):
    """góc từ trên: thu bề ngang theo chiều dọc tay (cm tính từ cổ tay), thắt ở cổ tay; để nguyên thì cạnh ngoài thẳng từ cẳng tay xuống ngón út"""
    for q in o:
        d = q["V"] - W
        q["V"] = q["V"] - np.outer(d @ H[:, 1] * (1 - np.interp(d @ H[:, 0], (-9, -2.5, .5, 5, 9), (.92, .80, .82, .92, .90))), H[:, 1])
    return o


def vat(goc, b, q):
    phai, k, s = b == "P", -1.0 if b == "P" else 1.0, CO[goc]
    H, W, ngon = q
    S, E = dt.VAI["phai" if phai else "trai"], dt.khuyu(W, k)
    # cẳng tay nằm giữa hướng về khuỷu và đường kéo dài của bàn tay (cổ tay không gãy), nhưng khuỷu không ra ngoài hơn hay cao hơn chỗ cũ:
    # ra ngoài nữa thì ống tay lòi khỏi áo choàng
    T = W + unit(unit(E - W) + unit(H[:, 0] * [-1, -1, 0])) * dt.DUOI
    E = np.array([k * min(T[0] * k, E[0] * k), T[1], E[2] + 1.2])
    o = dt.vat_tho(400, dt.hop("ban", "", (-70, 70), (-69, 0), (-2, 0)))
    tay = geo.hand(phai, H, W, s, ngon, unit(E - W), 200, [("index", .62), ("ring", .62)] if phai else [("middle", .62)], cut=22)
    for r in tay:
        if r["C"][0, 2] >= 202:                                    # nhẫn nới ra một chút, không thì dáng ngoài cùng nhẫn chìm vào ngón, chỉ ló vài chấm
            r["V"] = r["V"].mean(0) + (r["V"] - r["V"].mean(0)) * 1.1
    o += thon(tay, H, W) if goc == "ban" else tay
    o += geo.sleeve(W, E, (0, -.15, -1), 300, open_at=8.5 * s, length=24, r0=4.7 * s, r1=5.8, k=1.0, hang=.5, folds=5, amp=.13, slant=-.75, bend=(S - E) * .4, knee=.5)
    return o


def may(goc, b):
    g = GOC[goc]
    x, y, w, h = VUNG[goc, b]
    return dict(at=g["at"], R=g["R"], f=g["f"], cx=g["c"][0] - x, cy=g["c"][1] - y), (w, h)


if __name__ == "__main__":
    work = sys.argv[1]
    DS = {g: dang(g) for g in GOC}
    D = DS["mat"]
    viec = [(g, b) for g in GOC for b in COT if g in sys.argv or not set(GOC) & set(sys.argv)]
    if "to" not in sys.argv:
        with ThreadPoolExecutor(4) as ex:                          # bốn tiến trình Blender: hai góc × hai tay
            list(ex.map(lambda v: geo.render(os.path.join(work, "".join(v)), may(*v)[1], may(*v)[0], GOC[v[0]]["key"], {n: vat(v[0], q[0], q[1]) for n, q in DS[v[0]].items() if q[0] == v[1]}, ao=2.5, ss=SS[v[0]]), viec))
    os.makedirs(RA, exist_ok=True)
    moc = {}
    for g, b in viec:
        cam, (w, h) = may(g, b)
        x0, y0, _, _ = VUNG[g, b]
        src = os.path.join(work, g + b, "pass")
        for n, (b_, q, tip) in DS[g].items():
            if b_ != b:
                continue
            kieu = dict(sigma=.6, least=4, gap=.12, scrap=1, goc=1.3, loc=2, skin_cut=(.10, .24, .56, .99, 1.1), cloth_cut=(.10, .22, .36, .60, 2.)) if g == "mat" else dict(sigma=1.2, least=9, gap=.14, scrap=3, goc=9, loc=6, skin_cut=(.12, .24, .50, .96, 1.1), cloth_cut=(.12, .24, .38, .62, 2.))
            a, pid = paint.paint(src, n, GOC[g]["key"], np.asarray(GOC[g]["R"])[:, 2], look="sprite", ss=SS[g], tattoo=(q[0], 4.6, .1, 1.45 / CO[g]), cm=1.0, cards=False, **kieu)
            lab, sl = nd.label(pid == 201, np.ones((3, 3)))          # móng khuất chỉ ló một hai ô thì bỏ, lấy lại màu cạnh nó
            for i in range(1, sl + 1):
                if (lab == i).sum() < 4:
                    canh = nd.binary_dilation(lab == i) & (lab != i)
                    U, dem = np.unique(a[canh], axis=0, return_counts=True)
                    a[lab == i] = U[dem.argmax()]
            lien = (pid >= 200) & (pid <= 300)                       # gấu tay áo tưa thành sợi mảnh hay mẩu vụn thì gọt
            pid[(pid == 300) & ~nd.binary_dilation(nd.binary_opening(lien, np.ones((4, 4))), np.ones((3, 3)))] = 0
            lab, sl = nd.label(pid == 300)
            pid[np.isin(lab, 1 + np.nonzero(nd.sum_labels(pid == 300, lab, range(1, sl + 1)) < 25)[0])] = 0
            for lop, m in (("da", (pid >= 200) & (pid < 300)), ("ao", pid == 300)):
                Image.fromarray(np.where(m[..., None], a, 0).astype(np.uint8)).save(os.path.join(RA, f"tay_{g}_{lop}_{n}.png"))
            s = paint.shadow(src, n, 400, SS[g])
            Image.fromarray(((s > .5) * 255).astype(np.uint8)).save(os.path.join(RA, f"tay_{g}_bong_{n}.png"))
            p = geo.screen(cam, tip)[0]
            moc.setdefault(n, {})[g] = [round(p[0] + x0, 1), round(p[1] + y0, 1)]
    for n in D:                                                    # góc không dựng lần này vẫn giữ mốc
        for g, b in VUNG:
            if b == D[n][0] and g not in moc.setdefault(n, {}):
                cam, _ = may(g, b)
                p = geo.screen(cam, DS[g][n][2])[0]
                moc[n][g] = [round(p[0] + VUNG[g, b][0], 1), round(p[1] + VUNG[g, b][1], 1)]
    json.dump(dict(vung={g + b: v for (g, b), v in VUNG.items()}, mui=moc), open(os.path.join(RA, "tay_moc.json"), "w"), indent=1)
    if "soi" in sys.argv:
        for g, k in (("mat", 4), ("ban", 2)):
            if g not in {v[0] for v in viec}:
                continue
            o = []
            for n, (b, _, _) in D.items():
                f = lambda l: Image.open(os.path.join(RA, f"tay_{g}_{l}_{n}.png")).convert("RGBA")
                w, h = f("da").size
                nen = Image.new("RGBA", (w, h), (58, 74, 118, 255))
                sh = np.array(Image.open(os.path.join(RA, f"tay_{g}_bong_{n}.png")))
                q = np.array(nen)
                q[sh > 0] = (40, 48, 84, 255)
                nen = Image.fromarray(q)
                nen.alpha_composite(f("ao"))
                nen.alpha_composite(f("da"))
                o.append(nen.resize((w * k, h * k), 0))
            w, h = o[0].size
            W = Image.new("RGB", (w * 5, h * ((len(o) + 4) // 5)))
            for i, im in enumerate(o):
                W.paste(im.convert("RGB"), (i % 5 * w, i // 5 * h))
            W.save(os.path.join(work, f"soi_{g}.png"))
