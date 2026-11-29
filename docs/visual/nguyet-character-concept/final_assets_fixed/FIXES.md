# Bản sửa của bộ asset Nguyệt (2026-11-29)

Bản gốc trong `../final_assets/` giữ nguyên. Bản đã sửa nằm ở thư mục này với cùng tên file (1× và 3× nearest).

File Aseprite nhiều lớp nằm ở `art/aseprite/nguyet_v2/`. Lớp `0 gốc` là ảnh nguyên bản, mỗi lớp còn lại là một loại sửa: `1 nối mép`, `2 vá lỗ`, `3 tông sáng`, `4 điểm vàng`. Tắt một lớp là thấy ngay chỗ đã đổi. Ghép đủ lớp thì trùng từng pixel với PNG trong thư mục này.

Dựng lại bằng: `python -X utf8 art/nguyet_fix/fix_assets.py` (script gọi Aseprite CLI để lưu `.aseprite`).

## Lỗi tìm thấy và cách sửa

| Ảnh | Lỗi | Sửa |
| --- | --- | --- |
| `fullbody_standing` | Silhouette chạm mép canvas ở cả bốn phía: đỉnh mũ, chóp vạt áo choàng hai bên, đuôi vạt dưới. | Nới canvas thêm 6 px mỗi phía (170×316 thành 182×328). Khép các chỗ cắt bằng nắp thu hẹp dần, màu chép từ đúng mép, giữ viền vàng. |
| `fullbody_standing` | Hai khe trong suốt xuyên áo choàng ở vai. Khoảng hở trong suốt giữa áo choàng và tay áo bên trái và ở bàn tay phải (phía sau tay lẽ ra là lót áo choàng). Sáu lỗ kín nhỏ. | Vá 281 px bằng màu áo choàng loang từ mép vào. |
| `fullbody_seated` | Chóp mũ bị cắt bằng ở mép trên (18 px), váy bị cắt ở mép phải và mép dưới, đuôi áo choàng chạm mép trái. | Nới 6 px mỗi phía (270×287 thành 282×299) và khép các mép. |
| `fullbody_seated` | **Mất phần cổ dưới cằm**: lỗ kín 131 px, lộ nền qua vòng dây chuyền. Thêm bảy lỗ kín nhỏ và khe giữa áo choàng với váy. | Tô cổ bằng da (bóng đậm sát hàm và phía gáy, da trung tính phía trước). Vá các lỗ còn lại bằng màu áo choàng. Tổng 438 px. |
| 4 biểu cảm, 2 toàn thân, 2 chân dung | Mất tông sáng nhất `#C2C3CC` của tóc và áo trong bảng màu khóa (0–4 px mỗi ảnh), nên tóc và áo phẳng. | Đặt `#C2C3CC` vào lõi của mảng `#A6A3B5`, tức phần cách mép mảng ít nhất 1 px (chân dung lớn: 2 px), cụm từ 6 px trở lên, đúng cách tham chiếu đặt tông sáng nhất. Ảnh còn đủ tông này thì không đụng. |
| biểu cảm 03–06, `fullbody_seated` | Mất điểm sáng vàng `#ECD28E`, nên khuyên tai và viền mũ đục. | Mỗi món trang sức từ 6 px trở lên nhận một pixel `#ECD28E` ở góc trên-trái (phía nguồn sáng). Ảnh đã có điểm sáng vàng thì không đụng. |

Kiểm lại sau khi sửa:
- Cả hai ảnh toàn thân không còn lỗ kín và không còn pixel chạm mép canvas.
- Các khe còn lại là khoảng trống có thật trong dáng, ví dụ giữa bàn tay cầm lá bài và đầu gối.

## Chưa sửa: cần vẽ tay

1. **`portrait_3_4`:** bàn tay đưa lên cằm có các ngón dính thành một khối, không đọc được từng ngón. Cần vẽ lại bàn tay trên một lớp riêng trong Aseprite.
2. **`portrait_front`:** mép dưới áo choàng ở khuỷu tay phải, chỗ giáp ghế, có răng cưa vụn. Lỗi nhỏ, chỉ thấy khi phóng to.

## Lưu ý khi tích hợp

Ảnh toàn thân đã đổi kích thước canvas: thêm 6 px mỗi phía, nhân vật dịch (+6, +6). Khi cắt sprite `keeper_*` từ bản sửa, cộng 6 vào toạ độ đo trên bản gốc.
