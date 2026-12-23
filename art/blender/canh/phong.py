"""Căn phòng, cái bàn và đồ vật trên bàn: kích thước thật (cm). Bàn 120×67,5 cao 74; bục dưới cửa sổ cao 44; cửa sổ trăng đường kính 1,76 m."""
import numpy as np

from khoi import SAN, TUONG, cau, dat, hop, luoi, muot, ong, rx, ry, rz, tien, vat

RNG = np.random.default_rng(11)
CUA = (0.0, 62.0)            # tâm cửa sổ trăng (x, z)
R_CUA = 88.0
BUC = -30.0                  # mặt bục gỗ dưới cửa sổ
# chân đồ vật trên bàn (x, y)
AM, CHEN, SO, NEN_A, NEN_B = (-44.5, -11.0), (-50.0, -31.0), (45.5, -46.0), (45.0, -10.5), (54.0, -19.0)
BAN = (120.0, 67.5)


def cua_so():
    cx, cz = CUA
    a = np.arange(96) * 2 * np.pi / 96
    sec = [(R_CUA, 153), (R_CUA, 143), (R_CUA - 3.5, 140.5), (R_CUA - 9, 140.5), (R_CUA - 11, 143), (R_CUA - 11, 158)]
    G = np.array([[(cx + r * np.cos(t), y, cz + r * np.sin(t)) for r, y in sec] for t in a])
    o = [dat(luoi("khung_cua", "go_cua", np.vstack([G, G[:1]]), smooth=True))]
    R = R_CUA - 9
    thanh = lambda x0, x1, z0, z1, t=2.1: o.append(hop("song_cua", "go_cua", (cx + x0 - (t if x0 == x1 else 0), cx + x1 + (t if x0 == x1 else 0)), (145, 150), (cz + z0 - (t if z0 == z1 else 0), cz + z1 + (t if z0 == z1 else 0))))
    h = lambda x: float(np.sqrt(max(R * R - x * x, 0)))
    for s in (-1, 1):
        thanh(s * 43, s * 43, -h(43), h(43), 2.5)
        thanh(s * 65, s * 65, -h(65), h(65), 1.6)
        lo, hi = sorted((s * 43, s * h(44)))
        for zz in (1, -1):
            thanh(lo, hi, zz * 44, zz * 44, 1.5)
            lo2, hi2 = sorted((s * 43, s * 54))
            thanh(lo2, hi2, zz * 32, zz * 32, 1.5)
            thanh(s * 54, s * 54, *sorted((zz * 32, zz * h(54))), 1.5)
    return o


def ngoai_troi():
    """núi, sương và hồ sau cửa sổ: các lớp phẳng ở xa dần, tự sáng"""
    hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    zt = np.array([-500.0, -76, 44, 244, 504, 900])
    o = [vat("troi", [(xx, 1500, zz) for zz in zt for xx in (-900, 900)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)], "troi",
             mau=np.array([hexc(c) for c in ("#8fa5cc", "#a7bade", "#9fb3da", "#7f95c4", "#5c70a4", "#46578a") for _ in range(2)]))]
    x = np.linspace(-900, 900, 420)
    x0 = x
    nui = lambda seed, z0, a: z0 + sum(a / (k + 1) * np.sin(x / 900 * np.pi * (k + 1) * 1.35 + seed * (k + 2)) for k in range(6))
    for i, (y, z0, a, seed) in enumerate(((1300, 6, 70, 1.3), (1050, -66, 56, 4.1), (820, -112, 42, 2.2), (620, -146, 28, 5.0))):
        z = nui(seed, z0, a) + 0.0009 * np.abs(x) ** 1.75 * (1 - i * 0.15)
        g = np.random.default_rng(20 + i)                              # sống núi gồ ghề, lớp gần lởm chởm ngọn cây
        for f, h in ((0.021, 9), (0.047, 6), (0.11, 3.5), (0.31, 2.2 + i)):
            z += h * (1 - 2 * np.abs(np.sin(x * f + g.uniform(0, 6)))) * g.uniform(0.7, 1.2)
        z += g.uniform(0, 1.5 + 2.4 * i, len(x))
        V = np.vstack([np.column_stack([x, np.full(420, y), np.full(420, -700.0)]), np.column_stack([x, np.full(420, y), z])])
        V = np.vstack([V[:420] * [1, 1, 0] + np.column_stack([0 * x, 0 * x, z - 190]), V])
        V[420:840, 2] = -900
        V = np.vstack([V[420:840], V[:420], V[840:]])                 # đáy, lưng chừng (sương), đỉnh
        F = [(j * 420 + k, j * 420 + k + 1, (j + 1) * 420 + k + 1, (j + 1) * 420 + k) for j in range(2) for k in range(419)]
        dinh, suong = (("#8296c2", "#a3b5da"), ("#677cab", "#92a6cf"), ("#4e6292", "#7d92bf"), ("#36476f", "#61769f"))[i]
        o.append(vat(f"nui_{i}", V, F, f"nui_{i}", mau=np.array([hexc(suong)] * 840 + [hexc(dinh)] * 420)))
    # trăng lưỡi liềm, phía trên vai phải của nàng
    t = np.linspace(-1, 1, 40)
    ngoai = np.column_stack([np.cos(t * 1.95), np.sin(t * 1.95)])
    trong = np.column_stack([-0.46 + 0.935 * np.cos(t * 1.475), 0.935 * np.sin(t * 1.475)])
    q = np.vstack([ngoai, trong]) @ np.array([[0.92, -0.39], [0.39, 0.92]]) * 42
    V = np.column_stack([q[:, 0] - 121, np.full(80, 1480.0), q[:, 1] + 148])
    o.append(vat("trang", V, [(k, k + 1, 41 + k, 40 + k) for k in range(39)], "trang"))
    return o


