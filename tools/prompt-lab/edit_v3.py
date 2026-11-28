# Haiku v3: bước nói nghĩa lá bị trộn với chuyện khách hay với nghĩa vị trí (vòng 2), lá sáng bị nói thành gánh nặng.
import sys
run = sys.argv[1]
s = open(f"{run}/haiku_v2.txt", encoding="utf-8").read()

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

rep('''   Đọc nghĩa qua vị trí của lá (y_nghia_vi_tri): lá đứng ở vị trí nào thì nói điều lá cho thấy ở đúng chỗ ấy trong chuyện của khách.''',
'''   Câu ở bước này nói về con người nói chung ("Lá này nói về lúc người ta…", "…lúc ta…"), chưa nhắc tới khách hay chuyện của khách:
   nó phải đúng với dòng Nghĩa của chính lá này, và vẫn đúng dù không biết khách hỏi gì. Chuyện của khách để dành cho bước 3.
   Vị trí của lá (y_nghia_vi_tri) không phải là nghĩa của lá: nó chỉ cho biết ở bước 3 nghĩa ấy rơi vào chỗ nào trong chuyện của khách.
   Giữ đúng màu của lá: lá mang nghĩa sáng thì nói điều sáng ấy, đừng biến nó thành gánh nặng hay lỗi của khách; lá nặng thì đừng nói nhẹ đi.''')

rep('''(không mở bằng lời bảo khách nhìn), và không chứa tên lá,''',
'''(không mở bằng lời bảo khách nhìn), chỉ vào người hay vật chính của tranh, và không chứa tên lá,''')

rep('''Mỗi câu một ý, đủ chủ ngữ và vị ngữ, không phủ định hai lần.''',
'''Mỗi câu một ý, đủ chủ ngữ và vị ngữ, không phủ định hai lần. Gọi lá là "lá này", không gọi là "nó".''')

rep('''nghia: lá này nói về điều gì theo đúng chiều và đúng vị trí, chọn một ý hợp chuyện của khách, tả như tình huống của một người thật,
không dùng hình ảnh của chất bài hay đồ vật trong tranh, dưới 25 chữ.''',
'''nghia: lá này nói về điều gì theo đúng chiều, lấy từ dòng Nghĩa của chính lá, nói về con người nói chung (chưa nhắc khách, chưa nhắc vị trí),
chọn ý hợp nhất với chuyện của khách, không dùng hình ảnh của chất bài hay đồ vật trong tranh, dưới 25 chữ.''')

open(f"{run}/haiku_v3.txt", "w", encoding="utf-8").write(s)
print("v3 chars", len(s))
