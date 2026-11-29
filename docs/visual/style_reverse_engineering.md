# Phân tích phong cách: kỹ thuật học từ The Cosmic Wheel Sisterhood

Ngày 2026-11-28. Ảnh bằng chứng ở `docs/visual/evidence/` (cắt từ ảnh chụp game trong `reference/`, thu về pixel logic, phóng ×4 hoặc ×2; tạo lại bằng `python art/evidence_crops.py`). Mỗi phát hiện ghi: bằng chứng, vị trí, kỹ thuật, vì sao hiệu quả, quy tắc cho Nguyệt Tarot, ví dụ áp vào asset thật. Chỉ học **kỹ thuật**; không lấy nhân vật, căn phòng hay đồ vật của game ấy.

Số đo chung: màn chơi là khung logic 640×360 phóng ×3; mỗi chi tiết cắt ra dùng 8–57 màu (mặt chân dung 25–42, kệ lọ 57, bầu trời 8).

## A. Kỹ thuật pixel

**A1. Mặt không có viền đen; đường viền mặt là tông tối của da hoặc của tóc.**
- *Bằng chứng:* `E20_mat-toc-dai`, `E19_mat-kinh`; má, cằm, sống mũi.
- *Kỹ thuật:* mép mặt giáp tóc dùng tông da tối nhất, giáp nền dùng màu nền; mũi chỉ là một dải tông bóng một bên và 1 pixel lỗ mũi.
- *Vì sao:* viền đen quanh mặt nhỏ làm mặt bị "đóng hộp", ăn mất 30% diện tích. Viền bằng tông của chính vật giữ mặt mềm và rộng.
- *Quy tắc:* trên mặt và tay không dùng mực `#160c1c`; mực chỉ cho bóng ngoài của khối lớn (mũ trùm) khi nằm trên nền sáng.
- *Áp vào:* mặt Nguyệt mới (prototype C) dựng từ 4 tông da, mép mặt giáp tóc bạc dùng tông da tối.

**A2. Mắt được dựng bằng mí trên dày, không vẽ viền tròn.**
- *Bằng chứng:* `E20`, `E19`, `E17`.
- *Kỹ thuật:* một nét mí trên tối dày 2 px kéo chéo xuống đuôi mắt; tròng 2 tông, có 1 pixel sáng; lòng trắng chỉ 1–2 pixel hai bên; lông mày một nét 1–2 px. Biểu cảm đến từ độ nghiêng của mí và lông mày, không từ con ngươi.
- *Vì sao:* ở cỡ 10–14 px, viền tròn quanh mắt thành vòng nhòe; nét mí trên đọc ra ngay hướng nhìn và tâm trạng.
- *Quy tắc:* mắt Nguyệt cao 3–4 px: mí trên 2 px, tròng 2 px, 1 pixel sáng. Biểu cảm đổi bằng lông mày (3 kiểu) và mí (mở, khép nửa, cong cười).
- *Áp vào:* mắt trái Nguyệt thường, mắt phải nửa khuất sau tóc mái vẫn để lộ đồng tử hình trăng khuyết (bản sắc riêng).

**A3. Tóc là khối lớn và vài nét sợi, không vẽ từng sợi.**
- *Bằng chứng:* `E20` (tóc thẳng bạc: một mảng sáng + 1 px nét tối chạy dọc theo dòng tóc); `E19` (tóc xoăn: cụm tròn như mây, mỗi cụm 3 tông, mép sáng phía nguồn sáng).
- *Vì sao:* khối tóc cho silhouette; nét sợi 1 px cho chất liệu mà không thành nhiễu.
- *Quy tắc:*
  - Tóc chia thành 3–6 lọn, mỗi lọn là một khối có tông sáng ở mép nhận sáng.
  - Nét sợi 1 px dài tối thiểu 4 px; không có pixel lẻ trong tóc.
- *Áp vào:* tóc Nguyệt hiện là nhiều nét sợi rời trên hốc đen; bản mới là 4 lọn bạc ánh tím lộ dưới mũ, mái chéo che nửa mắt phải.

