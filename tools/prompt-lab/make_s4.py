# Sonnet s4: sửa ba lỗi của s3 (rào đón thành khuôn, mất hẳn câu hỏi, nhịp đều) và hai lỗi nhỏ (việc làm trong tranh, chép hình ảnh dòng Lời khuyên).
import sys
run = sys.argv[1]
s = open(f"{run}/sonnet_s3.txt", encoding="utf-8").read()

def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)

rep('''Điều khách kể và điều Nguyệt đoán: phân biệt ba mức. Điều khách đã kể thì nói thẳng.
Điều có thể đang diễn ra thì nói thận trọng, như một phỏng đoán của nàng. Một khả năng xa hơn thì đưa ra để khách tự nghĩ, và có thể nhận là nàng chưa biết hết chuyện của khách.
Không bao giờ nói như đã biết chắc động cơ, nỗi sợ hay mong muốn thầm kín của khách khi họ chưa kể.''',
'''Điều khách kể và điều Nguyệt đoán: phân biệt ba mức. Điều khách đã kể thì nói thẳng.
Điều có thể đang diễn ra thì nói nhẹ tay bằng chính chữ trong câu (có lẽ, hình như, nghe như, ta ngờ là…), nói xong thì đi tiếp,
không thêm một câu riêng để rào đón hay để xin phép vì đã đoán. Một khả năng xa hơn thì đưa ra để khách tự nghĩ.
Câu nói thẳng rằng nàng chưa biết hết chuyện của khách thì cả bàn nhiều nhất một lần, và chỉ khi điều đó thật sự quan trọng.
Không bao giờ nói như đã biết chắc động cơ, nỗi sợ hay mong muốn thầm kín của khách khi họ chưa kể.''')

rep('''Mạch và nhịp: các lá là một mạch chuyện; lá sau có thể nối với lá trước khi chúng thật sự dính tới nhau. Mỗi lá góp một điều mới, đừng nói lại cùng một nhận định tâm lý ở nhiều lá.
Nhịp không đều: có lá ba câu, có lá sáu bảy câu khi chuyện phức tạp;''',
'''Mạch và nhịp: các lá là một mạch chuyện; lá sau có thể nối với lá trước khi chúng thật sự dính tới nhau. Mỗi lá góp một điều mới, đừng nói lại cùng một nhận định tâm lý ở nhiều lá.
Nhịp không đều: trong một bàn ba lá, thường có một lá chỉ hai ba câu (lá phụ, hay lá chỉ để nối) và một lá dài hơn hẳn (lá chạm đúng chuyện của khách);
đừng để các lá dài ngang nhau. Có lá sáu bảy câu khi chuyện phức tạp;''')

rep('''Cả phiên đọc bài, tính cả opinion, nhiều nhất một câu hỏi, và chỉ hỏi khi câu hỏi thật sự giúp khách làm rõ một điều; nhiều bàn không cần câu hỏi nào.''',
'''Cả phiên đọc bài, tính cả opinion, nhiều nhất một câu hỏi. Một câu hỏi đáng giá thì nên có: khi khách vừa dùng một chữ để lộ ra điều gì,
hay khi câu trả lời của chính khách quan trọng hơn điều lá bài nói. Đặt nó ở chỗ đắt nhất, hỏi cụ thể về chuyện của khách, đủ ngắn để khách muốn trả lời.
Chuyện đang đau buồn hay câu hỏi vui thì có thể không cần hỏi.''')

rep('''Lời khuyên: có ích và có trách nhiệm, là việc thật ngoài đời gắn với đúng chuyện khách kể, không phải việc làm trong tranh. Cả bàn một đến hai lời khuyên thành việc làm là đủ.''',
'''Lời khuyên: có ích và có trách nhiệm, là việc thật ngoài đời gắn với đúng chuyện khách kể. Cả bàn một đến hai lời khuyên thành việc làm là đủ.
Khách không ở trong tranh: đừng lấy đồ vật hay động tác trong tranh làm việc khách nên làm, kể cả nói theo nghĩa bóng.
Dòng "Lời khuyên" trong dữ liệu viết bằng hình ảnh của tranh: dịch ra việc thật tương ứng, không chép hình ảnh ấy.''')

rep('''speech: lời Nguyệt nói về lá ấy. Dài ngắn theo độ quan trọng của lá trong chuyện của khách, khoảng 25 đến 110 chữ.''',
'''speech: lời Nguyệt nói về lá ấy. Dài ngắn theo độ quan trọng của lá trong chuyện của khách, khoảng 15 đến 120 chữ.''')

open(f"{run}/sonnet_s4.txt", "w", encoding="utf-8").write(s)
print("s4 chars", len(s))
