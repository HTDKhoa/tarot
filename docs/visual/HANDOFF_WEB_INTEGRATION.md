# HANDOFF — Tích Hợp Bộ Visual Mới (Nguyệt + Ngôi Nhà Nguyệt Môn) Vào Web App

> **Ngày lập:** 2026-11-29  
> **Cập nhật mới nhất:** 2026-11-30 (Bổ sung gói nâng cấp V2 tại `docs/visual/nguyet-v2-upgrades/`: 3 cánh tay chỉ bài mềm mại, mặt bàn nhung thêu ánh trăng `800×450`, và mặt lưng lá bài Nguyệt Môn đồng nhất `388×724` & `48×80`)  
> **Dự án:** `E:\Web\tarot` (Next.js + React Three Fiber pixel-art Tarot web app, sân khấu gốc `640×360` Nearest-Neighbor)  
> **Tài sản mỹ thuật đã chốt:** Toàn bộ tài sản hình ảnh của nhóm vẽ nằm độc lập trong `docs/visual/nguyet-character-concept/`, `docs/visual/nguyet-house-concept/`, và `docs/visual/nguyet-v2-upgrades/`.

---

## 1. Đánh Giá Nhanh: Đã Đủ Để Đưa Vào Web Chưa?

- **Về mặt Art Direction & Concept (Nhân vật + Nội thất + Ngoại thất):** **100% ĐÃ CHỐT XONG**, đồng bộ tuyệt đối theo phong cách *TCWS-Native Lineless Painterly Pixel Art* (`640×360` gốc, không viền đen dày, không `#000000`/`#FFFFFF`, không dithering).
- **Về mặt đưa thẳng vào web chạy production:**
  - **Pha 1 (Nội thất + Nguyệt + Chân dung hội thoại):** **ĐÃ ĐỦ NGUYÊN LIỆU GỐC — làm được ngay bằng Python + chỉnh code `InteriorScene.tsx` / `Portrait.tsx`, KHÔNG cần gen thêm ảnh ngoài.** Chỉ cần xử lý thêm các frame animation/glow & nối sâu mặt bàn trải bài (`tabletop.png` `800×420`).
  - **Pha 2 (Ngoại thất `ForestScene.tsx`):** **ĐÃ TÁCH ĐỦ 4 LỚP + 2 GLOW MASKS — sẵn sàng tích hợp ngay, KHÔNG cần gen thêm ảnh ngoài.**

### Ma Trận Mức Độ Sẵn Sàng Từng Hạng Mục

