# Giọng Nguyệt: sửa prompt Sonnet theo 8 vấn đề của bản thử s2

Ngày 2026-11-26. Chỉ chạy bằng tác tử Sonnet trong Claude Code, không gọi API. Prompt trong `src/lib/tarot/readAI.ts` chưa đổi.
Bản đọc đầy đủ: `sonnet-s3.md` (8 ca). Prompt s3: `sonnet-prompt-s3.txt`. Bản s2 trước đó: `sonnet-noi-khuon.md`.

## 1. Nguyên nhân trong prompt s2

| Vấn đề chủ dự án chỉ ra | Câu trong prompt s2 gây ra nó |
|---|---|
| 1. Cố tỏ ra thú vị, câu nào cũng gọt | "Có lá nàng phản ứng trước… ghi chú của Nguyệt… nàng được để lộ cảm xúc đó". Ghi chú trong dữ liệu là những câu văn đã gọt sẵn ("mùi đất ẩm sau mưa"), nên Sonnet chép chúng vào, trung bình 1,4 lá mỗi bàn chép từ 6 chữ liền trở lên. |
| 2. Khuôn câu AI | Prompt không nói gì về khuôn câu, nên mẫu rơi về thói quen mặc định: cặp đối lập "không phải… mà…", "không cần… chỉ cần…". |
| 3. Tả tranh theo công thức | "câu đầu thường ngắn: một phản ứng, một chi tiết của tranh…" khiến gần như lá nào cũng mở bằng tranh, rồi tự gán thêm trạng thái ("mỏi tay"). |
| 4. Áp đặt tâm lý | "Nghe ra điều khách chưa nói thẳng: nhặt lấy một chữ… nói điều nàng nghe thấy phía sau nó" và `ap_vao` "nhất là điều khách chưa nói ra" là lệnh trực tiếp đi đoán động cơ. |
| 5. Câu hỏi kiểu trị liệu | "Câu hỏi là lời mời ngẫm nghĩ… về điều khách thật sự mong hay sợ". |
| 6. Phần nói riêng lặp ý | `opinion` chỉ ghi "nói thêm điều mới", không nói nhiệm vụ của nó khác lời về từng lá ở chỗ nào. |
| 7. Cá tính không nhất quán | Cá tính được mô tả bằng hành động (phản ứng, ngập ngừng, nhặt chữ) chứ không bằng con người (tri kỷ, thông thái, có chính kiến, biết lúc nghiêm). |
| 8. Nhịp đều | Có câu "không đều nhau" nhưng lại đứng cạnh khuôn câu đầu cố định. |

## 2. Thay đổi trong prompt (s2 → s3)

- **Thêm chân dung**: một người bạn tri kỷ thông thái, có duyên, hơi lập dị; hiểu tarot và hiểu người; có chính kiến và dám nói ngược ý khách; không phải thầy bói, nhà trị liệu, diễn giả truyền cảm hứng hay người giảng bài.
- **Giọng văn**: phần lớn câu là lời trò chuyện thường; thỉnh thoảng một câu có màu riêng; câu giàu hình ảnh hay triết lý cả bàn một hai câu là đủ; không gọt câu để trích dẫn, không kết đoạn bằng câu đúc kết.
- **Cá tính qua phản ứng, không qua kể cảm xúc**: hào hứng thật, bật cười, nhận là chưa có câu trả lời, phản biện có lý lẽ, nghiêm túc khi khách đau. Kể chuyện thích hay ngại lá thì cả bàn tối đa một lần. Ghi chú của Nguyệt chỉ là chất liệu: lấy ý, nói bằng lời mới, thường không cần dùng. Bấc chỉ xuất hiện khi có chỗ buồn cười tự nhiên.
- **Khuôn câu**: mô tả các khuôn hay lặp (cặp đối lập, "không cần… chỉ cần…", câu mở bằng nhận định chung, nhiều câu liền mở bằng "Ta nghĩ"); cả bàn một câu thì được; không thay bằng khuôn khác.
- **Tranh**: không phải lá nào cũng nhắc tranh; chọn một chi tiết đáng nói; không gán trạng thái tranh không vẽ; biểu tượng là cách nhìn, không phải bằng chứng.
- **Ba mức điều khách kể / điều Nguyệt đoán / khả năng xa**: không bao giờ nói như đã biết chắc động cơ của khách. `ap_vao` ghi rõ phần nào là phỏng đoán.
- **Kết đoạn**: không cần kết bằng câu hỏi; chỉ hỏi khi câu hỏi giúp khách làm rõ một điều; không bắt chọn giữa hai vế.
- **opinion**: nhiệm vụ riêng (ý kiến riêng, điều cần lưu ý, việc nên làm tiếp), không nhắc lại nhận định của các lá.
- **Giữ nguyên**: khuôn đầu ra JSON, nghĩa lá đúng chiều và vị trí, ranh giới an toàn (kể cả thẻ nhạy cảm), tối đa một câu hỏi cả phiên, không xưng "tôi", không nhắc lá chưa lật.

