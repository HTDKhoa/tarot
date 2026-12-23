# Bàn giao: visual mới của Nguyệt và lời đọc AI (nhánh `visual/nguyet-v2`)

Cập nhật: 2026-12-23 (mục 2, 3, 6: cảnh trong nhà vẽ 2D trên khung Blender).

Đọc kèm:
- `CLAUDE.md`: bất biến của dự án;
- `docs/PERSONA.md`: giọng Nguyệt;
- `docs/visual/HANDOFF_WEB_INTEGRATION.md`: handoff gốc của nhóm vẽ;
- `docs/visual/integration/README.md`: mọi quyết định thiết kế đã chốt, kèm ảnh chụp từng vòng;
- `docs/assessment/ai-doc-mu/vong-v2-2026-11-30/README.md`: ba vòng chấm prompt lời đọc.

## 1. Trạng thái nhánh

- Nhánh `visual/nguyet-v2`, tách từ `main` ở `2ede6fb`, **chưa push, chưa deploy, chưa mở PR**.
- Đã qua `npm run typecheck`, `npm run lint`, build sạch, và `npx wrangler deploy --dry-run` (bundle ≈ 1,86 MiB gzip, dưới trần 3 MiB).
- Kiểm thử mới chỉ trên Chromium + SwiftShader (ảnh tĩnh), desktop 1440×810 và điện thoại 390×844. Chưa chạy trên GPU thật hay máy thật.

| Commit | Nội dung |
| --- | --- |
| `055c5bb` | Ghép toàn bộ bộ visual mới (rừng, nhà, trong nhà, mặt bàn, chân dung, fallback, manifest) |
| `b628111` → `0131c58` | Con cú Bấc: vẽ lại, mắt hạnh nhân, 20 màu, rồi chép từng pixel từ ảnh tham chiếu, sửa theo họa sĩ |
| `598c1a4` | Nguyệt ngồi sau bàn, hai tay đan trên khăn |
| `038e1ab` | Bấc bám vai Nguyệt ngồi (3 vòng duyệt tổng thể) |
| `6984a2e` | Tay chỉ đúng lá ở trải nhiều hàng, né lá khác |
| `4a0bfc5`, `6ae046c` | Nụ cười theo mặt M1, cả sprite trong cảnh và chân dung |
| `6766d52`, `435bef6` | Bỏ thanh ngang ở miệng, hết móm; một cánh tay cho cả hai góc nhìn |
| `4e5941f` | Tay chỉ bài là cánh tay của chính sprite ngồi; môi chân dung có khối |
| `e0cb2bd` | Lưu ảnh ghép và cấu hình cú mới nhất của nhóm vẽ, tài liệu phân tích thị giác |
| `a1e02ec` | Bản bàn giao đầu tiên (file này) |
| `6cf3136` | Gói nâng cấp V2 (Pha 4 của `HANDOFF_WEB_INTEGRATION.md`): tay chỉ bài V2 neo ở miệng tay áo, bàn nhung V2, mặt lưng Nguyệt Môn, chân dung theo cảm xúc, viền sáng cho Bấc, hộp thoại tím mận, trăng bìa rừng dời phải. Ảnh chụp ở `docs/visual/integration/v2/` |
| `306a2ce` | Prompt lời đọc qua ba vòng chấm (mục 5); tay chỉ bài sửa ba lỗi theo họa sĩ (mục 2) |

## 2. Kiến trúc cảnh

**Toạ độ chung.** Khung logic 640×360, 1 px ảnh = 0,01 đơn vị three.js. Mọi sprite đặt bằng `PixelSprite at={{x, bottom}}` (tâm ngang, mép dưới, theo pixel khung), `overscan` 1,08. Các bước máy: `forest → gate → door → inside → table` (`CameraRig.tsx`).

**Trong nhà** (`src/components/scene/InteriorScene.tsx`, `TablePlane.tsx`). Từ 2026-12-23 mọi ảnh trong nhà vẽ 2D trên cùng một khung phối cảnh dựng bằng Blender (mục 3). Toạ độ từng lớp do `ve_vat.py` ghi vào `src/lib/sceneArt.ts`, `src/lib/tableThings.ts` và do `vao_phong.py` ghi vào `src/lib/keeperArt.ts`, không sửa tay. Thứ tự z từ sau ra trước:

