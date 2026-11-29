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

- **Mặt bàn:** giữ đúng hình học của mặt bàn cũ (vòng chấm đặt bài, chiều sâu 240 px), vì lá bài DOM và tay đã khớp sẵn với nó. Khăn đổi màu theo bảng mới, đạo cụ của bàn mới đặt ở mép xa.
- **Đạo cụ lật gương:** chân nến sang phải, ấm trà và sổ sang trái. Toàn bộ hệ ánh nến của lá bài DOM (bóng đổ, quầng sáng, gradient trong `globals.css`) dựng theo nguồn sáng góc trên phải; lật đạo cụ giữ được hệ đó mà không phải viết lại.
- **Bấc theo concept cú mới** (`docs/visual/nguyet-character-concept/owl/`): cú mận đen, đĩa mặt xám hình tim, mắt vàng dưới mày chữ V, hai túm lông tai, đốm sao bạc trên cánh. Sprite giao kèm là ảnh thu nhỏ còn nhiễu (≈416 màu, mép vụn, đỉnh đầu dẹt, mắt là hai khe tối, móng nhoè, khung thở trùng khung nghỉ). Bản dùng trên web vẽ lại bằng hình khối, giữ cỡ 48×88 và tư thế (`art/nguyet_v2/owl_v2.py`, 20 màu, sáng từ phía nến bên phải; mắt hạnh nhân mí nặng và móng vẽ tay từng pixel). Điểm chân (21,68) đặt lên vai (121,72) của khung Nguyệt.
- **Bỏ quả cầu pha lê và tay chỉ trong cảnh 3D** (`keeper_point_*`): bàn mới đã có ấm trà, sổ và chân nến. Tay chỉ trên mặt bàn vẫn là lớp DOM, dùng bộ tay mới của nhóm vẽ (`docs/visual/nguyet-character-concept/hands/`: tay áo chuông trắng, vạt áo choàng, hình xăm bạc ở cổ tay). `src/lib/armSprites.ts` được sinh lại từ `arm_sprites_config.json`.
- **Chân dung 96×96 hiện ×1:** cắt từ biểu cảm 01. Khung chớp mắt lấy mắt nhắm do họa sĩ vẽ ở biểu cảm 03 (khớp với 01 khi dịch 1 px). Ô chân dung đổi cỡ để ruột là 96 px trên desktop và 64 px trên màn hẹp.
- **Camera bìa rừng:** màn dọc lùi máy (0.5) và kéo cảnh lên 60% phía trên màn để lọt trọn nhà; desktop hạ tâm khung 0.12, khối chữ tiêu đề hạ sát đáy.

## Còn lại (không thuộc phần ghép hình)

- `Arm.tsx`: ở trải 10 lá, tay giữ trong vùng cử chỉ gần mép trên. Khi đọc lá ở giữa, đầu ngón nằm ngay trên lá 5, và luồng bụi sáng dẫn tới lá đích khá mờ. Đây là logic có sẵn từ trước.
- `nguyet_portrait_3_4`: bàn tay đưa lên cằm cần vẽ tay. Ảnh này không dùng trên web.

Ảnh chụp vòng cuối nằm ở `vong3/`: desktop 1440×810 và điện thoại 390×844 DPR3, gồm bìa rừng, lúc máy tiến vào cửa, trong nhà, mặt bàn, chân dung và tay chỉ.
