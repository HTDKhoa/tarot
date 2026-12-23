"""Chạy dung.py cho mọi lớp ảnh cảnh web cần (phòng, bàn, đồ vật, Bấc, Nguyệt ở từng dáng tay), lưu lượt số liệu vào thư mục làm việc
rồi ve_phong.py và ve_vat.py vẽ 2D lên khung ấy. Lớp nào đã có ten.json thì bỏ qua.

  python -X utf8 art/blender/canh/xuat.py <thư mục làm việc> [tên lớp ...]"""
import os
import subprocess
import sys

BLENDER = r"E:/Blender Foundation/Blender 5.3/blender.exe"
HERE = os.path.dirname(os.path.abspath(__file__))
NGUOI = "196,72,452,300"
CHI = [f"T{x}" for x in (0, 8, 16, 24, 32, 40)] + [f"P{x}" for x in (-8, -16, -24, -32, -40)]
cot = lambda d: 320 + round(float(d[1:]) * 640 / 120)

VIEC = {
    "nghi": ["--dang", "nghi", "--hien", "Nguyet,Tay,Ghe,Ban", "--vung", NGUOI],
    "phong": ["--hien", "Phong", "--vung", "0,-20,640,450"],
    "man": ["--hien", "Man", "--vung", "0,-20,640,450"],
    "ban_go": ["--hien", "Ban", "--vung", "60,236,580,450"],
    "ban_go_doc": ["--hien", "Ban", "--vung", "60,236,580,450", "--ban", "78.75"],
    "ban_trong": ["--hien", "Ban", "--bo", "Nguyet,Tay", "--vung", NGUOI],
    "khan": ["--hien", "Ban", "--vung", "0,0,640,360"],
    "do_mat": ["--hien", "DoTrenBan,Ban", "--vung", "150,150,530,345"],
    "do_ban": ["--hien", "DoTrenBan", "--vung", "0,-10,640,370", "--may", "ban"],
    "cu_0": ["--hien", "Bac,Nguyet", "--vung", "340,96,420,200"],
    "cu_nham": ["--hien", "Bac,Nguyet", "--vung", "340,96,420,200", "--cu", "0,0,1"],
    "cu_nghieng": ["--hien", "Bac,Nguyet", "--vung", "340,96,420,200", "--cu", "14,17,0"],
}
for d in ["T24", "P-24", "nhac_T", "nhac_P"] + [d for d in CHI if d not in ("T24", "P-24")]:
    VIEC[d] = ["--dang", d, "--hien", "Nguyet,Tay,Ghe,Ban", "--vung", NGUOI]
    if d in CHI:
        VIEC["ban_" + d] = ["--dang", d, "--hien", "Tay", "--may", "ban", f"--vung={cot(d) - 130},-30,{cot(d) + 130},150"]

if __name__ == "__main__":
    ra = sys.argv[1]
    for ten in sys.argv[2:] or VIEC:
        d = os.path.join(ra, ten)
        if os.path.exists(os.path.join(d, "ten.json")):
            continue
        os.makedirs(d, exist_ok=True)
        r = subprocess.run([BLENDER, "-b", "--factory-startup", "-P", os.path.join(HERE, "dung.py"), "--", "--luot", d, "--co", "4", "--mau", "24", *VIEC[ten]], capture_output=True, text=True, encoding="utf-8", errors="replace")
        ok = os.path.exists(os.path.join(d, "ten.json"))
        print(ten, "xong" if ok else "HONG\n" + (r.stdout + r.stderr)[-1500:], *[l for l in r.stdout.splitlines() if l.startswith("LUOT")], flush=True)