| z | Lớp |
| --- | --- |
| -0,8 / -0,79 | `room.png`, trên nó `moon_glow.png` và `room_glow.png` (quầng nến trên tường, lay theo ngọn lửa) |
| -0,3 | `curtains.png` |
| -0,001 | `table_wood.png` (thành bàn, chân bàn; bản dọc `table_wood_doc.png`) |
| 0 | khăn: `tabletop.png` / `tabletop_doc.png`, nghiêng theo `src/lib/tableSpace.ts` |
| 0,002 | `nguyet_bong_*.png`: bóng nàng trên khăn, tan khi bàn nghiêng đi |
| 0,003 / 0,004 | góc mặt bàn: bóng tay và cánh tay `nguyet_ban_*.png` (`TableArm`); góc mặt Nguyệt: đuôi Bấc `bac_duoi.png`, nằm sau lưng nàng |
| 0,005 | đầu `nguyet_dau.png`; cả khuôn mặt `nguyet_mat_<mí>_<miệng hoặc biểu cảm>` ở 0,0051 (đồ họa nhẹ: `nguyet_matnho_*`), mắt phát sáng `nguyet_mat_sang_*` ở 0,0062 |
| 0,0052 / 0,0053 | phần tay tì trên bàn `nguyet_duoi_*` (không thở) và thân trên `nguyet_tren_*` (thở) |
| 0,007 / 0,009 | Bấc `bac_0..3.png` và ánh mắt `bac_glow_*` |
| 0,035 | các ngọn nến |

**Máy quay chung.** Mắt đặt ở (0, -200, 64) cm tính từ mép xa mặt bàn, tiêu cự 500 px trên khung 640×360, điểm tụ (320, 88). Bàn 120×67,5 cm. `FACE` trong `tableSpace.ts` là đúng phép chiếu ấy, nên lá bài DOM và lá 3D nằm khớp khăn. Đổi máy quay thì phải đổi cả `khoi.py` lẫn `FACE`.

**Dáng tay.** 21 dáng: `nghi`, hai dáng nhấc tay `nhac_T` / `nhac_P`, chín dáng treo trên lá `treo_*` và chín dáng chạm lá. Tên dáng chỉ là tay (T = tay trái của nàng, P = tay phải) và khoảng lệch của đầu ngón so với giữa bàn tính bằng cm. `src/lib/armPose.ts` chọn dáng có đầu ngón gần cột của lá nhất, cả hai góc máy dùng chung kết quả. `Keeper` không nhảy thẳng giữa hai dáng mà đi theo `posePath`: nghỉ, nhấc cổ tay (ngón rủ theo), treo trên lá, chạm. Chỉ sang lá khác thì nhấc ngón lên treo rồi mới đưa; đổi tay thì tay cũ về nghỉ trước.

**Góc mặt bàn.** `Arm.tsx` đo lá đang đọc, ghi đích vào `armRig.want`; cảnh vẽ tay và ghi đầu ngón thật vào `armRig.tip`; `Arm.tsx` vẽ ánh sáng từ đó. Cánh tay ở góc này chỉ hiện khi thân nàng đã ra khỏi khung, để không lúc nào thấy hai bàn tay cùng chỉ. Lá bị lá khác chắn phía trên (Thập tự Celtic) thì tay dừng trên lá chắn và luồng bụi sáng dẫn xuống lá đang đọc, vì tay nằm dưới các lá DOM.

`sceneStore.pointing` (`src/lib/store.ts`, `HomeClient.tsx`) bật khi đang đọc một lá.

**Bìa rừng** (`ForestScene.tsx`, `Experience.tsx`):
- Nhà là một `FrameLayer`, có `ground_glow`; ground đặt bottom 420.
- Màn dọc: `portraitZoom 0.5` và `portraitFocus [0,-1.24]` để lọt trọn nhà. Desktop: `focus [0,-0.12]`.

