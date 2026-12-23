"""Nguyệt ngồi sau bàn, dựng khối: thân CC0 (body.npz) nắn cho ra mặt nàng, áo lụa vạt chéo, tóc, bím, mũ trùm, trang sức, hai tay
thật từ hand_rig. Áo choàng và tay áo trả về dạng vải thô, dung.py thả cho rơi lên người (mô phỏng vải).

Toạ độ thân: cm, mặt quay về -y, sàn z = 0, người cao 164. vao_canh() đưa về toạ độ cảnh: ngồi thì mắt cao hơn mặt bàn 46 cm."""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import geo
import hand_rig as hr
from khoi import cau, dat, luoi, muot, ong, rx, ry, rz, unit, vat

DOI = np.array([0.0, 20.0, -107.5])
CO = np.array([0.0, -2.0, 138.0])          # đốt cổ: đầu ngửa và nghiêng quanh đây
NGUA, NGHIENG = -6.0, 2.0
MAT = {1: np.array([3.86, -12.05, 153.3]), -1: np.array([-3.86, -12.05, 153.3])}
PHONG_MAT = 1.42
MAU = dict(da="#b07a72", moi_tren="#8a4852", moi_duoi="#a85f63", phan_mat="#6a4f86", ke_mat="#241627", ma="#b86f6b", may="#584a63")
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
buoc = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def vao_canh(V, dau=None):
    """dau: 1 nếu cả vật theo đầu, 0 theo thân, None thì chuyển dần ở cổ"""
    V = np.asarray(V, float)
    w = buoc(V[:, 2], 134, 143)[:, None] if dau is None else dau
    H = (V - CO) @ (rz(-3) @ ry(NGHIENG) @ rx(NGUA)).T + CO
    return V * (1 - w) + H * w + DOI


def _than():
    d = np.load(os.path.join(HERE, "..", "body.npz"))
    V, F = d["V"].astype(float), d["F"]
    # nắn mặt: mắt to hơn, hàm thon hơn, cổ mảnh hơn, mũi nhỏ hơn
    for s in (1, -1):
        c = np.array([3.286 * s, -12.15, 153.44])
        w = np.exp(-(((V - c) * [0.92, 0.7, 1.2]) ** 2).sum(1) / (2 * 1.75**2))
        V = V + w[:, None] * ((V - c) * (PHONG_MAT - 1) * [1, 0.5, 0.95] + (MAT[s] - c))
    w = buoc(149.5 - V[:, 2], 0, 7) * buoc(V[:, 2], 137, 141)
    V[:, 0] *= 1 - 0.17 * w
    V[:, 2] += np.where(V[:, 2] < 150, (150 - V[:, 2]) * 0.10 * buoc(V[:, 2], 138.5, 142), 0) * (V[:, 1] < -4)      # nửa dưới mặt ngắn lại
    w = buoc(V[:, 2], 134, 138) * buoc(-V[:, 2], -143, -139.5)
    V[:, 0] *= 1 - 0.10 * w
    m = np.exp(-(V[:, 0] ** 2) / 4) * np.exp(-((V[:, 2] - 150) ** 2) / 4) * (V[:, 1] < -13)
    V[:, 0] *= 1 - 0.12 * m
    # khoé miệng hơi nhếch
    for k in (1, -1):
        w = np.exp(-(((V[:, 0] - 2.3 * k) / 1.1) ** 2)) * np.exp(-((V[:, 2] - 146.9) ** 2) / (2 * 1.2**2)) * (V[:, 1] < -10)
        V[:, 2] += 0.55 * w
    # môi đầy hơn một chút
    m = np.exp(-((V[:, 0] / 2.4) ** 4)) * np.exp(-((V[:, 2] - 146.8) ** 2) / (2 * 1.1**2)) * (V[:, 1] < -13)
    V[:, 1] -= 0.22 * m
    return V, F


def phap_tuyen(V, F):
    F = np.asarray(F)
    n = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]])
    N = np.zeros_like(V)
    for k in range(4):
        np.add.at(N, F[:, k], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)


def _ke(F, n):
    """cạnh kề (hai chiều) để làm mượt"""
    F = np.asarray(F)
    E = np.unique(np.sort(np.vstack([F[:, [k, (k + 1) % 4]] for k in range(4)]), 1), axis=0)
    a, b = np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]]
    return a, b, np.maximum(np.bincount(a, minlength=n), 1)


def _muot(X, ke, lan, giu=0.0):
    a, b, d = ke
    X0 = X
    for _ in range(lan):
        S = np.zeros_like(X)
        np.add.at(S, a, X[b])
        X = S / (d[:, None] if X.ndim > 1 else d) * (1 - giu) + X0 * giu
    return X


def _chon(V, F, ok):
    F = np.asarray(F)
    F = F[ok[F].all(1)]
    u = np.unique(F)
    i = np.full(len(V), -1)
    i[u] = np.arange(len(u))
    return u, i[F]


def nua_co(z):
    """nửa bề rộng cổ áo chữ V ở độ cao z"""
    return 5.6 * np.clip((np.asarray(z, float) - 118.5) / 18.5, 0, 1.3) ** 0.85