**A4. Đồ vật nhỏ: 2–3 tông, một pixel sáng, một dải bóng đổ.**
- *Bằng chứng:* `E01_ke-lo` (lọ thủy tinh), `E16_hop-go`, `E02_dong-ho`.
- *Kỹ thuật:*
  - Lọ là khối màu của thứ bên trong; mép trên trái có 1–2 pixel sáng (thủy tinh); nắp một tông khác.
  - Mặt trước của kệ là một dải sáng 1 px, ngay dưới kệ là một dải bóng tối 1–2 px trên tường.
  - Mỗi lọ khác cỡ và dáng.
- *Vì sao:* đọc được chất liệu chỉ nhờ vị trí điểm sáng; dải bóng dưới kệ làm kệ nổi khỏi tường.
- *Quy tắc:* mọi đồ vật đặt trên mặt phẳng đều có bóng tiếp xúc 1 px; mỗi đồ vật có 1 pixel sáng phía nguồn sáng gần nhất; không có hai đồ vật cạnh nhau cùng cỡ.
- *Áp vào:* kệ lọ của Nguyệt hiện có 9 lọ gần cùng dáng, cùng nhãn chữ "1"; bản mới mỗi lọ một dáng, có pixel sáng theo phía nến.

**A5. Đường chéo và đường cong theo bậc đều.**
- *Bằng chứng:* `E14_luoi-cua-so` (lưới chéo 1:1 đều), `E07` (vết nứt cong).
- *Kỹ thuật:* đường chéo dùng bậc 1:1 hoặc 2:1 không lẫn; đường cong tăng hoặc giảm độ dài bậc đều (1-1-2-3-4).
- *Vì sao:* bậc không đều tạo răng cưa.
- *Quy tắc:* kiểm mọi đường dài hơn 6 px bằng mắt ở ×4 trước khi duyệt.

**A6. Dither gần như không có; texture bằng nét ngắn có hướng.**
- *Bằng chứng:* `E05_san-tham` (vân gỗ là đoạn 3–8 px cùng hướng ván), `E11_ao-hoa-van` (hoa văn vải là dấu cộng 3×3 lặp).
- *Quy tắc:* bỏ dither Bayer trên vật liệu (chỉ giữ cho bầu trời và sương); vân gỗ là nét ngắn cùng hướng ván, mật độ thưa dần ra xa nguồn sáng.

## B. Màu

**B1. Bóng xoay sắc về tím hoặc đỏ, sáng xoay về cam hoặc lam tùy chất liệu.**
- *Bằng chứng (đo):*
  - da `E20`: tông tối sắc 1–7°, tông sáng 25–30°;
  - vải `E11`: tông tối 270°, tông sáng 240°;
  - tóc `E19`: tông sáng nhất giảm độ bão hòa 0,63 → 0,34.
- *Vì sao:* khối có thể tích với ít tông; bóng ấm-lạnh tạo không khí.
- *Quy tắc:* mỗi dải màu 3–5 tông; tông tối xoay 15–30° về tím đỏ; tông sáng xoay về vàng (vật ấm) hoặc giữ sắc và giảm độ bão hòa (vật sáng).
- *Áp vào:* dải gỗ tường của Nguyệt hiện là nâu tối đơn sắc; bản mới tối về nâu tím, sáng về cam mật ong ở vùng nến.

**B2. Nền là vùng nghỉ: tối, ít bão hòa, ít tương phản.**
- *Bằng chứng:* `E01` (tường mận: mọi tông sáng 0,17–0,35, bão hòa 0,24–0,43), `E08` (trời: 8 màu).
- *Quy tắc:*
  - Tường và trần chiếm khoảng 60% khung nhưng chỉ dùng khoảng 20% số màu, tương phản thấp.
  - Độ bão hòa cao chỉ cho vật phát sáng và điểm nhấn (đá quý, nhãn sách, lửa).

**B3. Một màu nhấn lạnh trong cảnh ấm.**
- *Bằng chứng:* `E01`/`E04` (cây xanh ngọc trong phòng đỏ mận), `E10` (ngọc lục bảo trên áo be).
- *Quy tắc:* phòng của Nguyệt ấm (gỗ, nến), màu nhấn lạnh là xanh trăng (cửa sổ, lọ thủy tinh, đá trên dây chuyền), không quá 5% diện tích.

