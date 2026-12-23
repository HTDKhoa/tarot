# Audit hình ảnh Nguyệt và căn phòng (2026-12-22)

Soi trên web chạy thật, 1440×810 và 390×844, cả hai góc máy, cả buổi trải bài. Số đo lấy thẳng từ điểm ảnh của ảnh chụp và của sprite. Tham chiếu động tác: trailer The Cosmic Wheel Sisterhood, đoạn xào bài và lật bài. Chỉ học nhịp, bố cục và lối vẽ; mọi hình đều vẽ mới cho Nguyệt.

## Lỗi tìm thấy và cách sửa

| # | Mức | Lỗi trước đợt này | Đã sửa thế nào |
| --- | --- | --- | --- |
| 1 | Nặng | **Bàn dựng đứng như tấm ảnh.** Khăn là hình nhìn từ trên xuống, phủ kín từ tường tới tường, không có sàn, ấm và nến nằm bẹp trên khăn. | Khăn nghiêng theo phối cảnh thật, có mép bàn và sàn nhà. Ấm trà và hai cây nến đứng thẳng, lá bài nằm nghiêng theo khăn. Máy lia xuống thì mặt bàn mở dần ra thành góc nhìn từ trên. |
| 2 | Nặng | **Tay chỉ sai chỗ.** Nhìn mặt Nguyệt thì đầu ngón luôn ở một trong ba cột cố định, luôn là tay trái, và lá trên bàn biến mất. | Lá đã trải vẫn nằm trên bàn ở cả hai góc. Đầu ngón đặt đúng lá đang đọc. Lá bên trái người xem thì nàng dùng tay phải. |
| 3 | Nặng | **Không có xào bài.** Khoảng 1,6 giây chỉ có mặt khăn trống và sương mờ. | Cảnh cận xào bài: dải dọc bên trái trên máy tính, khung trên cùng ở điện thoại. Hai tay tách bộ bài, năm tư thế, mỗi nhịp khoảng 89 ms. |
| 4 | Nặng | **Đặt bài không có sức nặng.** Lá trượt về ô rồi nằm im. | Cảnh cận đặt từng lá. Tay chạm khăn thì đúng lúc đó lá trên bàn rơi xuống, bung một vòng bụi. |
| 5 | Nặng | **Tay gân guốc.** Bàn tay chép từ ảnh tả thực, nhiều gân, nhiều đốt; ở góc bàn thì nhỏ xíu. | Vẽ lại bằng Aseprite: mảng phẳng hai sắc, viền trơn; điểm nhấn chỉ còn móng, nhẫn và trăng xăm. Góc bàn lớn gấp 1,5 lần theo đúng phối cảnh. |
| 6 | Vừa | **Lật bài phẳng.** Lá xoay xong là hết. | Loé trắng, mảng màu bung sau lá, thành vành rồi rách thành mảnh, vài nét vòng trăng trên mặt lá. Lá nặng hoặc ngược thì màu tím lạnh, còn lại màu than hồng. |
| 7 | Vừa | **Da ngả đỏ hồng.** Má nàng trên màn là (157, 98, 98), trong khi màu vẽ là (166, 125, 122). Áo ngà thành hồng. | Chỉnh ba nguồn sáng trong nhà cho bớt đỏ. Má giờ là (160, 111, 108), áo (168, 153, 169). |
| 8 | Vừa | **Căn phòng đứng yên.** Trong 5 giây chỉ 3,5% điểm ảnh đổi. | Hơi trà bốc từ vòi ấm, viền sáng ấm trên người nàng lay theo ngọn nến, viền lạnh phía cửa sổ. |
| 9 | Nhẹ | Ánh nến vẽ cứng thành các vòng tròn đồng tâm trên khăn. | Bỏ khỏi tranh, để đèn trong cảnh tự chiếu. |
| 10 | Nhẹ | Ba điểm xanh lá lạc trong bím tóc. | Đổi về màu tóc. |
| 11 | Nhẹ | Cánh phải của Bấc bị cắt thẳng đứng theo khung ảnh gốc, viền sáng thành một vạch cứng. | Vát mép cánh, ánh nến bắt theo từng lớp lông. |

## Hai vòng soi từng điểm ảnh

Một họa sĩ pixel (sub-agent) chấm mặt, tay và chuyển động so với trailer tham chiếu, chỉ rõ tọa độ từng lỗi. Chủ dự án dừng sau vòng 2, nên các chỗ sửa của vòng 2 chưa được chấm lại.

| Phần | Vòng 1 | Vòng 2 |
| --- | --- | --- |
| Mặt | 7,5 | 9 |
| Tay nghỉ trên bàn | 4,5 | 8,5 |
| Tay chỉ bài | 5 | 8 |
| Xào bài | 7,5 | 8,5 |
| Đặt bài | 6,5 | 8 |
| Lúc ngồi yên | 4,5 | 8 |
| Tổng | 6,5 | 8,5 |