def nguoi():
    V, F = _than()
    N = phap_tuyen(V, F)
    o = []
    x, y, z = V.T
    # màu da: môi, phấn mắt, viền mắt, má
    C = np.tile(hexc(MAU["da"]), (len(V), 1))

    def to(ten, w):
        nonlocal C
        w = np.clip(w, 0, 1)[:, None]
        C = C * (1 - w) + hexc(MAU[ten]) * w

    truoc = y < -6
    for s in (1, -1):
        dx, dz = (x - MAT[s][0]) * s / 1.16, (z - MAT[s][2]) / 1.12
        to("ma", 0.55 * np.exp(-(((dx - 0.9) / 2.0) ** 2 + ((dz + 3.6) / 1.5) ** 2)) * truoc)
        to("phan_mat", 0.95 * np.exp(-(((dx - 0.35) / 2.1) ** 4 + ((dz - 0.75) / 1.05) ** 4)) * truoc)
        to("ke_mat", 1.3 * np.exp(-(((dx - 0.12) / 1.86) ** 6 + ((dz - 0.16) / 0.80) ** 6)) * truoc)
    half = 2.25
    q = np.clip(1 - (np.abs(x) / half) ** 2, 0, 1)
    nhech = 0.55 * np.exp(-(((np.abs(x) - 2.3) / 1.1) ** 2))
    tren = nhech + 147.05 + 1.05 * q**0.75 - 0.32 * np.exp(-(x / 0.42) ** 2)
    duoi = nhech + 146.95 - 1.35 * q**0.8
    giua = nhech + 146.95 + 0.12 * np.cos(x * 1.5)
    moi = truoc & (y < -13.2) & (np.abs(x) < half)
    to("moi_tren", 1.0 * (moi & (z >= giua) & (z < tren)))
    to("moi_duoi", 1.0 * (moi & (z < giua) & (z > duoi)))
    # da chỉ cần đầu, cổ và khoảng ngực trong cổ áo
    lo = (z > 134) | ((np.abs(x) < nua_co(z) + 2.2) & (z > 112) & (y < 0))
    u, f = _chon(V, F, lo)
    o.append(vat("da_nguoi", vao_canh(V[u]), f, "da", True, mau=C[u]))

    # mắt: cầu mắt có tròng, nhìn về phía khách
    for s in (1, -1):
        r = 1.2 * PHONG_MAT * 0.985
        e = cau("mat", "mat", (0, 0, 0), (r,) * 3, nu=48, nv=40)
        d = unit([-0.03 * 0 - MAT[s][0] / 246, -1, 0.02])
        g = np.degrees(np.arccos(np.clip(e["V"] @ d / r, -1, 1)))
        c = np.tile(hexc("#c9bfd6"), (len(g), 1))
        c[g < 30] = hexc("#3b2a5e")
        c[g < 26.5] = hexc("#c08a3c")
        c[(g < 26.5) & (e["V"][:, 2] > 0.18)] = hexc("#7a4f2a")
        c[g < 11.5] = hexc("#140c18")
        e["V"] = vao_canh(e["V"] + MAT[s] + [0, 0.10, 0], 1)
        o.append(dict(e, mau=c))
    da = lambda px, pz: float(y[(np.abs(x - px) < 0.45) & (np.abs(z - pz) < 0.45) & truoc].min())
    for s in (1, -1):                                                   # lông mày
        P = np.array([(s * a, da(s * a, b) - 0.02, b) for a, b in ((1.9, 156.35), (3.2, 157.0), (4.9, 157.2), (6.3, 156.3), (7.0, 155.3))])
        o.append(ong("long_may", "toc_toi", vao_canh(muot(P, 20), 1), np.interp(np.linspace(0, 1, 20), [0, .25, .7, 1], [.20, .34, .24, .06]), 6))
        # mi trên: nét dày cong ra đuôi mắt
        P = []
        for a, b in ((-1.75, -0.18), (-1.05, 0.56), (0, 0.90), (1.15, 0.70), (1.95, 0.16), (2.65, 0.55)):
            px, pz = MAT[s][0] + s * a, MAT[s][2] + b
            P.append((px, da(px, pz) - 0.10, pz))
        o.append(ong("mi_mat", "ke_mat", vao_canh(muot(P, 24), 1), np.interp(np.linspace(0, 1, 24), [0, .4, .85, 1], [.08, .20, .18, .03]), 6))

    # áo lụa: ống vải quanh thân (vòng lồi theo từng độ cao, bắc qua ngực), xếp nếp quạt về thắt lưng, vạt trái đè vạt phải
    nt = 300
    ang = np.linspace(-np.pi, np.pi, nt, endpoint=False)                 # 0 là phía trước
    cao = np.linspace(100.5, 138.5, 90)
    R = np.zeros((len(cao), nt))
    ao = (np.abs(x) < 17) & (z < 140)
    for i, zz in enumerate(cao):
        P = V[ao & (np.abs(z - zz) < 0.7)]
        t = np.linspace(-np.pi, np.pi, 60, endpoint=False)
        h = np.array([np.max(P[:, 0] * np.sin(q) - (P[:, 1] + 1) * np.cos(q)) for q in t])
        r = np.array([min(h[j] / np.cos(t[j] - q) for j in range(60) if np.cos(t[j] - q) > 0.3) for q in t])
        R[i] = np.interp(ang, np.r_[t, np.pi], np.r_[r, r[0]])
    for _ in range(14):                                                # vải mượt hơn thân
        R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4
        R = (np.roll(R, 1, 1) + 2 * R + np.roll(R, -1, 1)) / 4
    A, Z = np.meshgrid(ang, cao)
    gx = R * np.sin(A)
    trai = gx < np.where(Z > 118.5, 0, (118.5 - Z) * 0.24)
    goc = np.where(trai, np.arctan2(gx - 4.5, Z - 84), np.arctan2(gx + 3.5, Z - 84)) * 58 + 0.35 * np.sin(Z * 0.3)
    sau = np.abs(np.sin(goc / 2))
    nep = (0.42 * sau**0.6 - 0.22) * (np.abs(A) < 1.9) * np.clip((Z - 100) / 6, 0.35, 1)
    mep = np.where(Z > 118.5, np.abs(gx) - nua_co(Z), np.where(trai, (118.5 - Z) * 0.24 - gx, 9))
    vien = np.abs(A) < 1.5
    nep = np.where((mep < 1.3) & vien, 0.30, nep) + 0.35 * trai * vien
    R2 = R + 0.75 + nep
    G = np.stack([R2 * np.sin(A), -1 - R2 * np.cos(A), Z], -1)
    khoet = (np.abs(gx) < nua_co(Z)) & (Z > 118.5) & (np.abs(A) < 1.4)
    k = khoet[:-1] & khoet[1:]
    k = k & np.roll(k, -1, 1)
    o.append(luoi("ao_lua", "lua_ao", vao_canh(G.reshape(-1, 3), 0).reshape(G.shape), True, bo=k, day=0.25, nep=sau.ravel()))
    # nẹp cổ áo: dải vải mềm chạy theo chữ V, vắt chéo xuống đai
    def mat_ao(px, pz):
        i = np.argmin(np.abs(cao - pz))
        j = np.argmin(np.abs(R[i] * np.sin(ang) - px) + 99 * (np.abs(ang) > 1.5))
        return -1 - (R[i, j] + 1.15) * np.cos(ang[j])
    for zz, sg in ((np.linspace(136.5, 103, 40), -1), (np.linspace(136.5, 119, 26), 1)):
        px = np.where(zz > 118.5, sg * nua_co(zz), (118.5 - zz) * 0.24)
        P = np.array([(a, mat_ao(a, b), b) for a, b in zip(px, zz)])
        P = muot(P[::3], 60)
        o.append(ong("nep_co", "lua_ao", vao_canh(P, 0), 0.62, 8, up=(0, -1, 0.1), flat=0.5))
    # đai lưng
    ang = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    G = []
    for zz in np.linspace(101.0, 109.6, 9):
        P = V[ao & (np.abs(z - zz) < 1.2)]
        r = np.array([np.max(P[:, 0] * np.sin(t) - (P[:, 1] + 2) * np.cos(t)) for t in ang])
        r = np.array([min(r[j] / max(np.cos(ang[j] - t), 0.2) for j in range(72) if np.cos(ang[j] - t) > 0.2) for t in ang])
        r += 1.9 + 0.18 * np.cos((zz - 101) * 2.4)
        G.append(np.column_stack([r * np.sin(ang), -2 - r * np.cos(ang), np.full(72, zz)]))
    G = np.array(G)
    o.append(luoi("dai_lung", "dai", np.array([vao_canh(g, 0) for g in G]), True))
    # dây chuyền trăng
    P = muot([(-4.6, -7.4, 137), (-3.2, da(-3.2, 131) - 0.3, 131), (-1.2, da(-1.2, 126.6) - 0.35, 126.6), (0, da(0, 125.4) - 0.4, 125.4), (1.2, da(1.2, 126.6) - 0.35, 126.6), (3.2, da(3.2, 131) - 0.3, 131), (4.6, -7.4, 137)], 50)
    o.append(ong("day_chuyen", "vang", vao_canh(P, 0), 0.14, 5))
    o.append(liem("mat_trang", vao_canh(np.array([[0, da(0, 123.4) - 0.7, 123.2]]), 0)[0], 1.75))
    return o, (V, F, N)