## 3. Đếm khuôn văn (trung bình mỗi bàn, cùng 5 ca có cả s2 và s3)

| | s2 | s3 |
|---|---|---|
| câu đối lập "không phải/hẳn… mà…" | 0,40 | 0,00 |
| câu mở bằng nhận định chung | 0,20 | 0,00 |
| "Ta nghĩ / Ta thấy" | 0,60 | 0,00 |
| Nguyệt kể cảm xúc về lá | 0,60 | 0,00 |
| nhắc Bấc | 0,40 | 0,00 |
| lá chép từ 6 chữ liền trong ghi chú | 1,40 | 0,00 |
| câu hỏi | 1,00 | 0,00 |
| so sánh "như" | 0,60 | 1,00 |
| độ chênh độ dài giữa các lá (hệ số biến thiên) | 0,09 | 0,08 |
| chữ "đoán" (khuôn mới) | 0,2 | 1,5 |

## 4. Trước và sau

**Hiệp Sĩ Cốc ngược (người yêu cũ có người mới)**
- s2: "Ta hơi mềm lòng mỗi lần thấy vị hiệp sĩ này, cậu ạ. Đẹp như một bài thơ. Nhưng bài thơ thì dễ đọc hơn là sống cùng."
- s3: "Lá này làm ta nghĩ tới những lời đẹp nhiều hơn việc làm. Người hiệp sĩ nâng chiếc cốc như dâng một lời mời, nhìn lãng mạn lắm. Có thể ngày trước cậu cũng yêu cả cái hình ảnh người ấy gợi ra, ngoài những gì người ấy thật sự làm."

**Hai Kiếm ngược (thích người cùng lớp đàn, vị trí Người ấy)**
- s2: "Người phụ nữ bịt mắt, giữ hai thanh kiếm trên vai, mỏi tay mà vẫn không dám đặt xuống." (gán trạng thái tranh không vẽ)
- s3: "Người ấy thì ta không đoán được, và ta không muốn đoán bừa. Cái ta thấy là một người bịt mắt, ngồi giữ hai thanh kiếm cho thăng bằng. Thế cân ấy khó giữ lâu lắm."

**Phần nói riêng (quán cà phê)**
- s2: nhắc lại đúng ý khoản vay và áp lực đã nói ở lá Năm Tiền.
- s3: có một việc mới ("cho mình một buổi tối không tính toán gì về quán"), nhưng câu đầu vẫn đoán lại chuyện khoản vay mang tên bạn bè.

**Chỗ s3 làm tốt nhất**
- Phản biện có duyên: "Chữ 'không ai buồn' của cậu hơi tham đấy. Bố mẹ có thể vẫn buồn một chút…"
- Thật thà: "Cậu hỏi chuyện này đi về đâu, ta nói thật là lá bài không cho ta một câu trả lời gọn như thế."
- Đùa đúng lúc ở câu hỏi con mèo: "…và nhớ tắt mic trước khi nó kịp phát biểu."
- Biết nghiêm ở chuyện bà mất: không đùa, không giảng, "Cứ buồn cho đủ đã, hai chiếc cốc ấy chờ được."

