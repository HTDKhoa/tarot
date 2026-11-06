# Số đếm Haiku, prompt vòng 4

Mỗi bàn chạy 3 lần (lần 1 là bản trong file đọc mù). "Kiểu cấm" đếm số đoạn lời có ít nhất một kiểu nói đã cấm trong prompt
(giảng nghĩa, nói lại chiều lá, nói ra ranh giới, văn dịch, câu hỏi đuôi). "Rơi về" là số lần bộ kiểm chặn rồi phải viết lại.

| Bàn | Lần | Hmm | Dấu hỏi | Kiểu cấm | Tên lá trong lời gom | Rơi về | Chữ mỗi lá (TB) | Token vào/ra | ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vòng 3 phiên 1 | 1 | 0 | 3 | 2 | 0 | 0 | 49 | 24964/1417 | 9607 |
| Vòng 3 phiên 1 | 2 | 0 | 4 | 0 | 0 | 0 | 56 | 24964/1456 | 9964 |
| Vòng 3 phiên 1 | 3 | 0 | 3 | 1 | 0 | 0 | 65 | 24964/1461 | 10447 |
| Vòng 3 phiên 2 | 1 | 0 | 5 | 1 | 1 | 0 | 48 | 24905/1432 | 10782 |
| Vòng 3 phiên 2 | 2 | 0 | 2 | 1 | 1 | 0 | 51 | 24905/1528 | 11156 |
| Vòng 3 phiên 2 | 3 | 0 | 3 | 1 | 0 | 0 | 43 | 24905/1324 | 10313 |
| Vòng 3 phiên 3 | 1 | 0 | 3 | 0 | 0 | 1 | 43 | 34290/1574 | 11560 |
| Vòng 3 phiên 3 | 2 | 0 | 2 | 0 | 0 | 0 | 51 | 25285/1273 | 9089 |
| Vòng 3 phiên 3 | 3 | 0 | 0 | 1 | 0 | 0 | 43 | 25285/1382 | 9339 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 1 | 0 | 3 | 2 | 0 | 0 | 57 | 25106/1386 | 9437 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 2 | 0 | 3 | 0 | 0 | 0 | 52 | 25106/1335 | 8929 |
| Đồng nghiệp hay nhận công việc c… | 1 | 0 | 3 | 1 | 0 | 0 | 43 | 25430/1389 | 8728 |
| Đồng nghiệp hay nhận công việc c… | 2 | 1 | 4 | 0 | 0 | 0 | 53 | 25430/1430 | 9016 |
| Mình với bạn thân giận nhau ba t… | 1 | 0 | 3 | 1 | 0 | 0 | 39 | 25160/1309 | 9357 |
| Mình với bạn thân giận nhau ba t… | 2 | 1 | 3 | 0 | 0 | 0 | 44 | 25160/1307 | 9344 |
| Mình mới chuyển lên thành phố đi… | 1 | 0 | 3 | 0 | 0 | 0 | 58 | 24925/1492 | 10743 |
| Mình mới chuyển lên thành phố đi… | 2 | 0 | 3 | 1 | 0 | 0 | 62 | 24925/1609 | 10737 |
| Mình có nên nói với bố mẹ là mìn… | 1 | 0 | 3 | 1 | 0 | 0 | 64 | 25320/1553 | 10757 |
| Mình có nên nói với bố mẹ là mìn… | 2 | 0 | 4 | 2 | 0 | 0 | 53 | 25320/1468 | 10329 |