**CSS** (`src/app/globals.css`):
- Ô chân dung: `--pw` 102 px (ruột 96) trên desktop, 70 px trên màn hẹp; `.card-nguyet-face` dùng cùng cỡ.
- Icon cú `.nb-owl` và `.card-paper-head img` cỡ 40×34.
- Khối tiêu đề bìa rừng hạ sát đáy.

## 3. Pipeline asset

**Cảnh trong nhà (từ 2026-12-23).** Blender chỉ làm khung tham chiếu: máy quay, chỗ đặt đồ, tầm ánh nến, đường đi của tay. Mọi thứ khách thấy là nét vẽ 2D đặt lên khung ấy. Bản ép pixel thẳng từ khối 3D đã bị chủ dự án bác (mục 6). Cần Blender 5.3 và Aseprite cài sẵn.

| Việc | Lệnh / file |
| --- | --- |
| Mở xem khung phối cảnh | `art/blender/canh/nha_nguyet.blend` |
| Dựng khối | `khoi.py` (máy quay, hình cơ bản), `phong.py` (phòng, bàn, đồ vật, Bấc), `nguyet.py` (Nguyệt; vải mô phỏng, đệm ở `vai.npz`) |
| Kết xuất số liệu từng lớp | `python -X utf8 art/blender/canh/xuat.py <thư mục làm việc> [lớp]` (lớp đã có thì bỏ qua) |
| Vẽ phòng, rèm, quầng nến | `python -X utf8 art/blender/canh/ve_phong.py <thư mục làm việc>/lop`; tranh cửa sổ, đồ trên kệ và rèm lấy từ bản vẽ tay cũ trong `art/blender/canh/ve/` |
| Vẽ bàn, khăn, ấm, tách, sổ, nến | `python -X utf8 art/blender/canh/ve_vat.py <thư mục làm việc>/lop` |
| Soi động tác tay trước khi vẽ | `python -X utf8 art/blender/canh/dong_tac.py <thư mục> <ảnh ra> chi` (hoặc `dat`): mỗi cột một khung, ba hàng ba góc nhìn |
| Vẽ tay chỉ theo khung động tác | `python -X utf8 art/blender/canh/tay_chi.py <thư mục> [mat\|ban] [to] [soi]`, ra `art/nguyet_v2/khoi/` |
| Đặt Nguyệt và Bấc (nét đã duyệt) vào phòng, ghép tay | `python -X utf8 art/nguyet_v2/vao_phong.py [ảnh soi]` |
| Ảnh dự phòng và manifest, chạy sau cùng | `python -X utf8 art/blender/canh/anh_tinh.py` |
| Bàn tay và lá cho các cảnh cận | `art/blender/shuffle.py` (xào), `dat_bo.py` (xào xong hạ cả bộ xuống khăn), `place.py` (đặt từng lá): ra số liệu rồi `paint.py` tô; `cine_bg.py` cắt nền từ `room.png`. Cả ba nhận `<thư mục> [khung,khung]`, nên chia khung ra nhiều tiến trình chạy song song |
| Soi khối trước khi vẽ | `python -X utf8 art/blender/dat_bo.py <thư mục> soi`: góc máy thật và góc từ hông |
| Ghép các cảnh cận | `art/aseprite/nguyet_shuffle/{shuffle,dat_bo,place}.lua` chạy bằng Aseprite, tham số `root` và `src` (lớp tay, lá, nền đã tô sẵn: `lop/xao`, `lop/dat_bo`, `lop/dat` cùng thư mục). `dat_bo` nối thẳng sau khung cuối của vòng xào: đổi thế tay, chỗ bộ bài hay nền của vòng xào thì phải vẽ lại cả hai, và `lop/xao/khan_xao.png` luôn là `lop/dat_bo/khan_00.png` |