def liem(ten, c, r, doc=0.0):
    t = np.linspace(0.62, 2 * np.pi - 0.62, 26) + np.pi * 0
    w = np.sin((t - 0.62) / (2 * np.pi - 1.24) * np.pi) ** 0.8
    P = np.column_stack([r * 0.8 * np.cos(t), np.zeros(26), r * np.sin(t)]) @ ry(doc).T
    return ong(ten, "vang", P + c, 0.09 + 0.34 * w * r / 1.75, 7)


def toc(than):
    V, F, N = than
    x, y, z = V.T
    o = []
    nguong = np.maximum(140.5, 162.9 - 2.0 * np.maximum(y + 12.0, 0) - 0.03 * np.abs(x) ** 1.6)
    u, f = _chon(V, F, (z > nguong) & (z > 141))
    o.append(vat("da_dau", vao_canh(V[u] + N[u] * 0.9, 1), f, "toc", True))
    rng = np.random.default_rng(5)

    def lon(P, r, k=1.0, mat="toc", ten="lon_toc", dau=1, n=34, song=0.0):
        P = muot(P, n)
        if song:                                                         # gợn sóng, mạnh dần về ngọn
            t = np.linspace(0, 1, n)
            P = P + np.column_stack([np.sin(t * 13 + rng.uniform(0, 1.6)), 0.5 * np.cos(t * 13 + rng.uniform(0, 1.6)), 0 * t]) * (song * np.clip(t * 1.8 - 0.45, 0, 1))[:, None]
        ra = P - np.column_stack([np.zeros(n), np.full(n, -3.0), np.clip(P[:, 2], 140, 153)])
        ra /= np.linalg.norm(ra, axis=1)[:, None]
        s = np.linspace(0, 1, n)
        rr = r * np.interp(s, [0, 0.12, 0.6, 1], [0.35, 0.9, 1.0, 0.18 * k])
        o.append(ong(ten, mat, vao_canh(P, dau), rr, 9, up=ra, flat=0.55))

    for s in (1, -1):
        for i in range(9):                                              # mái rẽ ngôi ôm hai bên trán
            t = i / 8
            j = rng.normal(0, 0.2, 6)
            lon([(s * (0.1 + 0.2 * t), -9.8 + 5.5 * t, 165.0 + 0.3 * t), (s * (1.9 + 1.2 * t + j[0]), -13.9 + 4.6 * t, 162.9 + 0.9 * t),
                 (s * (4.6 + 2.0 * t + j[1]), -14.9 + 3.8 * t, 159.3 + 1.2 * t), (s * (6.9 + 1.6 * t + j[2]), -13.5 + 3.2 * t, 154.6 + 0.8 * t), (s * (7.7 + 1.5 * t), -12.2 + 2.6 * t, 149.6 - 2.2 * t)], 1.05, 0.5)
        for i in range(11):                                             # tóc dài hai bên má xuống vai
            t = i / 10
            j = rng.normal(0, 0.35, 6)
            if s > 0:
                lon([(s * 0.4, -5 + 6 * t, 164.6), (s * (5.4 + 0.8 * t), -8.8 + 5 * t, 161.2), (s * (8.6 + 1.6 * t), -9.8 + 4.4 * t, 154), (s * (8.2 + 3.6 * t + j[0]), -11.4 + 3.8 * t, 147.5),
                     (s * (7.6 + 5.6 * t + j[1]), -13.2 + 3.4 * t, 142), (s * (8.8 + 4.6 * t + j[2]), -14.0 + 3.4 * t, 137.4), (s * (6.6 + 3.6 * t), -13.2 + 3.0 * t, 134.0)], 1.7, 2.4, song=0.95)
            else:
                lon([(s * 0.4, -5 + 6 * t, 164.6), (s * (5.4 + 0.8 * t), -8.8 + 5 * t, 161.2), (s * (8.6 + 1.6 * t), -10.0 + 4.4 * t, 154), (s * (8.4 + 3.4 * t + j[0]), -11.6 + 3.6 * t, 147.5),
                     (s * (8.2 + 3.6 * t + j[1]), -13.2 + 3.0 * t, 141.5), (s * (9.2 + 1.4 * t), -14.0 + 1.8 * t, 137.2)], 1.7, 3.4, song=0.75)
    # bím tóc đặt trên ngực trái người xem, ba lọn đan thật
    C = muot([(-9.4, -12.3, 139.5), (-10.2, -15.2, 134.0), (-9.6, -17.3, 127.5), (-8.8, -19.7, 121.0), (-8.0, -20.2, 114.5), (-7.7, -18.9, 108.6)], 160)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    ra = np.array([-0.12, -1.0, 0.18]) - T * (T @ np.array([-0.12, -1.0, 0.18]))[:, None]
    ra /= np.linalg.norm(ra, axis=1)[:, None]
    ngang = np.cross(ra, T)
    s = np.linspace(0, 1, 160)
    a = np.interp(s, [0, 0.1, 0.8, 1], [2.2, 2.6, 1.9, 1.2])
    for k in range(3):
        ph = 2 * np.pi * (s * 2.9 + k / 3)
        P = C + ngang * (a * np.sin(ph))[:, None] + ra * (a * 0.50 * np.sin(2 * ph))[:, None]
        o.append(ong("bim", "toc", vao_canh(P), a * 0.72, 10, up=ra, flat=0.72))
    e, d = C[-1], T[-1]
    for i in range(7):                                                  # đuôi bím
        q = rng.normal(0, 1, 3) * [0.75, 0.35, 0]
        o.append(ong("duoi_bim", "toc", vao_canh(muot([e - d, e + d * 2.5 + q, e + d * 5.5 + q * 1.5, e + d * (8.4 + i * 0.25) + q * 0.7], 16)), np.interp(np.linspace(0, 1, 16), [0, .4, 1], [.6, .8, .12]), 7))
    for at in (0.03, 0.36, 0.985):                                       # vòng vàng giữ bím
        i = int(at * 159)
        t = np.arange(24) * 2 * np.pi / 24
        R = a[i] * 1.42
        P = C[i] + np.outer(np.cos(t), ngang[i]) * R + np.outer(np.sin(t), ra[i]) * R * 0.78
        o.append(ong("vong_bim", "vang", vao_canh(P), 0.34, 7, close=True))
    # khuyên tai mặt trời ở tai trái nàng (phải người xem)
    e = np.array([9.6, -15.8, 147.2])
    o.append(ong("day_khuyen", "vang", vao_canh([e + [0, 0, 1.6], e + [0, 0, -1.2]], 1), 0.12, 5))
    c = e + [0, -0.9, -3.4]
    t = np.arange(24) * 2 * np.pi / 24
    o.append(ong("khuyen", "vang", vao_canh(np.column_stack([c[0] + 1.75 * np.cos(t), np.full(24, c[1]), c[2] + 1.75 * np.sin(t)]), 1), 0.24, 6, close=True))
    o.append(cau("tam_khuyen", "vang", vao_canh([c], 1)[0], (0.75, 0.35, 0.75), nu=12, nv=8))
    for i in range(8):
        w = np.array([np.cos(i * np.pi / 4), 0, np.sin(i * np.pi / 4)])
        o.append(ong("tia_khuyen", "vang", vao_canh([c + w * 0.8, c + w * 1.7], 1), 0.13, 5))
    return o


