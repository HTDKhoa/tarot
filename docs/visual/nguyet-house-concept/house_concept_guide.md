# Nguyệt Tarot — Hướng Dẫn Mỹ Thuật Ngôi Nhà (Moon-Gate Sanctuary)

> **Trạng thái:** Đã chốt hướng kiến trúc & ánh sáng (**Locked House Concept**).  
> **Phạm vi:** Tài liệu & concept art lưu tại `docs/visual/nguyet-house-concept/`. Không chỉnh sửa mã nguồn hoặc asset production hiện tại.

---

## 1. Bản Sắc Kiến Trúc Độc Bản ("Nguyệt Môn & Hồ Gương Đêm")

Ngôi nhà của Nguyệt phá vỡ hoàn toàn khuôn mẫu "phòng gỗ nâu + cửa sổ bên trái + kệ sách bên phải" quen thuộc để tạo ra **điểm nhận diện 0.5 giây** gắn liền với cái tên **Nguyệt Tarot**:

- **Điểm nhấn trung tâm (Architectural Hook):** Một **cửa vòm tròn khổng lồ (Nguyệt Môn)** bằng gỗ sơn mài chàm-mận thẫm nằm ngay chính diện phía sau Nguyệt, mở ra thung lũng sương đêm lam bạc, cành liễu rủ và vầng trăng khuyết — tự nhiên tạo thành **vầng hào quang kiến trúc** ôm trọn bóng dáng nhân vật mà không cần lạm dụng biểu tượng occult.
- **Phong cách Pixel Art (TCWS-Native):**
  - Độ phân giải gốc **`640×360`** (tỉ lệ `16:9`, đồng bộ tuyệt đối với sân khấu game `InteriorScene.tsx` và độ phân giải gốc của *The Cosmic Wheel Sisterhood*).
  - Scale trình chiếu **`3×` Nearest-Neighbor (`1920×1080`)**, không anti-aliasing làm mờ cạnh.
  - **Lineless Painterly Pixel Art:** Tách hình bằng khối màu (`pixel clusters`) và tương phản sáng–tối / nóng–lạnh; **không dùng viền đen dày** bao quanh từng cuốn sách hay đồ vật.
- **Vùng nghỉ thị giác (Breathing Room):** Không gian sáng dịu của thung lũng sương mù phía sau Nguyệt luôn được giữ thoáng, sạch chi tiết rối để silhouette mũ trùm tối + viền vàng đồng + mái tóc bạc oải hương của Nguyệt nổi bật ngay lập tức.

---

## 2. Phân Lớp Chiều Sâu 4 Tầng & Ánh Xạ Vào `InteriorScene.tsx`

Bố cục được thiết kế sẵn theo đúng trục Z của `src/components/scene/InteriorScene.tsx`:

| Lớp Chiều Sâu | Asset Game Tương Ứng | Z-Depth | Thành Phần & Vai Trò Thị Giác |
| :--- | :--- | :---: | :--- |
| **1. Background** | `room.png` + `room_glow.png` | `-0.80` / `-0.79` | Cửa tròn Nguyệt Môn sơn mài, bầu trời đêm sương lam đa tầng núi, cành liễu rủ, vầng trăng khuyết, mảng tường chàm-mận trầm hai bên. |
| **2. Midground** | `props_mid.png` | `-0.50` | Hai hệ kệ âm tường bất đối xứng chứa sách gáy vải đa kích thước, cuộn giấy dó, bình gốm men rạn, đài sen khô, quả cầu thiên văn đồng nhỏ + **rãnh đá đen hồ gương** phản chiếu ánh nến ấm và cụm nến đặt sàn. |
| **3. Character** | Keeper (`Nguyệt`) + hiệu ứng nhẹ | `-0.01` | Nguyệt ngồi tự nhiên tại trung tâm vòm Nguyệt Môn, được ánh trăng lạnh ôm viền lưng và ánh nến hổ phách hắt ấm từ mặt bàn lên tay & lá bài. |
| **4. Foreground** | `tabletop.png` + nến động + `props_front.png` | `0.00` → `+0.04` | Mặt bàn gỗ tối trải khăn tím mận viền vàng, trải 3 lá Tarot, sổ ghi chép viết tay, bút máy, ấm trà gốm bốc khói nhẹ, chân nến đồng cổ (`+0.03`), rèm lụa tím mận bán trong suốt + bó oải hương khô treo hai mép và lưng ghế khách góc dưới trái (`+0.04`). |

---

## 3. Quy Tắc Chất Liệu & Ánh Sáng

- **Ánh sáng ấm vs. bóng lạnh (Warm vs. Cool Chiaroscuro):**
  - **Nguồn lạnh (sau lưng):** Ánh trăng bạc-lam từ Nguyệt Môn tạo nền sáng dịu và viền sáng mảnh trên vai, tóc, đỉnh gốm.
  - **Nguồn ấm (tiền cảnh & trung cảnh thấp):** Cụm nến sáp ong hổ phách tạo quầng sáng ấm trên mặt bàn Tarot, phản chiếu thành những vệt vàng đứt quãng trên mặt nước rãnh hồ gương phía sau.
  - **Bóng tối có sắc độ:** Tuyệt đối không dùng đen tuyền `#000000`; vùng tối sâu nhất neo ở chàm-mận thẫm (`#1A1423` – `#261D30`).