- Mặt, tóc, áo và Bấc là sprite đã duyệt ở `art/nguyet_v2/web_cu/`, không lấy từ khối 3D. Mặt vẫn là lớp chép từ concept của `face_hd.py`.
- Khối người và bàn tay trong khung lấy từ Human Base Meshes của Blender (CC0), đã ghi trong `THIRD_PARTY_NOTICES.md`.
- `art/nguyet_v2/build_web.py` là bộ dựng cũ. Chạy lại sẽ ghi đè phòng và mặt bàn bằng bản cũ, nên giờ phải thêm `--cu` mới chạy. Ảnh cũ còn ở `art/nguyet_v2/web_cu/`.

**Bìa rừng, chân dung, lá bài** vẫn theo pipeline cũ dưới đây.

Nguồn vẽ là các file `.aseprite`, được dựng lại từ script. Ảnh trong `public/assets/` đều là ảnh sinh ra.

| Việc | Lệnh / file |
| --- | --- |
| Dựng toàn bộ asset web (rừng, phòng, mặt bàn, Nguyệt, chân dung, tay, icon cú, fallback, manifest, `armSprites.ts`) | `python -X utf8 art/nguyet_v2/build_web.py` |
| Chép lại Bấc từ ảnh tham chiếu | `python -X utf8 art/nguyet_v2/owl_copy.py` (nguồn `art/nguyet_v2/ref/owl_concept_1376x768.webp`) |
| Chép lại cánh tay chỉ bài từ ảnh tham chiếu | `python -X utf8 art/nguyet_v2/arm_copy.py` (ra `art/nguyet_v2/arm_v3/`) |
| Cánh tay chỉ bài (vùng tay khoét, lớp nền, chỗ đặt từng dáng) | `art/nguyet_v2/point_arm.py` (build_web gọi) |
| Mặt lưng lá bài (lấy từ bản V2 388×724 = 97×181 ×4) | `art/cards_clean.py` (`back()`), ảnh `public/assets/cards/card_back.png` |
| Vá lỗi ảnh của nhóm vẽ (lủng lỗ, mất màu…) | `art/nguyet_fix/fix_assets.py` |
| Ghép thử nhanh không cần trình duyệt | `python -X utf8 art/nguyet_v2/preview.py <thư mục ra>` |

- File nhiều lớp:
  - `art/aseprite/nguyet_v2/`: 6 biểu cảm, toàn thân đứng/ngồi, chân dung, `nguyet_seated_point.aseprite`;
  - `art/aseprite/nguyet_house_v2/`: nhà, phòng, `bac_owl.aseprite`.
- Thư mục `_layers/` là lớp trung gian, đã gitignore.
- Nếu nhóm vẽ giao lại sprite ngồi hay cú: chạy lại `build_web.py`, rồi soát lại hàng 156, điểm bám cú, và vùng tay khoét cùng chỗ đặt cánh tay trong `point_arm.py` (`zone_mask`, `FOREARM_LEFT`, `ORIGIN_FACE`). Ba thứ này dựa trên tọa độ pixel của bản hiện tại.

## 4. Cách kiểm tra

1. `npm run typecheck` và `npm run lint`.
2. Build sạch:
   ```
   rm -rf .next && NEXT_PUBLIC_SUPABASE_URL= npm run build
   ```
   Phải xóa `.next`: bản build cũ từng phục vụ CSS cũ. Biến rỗng ép chế độ demo.
3. `npx wrangler deploy --dry-run` để kiểm cỡ bundle.
4. Chụp màn bằng Playwright + Chromium, cờ `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`:
   - cỡ: 1440×810 và 390×844;
   - cảnh cần chụp: bìa rừng, lúc máy tiến vào, trong nhà, mặt bàn, chân dung, tay chỉ ở góc bàn và lúc ngẩng lên nhìn Nguyệt;
   - trải bài: chụp cả trải 3 lá và Thập tự Celtic 10 lá.

   Xem `docs/visual/integration/v2/` để biết khung hình chuẩn. Script chụp cũ nằm ngoài repo, nên viết lại theo danh sách này.
   Chụp màn trên server `tarot-demo-noai` (`.claude/launch.json`, không có khóa AI), để việc chụp không gọi Claude API.

## 5. Lời đọc AI (prompt của Nguyệt)