# mép mũ trùm nhìn từ trước (nửa phải), từ ngực vòng lên đỉnh: x, y, z theo thân
VANH = np.array([(3.2, -10.8, 134.4), (9.0, -11.6, 134.8), (14.0, -11.4, 138.2), (15.6, -11.6, 144.0), (14.4, -12.6, 151.0), (12.0, -13.8, 158.0), (8.6, -14.8, 164.0), (4.6, -15.4, 167.6), (0, -15.8, 169.2)])


def mu():
    """mũ trùm: mặt cong từ mép trước ra sau gáy, rồi đổ xuống thành cổ áo; có nếp chảy từ đỉnh xuống vai"""
    n, m = 121, 46
    nua = muot(VANH, 61)
    vanh = np.vstack([nua * [-1, 1, 1], nua[::-1][1:]])
    vanh = np.vstack([nua * [-1, 1, 1], nua[::-1][1:]])                  # trái dưới → đỉnh → phải dưới
    ph = np.linspace(-1, 1, n)
    G = np.zeros((m, n, 3))
    for i in range(m):
        s = i / (m - 1)
        lui = 24.5 * np.sin(s * np.pi / 2) ** 1.05                         # độ lùi về gáy
        co = np.cos(np.clip((s - 0.42) / 0.58, 0, 1) * np.pi / 2) ** 0.62   # khép lại phía sau
        phinh = 1 + 0.10 * np.sin(min(s / 0.5, 1) * np.pi / 2)
        tam = np.array([0, 0, 147.0])
        P = vanh.copy()
        P[:, 0] = vanh[:, 0] * phinh * (0.10 + 0.90 * co)
        P[:, 2] = tam[2] + (vanh[:, 2] - tam[2]) * (1 + 0.05 * np.sin(s * np.pi)) * np.where(vanh[:, 2] > tam[2], 0.22 + 0.78 * co, 1.0)
        P[:, 1] = vanh[:, 1] + lui + 3.0 * s * np.clip((147 - vanh[:, 2]) / 12, 0, 1)
        f = np.sin(np.abs(ph) * 21 + 5 * s) * 0.5 + np.sin(np.abs(ph) * 11 - 7 * s + 1) * 0.6 + 0.35 * np.sin(ph * 5 + 9 * s)
        am = 0.75 * np.sin(np.clip(s * 1.25, 0, 1) * np.pi) * (0.4 + 0.6 * np.abs(ph))
        ra = P - np.array([0, 2, 148])
        ra /= np.linalg.norm(ra, axis=1)[:, None]
        nep = 2.6 * buoc(s, 0, 0.09) * (0.55 + 0.45 * np.clip((vanh[:, 2] - 136) / 8, 0, 1))        # nẹp trước loe ra để thấy bản vải
        G[i] = P + ra * (f * am + nep)[:, None]
    w = lambda g: np.array([vao_canh(q) for q in g])
    o = [luoi("mu", "cho_choang", w(G), day=0.35)]
    # nẹp vàng dọc mép mũ: hai đường song song và mắt cáo ở đỉnh
    v = vao_canh(vanh)
    o.append(ong("nep_mu", "vang", v + [0, -0.25, 0], 0.30, 7))
    o.append(ong("nep_mu2", "vang", vao_canh(G[4]) + [0, -0.35, 0], 0.30, 6))
    t = vao_canh([[0, -16.4, 173.4]])[0]
    a, b = vao_canh([[-4.2, -15.7, 168.2]])[0], vao_canh([[4.2, -15.7, 168.2]])[0]
    o.append(ong("dinh_mu", "vang", np.array([a, t, b]) + [0, -0.3, 0], 0.26, 6))
    o.append(liem("trang_mu", vao_canh([[-14.6, -12.8, 133.4]])[0], 1.3, 20))
    return o


