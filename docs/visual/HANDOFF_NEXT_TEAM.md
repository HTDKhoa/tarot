# Bàn giao: visual mới của Nguyệt trên web (nhánh `visual/nguyet-v2`)

Ngày bàn giao: 2026-11-29. Đọc kèm `CLAUDE.md` (bất biến của dự án), `docs/visual/HANDOFF_WEB_INTEGRATION.md` (handoff gốc của nhóm vẽ) và `docs/visual/integration/README.md` (mọi quyết định thiết kế đã chốt, kèm ảnh chụp từng vòng).

## 1. Trạng thái nhánh

- Nhánh `visual/nguyet-v2`, tách từ `main` ở `2ede6fb`, 16 commit, **chưa push, chưa deploy, chưa mở PR**.
- Đã qua `npm run typecheck`, `npm run lint`, build sạch, và `npx wrangler deploy --dry-run` (bundle ≈ 1,94 MiB gzip, dưới trần 3 MiB).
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

## 2. Kiến trúc cảnh

**Toạ độ chung.** Khung logic 640×360, 1 px ảnh = 0,01 đơn vị three.js. Mọi sprite đặt bằng `PixelSprite at={{x, bottom}}` (tâm ngang, mép dưới, theo pixel khung), `overscan` 1,08. Các bước máy: `forest → gate → door → inside → table` (`CameraRig.tsx`).

**Trong nhà** (`src/components/scene/InteriorScene.tsx`), thứ tự z từ sau ra trước:

| z | Lớp |
| --- | --- |
| -0,8 / -0,79 | `room.png` + `room_glow.png` |
| -0,3 | `props_front.png` |
| 0 | mặt bàn |
| 0,003 | `owl_tail.png` (đuôi Bấc rủ sau vai) |
| 0,005 | Nguyệt ngồi `keeper_*.png` 160×176 |
| 0,0055 | `keeper_hand_rest.png` (cẳng tay và bàn tay đan, lúc nghỉ) |
| quanh 0,006 | glow mắt Nguyệt (×0,18), cánh tay chỉ `PointArm` và lớp lấp `keeper_point_fill.png` |
| 0,007 / 0,009 | Bấc và glow mắt cú |
| 0,035 | hai ngọn nến |

**Neo quan trọng.**
- Nguyệt: hàng 156 của sprite (mép dưới cẳng tay) trùng mép xa của bàn ở y 250, nên `KEEPER_AT = { x: 320, bottom: 250 - 156 + 176 }`.
- Bấc: điểm bám trong sprite cú `[13, 66]` đặt vào `[120, 86]` của sprite Nguyệt. Số liệu nằm ở `art/nguyet_v2/_meta.json` (`owl_feet`, `owl_feet_sprite`). Khung ngẩng đầu của Nguyệt dịch Bấc lên 1 px.

**Cánh tay chỉ bài**, một cánh tay cho cả hai góc máy:
- `PointArm` (trong InteriorScene) vẽ `keeper_point_{left,center,right}.png`.
- Cánh tay trượt dọc trục của nó qua miệng ống tay áo, theo công thức trong `src/lib/armSprites.ts` (`POINT_ARM`, `armTipX`). File này do `build_web.py` sinh, không sửa tay.
- `src/components/ui/Arm.tsx` không vẽ tay DOM nữa. Nó chọn hướng (`left`/`center`/`right`) và hàng vươn tới (`REACH_ROWS`, `REACH_GAP`, né thanh tiêu đề), ghi vào `armRig.want`, rồi vẽ đốm sáng đầu ngón và luồng bụi sáng tới lá từ `armRig.tip`.
- Cầu nối 3D ↔ DOM nằm ở `src/lib/armRig.ts`. CameraRig ghi mốc chiếu `ELBOWS` và `face`; cảnh 3D ghi `tip`.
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
| Lưới vẽ cánh tay chỉ bài | `art/nguyet_v2/point_arm.py` (build_web gọi) |
| Vá lỗi ảnh của nhóm vẽ (lủng lỗ, mất màu…) | `art/nguyet_fix/fix_assets.py` |
| Ghép thử nhanh không cần trình duyệt | `python -X utf8 art/nguyet_v2/preview.py <thư mục ra>` |

- File nhiều lớp:
  - `art/aseprite/nguyet_v2/`: 6 biểu cảm, toàn thân đứng/ngồi, chân dung, `nguyet_seated_point.aseprite`;
  - `art/aseprite/nguyet_house_v2/`: nhà, phòng, `bac_owl.aseprite`.
- Thư mục `_layers/` là lớp trung gian, đã gitignore.
- Nếu nhóm vẽ giao lại sprite ngồi hay cú: chạy lại `build_web.py`, rồi soát lại hàng 156, điểm bám cú, và vùng khoét cẳng tay trong `point_arm.py` (`HOLE`, `PIVOT`). Ba thứ này dựa trên tọa độ pixel của bản hiện tại.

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

   Xem `docs/visual/integration/vong3/` và `tay-chi/` để biết khung hình chuẩn. Script chụp cũ nằm ngoài repo, nên viết lại theo danh sách này.

## 5. Quyết định đã chốt (đừng đảo lại nếu chưa hỏi chủ dự án)

- Nguyệt **ngồi**, không đứng.
- Bấc **chép từng pixel** từ ảnh tham chiếu (23 màu), mắt khe sắc, đậu vai trái của nàng. Chủ dự án đã bác mắt tròn.
- Nụ cười: chỉ ghép **mắt** của mặt M1. Giữ môi của nhóm vẽ, nhếch hai khoé. Ghép cả miệng M1 thì mặt trông móm.
- Đạo cụ bàn lật gương: chân nến bên phải, khớp hệ bóng đổ của lá bài DOM.
- Hình học mặt bàn giữ như cũ, vì lá DOM khớp với nó.
- Bỏ quả cầu pha lê.

Chi tiết và lý do: `docs/visual/integration/README.md`.

## 6. Việc còn mở (đã xếp theo ưu tiên)

1. **Tay chỉ ở góc mặt Nguyệt trên desktop còn nhạt.** Chỉ 14 hàng khăn lộ trên hộp thoại, nên chỉ thấy bàn tay vừa ló khỏi ống tay áo. Ba hướng chỉ khác nhau vài pixel ở góc này. Hướng xử lý: hạ máy ở góc mặt, thu hộp thoại, hoặc vẽ thêm tư thế giơ tay cao hơn. Chủ dự án đã phàn nàn nhiều lần về tay, nên ưu tiên số một.
2. **Góc mặt bàn lúc không đọc lá** (bước quyết định / tổng kết): không thấy tay nghỉ nào trên khăn.
3. **Chưa thử trên GPU và điện thoại thật.** Chưa chụp riêng trải 3 lá sau lần sửa tay cuối của `4e5941f`.
4. Hai mặt lưng lá bài khác nhau. Lỗi này có từ trước nhánh này.
5. `nguyet_portrait_3_4`: bàn tay đưa lên cằm cần vẽ tay. Web không dùng ảnh này.
6. Dọn code: `KEEPER_MOUTH` trong `build_web.py` không còn dùng.
7. Ảnh ghép mới nhất của nhóm vẽ (`docs/visual/nguyet-character-concept/owl/`, `nguyet-house-concept/layers_interior/`, `owl_anchor_config.json`) đã lưu ở `e0cb2bd` nhưng **chưa so** với bản đang chạy trên web. Bộ cú của nhóm vẽ (≈416 màu) không dùng.
8. Khi xong: push nhánh, mở PR vào `main`, deploy. Chủ dự án tự làm phần xác thực.

## 7. Không được commit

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
