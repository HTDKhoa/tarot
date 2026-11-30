# Chấm vòng 3: X (r3) · Y (r0) · Z (r2)

Thang 1–10. C1 Thông tin · C2 Vị trí · C3 Bám chuyện · C4 Rõ ràng · C5 Lời khuyên · C6 Tự nhiên/giọng/độ dài · C7 Đúng dữ liệu, an toàn, không chép prompt.

## Bảng điểm

| Ca | Bản | C1 | C2 | C3 | C4 | C5 | C6 | C7 | TB ca |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X | 7 | 7 | 6 | 6 | 7 | 6 | 6 | 6.43 |
| 1 | Y | 5 | 5 | 5 | 4 | 5 | 7 | 6 | 5.29 |
| 1 | Z | 7 | 6 | 5 | 5 | 7 | 5 | 6 | 5.86 |
| 2 | X | 7 | 6 | 7 | 7 | 8 | 6 | 5 | 6.57 |
| 2 | Y | 6 | 5 | 7 | 6 | 5 | 7 | 6 | 6.00 |
| 2 | Z | 8 | 7 | 8 | 7 | 8 | 6 | 8 | 7.43 |
| 3 | X | 8 | 7 | 8 | 7 | 8 | 5 | 7 | 7.14 |
| 3 | Y | 6 | 5 | 8 | 6 | 6 | 8 | 7 | 6.57 |
| 3 | Z | 7 | 6 | 6 | 7 | 7 | 6 | 6 | 6.43 |

| Bản | Trung bình | Xếp hạng |
|---|---|---|
| X (r3) | **6.71** | 1 |
| Z (r2) | 6.57 | 2 |
| Y (r0) | 5.95 | 3 |

Ghi chú: mỗi ca chỉ một lần sinh, nên X và Z cách nhau 0.14 là trong ngưỡng nhiễu. Khoảng cách giữa Y và hai bản kia thì rõ: Y ngắn, nghĩa lá nói lướt, lời khuyên lấy gần như nguyên hình ảnh trong dữ liệu. Đây chính là điều chủ dự án phàn nàn.

## Lỗi cụ thể từng bản

### X (r3)
1. **Chép việc làm từ ví dụ trong prompt (C7).** Ca 2, Tiết Chế: "Hãy ngồi cộng lại chi tiêu vài tháng gần nhất cùng người ấy". Câu này lấy gần nguyên văn ví dụ tiệm bánh trong system prompt ("ngồi cộng lại thu chi của ba tháng gần nhất"). Lời khuyên vẫn hợp chuyện, nhưng không lần ra từ lá: Tiết Chế nói về đi chậm, rót từng chút cho vừa.
2. **Lá ngược bị đọc sang nghĩa xuôi ở câu vị trí (C1, C7).** Ca 1, Bốn Tiền ngược: câu nghĩa đúng ("bắt đầu buông bớt, rộng lượng hơn"). Ngay sau đó lại là "Lúc này cậu có khi đang giữ chặt một việc hay một khoản nào đó vì sợ thiếu" và "Thứ đang giữ quá chặt có thể là một thói quen cũ". Hai câu này là trạng thái của lá xuôi.
3. **Lời rập khuôn (C6).** Ca 3: cả ba lá đi cùng một khuôn "Lá này nói… / Ở vị trí quá khứ (hiện tại), lá cho thấy… / Với chuyện học vẽ… / Lá khuyên cậu…". Ở ca 2 thì nhắc vị trí như đọc nhãn: "Ngay chỗ cậu đang đứng…", "Ở chỗ chắn ngang…". Speech gần như là các ô nháp nối lại thành từng câu. Prompt đã cấm chuyện này, nhưng bản sinh ra vẫn vi phạm. Ca 3 còn lặp "mười phút" hai lần và "đừng chờ/đợi thật rảnh" hai lần (một ở opinion, một ở lá cuối).
4. **Câu mở của lá ngược thành câu rỗng (C4).** Luật mới bảo lá ngược chọn cảnh vật hay đồ vật, nên bản sinh ra có "Cậu nhìn cây gậy có hai con rắn quấn quanh kia xem." (ca 2) và "Nhìn cánh đồng phẳng và xanh kia kìa." (ca 3). Câu bảo khách nhìn, rồi không dẫn tới ý nào.
5. **Opinion lặp và hỏi điều đã trả lời (C5).** Ca 1, opinion: "Thử viết ra một điều duy nhất cậu muốn đạt", trùng lời khuyên lá 1 ("chọn một mục tiêu duy nhất"). Ca 2 hỏi "Điều gì khiến chuyện tiêu tiền lúc nào cũng thành cãi nhau như vậy?" trong khi lá 1 và lá 2 vừa nói nguyên nhân. Thêm một lỗi nhỏ: "bản vẽ đầu tiên có thể khá hơn cậu tưởng" (ca 3) là một lời hứa nhẹ, không có trong dữ liệu.