def unit_rows(A):
    return A / (np.linalg.norm(A, axis=1)[:, None] + 1e-9)


# hai tay: khuỷu, cổ tay trong toạ độ cảnh. TAY["phai"] là tay phải của nàng (bên trái người xem)
VAI = {"phai": np.array([-15.8, 20.5, 24.0]), "trai": np.array([15.8, 20.5, 24.0])}
DANG = {
    "nghi": dict(
        trai=dict(khuyu=(25.5, 8.0, 4.6), co=(6.4, -7.2, 3.1), X=(-0.80, -0.60, -0.10), Z=(-0.05, -0.12, 1.0),
                  ngon=dict(thumb=(10, 14, 10, 4, 0), index=(6, 14, 8, -4, 0), middle=(8, 18, 10, 0, 0), ring=(10, 20, 11, 2, 0), pinky=(12, 20, 11, 6, 0))),
        phai=dict(khuyu=(-25.5, 7.0, 4.6), co=(-6.2, -5.4, 5.0), X=(0.95, -0.28, -0.12), Z=(0.10, -0.10, 1.0),
                  ngon=dict(thumb=(12, 14, 12, 0, 0), index=(16, 22, 12, -3, 0), middle=(20, 26, 14, 0, 0), ring=(23, 29, 16, 2, 0), pinky=(26, 29, 16, 5, 0)))),
}


