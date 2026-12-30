"""Khung của bảng quét mã tiền trà (TeaSlip): một lá bài lớn cùng bộ với mặt sau lá bài của Nguyệt.

Bốn góc và cạnh cắt thẳng từ public/assets/cards/card_back.png (97×181 phóng ×4).

    python art/tien_tra.py

Ra public/assets/tra/khung.png: 9 mảnh, mỗi góc 18 ô, phóng sẵn ×4 như ảnh lá bài.
"""
import os

import numpy as np
from PIL import Image

PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets")
UP = 4
NIGHT = (0x1C, 0x14, 0x22)


def card_back():
    im = Image.open(os.path.join(PUB, "cards", "card_back.png")).convert("RGBA")
    return np.array(im.resize((im.width // UP, im.height // UP), 0))


def frame(back):
    """Bốn góc cắt nguyên từ lá bài (bỏ 2 ô nền ngoài cùng), cạnh là đoạn trơn lặp được."""
    c = 18
    f = np.zeros((c * 2 + 4, c * 2 + 4, 4), "uint8")
    h, w = back.shape[:2]
    f[:c, :c] = back[2 : 2 + c, 2 : 2 + c]
    f[:c, -c:] = back[2 : 2 + c, w - 2 - c : w - 2]
    f[-c:, :c] = back[h - 2 - c : h - 2, 2 : 2 + c]
    f[-c:, -c:] = back[h - 2 - c : h - 2, w - 2 - c : w - 2]
    f[:c, c:-c] = back[2 : 2 + c, 30:31]
    f[-c:, c:-c] = back[h - 2 - c : h - 2, 30:31]
    f[c:-c, :c] = back[45:46, 2 : 2 + c]
    f[c:-c, -c:] = back[45:46, w - 2 - c : w - 2]
    # nền trong để màu nền của bảng hiện ra
    f[(f[..., :3] == NIGHT).all(-1)] = 0
    f[(f[..., :3] == (0, 0, 0)).all(-1)] = 0
    return f


if __name__ == "__main__":
    im = Image.fromarray(frame(card_back()))
    im = im.resize((im.width * UP, im.height * UP), 0)
    im.quantize(64).save(os.path.join(PUB, "tra", "khung.png"), optimize=True)