def sach(x, y, z, w, h, d, mau, nghieng=0.0):
    """cuốn sách đứng, gáy quay ra trước (phía -y); nghieng: độ ngả quanh trục y, chân giữ trên kệ"""
    o = [hop("sach", mau, (0, w), (0, d), (0, h), 0.35), hop("ruot_sach", "giay_cu", (0.35, w - 0.35), (0.6, d + 0.05), (h - 0.05, h + 0.12), 0)]
    for zz in (0.14, 0.80):
        o.append(hop("gan_sach", "chi_vang" if RNG.random() < 0.55 else mau, (-0.06, w + 0.06), (-0.1, 0.5), (h * zz, h * zz + 0.7), 0.1))
    return dat(o, ry(nghieng), (x, y, z))


def binh(x, y, z, r, h, kieu=0):
    ho = [[(0.45, 0), (0.62, 0.04), (0.98, 0.26), (1, 0.42), (0.82, 0.62), (0.42, 0.76), (0.30, 0.84), (0.30, 0.93), (0.44, 1), (0.34, 1), (0.24, 0.93)],
          [(0.50, 0), (0.72, 0.05), (1, 0.45), (0.96, 0.66), (0.70, 0.84), (0.52, 0.90), (0.52, 0.95), (0.66, 1), (0.54, 1), (0.42, 0.94)],
          [(0.55, 0), (0.9, 0.15), (1, 0.5), (0.8, 0.82), (0.55, 0.93), (0.6, 1), (0.48, 1), (0.4, 0.93)]][kieu]
    return [tien("binh", "gom", [(a * r, b * h) for a, b in ho], (x, y, z), 30)]