CHI = dict(thumb=(12, 20, 20, 0, 0), index=(6, 10, 5, -2, 0), middle=(30, 48, 28, 0, 0), ring=(38, 55, 31, 1, 0), pinky=(42, 54, 31, 4, 0))
NHAC = dict(thumb=(10, 16, 14, 4, 0), index=(16, 24, 14, -2, 0), middle=(24, 36, 20, 0, 0), ring=(30, 42, 23, 1, 0), pinky=(34, 42, 24, 4, 0))
Y_CHI = -25.0                               # hàng lá bài đầu ngón chạm tới


def vuon(ben, dau_ngon, ngon, chui):
    """tay vươn cho đầu ngón trỏ tới `dau_ngon`: vai và độ dài hai khúc tay cố định, khuỷu gập ra ngoài và xuống; `chui`: bàn tay chúc mấy độ"""
    phai = ben == "phai"
    k = -1.0 if phai else 1.0
    S, T = VAI[ben], np.array(dau_ngon, float)
    h = geo.HANDS.setdefault(phai, hr.Hand(phai))
    tip = np.asarray(h.tip("index", ngon["index"])[0])
    E = S + [6 * k, -12, -18]
    for _ in range(12):
        u = unit((T - E) * [1, 1, 0])
        p = np.radians(chui)
        X = u * np.cos(p) - np.array([0, 0, np.sin(p)])
        ngang = np.cross([0, 0, 1.0], u)
        Z = np.cross(X, ngang)
        Z = Z if Z[2] > 0 else -Z
        Z = unit(Z - 0.16 * k * ngang)
        W = T - hr.frame(X, Z) @ tip
        d = W - S
        L = np.linalg.norm(d)
        if L > 49.0:                                                    # với xa thì vai rướn theo
            S = S + d / L * (L - 49.0)
            d = W - S
            L = np.linalg.norm(d)
        d = d / L
        a = (L * L + 25.0**2 - 24.5**2) / (2 * L)
        cuc = np.array([0.80 * k, 0.10, -0.60])
        cuc = unit(cuc - d * (cuc @ d))
        E = S + d * a + cuc * np.sqrt(max(25.0**2 - a * a, 0))
    return dict(khuyu=E, co=W, X=X, Z=Z, ngon=ngon, vai=S)


def dang_cua(dang):
    """nghi: hai tay đặt trên bàn; T<x>, P<x>: tay trái, tay phải chỉ lá ở cột x cm, tay kia vẫn nghỉ; nhac_T, nhac_P: nhấc tay"""
    if dang == "nghi":
        return DANG["nghi"]
    ben, k = ("trai", 1) if "T" in dang else ("phai", -1)
    if dang.startswith("nhac"):
        return {**DANG["nghi"], ben: vuon(ben, (9 * k, -15.0, 9.0), NHAC, 14)}
    return {**DANG["nghi"], ben: vuon(ben, (float(dang[1:]), Y_CHI, 0.35), CHI, 27)}


def tay(dang="nghi"):
    o, xuong = [], {}
    for ben, d in dang_cua(dang).items():
        i = int(ben == "phai")
        H = hr.frame(d["X"], d["Z"])
        co, kh = np.array(d["co"], float), np.array(d["khuyu"], float)
        nhan = [("index", 0.62), ("ring", 0.62)] if ben == "phai" else [("middle", 0.62)]
        for q in geo.hand(ben == "phai", H, co, 1.0, d["ngon"], unit(kh - co), 200 + 10 * i, nhan, cut=22):
            c = q["C"][:, 2] - 200 - 10 * i
            mat = "da_tay" if c.max() < 0.75 else ("mong" if abs(c[0] - 1) < 0.3 else "vang")
            o.append(vat("ban_tay_" + ben, q["V"], q["F"], mat, True))
        xuong[ben] = (np.array(d.get("vai", VAI[ben])), kh, co)
    return o, xuong


