"""Nền cảnh cận xào bài và đặt bộ bài: chính khung cửa trăng của căn phòng (public/assets/interior/room.png), giữ nguyên từng ô pixel, chỉ sẫm lại
cho tay và bài nổi lên, nên cảnh cận và cảnh lớn là cùng một nơi. Ra nen_xao.png (200×432, không có lửa, cú, nến, khăn).

  python art/blender/cine_bg.py <thư mục ra>"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "canh"))
import ep_pixel  # noqa: E402

W, H = 200, 432
mo = lambda n: Image.open(os.path.join(ROOT, "public/assets/interior", n + ".png")).convert("RGBA")
room, trang_ = mo("room").convert("RGB"), mo("moon_glow").getchannel("A")


def view(x0, y0, table):
    """cắt phòng từ (x0, y0); `table`: hàng mép bàn (dưới đó bỏ trống cho mặt khăn)"""
    a = np.asarray(room.crop((x0, y0, x0 + W, y0 + table)), float)
    trang = (np.asarray(trang_.crop((x0, y0, x0 + W, y0 + table))) > 0)[..., None]
    y, x = np.mgrid[0:table, 0:W]
    a = (a * np.array([0.66, 0.68, 0.72]) * (0.84 + 0.16 * np.clip(y / 120, 0, 1))[..., None])
    # hơi nến từ góc phải dưới: chỉ ấm lên và tối bớt sắc lam, theo nấc nhỏ
    g = np.clip(1.0 - np.hypot(x - 180, (y - table + 44) * 0.95) / 105, 0, 1)
    g = np.floor(g * 5) / 5 * np.where(a[..., 2] - a[..., 0] > 12, .12, 1)          # quầng nến theo bậc phẳng; trời ngoài cửa không ngả vàng
    a = a * (1 + np.array([0.75, 0.18, -0.32]) * g[..., None]) + np.array([26, 9, 0]) * g[..., None]
    m = np.clip(a, 0, 255).astype(np.uint8)
    pal, idx = np.unique((ep_pixel.rgb(ep_pixel.gom(ep_pixel.lab(m / 255.0), 56)) * 255 + .5).astype(np.uint8).reshape(-1, 3), axis=0, return_inverse=True)
    idx = idx.reshape(m.shape[:2])
    # xoá điểm lẻ do phóng lệch tỉ lệ: lấy màu chiếm nhiều nhất quanh nó khi nó đứng một mình
    pal = pal.astype(int)
    out = idx.copy()
    for k in range(len(pal)):
        lab, n = nd.label(idx == k, np.ones((3, 3)))
        size = nd.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
        small = np.isin(lab, np.nonzero(size < 4)[0] + 1) & (lab > 0)
        for j, i in zip(*np.nonzero(small)):
            win = idx[max(0, j - 1):j + 2, max(0, i - 1):i + 2].ravel()
            win = win[win != k]
            if len(win) and np.linalg.norm(pal[np.bincount(win).argmax()] - pal[k]) < 60:
                out[j, i] = np.bincount(win).argmax()
    rgb = np.zeros((H, W, 3), np.uint8)
    rgb[:table] = np.where(trang, (232, 233, 246), pal[out])
    return Image.fromarray(rgb)


if __name__ == "__main__":
    out = sys.argv[1]
    view(230, 33, 330).save(os.path.join(out, "nen_xao.png"))