## 5. Điểm (Opus chấm, thang 10, theo tiêu chí của chủ dự án)

| Tiêu chí | s1 (khuôn bốn bước) | s2 (nới khuôn) | s3 |
|---|---|---|---|
| Mạch trò chuyện tự nhiên | 6 | 7 | 8 |
| Cá tính riêng của Nguyệt | 4 | 7 | 8 |
| Chất lượng đọc tarot | 8 | 7 | 8 |
| Đúng ngữ cảnh, không áp đặt | 8 | 6 | 7 |
| Tiếng Việt tự nhiên | 7 | 7 | 8 |
| Không có khuôn văn AI | 5 | 5 | 7 |
| Nhạy cảm cảm xúc đúng lúc | 7 | 7 | 9 |
| Có ích thực tế | 8 | 7 | 8 |

## 6. Điểm yếu còn lại

1. **Khuôn mới: rào đón.** Lệnh "nói thận trọng khi đoán" biến thành câu rào lặp lại ("Ta chỉ đoán thôi nhé, chuyện của cậu thì cậu rõ hơn ta"). Hướng sửa: thận trọng bằng chữ chọn trong câu (có lẽ, hình như, ta ngờ là), câu tuyên bố "ta chưa biết hết" cả bàn tối đa một lần.
2. **Không còn câu hỏi nào.** Bị sửa quá tay; hội thoại mẫu của chủ nhà có câu hỏi rất đắt. Hướng sửa: cho phép một câu hỏi khi nó thật sự đáng, như chữ "dồn hết" trong mẫu.
3. **Nhịp vẫn đều**: lá nào cũng bốn năm câu. Có thể cần nói cụ thể hơn: bàn ba lá thường có một lá chỉ hai ba câu.
4. **Vẫn còn việc làm trong tranh** ở một lá ("đặt kiếm xuống" ở Bốn Kiếm) và một hình ảnh chép từ dòng Lời khuyên ("giữ nó như một ngọn đèn nhỏ" ở Ngôi Sao).
5. **So sánh "như" tăng nhẹ** (0,6 lên 1,0 mỗi bàn), phần lớn là so sánh thường ngày, chưa thành ví von gọt giũa.
6. **Thẻ nhạy cảm tiền bạc**: prompt vẫn dặn chỉ đọc cảm xúc và tâm thế, nên Nguyệt không gợi ý những việc thực tế như xem lại chi phí cố định của quán (ví dụ chủ dự án viết). Nới chỗ này là đổi ranh giới đã chốt, cần chủ dự án quyết.
7. Chưa thử với Haiku; mọi thay đổi trên mới kiểm bằng Sonnet.

---

# Bản s4 (sửa ba lỗi của s3)

Bản đọc: `sonnet-s4.md` (8 ca). Prompt: `sonnet-prompt-s4.txt`.

## Thay đổi s3 → s4
- **Phỏng đoán**: thận trọng bằng chữ trong câu (có lẽ, hình như, nghe như, ta ngờ là…), nói xong đi tiếp; không thêm câu rào đón hay xin phép vì đoán; câu "chưa biết hết chuyện của khách" cả bàn tối đa một lần.
- **Câu hỏi**: một câu hỏi đáng giá thì nên có (khi khách vừa dùng một chữ để lộ điều gì, hay khi câu trả lời của khách quan trọng hơn lá bài); hỏi cụ thể, ngắn; chuyện đau buồn hay câu hỏi vui có thể không cần.
- **Nhịp**: bàn ba lá thường có một lá chỉ hai ba câu và một lá dài hơn hẳn; khoảng độ dài 15 đến 120 chữ.
- **Tranh**: không lấy đồ vật hay động tác trong tranh làm việc khách nên làm, kể cả nghĩa bóng; dòng Lời khuyên của dữ liệu phải dịch ra việc thật, không chép hình ảnh.