def ke(s):
    """kệ sách một bên (s = -1 trái, 1 phải): thùng gỗ sâu 30 cm, bốn đợt, đồ đặt đúng trên mặt ván"""
    x0, x1 = (-216, -112) if s < 0 else (112, 216)
    y0, y1 = 120.0, TUONG
    o = [hop("hau_ke", "hau_ke", (x0, x1), (y1 - 1.5, y1), (SAN, 176), 0)]
    for x in (x0, x1 - 5):
        o.append(hop("than_ke", "go_ke", (x, x + 5), (y0, y1), (SAN, 176)))
    dot = [SAN + 12, -32, 7, 46, 88, 130, 172]
    for z in dot:
        o.append(hop("van_ke", "go_ke", (x0 + 4, x1 - 4), (y0 + 0.4, y1), (z - 3.5, z)))
    xm = x0 + 58 if s < 0 else x0 + 52
    for a, b in ((2, 3), (3, 4)) if s > 0 else ((3, 4), (1, 2)):
        o.append(hop("vach_ke", "go_ke", (xm, xm + 3.5), (y0 + 0.8, y1), (dot[a], dot[b] - 3)))
    MAU = ["bia_do", "bia_kem", "bia_nau", "bia_xanh", "bia_kem", "bia_tim"]

    def hang(xa, xb, z, cao=(20, 30)):
        x = xa
        while x < xb - 3:
            w = RNG.uniform(2.6, 5.0)
            h = RNG.uniform(*cao)
            if x + w > xb:
                break
            lean = 0.0
            if RNG.random() < 0.16 and x + w + h * 0.24 < xb:
                lean = -13.0
                x += h * 0.225
            o.extend(sach(x, y0 + RNG.uniform(3, 6), z, w, h, 17, MAU[RNG.integers(len(MAU))], lean))
            x += w + (0.25 if not lean else 0.8)

    def chong(x, z, n):
        for i in range(n):
            w, d, h = RNG.uniform(20, 26), 17, RNG.uniform(3, 4.6)
            m = MAU[RNG.integers(len(MAU))]
            q = [hop("sach_nam", m, (-w / 2, w / 2), (0, d), (0, h), 0.35), hop("ruot_nam", "giay_cu", (-w / 2 - 0.1, -w / 2 + 0.5), (0.8, d - 0.8), (0.6, h - 0.6), 0)]
            o.extend(dat(q, rz(RNG.uniform(-5, 5)), (x, y0 + 5, z)))
            z += h + 0.02

    def cuon(x, z):
        for i, (dx, dz) in enumerate(((0, 0), (8.2, 0), (16.4, 0), (4.1, 7.1), (12.3, 7.1))):
            c = np.array([x + dx, y0 + 4, z + 4 + dz])
            a = np.linspace(0, 5.5 * np.pi, 70)
            r = np.linspace(3.9, 0.7, 70)
            o.append(ong("cuon_giay", "giay_cu", [c, c + [0, 20, 0]], 3.9, 18, smooth=True))
            o.append(ong("vong_giay", "giay_toi", np.column_stack([c[0] + r * np.cos(a), np.full(70, c[1] - 0.1), c[2] + r * np.sin(a)]), 0.28, 5))

    def dai_sen(x, z, r):
        c = np.array([x, y0 + 12, z + r * 0.95])
        o.append(cau("dai_sen", "sen_kho", c, (r, r * 0.8, r * 0.95)))
        for i in range(9):
            t = i * 2.4
            q = np.array([np.cos(t), 0, np.sin(t)]) * 0.27 * np.sqrt(i) * r
            o.append(cau("hat_sen", "lo_sen", c + q + [0, -r * 0.8 * np.sqrt(max(0.05, 1 - (q @ q) / r**2)), 0], (r * 0.13,) * 3, nu=10, nv=8))

    y = y0 + 13
    if s < 0:
        hang(x0 + 7, xm - 4, dot[1]); hang(xm + 6, x1 - 8, dot[1], (17, 27))
        cuon(x0 + 14, dot[2]); dai_sen(x0 + 58, dot[2], 8); o.extend(binh(x1 - 22, y, dot[2], 9, 30, 0))
        hang(x0 + 8, xm - 3, dot[3]); o.extend(binh(xm + 24, y, dot[3], 10.5, 29, 0)); o.extend(binh(xm + 38, y - 6, dot[3], 5, 7, 2))
        hang(x0 + 8, x0 + 36, dot[4]); chong(x0 + 54, dot[4], 3); hang(x1 - 34, x1 - 8, dot[4])
        hang(x0 + 8, x1 - 30, dot[5])
    else:
        hang(x0 + 8, x1 - 44, dot[1]); chong(x1 - 24, dot[1], 3)
        o.extend(binh(x0 + 22, y, dot[2], 12, 35, 1)); o.extend(binh(x0 + 40, y - 4, dot[2], 8, 19, 2))
        c = np.array([xm + 27, y, dot[2] + 21.0])                    # hỗn thiên nghi
        o.append(tien("de_nghi", "dong", [(6.5, 0), (6.5, 1.2), (3, 2.6), (1, 4), (1, 9), (0.8, 9)], (c[0], c[1], dot[2]), 20))
        for R, r in ((rx(90), 12), (rx(90) @ ry(62), 11.2), (rx(24), 11.4), (rx(90) @ ry(-35), 10.6)):
            a = np.arange(40) * 2 * np.pi / 40
            o.append(ong("vong_nghi", "dong", np.column_stack([r * np.cos(a), r * np.sin(a), 0 * a]) @ R.T + c, 0.55, 6, close=True))
        o.append(ong("truc_nghi", "dong", [c + [-12, 0, -9], c + [12, 0, 9]], 0.5, 6)); o.append(cau("dia_cau", "dong", c, (2.6,) * 3))
        hang(x0 + 8, xm - 2, dot[3]); cuon(xm + 14, dot[3])
        dai_sen(x0 + 18, dot[4], 9.5); dai_sen(x0 + 36, dot[4], 7); chong(x0 + 60, dot[4], 3); hang(x1 - 26, x1 - 8, dot[4])
        hang(x0 + 8, x1 - 8, dot[5])
    return o