- **Chất liệu đặc trưng:**
  - **Gỗ sơn mài tối:** Mảng phẳng trầm, nhấn cạnh bằng ánh sáng hắt nhẹ thay vì vân gỗ rối.
  - **Gốm men rạn & đài sen khô:** Điểm nhấn thủ công Á Đông tinh tế, thay thế lọ thuốc phù thủy đại trà.
  - **Giấy dó & sổ tay:** Màu kem ấm ngả vàng dịu dưới ánh nến, viết nét pixel tối giản.
  - **Đồng cổ & thủy tinh/nước:** Phản xạ chấm sáng nhỏ gọn (`1–2 px`), tiết chế để không tranh điểm nhấn với lá bài và gương mặt Nguyệt.

---

## 4. Ngoại Thất Đã Chốt — "Lầu Trăng Dưới Tán Liễu Cổ Thụ" (`ForestScene.tsx`)

Ngoại thất nối liền 100% mạch kiến trúc, chất liệu và bảng màu với nội thất Nguyệt Môn:

- **Điểm nhấn 0.5 giây:** Căn nhà gỗ sơn mài chàm-mận **2 tầng** có mái ngói âm dương cong nhẹ — tầng áp mái nổi bật với **chính ô cửa tròn Nguyệt Môn chia nan chữ công** tỏa ánh nến ấm từ bên trong; tầng trệt là hiên gỗ thấp với cửa chính đặt đúng trục giữa (`x = 320`), đèn lồng đồng cổ và nến thềm. Bên phải nhà là **cây liễu cổ thụ khổng lồ** rủ cành ôm mái, ánh nến hắt vàng lên nhánh trong còn ánh trăng phủ bạc lên tán ngoài.
- **Ánh xạ 6 lớp parallax của `ForestScene.tsx`:**
  - `sky.png` (`z = -4`) & `far.png` (`z = -3`): Bầu trời đêm chàm-lam, trăng khuyết và dãy núi sương nhiều lớp (chính thung lũng nhìn thấy qua Nguyệt Môn từ bên trong).
  - `mid.png` (`z = -2`) & `house.png` (`z = -1.4`): Tán liễu cổ thụ và lầu gỗ Nguyệt Môn chính giữa.
  - `ground.png` (`z = -0.6`): Lối đá phiến rêu chạy thẳng vào cửa chính, hai bên có 4 đèn đá rêu phát sáng ấm & bụi oải hương đêm.
  - `near.png` (`z = +0.6`): Cành liễu rủ và bụi oải hương tiền cảnh hai mép khung hình.

---

## 5. Bộ File Đã Chốt Trong Thư Mục Này

- **Nội thất Hero & Master Sheet:**
  - `nguyet_house_hero_640x360.png` & `nguyet_house_hero_1920x1080.png` — Bản Hero chuẩn lưới `640×360` / `1920×1080`.
  - `nguyet_house_master_sheet.png` — Bảng tổng hợp nội thất + so sánh Trước/Sau `room.png` + sơ đồ 4 lớp + 3 góc `4×` + bảng màu.
- **Nội thất Tách Lớp Sẵn Sàng Đưa Vào Game (`layers_interior/`):**
  - `interior_room_clean_{640x360,1920x1080}.png` — Nền phòng trống sạch (không nhân vật, không bàn, không rèm).
  - `interior_props_front_{640x360,1920x1080}.png` — Rèm lụa tím mận, bó oải hương khô & ghế khách (RGBA trong suốt, đã khử viền xanh).
  - `interior_table_{640x360,1920x1080}.png` — Mặt bàn đọc bài trống giữa cho lá Tarot, kèm chân nến đồng, sổ tay, bút máy & ấm trà bốc khói (RGBA trong suốt).
  - `interior_live_assembly_{640x360,1920x1080}.png` — Bản ghép sống 4 lớp với **Nguyệt bản chốt** ngồi trực tiếp bên trong.
  - `nguyet_interior_layers_sheet.png` — Bảng kiểm duyệt 3 lớp tách rời + bản ghép sống 4 lớp.
- **Ngoại thất (`exterior/`):**
  - `nguyet_exterior_hero_{640x360,1920x1080}.png` — Bản Hero ngoại thất chuẩn lưới `640×360` / `1920×1080` (đã xóa watermark & làm sạch bầu trời).
  - `nguyet_exterior_master_sheet.png` — Bảng tổng hợp ngoại thất + so sánh Trước/Sau `ForestScene` + sơ đồ 6 lớp parallax + 3 góc `4×` + bảng màu.
- **Prompt Tách Lớp:**
  - `house_layer_prompts.md` (nội thất) & `exterior_layer_prompts.md` (ngoại thất 6 lớp cho `ForestScene.tsx`).
