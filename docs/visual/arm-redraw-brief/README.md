# Brief vẽ lại cánh tay chỉ bài của Nguyệt (gửi ChatGPT / Gemini)

**Vấn đề:** bộ tay V2 vẽ dáng tay buông thõng. Ống tay áo rủ thẳng đứng, cẳng tay bẻ ngoặt ra từ cạnh gấu tay áo, nên ghép vào dáng ngồi trông như tay bị gãy (xem [ref3](ref3_tay_hien_tai_SAI.png)).

**Cần:** ba hình tay mới (trái, giữa, phải). Cẳng tay duỗi thẳng một trục từ miệng tay áo ra khăn. Sau đó Claude chép từng pixel bằng Aseprite theo bảng màu khoá, như đã làm với Bấc.

## Ảnh đính kèm khi gửi

Đính kèm [ref0_tong_hop.png](ref0_tong_hop.png) (gộp cả năm ảnh). Nếu công cụ nhận nhiều ảnh thì gửi riêng từng ảnh, theo thứ tự:

| File | Nội dung |
| --- | --- |
| [ref1_nguyet_ngoi.png](ref1_nguyet_ngoi.png) | Nguyệt ngồi trong game (×4), khoanh chỗ cánh tay chui ra |
| [ref2_truc_tay_ba_huong.png](ref2_truc_tay_ba_huong.png) | Trục cẳng tay mong muốn cho ba hướng, độ dài |
| [ref3_tay_hien_tai_SAI.png](ref3_tay_hien_tai_SAI.png) | Tay hiện tại, dáng sai (để AI biết tránh) |
| [ref4_chat_lieu_giu_lai.png](ref4_chat_lieu_giu_lai.png) | Tay cũ: giữ màu da, hình xăm, nhẫn, móng, vải; bỏ dáng |
| [ref5_bang_mau.png](ref5_bang_mau.png) | 16 màu khoá |

![Tờ tham chiếu gộp](ref0_tong_hop.png)

## Prompt (dán nguyên văn)

```
I'm attaching 5 reference images from my pixel-art tarot game (REF 1 to REF 5). Please draw ONE new image: a pixel-art sprite sheet of a single arm in three poses, for the seated character Nguyet in REF 1.

What to draw:
- Her LEFT arm (on the viewer's right side of REF 1), reaching forward over the table to point at the table cloth. The arm comes out of the sleeve opening circled in REF 1.
- Three poses side by side, in this order, each in its own column with empty space between them: LEFT, CENTER, RIGHT. They follow the three arrows in REF 2: the forearm points about 35 degrees toward the viewer's left, straight toward the viewer, and about 35 degrees toward the viewer's right.
- Each pose, from top to bottom:
  1. a short straight piece of her wide white-lavender pleated sleeve (about 25 art pixels long), cut off flat at the top edge (in the game that part hides behind her body);
  2. the sleeve opening with a soft cuff edge;
  3. a bare forearm coming STRAIGHT out of the sleeve along the same axis as the sleeve;
  4. a hand, palm down, index finger extended and touching toward the table, the other three fingers curled under, thumb tucked in.
- The sleeve piece, forearm and hand all lie on ONE straight line, the arrow in REF 2. No elbow, no bend or kink at the cuff, no sleeve hanging straight down, no cape or shoulder.
- Length from sleeve opening to fingertip: about 60 art pixels. Forearm about 9 art pixels wide, hand about 14 art pixels wide. This matches the scale of the character in REF 1.
- Camera: from the front and slightly above (the same view as the table in REF 1). Use a little foreshortening for the CENTER pose.

Details to keep from REF 4: warm skin tones; a thin silver crescent-moon tattoo on the wrist and the back of the hand; a thin gold ring on the index finger; lavender-grey nails; white-lavender pleated sleeve fabric with soft folds along the arm.

Style and format:
- True pixel art matching REF 1: crisp square pixels, no anti-aliasing, no blur, no soft gradients, no painterly brush strokes.
- Draw it big: every art pixel must be an exact 4x4 block of screen pixels, aligned to a 4-pixel grid.
- Use ONLY the 16 colours in REF 5. A slightly darker outline only around the outer silhouette.
- Light: warm candlelight from the upper right, a faint cool moonlight rim on the left edge.
- Background: flat pure green #00FF00, with no shadow, no floor and no texture.
- No text, no labels, no watermark, no sparkle logo, no extra fingers.
```

## Prompt sửa (dùng khi ảnh đầu chưa đạt; ghi rõ lỗi vào chỗ ngoặc)

```
Close, but please fix: [ví dụ: the CENTER forearm bends at the cuff / the sleeve hangs straight down / pixels are blurry / colours outside the palette / the hand has 6 fingers]. Keep everything else the same. Sleeve, forearm and hand must stay on one straight line, pixel art on an exact 4x4 grid, only the 16 colours in REF 5, flat #00FF00 background.
```

## Bản tiếng Việt (để đọc, không cần gửi)

Vẽ tay trái của Nguyệt (bên phải người xem), vươn ra trước, chỉ xuống khăn bàn. Ba dáng xếp ngang theo thứ tự trái, giữa, phải, theo ba mũi tên ở [ref2](ref2_truc_tay_ba_huong.png).