def tay_ao(xuong):
    """tay áo lụa còn thô: ống rộng dần tới miệng, phần chạm bàn trải ra; dung.py thả cho rơi"""
    o = []
    for ben, (v, k, c) in xuong.items():
        ax = unit(c - k)
        P = muot([v + [0, 1, 1.0], v * 0.55 + k * 0.45 + [0, 1.5, 0.5], k + [0, 1.0, 0.6], k + ax * 8 + [0, 0, 0.7], k + ax * 16.5 + [0, 0, 1.0]], 34)
        s = np.linspace(0, 1, 34)
        r = np.interp(s, [0, 0.35, 0.55, 0.8, 1], [7.0, 6.6, 6.6, 8.2, 10.6])
        nt = 88
        t = np.arange(nt) * 2 * np.pi / nt
        T = np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        U = np.array([0, 0, 1.0]) - T * T[:, 2:3]
        U = unit_rows(U + 1e-6)
        S = np.cross(T, U)
        G = P[:, None] + (r[:, None, None]) * (np.cos(t)[None, :, None] * U[:, None] * 0.86 + np.sin(t)[None, :, None] * S[:, None])
        G += (0.75 * np.sin(t * 11 + 0.6 * np.sin(2 * t))[None, :] * np.linspace(0.45, 1, 34)[:, None])[..., None] * (G - P[:, None]) / r[:, None, None]
        am = np.clip(0.55 - G[..., 2], 0, None)
        ngang = (G - P[:, None])[..., :2]
        ngang = ngang / (np.linalg.norm(ngang, axis=-1, keepdims=True) + 1e-6)
        G[..., :2] += ngang * am[..., None] * 0.55
        G[..., 2] = np.maximum(G[..., 2], 0.55 + 0.02 * (np.arange(nt) % 2))
        ghim = np.repeat(np.clip(1 - s / 0.16, 0, 1)[:, None], nt, 1).ravel()
        o.append(luoi("tay_ao_" + ben, "lua_ao", G, True, ghim=ghim, day=0.12))
    return o


COT = dict(ao_choang=124)


def xep_nep(ten, V):
    """nếp dọc của tay áo, thêm vào sau khi vải đã rơi: đáy nếp hẹp, lưng nếp rộng. Trả về (V, nep) với nep = 0 ở đáy nếp"""
    nt = 88
    G = V.reshape(-1, nt, 3)
    s = np.linspace(0, 1, len(G))[:, None]
    t = (np.arange(nt) * 2 * np.pi / nt)[None]
    sau = np.abs(np.sin(6.5 * t + 1.1 * np.sin(2.4 * s) + 0.4 * np.sin(3 * t)))
    du, dv = np.gradient(G, axis=0), np.roll(G, -1, 1) - np.roll(G, 1, 1)
    N = np.cross(du, dv)
    N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    ra = G - G.mean(1, keepdims=True)
    N *= np.sign((N * ra).sum(-1).mean())
    G = G + N * ((0.85 * sau**0.55 - 0.45) * np.interp(s, [0, .3, 1], [.3, .8, 1.0]))[..., None]
    G[..., 2] = np.maximum(G[..., 2], np.where(G[..., 1] < 1.5, 0.25, -99))
    return G.reshape(-1, 3), sau.ravel()


def nep_choang(ten, G):
    """nếp rủ toả từ cổ xuống gấu áo choàng, thêm vào sau khi vải đã rơi"""
    m, n = G.shape[:2]
    s = np.linspace(0, 1, m)[:, None]
    a = np.linspace(0, 1, n)[None]
    N = np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1))
    N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    N *= np.sign((N * (G - [0, 20, 5])).sum(-1).mean())
    f = 34
    w = np.abs(np.sin(a * f + 1.3 * np.sin(a * 9) + 0.8 * np.sin(s * 3 + a * 5))) ** 0.7
    return G + N * ((w * 1.5 - 0.7) * np.interp(s, [0, .25, 1], [0.05, .55, 1.0]))[..., None]


def nguoi_tho(than):
    """thân thô để vải tựa vào: vòng lồi theo từng độ cao, ít mặt cho mô phỏng nhanh"""
    V = than[0]
    ang = np.linspace(0, 2 * np.pi, 36, endpoint=False)
    G = []
    for z in np.arange(97.0, 141, 2.0):
        P = V[np.abs(V[:, 2] - z) < 1.1]
        h = np.array([np.max(P[:, 0] * np.sin(t) - (P[:, 1] + 1) * np.cos(t)) for t in ang])
        r = np.array([min(h[j] / np.cos(ang[j] - t) for j in range(36) if np.cos(ang[j] - t) > 0.25) for t in ang]) + 1.3
        G.append(np.column_stack([r * np.sin(ang), -1 - r * np.cos(ang), np.full(36, z)]))
    return luoi("than_tho", "toi", np.array([vao_canh(g) for g in G]), True)


