"""Bàn tay có xương, chỉ dùng numpy: gập ngón theo góc, giải góc để đầu ngón chạm điểm cho trước (solve), gắn móng và nhẫn.
Hệ trục của tay như hand_extract.py ghi: gốc ở cổ tay, X theo ngón, Z phía mu bàn tay, đơn vị cm. Tay phải là bản soi gương."""
import os

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FINGERS = ["thumb", "index", "middle", "ring", "pinky"]
SETS = {"thumb": 80, "index": 76, "middle": 72, "ring": 68, "pinky": 64}


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def axis_rot(a, deg):
    a, t = unit(a), np.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


def between(a, b):
    """phép quay ngắn nhất đưa hướng a về hướng b"""
    a, b = unit(a), unit(b)
    c = np.cross(a, b)
    s = np.linalg.norm(c)
    return np.eye(3) if s < 1e-9 else axis_rot(c, np.degrees(np.arctan2(s, a @ b)))


def frame(x, z):
    """hệ trục bàn tay trong cảnh: x là hướng ngón, z là hướng mu bàn tay (tự vuông góc lại)"""
    x = unit(x)
    z = unit(np.asarray(z, float) - (np.asarray(z, float) @ x) * x)
    return np.stack([x, np.cross(z, x), z], 1)


class Hand:
    def __init__(self, right=False):
        d = np.load(os.path.join(HERE, "hand_left.npz"))
        m = np.array([1, -1, 1.0]) if right else np.ones(3)
        self.right = right
        self.V = d["V"] * m
        self.F = [[v for v in f if v >= 0] for f in d["F"].tolist()]
        if right:
            self.F = [f[::-1] for f in self.F]
        self.FS = d["FS"]
        self.W = d["W"]
        self.names = [str(n) for n in d["names"]]
        self.J = {n: d[f"J_{n}"] * m for n in FINGERS}
        self.forearm(m)
        # đốt ngón chiếm nhiều trọng số nhất: 0 lòng và cẳng tay, 1..5 cái tới út
        big = [0 if b == "fore" or b.endswith("_m") else 1 + FINGERS.index(b.split("_")[0]) for b in self.names]
        self.part = np.array(big)[self.W.argmax(1)]
        self.nail_n, self.nail_c = {}, {}
        for n, k in SETS.items():
            fn, fc = [], []
            for f, s in zip(self.F, self.FS):
                if s == k + 3:
                    p = self.V[f]
                    fn.append(unit(np.cross(p[1] - p[0], p[2] - p[0])))
                    fc.append(p.mean(0))
            self.nail_n[n], self.nail_c[n] = unit(np.mean(fn, 0)), np.mean(fc, 0)

    # cẳng tay nữ mảnh theo khoảng cách từ cổ tay (cm): bề ngang, bề dày, tâm lệch ngang (+ phía ngón út), tâm lệch dày (+ phía mu tay)
    ARM = np.array([
        [-1.0, 5.15, 3.75, 0.10, -0.12],
        [1.0, 4.75, 3.50, 0.05, -0.05],
        [3.0, 4.45, 3.40, 0.00, 0.00],          # chỗ hẹp nhất, ngay trên mắt cá cổ tay
        [6.0, 4.75, 3.85, -0.05, -0.08],
        [10.0, 5.55, 4.65, -0.18, -0.22],
        [15.0, 6.35, 5.45, -0.32, -0.30],       # bắp cẳng tay: phồng phía ngón cái và phía lòng
        [20.0, 6.60, 5.80, -0.25, -0.20],
        [25.0, 6.35, 5.90, 0.0, 0.0],
        [40.0, 6.35, 5.90, 0.0, 0.0],
    ])

    def forearm(self, m):
        """dựng lại cẳng tay: lưới gốc có trục cẳng tay lệch khoảng 12 độ so với bàn tay nên kéo dài ra là gãy khúc. Ở đây mỗi
        thiết diện được đưa về một trục thẳng qua cổ tay rồi nắn theo số đo ARM, nối thêm vành tới quá khuỷu"""
        for a in [self.V, *self.J.values()]:
            a[:, 1:] *= 0.91                    # bàn tay hẹp lại một chút cho thanh, chiều dài giữ nguyên
        side = m[1]
        V = self.V
        s = -V[:, 0]
        ss = np.arange(-1, 20.5, 0.5)
        mid = []
        for q in ss:
            p = V[np.abs(s - q) < 1.3][:, 1:]
            mid.append((p.max(0) + p.min(0)) / 2)
        mid = np.array(mid)
        for j in (0, 1):                        # đường tâm gốc: làm trơn bằng đa thức bậc hai
            mid[:, j] = np.polyval(np.polyfit(ss, mid[:, j], 2), ss)
        near = V[np.abs(s + 0.5) < 0.9]
        base = (near[:, 1:].max(0) + near[:, 1:].min(0)) / 2
        i = np.nonzero(s > -1.0)[0]
        cy, cz = np.interp(s[i], ss, mid[:, 0]), np.interp(s[i], ss, mid[:, 1])
        th = np.arctan2((V[i, 2] - cz) * 1.15, V[i, 1] - cy)
        prof = np.array([np.interp(s[i], self.ARM[:, 0], self.ARM[:, k]) for k in range(1, 5)])
        q = self.section(s[i], th, prof, side) + base * 0.35
        t = np.clip((s[i] + 1.0) / 3.0, 0, 1)
        t = (t * t * (3 - 2 * t))[:, None]
        V[i, 1:] = V[i, 1:] * (1 - t) + q * t
        # nối thêm vành từ mép cắt tới quá khuỷu
        count = {}
        for f in self.F:
            for a, b in zip(f, f[1:] + f[:1]):
                count[a, b] = count.get((a, b), 0) + 1
        edge = [(a, b) for (a, b) in count if (b, a) not in count and V[a][0] < -12 and V[b][0] < -12]
        rim = sorted({v for e in edge for v in e})
        steps, far = 7, 38.0
        new, add = {}, []
        ang = {v: np.arctan2(V[v][2] - base[1] * 0.35, V[v][1] - base[0] * 0.35) for v in rim}
        for k in range(1, steps + 1):
            for v in rim:
                x = V[v][0] + (-far - V[v][0]) * k / steps
                pr = np.array([[np.interp(-x, self.ARM[:, 0], self.ARM[:, j])] for j in range(1, 5)])
                new[v, k] = len(V) + len(add)
                add.append([x, *(self.section(np.array([-x]), np.array([ang[v]]), pr, side)[0] + base * 0.35)])
        idx = lambda v, k: v if k == 0 else new[v, k]
        for a, b in edge:
            for k in range(steps):
                self.F.append([idx(b, k), idx(a, k), idx(a, k + 1), idx(b, k + 1)])
        w = np.zeros((len(add), self.W.shape[1]))
        self.V, self.W = np.vstack([V, add]), np.vstack([self.W, w])
        self.FS = np.concatenate([self.FS, np.zeros(steps * len(edge), dtype=self.FS.dtype)])
        # cổ tay gập êm trong khoảng 3,5 cm quanh khớp, cẳng tay phía trên đi thành một khối
        f = self.names.index("fore")
        t = np.clip((1.4 - self.V[:, 0]) / 3.6, 0, 1)
        t = t * t * (3 - 2 * t)
        rest = self.W.copy()
        rest[:, f] = 0
        tot = rest.sum(1, keepdims=True)
        rest = np.where(tot > 1e-6, rest / np.maximum(tot, 1e-6), 0)
        self.W = rest * (1 - t)[:, None]
        self.W[:, f] = np.where(tot[:, 0] > 1e-6, t, 1)

    @staticmethod
    def section(s, th, prof, side):
        """điểm trên thiết diện cẳng tay ở góc th: bầu dục, thêm mắt cá xương trụ ở mu tay phía ngón út"""
        w, d, cy, cz = prof
        y = np.cos(th) * w / 2 + cy * side
        z = np.sin(th) * d / 2 + cz
        bump = 0.28 * np.exp(-((s - 1.2) / 1.5) ** 2) * np.clip(np.cos(th - np.arctan2(0.75, side)), 0, 1) ** 3
        return np.stack([y + np.cos(th) * bump, z + np.sin(th) * bump], 1)

    # góc của một ngón: gập 3 khớp, xoè sang phía ngón cái (+), xoay dọc trục
    def chain(self, n, ang):
        """[(R, t)] của ba đốt: điểm nghỉ p -> R p + t, trong hệ trục bàn tay"""
        f0, f1, f2, spread, twist = ang
        J, N = self.J[n], self.nail_n[n]
        side = 1.0 if self.right else -1.0
        out, R, t = [], np.eye(3), np.zeros(3)
        for i, flex in enumerate((f0, f1, f2)):
            d = unit(J[i + 1] - J[i])
            nn = unit(N - (N @ d) * d)
            r = axis_rot(np.cross(d, -nn), flex)
            if i == 0:
                r = axis_rot(nn, side * spread) @ r @ axis_rot(d, side * twist)
            R2 = R @ r
            t = R @ J[i] + t - R2 @ J[i]
            R = R2
            out.append((R, t))
        return out

    def tip(self, n, ang, pad=0.55):
        """điểm bụng đầu ngón (chỗ chạm bài) và hướng móng"""
        R, t = self.chain(n, ang)[2]
        J, N = self.J[n], self.nail_n[n]
        d = unit(J[3] - J[2])
        p = J[2] + (J[3] - J[2]) * 0.72 - unit(N - (N @ d) * d) * pad
        return R @ p + t, R @ N, R @ d

    def skin(self, pose, fore=np.eye(3)):
        """lưới da sau khi tạo dáng (hệ trục bàn tay); fore: phép quay của cẳng tay quanh cổ tay"""
        T = {}
        for b in self.names:
            if b == "fore":
                T[b] = (fore, np.zeros(3))
            elif b.endswith("_m"):
                T[b] = (np.eye(3), np.zeros(3))
        for n in FINGERS:
            for i, rt in enumerate(self.chain(n, pose[n])):
                T[f"{n}_{i}"] = rt
        out = np.zeros_like(self.V)
        for k, b in enumerate(self.names):
            R, t = T[b]
            out += self.W[:, k:k + 1] * (self.V @ R.T + t)
        self.T = T
        return out

    def nail(self, n, length=1.75, width=1.06, lift=0.1):
        """móng hạnh nhân: tấm cong úp trên đốt đầu, dài qua đầu ngón"""
        J, N, c = self.J[n], self.nail_n[n], self.nail_c[n]
        d = unit(J[3] - J[2])
        nn = unit(N - (N @ d) * d)
        s = np.cross(nn, d)
        k = 1.12 if n == "thumb" else 0.82 if n == "pinky" else 1.0
        L, Wd = length * k, width * k
        pts, faces, nu, nv = [], [], 12, 8
        base = c - d * L * 0.36
        for i in range(nu + 1):
            a = i / nu
            w = Wd / 2 * (min(1, (a / 0.12) ** 0.5) if a < 0.12 else 1) * (1 if a < 0.5 else max(0.02, 1 - ((a - 0.5) / 0.5) ** 2.1))
            for j in range(nv + 1):
                b = 2 * j / nv - 1
                z = lift + 0.2 * (1 - b * b * (w / (Wd / 2)) ** 2) - 0.16 * a * a
                pts.append(base + d * L * a + s * w * b + nn * z)
        for i in range(nu):
            for j in range(nv):
                q = i * (nv + 1) + j
                faces.append([q, q + nv + 1, q + nv + 2, q + 1])
        R, t = self.T[f"{n}_2"]
        return np.array(pts) @ R.T + t, faces

    def ring(self, n, at=0.62, bone=0, gauge=0.13):
        """nhẫn ôm đốt gốc, đo theo thiết diện thật của ngón"""
        J = self.J[n]
        a, b = J[bone], J[bone + 1]
        d = unit(b - a)
        c = a + (b - a) * at
        e1 = unit(self.nail_n[n] - (self.nail_n[n] @ d) * d)
        e2 = np.cross(d, e1)
        keep = [f for f, s in zip(self.F, self.FS) if s in (SETS[n], SETS[n] + 1)]
        v = self.V[sorted({i for f in keep for i in f})] - c
        v = v[np.abs(v @ d) < 0.75]
        r1, r2 = np.abs(v @ e1).max(), np.abs(v @ e2).max()
        c = c + e1 * ((v @ e1).max() + (v @ e1).min()) / 2 + e2 * ((v @ e2).max() + (v @ e2).min()) / 2
        r1, r2 = ((v @ e1).max() - (v @ e1).min()) / 2, ((v @ e2).max() - (v @ e2).min()) / 2
        pts, faces, nu, nv = [], [], 28, 6
        for i in range(nu):
            t = 2 * np.pi * i / nu
            o = e1 * np.cos(t) + e2 * np.sin(t)
            p = c + e1 * np.cos(t) * (r1 * 0.97) + e2 * np.sin(t) * (r2 * 0.97)
            for j in range(nv):
                u = 2 * np.pi * j / nv
                pts.append(p + (o * np.cos(u) + d * np.sin(u) * 1.5) * gauge)
        for i in range(nu):
            for j in range(nv):
                faces.append([i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + (j + 1) % nv, i * nv + (j + 1) % nv])
        R, t = self.T[f"{n}_{bone}"]
        return np.array(pts) @ R.T + t, faces


