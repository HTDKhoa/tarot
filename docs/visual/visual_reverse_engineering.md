# Phân tích thị giác: The Cosmic Wheel Sisterhood → Ngôi Nhà Trong Rừng

Ngày 2026-11-28. Nguồn: press kit chính thức trong `reference/reference_2/` (12 ảnh chụp game 1920×1080, 19 chân dung, mặt sau lá, key art 7680×4320, 3 GIF, 8 trailer). `reference/reference_1/` chỉ có thư mục trống và một bản phân tích có sẵn (`visual_design_analysis.md`); script tải chưa chạy. Không có video riêng "Tarot Card Design Overview"; tư liệu gần nhất là GIF `tcws-deckbuilding.gif` và trailer Deckbuilding.

**Ranh giới:** tài liệu này rút ra *nguyên tắc*. Dự án không chép nhân vật, tranh lá, khung lá, logo hay vẻ ngoài đặc trưng của game ấy. Ngôi Nhà Trong Rừng giữ thế giới riêng: Nguyệt, Bấc, bộ bài Waite–Smith và các bất biến thẩm mỹ trong `CLAUDE.md` (HD-2D, bảng màu đêm, VT323 + Be Vietnam Pro). Ảnh tham chiếu là tài sản có bản quyền, chỉ để nghiên cứu, nằm trong `.gitignore`.

## 1. Số đo khách quan

| Đo | Kết quả | Cách đo |
|---|---|---|
| Độ phân giải logic của màn chơi | **640×360**, phóng nguyên ×3 lên 1920×1080 | ước chung của độ dài các đoạn cùng màu theo hàng (3, 6, 9, 12…) trên cả 12 ảnh |
| Số màu mỗi màn | 111–297 | đếm màu thật trên ảnh gốc |
| Số màu mỗi chân dung | 26–30 | như trên, ảnh chân dung press kit (×3) |
| Ô tranh lá ở màn xem chi tiết | khoảng **165×265 pixel logic** (lá khoảng 172×314) | cắt màn 8, thu về ×1 |
| Mặt sau lá (ảnh press kit) | 174×312, 4 màu | ảnh gốc |
| GIF dựng bộ bài | 285 khung, 40 ms/khung (25 hình/giây), 11,4 giây | đọc metadata |

Kết luận quan trọng nhất: **cảnh của họ cùng độ phân giải logic với cảnh của ta** (khung chuẩn 640×360 trong `src/components/scene/`). Độ giàu chi tiết của họ ở cảnh không đến từ nhiều pixel hơn mà từ cách đặt pixel. Riêng **lá bài** thì khác: ô tranh lá của họ ở màn chi tiết lớn gấp khoảng 1,9 lần ô tranh 89×156 của ta, vì lá là vật chính của trò chơi và được vẽ cho cỡ xem lớn.

## 2. Dựng pixel (A)

- **Cụm pixel:** mảng lớn phẳng, chuyển tông bằng bậc rõ ràng (2–4 tông mỗi chất liệu), gần như không dither trong nhân vật; dither chỉ dùng cho bầu trời đêm và vài vùng vải.
- **Cạnh cứng, không khử răng cưa mềm:** đường cong dựng bằng bậc 1-2-3 px đều; khử răng cưa nếu có thì là 1 pixel tông giữa, đặt tay.
- **Viền:** không có viền đen bao quanh mọi thứ. Viền là tông tối nhất của chính chất liệu (sel-out); chỉ bóng ngoài cùng của nhân vật trên nền sáng mới tối hẳn. Trên nền tối, nhân vật tách ra bằng **viền sáng** (rim) chứ không bằng viền đen.
- **Đổ bóng:** theo khối lớn (khối áo, khối tóc), một hướng sáng nhất quán. Bóng đổ phẳng, không gradient.
- **Điểm sáng:** rất ít, 1–2 px, đặt ở kim loại, đá quý, mắt, mép tóc. Điểm sáng là thứ kéo mắt.
- **Chi tiết nhỏ:** trang sức, chuỗi hạt, hoa văn vải được vẽ bằng 1 px màu bão hoà trên nền tối hơn; chúng đọc được vì tương phản sắc độ chứ không vì kích thước.
- **Silhouette:** mọi nhân vật đọc được chỉ bằng bóng: mũ, sừng, tóc, đồ cầm tay to và có hình riêng.

## 3. Màu và ánh sáng (B)

- **Họ màu chủ:** mận đỏ và tím than (phòng, khung UI), đêm gần đen ngả tím (vũ trụ), vàng nghệ cho kim loại và phép, điểm nhấn xanh ngọc và hồng sen rất tiết chế.
- **Bóng ngả lạnh, sáng ngả ấm:** tông tối của đỏ đi về tím, tông sáng đi về cam vàng (hue shift), nên khối có thể tích mà không cần nhiều tông.
- **Độ bão hoà:** nền và mảng lớn bão hoà thấp đến vừa; độ bão hoà cao dành cho vật phát sáng và điểm nhấn. Không có mảng lớn nào vừa sáng vừa bão hoà.
- **Phát sáng:** nến, lửa, vết nứt vàng trên thân thể khổng lồ là **pixel màu sáng đặc**, không phải quầng mờ. Ánh sáng lan được diễn tả bằng một hai tông sáng hơn trên mặt phẳng kề bên.
- **Chiều sâu:** nền vũ trụ tối và ít chi tiết, phòng là khối sáng nhất màn, nhân vật hội thoại chiếm nửa màn với độ chi tiết cao nhất. Mắt đi từ chi tiết cao (gần) sang thấp (xa).

