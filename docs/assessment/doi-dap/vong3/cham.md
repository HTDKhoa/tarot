# Vòng 3: sửa prompt đọc bài, đối đáp, lời gom và so Haiku với Sonnet (2026-12-22)

Ba vòng xem, sửa, thử trên 12 ca. Hai lượt chấm mù ở cuối: `cham-mu-1.md` (12 buổi) và `cham-mu-2.md` (9 buổi). Chép lời: `chep-loi.md`. Cách chạy lại: `tools/prompt-lab/buoi/README.md`.

## Kết quả

Điểm trung bình 8 trục, thang 10 (5 là đọc được mà nhạt, 7 là tốt, 9 là ngang người đọc bài lành nghề).

| Ca | Prompt cũ + Haiku 5.5 | Bản v4 + Haiku 5.5 | Bản v5 + Haiku 5.5 | Prompt mới + Sonnet 5.6 |
| --- | --- | --- | --- | --- |
| e1 chồng đi xa ít gọi | 4,5 | 5,9 | – | 7,8 |
| e2 làm báo hay về quê | 4,9 | 6,0 | – | 8,1 |
| e3 hai nhà từ mặt vì đất | 4,5 · 4,6 | 5,3 · 5,4 | 6,5 | 7,9 |
| e4 công ty cắt người | 4,9 · 4,9 | 4,7 · 5,1 | 5,8 | 8,1 |
| e5 thích người làm chung | 5,8 | – | 5,6 | 8,1 |

Hai số trong một ô là hai giám khảo khác nhau. Sonnet chạy bản v4 ở e1–e4, bản v5 ở e5.

- Prompt mới hơn prompt cũ rõ ở e1, e2, e3; ở e4 chỉ hơn sau khi sửa thành v5.
- e5 là ca không dùng để sửa prompt trước đó, và ở đó Haiku chưa hơn prompt cũ. Sau lượt chấm ấy sửa thêm hai câu trong prompt (mục "Sửa sau cùng"), chưa chấm lại.
- Đổi từ Haiku sang Sonnet nâng điểm nhiều hơn mọi lần sửa prompt: khoảng 2,5 điểm so với khoảng 1 điểm.

## Đã sửa gì

| Vấn đề | Sửa |
| --- | --- |
| Khách hỏi "có nên", "chọn bên nào" mà không được trả lời thẳng | Ô `tra_loi` viết trước mọi lá, máy chủ ghép lên đầu lời riêng. Phải cùng chiều với lá Lời khuyên, Hướng đi, Kết cục |
| Các lá là ba đoạn nghĩa rời, lá sau cãi lá trước | Ô `mach`: một ý nối cả bàn, viết trước |
| Khách bác rồi mà Nguyệt nói lại điều bị bác, nhất là ở lời gom | Ô `khach_dap`, `khach_bac` ở lượt đáp và lời gom; lá làm rõ và lời gom nay được đọc cả buổi (`talk.ts`) |
| Khách ngờ thì Nguyệt đem chính điều khách kể ra làm bằng chứng | Nhận phần nào do khách kể, rồi đưa một câu mới hẹp hơn, có thể sai |
| Khách kể chuyện đau mà Nguyệt đi thẳng vào lá | Kiểu `dau`: chạm điều ấy trước, không dạy khách bớt cảm xúc |
| Nghĩa của lá thành chuyện có thật ("bên ấy đã mời", "đã hứa") | Lời mời, lời hứa, cuộc hẹn khách chưa kể thì coi như chưa có |
| 6/12 buổi giao bài tập viết ra giấy | Do hai ví dụ trong prompt; đổi ví dụ và thêm luật |
| Mọi lá đáng sợ mở bằng cùng một câu trấn an | Vào ngay điều lá nói; chuyện đã đổ vỡ thì nhận là nặng |
| Bảo khách làm giấy tờ đất, chia phần thừa kế | Thêm vào phần ranh giới, cùng chỗ với mua bán, vay, kiện |

## Sửa sau cùng, chưa chấm

Thử lại một lần hai lượt cuối của ca e5, tôi tự đọc, chưa đưa giám khảo:
- Khách nói thêm ở cuối bàn thì đáp bằng một lá đúng nhất, không điểm lại cả ba lá; khách sợ điều gì thì chỉ cách giữ điều ấy. Lượt đáp mới đã làm đúng ("Mở đầu bằng điều cậu quý người ấy, rồi nói điều trong lòng…").
- Việc nhỏ ở lời gom là một bước của chính câu trả lời, không lùi lại. Mới đạt một phần: Haiku vẫn bảo "mở đầu bằng một câu nhỏ về việc đang làm".

## Haiku hay Sonnet

Ước tính cho một buổi ba lá, hai lượt khách gõ, một lời gom. Số token vào đo từ các tác tử; giá là giá niêm yết của Anthropic; tỉ giá giả định 26.000đ.

| | Haiku 5.5 | Sonnet 5.6 |
| --- | --- | --- |
| Token vào / ra mỗi buổi | khoảng 45.000 / 3.000 | khoảng 50.000 / 10.000 (gồm phần suy nghĩ) |
| Mỗi buổi | khoảng 0,006 USD (160đ) | khoảng 0,20 USD (5.200đ); 0,13 USD nếu cache trúng hết |
| Khách trả phí dùng đủ 30 lượt | khoảng 4.700đ | khoảng 157.000đ; 105.000đ nếu cache trúng hết |

Gói tháng giá 69.000đ, nên dùng Sonnet cho mọi lượt thì khách dùng đủ hạn mức là lỗ.

Đổi sang Sonnet 5.6 phải sửa `ask()` trong `readAI.ts`:
- Bỏ `thinking: { type: "disabled" }`, vì Sonnet 5.6 trả lỗi 400 với tham số này. Vẫn đặt `effort: "low"`.
- Tăng `max_tokens`, vì phần suy nghĩ tính vào đó.
- Đo lại thời gian chờ: lượt đọc bài đang cho 25 giây, lượt đáp 12 giây.
- Xử lý `stop_reason` là `refusal` và `schema_enforcement_failed`.

## Giới hạn

- Chưa gọi API thật lần nào. Tác tử Haiku nghĩ khoảng 30.000 token trước khi viết một lượt đọc bài, còn web tắt phần suy nghĩ. Lời Haiku trên web có thể kém hơn bản thử, ở cả prompt cũ lẫn mới.
- Mỗi ô trong bảng là một buổi duy nhất. Chênh dưới nửa điểm thì coi như ngang nhau.
- Lời khách do người thử viết, và khác nhau đôi chút giữa các bản vì điểm dừng khác nhau.
- Chuẩn so sánh rút từ sách và bài của người đọc bài có tên tuổi (Benebell Wen, Mary K. Greer, Joan Bunning, Michelle Tea, Theresa Reed và vài người khác). Không tìm được bản chép buổi đọc trọn vẹn của Rachel Pollack và nhiều bậc thầy khác, nên chưa so được từng câu với họ.
