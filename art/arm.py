"""Xuất 3 biến thể cổ tay của bàn tay chỉ Nguyệt từ file nguồn Aseprite (art/aseprite/nguyet_hand.aseprite).

Nguồn chuẩn vẽ bằng Aseprite gồm 3 khung (left, center, right) dùng chung một hình ống tay chuông rộng
bất đối xứng và viền vàng mảnh 1 px theo đúng tạo hình Nguyệt (art/characters.py, bảng màu art/common.py):
- Frame 1 -> public/assets/table/arm_left.png   (cổ tay hơi hướng trái)
- Frame 2 -> public/assets/table/arm_center.png (dáng chỉ 3/4 chính giữa)
- Frame 3 -> public/assets/table/arm_right.png  (cổ tay hơi hướng phải)

Script này xuất 3 khung bằng Aseprite CLI (hoặc đọc lại PNG đã xuất nếu máy không có Aseprite CLI),
khớp bảng màu chung, tự đo toạ độ đầu ngón trỏ (ax, ay) của từng khung và ghi ra src/lib/armSprites.ts.
"""
import json
import os
import subprocess
import tempfile
from PIL import Image
from common import save, ROOT

HERE = os.path.dirname(os.path.abspath(__file__))
ASE_SRC = os.path.join(HERE, "aseprite", "nguyet_hand.aseprite")
ASEPRITE = os.environ.get("ASEPRITE", "E:/Aseprite-v1.3.18.6-Windows/aseprite.exe")
POSES = ["idle", "left", "center", "right"]
OBSOLETE = [
    os.path.join(ROOT, "table", "arm_m30.png"),
    os.path.join(ROOT, "table", "arm_m15.png"),
    os.path.join(ROOT, "table", "arm_p15.png"),
    os.path.join(ROOT, "table", "arm_p30.png"),
    os.path.join(ROOT, "table", "arm_m24.png"),
    os.path.join(ROOT, "table", "arm_m12.png"),
    os.path.join(ROOT, "table", "arm_0.png"),
    os.path.join(ROOT, "table", "arm_p12.png"),
    os.path.join(ROOT, "table", "arm_p24.png"),
    os.path.join(HERE, "aseprite", "arm_0.aseprite"),
]


def find_fingertip(im):
    """Tìm toạ độ đầu ngón trỏ (mép dưới cùng của viền ngón, tâm ngang của hàng đáy) trong ảnh RGBA."""
    px = im.load()
    w, h = im.size
    for y in range(h - 1, -1, -1):
        xs = [x for x in range(w) if px[x, y][3] > 0]
        if xs:
            return round((min(xs) + max(xs) + 1) / 2.0, 2), float(y + 1)
    return round(w / 2.0, 2), float(h)


def export_frames_from_aseprite():
    """Xuất 3 khung từ art/aseprite/nguyet_hand.aseprite ra ảnh PIL bằng Aseprite CLI nếu có."""
    if not (os.path.exists(ASE_SRC) and os.path.exists(ASEPRITE)):
        return None
    with tempfile.TemporaryDirectory() as tmp:
        pattern = os.path.join(tmp, "frame_{frame1}.png")
        subprocess.run([ASEPRITE, "-b", ASE_SRC, "--save-as", pattern], check=True)
        imgs = []
        for idx in range(1, len(POSES) + 1):
            p = os.path.join(tmp, f"frame_{idx}.png")
            if not os.path.exists(p):
                return None
            imgs.append(Image.open(p).convert("RGBA"))
        return imgs


def build():
    for old_path in OBSOLETE:
        if os.path.exists(old_path):
            os.remove(old_path)

    exported = export_frames_from_aseprite()
    out = {}
    arm_len = 108
    for i, pose in enumerate(POSES):
        rel = f"table/arm_{pose}.png"
        if exported is not None:
            im = save(exported[i], rel)
        else:
            existing = os.path.join(ROOT, rel)
            im = save(Image.open(existing).convert("RGBA"), rel)
        ax, ay = find_fingertip(im)
        arm_len = im.height
        out[pose] = {"src": f"/assets/{rel}", "w": im.width, "h": im.height, "ax": ax, "ay": ay}
        print(f"arm_{pose}", im.size, (ax, ay))

    ts = os.path.join(ROOT, "..", "..", "src", "lib", "armSprites.ts")
    body = (
        "// Sinh bởi art/arm.py từ art/aseprite/nguyet_hand.aseprite: 4 trạng thái (idle, left, center, right).\n"
        "// ax, ay: điểm neo đầu ngón (mép dưới viền ngón, tâm ngang) trong ảnh, tính bằng pixel sprite.\n"
        'export type ArmOrientation = "idle" | "left" | "center" | "right";\n'
        f"export const ARM_LEN = {arm_len};\n"
        f"export const ARM_SPRITES: Record<ArmOrientation, {{ src: string; w: number; h: number; ax: number; ay: number }}> = {json.dumps(out, indent=2)};\n"
    )
    open(os.path.normpath(ts), "w", encoding="utf-8", newline="\n").write(body)
    print("arm ok")


if __name__ == "__main__":
    build()