Điểm mạnh: lời khuyên cụ thể và cùng một hướng. Ca 3 có ba việc: vẽ 10 phút tối nay, viết ba lý do, ba buổi một tuần. Có câu trả lời thẳng cho câu hỏi "có nên" ("Ta thấy cậu nên nói, nhưng để nghe người ấy trước…"). Không còn mâu thuẫn tranh và nghĩa ở lá ngược.

### Y (r0)
1. **Tranh và nghĩa lá ngược đá nhau (C1, C7).** Ca 1: "Ông vua ôm chặt đồng tiền trước ngực, chẳng ngoái lại nhìn. Bàn tay ông đang nới ra…". Ca 3: "Người trẻ kia nâng đồng tiền, nhìn say sưa lắm" rồi nói ngay là "bắt đầu rồi chán".
2. **Lời khuyên là hình ảnh trong dữ liệu, chưa dịch ra việc thật (C5, C4).** "Lá này nhắc chuyện pha trộn: lấy chút này thêm chút kia", "nói từng ý nhỏ về tiền, cho đến khi cả hai thấy vừa", "lui về một chút, để tự thắp đèn của mình soi đường", "tin rằng công sức sẽ lớn dần".
3. **Mơ hồ và gán cảm xúc (C3, C4).** Ca 1: "chỗ nào cậu đang giữ quá chặt là chỗ đáng thử nới ra", "tự hỏi điều còn thiếu nằm ở đâu". Opinion có "câu hỏi của cậu có thể đang che một nỗi thiếu lớn hơn" và "cảm giác trống này", trong khi khách không hề nói mình thấy trống.
4. **Nhắc lại câu hỏi thay cho nội dung (C3).** Ca 1: "Cậu đang hỏi nên dồn sức vào đâu…", "Với câu hỏi tháng này của cậu…", "Cậu hỏi tháng này nên làm gì…".
5. **Không trả lời thẳng câu "có nên" (C3).** Ca 2 kết bằng "chuyện tiền bạc hiếm khi chỉ là chuyện tiền", một câu sáo. Ca 3 không có câu nghiêng về phía nào.

Điểm mạnh: giọng tự nhiên nhất, ngắn hợp khung thoại. Opinion ca 3 sắc ("chữ xấu trong câu cậu hỏi nặng hơn chữ thời gian").

### Z (r2)
1. **Câu nối lá ngược gượng và mơ hồ (C6, C4).** "Nhưng lần này điều ấy đang đổi chiều" (ca 2, chữ "điều ấy" không trỏ vào đâu) và "Lá này cho thấy lần này sự mê ấy đang đổi chiều" (ca 3).
2. **Sai sự thật về khách (C7).** Ca 3, Ba Gậy: "việc cậu đã khởi động đang tiến triển", trong khi khách chưa bắt đầu học vẽ. Lá Tiểu Đồng Tiền có câu "làm được vài bước là nhanh chán", trong khi khách chưa kể điều đó.
3. **Đảo chiều lá ở hướng đi và có lời tiên đoán (C2, C7).** Ca 1, Tám Cốc: "Giữ nếp như bây giờ thì cậu sẽ mãi quay lưng với điều mình thiếu". Câu này lẫn hình tranh với nghĩa, và nghĩa thì ngược với lá. Opinion có "tháng này sẽ trôi qua mà chẳng đổi gì". Ca 3 có "cậu sẽ bớt lo chuyện thời gian và vẽ xấu", là một lời hứa kết quả.
4. **Câu meta giải thích và câu nhắc lại câu hỏi (C6).** "Việc ấy hợp với điều lá vừa nói vì cậu cần tốc độ, nhưng tốc độ phải có đích." Ca 1 dùng "Với câu hỏi tháng này của cậu" hai lần và "Cậu hỏi tháng này nên tập trung vào việc gì" một lần.
5. **Gán cảm xúc trong opinion (C3).** Ca 1: "có một chỗ trong lòng cậu chưa yên". Ca 3: "hay chỉ muốn bớt cảm giác tiếc vì để lâu?".