| Hạng mục Web | File Production Đích | Trạng thái | Việc còn thiếu trước khi bật lên web |
| :--- | :--- | :---: | :--- |
| **Nền nội thất** | `public/assets/interior/room.png` (`640×360`) | **Sẵn sàng 95%** | Đã có `interior_room_clean_640x360.png`. Chỉ cần tạo thêm `room_glow.png` (mask sáng trăng khuyết, nến sàn, vệt nước) bằng Python. |
| **Tiền cảnh rèm & ghế** | `public/assets/interior/props_front.png` (`640×360` RGBA) | **Sẵn sàng 100%** | Đã có `interior_props_front_640x360.png` (đã khử viền xanh & ám xanh). Cần bật render mặc định trong `InteriorScene.tsx` (hiện đang bị bọc trong `{PROTO && ...}`). |
| **Mặt bàn trải bài** | `public/assets/table/tabletop.png` (`800×450`) & `tabletop_doc.png` (`800×510`) | **Sẵn sàng 100% (Bản V2)** | Đã có bản nâng cấp V2 `docs/visual/nguyet-v2-upgrades/tabletop/tabletop_v2_800x450.png` & `tabletop_v2_640x360.png` (khăn nhung tím mận thêu trăng khuyết, sổ + ấm trà góc trên trái, 2 chân nến đồng + quầng sáng ấm góc trên phải khớp hệ bóng đổ lá bài DOM, giữa trống đặt bài, đã xóa sạch sao Gemini). |
| **Nguyệt trong cảnh 3D** | `public/assets/characters/keeper_*.png` (`160×176` & `point_arm`) | **Đạt 90%** | Đã chốt **dáng ngồi thực thụ đan tay trên mép bàn đúng chuẩn `160×176` RGBA** (`nguyet_seated_keeper_1x.png` — gập khuỷu tay vào trong, tựa tay ghế gỗ thấp, mắt trăng khuyết, khóa 17 màu TCWS). Chỉ cần sinh thêm frame thở/chớp/nói/glow mắt bằng Python ở Pha 1. |
| **Cú đậu vai (`Owl`)** | `public/assets/characters/owl_{idle_0..3,glow,glow_tilt}.png` (`48×88`) | **Sẵn sàng 100%** | Đã chốt bộ Cú Đêm lông mày vuốt ngang (`48×88` RGBA) tách nguyên bản hốc mắt tối sâu bí ẩn + móng vuốt quặp 45° bám vai Nguyệt + 2 glow mask khe mắt tại `docs/visual/nguyet-character-concept/owl/`. |
| **Chân dung hội thoại** | `public/assets/portrait/nguyet_*.png` (`Portrait.tsx`) | **Đạt 75%** | Đã có `nguyet_portrait_front_362x360.png` & 6 biểu cảm. Chỉ cần cắt/xuất bộ `nguyet_idle`, `nguyet_blink`, `nguyet_speak_0..2`, `nguyet_glow` (mask mắt trăng khuyết) bằng Python. |
| **Ngoại thất parallax** | `public/assets/forest/{sky,far,mid,house,ground,near}*.png` | **Sẵn sàng 95%** | Đã tách sạch 4 lớp + 2 glow masks tại `docs/visual/nguyet-house-concept/layers_exterior/` (`sky_far`, `sky_glow`, `house_willow`, `house_glow`, `ground`, `near`). Chỉ cần nối vào `ForestScene.tsx` (dùng `FrameLayer` `640×360` cho `house_willow` & `sky_far`). |
| **Cánh tay chỉ bài** | `public/assets/characters/keeper_point_{left,center,right}.png` | **Sẵn sàng 100% (Bản V2 ưu tiên)** | Đã chốt bộ 3 cánh tay mềm mại `docs/visual/nguyet-v2-upgrades/arms/arm_point_{left,center,right}_1x.png` (`104×108` RGBA, khóa 20 màu TCWS, ống tay áo xếp ly + xăm trăng bạc + nhẫn vàng) & `arm_point_v2_config.json` (thay thế hoàn toàn cánh tay lưới ASCII trong `point_arm.py` và bộ `hands/` cũ). |
| **Ảnh Fallback tĩnh** | `public/assets/fallback/*.png` | **Polish (Pha 3)** | Xuất tự động 4 ảnh tĩnh ngang/dọc từ bộ cảnh mới. |
| **Mặt lưng lá bài Tarot** | `public/assets/cards/card_back.png` (`388×724`) & `card_mini.png` (`48×80`) | **Sẵn sàng 100% (Bản V2 đồng nhất)** | Đã chốt mặt lưng Nguyệt Môn (trăng khuyết bạc-vàng + oải hương trên nền tím mận, sạch sao Gemini, khóa 14 màu) tại `docs/visual/nguyet-v2-upgrades/card_back/` — giải quyết triệt để lỗi 2 mặt lưng khác nhau (mục 4 `HANDOFF_NEXT_TEAM.md`). Mặt trước 78 lá bài giữ nguyên 100%. |

---

## 2. Danh Mục Toàn Bộ Asset & Tài Liệu Đã Chốt (Nguồn Sự Thật Duy Nhất)

### A. Nhân Vật Nguyệt (`docs/visual/nguyet-character-concept/`)
- **Master Sheet & Benchmark:**
  - `docs/visual/nguyet-character-concept/nguyet_master_character_sheet.png`
  - `docs/visual/nguyet-character-concept/nguyet_tcws_native_benchmark.png`
  - `docs/visual/nguyet-character-concept/pixel_art_style_guide.md`