**File.** `src/lib/tarot/readAI.ts`. Mẫu là Sonnet 5.6 (`src/lib/claude.ts`), do chủ dự án chọn, đừng đổi nếu chưa hỏi.
- `VOICE`: giọng và ranh giới.
- `CARD_CRAFT`: cách nói về một lá.
- `READING_SYSTEM`, `CLARIFY_SYSTEM`, `CLOSING_SYSTEM`: ba việc (đọc bài, lá làm rõ, lời gom).
- Tên lá vẫn lấy từ kết quả rút (`reader.ts`), AI không đổi được lá.
- Lời AI phải qua `aiGuard.ts`; sai một chỗ thì cả phần quay về người đọc ghép câu.

**Cách một lá được nói** (sau ba vòng chấm):
- Năm bước: chỉ một chi tiết tranh → nghĩa lá đúng chiều → điều vị trí cho thấy về chuyện khách → chạm vào chuyện khách bằng chữ của khách → một việc làm cụ thể.
- Độ dài: 5–6 câu, 70–100 chữ một lá (bàn 8 lá trở lên: 3–4 câu, 45–70 chữ).
- Các ô nháp khách không thấy: `chi_tiet`, `tu_khoa`, `nghia`, `vi_tri_noi`, `ap_vao`, `viec_lam`, `hoi`. Chúng ép mẫu nhỏ nghĩ đủ bước trước khi viết `speech`.

**Cách thử prompt.** Chủ dự án muốn dùng sub-agent, không gọi API.
- Chạy `docs/assessment/ai-doc-mu/vong-v2-2026-11-30/build_cases.py <readAI.ts> <thư mục>`: script tách system prompt và dựng tin nhắn khách giống hệt production, cho ba ca lá cố định.
- Sub-agent Haiku đọc hai file đó, viết JSON.
- `build_cases.py render <thư mục>` ghép JSON thành lời khách thấy.
- Opus chấm mù 7 tiêu chí.
- Điểm qua các vòng: 5,95 (prompt cũ) → 6,71 (bản dùng bây giờ).

**Bài học, phải giữ khi sửa prompt:**
- Haiku chép nguyên văn mọi cụm được trích trong prompt, kể cả cụm bị cấm. Luật phải viết bằng lời mô tả, không trích câu xấu.
- Ví dụ mẫu không được dùng lá có trong bộ thử: một ví dụ Tám Cốc bị chép gần nguyên câu vào lời đọc.
- Phần "Tranh" trong dữ liệu luôn tả lá xuôi, nên lá ngược phải lấy nghĩa từ "Từ khóa" và "Nghĩa", không suy từ cử chỉ trong tranh.
- Mỗi ca chỉ sinh một lần, nên chênh dưới khoảng 0,3 điểm là nhiễu; muốn so chắc thì sinh nhiều lần.

## 6. Quyết định đã chốt (đừng đảo lại nếu chưa hỏi chủ dự án)

- Nguyệt **ngồi**, không đứng.
- Bấc đậu vai trái của nàng, mắt khe sắc. Chủ dự án đã bác mắt tròn. Bản chép từ ảnh tham chiếu đã thay bằng bản dựng khối 2026-12-23, giữ mắt khe và lông tím mận sẫm.
- Nụ cười: chỉ ghép **mắt** của mặt M1. Giữ môi của nhóm vẽ, nhếch hai khoé. Ghép cả miệng M1 thì mặt trông móm.
- Đạo cụ bàn lật gương: chân nến bên phải, khớp hệ bóng đổ của lá bài DOM.
- Blender chỉ là khung tham chiếu cho không gian và động tác (chủ dự án quyết 2026-12-23). Mặt, người, tay, phòng, đồ vật phải nhìn ra là tranh 2D có chiều sâu. Bản ép pixel từ khối 3D bị bác: "Quá xấu, nhìn như nghiện vậy".
- Động tác tay mới thì dựng và xem trong Blender trước, rồi mới vẽ (2026-12-23). Tay cầm bài phải kẹp thật, không hít như nam châm.
- Chân dung: lúc đang nói luôn là mặt cười M1 (chỉ mặt này có khung miệng mấp máy); nói xong câu thì đổi sang biểu cảm theo tag (`EXPRESSION` trong `Portrait.tsx`).
- Bỏ quả cầu pha lê.

