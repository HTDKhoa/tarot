# Art Bible: thế giới Nguyệt Tarot

Bản nháp 1, ngày 2026-11-28, kèm prototype B/C. Có hiệu lực khi chủ dự án duyệt prototype C. Kỹ thuật học từ tham chiếu ghi ở `style_reverse_engineering.md` (mã A1…E4); bản sắc là của Nguyệt Tarot.

## 1. Hướng nghệ thuật
**"Căn nhà gỗ của một người bạn thức khuya"**: ấm, ngăn nắp vừa đủ, có dấu vết người sống (tách trà nguội, sổ để mở, cành khô treo), ánh nến là trung tâm và ánh trăng là đối trọng. Bí ẩn đến từ bóng tối và vài vật lạ, không đến từ biểu tượng occult.

| Học từ tham chiếu (kỹ thuật) | Thuộc bản sắc Nguyệt Tarot |
|---|---|
| hue shift bóng tím/sáng cam, vùng nghỉ tối, pixel sáng đặc làm nguồn sáng, viền bằng tông của vật, mắt bằng mí trên, tóc khối + nét sợi, đồ vật 2–3 tông + 1 pixel sáng + bóng tiếp xúc | Nguyệt (mũ trùm thêu sao, mắt trăng khuyết, cú Bấc), nhà gỗ trong rừng, bảng màu đêm navy / mận / vàng nến, đồ vật: ấm trà, sổ của Bấc, bản đồ sao, đèn lồng, bùa gió, quả cầu, nến; chữ VT323 + Be Vietnam Pro; lá Waite–Smith |

Không dùng: phòng đỏ mận toàn khối, vũ trụ bao quanh nhà, khung hội thoại và khung lá kiểu của tham chiếu, nhân vật hay đồ vật đặc trưng của game ấy.

## 2. Mật độ pixel theo loại asset
| Asset | Độ phân giải logic | Ghi chú |
|---|---|---|
| Cảnh (rừng, phòng) | khung 640×360, 1 px ảnh = 0,01 đơn vị | giống tham chiếu; không tăng |
| Nhân vật trong cảnh (Nguyệt) | 160×176, mặt khoảng 24 px | cùng mật độ với phòng (không nhân đôi) để pixel đều trong một khung hình |
| Đồ vật | cùng mật độ với phòng | mỗi đồ vật 6–40 px |
| Ô chân dung (DOM) | đề xuất 96×96 vẽ riêng (giai đoạn sau) | hiển thị 72–96 px CSS × DPR 2–3 |
| Lá bài | **giữ nguyên** 97×181 / 89×156 | ngoài phạm vi đợt này |

## 3. Bảng màu (bổ sung cho `art/common.py`)
Mỗi dải 4–7 tông, tối xoay về tím đỏ, sáng xoay về cam (vật ấm) hoặc lam nhạt (vật lạnh).

| Dải | Tông (tối → sáng) | Dùng cho |
|---|---|---|
| Gỗ ấm `wd` | `#1c1220 #2b1b26 #3f2629 #573629 #74492f #96653b #bf8c4f` | tường, kệ, bàn, khung |
| Ánh nến `lt` | `#d99a52 #f0c57d #fff0c8` | vùng sáng nến vẽ sẵn, lửa |
| Trăng `mn` | `#121730 #1c2547 #2e3d70 #52669f #93a7d8 #dde6ff` | trời, kính cửa, viền sáng lạnh |
| Mận `pl` | `#1b0f22 #2c1734 #45224c #642f60 #8a4478` | rèm, vải, lòng mũ |
| Giấy `pp` | `#6d5546 #a08463 #cfb488 #efe0b9` | sách, bản đồ, giấy |
| Lá cây `lf` | `#132019 #1e3527 #2d5236 #4a7a47 #7faa62` | cây, cành khô (dùng hai tông đầu) |
| Thủy tinh `gl` | `#163a3d #23605c #3f9688 #8fdccb` | lọ, chai (màu nhấn lạnh) |
| Đồng `br` | `#4b2a15 #7d4b1d #b07a2c #e0b04f #fbe7a1` | đèn lồng, chuông gió, khóa sách |
| Da Nguyệt `sk` | `#5c3238 #8d5250 #bd7c67 #e0a98a #f4d3b6` | mặt, tay |
| Tóc Nguyệt `hr` | `#3a3352 #615a83 #948fb8 #c9c6e2 #efedf9` | tóc bạc ánh tím |

Giữ nguyên các dải sẵn có: navy mũ trùm `n0–n4`, vàng `au0–au2`, mực `out`.

## 4. Cụm pixel
- Mảng nhỏ nhất của một tông: 2×2, trừ điểm sáng, nét sợi tóc, mắt và sao.
- Không có pixel lẻ khác màu nằm giữa bốn pixel cùng màu (trừ sao và điểm sáng).
- Đường chéo theo bậc 1:1 hoặc 2:1; đường cong theo bậc tăng/giảm đều (A5).
- Texture vật liệu bằng nét ngắn có hướng, không dither (A6). Dither Bayer chỉ cho trời và sương.