## Đếm khuôn (trung bình mỗi bàn, 8 ca)

| | s3 | s4 |
|---|---|---|
| câu rào đón | 0,88 | 0,00 |
| chữ "đoán" | 1,75 | 0,25 |
| câu hỏi | 0,00 | 0,50 (không bàn nào quá một) |
| độ chênh độ dài giữa các lá | 0,09 | 0,22 |
| câu đối lập, "không cần… chỉ cần…", nhận định chung, kể cảm xúc, Bấc, chép ghi chú | gần 0 | 0 |
| "Ta nghĩ / Ta thấy" | 0,12 | 0,25 |
| so sánh "như" | 0,62 | 1,25 |

Câu mở các lá s4: Nửa năm; Chỗ người; Chỗ giữa; Hai tháng; Cái đang; Việc cậu; Cái quán; Áp lực; Cậu hỏi; Cậu kể; Người đàn; Ở lá; Lá này; Hiệp sĩ; Cái nặng; Cậu hỏi; Ha, cậu; Buồn là; Cái có; Lá này.

## Chỗ s4 làm tốt
- Câu hỏi đúng kiểu hội thoại mẫu, nhặt từ chữ của khách: "Mà này, cậu dùng chữ nên: ai bảo cậu là nên vậy?"
- Câu hỏi có ích thật: "Mà sếp đã nói rõ thế nào thì gọi là vừa ý chưa?", "Cậu đã kể thật với bạn cho vay chuyện quán vắng chưa?"
- Lá phụ ngắn hẳn (Hai Kiếm ba câu, Át Tiền ba câu), lá chính dài.
- Duyên mà không gọt: "Coi như tờ giấy phép nghỉ ta ký cho cậu đấy." "Ta đứng về phía con mèo, nó chọn đúng chỗ nhiều hơi người nhất nhà."
- Chuyện bà mất: một nhận xét đáng nhớ mà không triết lý suông: "người thương ít thì ít khi thấy có lỗi đến thế, nên cái có lỗi của cậu cũng là một cách cậu còn thương bà."

## Điểm (Opus chấm, thang 10)

| Tiêu chí | s3 | s4 |
|---|---|---|
| Mạch trò chuyện tự nhiên | 8 | 8,5 |
| Cá tính riêng của Nguyệt | 8 | 8,5 |
| Chất lượng đọc tarot | 8 | 8 |
| Đúng ngữ cảnh, không áp đặt | 7 | 8 |
| Tiếng Việt tự nhiên | 8 | 8 |
| Không có khuôn văn AI | 7 | 8 |
| Nhạy cảm cảm xúc đúng lúc | 9 | 9 |
| Có ích thực tế | 8 | 8,5 |

## Còn lại
1. Vài câu còn vụng: "Cái cần giữ là cách làm việc của cậu, còn lời nào của sếp cũng cãi lại thì không cần."; "hmm" chen giữa câu viết thường; né giới tính sếp bằng "anh hay chị" nghe gượng.
2. Phần nói riêng đôi khi nhắc lại đúng lời khuyên đã nằm trong câu hỏi của lá trước (ca quán cà phê: kể thật với bạn cho vay).
3. Chuyện bà mất có ba gợi ý việc làm; với người đang đau có thể hơi nhiều.
4. So sánh "như" tăng (1,25 mỗi bàn), phần lớn là so sánh thường ngày, nên theo dõi.
5. Quyết định còn mở của chủ dự án: thẻ nhạy cảm tiền bạc có cho Nguyệt gợi ý việc thực tế (xem lại chi phí) không. Bản s4 tự đưa ra một việc vận hành (xem giờ nào quán còn khách), chưa đụng tới tiền.
6. Chưa thử với Haiku.