- **Final Assets (`docs/visual/nguyet-character-concept/final_assets/`):**
  - Chân dung chính diện & 3/4: `nguyet_portrait_front_{362x360,1086x1080}.png`, `nguyet_portrait_3_4_{362x360,1086x1080}.png`
  - Toàn thân đứng & ngồi (RGBA): `nguyet_fullbody_standing_{1x,3x}.png` (`170×316` @1×), `nguyet_fullbody_seated_{1x,3x}.png`
  - **Bản Keeper ngồi đan tay trên bàn (RGBA — đúng chuẩn `160×176` cho `InteriorScene.tsx`):** `docs/visual/nguyet-character-concept/final_assets/nguyet_seated_keeper_{1x,3x}.png` (`160×176` @1×) & `docs/visual/nguyet-character-concept/nguyet_seated_keeper_sheet.png`
  - **Bảng đối chiếu khuôn mặt & nụ cười:** `docs/visual/nguyet-character-concept/nguyet_master_face_transplant_sheet.png` (M1–M4 ghép trực tiếp từ Master Sheet) & `docs/visual/nguyet-character-concept/nguyet_smirk_comparison_sheet.png` (A1–A3)
  - 6 biểu cảm: `nguyet_expr_01_quiet_observer` → `nguyet_expr_06_tender_empathy` (`_1x.png` & `_3x.png`)
- **Bộ 4 Bàn Tay Chỉ Bài (`docs/visual/nguyet-character-concept/hands/`):**
  - `arm_idle.png`, `arm_left.png`, `arm_center.png`, `arm_right.png` (`120×120` RGBA, tay áo choàng tím mận viền vàng + tay áo bạc xếp ly + hình xăm sao bạc + nhẫn vàng)
  - `arm_sprites_config.json` (tọa độ đầu ngón `(ax, ay)` đo sẵn cho `src/lib/armSprites.ts`) & `nguyet_hands_master_sheet.png`
- **Cú Đậu Vai Nguyệt (`docs/visual/nguyet-character-concept/owl/`):**
  - `owl_idle_0..3.png`, `owl_glow.png`, `owl_glow_tilt.png` (`48×88` RGBA, Cú Đêm lông mày/tai vuốt ngang trầm tĩnh, hốc mắt tối sâu bí ẩn, chấm sao bạc, móng vuốt quặp 45° bám sát vai Nguyệt)
  - `owl_anchor_config.json` (tọa độ bám vai trái Nguyệt `(345, 161)`, `owl_sprite_offset_in_keeper = [105, 27]` + ghi chú cập nhật `+ 24 / + 88` trong `InteriorScene.tsx`), `nguyet_owl_master_sheet.png`, `interior_live_assembly_with_owl_{640x360,1920x1080}.png`
- **Bảng màu 17 sắc đã khóa của Nguyệt:**
  - Da: `#BA9791`, `#A67D7A`, `#916363`
  - Áo choàng mận thẫm: `#3B3040`, `#2C2130`, `#211724`
  - Tóc bạc oải hương & áo trong: `#C2C3CC`, `#A6A3B5`, `#827D97`, `#625678`
  - Đai mận: `#522941` | Vàng đồng cổ: `#ECD28E`, `#C7A05C`, `#87643A`
  - Mắt & điểm nhấn: `#716697`, `#5B4582`, `#3A2859`, `#4B5357` (mắt trái tím hoàng hôn có **vầng trăng khuyết bạc-vàng**).

### B. Ngôi Nhà Nguyệt Môn — Nội Thất & Ngoại Thất (`docs/visual/nguyet-house-concept/`)
- **Nội thất Hero & Guide:**
  - `docs/visual/nguyet-house-concept/nguyet_house_hero_{640x360,1920x1080}.png`
  - `docs/visual/nguyet-house-concept/nguyet_house_master_sheet.png`
  - `docs/visual/nguyet-house-concept/house_concept_guide.md`
  - `docs/visual/nguyet-house-concept/house_layer_prompts.md`
- **Nội thất đã tách lớp (`docs/visual/nguyet-house-concept/layers_interior/`):**
  - `interior_room_clean_{640x360,1920x1080}.png`
  - `interior_props_front_{640x360,1920x1080}.png` (RGBA, đã khử viền xanh & ám xanh rèm)
  - `interior_table_{640x360,1920x1080}.png` (RGBA, trống giữa cho lá Tarot)
  - `interior_live_assembly_final_{640x360,1920x1080}.png` (bản ghép sống cuối cùng: Phòng Nguyệt Môn + Nguyệt ngồi hai tay đặt lên bàn + Cú đậu vai + Bàn + Rèm)
  - `nguyet_interior_layers_sheet.png`
