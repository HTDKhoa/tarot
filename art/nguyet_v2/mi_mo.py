"""Mắt Nguyệt: đuôi xếch, mi che hờ. Ở mặt cười chính và hai biểu cảm 01, 02 bản concept vẽ mi trên thành một vạch nằm ngang, phần mí
nâu lại đè xuống ở đuôi, nên trông sụp mí. Mở tròn mắt ra thì hết sụp nhưng mất vẻ ma mị (chủ dự án bác 2026-12-25). Bảng dưới đây cho vạch
mi đi chéo từ khóe trong lên đuôi mắt, đỉnh cung lệch ra ngoài, phấn tím vuốt lên thái dương thay chỗ mí nâu; mi vẫn chạm đỉnh tròng mắt.
Lông mày, mí dưới, trăng khuyết và bảng màu giữ nguyên. Biểu cảm 04, 05, 06 vốn đã có mi cong nên không đụng tới.

Bảng: hàng -> các đoạn "cột đầu-cột cuối + màu" (tính cả hai đầu). vao_phong.py dùng cho mặt trong cảnh, build_web.py cho ô chân dung."""
import re

MAU = {"A": "#625678", "B": "#827d97", "C": "#a6a3b5", "D": "#916363", "F": "#3b3040", "I": "#c7a05c", "J": "#2c2130", "K": "#c2c3cc", "L": "#5b4582",
       "M": "#ecd28e", "N": "#3a2859", "T": "#452237"}

# lớp mặt HD 63×70, mặt chính
CHINH = {
    8: "3-6A 55-57A",
    9: "3-10A 49-57A",
    10: "3-13A 46-57A",
    11: "2F 3-15A 44-56A 57F",
    12: "2-3J 4-10F 11-17A 42-48A 49-55F 56-57J",
    13: "2-13J 14F 15-19A 40B 41-44A 45F 46-57J",
    14: "2F 3-6J 7F 8-9A 10-15J 16-17F 18-20A 39B 40-42A 43-44F 45-48J 49F 50-51A 52F 53-56J 57D",
    15: "2F 3D 4-6J 7F 8B 9C 10A 11-13J 14-16F 17J 18-19F 20-21A 39-40A 41-42F 43L 44-47N 48L 49A 50-51B 52A 53-55J 56-57D",
    16: "5-6J 7F",
}
# mặt chính lúc nhìn xuống lá: mi hạ một điểm ảnh, tròng mắt hạ theo nên mũi dưới của trăng khuất sau mí dưới
XUONG = {
    **CHINH,
    13: "2-11J 12-14F 15-19A 40B 41-44A 45-47F 48-57J",
    14: "2F 3-15J 16-17F 18-20A 39B 40-42A 43-44F 45-56J 57D",
    15: "2F 3D 4-7J 8F 9-10A 11-17J 18-19F 20-21A 39-40A 41-42F 43-44J 45-48N 49-51F 52-55J 56-57D",
    16: "5-6J 7F 11-13F 43L 44-47N 48L",
    17: "12K 43-44L 45M 46I 47N 48L",
    19: "43L 44M 45L 46-47N 48L",
}
# lớp mặt HD 67×74/75, biểu cảm 01 và 02; ô chân dung cắt từ cùng ảnh gốc, lệch (15, 22)
AM = {
    9: "7-8A 57-60A",
    10: "6-11A 52-60A",
    11: "5-15A 49-60A",
    12: "2F 3-17A 45-59A 60F",
    13: "2-3J 4-11F 12-19A 45-51A 52-58F 59-60J",
    14: "2-15J 16F 17-21A 43-47A 48F 49-60J",
    15: "2F 3-7J 8F 9-10A 11-17J 18-19F 20-22A 42-44A 45-46F 47-50J 51F 52-54A 55F 56-59J 60D",
    16: "2F 3T 4-7J 8F 9B 10C 11-12A 13-15J 16-18F 19J 20-21F 22-23A 41-42A 43-44F 45L 46-49N 50L 51A 52-53B 54A 55F 56-58J 59-60D",
    17: "5-7J 8F 9B 10C 11-12B 13K 14-15J",
}
# mặt ở lưới sprite 160×176 (đồ họa nhẹ)
NHO = {
    35: "63-69A 87-93A",
    36: "62F 63-71A 85-93A 94F",
    37: "62-66J 67-68F 69-72A 84-87A 88-90F 91-94J",
    38: "62F 63J 64-65A 66B 67-72F 73A 83A 84-85F 86-87N 88L 89A 90B 91-92J 93D",
}


def ve(a, bang, dx=0, dy=0):
    a = a.copy()
    for y, hang in bang.items():
        for doan in hang.split():
            x0, x1, c = re.fullmatch(r"(\d+)(?:-(\d+))?([A-Z])", doan).groups()
            a[y + dy, int(x0) + dx:int(x1 or x0) + dx + 1, :3] = [int(MAU[c][i:i + 2], 16) for i in (1, 3, 5)]
    return a


def nang_hd(a, mat):
    return ve(a, {"idle": CHINH, "xuong": XUONG, "01": AM, "02": AM}.get(mat, {}))


def nang_nho(a, mat):
    return ve(a, NHO) if mat in ("idle", "speak_1", "speak_2", "01", "02") else a


def nang_chan_dung(a):
    """ô chân dung 96×96 (mặt chính, 01, 02); tròng mắt trăng khuyết ở ảnh này lệch sang phải hai cột"""
    return ve(ve(a, AM, 15, 22), {38: "60A 61L 62-65N 66A"})