# giới hạn góc của khớp thật: gập gốc, giữa, đầu, xoè, xoay
LIMIT = {"thumb": [(-35, 60), (-15, 70), (-20, 75), (-80, 50), (-60, 60)]}
LIMIT_F = [(-25, 90), (0, 105), (-5, 70), (-20, 20), (-8, 8)]


def solve(hand, n, target, H, o, scale, nail=None, start=(20, 30, 18, 0, 0), relax=None, wn=0.6):
    """góc của ngón n để bụng đầu ngón chạm `target` (toạ độ cảnh); H, o, scale đặt bàn tay vào cảnh; nail: hướng móng mong muốn"""
    from scipy.optimize import least_squares
    lim = LIMIT.get(n, LIMIT_F)
    lo, hi = np.array(lim, float).T
    relax = np.array(relax if relax is not None else start, float)
    g = H.T @ (np.asarray(target, float) - o) / scale

    def err(a):
        p, nn, _ = hand.tip(n, a)
        e = list((p - g) * 3)
        e += list((a - relax) * np.array([0.012, 0.012, 0.012, 0.03, 0.03]))
        if n != "thumb":
            e.append((a[2] - 0.62 * a[1]) * 0.03)      # khớp đầu gập theo khớp giữa
        if nail is not None:
            e += list((nn - H.T @ unit(nail)) * wn)
        return e

    r = least_squares(err, np.clip(start, lo + 0.1, hi - 0.1), bounds=(lo, hi))
    p, _, _ = hand.tip(n, r.x)
    return r.x.round(1).tolist(), float(np.linalg.norm(p - g) * scale)