- **Ngoại thất Hero & Tách Lớp (`docs/visual/nguyet-house-concept/exterior/` & `layers_exterior/`):**
  - `nguyet_exterior_hero_{640x360,1920x1080}.png`, `nguyet_exterior_master_sheet.png`
  - `layers_exterior/exterior_sky_far_{640x360,1920x1080}.png` + `exterior_sky_glow_640x360.png`
  - `layers_exterior/exterior_house_willow_{640x360,1920x1080}.png` (RGBA) + `exterior_house_glow_640x360.png`
  - `layers_exterior/exterior_ground_{640x360,1920x1080}.png` (RGBA)
  - `layers_exterior/exterior_near_{640x360,1920x1080}.png` (RGBA)
  - `layers_exterior/exterior_live_assembly_{640x360,1920x1080}.png` & `nguyet_exterior_layers_sheet.png`

### C. Gói Tài Sản Nâng Cấp V2 (`docs/visual/nguyet-v2-upgrades/`)
- **Ảnh tổng duyệt & ghép sống cả 3 nâng cấp:**
  - `docs/visual/nguyet-v2-upgrades/nguyet_v2_upgrades_showcase.png`
- **1. Bộ 3 Cánh Tay Chỉ Bài Mềm Mại (`docs/visual/nguyet-v2-upgrades/arms/`):**
  - `docs/visual/nguyet-v2-upgrades/arms/arm_point_{left,center,right}_1x.png` (`104×108` RGBA, khóa 20 màu TCWS, khử 100% viền xanh `#00FF00`, tay áo xếp ly + xăm trăng bạc + nhẫn vàng)
  - `docs/visual/nguyet-v2-upgrades/arms/arm_point_{left,center,right}_3x.png` (`312×324` RGBA)
  - `docs/visual/nguyet-v2-upgrades/arms/arm_point_v2_config.json` (tọa độ đầu ngón đo sẵn: `left=(18.5, 90)`, `center=(51.5, 103)`, `right=(83.0, 93)`)
- **2. Mặt Bàn Nhung Thêu Ánh Trăng (`docs/visual/nguyet-v2-upgrades/tabletop/`):**
  - `docs/visual/nguyet-v2-upgrades/tabletop/tabletop_v2_800x450.png` (`800×450` RGB — khớp trực tiếp `public/assets/table/tabletop.png`)
  - `docs/visual/nguyet-v2-upgrades/tabletop/tabletop_v2_640x360.png` (`640×360` RGB — native) & `docs/visual/nguyet-v2-upgrades/tabletop/tabletop_v2_1920x1080.png` (`3×`)
  - Đã xóa sạch dấu sao Gemini góc phải dưới bằng đối xứng góc trái dưới; 2 chân nến đồng & quầng sáng ấm nằm sẵn góc trên phải (khớp hệ bóng đổ lá bài DOM).
- **3. Mặt Lưng Lá Bài Nguyệt Môn Đồng Nhất (`docs/visual/nguyet-v2-upgrades/card_back/`):**
  - `docs/visual/nguyet-v2-upgrades/card_back/card_back_v2_388x724_web.png` (`388×724` RGBA — khớp trực tiếp `public/assets/cards/card_back.png`)
  - `docs/visual/nguyet-v2-upgrades/card_back/card_back_v2_48x80_mini.png` (`48×80` RGBA — khớp trực tiếp `public/assets/cards/card_mini.png`)
  - `docs/visual/nguyet-v2-upgrades/card_back/card_back_v2_96x160.png` (`96×160` master) & `docs/visual/nguyet-v2-upgrades/card_back/card_back_v2_384x640_4x.png` (`4×`)
  - Đã xóa sạch dấu sao Gemini góc phải dưới, bo góc sắc nét, khóa 14 màu tím-mận / vàng đồng cổ / oải hương.

---

## 3. Lộ Trình Tích Hợp Web Đề Xuất (3 Pha Độc Lập)

