# Chân dung Nguyệt: phân tích, ba phương án và tự chấm

Prototype, chưa thay asset production. Nguồn thiết kế là concept của chủ dự án (2026-11-28): tóc bạc ánh tím, mũ trùm thêu sao và trăng, khuyên tai thiên văn, cổ áo cao. Chân dung lấy từ ô "Bình thường" của tờ concept, vì đó là tư thế dùng nhiều nhất trong hộp thoại (mặt chính diện ba phần tư, không có tay che cằm).

## 1. Học từ chân dung tham chiếu (The Cosmic Wheel Sisterhood)

Ảnh cắt nằm ở `docs/visual/evidence/portrait/`, phóng ×8 hoặc ×4 trên pixel logic (màn 1920×1080 chia 3). Script tạo lại ảnh: `art/portrait_evidence.py`. Chỉ học kỹ thuật, không chép nhân vật.

| Mã | Thấy gì | Quy tắc cho Nguyệt |
| --- | --- | --- |
| P01 mắt | Mắt rộng khoảng 10 px. Mí trên là nét tối dày 2 px, kéo dài thành đuôi ở góc ngoài. Mống mắt là cụm tối 3×3 với đúng 1 pixel bắt sáng. Lòng trắng chỉ lộ 1–2 px và tối hơn da. Không vẽ viền mi dưới. Lông mày là cung 2 px. | Vẻ trưởng thành đến từ mí nặng che đỉnh mống mắt, không phải từ mắt to. Lòng trắng tối và ít. |
| P02 mũi, miệng | Mũi không có viền: một mảng bóng ở mặt bên tối và 1–2 pixel cánh mũi. Miệng là một khe môi tối, môi dưới chỉ hiện qua mảng bóng ngay bên dưới. Gò má là những mảng bóng có cạnh rõ. | Dựng khối mặt bằng mảng sáng và tối có cạnh, không bằng đường viền. Mỗi mảng 1–2 tông. |
| P03 tóc thẳng | Tóc gần như một mảng sáng phẳng. Vài nét sợi tối 1 px chạy theo hướng rơi, thưa và không đều. Mép tóc giáp nền có một nét tối. | Tóc bạc của Nguyệt: mảng lớn trước, sợi 1 px theo dòng sau, thưa. Không để nhiễu lấm tấm. |
| P04 vải | Áo là khối tối lớn và phẳng. Nếp gấp chỉ là một nét sáng hơn dọc mép gấp, có chỗ gãy zig-zag. | Mũ trùm và cổ áo: khối lớn, nếp gấp bằng một nét sáng ở mép, sao thêu dồn ở viền mũ. |
| P05 tóc xoăn | Tóc chia thành các cụm tròn như mây. Mỗi cụm có 3 tông, mép sáng ở phía nguồn sáng. | Lọn tóc là đơn vị vẽ: mỗi lọn có tông tối, giữa và sáng, không tô theo từng sợi. |
| P06 mặt nghiêng | Trán, gò má và cằm được tách bằng mảng bóng phẳng. Má có tàn nhang thưa. Mắt to đặt trong kính, catchlight 2 px. | Cá tính nằm ở vài chi tiết riêng (tàn nhang, kính, khuyên tai), không ở việc phóng đại tỷ lệ mặt. |

Đếm màu trên các crop: 10–19 màu cho mỗi bộ phận, 26–34 màu cho cả mặt. Ảnh của họ sạch vì **ít tông, mảng phẳng có cạnh rõ, không nhiễu**.

## 2. Đọc concept Nguyệt mới

**Giữ:**
- Silhouette mũ trùm rộng có viền vàng.
- Tóc bạc ánh tím rủ hai bên.
- Khuyên tai vòng có dây rủ.
- Cổ áo cao, mặt dây sao.
- Sao và trăng thêu dồn ở vải mũ.
- Ánh nến chiếu từ phía phải người xem, tạo một vệt sáng ở mép hàm phải.

**Cần chủ dự án quyết:**
1. Tờ concept có một con mèo trong mục Props, nhưng bạn đồng hành của Nguyệt là cú **Bấc**.
2. Mũ trong concept tròn trơn, khác "mũ có hai chóp nhọn" ghi trong `visual_art_bible.md`. Prototype làm theo concept. Nếu duyệt thì art bible phải cập nhật theo.

**Rủi ro kỹ thuật:** concept vẽ kiểu giả pixel. Mỗi "pixel" rộng 2–3 px không đều, nhiều nhiễu và vệt mềm. Chuyển thẳng sang lưới pixel sẽ mang theo nhiễu đó (thấy rõ ở B và C bên dưới).

## 3. Ba phương án

Cả ba dùng cùng thiết kế, cùng khung cắt (mặt, mép mũ, hai bên tóc, cổ áo) và cùng nguồn sáng. Khác nhau ở **cách dựng**, không chỉ ở cỡ.