def phong():
    cx, cz = CUA
    # tường có lỗ tròn: vành từ lỗ ra khung chữ nhật
    a = np.arange(96) * 2 * np.pi / 96
    c, s = np.cos(a), np.sin(a)
    k = np.minimum(250 / np.maximum(np.abs(c), 1e-6), np.where(s > 0, (200 - cz), (cz - SAN)) / np.maximum(np.abs(s), 1e-6))
    G = np.stack([np.column_stack([cx + (R_CUA - 2) * c, 0 * a + TUONG, cz + (R_CUA - 2) * s]), np.column_stack([cx + k * c, 0 * a + TUONG, cz + k * s])])
    o = [luoi("tuong_sau", "vach", G, True, False)]
    for x in (-250, 250):
        o.append(vat("tuong_ben", [(x, -330, SAN), (x, TUONG, SAN), (x, TUONG, 200), (x, -330, 200)], [(0, 1, 2, 3)], "vach"))
    o.append(vat("tran", [(-250, -330, 200), (250, -330, 200), (250, TUONG, 200), (-250, TUONG, 200)], [(0, 1, 2, 3)], "go_ke"))
    for i in range(25):                                                # ván sàn chạy về phía cửa sổ
        x = -250 + i * 20
        o.append(hop("van_san", "san", (x + 0.35, x + 19.65), (-330, TUONG), (SAN - 3, SAN - RNG.uniform(0, 0.25)), 0.3))
    o.append(hop("duoi_san", "toi", (-250, 250), (-330, TUONG), (SAN - 6, SAN - 3.2), 0))
    for x in (-108, 101):
        o.append(hop("cot", "go_cua", (x, x + 7), (142, TUONG), (SAN, 200)))
    o.append(hop("xa_ngang", "go_cua", (-250, 250), (138, TUONG), (178, 192)))
    o.append(hop("mat_buc", "go_ke", (-101, 101), (112, TUONG), (BUC - 4, BUC)))
    o.append(hop("than_buc", "go_cua", (-98, 98), (116, TUONG), (SAN, BUC - 4)))
    for x in (-66, -33, 0, 33, 66):
        o.append(hop("nep_buc", "go_ke", (x - 1.2, x + 1.2), (115, 117), (SAN + 4, BUC - 4), 0.2))
    lua = []
    for x, y, r, h in ((-86, 124, 2.6, 11), (-76, 129, 3.6, 19), (-64, 123, 2.5, 13), (78, 126, 3.8, 19), (89, 122, 2.5, 11)):
        n = nen(x, y, BUC, r, h)
        o += n[0]
        lua.append(n[1])
    return o + cua_so() + ngoai_troi() + ke(-1) + ke(1), lua


def man(s):
    """màn treo ở sát máy quay, vén về hai bên"""
    n, m = 110, 40
    o = []
    zz = np.linspace(120, SAN, m)
    G = np.zeros((m, n, 3))
    for i, z in enumerate(zz):
        t = (120 - z) / 194
        vao = 47 * (1 - (t / 0.52) ** 2.1) if t < 0.52 else 6 * np.sin((t - 0.52) / 0.48 * np.pi * 0.5) ** 1.2 * 3
        xa, xb = 172.0, 118 - vao * 0.72
        u = np.linspace(0, 1, n)
        amp = 3.2 * (0.35 + 0.65 * min(1, abs(t - 0.52) / 0.3))
        G[i] = np.column_stack([s * (xa + (xb - xa) * u), -46 + amp * np.sin(u * 46 + 1.4 * np.sin(t * 3)) + 1.2 * np.sin(u * 21 + 3 * t), np.full(n, z)])
    o.append(luoi("man", "man", G))
    return o


