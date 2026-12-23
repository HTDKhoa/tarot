"""Gom các lượt số liệu của dung.py --luot (dày gấp 4) về lưới 640×360 cho người vẽ dùng làm khung: mỗi ô một chất liệu trội, vật nào, sâu bao
nhiêu, nến và trăng chiếu tới đâu. Kèm phép đổi OKLab và gom bảng màu. ve_phong.py, ve_vat.py và cine_bg.py gọi."""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SS = 4
s2l = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
l2s = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
lab = lambda s: np.cbrt(np.maximum(s2l(np.asarray(s, float)) @ M1.T, 0)) @ M2.T
rgb = lambda o: np.clip(l2s(np.clip((np.asarray(o) @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T, 0, None)), 0, 1)
# chất liệu mảnh hay quan trọng được ưu tiên khi tranh ô với nền
UU_TIEN = dict(vang=2.6, mong=5, ke_mat=1.5, toc_toi=1.3, lua=2.5, tim_lua=2.0, chi_vang=1.4, mat=1.4, ho_phach=1.5, trang=2)
def doc(d):
    a = {n: np.load(os.path.join(d, n + ".npy")).astype(np.float32) for n in ("trang", "nen", "diu", "goc", "nep", "z", "vl", "vat", "phap")}
    t = json.load(open(os.path.join(d, "ten.json"), encoding="utf-8"))
    t["vat"] = {k: v.split(".")[0] for k, v in t["vat"].items()}
    return a, t


def khoi4(a):
    h, w = a.shape[0] // SS, a.shape[1] // SS
    return a.reshape(h, SS, w, SS, -1).swapaxes(1, 2).reshape(h, w, SS * SS, -1)


def ep(d, so_mau=112, nang=(1.0, 1.0, 1.0), chi=None):
    a, ten = doc(d)
    VL = ten["vl"]
    B = {n: khoi4(v) for n, v in a.items()}
    vl = np.rint(B["vl"][..., 0]).astype(int)
    H, W = vl.shape[:2]
    # chất liệu trội trong ô
    diem = np.zeros((H, W, len(VL) + 1), np.float32)
    for m in range(len(VL) + 1):
        diem[..., m] = (vl == m).mean(-1) * (UU_TIEN.get(VL[m - 1], 1) if m else .5)
    M = diem.argmax(-1)
    chon = vl == M[..., None]
    n = chon.sum(-1).clip(1)
    tb = lambda x: (x * chon[..., None]).sum(2) / n[..., None]
    goc = l2s(np.clip(tb(B["goc"]), 0, 1))
    albedo = np.maximum(B["goc"], .015)
    lum = lambda c: (c @ np.array([.2126, .7152, .0722]))
    E = [np.stack([lum(np.clip(B[k], 0, 60) / albedo) for k in ("trang", "nen", "diu")], -1)]
    E = tb(E[0])
    # vật trội (để kẻ nét và lọc hạt): lấy mẫu gần tâm ô nhất thuộc chất liệu đã chọn
    vat = np.rint(B["vat"][..., 0]).astype(int)
    thu = np.array([5, 6, 9, 10, 1, 2, 4, 7, 8, 11, 13, 14, 0, 3, 12, 15])
    k = thu[np.argmax(chon[..., thu], -1)]
    V = np.take_along_axis(vat, k[..., None], -1)[..., 0]
    Z = np.take_along_axis(B["z"][..., 0], k[..., None], -1)[..., 0]
    nep = tb(B["nep"])[..., 0]
    L = (E * np.array(nang) * [1.0, 1.0, 1.15]).sum(-1)
    L = L / (1 + .22 * L)
    nhiet = np.clip((E[..., 1] - E[..., 0] * .9) / (E.sum(-1) + 1e-4), -1, 1)
    z = a["z"]                                                          # kẽ hẹp hơn một ô: chỗ lõm so với chung quanh ở lưới dày
    ke = khoi4(((z - ndi.gaussian_filter(z, 3)) > .0009).astype(np.float32))[..., 0]
    ke = (ke * chon).sum(-1) / n
    return dict(moc=ten["moc"], ke=ke, M=M, V=V, Z=Z, goc=goc, E=E, L=L, nhiet=nhiet, nep=nep, VL=VL, ten=ten["vat"])


def gom(P, k, lan=30, seed=3):
    """k-means trong OKLab"""
    U, ngu, dem = np.unique(np.round(P.reshape(-1, 3), 4), axis=0, return_inverse=True, return_counts=True)
    if len(U) <= k:
        return U[ngu].reshape(P.shape)
    rng = np.random.default_rng(seed)
    C = [U[np.argmax(dem)]]
    w = dem.astype(float) ** .5
    for _ in range(k - 1):
        dd = np.min(((U[:, None] - np.array(C)[None]) ** 2 * [1, 1.6, 1.6]).sum(-1), 1) * w
        C.append(U[np.argmax(dd)])
    C = np.array(C)
    for _ in range(lan):
        g = ((U[:, None] - C[None]) ** 2 * [1, 1.6, 1.6]).sum(-1).argmin(1)
        for j in range(k):
            if (g == j).any():
                C[j] = np.average(U[g == j], axis=0, weights=w[g == j])
    return C[g][ngu].reshape(P.shape)
