# Số đếm Haiku, prompt vòng 4

Mỗi bàn chạy 3 lần (lần 1 là bản trong file đọc mù). "Kiểu cấm" đếm số đoạn lời có ít nhất một kiểu nói đã cấm trong prompt
(giảng nghĩa, nói lại chiều lá, nói ra ranh giới, văn dịch, câu hỏi đuôi). "Rơi về" là số lần bộ kiểm chặn rồi phải viết lại.

| Bàn | Lần | Hmm | Dấu hỏi | Kiểu cấm | Tên lá trong lời gom | Rơi về | Chữ mỗi lá (TB) | Token vào/ra | ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vòng 3 phiên 1 | 1 | 0 | 3 | 0 | 0 | 1 | 49 | 34256/1560 | 12269 |
| Vòng 3 phiên 1 | 2 | 0 | 2 | 0 | 0 | 0 | 51 | 25301/1422 | 9864 |
| Vòng 3 phiên 1 | 3 | 0 | 4 | 0 | 0 | 0 | 45 | 25301/1329 | 9560 |
| Vòng 3 phiên 2 | 1 | 0 | 2 | 0 | 0 | 1 | 48 | 34083/2364 | 17800 |
| Vòng 3 phiên 2 | 2 | 0 | 2 | 1 | 0 | 0 | 41 | 25227/1465 | 11603 |
| Vòng 3 phiên 2 | 3 | 0 | 3 | 0 | 0 | 0 | 54 | 25227/1450 | 11770 |
| Vòng 3 phiên 3 | 1 | 0 | 2 | 1 | 0 | 0 | 53 | 25622/1324 | 9504 |
| Vòng 3 phiên 3 | 2 | 0 | 3 | 0 | 0 | 0 | 47 | 25622/1413 | 9254 |
| Vòng 3 phiên 3 | 3 | 0 | 2 | 1 | 0 | 0 | 42 | 25622/1469 | 10156 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 1 | 0 | 3 | 2 | 0 | 0 | 55 | 25683/1403 | 10771 |
| Mình 27 tuổi, bạn bè cưới gần hế… | 2 | 1 | 3 | 0 | 0 | 0 | 51 | 25683/1407 | 9716 |
| Đồng nghiệp hay nhận công việc c… | 1 | 0 | 3 | 1 | 0 | 0 | 69 | 25421/1473 | 10257 |
| Đồng nghiệp hay nhận công việc c… | 2 | 0 | 3 | 0 | 0 | 0 | 51 | 25421/1391 | 8975 |
| Mình với bạn thân giận nhau ba t… | 1 | 0 | 4 | 1 | 0 | 0 | 45 | 25215/1293 | 9684 |
| Mình với bạn thân giận nhau ba t… | 2 | 0 | 5 | 0 | 0 | 0 | 58 | 25215/1413 | 10734 |
