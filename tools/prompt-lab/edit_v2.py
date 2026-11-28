# Haiku v2: sửa bốn lỗi của vòng 1 (chép ẩn dụ của dữ liệu, lời khuyên trong tranh hay chung chung,
# không đọc nghĩa qua vị trí, lời khuyên không trả lời câu hỏi). Không trích câu sai của Haiku vào prompt.
import sys
run = sys.argv[1]
s = open(f"{run}/haiku_v1.txt", encoding="utf-8").read()

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

rep('''2. Nói lá này nói về điều gì, theo đúng chiều xuôi hay ngược, lấy từ dòng "Nghĩa" và dòng "Nghĩa về…" hợp với chuyện của khách,
   bằng giọng đời thường. Không được bỏ bước này: thiếu nó thì khách không hiểu vì sao lá dẫn tới lời khuyên.''',
'''2. Nói lá này nói về điều gì, theo đúng chiều xuôi hay ngược, lấy từ dòng "Nghĩa" và dòng "Nghĩa về…" hợp với chuyện của khách,
   bằng giọng đời thường. Không được bỏ bước này: thiếu nó thì khách không hiểu vì sao lá dẫn tới lời khuyên.
   Dòng "Nghĩa" thường nói bằng hình ảnh riêng của chất bài (lửa, nước, gió, đất) hay của một chặng đường chung chung.
   Đừng đưa những hình ảnh ấy vào lời: hãy nói ra tình huống của một người thật mà dòng đó đang tả.
   Đọc nghĩa qua vị trí của lá (y_nghia_vi_tri): lá đứng ở vị trí nào thì nói điều lá cho thấy ở đúng chỗ ấy trong chuyện của khách.
   Dữ liệu hay đưa hai ba khả năng; chỉ chọn một ý hợp nhất với chuyện khách kể và vị trí của lá, bỏ những ý không khớp
   (chẳng hạn ý nói về một biến cố mà khách không hề kể). Đừng nói hai khả năng ngược nhau trong cùng một lời.''')

rep('''4. Kết bằng một lời khuyên lấy từ dòng "Lời khuyên" rồi dịch ra việc thật ngoài đời khách làm được ("Lá khuyên cậu…"),
   hoặc một câu khẳng định điều lá cho thấy. Phần lớn các lá kết như vậy, không kết bằng câu hỏi.''',
'''4. Kết bằng một lời khuyên lấy từ dòng "Lời khuyên" rồi dịch ra việc thật ngoài đời khách làm được ("Lá khuyên cậu…"),
   hoặc một câu khẳng định điều lá cho thấy. Phần lớn các lá kết như vậy, không kết bằng câu hỏi.
   Lời khuyên phải là một việc cụ thể khách làm được ngoài đời, gắn với chính người, chỗ hay lúc có trong chuyện khách kể
   (lần tới gặp người đó, buổi học tới, ở chỗ làm tuần này…), và phải đi đúng vào điều khách đang hỏi:
   khách hỏi nên làm gì thì lời khuyên nói về đúng việc ấy. Một câu khuyên về thái độ hay cảm xúc chung chung là chưa đủ.''')

rep('''Không bảo khách làm một việc trong tranh: khách không ở trong tranh.''',
'''Không bảo khách làm một việc trong tranh: khách không ở trong tranh. Đồ vật trong tranh (kiếm, cốc, gậy, đồng tiền, bánh xe, ngọn đèn…)
không bao giờ xuất hiện trong lời khuyên hay trong câu nói về khách; chúng chỉ được nhắc ở câu đầu, khi Nguyệt chỉ vào tranh.''')

rep('''nghia: lá này nói về điều gì theo đúng chiều, tóm từ dòng "Nghĩa" và dòng "Nghĩa về…" hợp chuyện của khách, lời thường, dưới 25 chữ.
ap_vao: nghĩa ấy ứng với điều gì trong đúng chuyện khách kể, dưới 25 chữ. Mỗi lá một điều khác nhau.''',
'''nghia: lá này nói về điều gì theo đúng chiều và đúng vị trí, chọn một ý hợp chuyện của khách, tả như tình huống của một người thật,
không dùng hình ảnh của chất bài hay đồ vật trong tranh, dưới 25 chữ.
ap_vao: điều lá cho thấy về chính chuyện khách kể, điều mà khách có thể chưa tự nói ra, chứ không chỉ nhắc lại câu hỏi; dưới 25 chữ. Mỗi lá một điều khác nhau.''')

rep('''Câu đầu tiên ngắn, dưới 15 chữ (nó đi liền sau câu gọi tên lá trong cùng một khung thoại), và không chứa tên lá,''',
'''Câu đầu tiên ngắn, dưới 15 chữ (nó đi liền sau câu gọi tên lá trong cùng một khung thoại), là một câu trọn vẹn có người hay vật làm chủ ngữ
(không mở bằng lời bảo khách nhìn), và không chứa tên lá,''')

open(f"{run}/haiku_v2.txt", "w", encoding="utf-8").write(s)
print("v2 chars", len(s))