Chi tiết và lý do: `docs/visual/integration/README.md`.

## 7. Việc còn mở (đã xếp theo ưu tiên)

1. **Prompt lời đọc:**
   - Bốn luật cuối (thêm sau vòng chấm 3, xem `cham-vong-3.md`) chưa qua một vòng chấm riêng: không chép việc làm của ví dụ, câu vị trí của lá ngược cùng chiều, không nối ô nháp thành câu rập khuôn, ý riêng không lặp lời khuyên.
   - Phần lá làm rõ và lời gom chỉ được nới độ dài, chưa được chấm.
   - Chưa thử bàn Thập tự Celtic 10 lá với prompt mới; số token và thời gian chờ đã tăng theo số lá nhưng chưa đo thật.
2. **Tay chỉ bài:**
   - Bản 2026-12-03 đã chụp lại ngày 2026-12-06 ở desktop 1440×810 và điện thoại 390×844, hai góc máy, đủ ba hướng (`docs/visual/arm-redraw-brief/ket-qua/trong-game/`, chụp từ bản demo một file `npm run build:demo`).
   - Trên điện thoại, ở góc mặt Nguyệt, bàn tay hướng trái chạm mép trên hộp thoại; cần xem lại trên máy thật.
   - Cần chủ dự án duyệt trên máy thật, nhất là lúc máy lia giữa hai góc (mờ chuyển 150 ms).
3. **Góc mặt bàn lúc không đọc lá** (bước quyết định / tổng kết): không thấy tay nghỉ nào trên khăn.
4. **Chưa thử trên GPU và điện thoại thật.**
5. `card_mini.png` (48×80) là khung mặt trước của lá nhỏ trong sổ (có biểu tượng chất vẽ đè), không phải mặt lưng, nên **không** thay bằng bản mini V2. Mặt lưng duy nhất trên web là `card_back.png`, đã là bản V2.
6. `nguyet_portrait_3_4`: bàn tay đưa lên cằm cần vẽ tay. Web không dùng ảnh này.
7. Dọn code: `KEEPER_MOUTH` trong `build_web.py` không còn dùng.
8. Ảnh ghép mới nhất của nhóm vẽ (`docs/visual/nguyet-character-concept/owl/`, `nguyet-house-concept/layers_interior/`, `owl_anchor_config.json`) đã lưu ở `e0cb2bd` nhưng **chưa so** với bản đang chạy trên web. Bộ cú của nhóm vẽ (≈416 màu) không dùng.
9. Khi xong: push nhánh, mở PR vào `main`, deploy. Chủ dự án tự làm phần xác thực.

## 8. Không được commit

- `.env*`, `.dev.vars`, mọi khóa API.
- `.claude/launch.json` (cấu hình máy riêng), `mcp_probe.err`, `scripts/`.
- `reference/` và ảnh cắt từ game tham chiếu (có bản quyền). Chỉ học kỹ thuật, không chép hình.
- Thư mục thử nghiệm:
  - `art/aseprite/cards/dlc/`, `art/aseprite/nguyet_portrait/`, `art/portrait_proto/`;
  - các script `art/*_v2.py`, `evidence_crops.py`, `portrait_evidence.py`, `proto_resolution.py`;
  - `docs/assessment/hien-la/`, `tay-ao/`, các GIF `xao-bai-thu-*`;
  - `docs/visual/evidence/`, `portrait/`, `proto/`, `proto_abc/`.

Ràng buộc chung vẫn giữ:
- Không thêm dịch vụ trả phí, không đưa khóa bí mật vào code.
- Không dùng CSS `filter` lên phần tử có transform 3D.
- Pixel sắc nét (nearest).
- Rút bài chỉ ở server.
- Thử prompt bằng sub-agent, không gọi Claude API (yêu cầu của chủ dự án).
