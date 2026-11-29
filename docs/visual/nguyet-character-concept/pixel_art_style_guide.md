# Pixel Art & Character Illustration Style Guide — Nguyệt Tarot World

> Bộ quy chuẩn kỹ thuật này chuyển hóa các nguyên tắc nghệ thuật rút ra từ nghiên cứu *The Cosmic Wheel Sisterhood* thành **luật thiết kế và chế tác nguyên bản** cho nhân vật Nguyệt trong thế giới Tarot riêng. Không sao chép bất kỳ nhân vật hay mô-típ đặc thù nào của game tham chiếu.

---

## 1. Quy chuẩn Độ phân giải & Mật độ Pixel (Logical Canvas & Density)

| Hạng mục | Logical Resolution khuyến nghị | Tỷ lệ xuất hiển thị | Ghi chú kỹ thuật |
|---|---|---|---|
| **Dialogue Portrait (Chính diện / 3/4)** | `200×230` đến `240×260` px | `3×` hoặc `4×` (`Nearest-Neighbor`) | Đủ độ sâu để điêu khắc mí mắt, gò má, sống mũi, nếp mũ trùm và chất liệu vải |
| **Full-Body Character Sheet** | `160×310` đến `180×330` px | `3×` hoặc `4×` (`Nearest-Neighbor`) | Tỷ lệ người lớn `6.5–7` đầu; thể hiện đầy đủ mũ trùm, tầng áo, dáng đứng, giày |
| **Expression Bust Cells** | `110×110` đến `130×130` px | `3×` (`Nearest-Neighbor`) | Cận vùng đầu + vai; đảm bảo thay đổi biểu cảm đọc rõ ở cỡ UI |
| **Magnified Craft Close-Ups** | Cắt trực tiếp từ bản logical gốc | `5×` đến `7×` (`Nearest-Neighbor`) | Kiểm chứng chất lượng pixel cluster thực tế, tuyệt đối không làm mờ bilinear |

**Luật lưới pixel (Pixel Grid Lock):**
- Toàn bộ nhân vật trong cùng một khung hình phải chia sẻ **một kích thước pixel logic duy nhất** (tuyệt đối không trộn "mixels" — pixel to nhỏ lẫn lộn).
- Mọi thao tác phóng to đều bắt buộc dùng **`Nearest-Neighbor`** nguyên số (`2×, 3×, 4×, 5×, 6×`).

---

## 2. Quy chuẩn Tỷ lệ & Giải phẫu Nhân vật (Proportions & Anatomy)

1. **Tỷ lệ trưởng thành (Adult Semi-Realistic):**
   - Toàn thân: **6.5 – 7 đầu** chiều cao. Vai rộng khoảng **2.3 – 2.6×** bề rộng khuôn mặt.
   - Khuôn mặt trong portrait chiếm khoảng **`45–56 logical px`** chiều ngang, **`54–66 logical px`** chiều dọc.
2. **Cấu trúc đôi mắt (Focal Anchor):**
   - Chiều ngang mỗi mắt: `11–14 logical px`, cao `5–7 logical px`.
   - **Mí trên** đậm, có đường cong dứt khoát (`1.5–2 px` độ dày) mang tính cách nhân vật.
   - **Mí dưới** mềm hoặc mở, chỉ gợi bằng 1 bậc bóng da; **không bao viền đen kín mắt**.
   - Luôn có **mảng mí trên / phấn mắt** (`1–2 px` trên đường mí) để tạo hốc mắt sâu.
   - Tròng trắng dùng xám-lạnh hoặc kem-xám nhẹ (L ≈ `72–82%`), **không dùng `#FFFFFF`**.
   - Điểm bắt sáng (catchlight): tối đa `1×1` hoặc `1×2 px`, đặt đồng nhất theo hướng sáng chính.
3. **Mũi & Môi:**
   - **Mũi:** Không vẽ nét viền sống mũi. Dùng cụm bóng trăng khuyết `3–4 px` dưới chóp mũi + vệt bóng nhẹ dọc một bên sống mũi (đặc biệt ở góc 3/4).
   - **Môi:** Dùng mảng sắc độ (môi trên tối hơn da 1–2 bậc, môi dưới có điểm sáng + bóng đổ nhỏ bên dưới), bo mềm khóe miệng.
4. **Bàn tay (Tactile Tarot Hands):**
   - Bàn tay người đọc Tarot phải thon, có khớp ngón rõ ràng (tách ngón bằng bóng khe mảnh, có thể nhấn móng tay hoặc nhẫn nhỏ) vì đây là điểm giao tiếp trực tiếp với lá bài.

---

## 3. Luật Bảng màu & Hue Shifting (Color Architecture)

- **Ngân sách màu chặt chẽ:** Mỗi concept nhân vật giới hạn trong **`20 – 26 màu`** (bao gồm toàn bộ da, tóc, mũ trùm, trang phục và phụ kiện).
- **Cấm tuyệt đối:**
  - Không dùng đen thuần `#000000` → Đáy tối nhất đặt trong khoảng `L = 10% – 14%`, ngả tím mận/chàm/nâu trầm (`#1D1623`, `#1E1C2E`, `#211722`).
  - Không dùng trắng thuần `#FFFFFF` → Đỉnh sáng nhất đặt trong khoảng `L = 76% – 86%`, ngả lạnh bạc hoặc kem ấm (`#C6C8D6`, `#D8CFC6`).
