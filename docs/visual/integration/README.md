# Ghép bộ visual mới của Nguyệt vào web (nhánh `visual/nguyet-v2`, 2026-11-29)

Nguồn: `docs/visual/HANDOFF_WEB_INTEGRATION.md`, bộ nhân vật đã vá (`docs/visual/nguyet-character-concept/final_assets_fixed/`, xem `FIXES.md` ở đó) và các lớp nhà (`docs/visual/nguyet-house-concept/`).

## Dựng lại asset

```
python -X utf8 art/nguyet_fix/fix_assets.py   # vá bộ nhân vật, ra final_assets_fixed/ + art/aseprite/nguyet_v2/*.aseprite
python -X utf8 art/nguyet_v2/owl.py           # Bấc 26×30, 4 khung + glow, art/aseprite/nguyet_house_v2/bac_owl.aseprite
python -X utf8 art/nguyet_v2/build_web.py     # mọi file trong public/assets + fallback + manifest + .aseprite lớp nhà
python -X utf8 art/nguyet_v2/preview.py <dir> # ghép thử theo toạ độ cảnh để soi nhanh
```

## Đã vá trên lớp nhà (lưu ở `layers_fixed/`, lớp sửa riêng trong `art/aseprite/nguyet_house_v2/`)

| Lớp | Lỗi | Sửa |
| --- | --- | --- |
| Nhà + liễu | Hai đèn đá dưới thềm trùng với đèn trên lớp đất. Khi parallax chúng lệch nhau thành bốn đèn. | Vẽ lại phần bậc thềm ở chỗ đèn. |
| Nhà + liễu | Đáy lớp cắt cứng ở y 280. Khi máy tiến vào cửa có thể lộ khe trời. | Nối thêm 26 hàng đất dưới chân hiên, lấy đúng màu lớp đất. |
| Nhà + liễu | Mask phát sáng có cả tua liễu ánh cam, trông như than hồng. | Mask mới chỉ gồm cửa sổ tròn, cửa chính và đèn hiên. |
| Liễu tiền cảnh | Vụn rời, lỗ nhỏ, gần như đen thuần. | Bỏ vụn, vá lỗ, nâng 28% về chàm tối. |
| Rèm trong nhà | Ghế lơ lửng ở góc trái dưới, đè lên mặt bàn khi máy lia xuống. | Bỏ ghế. |
| Phòng | Trăng nằm quá cao, khung desktop không thấy. | Dời trăng xuống, lệch trái trong ô cửa tròn. |

## Quyết định thiết kế

- **Nguyệt ngồi** (theo chốt mới trong handoff): sprite `nguyet_seated_keeper_1x.png` 160×176, ghế tay vịn thấp, hai cẳng tay tì mép xa của bàn, bàn tay đan đặt lên khăn. Hàng 156 (mép dưới cẳng tay) trùng mép xa y 250; sprite vẽ ngay trước mặt bàn (z 0.005), Bấc z 0.007. Khung thở chỉ nhích phần trên cẳng tay (tay trên bàn đứng yên); chớp mắt lấp hốc mắt bằng da và vẽ nét mí cong; glow chỉ 2 pixel trăng khuyết ở mắt trái của nàng.
- **Icon Bấc trong sổ, nhật ký, trang lá bài:** cắt đầu và ngực 40×34 từ khung nghỉ (`owl_icon.png`), hiện ×1 thay vì bóp sprite 40×84 vào ô nhỏ.

- **Mặt bàn:** giữ đúng hình học của mặt bàn cũ (vòng chấm đặt bài, chiều sâu 240 px), vì lá bài DOM và tay đã khớp sẵn với nó. Khăn đổi màu theo bảng mới, đạo cụ của bàn mới đặt ở mép xa.
- **Đạo cụ lật gương:** chân nến sang phải, ấm trà và sổ sang trái. Toàn bộ hệ ánh nến của lá bài DOM (bóng đổ, quầng sáng, gradient trong `globals.css`) dựng theo nguồn sáng góc trên phải; lật đạo cụ giữ được hệ đó mà không phải viết lại.
- **Bấc chép từng pixel từ ảnh tham chiếu** (`art/nguyet_v2/ref/owl_concept_1376x768.webp`): ảnh là khung 640×360 phóng ×2,15. `art/nguyet_v2/owl_copy.py` dò lưới, lấy trung vị 2×2 ở tâm mỗi ô, cắt vùng cú (phía trời tách theo màu, phía giáp tóc, mũ trùm, áo choàng khoanh tay) và gom 23 màu lấy từ chính cú (nhóm ấm riêng để móng và mỏ giữ màu đồng). Các khung thở, chớp mắt, nghiêng đầu được sinh từ bản chép. Sprite 39×83, điểm bám (13,65) đặt lên vai (120,86); đuôi tách lớp vẽ sau Nguyệt của khung Nguyệt. Bộ cú giao kèm trong `owl/` (≈416 màu, mép vụn, mắt khe tối, móng nhoè) không dùng.
- **Bỏ quả cầu pha lê và tay chỉ trong cảnh 3D** (`keeper_point_*`): bàn mới đã có ấm trà, sổ và chân nến. Tay chỉ trên mặt bàn vẫn là lớp DOM, dùng bộ tay mới của nhóm vẽ (`docs/visual/nguyet-character-concept/hands/`: tay áo chuông trắng, vạt áo choàng, hình xăm bạc ở cổ tay). `src/lib/armSprites.ts` được sinh lại từ `arm_sprites_config.json`.
- **Chân dung 96×96 hiện ×1:** cắt từ biểu cảm 01. Khung chớp mắt lấy mắt nhắm do họa sĩ vẽ ở biểu cảm 03 (khớp với 01 khi dịch 1 px). Ô chân dung đổi cỡ để ruột là 96 px trên desktop và 64 px trên màn hẹp.
- **Camera bìa rừng:** màn dọc lùi máy (0.5) và kéo cảnh lên 60% phía trên màn để lọt trọn nhà; desktop hạ tâm khung 0.12, khối chữ tiêu đề hạ sát đáy.

## Còn lại (không thuộc phần ghép hình)

- ~~`Arm.tsx`: ở trải 10 lá tay đứng trên lá 5 khi đọc lá 1~~ đã sửa: tay dời sang làn trống khi có lá khác nằm giữa đầu ngón và lá đích, luồng bụi sáng rõ hơn; trên điện thoại tay áo mờ dần dưới thanh tiêu đề (ảnh ở `tay-chi/`).
- `nguyet_portrait_3_4`: bàn tay đưa lên cằm cần vẽ tay. Ảnh này không dùng trên web.

Ảnh chụp vòng cuối nằm ở `vong3/`: desktop 1440×810 và điện thoại 390×844 DPR3, gồm bìa rừng, lúc máy tiến vào cửa, trong nhà, mặt bàn, chân dung và tay chỉ.
