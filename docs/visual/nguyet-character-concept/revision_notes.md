# Revision Notes — Nguyệt High-Detail Pixel Art Concept ("Less AI, More Mystery")

> **Trạng thái:** Chỉ xuất concept mới để duyệt trong [`docs/visual/nguyet-character-concept/`](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/). Toàn bộ asset và code production hiện tại được giữ nguyên tuyệt đối.

---

## 1. Hình ảnh duyệt concept (Approval Visuals)

- **Bảng tổng hợp đầy đủ (3200×2100 px):** [nguyet_revised_sheet.png](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/nguyet_revised_sheet.png)
- **Biến thể A — Quiet Observer (4× Nearest-Neighbor, 800×960):** [nguyet_variant_A_quiet_observer.png](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/nguyet_variant_A_quiet_observer.png)
- **Biến thể B — Knowing Smile (4× Nearest-Neighbor, 800×960):** [nguyet_variant_B_knowing_smile.png](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/nguyet_variant_B_knowing_smile.png)
- **Biến thể C — Moonlit Oracle (4× Nearest-Neighbor, 800×960):** [nguyet_variant_C_moonlit_oracle.png](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/nguyet_variant_C_moonlit_oracle.png)

*(Kèm 3 tài liệu nghiên cứu gốc *The Cosmic Wheel Sisterhood*: [reference_inventory.md](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/reference_inventory.md), [reference_visual_analysis.md](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/reference_visual_analysis.md), [pixel_art_style_guide.md](file:///E:/Web/tarot/docs/visual/nguyet-character-concept/pixel_art_style_guide.md).)*

---

## 2. Cách xử lý dứt điểm cảm giác "AI digital painting + pixel filter"

| Vấn đề của bản trước (AI raster) | Cách giải quyết trong bản Revised (True Pixel Art) |
|---|---|
| Da có 6–7 dải gradient airbrush chuyển bậc quanh má/trán | **Vẽ lại hoàn toàn trên lưới logic `200×240 px`** với đúng **4 màu da có cấu trúc mảng rõ ràng** (`#E2C4B3` → `#CA9F92` → `#A4757B` → `#764F5E`), tuyệt đối không dùng airbrush hay dithering nhiễu. |
| Mắt bị nhiễu anti-aliasing mờ, hai mắt không đồng nhất | Đặt tay từng pixel cho **cụm mắt `14×7 logical px`**: đường mí trên tím-đen sắc nét (`#1C1423`), phấn mắt mận trầm (`#6E3F54`), tròng trắng xám-lạnh (`#CBD0DC`), mống mắt xanh lục lam phát sáng (`#3A7D7D` + `#90D4CC`) và 1 điểm catchlight 1×1 có chủ đích. |
| Tóc, vải len, nhung và kim loại xử lý bóng giống nhau | Tách rõ **7 dải chất liệu trong đúng 24 màu** (không đen `#000000`, không trắng `#FFFFFF`): vải len xanh tím mờ có bậc sáng tối sát nhau, lót bạc ánh trăng dịu, nhung mận sâu có đường cắt cúp sạch, và **vàng cổ (`#876335 / #C8A05B / #ECD296`)** có bước nhảy sáng sắc cạnh tạo độ ánh kim. |
| Chi tiết hoa văn thêu ngẫu nhiên kiểu AI trên áo | Loại bỏ toàn bộ hoa văn rối; giữ đường cắt cúp thân áo sạch sẽ, viền cổ chữ V vàng cổ mảnh và 2 chấm kim cương dọc đường giữa tinh giản. |

---

## 3. Nâng cấp thần thái, ánh sáng & chi tiết biểu tượng

- **Mũ trùm sâu và silhouette đặc trưng hơn:** Thu gọn dáng mũ bớt phồng tròn, tạo chóp mũ gập mềm buông sâu hơn xuống gần hàng chân mày, kết hợp lớp lót bạc-sương phản sáng bên trái và hốc mũ tím-chàm sâu (`#1E1B31`) phía sau cổ để gương mặt bật khối tự nhiên.
- **Ánh sáng Chiaroscuro có định hướng (không chỉ làm tối toàn bộ nhân vật):** Nguồn sáng trăng dịu từ trên-trái chiếu rõ gò má trái, sống mũi, viền lót bạc và khóa trâm vàng cổ; trong khi bóng mũ đổ chéo sang nửa mặt phải bằng tông **tím-hồng bụi hue-shifted (`#A4757B` / `#764F5E`)** giữ da có sức sống và chiều sâu.
- **Tóc buông lệch nhiều lớp:** Dựng bằng 4 dải ruy-băng chữ S xếp chồng rõ hướng trọng lực sang vai trái nhân vật (phải khung hình), kèm 2 lọn tóc mái buông xéo phá khối trán và vài sợi mảnh tự nhiên ôm gò má.
- **Chi tiết Tarot & thiên văn tiết chế:** Khóa trâm vòng kinh tuyến / trăng khuyết vàng cổ nối dây mảnh ngang xương đòn, 3 mũi chỉ vàng cổ nhỏ dọc nếp gập trong mũ, nhẫn vàng mảnh và một lá bài Tarot tối giản viền vàng cổ đặt nhẹ giữa hai bàn tay — gợi thế giới Tarot mà không nhồi nhét sao trăng.

---

## 4. So sánh 3 biến thể biểu cảm (Nhất quán 100% cấu trúc)

| Biến thể | Thần thái & Kỹ thuật pixel khác biệt | Phù hợp nhất khi |
|---|---|---|
| **A. Quiet Observer** | Đồng tử dịch nhẹ 1px tạo ánh nhìn quan sát nghiêng tinh tế, chân mày hơi bất đối xứng đầy trí tuệ, môi khép điềm tĩnh khó đoán. | Chân dung mặc định (Neutral / Idle) khi mới gặp hoặc đang lắng nghe câu hỏi của người chơi. |
| **B. Knowing Smile** | Khóe môi phải hơi nhếch cong mềm mại (không cười rộng thân thiện quá mức), mí dưới nâng nhẹ 1px tạo nét hóm hỉnh như đã biết trước bí mật. | Khi Nguyệt đưa ra lời bình sắc sảo, trêu nhẹ hoặc lật lá bài trúng tim đen. |
| **C. Moonlit Oracle** | Bóng mũ đổ sâu chéo qua cả vùng chân mày, sống mũi và nửa mặt phải; viền sáng trăng trên gò má trái, lót mũ bạc và ánh xanh lục lam trong mắt sáng sâu hơn với mí trên hơi trễ trầm tĩnh. | Khoảnh khắc rút bài quan trọng, tiên tri hoặc tiết lộ chiều sâu huyền bí của thế giới Tarot. |

---

## 5. Đề xuất duyệt

Khuyến nghị duyệt **bộ thiết kế và phong cách pixel art này làm chuẩn thị giác mới**, với **A. Quiet Observer** làm biểu cảm nền (base portrait) và **B. Knowing Smile** + **C. Moonlit Oracle** làm hai trạng thái chuyển cảm xúc chủ đạo trong đối thoại đọc bài.