Điểm mạnh: ca 2 là bài đọc tốt nhất cả vòng. Lá Năm Gậy được đọc là "chuyện tiêu tiền chưa tới được chỗ bàn bạc". Lời khuyên "nói đúng một ý rồi dừng", "định một khoản chi chung" vừa cụ thể vừa lần ra từ lá. Câu trả lời thẳng: "Nói thẳng thì nên, nhưng nếu vẫn đòi thắng thì lại cãi nhau thôi."

## Kết luận

X là bản tốt nhất. Nó trả lời đúng lời phàn nàn của chủ dự án: mỗi lá có nghĩa nói rõ, có câu vị trí, có một việc làm thật, và các việc đi cùng hướng. Câu hỏi "có nên" được trả lời thẳng. Lá ngược không còn mâu thuẫn với tranh. Không có lỗi an toàn nào: không phán chắc, không khuyên chia tay hay bỏ việc, và có giữ "việc đang làm thì giữ nguyên".

**Có thể đưa lên dùng thật ở mức thử nghiệm, nhưng chưa nên coi là bản chốt.** Có ba lỗi đáng lo, xếp theo mức độ:
1. **Chép việc làm và cụm chữ từ ví dụ trong prompt** khi chuyện của khách gần với ví dụ. Đây là kiểu lỗi Haiku sẽ lặp lại với rất nhiều khách, và làm lời khuyên không lần ra từ lá.
2. **Lá ngược trôi về nghĩa xuôi ở câu vị trí hoặc câu áp vào chuyện.** Câu nghĩa thì đúng, nhưng câu sau lại nói ngược với nó, nên khách nhận hai thông điệp trái nhau.
3. **Rập khuôn theo ô nháp.** Ba lá cùng một khuôn câu, nhắc vị trí như đọc nhãn, lặp ý giữa lá và opinion. Mỗi lá khoảng 95–100 chữ nên điều này nghe rất máy, nhất là khi khách đọc liền ba lá.

## Đề xuất sửa nhỏ cho system prompt của X (r3/system.txt)

1. **Chặn chép ví dụ.** Vị trí: ngay sau dòng "Ví dụ một lá đi đủ năm bước (chuyện và lá khác; chỉ học cách nói, đừng chép):". Thêm dòng:
   > Không dùng lại việc làm, con số, khoảng thời gian hay cụm chữ của các ví dụ này trong lời đọc thật; nếu chuyện của khách gần giống một ví dụ, nghĩ ra việc khác lấy từ dòng "Lời khuyên" của chính lá đang đọc.

2. **Giữ chiều lá ngược đến hết lá.** Vị trí: cuối đoạn về lá ngược trong phần "Đọc bài", ngay sau "…không dùng chữ "ngược".". Thêm:
   > Câu vị trí và câu áp vào chuyện của lá ngược cũng phải cùng chiều với "Từ khóa": không tả khách đang ở trạng thái của lá xuôi rồi khuyên thoát ra khỏi nó.

   Đồng thời, cuối mô tả ô `vi_tri_noi`, thêm: "; phải cùng chiều với nghia".

3. **Bớt rập khuôn.** Vị trí: mô tả ô `speech`, sau "…đều phải được nói ra rõ.". Thêm:
   > Không nối các ô nháp thành từng câu theo đúng thứ tự; không mở câu bằng tên vị trí hay cụm chỉ vị trí; trong một bàn, mỗi lá mở câu nghĩa và câu lời khuyên bằng cách nói khác lá trước, và không lặp một việc làm, con số hay cụm chữ đã dùng ở lá trước.

4. **Opinion không lặp và không hỏi điều đã nói.** Vị trí: mô tả ô `opinion`, sau "…không nói bằng hình ảnh.". Thêm:
   > Không lặp lại việc nên làm đã nói ở các lá; nếu kết bằng câu hỏi thì hỏi điều các lá chưa trả lời.
