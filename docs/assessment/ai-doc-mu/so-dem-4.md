# Số đếm Haiku, prompt vòng 4

Mỗi bàn chạy 3 lần (lần 1 là bản trong file đọc mù). "Kiểu cấm" đếm số đoạn lời có ít nhất một kiểu nói đã cấm trong prompt
(giảng nghĩa, nói lại chiều lá, nói ra ranh giới, văn dịch, câu hỏi đuôi). "Rơi về" là số lần bộ kiểm chặn rồi phải viết lại.

| Bàn | Lần | Hmm | Dấu hỏi | Kiểu cấm | Tên lá trong lời gom | Rơi về | Chữ mỗi lá (TB) | Token vào/ra | ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vòng 3 phiên 1 | 1 | 0 | 3 | 0 | 0 | 0 | 66 | 26298/1796 | 11790 |
| Vòng 3 phiên 1 | 2 | 0 | 4 | 1 | 0 | 0 | 66 | 26298/1660 | 11216 |
| Vòng 3 phiên 1 | 3 | 0 | 5 | 1 | 0 | 0 | 65 | 26298/1813 | 11946 |
| Vòng 3 phiên 2 | 1 | 0 | 3 | 0 | 0 | 1 | 92 | 35676/3221 | 19501 |
| Vòng 3 phiên 2 | 2 | 0 | 2 | 0 | 0 | 0 | 63 | 26239/1825 | 11139 |
| Vòng 3 phiên 2 | 3 | 0 | 3 | 1 | 0 | 0 | 54 | 26239/1863 | 11594 |
| Vòng 3 phiên 3 | 1 | 0 | 4 | 0 | 0 | 0 | 56 | 26619/1624 | 11557 |
| Vòng 3 phiên 3 | 2 | 0 | 3 | 0 | 0 | 0 | 60 | 26619/1607 | 11422 |
| Vòng 3 phiên 3 | 3 | 0 | 3 | 0 | 0 | 1 | 70 | 34024/2080 | 15360 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 1 | 0 | 3 | 0 | 0 | 0 | 67 | 26163/1819 | 11629 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 2 | 0 | 4 | 1 | 0 | 0 | 64 | 26163/1808 | 11155 |
| Đồng nghiệp hay nhận công việc c… | 1 | 0 | 3 | 0 | 0 | 0 | 55 | 26876/1720 | 11595 |
| Đồng nghiệp hay nhận công việc c… | 2 | 0 | 3 | 0 | 1 | 0 | 71 | 26876/1874 | 12405 |
| Mình với bạn thân giận nhau ba t… | 1 | 0 | 3 | 0 | 0 | 0 | 55 | 26494/1830 | 11046 |
| Mình với bạn thân giận nhau ba t… | 2 | 0 | 4 | 0 | 0 | 0 | 57 | 26494/1623 | 10133 |
| Mình mới chuyển lên thành phố đi… | 1 | 0 | 3 | 1 | 0 | 0 | 70 | 26404/1758 | 12344 |
| Mình mới chuyển lên thành phố đi… | 2 | 0 | 5 | 0 | 0 | 0 | 71 | 26404/1989 | 13023 |
| Mình có nên nói với bố mẹ là mìn… | 1 | 0 | 3 | 0 | 0 | 0 | 72 | 26422/1786 | 11042 |
| Mình có nên nói với bố mẹ là mìn… | 2 | 0 | 3 | 0 | 0 | 1 | 59 | 35966/2848 | 16803 |