> **Mẹo triển khai an toàn:** `src/lib/assets.ts` đã có sẵn cơ chế `?proto=` (hoặc có thể tạo nhánh git riêng) để test live trên trình duyệt trước khi ghi đè vĩnh viễn `public/assets/`.

### Pha 1 — Tích Hợp Nội Thất + Nguyệt + Chân Dung *(Làm được ngay, không cần gen thêm ảnh)*
1. **Tạo `room_glow.png` (`640×360`):** Dùng Python trích vùng phát sáng từ `interior_room_clean_640x360.png` (vầng trăng khuyết trong Nguyệt Môn, 5 ngọn nến sàn, vệt phản chiếu trên rãnh hồ gương).
2. **Mở rộng mặt bàn `tabletop.png` (`800×420`) & `tabletop_doc.png` (`800×480`):**
   - Neo mép xa bàn đúng `TABLE_FAR = 250` trong `InteriorScene.tsx`.
   - Ghép phần mép bàn & đạo cụ từ `interior_table_640x360.png` lên đỉnh canvas `800×420` / `800×480`, kéo dài liền mạch phần khăn tím mận & viền chỉ vàng đồng xuống dưới để góc `stage === "table"` (`CameraRig.tsx`) trải 3–5 lá bài thoải mái không hụt viền.
3. **Sinh bộ sprite nhân vật `public/assets/characters/keeper_*.png`:**
   - **Nguồn chốt:** `docs/visual/nguyet-character-concept/final_assets/nguyet_seated_keeper_1x.png` (**đã đúng sẵn `160×176` RGBA** khớp `KEEPER_W = 160, KEEPER_H = 176`, dáng ngồi đan tay đặt trực tiếp lên mặt bàn). Đặt tại `keeper_at = (240, 134)` (cạnh mép bàn khớp `y = 292`) và render `Keeper` hơi nhỉnh phía trước `tabletop.png` (vd `z = +0.005`) để đôi tay đan tì tự nhiên trên khăn tím mận.
   - Xuất đủ: `keeper_idle_0..3.png` (dịch phần thân trên lên `1px` ở frame 1–2 theo `IDLE_ORDER`), `keeper_blink.png` (nhắm mắt), `keeper_speak_0..2.png` (3 mức mở miệng), `keeper_glow{,_up,_blink}.png` (chấm sáng đúng trăng khuyết ở mắt trái để đổi màu theo `EYE_GLOW[tag]`), và `keeper_point_arm.png` + `keeper_point_glow.png`.
   - Copy thẳng bộ `docs/visual/nguyet-character-concept/owl/owl_{idle_0..3,glow,glow_tilt}.png` (`48×88` RGBA) sang `public/assets/characters/`, render `Owl` ở `z = +0.007` với `owl_sprite_offset_in_keeper = [105, 27]` trong `anchors.json` (theo `owl_anchor_config.json`, cập nhật `+ 24` / `+ 88` trong `InteriorScene.tsx`).
4. **Sinh bộ chân dung `public/assets/portrait/nguyet_*.png`:**
   - Cắt sát mặt từ `nguyet_portrait_front_362x360.png` (có thể giữ `48×48` hoặc nâng lên `96×96`/`128×128` sắc nét bằng Nearest-Neighbor trong `Portrait.tsx`), tạo `nguyet_idle.png`, `nguyet_blink.png`, `nguyet_speak_0..2.png` và `nguyet_glow.png` (mask mắt trăng khuyết).
5. **Cập nhật `src/components/scene/InteriorScene.tsx`:**
   - Bật `<PixelSprite src={`${I}/props_front.png`} position={[0, 0, 0.04]} ... />` luôn hiển thị (bỏ điều kiện `{PROTO && ...}`).
   - Chỉnh `CANDLE_AT` & `FLAME_AT` khớp chính xác 2 chân nến đồng bên **trái** mặt bàn mới (hiện đang ở bên phải `x = 488`), và quyết định ẩn hoặc dời `crystal.png` (`x = 156`) vì bố cục bàn mới đã có ấm trà & sổ tay rất cân đối.
   - Kiểm tra trực tiếp trên browser ở cả 2 góc `stage === "inside"` và `stage === "table"` (đặc biệt căn khớp `tableRig` với lá bài DOM).