## C. Nhân vật
- **C1. Chân dung tách khỏi nhân vật trong cảnh.** Chân dung hội thoại là một bản vẽ lớn riêng (`E09`, `E17`–`E20`: mặt rộng khoảng 40–60 px logic), còn nhân vật trong cảnh nhỏ và đơn giản (`E05`: khoảng 12 px). *Quy tắc:* Nguyệt trong cảnh (160×176) cần mặt đọc được biểu cảm ở cỡ khoảng 24 px; ô chân dung về sau nên vẽ riêng, không cắt từ sprite.
- **C2. Silhouette mang cá tính:** mũ rộng có cây cắm (`E18`), tóc xoăn mây (`E19`), tóc thẳng dài phủ vai (`E20`). *Quy tắc:* bóng của Nguyệt phải nhận ra được khi tô đen: mũ trùm có tai nhọn ở đỉnh, lọn tóc bạc thò khỏi mũ, cú trên vai.
- **C3. Đồ đeo là chỗ đặt điểm sáng** (`E10`, `E12`, `E20` khuyên tai): vàng 3 tông + 1 pixel sáng. *Quy tắc:* mặt dây chuyền, viền mũ và khuyên tai của Nguyệt là nơi duy nhất trên người có vàng sáng nhất.
- **C4. Áo là khối lớn đơn giản,** chi tiết dồn ở mặt và tay (`E18`, `E20`). *Quy tắc:* bỏ sao rải đều trên áo choàng (đang thành nhiễu); giữ sao dày ở viền mũ, thưa ra phía dưới.

## D. Môi trường
- **D1. Phòng kể chuyện bằng đồ vật riêng của chủ** (`E01`: nồi, đồng hồ, kệ lọ, rèm, nến, cây treo; `E18`: kệ sách sát nhân vật). *Quy tắc:* mỗi khu vực trong phòng của Nguyệt có một đồ vật kể về nàng: ấm trà và tách (khách hay ghé), sổ của Bấc, cành khô và bùa gió, bản đồ sao vẽ tay, chậu cây xương rồng nhỏ, bao thư khách gửi. Tránh biểu tượng occult nặng.
- **D2. Lớp tiền-trung-hậu bằng độ chi tiết và độ sáng** (`E22`: bia mộ tiền cảnh là bóng đen phẳng, nhân vật ở giữa sáng nhất, cây xa nhạt dần). *Quy tắc:* tiền cảnh (đồ trên mép bàn gần máy) tối hơn, ít chi tiết; trung cảnh (Nguyệt, bàn) chi tiết và tương phản cao nhất; hậu cảnh (tường, kệ) tối và nhạt.
- **D3. Vùng nghỉ quanh nhân vật** (`E18`: nền phẳng hai tông quanh nhân vật, đồ vật dồn sang mép). *Quy tắc:* vùng tường ngay sau đầu và vai Nguyệt phẳng, ít chi tiết; đồ vật dày ở hai bên.

## E. Ánh sáng và không khí
- **E1. Nguồn sáng là pixel sáng đặc + một vùng tông ấm lan trên mặt phẳng kề bên,** không phải quầng mờ (`E03`: lửa vàng đặc, sàn quanh nồi lên một tông đỏ ấm; `E06`: nến, bệ quanh nến sáng lên một tông; `E21`: đèn lồng, mặt xe gần đèn sáng hơn). *Quy tắc:* vẽ sẵn vùng sáng nến vào tường và bàn bằng tông màu (không dùng gradient), 3D bloom chỉ phụ trợ.
- **E2. Vật phát sáng tự thân dùng vàng đặc trên nền tối** (`E07`). *Quy tắc:* mắt trăng khuyết và mặt dây chuyền của Nguyệt là điểm phát sáng; vẽ bằng pixel sáng đặc, lớp glow chỉ làm quầng mỏng.
- **E3. Ánh trăng lạnh qua cửa sổ** (`E14`, `E22`): trời 8 màu, sao 1 px và vài sao chữ thập. *Quy tắc:* cửa sổ là nguồn sáng lạnh; bệ cửa và mép rèm gần cửa lên tông xanh trăng.
- **E4. Hạt ít, đúng chỗ:** không có bụi bay khắp màn trong ảnh tĩnh. *Quy tắc:* bụi sáng chỉ trong vùng sáng nến; đom đóm chỉ ngoài rừng.