def ao_choang():
    """áo choàng còn thô: vải xoè từ cổ, vạt trước vén ra hai bên cánh tay"""
    o = []
    tam = np.array([0.0, 19.0])
    for ten, L, mo0, mo1, nr, z0 in (("ao_choang", 74.0, 12, 66, 48, 30.4),):
        nt = COT[ten]
        s = np.linspace(0, 1, nr)
        G = np.zeros((nr, nt, 3))
        for i, t in enumerate(s):
            mo = np.radians(mo0 + (mo1 - mo0) * buoc(t, 0.0, 0.42))
            a = np.linspace(mo, 2 * np.pi - mo, nt)                         # 0 là phía trước (-y)
            rx0, ry0 = 7.6, 8.4
            w = np.array([np.sin(a), -np.cos(a)]).T
            r = t * L
            # vai dốc nhẹ rồi xoè ngang, đủ cao để không cắt tay và người
            z = z0 - 0.20 * r * (r < 22) - (r >= 22) * (4.4 + 0.42 * (r - 22))
            P = np.column_stack([tam[0] + w[:, 0] * (rx0 + r), tam[1] + w[:, 1] * (ry0 + r * 0.92), np.full(nt, z)])
            P[:, 2] += 1.2 * np.sin(a * 13) * t - 3.4 * np.maximum(-w[:, 1], 0) * (1 - t) ** 3
            G[i] = P
        ghim = np.repeat(np.clip(1 - s * L / 5.5, 0, 1)[:, None], nt, 1).ravel()
        o.append(luoi(ten, "cho_choang", G, ghim=ghim, day=0.3, vien=True))
    return o


def cu(quay=0.0, nghieng=0.0, nham=False):
    """Bấc: thân bầu, đầu tròn dẹt, mào tai, đĩa mặt nhạt, mỏ, cánh khép, đuôi; đậu trên vai trái nàng (phải người xem).
    quay, nghieng: đầu xoay quanh trục đứng, nghiêng sang bên (độ); nham: hai mi hạ xuống"""
    than, dau = [], []
    A = lambda ds, c, r, m, R=np.eye(3), ten="cu", **k: ds.append(cau(ten, m, c, r, R, **k))
    A(than, (0, 0, 11.5), (7.4, 6.6, 11.0), "long_cu", rx(-8)); A(than, (0, -2.2, 12.0), (6.0, 5.2, 8.8), "uc_cu", rx(-10), "uc_cu")
    A(dau, (0, -1.4, 23.8), (7.2, 6.0, 6.1), "long_cu")
    for s in (-1, 1):
        A(dau, (s * 2.75, -5.75, 23.3), (3.45, 1.6, 4.1), "mat_cu", ry(s * 12) @ rz(s * 10), "dia_mat")
        if nham:
            A(dau, (s * 2.65, -7.05, 23.6), (1.55, 0.6, 1.5), "uc_cu", rz(s * 10), "mi_cu")
            dau.append(ong("mi_cu", "toi", [(s * 1.4, -7.7, 23.0), (s * 2.65, -7.85, 22.6), (s * 3.9, -7.5, 23.0)], 0.22, 6))
        else:
            A(dau, (s * 2.65, -7.05, 23.7), (1.5, 0.55, 1.5), "ho_phach", rz(s * 10), "mat_bac"); A(dau, (s * 2.55, -7.5, 23.65), (0.74, 0.4, 0.82), "toi", rz(s * 10), "mat_bac")
        dau.append(ong("may_cu", "long_cu", muot([(s * 0.4, -7.7, 24.8), (s * 2.8, -7.4, 26.5), (s * 5.4, -4.6, 28.5), (s * 6.9, -2.4, 30.4)], 14), np.interp(np.linspace(0, 1, 14), [0, .4, 1], [.7, 1.6, .25]), 8))
        A(than, (s * 6.6, 0.6, 11.0), (2.3, 5.2, 9.8), "canh_cu", ry(s * 7) @ rx(-14), "canh_cu")
        for i in range(5):
            than.append(ong("long_canh", "canh_cu", muot([(s * (7.0 - i * 0.1), -2.6 + i * 1.7, 15 - i), (s * (7.7 - i * 0.25), -1.0 + i * 1.6, 8 - i), (s * (5.8 - i * 0.6), 2.0 + i * 1.3, 0.5 - i * 1.4)], 14), np.interp(np.linspace(0, 1, 14), [0, .5, 1], [.5, 1.0, .15]), 7))
        for d in (-1, 0, 1):
            than.append(ong("vuot", "vang", [(s * 2.7 + d * 0.9, -2.6, 1.4), (s * 2.7 + d * 1.2, -4.4, 0.5), (s * 2.7 + d * 1.2, -5.0, -0.7)], [0.5, 0.42, 0.12], 7))
    dau.append(ong("mo", "vang", [(0, -6.6, 23.2), (0, -7.9, 22.3), (0, -7.8, 20.7)], [0.85, 0.65, 0.1], 8))
    for i in range(5):
        than.append(ong("duoi_cu", "canh_cu", [((i - 2) * 1.2, 4.6, 3), ((i - 2) * 1.5, 7.2, -5), ((i - 2) * 1.6, 8.6, -13)], [0.8, 1.15, 0.5], 7))
    R, co = rz(quay) @ ry(nghieng), np.array([0, -1.0, 19.0])
    dau = dat(dat(dat(dau, t=-co), R), t=co)
    return dat(than + dau, rz(-16) @ ry(4) * 0.92, (24.2, 19.5, 26.6))


def vien_vai(P, r=0.28, ten="nep_choang"):
    """ống nẹp vàng chạy theo mép vải đã rơi"""
    return ong(ten, "vang", P, r, 6)