- **Quy tắc Hue Shifting bắt buộc:**
  - **Da (3–4 bậc):** Highlight ấm nhẹ → Base trung tính → Shadow dịch chuyển về hướng đỏ-hồng/tím bụi (tránh đổ bóng bằng xám nâu bẩn). Độ bão hòa da giữ trong khoảng **`18% – 28%`**.
  - **Vải tối & Tóc (3–4 bậc):** Khi vào bóng sâu, dịch Hue dần về phía **tím/chàm lạnh** và **tăng nhẹ Saturation** (`+4%` đến `+8%`) để giữ độ sâu nhung.
  - **Vải sáng (3 bậc):** Base trung tính/lạnh nhẹ → Bóng gấp dịch về **tím oải hương / xanh xám đậm** để hòa vào bầu khí quyển đêm.
  - **Màu nhấn (Focal Accent — 1 đến 2 màu):** Dành riêng cho **đôi mắt** và **1 phụ kiện biểu tượng Tarot** (đồng thau cổ, ngọc lục lam, hoặc chỉ thêu). Độ bão hòa có thể đạt `35% – 55%` nhưng chỉ chiếm `< 5%` tổng diện tích pixel.

---

## 4. Luật Đường nét, Bóng khối & Chất liệu (Line, Shading & Texture)

1. **Lineless Exterior + Selective Interior:**
   - Đường biên ngoài nhân vật **không dùng viền đen đồng nhất**. Tách khối với nền bằng tương phản sắc độ (value separation) và hình khối sạch.
   - Nét tối (`L = 11–16%`) chỉ dùng bên trong hình cho: đường mí trên, lông mày, khe tiếp xúc mũ trùm – khuôn mặt, khe ngón tay, ve áo chồng lớp, nếp gấp sâu nhất.
2. **Sculptural Pixel Clusters (Không Dithering ồ ạt):**
   - Mỗi vật liệu tô bóng bằng **2–4 mảng khối gọn gàng**.
   - **Không dùng dithering dạng lưới caro** trên da mặt hay áo choàng.
   - Tạo chất liệu bằng **họa tiết vi mô (Micro-Motifs)**: chấm tàn nhang 1px, đường chỉ khâu viền mũ 1px, họa tiết dệt chìm sát tông nền, nếp nhăn vải có định hướng trọng lực.
3. **Kỹ thuật vẽ Mũ trùm đầu (Signature Hood Rule):**
   - Mũ trùm phải luôn thể hiện rõ **3 tầng chiều sâu**:
     1. *Vành ngoài đón sáng* (nhấn hình dáng kiến trúc hoặc độ rũ mềm của vải).
     2. *Lớp lót bên trong (Inner lining)* — có thể khác sắc độ nhẹ để tách đầu khỏi thân mũ.
     3. *Hốc bóng đổ sâu (Deep cavity shadow)* phủ lên phần trên trán/gáy/tóc, tạo khung tối tự nhiên khiến **đôi mắt và khuôn mặt sáng bật lên**.
4. **Kỹ thuật vẽ Tóc dưới Mũ trùm:**
   - Tóc phải có **khối lượng và tầng lớp** thò ra từ dưới vành mũ (lọn ôm má, sóng tóc vắt vai, hoặc bím tóc lệch), vẽ thành các dải ruy-băng có bóng chồng lớp, tuyệt đối không vẽ thành một mảng đen đặc dính liền vào mũ.

---

## 5. Danh sách Nên làm & Tuyệt đối Tránh (Do's & Don'ts)

| NÊN LÀM (DO) | TUYỆT ĐỐI TRÁNH (DON'T) |
|---|---|
| Tỷ lệ người lớn thanh lịch, mặt có cấu trúc xương gò má & hốc mắt | Tỷ lệ Chibi, đầu to thân nhỏ, mặt tròn phẳng kiểu anime đại trà |
| Mắt sâu có mí trên sắc nét, phấn mắt dịu, đồng tử rõ hướng nhìn | Mắt chỉ là 2–3 chấm đen hoặc miệng chỉ là 1 vạch ngang đơn điệu |
| Mũ trùm có trọng lượng vải, nếp rũ thật và hốc bóng tạo bí ẩn | Mũ trùm phẳng lì dính sát da đầu hoặc cứng như mũ nhựa |
| Trang phục có tính thực dụng, nhiều lớp vải mờ tinh tế, phụ kiện biểu tượng tiết chế | Áo choàng phù thủy fantasy đại trà in dày đặc mặt trăng, ngôi sao, ký hiệu occult phát sáng neon |
| Bảng màu 20–26 màu hài hòa, không đen thuần `#000000` / trắng thuần `#FFFFFF` | Gradient mờ kiểu AI không lưới pixel, hàng nghìn màu nhiễu, mixels |
| Cá tính riêng biệt, tinh tế, có chút lập dị duyên dáng | Sao chép mũ phù thủy hay con mắt thứ ba của Fortuna hay bất kỳ nhân vật TCWS nào |