### Pha 2 — Tích Hợp Ngoại Thất Vào `ForestScene.tsx` *(Đã đủ 100% lớp tách sạch, không cần gen thêm ảnh)*
1. Copy bộ đã xử lý tại `docs/visual/nguyet-house-concept/layers_exterior/` sang `public/assets/forest/`:
   - `exterior_sky_far_640x360.png` → `sky.png` (và `exterior_sky_glow_640x360.png` → `sky_glow.png`)
   - `exterior_house_willow_640x360.png` → `house.png` (và `exterior_house_glow_640x360.png` → `house_glow.png`)
   - `exterior_ground_640x360.png` → `ground.png`
   - `exterior_near_640x360.png` → `near.png`
2. Cập nhật `src/components/scene/ForestScene.tsx`:
   - Đổi `house.png` và `house_glow.png` sang `FrameLayer` (`640×360`, `z = -1.4` / `-1.39`) vì Lầu Trăng + cây liễu cổ thụ mới nằm trên full-frame `640×360` (thay cho sprite `160×140` cũ); bỏ hoặc để trong suốt `far.png` / `mid.png` / `near_glow.png` (hoặc tách thêm `far.png` nếu muốn parallax riêng núi/trời).
   - Giữ `DoorLight` và `WarmSpill` căn đúng cửa chính `x = 320`, `Mist` trôi giữa `house` (`-1.4`) và `ground` (`-0.6`), và `Fireflies` bay giữa `ground` (`-0.6`) và `near` (`+0.6`) để nhịp dolly `forest → gate → door` trong `CameraRig.tsx` hoạt động mượt tuyệt đối.

### Pha 3 — Polish & Đồng Bộ Toàn Cục
1. Copy bộ 4 bàn tay `docs/visual/nguyet-character-concept/hands/arm_{idle,left,center,right}.png` sang `public/assets/table/` và cập nhật tọa độ `(ax, ay)` từ `arm_sprites_config.json` vào `src/lib/armSprites.ts` *(hoặc ưu tiên dùng thẳng bộ cánh tay V2 ở Pha 4 bên dưới)*.
2. Xuất lại 4 ảnh tĩnh `public/assets/fallback/{rung,trong-nha}-{ngang,doc}.png` từ bộ cảnh mới.
3. Cập nhật `public/assets/manifest.json`, dọn bỏ cờ tạm `?proto=` trong `src/lib/assets.ts` khi đã chốt production, chạy `npm run build` và kiểm tra hiển thị trên desktop (`16:9`) + mobile dọc.

### Pha 4 — Cắm Gói Nâng Cấp V2 & Tinh Chỉnh Thị Giác (Cho Nhánh `visual/nguyet-v2`)
> Đọc kèm `docs/visual/HANDOFF_NEXT_TEAM.md` và pipeline `art/nguyet_v2/build_web.py`.

