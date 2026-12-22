# Bàn giao: visual mới của Nguyệt và lời đọc AI (nhánh `visual/nguyet-v2`)

Cập nhật: 2026-11-30.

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

**Trong nhà** (`src/components/scene/InteriorScene.tsx`), thứ tự z từ sau ra trước:

| z | Lớp |
| --- | --- |
| -0,8 / -0,79 | `room.png` + `room_glow.png` |
| -0,3 | `props_front.png` |
| 0 | mặt bàn nhung V2 (`tabletop.png` 800×450, bản dọc `tabletop_doc.png` 800×510) |
| 0,003 | `owl_tail.png` (đuôi Bấc rủ sau vai) |
| 0,005 | Nguyệt ngồi `keeper_*.png` 160×176 |
| 0,0055 | `keeper_hand_rest.png` / `keeper_hand_rest_up.png` (tay áo, cẳng tay và bàn tay đan lúc nghỉ; bản `_up` đi cùng khung thở) |
| 0,002–0,004 | bóng tay (0,002), lớp lấp `keeper_point_fill.png` (0,003), cánh tay chỉ `PointArm` (0,004), đều nằm sau thân Nguyệt |
| 0,006 | glow mắt Nguyệt (×0,18) |
| 0,007 / 0,009 | Bấc và glow mắt cú |
| 0,035 | hai ngọn nến |

**Neo quan trọng.**
- Nguyệt: hàng 156 của sprite (mép dưới cẳng tay) trùng mép xa của bàn ở y 250, nên `KEEPER_AT = { x: 320, bottom: 250 - 156 + 176 }`.
- Mặt bàn: bản gốc 640×360 của nhóm vẽ đặt 1 px = 1 px khung, phủ đúng bề ngang khung; 6 hàng viền gỗ trên nằm trên y 250 (dưới cẳng tay Nguyệt); hai bên và phía dưới đệm gỗ tối dần. Bản 800×450 nhóm vẽ giao là ảnh resample (pixel không đều) nên không dùng. Hai ngọn lửa động đặt ở (543, 272) và (574, 303).
- Bấc: điểm bám trong sprite cú `[13, 66]` đặt vào `[120, 86]` của sprite Nguyệt. Số liệu nằm ở `art/nguyet_v2/_meta.json` (`owl_feet`, `owl_feet_sprite`). Khung ngẩng đầu của Nguyệt dịch Bấc lên 1 px.

**Cánh tay chỉ bài** (cập nhật 2026-12-03 — nối tay áo liền vai từ `arm_v3/`):
- Vì sao sửa lại bản 2026-12-01: ở bản gốc `arm_v3/`, hướng trái/phải có đoạn ống tay áo trên bẻ gập mạnh và chéo góc lớn (hướng phải thòi khuỷu ra ngoài vai áo choàng & tay vịn ghế, hướng giữa để khoảng tối hở hai bên ống tay).
- Cách làm hiện tại (`art/nguyet_v2/point_arm.py`): giữ nguyên cẳng tay + gấu tay áo loe + bàn tay trái úp sấp của `arm_v3/` (xoay mịn +6° cho trái và -15° cho phải trên nền 4× rồi lượng tử hóa về đúng 14 màu khoá), may nối ống tay áo xếp ly trên bám khít khe vai áo choàng vàng -> gấu tay áo nên cánh tay đi thẳng liền mạch từ vai, không còn vết bẻ gãy hay khoảng tối hở bên cạnh.
- Tách hai bộ ảnh cùng kích thước 104×96 để mỗi góc máy đúng tỷ lệ và trục:
  - Góc mặt Nguyệt (`keeper_point_{left,center,right}.png`): neo tại `ORIGIN_FACE = (74, 118)` (`sleeveX = 314, sleeveY = 212`), đầu ngón dừng ở khung (323, 294), (361, 297), (397, 299). Hướng phải có thêm `keeper_point_right_front.png` vẽ phần da đặt trước mép áo ngoài nếu chạm rìa.
  - Góc mặt bàn (`keeper_table_{left,center,right}.png`): kéo thẳng ống tay áo dọc trục cẳng tay lên tận y=0 (`reach` 74–76 hàng). Khi ở góc bàn, `Arm.tsx` chọn hướng theo vị trí lá so với tâm trải bài (trái/giữa/phải) kể cả khi sổ của Bấc đẩy trải bài sang trái, và gửi toạ độ ngang `want.x` để `tableArm` di chuyển thẳng lên phía trên lá đang đọc.
- Số liệu nằm ở `src/lib/armSprites.ts` (`POINT_ARM`, `armTipX`, `armFaceTipY`, `tax`/`tay` cho góc bàn). File này do `build_web.py` sinh, không sửa tay.
- `src/components/ui/Arm.tsx` không vẽ tay DOM. Nó chọn hướng theo tâm trải bài (`left`/`center`/`right`), tính cột `x` và hàng vươn tới (`REACH_ROWS`, `REACH_GAP`, né thanh tiêu đề), ghi vào `armRig.want`, rồi vẽ đốm sáng đầu ngón và luồng bụi sáng tới lá từ `armRig.tip`.
  - `REACH_ROWS` 43: đủ sâu để thấy chỗ cẳng tay chui ra từ gấu tay áo, không thành bàn tay cụt.
  - Trên điện thoại, tầm vươn bị thanh tiêu đề chặn trước, nên số này ít tác dụng.
- Cầu nối 3D ↔ DOM nằm ở `src/lib/armRig.ts`. CameraRig ghi mốc chiếu `ELBOWS`, `face`, `viewTop`, `tableTop`; cảnh 3D ghi `tip` và `faceShift`.
- `sceneStore.pointing` (`src/lib/store.ts`, `HomeClient.tsx`) bật khi đang đọc một lá. Khi tắt, Nguyệt về thế đan tay.

**Bìa rừng** (`ForestScene.tsx`, `Experience.tsx`):
- Nhà là một `FrameLayer`, có `ground_glow`; ground đặt bottom 420.
- Màn dọc: `portraitZoom 0.5` và `portraitFocus [0,-1.24]` để lọt trọn nhà. Desktop: `focus [0,-0.12]`.

**CSS** (`src/app/globals.css`):
- Ô chân dung: `--pw` 102 px (ruột 96) trên desktop, 70 px trên màn hẹp; `.card-nguyet-face` dùng cùng cỡ.
- Icon cú `.nb-owl` và `.card-paper-head img` cỡ 40×34.
- Khối tiêu đề bìa rừng hạ sát đáy.

## 3. Pipeline asset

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
- Bấc **chép từng pixel** từ ảnh tham chiếu (23 màu), mắt khe sắc, đậu vai trái của nàng. Chủ dự án đã bác mắt tròn.
- Nụ cười: chỉ ghép **mắt** của mặt M1. Giữ môi của nhóm vẽ, nhếch hai khoé. Ghép cả miệng M1 thì mặt trông móm.
- Đạo cụ bàn lật gương: chân nến bên phải, khớp hệ bóng đổ của lá bài DOM.
- Cánh tay chỉ bài giữ đúng tầm vươn của ảnh, không kéo dài ống tay áo (đã thử, ra ống sọc cứng và gãy khớp). Không gắn cẳng tay vào tay áo dáng nghỉ của sprite ngồi (gập 90 độ ở cổ tay áo).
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