def nen(x, y, z, r, h):
    """cây nến trụ có sáp chảy; trả về (vật, vị trí ngọn lửa)"""
    o = [tien("nen", "sap", [(r * 1.02, 0), (r, h * 0.4), (r * 0.98, h - 0.5), (r * 0.8, h), (r * 0.35, h - 0.5), (0.2, h - 0.5)], (x, y, z), 22),
         ong("tim_nen", "toi", [(x, y, z + h - 0.6), (x + 0.1, y, z + h + 0.9)], 0.16, 5)]
    for i in range(4):
        a = RNG.uniform(0, 6.28)
        L = RNG.uniform(0.25, 0.7) * h
        p = np.array([x + r * np.cos(a), y + r * np.sin(a), z + h - 0.3])
        o.append(ong("sap_chay", "sap", [p, p - [0, 0, L * 0.5], p - [0, 0, L]], [0.35, 0.38, 0.55], 7))
    o += lua_nen(x + 0.1, y, z + h + 0.7, 1.0 + r * 0.06)
    return o, (x, y, z + h + 3.0)


def lua_nen(x, y, z, k=1.0):
    prof = [(0.05, 0), (0.62, 0.7), (0.85, 1.6), (0.72, 2.7), (0.40, 4.0), (0.16, 5.1), (0.03, 5.8)]
    return [tien("lua", "lua", [(a * k, b * k) for a, b in prof], (x, y, z), 14),
            tien("tim_lua", "tim_lua", [(a * k * 0.55, b * k * 0.62 + 0.25) for a, b in prof], (x, y - 0.6 * k, z), 12)]


def ban():
    w, d = BAN
    o = [vat("khan", [(-w / 2, -d, 0), (w / 2, -d, 0), (w / 2, 0, 0), (-w / 2, 0, 0)], [(0, 1, 2, 3)], "khan", uv=[(0, 0), (1, 0), (1, 1), (0, 1)]),
         hop("mat_ban", "go_ban", (-w / 2 - 1.5, w / 2 + 1.5), (-d - 1.5, 1.5), (-4.5, -0.15), 0.9)]
    for y in (-d + 5, -7):
        o.append(hop("diem_ban", "go_ban", (-w / 2 + 6, w / 2 - 6), (y, y + 2.5), (-14, -4.4)))
    for x in (-w / 2 + 6, w / 2 - 8.5):
        o.append(hop("diem_ban", "go_ban", (x, x + 2.5), (-d + 7, -7), (-14, -4.4)))
    for x in (-w / 2 + 7.5, w / 2 - 7.5):
        for y in (-d + 6.5, -6.5):
            o.append(tien("chan_ban", "go_ban", [(3.4, 0), (3.6, 2), (2.2, 5), (3.0, 12), (2.2, 34), (3.3, 48), (2.3, 52), (3.6, 56), (3.6, 72)], (x, y, SAN), 16))
    return o


def am():
    """ấm đất: thân bầu, nắp có núm, vòi và quai"""
    x, y = AM
    p = [(4.6, 0), (6.6, 0.8), (9.2, 4.2), (9.4, 6.4), (8.0, 9.6), (5.2, 11.4), (5.4, 11.9), (4.8, 12.5), (2.4, 13.6), (0.9, 14.0), (0.7, 14.6), (1.35, 15.4), (1.0, 16.3), (0.1, 16.6)]
    o = [tien("than_am", "dat_nung", p, n=36)]
    o.append(ong("voi_am", "dat_nung", muot([(-7.6, 0, 4.6), (-11.4, 0, 6.6), (-13.2, 0, 9.6), (-15.2, 0, 12.0)], 16), np.linspace(2.3, 1.1, 16), 12))
    a = np.linspace(-1.25, 1.35, 22)
    o.append(ong("quai_am", "dat_nung", np.column_stack([8.6 + 5.4 * np.cos(a), 0 * a, 7.0 + 4.6 * np.sin(a)]), 0.75, 9))
    o = dat(o, rz(24) * 0.86, (x, y, 0.05))
    cx, cy = CHEN
    o.append(tien("dia_chen", "dat_nung", [(3.0, 0.1), (5.6, 0.9), (5.8, 1.1), (3.0, 0.5), (0.1, 0.5)], (cx, cy, 0), 28))
    o.append(tien("chen", "dat_nung", [(1.9, 0.5), (2.2, 1.0), (3.4, 3.2), (3.7, 5.0), (3.4, 5.0), (3.1, 4.1), (0.1, 4.1)], (cx, cy, 0), 28))
    o.append(tien("tra", "tra", [(3.1, 4.2), (0.1, 4.25)], (cx, cy, 0), 24))
    return o