1. **Thay cánh tay chỉ bài (`PointArm`):** Nạp `docs/visual/nguyet-v2-upgrades/arms/arm_point_{left,center,right}_1x.png` + `arm_point_v2_config.json` thay cho lưới ASCII `art/nguyet_v2/point_arm.py`. *(Lưu ý: nếu cho cánh tay trượt từ dưới ống tay áo của Nguyệt ngồi, cắt/ẩn phần vai áo choàng tối ở đỉnh sprite để chỉ phần ống tay bạc xếp ly + cẳng tay + bàn tay nhô ra liền mạch.)*
2. **Thay texture mặt bàn (`tabletop.png`):** Dùng `docs/visual/nguyet-v2-upgrades/tabletop/tabletop_v2_800x450.png` (và nối thêm 60px viền dưới cho `tabletop_doc.png` `800×510`), giữ nguyên hệ tọa độ đặt lá bài DOM; căn lại 2 ngọn lửa `FLAMES_AT` trong `InteriorScene.tsx` khớp đúng 2 cây nến đồng góc trên phải của bàn mới.
3. **Đồng nhất 2 mặt lưng lá bài (giải quyết mục 4 `HANDOFF_NEXT_TEAM.md`):** Dùng `docs/visual/nguyet-v2-upgrades/card_back/card_back_v2_388x724_web.png` → `public/assets/cards/card_back.png` và `card_back_v2_48x80_mini.png` → `public/assets/cards/card_mini.png`, đảm bảo mọi component (bộ bài, trải bài, lật bài) hiển thị chung 1 mặt lưng Nguyệt Môn.
4. **4 tinh chỉnh thị giác nhanh bằng code/pixel (không cần gen thêm ảnh):**
   - **Chân dung 6 biểu cảm:** Nối đủ `nguyet_expr_01..06` vào `Portrait.tsx` theo `EmotionTag` thay vì 1 biểu cảm cố định.
   - **Tách khối con cú Bấc:** Thêm 1px viền sáng ánh trăng (`#827D97`) mép trái và ánh nến (`#87643A`) mép phải thân cú để Bấc không chìm vào khung cửa gỗ tối.
   - **Đồng bộ UI & góc tay trên desktop:** Đổi nền hộp thoại từ xanh navy lạnh sang tím mận trầm (`#1B1324`) đồng bộ phòng Nguyệt Môn; khi `pointing = true` trên desktop, dịch nhẹ camera xuống `~12–16px` (hoặc thu gọn lề dưới hộp thoại) để lộ rõ cổ tay & đốm sáng đầu ngón.
   - **Trăng ngoại thất trên mobile dọc (`390×844`):** Dịch vầng trăng khuyết trên lớp `sky` sang phải `~28–32px` để không bị cắt mất nửa mép trái trên điện thoại.

---

## 4. Điểm Chạm Code & Kinh Nghiệm Kỹ Thuật Cần Nhớ

### File Code Liên Quan Trực Tiếp
- `src/components/scene/InteriorScene.tsx` — Sân khấu trong nhà (`room.png`, `props_front.png`, `Keeper`, `Owl`, `Candle`, `Crystal`, `tabletop.png`).
- `src/components/scene/ForestScene.tsx` — Sân khấu ngoài trời 6 lớp parallax (`sky`, `far`, `mid`, `house`, `ground`, `near` + `DoorLight` + `WarmSpill`).
- `src/components/scene/CameraRig.tsx` — Chuyển động dolly `forest → gate → door` và chuyển góc `inside ↔ table` (`TABLE_Z`, `ELBOWS`).
- `src/components/ui/Portrait.tsx` — Ô chân dung hội thoại và mask phát sáng mắt trăng khuyết `portrait-eye`.
- `src/lib/assets.ts` & `public/assets/manifest.json` — Đường dẫn asset & metadata kích thước.

### Quy Tắc & Lỗi Cần Tránh (Đúc Kết Từ Phiên Này)
1. **Tuyệt đối không mở hay tham chiếu bộ nhân vật cũ** (`public/assets/characters/*`, `public/assets/portrait/*`, `art/portrait_proto/*`) làm mẫu mỹ thuật — chỉ dùng bộ đã chốt trong `docs/visual/nguyet-character-concept/`.
2. **Quy tắc Pixel Art TCWS-Native:** Khóa lưới `640×360` (scale `Nearest-Neighbor`), `FASTOCTREE` không dithering (`Image.Dither.NONE`), không dùng `#000000` hay `#FFFFFF`, không thêm viền đen dày quanh vật thể. Nếu lượng tử hóa ảnh có gương mặt nhỏ, luôn bảo vệ ROI khuôn mặt bằng pass `MEDIANCUT` riêng để không bị bẹt mũi/môi.
3. **Khử ám xanh cho vải tím bán trong suốt trên `#00FF00`:** Không chỉ clamp `G <= max(R, B)` (sẽ biến rèm tím thành màu xanh ô-liu xám); dùng công thức `G = min(G, 0.72 * min(R, B) + 0.12 * max(R, B))` kết hợp nâng nhẹ kênh `B` ở vùng rèm tối.
4. **Môi trường Windows:** Dùng `;` thay vì `&&` trong PowerShell; dùng `segoeuib.ttf` / `segoeui.ttf` khi vẽ chữ tiếng Việt bằng Pillow (không dùng `georgia.ttf` hay ký tự Unicode `☾`).