**Vòng 1, 25 lỗi.** Chính:

- Tay nghỉ còn vệt sẫm giữa các ngón: tô lại 311 điểm theo bảng `rest_hand_fixes.csv`.
- Cả người nhấp nhô như một khối: tách đầu và thân, đầu đi trước, đuôi tóc và mặt dây theo sau.
- Đang nói thì nàng ngừng thở, ngừng chớp mắt: tách nhịp miệng khỏi nhịp thở.
- Đổi biểu cảm thì mũ trùm và tóc nhảy theo: ngoài khuôn mặt, mọi biểu cảm dùng chung một hình.

**Vòng 2, 11 lỗi, không có lỗi nặng.** Chính:

- Phần lớn cái chớp mắt lúc nói bị nuốt mất: hoãn tới chỗ ngừng câu.
- Lá vừa loé xong thì xám lạnh: cho nguội dần qua màu than hồng.
- Bấc và nến giật 20 px khi cảnh đặt bài lặp lại: còn 10 px.
- Mắt nhắm có vạch tím lơ lửng trên mí: về màu da.
- Ngón cái ở tay chỉ bài chỉ thấy móng: vẽ dày hơn, móng nhỏ lại.
- Quai ấm chạm vào tay áo thành vệt bẩn: dời ấm sang trái.

## Giữ nguyên, không phải lỗi

Nốt ruồi, trăng xăm trên má và tay, hai mắt khác màu với trăng khuyết trong một mắt, móng tím khói. Đây là thiết kế đã duyệt.

## Đợt vẽ lại trên khung Blender (2026-12-23)

Chủ dự án thấy cẳng tay bất ổn, màu và nét không hợp cảnh, và muốn dựng cả Nguyệt lẫn căn phòng bằng khối để thấy đúng không gian. Bản đầu ép pixel thẳng từ khối 3D bị bác ("Quá xấu, nhìn như nghiện vậy"): mặt đờ, bề mặt trông như ảnh 3D thu nhỏ. Bản hiện tại chỉ dùng Blender làm khung, mọi thứ vẽ lại 2D. Cách làm ở `HANDOFF_NEXT_TEAM.md` mục 2 và 3.

| Trước | Giờ |
| --- | --- |
| Phòng, bàn, người vẽ rời, mỗi thứ một phối cảnh. | Một khung, một điểm tụ. Gỗ, tường, đồ vật tô phẳng chia bậc, có vân và nét tay; quầng nến là các vòng phẳng. |
| Mặt lấy từ khối 3D (bản bị bác). | Mặt, tóc, áo và Bấc là nét vẽ đã duyệt. |
| Cẳng tay là ống phẳng gắn vào tay áo, ba hướng chỉ, tay phải soi gương tay trái. | Chín hướng chỉ, mỗi tay riêng, tay áo chui ra từ dưới vạt áo choàng. |
| Tay nhảy thẳng từ nghỉ sang chỉ. | Nghỉ, nhấc cổ tay, treo trên lá, chạm. Đổi tay thì tay cũ về nghỉ trước. Vừa chỉ thì mắt nhìn xuống lá rồi mới ngước lên. |
| Góc mặt bàn: bàn tay cuộn thành một khối, khó nhận ra. | Bàn tay ngả thấp, thấy cổ tay, ngón cái tách và trỏ duỗi. |
| Lá dính vào tay khi đặt. | Các ngón kẹp lá, chạm khăn mới buông. |
| Lúc đặt lá, bàn tay chỉ thẳng xuống còn cẳng tay chéo từ trái vào: cổ tay gãy khoảng 35°, tay áo cong thêm một lần nữa. | Cẳng tay, cổ tay, bàn tay trên một đường; tay hạ xuống và rút về dọc theo đường ấy. |
| Xào xong là cắt cảnh, dải bài hiện ra từ không. | Hết vòng xào thì tay ôm cả bộ hạ xuống khăn, máy cúi theo, rồi dải trải ra từ giữa bàn. |
| Đặt lá xong, máy nhảy 18, 72, 148 px trong ba khung, khăn trôi mà tường đứng yên. | Máy lia êm qua tám khung, cả khung là mặt khăn nên mọi thứ trôi cùng phối cảnh. |

Đã xem ảnh chụp cả buổi trải ba lá ở 1440×810 và 390×844, Thập tự Celtic ở 1440×810, chế độ giảm chuyển động ở 390×844, chuỗi khung lúc đổi tay, đồ họa nhẹ, màn chờ và bản demo một file. Ảnh để duyệt ở `docs/visual/proto/blender/`. Chưa xem trên điện thoại thật.

Còn yếu:

- Thập tự Celtic, lá bị chắn: tay dừng trên lá chắn, chỉ có ánh sáng dẫn tới lá đang đọc.
- Ấm, tách và sổ ở góc nhìn từ trên không cùng cỡ hẳn với góc nhìn ngang; thấy được nếu dừng máy giữa lúc lia.
