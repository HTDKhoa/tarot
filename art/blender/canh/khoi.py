"""Khối cơ bản (numpy thuần) cho cảnh nhà Nguyệt. Đơn vị cm; x sang phải người xem, y ra xa người xem, z lên trên; mặt bàn z = 0,
mép xa của bàn y = 0, sàn nhà z = -74. Mỗi vật: dict(ten, V, F, mat, smooth, bevel, uv)."""
import numpy as np

SAN = -74.0        # sàn nhà
TUONG = 150.0      # mặt tường sau


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def rz(deg):
    a = np.radians(deg)
    return np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1.0]])


def ry(deg):
    a = np.radians(deg)
    return np.array([[np.cos(a), 0, np.sin(a)], [0, 1.0, 0], [-np.sin(a), 0, np.cos(a)]])


def rx(deg):
    a = np.radians(deg)
    return np.array([[1.0, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])


def vat(ten, V, F, mat, smooth=False, bevel=0.0, **k):
    return dict(ten=ten, V=np.asarray(V, float), F=[list(f) for f in F], mat=mat, smooth=smooth, bevel=bevel, **k)


def dat(o, R=np.eye(3), t=(0, 0, 0)):
    """xoay rồi dời một vật (hay danh sách vật)"""
    if isinstance(o, list):
        return [dat(q, R, t) for q in o]
    return dict(o, V=o["V"] @ np.asarray(R).T + np.asarray(t, float))


def hop(ten, mat, x, y, z, bevel=0.4, **k):
    """hộp theo ba khoảng (từ, đến)"""
    V = [(a, b, c) for a in x for b in y for c in z]
    F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return vat(ten, V, F, mat, bevel=bevel, **k)


def tien(ten, mat, prof, at=(0, 0, 0), n=40, bulge=None, smooth=True, **k):
    """khối tròn xoay quanh trục z: prof = [(bán kính, cao)] từ dưới lên"""
    a = np.arange(n) * 2 * np.pi / n
    V, F = [], []
    for r, z in prof:
        V += [(r * np.cos(t), r * np.sin(t), z) for t in a]
    m = len(prof)
    for i in range(m - 1):
        for j in range(n):
            F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    F += [list(range(n))[::-1], [(m - 1) * n + j for j in range(n)]]
    return vat(ten, np.asarray(V) + at, F, mat, smooth, **k)


def muot(P, n):
    """đường cong Catmull-Rom qua các điểm P, n điểm"""
    P = np.asarray(P, float)
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    t = np.linspace(0, len(P) - 1, n)
    i = np.minimum(t.astype(int), len(P) - 2)
    f = (t - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f**2 + (3 * b - 3 * c + d - a) * f**3)


def ong(ten, mat, P, r, n=10, smooth=True, up=(0, 0, 1), flat=1.0, close=False, **k):
    """ống dọc theo đường P; r: bán kính (số hoặc từng điểm); flat: bẹp theo phương vuông góc với `up`"""
    P = np.asarray(P, float)
    m = len(P)
    r = np.broadcast_to(np.asarray(r, float), (m,))
    T = np.gradient(P, axis=0) if not close else np.roll(P, -1, 0) - np.roll(P, 1, 0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    U = np.broadcast_to(np.asarray(up, float), (m, 3))
    A = np.cross(T, U)
    bad = np.linalg.norm(A, axis=1) < 1e-3
    A[bad] = np.cross(T[bad], (1, 0, 0.01))
    A /= np.linalg.norm(A, axis=1)[:, None]
    B = np.cross(A, T)
    a = np.arange(n) * 2 * np.pi / n
    V = (P[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * A[:, None] + flat * np.sin(a)[None, :, None] * B[:, None])).reshape(-1, 3)
    F = []
    for i in range(m if close else m - 1):
        i2 = (i + 1) % m
        for j in range(n):
            F.append((i * n + j, i2 * n + j, i2 * n + (j + 1) % n, i * n + (j + 1) % n))
    if not close:
        F += [list(range(n)), [(m - 1) * n + j for j in range(n)][::-1]]
    return vat(ten, V, F, mat, smooth, **k)


def luoi(ten, mat, G, vong=False, smooth=True, bo=None, **k):
    """mặt lưới từ mảng G[m, n, 3]; vong: khép theo chiều n; bo[m-1, n']: ô bỏ trống"""
    G = np.asarray(G, float)
    m, n = G.shape[:2]
    F = []
    for i in range(m - 1):
        for j in range(n if vong else n - 1):
            if bo is not None and bo[i, j]:
                continue
            F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    return vat(ten, G.reshape(-1, 3), F, mat, smooth, **k)


def cau(ten, mat, c, r, R=np.eye(3), nu=24, nv=14, smooth=True, **k):
    """bầu dục tâm c, ba bán trục r"""
    u = np.arange(nu) * 2 * np.pi / nu
    v = np.linspace(0, np.pi, nv)
    G = np.stack([np.sin(v)[:, None] * np.cos(u), np.sin(v)[:, None] * np.sin(u), np.repeat(np.cos(v)[:, None], nu, 1)], -1) * np.asarray(r, float)
    return luoi(ten, mat, G @ np.asarray(R).T + np.asarray(c, float), True, smooth, **k)