def so_tay():
    """quyển sổ mở của Bấc: hai xấp giấy cong về gáy, bìa da ở dưới, bút lông bên cạnh"""
    n = 18
    u = np.linspace(0, 1, n)
    cao = 0.5 + 1.7 * np.sin(np.pi * (1 - u) ** 0.62) * (1 - u) ** 0.12 * np.clip(u * 9, 0, 1) + 0.6 * (1 - u)
    o = [hop("bia_so", "bia_do", (-16.4, 16.4), (-11, 11), (0.05, 0.5), 0.2)]
    for s in (-1, 1):
        G = np.array([[(s * 15.4 * q, yy, h) for q, h in zip(u, cao)] for yy in np.linspace(-10.2, 10.2, 12)])
        o.append(luoi("trang_so", "giay", G if s > 0 else G[:, ::-1], uv_luoi=(s < 0)))
        for yy in (-10.2, 10.2):
            V = [(s * 15.4 * q, yy, h) for q, h in zip(u, cao)] + [(s * 15.4 * q, yy, 0.45) for q in u]
            o.append(vat("mep_giay", V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], "giay_cu"))
        o.append(vat("mep_giay", [(s * 15.4, -10.2, 0.45), (s * 15.4, 10.2, 0.45), (s * 15.4, 10.2, cao[-1]), (s * 15.4, -10.2, cao[-1])], [(0, 1, 2, 3)], "giay_cu"))
    o = dat(o, rz(-13) * 0.78, (*SO, 0))
    b = np.array([28.5, -52.0, 0.6])
    d = np.array([0.10, 0.99, 0.03])
    return o + [ong("but", "go_cua", [b, b + d * 6, b + d * 15.5], [0.18, 0.48, 0.42], 9), ong("ngoi_but", "dong", [b - d * 1.6, b + d * 0.8], [0.06, 0.34], 8)]


def chan_nen():
    """hai chân nến đồng; trả về (vật, vị trí lửa)"""
    o, lua = [], []
    for (x, y), pr, hn in ((NEN_A, [(5.4, 0), (5.6, .7), (4.6, 1.6), (2.0, 2.7), (1.2, 3.6), (1.6, 4.4), (1.0, 5.2), (1.4, 7), (2.5, 9.4), (2.3, 11.2), (1.1, 13.2), (1.7, 14.2), (1.0, 15), (1.4, 16.4), (3.3, 17.6), (3.4, 18.3), (1.5, 18.2)], 9.5),
                           (NEN_B, [(5.0, 0), (5.2, .7), (4.0, 1.5), (1.5, 2.6), (0.9, 3.6), (0.8, 9), (1.3, 10), (0.9, 10.8), (1.3, 11.8), (3.1, 12.9), (3.2, 13.6), (1.4, 13.5)], 7.5)):
        pr = [(a * 0.8, b * 0.94) for a, b in pr]
        o.append(tien("chan_nen", "dong", pr, (x, y, 0.02), 26))
        z = pr[-1][1]
        o.append(tien("nen_ban", "sap", [(1.25, 0), (1.2, hn * .6), (1.12, hn - .3), (.8, hn), (.2, hn - .3)], (x, y, z), 16))
        o.append(ong("tim_nen", "toi", [(x, y, z + hn - .4), (x + .1, y, z + hn + 1)], .14, 5))
        o += lua_nen(x, y, z + hn + 0.7, 1.05)
        lua.append((x, y, z + hn + 3.2))
    return o, lua


def ghe():
    """ghế tựa của Nguyệt: ngai gỗ có tay vịn, lưng tựa thấp hơn vai"""
    o = [hop("mat_ghe", "go_ke", (-27, 27), (6, 52), (SAN + 41, SAN + 45), 1.0)]
    a = np.linspace(0.12, np.pi - 0.12, 40)
    P = np.column_stack([33 * np.cos(a), 16 + 36 * np.sin(a) ** 0.8, 3.0 + 9 * np.sin(a) ** 3])
    o.append(ong("vanh_ghe", "go_ghe", P, 2.3, 12, flat=1.25))
    for x, y in ((-31.5, 21), (31.5, 21), (-22, 44), (22, 44), (0, 51)):
        o.append(ong("tru_ghe", "go_ghe", [(x, y, SAN + 44), (x, y, 5 if y > 30 else 2)], 1.5, 10))
    for s in (-1, 1):
        o.append(cau("dau_tay_vin", "go_ghe", (s * 32.8, 18.0, 3.4), (3.1, 3.4, 3.1)))
        for y in (12, 48):
            o.append(ong("chan_ghe", "go_ghe", [(s * 23, y, SAN), (s * 23, y, SAN + 42)], 2, 10))
    return o
