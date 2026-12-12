# Visual Reverse-Engineering Analysis — *The Cosmic Wheel Sisterhood*

> Tài liệu này tổng hợp kết quả phân tích trực tiếp từ hình ảnh gốc, số đo pixel và trích xuất frame GIF/trailer của *The Cosmic Wheel Sisterhood* (Deconstructeam / Marina González). Mọi nhận định đều đi kèm bằng chứng hình ảnh, kích thước logical pixel và mã màu hex đo thực tế.

---

## 1. Character Design (Thiết kế nhân vật)

### 1.1 Tỷ lệ cơ thể & khuôn mặt (Body & Facial Proportions)
- **Tỷ lệ người lớn bán thực tế (Semi-realistic Adult Proportions), tuyệt đối không Chibi:**
  - Trong [tcws_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_fortuna.png) (logical `289×329`), phần da mặt lộ ra rộng `49 px` × cao `45 px` (tính cả trán dưới tóc ~`58 px`), trong khi chiều rộng vai đo ở vùng `y=170..205` là `123 px` → **tỷ lệ vai / bề rộng mặt = `2.51×`**. Đây là tỷ lệ giải phẫu người lớn tự nhiên, tạo cảm giác trưởng thành và có trọng lượng tâm lý.
  - Ở cảnh đứng toàn thân trong [tcws_screenshots05.png](file:///E:/Web/tarot/reference/reference_2/Screens/tcws_screenshots05.png) và cảnh 3 nhân vật đứng cạnh nhau trong *Meet the Coven Trailer* (`coven_02`, `coven_03`), nhân vật cao khoảng **6.2–6.8 đầu**, đôi chân thon dài tự nhiên, đầu không bị phóng đại.
  - Ở tư thế ngồi nghiêng toàn thân [tcws_fortuna_window.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_fortuna_window.png) (`224×299`), tỷ lệ đùi–cẳng chân–bàn tay–đầu hoàn toàn nhất quán với bản chân dung.

### 1.2 Giải phẫu khuôn mặt (Facial Anatomy)
- **Điêu khắc khối bằng mảng sắc độ, không vẽ nét hoạt hình cứng:**
  - Góc chính diện ([tcws_portraits_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_fortuna.png), [tcws_portraits_dahlia.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_dahlia.png)): xương hàm thuôn gọn nhưng có điểm chuyển cằm rõ ràng; bóng cổ dưới cằm luôn là một mảng tam giác/bán nguyệt đậm tách hẳn đầu khỏi cổ.
  - Góc 3/4 ([tcws_portraits_patrice.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_patrice.png)): sống mũi, hốc mắt xa, gò má và rãnh cười (nasolabial fold) được dựng bằng 2 cấp bóng da (`#875B55` và `#684A4C` trên nền da `#9C756B`) mà không dùng nét viền đen.

### 1.3 Mắt, mũi, môi & cơ chế biểu cảm
Quan sát trực tiếp ở độ phóng đại 4× từ logical `362×360`:
- **Đôi mắt — điểm neo cảm xúc số 1:**
  - Kích thước đủ lớn để chứa biểu cảm (mỗi mắt dài ~`12–15 logical px`, cao ~`6–8 logical px`), nhưng vẫn giữ đúng giải phẫu mắt người.
  - **Viền mí trên đậm và có độ cong rõ** (`2 px` độ dày, màu tối nhất bảng `#211724` hoặc `#261826`, hơi vểnh nhẹ ở đuôi mắt) — đây là yếu tố gánh phần lớn khí chất và độ sắc sảo.
  - **Mí dưới không viền đen**: chỉ dùng 1 đường bóng mảnh đồng màu da đậm (`#A67D7A`) hoặc bỏ mở để ánh nhìn tự nhiên, không bị thô.
  - **Phấn mắt / mảng mí trên có màu riêng**: Fortuna dùng tím khói `#716697`, Dahlia dùng mận đậm `#5C3547`, Peppermancer dùng đỏ gạch — tạo chiều sâu hốc mắt cực hiệu quả chỉ với 2–3 pixel chiều cao.
  - **Tròng trắng không bao giờ là `#FFFFFF`**: dùng xám-oải hương `#C2C3CC` (Fortuna) hoặc xám ấm `#D7CCC5` (Thea).
- **Mũi:** Không vẽ sống mũi bằng nét viền. Chỉ đặt một cụm bóng nhỏ hình trăng lưỡi liềm (`3–5 px` ngang × `2 px` cao) ngay dưới đầu mũi, đôi khi thêm 1–2 pixel bóng mảnh bên cánh mũi (Dahlia, Zira).
- **Môi:** Không vẽ bằng 1 vạch đen đơn điệu. Môi trên là nét bóng trầm hơn da 1–2 bậc; môi dưới được tạo khối bằng một vệt sáng nhẹ bằng tông da sáng kèm 1 đường bóng đổ ngắn (`3–4 px`) ngay dưới lòng môi.
- **Biểu cảm (xác minh từ `tcws-coven.gif` & `tcws_screenshots02.png`):** Khi chuyển trạng thái (ví dụ Dahlia cười lớn ở `screenshots02`, Dahlia nhếch mép ở `MeetCoven coven_06`, Louise lo lắng ở `tcws-coven.gif #210`), game chỉ cần thay đổi **góc nghiêng chân mày, độ khép mí trên, vị trí đồng tử và hình dáng cụm môi** — cấu trúc đầu/tóc/trang phục giữ nguyên vững chắc nhưng cảm xúc thay đổi lập tức.

### 1.4 Tóc, mũ trùm & cách tạo khối
- **Tóc vẽ theo từng khối kiến trúc / dải ruy-băng (Sculpted Volumes), không vẽ thành mũ bảo hiểm đặc và không vẽ sợi 1px rối:**
  - [tcws_portraits_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_fortuna.png): tóc chia thành 3 tầng cánh xếp lớp rõ silhouette, phần ngọn tỉa nhọn từng cụm 1–2px, chỉ dùng đúng 3 sắc độ tím-than (`#3B3040`, `#2C2130`, `#211724`).
  - [tcws_portraits_jasmine.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_jasmine.png): tóc xoăn lớn tạo thành các cụm mây tròn đan xen, sáng ở viền ngoài và sẫm dần vào các khe lõm.
  - [tcws_portraits_patrice.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_patrice.png): tóc thẳng dài chia thành các dải ruy-băng đổ theo trọng lực, tách lớp bằng 1–2 đường bóng mảnh song song.
- **Kỹ thuật vẽ mũ trùm đầu (Hood Drapery) trong TCWS:**
  - [tcws_portraits_junreisha.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_junreisha.png) và [tcws_portraits_wunn.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_wunn.png) chứng minh cách tạo chiều sâu mũ trùm: luôn tách rõ **3 mặt phẳng giá trị** — (1) mặt ngoài đón sáng dịu, (2) nếp gập vành mũ chuyển tiếp, và (3) **hốc bóng sâu bên trong mũ** (giá trị gần tối nhất bảng màu) để khuôn mặt bên trong bật ra như có ánh sáng riêng.

### 1.5 Trang phục, phụ kiện, Silhouette & Cá tính
- **Silhouette đọc được ngay trong 0.5 giây:** Nhìn vào dàn 8 nhân vật trong `MeetCoven coven_12.png`, dù phủ đen toàn bộ vẫn phân biệt lập tức: vành mũ rộng + tóc tầng của Fortuna, búi tóc khổng lồ cài dao của Dahlia, khối tóc xoăn lệch của Jasmine, gạc hươu của Yu-ënia, vòm mũ trùm mềm của Wunn, bộ dụng cụ thiên văn của Menaka.
- **Trang phục pha trộn hiện đại + huyền bí đời thường (Grounded Occult):** Fortuna mặc áo sơ mi tay loe cổ mở + quần jean đen gấu tua + giày sneaker tím (`tcws_fortuna_window.png`), Patrice mặc áo khoác biker tím than + gậy gỗ treo đồng xu (`tcws_portraits_patrice.png`), Kurielle mặc trench coat + áo sơ mi mở cổ (`tcws_portraits_kurielle.png`). Trang phục luôn có tính **sử dụng thực tế** (nếp gấp khuỷu tay, cúc áo, túi, găng hở ngón cầm bài) chứ không phải áo choàng fantasy đại trà in đầy sao trăng.

---

## 2. Pixel Art Technique (Kỹ thuật Pixel Art)

### 2.1 Logical Resolution & Pixel Density
| Loại tài sản | Kích thước hiển thị | Scale gốc | Logical Resolution | Nhận xét mật độ |
|---|---:|---:|---:|---|
| Toàn màn hình gameplay | `1920×1080` | `3×` | **`640×360`** | Chuẩn HD-pixel cao cấp, đủ chỗ cho chân dung lớn + phòng isometric |
| Khung chân dung đối thoại | `1086×1080` | `3×` | **`362×360`** | Mật độ lý tưởng cho *high-detail pixel illustration* |
| Cutout nhân vật chính | `867×987` | `3×` | **`289×329`** | Khuôn mặt chiếm ~`49×58 logical px`, đủ điêu khắc giải phẫu tinh vi |
| Toàn thân ngồi nghiêng | `672×897` | `3×` | **`224×299`** | Giữ nguyên độ sắc nét từng ngón tay và dây giày |

### 2.2 Outlines — Nguyên tắc "Lineless Exterior, Selective Interior"
- **Không dùng viền đen 1px bao quanh toàn bộ nhân vật.** Kiểm tra biên ngoài của [tcws_fortuna.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_fortuna.png), [tcws_dahlia.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_dahlia.png), [tcws_thea.png](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_thea.png): đường biên ngoài tiếp xúc trực tiếp với nền bằng chính màu vật liệu (áo sáng `#9C9DAE`, tóc `#3B3040`, mũ `#211724`), tách nền bằng **tương phản sáng-tối (value contrast)** chứ không bằng nét viền.
- **Đường nét tối chỉ dùng có chọn lọc ở các khe tiếp xúc bên trong (Internal Occlusion Lines):** đường mí trên, lông mày, khe giữa các ngón tay, đường xếp ve áo, nếp gấp sâu dưới cổ áo và khe chia tầng tóc. Điều này giúp hình ảnh mang chất **tranh minh họa mềm mại (painterly)** thay vì cảm giác sticker viền đen thô cứng.

### 2.3 Kỷ luật bảng màu & Hue Shifting (Số liệu đo trực tiếp)
TCWS đạt chất lượng minh họa cực cao với **số màu rất ít** (Fortuna thuần chỉ **14 màu**, Thea **20 màu**, Dahlia **25 màu**). Bí quyết nằm ở **Hue Shifting có hệ thống** và **giới hạn Saturation chặt chẽ**:

- **Tuyệt đối không dùng đen thuần `#000000` hay trắng thuần `#FFFFFF`:**
  - Điểm tối nhất toàn game là tím mận sâu `#1E1921` (`H=277.5°, S=13.8%, L=11.4%`) hoặc `#211724` (`H=286.2°, S=22.0%, L=11.6%`).
  - Điểm sáng nhất trên trang phục/tròng mắt là bạc-oải hương `#C2C3CC` (`H=234°, S=8.9%, L=78%`) hoặc kem ấm `#EBE4DF` (`H=25°, L=89.8%`).
- **Dải màu Da (Skin Ramp — đo từ `tcws_fortuna.png`):**
  - Highlight (chỉ 5 pixel nhấn!): `#C5A79F` (`H=12.6°, S=24.7%, L=69.8%`)
  - Base skin: `#BA9791` (`H=8.8°, S=22.9%, L=64.9%`)
  - Mid-shadow / tàn nhang / bóng mũi: `#A67D7A` (`H=4.1°, S=19.8%, L=56.5%`)
  - Deep shadow / bóng cổ: `#916363` (`H=0.0°, S=18.9%, L=47.8%`)
  - → **Quy luật:** Khi tối dần, Hue dịch chuyển từ **đào ấm (`12.6°`) → hồng bụi (`8.8°`) → đỏ mận dịu (`0.0°`)**, Saturation giữ cực kỳ điềm đạm (`19–25%`).
- **Dải màu Vải Tối / Tóc (Dark Ramp — đo từ `tcws_fortuna.png`):**
  - Base: `#3B3040` (`H=281.2°, S=14.3%, L=22.0%`) → Shadow: `#2C2130` (`H=284.0°, S=18.5%, L=15.9%`) → Deepest: `#211724` (`H=286.2°, S=22.0%, L=11.6%`).
  - → **Quy luật:** Càng vào bóng tối, **Hue ngả sâu hơn về tím (`281° → 286°`) và Saturation TĂNG dần (`14.3% → 22.0%`)**, giữ cho vùng tối có độ nhung sâu thay vì bị xám chết.
- **Dải màu Vải Sáng (Light Cloth Ramp — đo từ `tcws_fortuna.png`):**
  - Highlight: `#C2C3CC` (`H=234°`) → Base: `#9C9DAE` (`H=236.7°`) → Shadow fold: `#827D97` (`H=251.5°`).
  - → **Quy luật:** Xám xanh lạnh dịch chuyển mượt về tím oải hương khi rơi vào nếp gấp bóng.

### 2.4 Pixel Clusters, Shading, Highlights, Texture & Anti-Aliasing
- **Sculptural Cel-like Pixel Clusters (Cụm pixel khối lớn, không nhiễu):** Mỗi vật liệu chỉ dùng **2–4 bậc sáng tối**. Ranh giới giữa mảng sáng và mảng bóng là những đường cong dứt khoát, sạch sẽ, không có "pillow shading" (tô bóng đều theo viền) và không có "jaggies" (răng cưa mất nhịp).
- **Hầu như ZERO Dithering trên da và vải:** Không dùng chấm caro checkerboard để chuyển sắc. Thay vào đó, **chất liệu (texture)** được tạo bằng **họa tiết vi mô có chủ đích (Micro-Motifs)**:
  - Tàn nhang 1px trên má & ngực Fortuna / Jasmine.
  - Hoa văn ren 1px trên cổ áo sơ mi Fortuna (`tcws_fortuna.png`).
  - Các nét thêu hoa xanh 2–3px dọc khăn choàng Yu-ënia (`tcws_portraits_yuenia.png`).
  - Họa tiết xăm chìm chỉ tối hơn da 1 bậc trên tay Dahlia (`tcws_dahlia.png`).
- **Highlights cực kỳ tiết kiệm:** Trong toàn bộ sprite `289×329` của Fortuna, màu sáng nhất `#C5A79F` chỉ xuất hiện đúng **5 pixel** (0.01%)! Highlight không bôi tràn mà chỉ đặt đúng điểm bắt sáng (tròng mắt, sống môi dưới, cạnh kim loại, đầu ngón tay) để tạo độ trong trẻo.
- **Anti-aliasing (AA) có kiểm soát:** Chỉ đặt 1–2 pixel màu trung gian ở các đường cong quan trọng nhất (viền cằm, mí mắt, ngọn tóc, vành mũ) để làm mượt đường chéo mà không làm nhòe khối.

---

## 3. Illustration Quality (Chất lượng tranh minh họa)

- **Cách tạo khối khuôn mặt mà không tăng số pixel vô tội vạ:** Thay vì vẽ hàng chục sắc độ chuyển mượt, nghệ sĩ đặt chính xác vị trí **bóng đổ giải phẫu** (dưới gờ mũ/tóc mái, dưới mí mắt, hốc mũi, rãnh dưới môi dưới, tam giác bóng dưới cằm). Chính vị trí bóng đúng giải phẫu khiến bộ não người xem tự nội suy thành khối 3D tinh tế.
- **Phân bố mật độ chi tiết (Focal Detail Budgeting):**
  - **Vùng chi tiết cao (High-density):** Đôi mắt, khu vực giữa mặt, phụ kiện gần cổ/ngực, bàn tay đặt trên bàn.
  - **Vùng nghỉ thị giác (Rest areas):** Mảng lớn của áo sơ mi (`#9C9DAE` chiếm tới `29.72%` toàn sprite Fortuna!), vành mũ rộng, nền bầu trời sao tối. Chính những vùng phẳng sạch sẽ này làm cho từng chi tiết nhỏ (như móng tay sơn tím hay đường ren cổ áo) trở nên đắt giá.
- **Thể hiện chất liệu qua biên độ tương phản (Material Specularity):**
  - Vải len/cotton mờ (áo Fortuna, mũ trùm Junreisha): bậc sáng tối sát nhau (`ΔL ≈ 8–10%`), không có highlight gắt.
  - Kim loại/thủy tinh (vòng vàng Yu-ënia, chai lọ Peppermancer, mắt kính Jasmine): bước nhảy sáng lớn (`ΔL ≈ 25–35%`), viền highlight 1px sắc cạnh.

---

## 4. Art Direction (Định hướng nghệ thuật tổng thể)

- **Ngôn ngữ màu sắc thống nhất bởi "bầu khí quyển đêm mận" (Nocturnal Plum Atmosphere):** Toàn bộ không gian trong game (cửa sổ `#1E1921`, bàn `#522941`, rèm rượu `#974253`, giao diện trải bài) đều neo vào dải màu **tím mận – rượu vang – đêm trầm** với độ bão hòa trung bình-thấp (`S = 14–40%`). Nhờ nền trung tính ấm-tím này, mọi nhân vật từ tông lạnh (Fortuna, Thea, Wunn) đến tông ấm (Jasmine, Peppermancer, Patrice) đều hòa nhập hoàn hảo mà không bị chọi màu.
- **Cảm xúc nhân vật — Thân mật, trưởng thành, có chiều sâu tâm lý:** Khung hình đối thoại đặt nhân vật **ngồi đối diện người chơi qua một mặt bàn gỗ**, hai tay đặt tự nhiên lên bàn. Cách đóng khung này biến cuộc trò chuyện thành một buổi đọc bài Tarot riêng tư, gần gũi và đầy sức nặng cảm xúc.
- **Tính nhất quán giữa Portrait và Full-Body:**
  - Đối chiếu Fortuna ở 3 cấp độ: Portrait `362×360` (`tcws_portraits_fortuna.png`) → Seated Profile `224×299` (`tcws_fortuna_window.png`) → Full-body standing (`tcws_screenshots05.png`) → Isometric mini-sprite (`tcws_screenshots01.png`).
  - Mọi cấp độ đều bảo toàn tuyệt đối **3 yếu tố nhận diện lõi**: (1) Silhouette đỉnh đầu đặc trưng, (2) Khối phân mảng sáng-tối của trang phục (thân trên sáng / thân dưới tối), và (3) Cùng 1 bảng màu 14 màu không thay đổi.