Mỗi dáng, từ trên xuống:
- một đoạn ống tay áo trắng xếp ly, cắt phẳng ở đầu trên (trong game đoạn này khuất sau thân nàng);
- miệng tay áo;
- cẳng tay trần ló thẳng ra theo đúng trục của ống tay áo;
- bàn tay úp, ngón trỏ duỗi, ba ngón co, ngón cái gập vào.

Cả cánh tay nằm trên một đường thẳng: không khuỷu, không gãy ở cổ tay áo, không vạt áo rủ.

Kích thước và kiểu vẽ:
- Từ miệng tay áo đến đầu ngón khoảng 60 pixel ở cỡ thật.
- Pixel art thật, mỗi pixel là một khối 4×4, chỉ dùng 16 màu khoá.
- Nền xanh lá #00FF00.

## Chọn ảnh nào để gửi lại

Chấm trên ảnh phóng to:
- [ ] Ống tay áo, cẳng tay và bàn tay thẳng hàng ở cả ba dáng; không thấy khuỷu hay chỗ gãy.
- [ ] Bàn tay úp, chỉ một ngón trỏ duỗi, đủ năm ngón, không méo.
- [ ] Ba dáng cùng cỡ, cùng độ dài.
- [ ] Pixel vuông, đều; không nhoè, không chuyển màu mịn. Lệch lưới một chút thì Claude sửa được.
- [ ] Màu gần bảng khoá. Lệch nhẹ không sao, Claude ép về 16 màu khi chép.
- [ ] Nền xanh phẳng, không bóng đổ, không chữ.

Gửi lại cho Claude:
- ảnh gốc độ phân giải cao nhất, không chụp màn hình;
- nếu có nhiều bản tốt thì gửi 2–3 bản để ghép phần đẹp nhất của mỗi bản.

## Sau khi có ảnh (phần Claude làm)

1. Dò lưới pixel, lấy trung vị từng ô, ép về 16 màu khoá (cách của `art/nguyet_v2/owl_copy.py`).
2. Tách ba dáng, sửa tay các chỗ lỗi trong Aseprite (`art/aseprite/nguyet_v2/nguyet_seated_point.aseprite`).
3. Đặt điểm neo ở miệng tay áo, ghép vào `art/nguyet_v2/point_arm.py`, dựng lại bằng `build_web.py`.
4. Chụp kiểm tra góc mặt Nguyệt và góc mặt bàn, ba hướng, desktop và điện thoại.

Ảnh tham chiếu dựng lại được bằng `python -X utf8 docs/visual/arm-redraw-brief/build_refs.py docs/visual/arm-redraw-brief` (lấy sprite thật trong `public/assets/characters/`).

## Kết quả

Ảnh Gemini dùng để chép: [ket-qua/gemini_v1.webp](ket-qua/gemini_v1.webp) (bản lưu cho pipeline: `art/nguyet_v2/ref/arm_point_ref_1376x768.webp`).

![Trước và sau](ket-qua/truoc_sau.png)

Hai điều rút ra khi đưa vào game (2026-12-01), khác với kế hoạch ở trên:
- Chỉ thay cẳng tay thì vẫn gập. Tay áo của sprite ngồi mở sang ngang (dáng nghỉ), nên phải bỏ cả tay áo đó khi chỉ bài và để cánh tay mới mang ống tay áo của chính nó, chui ra từ dưới mép áo choàng.
- Bàn tay phải chép đúng từng ô của ảnh tham chiếu, không vẽ lại. Ảnh tham chiếu vẽ nhầm dáng giữa thành tay phải, nên dáng đó được lật gương. Dáng phải giữ nguyên, không lấy bằng cách lật gương dáng trái.

Bản chép nằm ở `art/nguyet_v2/arm_v3/` (sinh bởi `art/nguyet_v2/arm_copy.py`).

Ngày 2026-12-03 tay được sửa tiếp:
- Đoạn ống tay áo trên của bản chép được thay bằng ống tay áo nối liền vai áo choàng.
- Cẳng tay, gấu tay áo và bàn tay vẫn lấy từ `arm_v3/`.
- Bản tinh chỉnh từng pixel trong Aseprite nằm ở `art/nguyet_v2/arm_refined/face_*.png`.
- Góc mặt bàn có bộ ảnh riêng (`keeper_table_*.png`), ống tay áo kéo thẳng tới mép trên màn.

Cách ghép nằm ở `art/nguyet_v2/point_arm.py`. Hàng dưới của ảnh trên là bản hiện tại.

Ảnh chụp trong game (server dev chế độ demo, không gọi AI):

| Cỡ màn | Nhìn Nguyệt | Nhìn mặt bàn |
| --- | --- | --- |
| Desktop 1440×810 | [tóm tắt](ket-qua/trong-game/tom-tat_desktop_mat-nguyet.png) | [tóm tắt](ket-qua/trong-game/tom-tat_desktop_mat-ban.png) |
| Điện thoại 390×844 | [tóm tắt](ket-qua/trong-game/tom-tat_dien-thoai_mat-nguyet.png) | [tóm tắt](ket-qua/trong-game/tom-tat_dien-thoai_mat-ban.png) |

Ảnh đủ khung của từng lá nằm trong [ket-qua/trong-game/](ket-qua/trong-game/).
