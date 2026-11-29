# Kiến trúc hiển thị: hiện trạng, thí nghiệm độ phân giải, hướng chọn

Ngày 2026-11-28.

## 1. Hiện trạng

### Cảnh 3D (three.js qua R3F, `src/components/scene/`)
| Thứ | Giá trị |
|---|---|
| Khung chuẩn | 640×360 pixel logic; 1 pixel ảnh = 0,01 đơn vị thế giới; sprite đặt bằng `at={{x, bottom}}` (`PixelSprite`) |
| Độ phân giải canvas | `targetDpr`: chiều cao nội bộ 720 px (đồ họa cao) hoặc 420 px (nhẹ), không vượt `devicePixelRatio`, không dưới 0,35 |
| Ví dụ thực tế | desktop 1440×810: DPR canvas 0,89, tức 1280×720 (một pixel logic khoảng 2 pixel canvas); điện thoại 390×844 DPR 3: 0,85, tức 333×720 |
| Phóng lên màn | CSS `image-rendering: pixelated`; texture `NearestFilter` |
| Hậu kỳ | mức cao: Bloom (mipmapBlur, ngưỡng 0,82) + HueSaturation + Vignette; mức nhẹ: chỉ Vignette |
| Nhịp vẽ | `FrameCap`: tối đa 60 khung/giây (30 ở mức nhẹ); `FpsProbe` tự hạ đồ họa khi dưới 38 khung/giây |
| Ánh sáng, phát sáng | lớp sprite cộng sáng (`mode="glow"`, màu và độ mạnh theo cảm xúc `EYE_GLOW`), ánh nến chập chờn, bloom |
| Hạt | đom đóm 3D (`Fireflies.tsx`); sương rút lá và phép của tay là canvas DOM ô 3 px (`Mist.tsx`, `arm-magic`) |

### Asset pixel (`art/`, Python + Pillow, một ít Aseprite)
| Thứ | Cỡ | Màu |
|---|---|---|
| Bảng màu chung | khoảng 43 màu (`art/common.py`), viền mực `#160c1c`, dither Bayer 4×4 | |
| Nguyệt | 160×176, hai lớp, 11 khung + 3 lớp phát sáng | dựng bằng code (`art/characters.py`) |
| Bấc | 40×44, 4 khung | |
| Chân dung hộp thoại | 48×48 cắt từ sprite Nguyệt, hiện 72–96 px CSS | |
| Tay chỉ | 120×120 vẽ Aseprite, 4 khung (`art/aseprite/nguyet_hand.aseprite`) | |
| Phòng, rừng, bàn | khung 640×360 ở nhiều lớp parallax | |

### Lá bài (DOM, `TarotCard.tsx`)
| Thứ | Giá trị |
|---|---|
| Lá | 97×181 pixel; khung `card_frame.png` (mực, vàng, kem, vàng sẫm), dải tên kem hàng 162–176 do DOM viết bằng VT323 |
| Tranh | 89×156 tại (4, 4), bộ `art/aseprite/new_cards` (chủ dự án), 67 màu mỗi lá |
| Xuất bản | phóng sẵn ×4 bằng nearest (tranh 356×624, lá 388×724), CSS `image-rendering: auto` để thu nhỏ mượt: pixel đều ở mọi cỡ |
| Cỡ hiện | bàn 72–136 px (màn lớn tới 176–228), dải bài 54–88, phóng to và trang một lá 180–300 |
| Lật lá | CSS 3D (`rotateY`), không dùng `filter` trên phần tử có transform 3D |

### Chữ
VT323 (tiêu đề, nút, nhãn) và Be Vietnam Pro (đoạn văn), nạp qua `next/font`.

### Hiệu năng đã đo (từ các đợt trước)
Trang chủ 806 KB, LCP 1,6 giây; dựng cảnh có hai tác vụ dài khoảng 550 ms trên máy chậm 4 lần (đánh giá chunk three.js và biên dịch shader); điện thoại chậm 4 lần sau khi giới hạn khung tốn 165–257 ms JS mỗi giây.

## 2. So với tham chiếu
Cảnh của The Cosmic Wheel Sisterhood dùng đúng 640×360 phóng nguyên ×3. **Không có lý do tăng độ phân giải logic của cảnh**: chỗ thiếu là tay vẽ và mật độ đồ vật, không phải số pixel. Lá bài thì khác: ô tranh của họ ở màn chi tiết khoảng 165×265.

## 3. Thí nghiệm: ba độ phân giải cho cùng một lá

