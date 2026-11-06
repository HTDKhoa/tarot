# Số đếm Haiku, prompt vòng 4

Mỗi bàn chạy 3 lần (lần 1 là bản trong file đọc mù). "Kiểu cấm" đếm số đoạn lời có ít nhất một kiểu nói đã cấm trong prompt
(giảng nghĩa, nói lại chiều lá, nói ra ranh giới, văn dịch, câu hỏi đuôi). "Rơi về" là số lần bộ kiểm chặn rồi phải viết lại.

| Bàn | Lần | Hmm | Dấu hỏi | Kiểu cấm | Tên lá trong lời gom | Rơi về | Chữ mỗi lá (TB) | Token vào/ra | ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vòng 3 phiên 1 | 1 | 0 | 1 | 1 | 0 | 1 | 62 | 37154/2910 | 18916 |
| Vòng 3 phiên 1 | 2 | 0 | 1 | 0 | 0 | 1 | 66 | 37173/2016 | 13459 |
| Vòng 3 phiên 1 | 3 | 0 | 1 | 1 | 0 | 0 | 71 | 27208/1819 | 11748 |
| Vòng 3 phiên 2 | 1 | 0 | 1 | 0 | 0 | 0 | 68 | 27149/1811 | 11721 |
| Vòng 3 phiên 2 | 2 | 0 | 1 | 0 | 0 | 1 | 44 | 37040/2979 | 18458 |
| Vòng 3 phiên 2 | 3 | 0 | 1 | 0 | 0 | 0 | 67 | 27149/1819 | 11506 |
| Vòng 3 phiên 3 | 1 | 0 | 1 | 0 | 0 | 0 | 82 | 27529/1923 | 12342 |
| Vòng 3 phiên 3 | 2 | 0 | 1 | 0 | 0 | 0 | 81 | 27529/1970 | 12115 |
| Vòng 3 phiên 3 | 3 | 0 | 1 | 0 | 0 | 0 | 70 | 27529/1771 | 11167 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 1 | 0 | 1 | 0 | 0 | 1 | 59 | 37012/2207 | 14137 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 2 | 0 | 1 | 1 | 0 | 0 | 49 | 27069/1501 | 9641 |
| Đồng nghiệp hay nhận công việc c… | 1 | 0 | 1 | 0 | 0 | 0 | 57 | 27207/1728 | 10888 |
| Đồng nghiệp hay nhận công việc c… | 2 | 0 | 1 | 0 | 0 | 0 | 65 | 27207/1837 | 11754 |
| Mình với bạn thân giận nhau ba t… | 1 | 0 | 1 | 1 | 0 | 0 | 77 | 26758/1857 | 11499 |
| Mình với bạn thân giận nhau ba t… | 2 | 0 | 1 | 0 | 0 | 0 | 60 | 26758/1735 | 10862 |
| Mình mới chuyển lên thành phố đi… | 1 | 0 | 1 | 1 | 0 | 0 | 75 | 27327/2009 | 13055 |
| Mình mới chuyển lên thành phố đi… | 2 | 0 | 1 | 0 | 0 | 0 | 78 | 27327/2136 | 12757 |
| Mình có nên nói với bố mẹ là mìn… | 1 | 0 | 1 | 2 | 0 | 0 | 95 | 27281/1944 | 12499 |
| Mình có nên nói với bố mẹ là mìn… | 2 | 0 | 0 | 2 | 0 | 0 | 69 | 27281/1852 | 11546 |