## 5. Viền và đổ bóng
- Mực `out` chỉ ở bóng ngoài của khối lớn (mũ trùm, đồ nội thất) và chỗ hai khối gặp nhau. Mặt, tay, tóc, đồ nhỏ: viền bằng tông tối nhất của chính vật (A1).
- Ánh sáng chính: nến trên bàn, góc dưới phải. Ánh phụ: trăng qua cửa sổ, trên trái.
- Mỗi khối: tông nền, tông bóng (xa nến), tông sáng (phía nến); vùng gần nến thêm tông `lt`.
- Bóng tiếp xúc 1 px dưới mọi đồ vật đặt trên mặt phẳng; bóng đổ của kệ lên tường 1–2 px.

## 6. Nhân vật
- **Nguyệt:**
  - **Silhouette:** mũ trùm có hai mỏm nhọn như tai mèo ở đỉnh (bản sắc mới), lọn tóc bạc thò ra hai bên, cú Bấc trên vai trái, hai tay đặt trên bàn.
  - **Mặt** (lộ ra dưới mũ):
    - mắt trái thường;
    - mắt phải nửa khuất sau mái, tròng hình trăng khuyết phát sáng;
    - mũi bằng tông bóng một bên;
    - miệng 3–4 px, môi một tông.
  - **Biểu cảm:** bình thường, mỉm cười, suy tư, ngạc nhiên. Đổi bằng lông mày, mí, miệng; không đổi hình đầu.
  - **Áo:** áo choàng navy thêu sao. Sao dày ở viền mũ, thưa dần xuống dưới (C4); viền vàng ở mép mũ và vai.
- **Bấc:** giữ thiết kế hiện tại, vẽ lại theo dải màu mới khi cần.
- Mọi nhân vật mới: tô đen phải nhận ra (C2), đồ đeo là chỗ đặt vàng sáng nhất (C3).

## 7. Môi trường
- **Bố cục phòng:** hai bên dày đồ, giữa sau lưng Nguyệt là vùng nghỉ (D3).
- **Lớp và z trong cảnh 3D:**
  - **hậu cảnh** (z −0,8): tường, cửa sổ, kệ;
  - **trung cảnh treo** (z −0,5): cành khô, đèn lồng, bùa gió; tạo thị sai khi lia;
  - **nhân vật** (z −0,01);
  - **tiền cảnh** (z 0,03–0,05): đồ trên mép bàn, ngoài vùng trải lá.
- **Đồ vật kể chuyện** (D1): mỗi khu một vật riêng của Nguyệt; không lặp một dáng quá hai lần trên cùng kệ.
- **Vật liệu:**
  - gỗ: vân nét ngắn theo hướng ván, mép ván sáng 1 px phía nến;
  - vải: nếp là dải tông, không vạch;
  - giấy: mép sáng, chữ là nét 1 px tông giấy tối;
  - kim loại: 3 tông + 1 điểm sáng trắng ấm;
  - thủy tinh: màu bên trong + mép sáng 1 px + pixel phản chiếu.

## 8. Ánh sáng
- Vùng sáng vẽ sẵn bằng tông (E1). Lớp `room_glow` chỉ chứa pixel sáng đặc (lửa, đèn lồng, mắt), để bloom làm quầng mỏng.
- Ánh trăng: kính cửa và bệ cửa tông `mn`, mép rèm gần cửa có viền `mn4`.
- Không gradient mềm, không blur trên pixel, không tăng bloom.

## 9. Chuyển động
- **Ngọn lửa:** 4 khung, 120 ms mỗi khung (giữ như hiện có).
- **Đèn lồng treo:** lắc 1 px, chu kỳ khoảng 4 giây.
- **Bùa gió:** đổi khung mỗi 2–3 giây.
- **Bụi trong vùng nến:** tối đa 10 hạt.
- **Nguyệt:**
  - thở (lớp trên lên 1 px);
  - chớp mắt mỗi 3–6 giây;
  - biểu cảm đổi theo tag cảm xúc (`warm`/`tease` thành mỉm cười, `think`/`solemn` thành suy tư, `surprise`/`reveal` thành ngạc nhiên, còn lại bình thường);
  - nói: miệng 3 khung.
- **Giảm chuyển động:** tắt lắc, tắt bụi, giữ chớp mắt và biểu cảm (không phải chuyển động trang trí).

## 10. Tránh
- nhồi đồ vật kín tường;
- mọi đồ vật cùng độ tương phản;
- viền đen quanh mọi thứ;
- dither trên vật liệu;
- pixel lẻ;
- gradient mềm, glow phủ rộng;
- biểu tượng occult nặng (đầu lâu, ngũ giác ngược);
- trộn mật độ pixel trong một khung (nhân vật ×2 trên phòng ×1);
- phóng to asset cũ thay cho vẽ lại.
