# Kế hoạch nâng cấp hình ảnh

Ngày 2026-11-28. Dựa trên `visual_reverse_engineering.md` và `rendering_architecture.md`.
Nguyên tắc chung:
- mỗi bước có **cổng duyệt của chủ dự án** trước khi làm hàng loạt (bảng so sánh trước/sau, đúng cỡ hiển thị thật);
- không thay asset nào khi bản thay chưa được duyệt;
- tách thay đổi hình ảnh khỏi thay đổi chức năng;
- giữ nguyên logic rút bài, dữ liệu và nghĩa lá.

## Ưu tiên 1: lá bài (vật chính)

| Bước | Việc | Xong khi |
|---|---|---|
| 1.1 | Khung mới 194×362 cùng mật độ với tranh 178×312: viền mảnh hơn, tranh chiếm nhiều diện tích hơn, số La Mã gắn vào khung giữa mép trên, dải tên gọn hơn. Giữ chất liệu của ta (mực, vàng nến, kem), không chép khung tham chiếu. Ba phương án khung cho chủ dự án chọn. | chủ dự án chọn một khung; chụp ở 84 / 136 / 300 px |
| 1.2 | Mặt sau lá vẽ lại cùng mật độ (hoa văn vàng đối xứng trên nền đêm, đèn lồng của Nguyệt giữ làm tâm). | duyệt |
| 1.3 | Lá thí điểm: The Magician, The Star, Three of Cups, Ten of Swords, Queen of Pentacles (đủ Ẩn Chính, bốn chất, lá đông người, lá ít người, lá đêm, lá ngày). Lớp lót Scale2x từ tranh hiện tại, vẽ lại khối, cụm, chất liệu, viền chọn lọc, sáng ngả ấm và bóng ngả lạnh. | bảng so sánh 5 lá trước/sau, chủ dự án duyệt |
| 1.4 | Sản xuất theo nhóm (Ẩn Chính, rồi từng chất), mỗi nhóm một bảng duyệt; công cụ: Aseprite (`art/aseprite/new_cards`) + script xuất `cards_clean.py publish-new` sửa cho cỡ 178×312. | đủ 78 lá, mỗi nhóm có duyệt |
| 1.5 | Trình bày lá: bóng tiếp xúc theo khung mới, viền sáng khi chọn là pixel sáng chứ không quầng mờ, trạng thái hover. Lật lá dàn dựng lại: úp, lộ một nhịp mặt sau, lật mặt trước, số La Mã sáng lên một bậc. Giảm chuyển động thì hiện thẳng. | chụp trên bàn ở 5 chế độ màn; quay lật lá |

## Ưu tiên 2: Nguyệt và chân dung

| Bước | Việc | Xong khi |
|---|---|---|
| 2.1 | Chân dung hộp thoại vẽ riêng 96×96, giữ mắt trăng khuyết và mũ trùm; thêm 3 biểu cảm (bình thường, cười nhẹ, lo) nối với tag cảm xúc. | duyệt chân dung |
| 2.2 | Sprite Nguyệt: viền sáng ở mép mũ và vai phía nến (tách khỏi nền tối thay cho viền mực), bóng áo ngả lạnh. Giữ cỡ 160×176 và mọi điểm neo (`docs/HANDOFF.md` mục 5.2). | duyệt trước/sau trong cảnh |

## Ưu tiên 3: phòng và rừng

| Bước | Việc |
|---|---|
| 3.1 | Thêm đồ vật kể chuyện trong phòng (kệ lọ thuốc, sách, cây treo, bộ bài cũ, chuông gió), mỗi thứ 6–16 px, 2–3 tông, không đặt sau bàn để không tranh với lá. |
| 3.2 | Bầu trời rừng: sao 1 px và vài sao chữ thập thưa; sương xa hơn ngả lạnh và bớt chi tiết (phối cảnh không khí). |
| 3.3 | Chuyển động nền rất nhẹ (rèm lay, khói nến), dừng khi giảm chuyển động. |

## Ưu tiên 4: hiệu ứng
- Phát sáng là pixel sáng trong tranh. Bloom giữ ngưỡng hiện tại, không tăng.
- Hạt chỉ ở khoảnh khắc có nghĩa: rút lá (sương đã có), lật lá, chọn lá.

## Kiểm tra mỗi bước
- Chụp desktop 1920 và 1440 (DPR 1 và 2), điện thoại 390 và 360 (DPR 3), trình duyệt 125%.
- Bảng trước/sau đặt ở `docs/visual/`.
- Đo cỡ ảnh, thời gian giải mã, JS mỗi giây theo giai đoạn cảnh.
- Kiểm không đổi chức năng (luồng đọc bài đầy đủ).
- Báo cáo cuối: `docs/visual/visual_qa_report.md`.

## Ước lượng khối lượng
Phần lớn công sức là **vẽ tay**, không phải code. Một lá 178×312 vẽ lại có chất lượng là nhiều giờ làm trong Aseprite; 78 lá là một dự án vẽ thật. Khung, mặt sau, chân dung và đồ vật trong phòng nhỏ hơn nhiều. Phần code (đổi cỡ xuất bản, trình bày lá, lật lá) nhỏ và không đổi kiến trúc.
