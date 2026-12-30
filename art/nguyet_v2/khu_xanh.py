"""Khử viền lục còn sót ở tranh nhà và cây liễu (public/assets/forest/house.png).

Bản vẽ gốc được tách nền bằng phông lục nên mép lá, kẽ lá và mép cột còn những điểm ngả lục, lên màn trông như rêu.
Mỗi điểm ngả lục đổi sang màu xanh đêm gần độ sáng nhất trong chính bảng màu của tranh; hình và độ sáng giữ nguyên.
Chạy lại nhiều lần vẫn ra một kết quả.

    python art/nguyet_v2/khu_xanh.py
"""
import os
import numpy as np
from PIL import Image

P = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "assets", "forest", "house.png")


def hue(a):
    a = a[..., :3].astype(float)
    hi, lo = a.max(-1), a.min(-1)
    c = np.maximum(hi - lo, 1e-6)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(hi == r, (g - b) / c % 6, np.where(hi == g, (b - r) / c + 2, (r - g) / c + 4)) * 60
    return np.where(hi - lo < 1, 260, h)


def light(a):
    return a[..., :3].astype(float) @ (0.299, 0.587, 0.114)


def main():
    a = np.array(Image.open(P).convert("RGBA"))
    solid = a[..., 3] > 0
    h = hue(a)
    green = solid & (h >= 75) & (h <= 206)
    pal = np.unique(a[solid & (h >= 212) & (h <= 262)][:, :3], axis=0)
    lp, src = light(pal), a[green]
    a[green, :3] = pal[np.abs(light(src)[:, None] - lp[None]).argmin(1)]
    Image.fromarray(a).save(P, optimize=True)
    print("đổi", int(green.sum()), "điểm;", len(pal), "màu xanh đêm")


if __name__ == "__main__":
    main()