## 4. Lá bài (C)

- **Tranh tràn gần hết lá:** ô tranh chiếm khoảng 85% diện tích; khung là một viền tối mảnh, đều, góc bo bậc pixel.
- **Số La Mã nằm trong một vấu tối ở giữa mép trên**, như một phần của khung; tên lá ở một dải tối dưới tranh, chữ pixel có chân, in hoa.
- **Trang trí tối thiểu trên khung,** để tranh nói. Mặt sau lá thì ngược lại: hoa văn vàng đối xứng dày trên nền tối.
- **Bố cục tranh:** một nhân vật hoặc biểu tượng lớn ở giữa; nền một hai mảng màu phẳng (trời, đất) khác hẳn sắc nhân vật; các biểu tượng phụ (kiếm, chim) đặt quanh để dẫn mắt. Mỗi lá có một cặp màu chủ riêng nên cả bộ nhìn đa dạng.
- **Lá là một vật được làm ra:** trong game, khách dựng lá từ các mảnh, nên mỗi mảnh có viền sạch và đọc được tách riêng.

So với lá của ta: khung kem viền vàng dày và dải tên kem chiếm khoảng 20% chiều cao; tranh 89×156 hiển thị nhỏ. Hướng nâng cấp đúng tinh thần (không chép khung của họ): **tranh chiếm nhiều diện tích hơn, khung mảnh hơn, số La Mã gắn vào khung**, giữ bảng màu và chất liệu của ta (vàng nến, mực, kem giấy).

## 5. Nhân vật và cảnh (D)

- **Chân dung hội thoại** cao gần cả màn, cắt ngang ngực, nhìn thẳng; chi tiết dồn vào mặt, tay và đồ đeo; áo là khối lớn đơn giản.
- **Mặt có biểu cảm** (mắt, lông mày, miệng 2–4 px), đổi biểu cảm theo câu thoại (bộ press kit có `abramar`, `abramar_laugh`, `abramar_smile`).
- **Cảnh kể chuyện bằng đồ vật:** kệ lọ, nồi, đồng hồ quả lắc, rèm, nến, cây treo; mỗi đồ vật là một khối nhỏ có 2–3 tông, đọc được dù chỉ 6–10 px.
- **Lớp nền:** vũ trụ (tĩnh, sao 1 px và vài sao chữ thập), khối nhà (chi tiết vừa), nhân vật (chi tiết cao); hội thoại mở thành một khung cửa sổ riêng.

Điều chuyển được sang kiến trúc của ta: cảnh 3D HD-2D đã có lớp, ánh sáng và bloom; cái thiếu là **mật độ đồ vật kể chuyện trong phòng của Nguyệt**, **biểu cảm** (Nguyệt hiện chỉ có mắt trăng khuyết đổi màu) và **viền sáng tách nhân vật khỏi nền tối** thay cho viền mực.

## 6. Chuyển động và hiệu ứng (E)

Từ GIF dựng bộ bài (11,4 giây):
1. Lá nền tối có khoét tranh, khách đặt từng mảnh hình (nhân vật, biểu tượng) lên; mảnh mới hiện tức thì, không mờ dần.
2. Đổi màu nền tranh là đổi cả mảng một lần.
3. Bấm hoàn tất: lá úp sang mặt sau (hoa văn vàng) rồi lật về mặt trước có số La Mã và tên. Nhịp ngắn, rõ, không rung lắc.
4. Hiệu ứng tối giản: không có hạt bay khắp màn, không bloom mạnh; ánh sáng nằm trong tranh.

Nguyên tắc rút ra cho ta: **chuyển động có mục đích, ngắn, theo bậc**; hiệu ứng phát sáng nên là pixel sáng trong tranh hơn là quầng mờ phủ ngoài; một khoảnh khắc lật lá được dàn dựng kỹ đáng giá hơn nhiều hạt nhỏ liên tục.

## 7. Thí nghiệm độ phân giải lá bài

Chi tiết và ảnh ở `rendering_architecture.md` mục 3 và `docs/visual/proto/`. Tóm tắt: cùng một quy trình, ba cỡ ô tranh 89×156, 178×312, 356×624, đặt trong khung thật, chụp ở desktop DPR 1 và 2, điện thoại 390 và 360 ở DPR 3, trình duyệt 125%.
- **178×312** là cỡ đáng giá: hơn hẳn 89×156 trên điện thoại DPR 3 và ở cỡ phóng to; vẫn là pixel art.
- **356×624** không hơn 178×312 ở cỡ bàn, mất chất pixel ở cỡ phóng to, nặng gấp 3.
- **Tranh vẽ tay hiện tại ở 89×156 giàu hơn cả ba bản dựng từ scan.** Chất lượng đến từ tay vẽ (cụm, khối, chất liệu), độ phân giải chỉ mở thêm chỗ cho tay vẽ.
