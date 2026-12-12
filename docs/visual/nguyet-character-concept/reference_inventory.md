# Reference Inventory — *The Cosmic Wheel Sisterhood* (TCWS)

> **Cam kết nguồn tư liệu (Source Integrity Certification):**
> Toàn bộ quá trình khảo sát, đo đạc pixel và phân tích thị giác trong tài liệu này được thực hiện **100% trực tiếp từ tư liệu gốc của *The Cosmic Wheel Sisterhood*** trong thư mục [`E:\Web\tarot\reference\reference_2`](file:///E:/Web/tarot/reference/reference_2).
> **Không có bất kỳ file hình ảnh, sprite, portrait, concept, phác thảo, prompt hay tài liệu art direction cũ nào của nhân vật Nguyệt được mở, đọc hoặc sử dụng** trong suốt quá trình nghiên cứu và thiết kế. Tài liệu phân tích có sẵn trong `reference_1` cũng không được dùng làm nguồn thay thế cho quan sát trực tiếp.

---

## 1. Tổng quan kho tư liệu gốc đã khảo sát

| Nhóm tư liệu | Đường dẫn gốc | Số lượng file | Định dạng & Kích thước | Vai trò nghiên cứu |
|---|---|---|---|---|
| **Character Portraits (In-frame)** | `reference_2/Creator & Thumbnail Assets/tcws_portraits_*.png` | 18 ảnh | `1086×1080` RGB (3× của logical `362×360`) | Nghiên cứu cấu trúc khuôn mặt, mắt/mũi/môi, tóc, mũ trùm, bố cục đối thoại và giới hạn bảng màu |
| **Character Cutouts & Props** | `reference_2/Creator & Thumbnail Assets/tcws_*.png`, `cwof_card_back.png` | 12 ảnh | RGBA, scale 3× (trừ card back `174×312`) | Đo chính xác số màu thuần nhân vật (không nền), silhouette, tỷ lệ bán thân & toàn thân |
| **Gameplay Screenshots** | `reference_2/Screens/tcws_screenshots01..12.png` | 12 ảnh | `1920×1080` RGB (3× của logical `640×360`) | Nghiên cứu tính nhất quán portrait ↔ full-body ↔ isometric sprite, ánh sáng phòng, UI & lá bài Tarot |
| **Official Gameplay GIFs** | `reference_2/GIFs/tcws-*.gif` | 3 GIF (757 frames) | `600×338` indexed | Trích xuất biến đổi biểu cảm khuôn mặt (cười, buồn/lo, nói chuyện) & chuyển động |
| **Official Trailers (Video)** | `reference_2/Video/**` | 8 video `.mp4` | 1080p HD | Trích xuất frame nhóm nhân vật đứng toàn thân (greenhouse), các góc biểu cảm & hệ thống đọc bài |
| **Key Art (Illustration)** | `reference_2/Key Art/CosmicWheelFinal.png`, `TCWS_KeyArt_Logo.png` | 2 PNG (+ 2 PSD) | `7680×4320` RGBA | Đối chiếu art direction giữa tranh minh họa nét mảnh (key art) và chuyển dịch sang pixel art in-game |
| **Logos & Audio** | `reference_2/Logos/`, `reference_2/Music/` | 10 logo + 6 MP3 | PNG/AI/MP3 | Chỉ kiểm kê, không dùng làm trọng tâm character design |

---

## 2. Kiểm kê chi tiết Character Portraits (18 nhân vật — Logical `362×360`, Scale `3×`)

Tất cả 18 chân dung đối thoại đều được xuất ở đúng `1086×1080` (`3×` nearest-neighbor từ canvas gốc `362×360`), dùng chung khung cửa sổ đêm sao (`#1E1921`), rèm rượu vang (`#974253` / `#7D324B`) và bàn gỗ/khăn trải bàn tím đậm (`#522941`):

| File | Logical Size | Tổng số màu (gồm nền) | Điểm học thuật nổi bật đã trực tiếp quan sát |
|---|---:|---:|---|
| [tcws_portraits_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_fortuna.png) | `362×360` | 26 | Chuẩn mực tối giản màu (nhân vật thuần chỉ 14 màu), tóc tầng hình học, mắt trầm tĩnh có phấn mắt tím xám, tàn nhang 1px, bàn tay đan khéo |
| [tcws_portraits_dahlia.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_dahlia.png) | `362×360` | 35 | Da nâu trầm hue-shift sang tím mận ở bóng tối, tóc bện cuộn khối lớn, hình xăm nét mảnh đồng tông da tối, mắt đỏ tạo focal point mạnh |
| [tcws_portraits_jasmine.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_jasmine.png) | `362×360` | 64 | Tóc xoăn bông xù theo từng cụm mây lớn (không vẽ từng sợi), kính cận không che mắt, bảng màu ấm vàng-ôliu thân thiện |
| [tcws_portraits_thea.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_thea.png) | `362×360` | 32 | Trang phục có cấu trúc vai/cổ cao, găng tay cầm bút lông, biểu cảm cười rạng rỡ với khối môi sáng mềm |
| [tcws_portraits_patrice.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_patrice.png) | `362×360` | 35 | **Mẫu mực góc 3/4**: sống mũi và gò má được điêu khắc bằng mảng bóng không viền đen, tóc bạc dài chia dải ruy-băng, nếp nhăn tuổi tác tinh tế |
| [tcws_portraits_zira.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_zira.png) | `362×360` | 41 | Trang phục cổ cao đối xứng màu xanh lục trầm, phụ kiện khuyên kim loại mảnh đọc rõ ở độ phân giải pixel, bán mặt nạ ánh tím |
| [tcws_portraits_junreisha.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_junreisha.png) | `362×360` | 33 | **Tham chiếu mũ trùm đầu #1**: mũ trùm vải nâu xám ôm đầu dùng 3 cấp độ sáng tối (vành sáng → nếp gấp giữa → hốc bóng sâu) hoàn toàn không viền đen |
| [tcws_portraits_wunn.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_wunn.png) | `362×360` | 39 | **Tham chiếu mũ trùm đầu #2**: mũ trùm sâu tối màu với đường viền lượn sóng mềm, hốc cổ tối tuyệt đối giúp khuôn mặt sáng bật lên rõ nét |
| [tcws_portraits_aedana.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_aedana.png) | `362×360` | 28 | Áo choàng trùm đầu rũ nhiều tầng, dây chuyền vàng rải hạt 1–2px tạo độ tinh xảo mà không gây rối |
| [tcws_portraits_yuenia.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_yuenia.png) | `362×360` | 39 | Họa tiết hoa văn trên khăn choàng chàm vẽ bằng cụm chấm 1–3px đồng tông (motif texture thay cho dithering) |
| [tcws_portraits_louise.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_louise.png) | `362×360` | 44 | Đa dạng hình thể, họa tiết lưới 1px, mắt trễ mí mang cảm xúc u uất/lo âu rất rõ |
| [tcws_portraits_kurielle.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_kurielle.png) | `362×360` | 33 | Kết hợp áo khoác hiện đại + phụ kiện phù thủy tự nhiên, bím tóc lệch một bên tạo bất đối xứng |
| [tcws_portraits_menaka.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_menaka.png) | `362×360` | 48 | Áo choàng quàng chéo màu đất ấm, kính màu nửa trong suốt, biểu cảm nháy mắt tinh nghịch |
| [tcws_portraits_grethe.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_grethe.png) | `362×360` | 53 | Trang phục vest sắc nét, tương phản nửa mặt người / nửa mặt bóng đêm |
| [tcws_portraits_rangimarie.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_rangimarie.png) | `362×360` | 42 | Tư thế bàn tay tinh tế, độ bóng chất liệu da thuộc/vải bóng bằng highlight sắc cạnh |
| [tcws_portraits_cupressa.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_cupressa.png) | `362×360` | 17 | Tối giản 17 màu nhưng vẫn khắc họa vân gỗ & hoa xanh 1–2px cực kỳ giàu chất liệu |
| [tcws_portraits_peppermancer.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_peppermancer.png) | `362×360` | 56 | Tóc xoăn ngắn chia cụm rõ, phấn mắt đỏ đất, chất liệu thủy tinh chai lọ với đường highlight trắng xám sắc |
| [tcws_portraits_abramar.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_abramar.png) | `362×360` | 10 | Chỉ 10 màu cho toàn cảnh Behemoth — chứng minh sức mạnh của value hierarchy và đường gân vàng accent |

---

## 3. Kiểm kê Character Cutouts & Gameplay Screenshots

| File | Kích thước gốc | Logical Size | Màu thuần | Ghi chú khảo sát |
|---|---:|---:|---:|---|
| [tcws_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_fortuna.png) | `867×987` | `289×329` | **14** | Cutout chuẩn của nhân vật chính — bằng chứng cốt lõi cho kỹ thuật tiết kiệm màu & lineless silhouette |
| [tcws_fortuna_window.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_fortuna_window.png) | `672×897` | `224×299` | **17** | Toàn thân ngồi nghiêng profile — cho thấy cấu trúc chân, quần ôm gấu tua, giày thể thao tím & tỷ lệ người lớn |
| [tcws_dahlia.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_dahlia.png) | `726×1023` | `242×341` | **25** | Cutout bán thân đầy đủ cả phần búi tóc cài dao găm trên đỉnh |
| [tcws_thea.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_thea.png) | `804×888` | `268×296` | **20** | Cutout áo khoác cổ cao & quyển sổ — minh chứng chất liệu vải trắng xám hue-shift sang tím oải hương |
| [tcws_jasmine.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_jasmine.png) | `615×870` | `205×290` | **55** | Cutout tóc vàng lớn bất đối xứng & bình thủy tinh nhỏ trên cổ |
| [tcws_screenshots01..03.png](file:///E:/Web/tarot/reference/reference_2/Screens/tcws_screenshots02.png) | `1920×1080` | `640×360` | 163–188 | Chia đôi màn hình: phòng isometric bên trái + chân dung đối thoại bên phải; chứng minh cách biểu cảm thay đổi trực tiếp trên cùng base sprite |
| [tcws_screenshots05.png](file:///E:/Web/tarot/reference/reference_2/Screens/tcws_screenshots05.png) | `1920×1080` | `640×360` | — | Toàn thân Fortuna đứng giữa nghĩa địa dưới trăng — kiểm chứng tỷ lệ ~6.5 đầu người lớn & silhouette ở cỡ nhỏ |
| [tcws_screenshots06..09.png](file:///E:/Web/tarot/reference/reference_2/Screens/tcws_screenshots09.png) | `1920×1080` | `640×360` | 111–267 | Giao diện tạo bài và trải bài Tarot — chứng minh bảng màu tím mận nền UI giúp lá bài & nhân vật nổi bật |
| [tcws_screenshots12.png](file:///E:/Web/tarot/reference/reference_2/Screens/tcws_screenshots12.png) | `1920×1080` | `640×360` | 178 | Fortuna ngồi khoanh chân đọc sách — cầu nối trung cảnh giữa chân dung bán thân và sprite toàn thân |
| [CosmicWheelFinal.png](file:///E:/Web/tarot/reference/reference_2/Key%20Art/CosmicWheelFinal.png) | `7680×4320` | — | Key Art | Tranh minh họa gốc nét mảnh, ánh nến hồng ấm trên nền đêm xanh-tím — nguồn gốc bảng màu khí quyển của cả game |

---

## 4. Tư liệu trích xuất từ GIF & Video

Các frame đã được trích xuất vào thư mục làm việc tạm để phân tích trực tiếp biến đổi biểu cảm và tỷ lệ nhóm nhân vật:
- **`tcws-coven.gif`** (242 frames) & **`tcws-story.gif`** (230 frames): Trích xuất 11 frame, ghi nhận trực tiếp cách Dahlia chuyển từ ánh mắt sắc lạnh sang cười nhắm mắt hở răng (`#15`, `#65`), Jasmine thay đổi hướng nhìn & nét miệng (`#115`, `#165`), Louise chuyển sang biểu cảm lo âu (`#210`).
- **`The Cosmic Wheel Sisterhood - Meet the Coven Trailer - Unrated.mp4`**: Trích xuất 12 frame, ghi nhận trực tiếp cảnh toàn thân 3 nhân vật đứng cạnh nhau trong nhà kính (`coven_02`, `coven_03` — Jasmine, Fortuna, Dahlia với chiều cao và hình thể khác biệt rõ rệt), biểu cảm nhếch mép của Dahlia khi xem bài (`coven_06`), và dàn chân dung 8 nhân vật đặt cạnh nhau (`coven_12`).