**Cách làm** (`art/proto_resolution.py`): The Magician, nguồn scan Waite–Smith 1909 (public domain). Một quy trình cố định cho cả ba cỡ:
1. tách nét mực ở độ phân giải gốc;
2. thu màu theo khối, bỏ pixel nét;
3. lượng tử k-means không dither (22 / 28 / 36 màu);
4. dọn pixel lẻ;
5. đổi viền đen cạnh mảng sáng thành sắc tối của mảng ấy.

Cả ba xuất ra 356×624 (nearest ×4 / ×2 / ×1) để đi qua đúng đường hiển thị hiện nay, đặt trong khung lá thật. Tranh vẽ tay hiện tại đặt cạnh làm mốc.

Chụp ở 5 chế độ: desktop 1440 DPR 1 và DPR 2, điện thoại 390 và 360 DPR 3, trình duyệt phóng 125%; ba cỡ lá: 84 px (bàn điện thoại), 136 px (bàn desktop), 300 px (phóng to). Ảnh ở `docs/visual/proto/`.

| | R1 89×156 | R2 178×312 | R3 356×624 |
|---|---|---|---|
| Ảnh xuất bản / lá | 14 KB | 48 KB | 144 KB |
| Cả bộ 78 lá (ước) | khoảng 1,1 MB | khoảng 3,7 MB | khoảng 11 MB |
| Giải mã (trung vị 5 lần, desktop) | 1,2 ms | 1,7 ms | 4,7 ms |
| Bàn desktop 136 px, DPR 1 | đọc được hình; mặt, tay thành khối | gần như R1 (pixel tranh nhỏ hơn pixel màn) | như R2 |
| Bàn điện thoại 84 px, DPR 3 | mặt và tay thành khối | **rõ mặt, tay, đồ trên bàn** | không khác R2 bằng mắt |
| Phóng to 300 px, DPR 2 | khối thô | **vẫn là pixel art, chi tiết đủ** | thành tranh mịn, mất chất pixel |
| Khớp mật độ với khung 97×181 hiện tại | khớp (cùng lưới ×4) | lệch: khung ×4, tranh ×2 | lệch nặng |

Quan sát quan trọng ngoài độ phân giải: **tranh vẽ tay hiện tại ở 89×156 giàu hơn cả ba bản dựng từ scan** ở mọi chế độ chụp. Quy trình tự động cho ra hình "scan vỡ hạt": trời loang, vùng hoa lá rối, mảng không có khối. Quy trình chỉ đáng làm lớp lót bố cục, không làm bản cuối.

## 4. Hướng chọn

1. **Cảnh: giữ 640×360 và cách phóng hiện tại.** Đầu tư vào tay vẽ: đồ vật kể chuyện trong phòng, viền sáng tách nhân vật khỏi nền tối, bóng ngả lạnh và sáng ngả ấm. Không đổi `targetDpr` (mức cao đã là 720 px, tức ×2 logic).
2. **Lá bài: tranh 178×312 (×2 hiện tại), vẽ tay, khung vẽ lại cùng mật độ.**
   - Lá mới 194×362, tranh 178×312. Khung mảnh hơn để tranh chiếm nhiều diện tích hơn; có thể đổi tỉ lệ ô tranh nếu khung mảnh đi, cần thử.
   - Xuất ×2 ra đúng 388×724 như hiện nay, nên CSS, `TarotCard` và mọi chỗ dùng lá giữ nguyên. Một pixel khung bằng một pixel tranh.
   - Lý do:
     - cỡ duy nhất hơn hẳn trên điện thoại DPR 3 (phần lớn khách) và ở cỡ phóng to, mà vẫn là pixel art;
     - nặng hơn chấp nhận được (cả bộ khoảng 3,7 MB, tải dần khi lá được lật; trang Bộ bài đã tải lười);
     - không cần đổi kiến trúc hiển thị.
   - Nguồn tranh: **vẽ tay trên lớp lót**. Lớp lót là tranh hiện tại phóng Scale2x (giữ bố cục cậu đã duyệt) hoặc bản dựng từ scan. Tay vẽ làm lại khối, cụm, chất liệu ở mật độ mới. Không dùng bản dựng tự động làm bản cuối.
3. **Chân dung hộp thoại: vẽ riêng ở 96×96** thay vì cắt 48×48 từ sprite. Hộp thoại hiện chân dung 72–96 px CSS, nhân DPR 2–3, nên cùng lý do như lá. Có thể thêm biểu cảm.
4. **Không làm:**
   - không tăng độ phân giải logic của cảnh;
   - không dùng tranh 356×624 (R3);
   - không thêm bloom hay quầng mờ để "làm giàu". Phát sáng nên là pixel sáng trong tranh, như tham chiếu.