| | A — cụm có chủ ý | B — chi tiết cao | C — mật độ cao |
| --- | --- | --- | --- |
| Cỡ gốc | 48×48 | 96×96 | 192×192 |
| Số màu | 22 | 32 | 38 |
| Cách dựng | Vẽ tay toàn bộ trên lưới 48. Lớp lót thu nhỏ từ concept chỉ dùng để dò vị trí. Mỗi mảng (lọn tóc, má sáng, bóng dưới mái, mí mắt) được đặt bằng hình và màu chọn trước. | Tách vùng (mũ, tóc, da, cổ áo, vàng) trên concept. Mỗi vùng tô bằng dải màu riêng theo độ sáng, rồi gom cụm. Sau đó vẽ lại bằng tay mắt, mũi, môi, viền vàng, khuyên tai và sợi tóc sáng. | Như B nhưng tám tông mỗi vùng, mặt giữ nét gốc của concept qua bảng da làm mịn. Mắt dựng lại bằng hình học (mí, nếp mí, mống mắt ba tông, bóng mi, catchlight), môi và mũi đặt tay. |
| File sửa tay | `art/aseprite/nguyet_portrait/nguyet_A48.aseprite` | `…/nguyet_B96.aseprite` | `…/nguyet_C192.aseprite` |

Mỗi file `.aseprite` có các lớp: concept (ẩn, làm tham chiếu), mũ và nền, tóc, da, nét mặt, vàng thêu. Ghép lại thì trùng từng pixel với PNG. Script dựng lại nằm ở `art/portrait_proto/` (chạy `base.py` trước).

Ảnh so sánh: `docs/visual/portrait/sheet_abc.png`. Hàng trên là cùng cỡ hiển thị 384 px. Hàng dưới là cỡ thật trong ô chân dung: desktop 96 px ở DPR1, điện thoại 72 px ở DPR3 (216 px thiết bị). Ảnh chụp trong giao diện thật nằm ở `docs/visual/portrait/ui/`.

### Trong giao diện thật

Ảnh tổng hợp: `docs/visual/portrait/ui/ui_sheet.png`. Ảnh chụp cả màn và hộp thoại nằm cùng thư mục. Chụp ở bước chọn lá: desktop 1440×810, điện thoại 390×844 ở DPR3.

Ô chân dung có viền 3 px và `border-box`, nên phần ruột chỉ còn:
- desktop: **90 px**;
- điện thoại: 66 px CSS, tức 198 px thiết bị.

Vì vậy không ảnh nào đang phóng theo bội số nguyên, kể cả ảnh hiện tại:
- 48 px phóng ×1,875 trên desktop;
- 96 px thu ×0,94, mất pixel ở desktop;
- 192 px thu gần một nửa nên răng cưa.

Bản nào được duyệt cũng cần chỉnh ô cho khớp:
- desktop: ruột 96 px (`--pw` 102 px) để 96 hiện ×1, hoặc 48 hiện ×2;
- điện thoại: ruột 64 px CSS, tức 192 px thiết bị, để 96 hiện ×2.

Đây là sửa CSS nhỏ, chỉ làm khi triển khai.

## 4. Tự chấm (thang 10)

| Tiêu chí | A | B | C |
| --- | --- | --- | --- |
| Giải phẫu, cấu trúc mặt | 6 | 7 | 7 |
| Tóc | 5 | 4 | 4 |
| Trang phục | 4 | 4 | 4 |
| Hòa sắc | 7 | 6 | 6 |
| Ánh sáng, đổ bóng | 6 | 6 | 6 |
| Chất lượng cụm pixel | 8 | 4 | 3 |
| Nhận diện nhân vật | 7 | 7 | 7 |
| Tổng thể nghệ thuật | 6 | 5,5 | 5 |

**A.** Sạch và đọc rõ ở cỡ 96. Đây là bản gần cách làm của tham chiếu nhất: mảng phẳng, ít tông, mí nặng.
- Yếu: mắt trái chỉ 5 px nên biểu cảm còn ít; tóc ba lọn còn cứng; trang phục mới có cổ áo.
- Ở 48 px, mặt chỉ rộng khoảng 17 px, nhỏ hơn nhiều so với 40–60 px của tham chiếu.

**B.** Mặt có nét và cấu trúc từ concept, đọc tốt ở cỡ thật.
- Tóc và vải mũ còn mang nhiễu của ảnh concept: vụn sáng, mảng loang.
- Đây đúng là điều cậu dặn tránh: "biến một hình minh họa thành hình có nhiều pixel hơn". Phần mặt đạt, phần tóc chưa đạt.

**C.** Giàu chi tiết nhất ở cỡ gốc, nhưng có ba vấn đề:
- Da còn loang thành đốm tròn.
- Tóc còn nhiễu như B.
- Quan trọng nhất: ô chân dung hiện chỉ có 96 px CSS. Trên màn DPR1, ảnh 192 px bị trình duyệt thu nhỏ một nửa nên mất độ sắc của pixel. Mật độ của C chỉ thấy được nếu tăng cỡ ô hoặc trên màn HiDPI.

**Không phương án nào giống sprite hiện tại thêm chi tiết.** Cả ba đều dựng lại từ thiết kế mới: mặt lộ ra, mắt có mí, tóc chia lọn, viền mũ thêu.

## 5. Đề xuất

Đề xuất chọn **cách dựng của A** (vẽ tay, mảng phẳng có chủ ý), nhưng làm lại ở **96×96**:
- Cỡ 96 hiện đúng ×1 trong ô desktop.
- Mặt sẽ rộng khoảng 34 px, đủ cho mí nhiều lớp, gò má, lọn tóc có độ dày.
- B và C cho thấy chỉ chuyển đổi concept thì không ra chất lượng của tham chiếu. Phần mặt của B (vị trí, tỷ lệ) có thể dùng làm khung dựng cho bản này.

Nếu duyệt, bước tiếp theo vẫn chỉ là một chân dung (tư thế bình thường), chưa làm biểu cảm.
