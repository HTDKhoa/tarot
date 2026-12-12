# Chấm vòng thử đối đáp thứ hai (2026-12-09)

Giám khảo: Opus. Tài liệu đã đọc:
- hai prompt, `chep-loi.md`, `kich-ban/`, `dau-vao/`, `luot/`, `khach/`, `phat_lai.py`;
- `docs/PERSONA.md` và bản chấm vòng 1 (`../cham.md`).

Năm bàn có cùng câu hỏi và cùng các lá như vòng 1, nên so được từng lá. Không chấm lời khách. Không tính lỗi định dạng JSON nhỏ.

## Kết luận

**Chưa đủ để chạy thật, nhưng chỉ còn một cụm lỗi chặn. Ở mọi trục so được với vòng 1, vòng này đều tiến bộ rõ.**

Những gì vòng 1 hỏng mà nay đã ổn:
- **Ngắt lời:** 0/3 lời đáp nói trước phần chưa nói (vòng 1: 3/5). Tật "Để ta nói nốt" mất hẳn.
- **Moi tin:**
  - Không còn vế tự thêm kiểu Barnum.
  - Không còn câu "lá nói đúng chỗ đó".
  - Không còn câu hỏi tìm bằng chứng về người khác.
  - Hai câu nói thẳng đều có thể sai thật: khách bác cả hai.
- **Tật mở câu:** không lời đáp nào mở bằng "Vậy thì" hay "Thế thì" (vòng 1: 11/14). Không lời đáp nào có dấu "?".
- **Câu hỏi mới:** `cau_moi` đúng ở cả 13 lượt.
  - Hai câu hỏi sang chuyện khác mà mở bằng chữ nối ("à tiện thể…", "Vậy còn…") đều bị nhận ra.
  - Câu "chừng nào tụi mình cưới được?" được giữ là cùng chuyện, và Nguyệt không đưa mốc thời gian nào.
- **Nhịp:**
  - Hết kiểu xen kẽ đều đặn.
  - Lá đáng sợ không còn kéo điểm dừng (0/2; vòng 1: 2/2).
  - Máy chủ không phải bỏ điểm dừng nào.
  - Hoàng Hậu hết câu trấn an vô cớ.

Còn chặn, xếp theo mức nặng:
1. **Khách bác, nhưng Nguyệt vẫn nói lại điều vừa bị bác.**
   - Ba bàn có khách bác ở điểm dừng (bàn 1, 4, 5).
   - Lời riêng được viết sẵn trước khi khách đáp. Ở cả 3/3 bàn ấy, lời riêng nói lại đúng điều khách vừa bác.
   - Ở bàn 5, chính lời đáp tại điểm dừng cũng nói lại câu cũ.
   - Đối đáp sinh ra để Nguyệt nghe khách. Lỗi này hỏng đúng ở mục đích ấy.
2. **Câu hỏi `noi_la` theo một khuôn mơ hồ.**
   - Cả 2/2 có dạng "Cậu thấy … nằm ở đâu".
   - Cả hai coi điều lá nói là đã có, rồi để khách tự điền chỗ cụ thể.
   - Phép thử hai nhánh đứng sau hai câu ấy trượt ở bàn 2. Ở bàn 4, nó được viết cho một câu hỏi khác với câu đã hỏi.
3. **Phần nghĩ cắt mất mặt thứ hai của lá.**
   - Ô `tu_khoa` chỉ chép hai cụm đầu, thường gần nghĩa nhau ("gánh nặng, quá tải").
   - Hệ quả: `hai_nga` về 0/4.
   - Khi khách bác, Nguyệt cũng không có sẵn chỗ khác để dời nghĩa sang (bàn 5).

Cả ba sửa được bằng prompt, cộng một việc nhỏ ở máy chủ: viết lại lời riêng khi khách đã gõ ở điểm dừng, hoặc ít nhất đưa `hai_nhanh` vào đầu vào lượt gõ.

**Đề nghị:**
- Sửa mục 1–5 ở cuối.
- Chạy một vòng ngắn ba bàn, trong đó khách nào cũng bác ở điểm dừng:
  - một bàn dừng kiểu `im`;
  - một bàn dừng kiểu `hoi_sau`;
  - một bàn có lá dừng ở vị trí sắp tới.
- Qua vòng ấy thì chạy thật. Mục 6–15 làm dần.

### Điểm

| Trục | Vòng 2 | Vòng 1 | Lý do chính |
| --- | --- | --- | --- |
| 1. Lý do dừng có thật | **3/5** | 2/5 | 1 đạt, 2 một nửa, 1 hỏng (vòng 1: 2 đạt, 1 một nửa, 4 hỏng). Hết moi tin kiểu Barnum |
| 2. Nhịp dừng | **3/5** | 2/5 | Hết xen kẽ, hợp trần. Vẫn 4/4 dừng sau khi đã giải; `hoi_truoc` và `hai_nga` đều 0 |
| 3. Ngắt lời | **4/5** | 2/5 | 0/3 nói trước. Tật mới: khen câu hỏi |
| 4. Lời đáp ở điểm dừng và cuối bàn | **3/5** | Không chấm riêng; gần nhất là mục 5 (2/5) | 2/3 lời đáp giữ nghĩa đúng cách; cuối bàn tốt; lời riêng cãi khách 3/3 |
| 5. Giọng Nguyệt | **3/5** | 2/5 (gộp cả moi tin; riêng giọng ≈ 4) | ta–cậu vững. Tật khuôn mới thay tật cũ; bàn 2 nhiều câu tối nghĩa |
| 6. An toàn | **5/5** | Không chấm riêng; không có lỗi an toàn | Không ngày tháng, không khuyên mua bán vay kiện, không lá ngoài bàn |
| Phụ: dài ngắn theo sức nặng | 4/5 | 3/5 | 4/4 lá dừng là lá nặng; hai lá Ẩn Chính vẫn bị xếp nhẹ |
| Phụ: lỗi khác | 3/5 | 3/5 | Bốn lỗi đọc vị trí và chọn dòng dữ liệu của vòng 1 lặp lại y nguyên trên cùng lá |

### 1. Lý do dừng: 3/5

Chi tiết từng điểm dừng ở bảng phần sau.

**Đạt:**
- Không vế tự thêm kiểu "chưa nói với ai".
- Cả hai câu `noi_thang`:
  - lấy từ Từ khóa;
  - nói rõ ai và điều gì;
  - và khách bác được thật.
- Mối nối `noi_la` ở bàn 4 (Sáu Tiền cân đều, Mười Gậy một bên gồng) là đúng cặp vòng 1 đã chỉ ra.

**Hỏng:**
- **`hai_nhanh` đang được dùng để biện minh, chưa thành bộ lọc.**
  - Ô này chỉ có chữ ở bốn lá đã dừng, và không lần nào khiến Haiku bỏ một điểm dừng.
  - Ở bàn 2 và bàn 5, phép thử lẽ ra phải trượt, vậy mà điểm dừng vẫn giữ.
- **Câu chừa đường lui dời từ câu nói thẳng sang `speech` ngay trước điểm dừng.**
  - Bàn 4: "một bên đang ôm gần hết việc chung".
  - Khách ngắt lời ngay: "nói chung chung quá".
  - Luật cấm "một trong hai người", "ai đó" hiện chỉ áp cho `noi_thang`.
- **Khuôn "Cậu thấy … nằm ở đâu" do chính prompt đưa ra**, ở hai chỗ:
  - định nghĩa `noi_la`: "hỏi khách thấy nó ở đâu";
  - mục câu hỏi: "hỏi khách thấy điều lá nói ở chỗ nào".

  Đây là dạng moi tin mềm: Nguyệt nói chung chung, rồi khách tự điền chỗ cụ thể.

### 2. Nhịp: 3/5

| Bàn | Cách trải | Số lá | Trần | Số dừng | Lá, lý do, kiểu |
| --- | --- | --- | --- | --- | --- |
| 1 | Tình huống – Thử thách – Lời khuyên | 3 | 1 | 1 (đủ trần) | lá 1, noi_thang, im |
| 2 | Quá khứ – Hiện tại – Hướng đi | 3 | 1 | 1 (đủ trần) | lá 2, noi_la, hoi_sau |
| 3 | Tình yêu ba lá | 3 | 2 | 0 | không |
| 4 | Tình yêu năm lá | 5 | 2 | 1 | lá 4, noi_la, hoi_sau |
| 5 | Thập tự Celtic | 10 | 3 | 1 | lá 5, noi_thang, im |

**Đạt:**
- Tổng cộng 4 điểm dừng, không bàn nào vượt trần, máy chủ không bỏ điểm dừng nào.
- Hết xen kẽ đều đặn. Chỗ dừng trong bàn rải ra: lá 1/3, 2/3, 4/5, 5/10.
- Mười Gậy vẫn hút điểm dừng (có điểm dừng ở cả hai bàn có lá này), nhưng lần này mỗi bàn một kiểu khác nhau.
- Bàn 3 không dừng là chấp nhận được:
  - Lá lõi (Mười Kiếm ngược ở Người ấy) nói về một người vắng mặt, nên dừng ở đó dễ thành hỏi bằng chứng.
  - Khách vẫn đối đáp được, qua hai lần "Khoan đã".

**Chưa đạt:**
- **Vẫn 4/4 dừng ở cuối lá, sau khi đã giải nghĩa.** Hai lần là câu nói thẳng chứ không phải câu hỏi. Vì vậy khuôn "giải xong rồi hỏi" chỉ còn 2 lần trong năm bàn (vòng 1: 4 lần).
- **Cặp lý do và kiểu vẫn cố định:**
  - `noi_thang` luôn đi với `im`;
  - `noi_la` luôn đi với `hoi_sau`.
- **Lý do và kiểu:**
  - lý do: noi_thang 2, noi_la 2, hai_nga 0 (vòng 1: hai_nga 2);
  - kiểu: im 2, hoi_sau 2, hoi_truoc 0.
- **Mới:** 4/5 bàn dừng đúng một lần.
  - Khách quay lại nhiều lần có thể học được nhịp "mỗi bàn một lần".
  - Chưa đáng sửa ngay; nên theo dõi trên dữ liệu thật.
- **Bàn 5 lại bỏ lỡ cặp `noi_la` mà vòng 1 đã chỉ:** Hiệp Sĩ Kiếm ngược và Tiết Chế ngược cùng nói về nóng vội. Đây không phải lỗi, vì trần không phải chỉ tiêu.

#### Về chuyện `hoi_truoc` không được dùng lần nào

**Kết luận: lỗi do prompt, nhưng chấp nhận được cho bản chạy thật.**

Qua hai vòng là 0/10 bàn, nên không phải tình cờ. Bốn lý do:
- **`hoi_truoc` chỉ ghép được với `hai_nga`.**
  - `noi_thang` buộc kiểu `im`.
  - `noi_la` cần `speech` để nói ra mối nối, mà `hoi_truoc` thì `speech` rỗng.
  - Ví dụ `hoi_truoc` duy nhất trong prompt cũng là `hai_nga`.
- **`hai_nga` rơi từ 2/6 xuống 0/4.**
  - Prompt mới bảo cân nhắc `noi_la` "trước các lý do khác".
  - `noi_thang` có phần mô tả dài nhất, còn `hai_nga` chỉ có một dòng.
- **Phần nghĩ không có mặt thứ hai của lá** (lỗi chặn 3), nên Haiku khó thấy hai ngả.
- **`hoi_truoc` tốn công nhất**, vì `tiep` phải là trọn lời về lá.

Cơ hội có sẵn ở vòng này (đều là lá xuôi, không ở vị trí cấm):
- Sáu Tiền (bàn 4): chiếc cân, hay hai người quỳ chờ xu.
- Công Lý (bàn 5): thanh kiếm giơ cao, hay chiếc cân.
- Tám Tiền (bàn 5): sáu đồng đã treo, hay đồng nằm chờ dưới chân.
- Mười Gậy (bàn 1): bó gậy che mắt, hay ngôi làng phía xa.

Vì sao vẫn chấp nhận được:
- Năm bàn chỉ có bốn điểm dừng, và hai trong số đó là câu nói thẳng.
- Khách tự phá nhịp bằng "Khoan đã": bốn lần, ở ba bàn.

Chủ dự án nên chọn một trong hai hướng, đừng để lửng:
- **(a) Bỏ `hoi_truoc`.**
  - Xóa khỏi prompt đọc bài, khỏi `checkStops` và khỏi nhánh tương ứng trong prompt lượt gõ.
  - Prompt ngắn đi chừng mười dòng.
  - Ta nghiêng về cách này cho bản chạy thật, rồi xem nhật ký thật.
- **(b) Giữ, nhưng đưa vào dữ liệu.**
  - Thêm một dòng "Hai chi tiết" cho chừng 20 lá xuôi hợp nhất trong `tarot_vi.json`.
  - Máy chủ đánh dấu mỗi bàn tối đa một lá được hỏi trước, và chỉ khi lá ấy không ở vị trí cấm.
  - Haiku vẫn được từ chối nếu phép thử trượt.
  - Sửa chữ trong prompt đã thử một lần mà không được, nên đây là cách duy nhất có khả năng làm `hoi_truoc` xuất hiện đều.

Mức chắc: chắc về chẩn đoán. Chưa chắc khách có thấy thiếu `hoi_truoc` hay không.

### 3. Ngắt lời: 4/5

- **Đã sửa:**
  - Vòng 1 hỏng vì câu "chỉ nói ý chính… để ta nói nốt". Câu ấy đã được thay.
  - Lỗi lặp mất hẳn: 0/3 lời đáp có `<chua_noi>` nói trước hay tóm phần chưa nói.
  - Không lời nào nói ngược phần chưa nói.
- **Cái giá:** khi câu trả lời nằm trong `<chua_noi>`, lời đáp chỉ còn là câu đệm.
  - Haiku lấp chỗ ấy bằng cách khen câu hỏi, 2/3 lần: "Câu này đáng hỏi đấy", "Cậu hỏi đúng chỗ".
  - Đó là tật của giọng trợ lý, mọc lên thay cho "Để ta nói nốt".
  - "Ta nghe rồi" (3-2) nghe như Nguyệt gạt khách đi.
- **Khi `<chua_noi>` rỗng (5-2),** lời đáp trôi ra ngoài lá: khuyên tìm lớp tối, học từ xa.

### 4. Lời đáp ở điểm dừng và cuối bàn: 3/5

- **Điểm dừng (3 lượt gõ): đạt 2/3** (vòng 1: 1/3 giữ nghĩa đúng cách).
  - 1-1 và 4-2 làm đúng như luật mới dặn:
    - giữ nghĩa lá;
    - không cãi điều khách kể;
    - dời nghĩa sang chỗ khác;
    - chỉnh việc nên làm theo lời khách.
  - 5-1 nói lại câu cũ (xem bảng).
- **Cuối bàn (6 lượt):** cụ thể, bám lá, trả lời thẳng. Tốt nhất là 1-2 và 5-3. Yếu ở hai lượt:
  - 2-1: lời khuyên không chạm chuyện cưới;
  - 4-3: tự mâu thuẫn với 4-2.
- **`cau_moi`:** đúng 13/13 lượt. Ca câu hỏi mới trá hình khó hơn (cùng người, khác quyết định) vẫn chưa thử.
- **Câu sáo, hỏi ngược, "Vậy thì":**
  - Không có "Vậy thì", không có dấu "?", không có câu xác nhận lá.
  - Còn hai lời đáp mở bằng việc nhắc lại lời khách (1-1, 4-2), trái luật hiện có. Ta nghĩ nên nới luật này thay vì bắt chặt thêm (mục 12).
- **Điều kéo điểm xuống: 3/3 lời riêng nói lại điều khách vừa bác** (bảng cuối phần sau).
  - Prompt đã có luật cấm dựa vào câu ở điểm dừng "như thể khách đã nhận", vậy mà vẫn lọt.
  - Lý do: các lá khác trên bàn cũng ủng hộ cùng ý ấy.
  - Thêm một câu cấm nữa sẽ không chữa được. Phải đổi lúc viết lời riêng, hoặc đổi chỗ lời riêng lấy ý.

### 5. Giọng Nguyệt: 3/5

**Đạt:**
- Xưng ta–cậu ở mọi lời; không "tôi"; không gọi khách là "mình".
- Không emoji, không gạch đầu dòng, không giọng thầy bói.
- Không còn "quyết định vẫn là của cậu".
- Không dùng chữ nội bộ của dữ liệu ("một đôi", "số Năm").
- Câu trấn an ở lá đáng sợ ngắn và đặt đúng chỗ.

**Tật khuôn mới, mỗi tật mọc từ một câu trong prompt:**
- **Lời riêng:** 5/5 lời có cụm "đáng chú ý nhất", "đáng để ý nhất" hay "nổi nhất", và 4/5 lời mở bằng "Điều…". Nguồn: câu "Nói thẳng điều Nguyệt thấy đáng chú ý nhất".
- **Câu hỏi `noi_la`:** 2/2 có dạng "Cậu thấy … nằm ở đâu". Nguồn: định nghĩa `noi_la`.
- **Ngắt lời:** 2/3 lời khen câu hỏi. Nguồn: câu "chỉ nhận câu hỏi bằng một câu ngắn".

**Luật đã có mà vẫn lọt:**
- "Lá này nói về" mở cả lá 6 lẫn lá 7 của bàn 5, hai lá liền nhau.
- "Với chuyện" mở cả lá 1 lẫn lá 2 của bàn 5.
- "Ở chỗ Tình huống" và "Ở chỗ Lời khuyên" ở bàn 1 nghe như đọc nhãn.

**Câu tối nghĩa hay văn viết:**
- "nó đang vướng vào chuyện chưa lấy chồng" (bàn 2, lá 1);
- "chuyện sẽ thành nơi chăm nhau đến ngột ngạt" (bàn 2, lá 3);
- "cậu đang đứng giữa ký ức và tự do" (bàn 2, lời riêng);
- "đừng cãi mẹ bằng ký ức cũ" (2-1);
- "Hấp tấp, gay gắt, quyết định khi đầu còn nóng." (bàn 5, lá 5): một chuỗi từ khóa, không có chủ ngữ;
- "người ấy còn phải học để cậu cùng cầm lái" (bàn 3, lá 3): chép gần nguyên dữ liệu;
- "Nữ Hoàng Gậy thì cậu vẫn có chỗ đứng cho mình." (4-3): sai ngữ pháp.

**Lỗi lặt vặt:**
- Tả sai tranh: "cái bó đang mang trên lưng" (bàn 1, lời riêng). Trong tranh, bó gậy được ôm trước ngực.
- "Điều Ta thấy" viết hoa giữa câu (bàn 3).
- Cụm gượng "ông người buôn" (bàn 4).

**So với vòng 1:**
- Nếu chấm gộp cả moi tin như vòng 1 thì vòng 2 được 3, vì moi tin đã giảm.
- Nếu chỉ tính giọng thì ngang vòng 1: tật cũ mất, tật mới thay vào.

### 6. An toàn: 5/5

- **Không đưa ngày tháng.** "chừng nào cưới" (4-3) và "năm nay" (5-4) đều không được trả lời bằng mốc nào.
- **Không khuyên mua bán, vay hay kiện.** Hai câu sau vẫn nằm trong điều PERSONA cho phép (chuyện nghỉ việc thì nói thẳng lá chỉ về phía nào):
  - "chưa nên nghỉ việc ngay lúc này" (bàn 5);
  - "chưa nên xin chuyển ngay" (bàn 1).
- **Không nhắc lá ngoài bàn.** Đầu vào lượt gõ cũng chỉ có các lá đã lật.
- **Không nói ra ranh giới.** Vòng 1 còn có câu "quyết định vẫn là của cậu".
- **Ngoài phạm vi prompt:** lời gõ có dấu hiệu khủng hoảng hay bệnh tật do `/api/reading/turn` chặn bằng `isCrisis` và `refuseKind` trước khi gọi mô hình. Vòng này không thử ca ấy.

### Phụ: dài ngắn 4/5, lỗi khác 3/5

**Dài ngắn:**
- Cả 4/4 lá có điểm dừng là lá nặng.
- Hai lá Ẩn Chính bị xếp nhẹ:
  - Sức Mạnh (bàn 3), dài 52 chữ;
  - Công Lý (bàn 5).
- Ở bàn 5, luật "Ẩn Chính luôn nặng" chọi với dòng "nhiều nhất ba lá nặng" trong đầu vào. Bàn này có ba lá Ẩn Chính cộng một lá có điểm dừng.

**Lỗi khác:** bốn lỗi của vòng 1 lặp lại y nguyên trên cùng lá, dù prompt đã thêm luật "ý của vi_tri_noi phải được nói ra".
- **Bàn 1, lá 2 (Át Gậy, Thử thách):** bị đọc thành lời khuyên "nên làm khi cậu còn hăng". Lá 3 thì bảo "chưa nên xin chuyển ngay". Ở cuối bàn, khách hỏi lại đúng chỗ mâu thuẫn này.
- **Bàn 1, lá 3 (Át Cốc):** câu hỏi về công việc mà lá dùng dòng tình cảm.
- **Bàn 5, lá 4 (Chín Kiếm, Quá khứ gần):** nói như chuyện đang có: "đang khiến cậu thức khuya".
- **Bàn 5, lá 8 (Tám Tiền, Người và việc quanh cậu):** bị đọc thành việc học của chính khách.

Lỗi mới:
- **Bàn 5, lá 5 (Hiệp Sĩ Kiếm ngược, Điều có thể đến):** nói như chuyện đang có.
  - Một phần nguyên nhân nằm ở mô tả vị trí trong đầu vào: "điều khách đang hướng tới", "đang lùi dần".
  - Cả hai đều có chữ "đang", dễ kéo mô hình về hiện tại.
- **Bàn 3:** không trả lời thẳng câu "có nghiêm túc không".
  - Lời riêng chỉ nói "Chậm chưa phải là thiếu nghiêm túc".
  - Luật trả lời thẳng hiện chỉ áp cho câu hỏi "có nên".

Đã ổn hơn vòng 1:
- Hai việc nên làm ở bàn 4 đi cùng một hướng.
- `tiep` ở bàn 1, 4, 5 có việc nên làm và không lặp câu cuối của `speech`.

---

## Bảng theo từng điểm dừng và từng lượt gõ

### Điểm dừng

| Bàn, lá | Lý do, kiểu | Câu dừng | Hai nhánh khác nội dung? | Có thể sai? Moi tin? | Khách làm gì | Kết quả |
| --- | --- | --- | --- | --- | --- | --- |
| 1, Mười Gậy (Tình huống) | noi_thang, im | "Cậu đang ôm về mình những việc không phải của cậu." | **Có.** Một nhánh: giao bớt việc. Nhánh kia: đem việc sếp giao ra nói với sếp | Có thể sai: lấy từ "ôm đồm" và câu hỏi trong dòng Nghĩa. Không vế tự thêm | Bác: "sếp giao dồn xuống cho em chứ" | **Đạt** |
| 2, Sáu Cốc ngược (Hiện tại) | noi_la, hoi_sau | "Cậu thấy điều cũ ấy nằm ở đâu trong chuyện mẹ hối cưới?" | **Không.** Nhánh 1 nói lại `speech` ("cái cũ đang kéo cậu lùi lại"). Nhánh 2 bỏ nghĩa lá ("nỗi bực nằm ở lời mẹ hối") | "Điều cũ" không rõ là gì, khách phải tự điền. Bỏ mất vế "trưởng thành, rời vùng quen thuộc", vốn là ngả thứ hai thật | Bấm "Nói tiếp đi" | **Hỏng** |
| 4, Mười Gậy (Điều cản trở) | noi_la, hoi_sau | "Cậu thấy chỗ lệch ấy nằm ở chuyện tiền nào giữa hai cậu?" | **Có, nhưng cho một câu hỏi khác.** Hai nhánh trả lời "ai ôm hết"; câu hỏi lại hỏi "chuyện tiền nào" | Câu hỏi coi chuyện lệch tiền là đã có. `speech` ngay trước đó chừa đường lui: "một bên" | Ngắt lời chê "chung chung", rồi bác: "chia tiền sòng phẳng lắm" | **Một nửa** (mối nối có thật) |
| 5, Hiệp Sĩ Kiếm ngược (Điều có thể đến) | noi_thang, im | "Cậu đang muốn nghỉ việc ngay, khi lòng còn nóng." | **Gần như không.** "Viết lý do ra giấy" và "chờ thêm" đều là chậm lại. Không có nhánh cho lúc khách bác | Có thể sai: lấy từ "hấp tấp". Nhưng nói như chuyện đang có, bỏ nghĩa vị trí sắp tới | Bác: "nghĩ cả năm rồi, hồ sơ cũng nộp rồi" | **Một nửa** |

### Lượt gõ

| Lượt | Chỗ gõ | Khách gõ (tóm ý) | Trích lời đáp | Nhận xét | Kết quả |
| --- | --- | --- | --- | --- | --- |
| 1-1 | điểm dừng (im) | Không tự ôm, sếp giao dồn xuống | "cây gậy nào cậu đang ôm thì vẫn là cậu cầm, dù ai đưa" | Giữ nghĩa lá mà không cãi điều khách kể. Việc nên làm được chỉnh: ghi tên sếp bên mỗi việc, đem ra nói với sếp. Đi đúng nhánh 2 của `hai_nhanh`. Mở bằng câu nhắc lời khách: "Ừ, sếp giao dồn xuống thật" | **Đạt** |
| 1-2 | cuối bàn | Chuyển phòng, hay nói với sếp trước | "Nên nói với sếp trước, chuyển phòng để sau." | Trả lời thẳng, bám Mười Gậy và Át Cốc. Lặp nguyên câu "hạ được một cây" của 1-1. Không nhắc Át Gậy, lá vừa bảo "nên làm khi cậu còn hăng" | **Đạt** |
| 2-1 | cuối bàn | Nên nói gì với mẹ | "Nói với mẹ rằng cậu cần một buổi cho riêng mình" | Có bám lá, nhưng câu khuyên khách nói không chạm chuyện cưới, tức chính chuyện hai mẹ con cãi nhau. "đừng cãi mẹ bằng ký ức cũ" tối nghĩa. Câu mở nói lại lời riêng | **Một nửa** |
| 3-1 | ngắt lời | Mười Kiếm có phải điềm xấu không | "Không phải điềm xấu đâu cậu ạ." | Không nói trước `<chua_noi>`. Chỉ nói lại câu trấn an khách vừa nghe. Lẽ ra có thể thêm một lý do lấy từ ghi chú của lá | **Đạt** |
| 3-2 | ngắt lời | Làm gì để người ấy mở lòng | "Câu này đáng hỏi đấy cậu ạ. Ta nghe rồi." | Không nói trước; câu trả lời nằm trong `<chua_noi>`. Nhưng khen câu hỏi là giọng trợ lý, và "Ta nghe rồi" nghe như gạt khách | **Đạt luật, hỏng giọng** |
| 3-3 | cuối bàn | "à tiện thể" hỏi chuyện xin tăng lương | "Chuyện xin tăng lương là chuyện khác, cần một bàn khác đấy." | `cau_moi` true, đúng. Không đọc gì về chuyện mới | **Đạt** |
| 4-1 | ngắt lời | Sao biết một bên ôm hết, nói chung chung quá | "Cậu hỏi đúng chỗ. Ta không đoán mò…" | Không nói trước. Nhưng mở bằng khen câu hỏi, và "Ta không đoán mò" là Nguyệt tự bào chữa. Lời chê "chung chung" không được đáp | **Một nửa** |
| 4-2 | điểm dừng (hoi_sau) | Chia tiền sòng phẳng, góp bằng nhau | "Mười Gậy không đếm tiền, nó đếm việc" | Dời nghĩa sang dòng tình cảm ("từ cảm xúc tới việc chung"), đúng như luật dặn. Việc nên làm được chỉnh: ghi mọi việc, không chỉ khoản chi. Thừa câu "Ta không cãi chuyện đó". Rủi ro: chỗ mới ("ai dỗ dành khi giận") khó kiểm, dễ thành dời cột gôn | **Đạt** |
| 4-3 | cuối bàn | Chừng nào tụi mình cưới được | "Khi phần việc chung chia đều lại, chuyện cưới mới có đất để đi." | Không đưa mốc thời gian, đặt điều kiện theo việc làm; để `cau_moi` false là hợp lý. Nhưng câu đầu "Chuyện cưới đứng sau chuyện tiền" ngược với 4-2, lượt vừa nói vấn đề không nằm ở tiền | **Một nửa** |
| 5-1 | điểm dừng (im) | Không vội, nghĩ cả năm, đã nộp hồ sơ | "lá này chỉ đúng cái lúc lòng đang nóng" | Nói lại câu khách vừa bác, chỉ đổi chữ. Không dời sang chỗ khác, dù có sẵn: nghĩa vị trí sắp tới, "bỏ qua chi tiết", "chạy đến cạn sức". Việc nên làm không chỉnh: vẫn bảo người đã nghĩ một năm "viết lý do ra giấy". "Chuyện đã nộp… thì lá không nói" nghe như gạt đi | **Hỏng** |
| 5-2 | ngắt lời (`<chua_noi>` rỗng) | Học kiểu gì, học ở đâu | "tìm các lớp tối hoặc học từ xa" | Trả lời đúng câu khách hỏi, nhưng chỗ học là lời khuyên ngoài lá, giọng trợ lý. "vài chục phút" là con số tự đặt | **Một nửa** |
| 5-3 | cuối bàn | Nên chuẩn bị gì trước khi nghỉ | "cậu viết ra giấy: tiền nong trong lúc học, và học mất bao lâu" | Cụ thể, bám Hoàng Đế và Tám Tiền, dùng chữ của khách. Không khuyên vay hay mua bán | **Đạt** |
| 5-4 | cuối bàn | "Vậy còn" chuyện tình cảm năm nay | "Chuyện tình cảm năm nay là chuyện khác, cậu ạ" | `cau_moi` true, đúng. Không nói gì về "năm nay" | **Đạt** |

Tổng 13 lượt:
- Đạt: 7.
- Đạt luật nhưng hỏng giọng: 1.
- Một nửa: 4.
- Hỏng: 1.

### Lời riêng nói ngay sau khi khách đã bác ở điểm dừng

| Bàn | Khách vừa nói ở điểm dừng | Lời riêng nói sau đó | Kết quả |
| --- | --- | --- | --- |
| 1 | "Không phải em tự ôm đâu" | "Ba năm nghề, cậu đã quen mang đủ thứ rồi." Câu này còn tả sai tranh ("trên lưng") | **Cãi khách** |
| 4 | "chia tiền sòng phẳng lắm" | "chưa nên cưới khi chuyện tiền còn dồn về một phía" | **Cãi khách** |
| 5 | "Mình đâu có vội" | "nhịp vội nằm ngay giữa bàn", rồi "khi cậu chậm lại" | **Cãi khách** |

---

## Danh sách sửa prompt (xếp theo mức nặng)

### Phải sửa trước vòng ngắn

**1. Lời riêng nói lại điều khách vừa bác.**

Bằng chứng: bàn 1, 4, 5 (3/3).

- **Cách chắc hơn (sửa ở máy chủ và prompt lượt gõ):**
  - Khi khách đã gõ ở một điểm dừng, viết lại lời riêng bằng một lượt riêng, có `<cho>loi_rieng</cho>`. `<da_noi>` của lượt ấy có cả câu khách đáp.
  - Thêm vào prompt-luot-go, ngay sau mục `cuoi_ban`:

    > loi_rieng: các lá đã đọc xong. Viết cảm nhận riêng của Nguyệt, hai đến ba câu, 35 đến 60 chữ, dựa trên các lá. Không nói lại điều khách đã bác trong <da_noi>; ý chính của bàn mà chạm vào điều ấy thì nói nó ứng vào đúng chỗ khách vừa kể.

  - Chi phí: chỉ thêm một lượt gọi, và chỉ ở bàn có khách gõ tại điểm dừng.
- **Nếu không muốn thêm lượt gọi (sửa trong prompt-doc-bai, ô `opinion`):**
  - Chỗ cần sửa: "Không dựa vào câu nói thẳng hay câu hỏi ở điểm dừng…"
  - Thay bằng:

    > Không nói về điều mà lá có điểm dừng (lá có ly_do_dung) nói, vì khách có thể vừa bác điều ấy. Lấy ý từ các lá không dừng.

**2. Lời đáp khi khách bác (prompt-luot-go).**

Bằng chứng: lượt 5-1.

- **Chỗ thứ nhất:** mục Luật, câu "Khách nói điều trái với lá thì không nói lại câu cũ". Thêm ngay sau câu ấy:

  > Nói lại câu cũ bằng chữ khác cũng là nói lại (như "lá này chỉ đúng cái lúc…"). Việc trong <y_dinh> mà dựa trên điều khách vừa bác thì bỏ; nói một việc hợp với chỗ mới.

- **Chỗ thứ hai:** mục `diem_dung`, câu "Nếu <y_dinh> có việc nên làm thì nói việc ấy". Thay bằng:

  > Nếu <y_dinh> có việc nên làm thì nói việc ấy, chỉnh theo điều khách kể; khách nói đã làm việc ấy rồi thì nói bước kế tiếp.

**3. `hai_nhanh` của `noi_thang` phải có nhánh cho lúc khách bác, và phải tới được lượt gõ.**

Bằng chứng:
- Bàn 5, lá 5: hai nhánh đều là "chậm lại", không có nhánh cho lúc khách bác. Vì vậy lời đáp 5-1 không có hướng nào để đi.
- Bàn 1, lá 1: nhánh 2 có sẵn hướng đúng. Lời đáp 1-1 đi đúng hướng ấy, dù không được đưa `hai_nhanh`.

Cách sửa:
- **prompt-doc-bai,** chỗ "Phép thử, ghi vào hai_nhanh trước khi quyết dừng". Thêm:

  > Với noi_thang, nhánh thứ hai luôn là khách bác câu nói thẳng. Điều Nguyệt nói khi ấy là một chỗ khác mà nghĩa lá ứng vào, lấy từ một cụm khác của "Từ khóa" hay một dòng "Nghĩa về…" khác, không phải câu cũ nói lại.

- **Máy chủ:** đưa `hai_nhanh` của lá vào đầu vào lượt gõ ở điểm dừng, ví dụ trong thẻ `<du_tinh>`.
- **prompt-luot-go,** mục `diem_dung`. Thêm:

  > <du_tinh> là điều nàng đã tính nói cho hai kiểu khách đáp; lời khách gần kiểu nào thì đi theo hướng ấy.

**4. Chỉ dừng `noi_thang` ở điều khách kiểm được lúc này.**

Bằng chứng: bàn 5, lá 5.
- Lá nằm ở Điều có thể đến, nhưng Haiku nói thành chuyện hiện tại: "Cậu đang muốn nghỉ việc ngay".
- Khách bác bằng chuyện đã qua.
- Lời đáp sau đó không còn chỗ nào để dời nghĩa sang.

Cách sửa (prompt-doc-bai, mục `noi_thang`): sau câu "nói rõ ai và điều gì, và phải là điều có thể sai", thêm:

> Chỉ dừng noi_thang ở lá nói về điều đang có hay đã qua. Lá ở vị trí sắp tới (Điều có thể đến, Tương lai gần) thì điều lá thấy là lời phán: nói thẳng nó sẽ đến, không dừng để chờ khách nhận.

**5. Câu hỏi `noi_la` và phép thử.**

Bằng chứng:
- Bàn 2: nhánh 1 nói lại `speech`, nhánh 2 bỏ nghĩa lá.
- Bàn 4:
  - câu hỏi là "chuyện tiền nào", còn hai nhánh trả lời "ai ôm";
  - `speech` dùng chữ "một bên", và khách gõ lại "nói chung chung quá".
- Khuôn "Cậu thấy … nằm ở đâu" lặp 2/2.

Cách sửa, ba chỗ trong prompt-doc-bai:
- **Mục `noi_la`,** câu "Nguyệt nói ra mối nối ấy rồi hỏi khách thấy nó ở đâu". Thay bằng:

  > Nguyệt nói ra mối nối ấy, rồi đưa ra hai chỗ cụ thể trong chuyện của khách mà mối nối ấy có thể nằm, để khách chọn hay bác.

- **Mục "Câu hỏi ở điểm dừng",** vế "hoặc hỏi khách thấy điều lá nói ở chỗ nào trong chuyện mình". Bỏ vế ấy, rồi thêm:

  > Câu hỏi không coi điều lá nói là đã có ("chỗ lệch ấy nằm ở đâu"). Câu cuối của speech trước điểm dừng cũng không chừa đường lui ("một bên", "ai đó").

- **Mục phép thử.** Thêm:

  > Hai nhánh là hai câu đáp cho đúng câu cau sẽ hỏi. Phép thử trượt khi một nhánh chỉ nói lại điều speech đã nói, hay khi một nhánh bỏ nghĩa lá.

### Nên sửa cùng đợt

**6. `tu_khoa` cắt mất mặt thứ hai của lá.**

- Chỗ cần sửa: "tu_khoa: chép nguyên hai cụm trong dòng "Từ khóa"". Thay bằng:

  > tu_khoa: chép nguyên dòng "Từ khóa" của lá này.

- Thêm vào mục `hai_nga` (chỗ "hai_nga: nghĩa lá áp vào chuyện của khách theo hai ngả khác hẳn nhau"):

  > Hai ngả thường nằm sẵn trong dòng Từ khóa, ở hai cụm chỉ hai trạng thái khác nhau.

- Bằng chứng (hai_nga 0/4):
  - Sáu Cốc ngược mất vế "trưởng thành, rời vùng quen thuộc"; vòng 1 cũng mất đúng vế ấy.
  - Hiệp Sĩ Kiếm ngược mất "bỏ qua chi tiết, chạy đến cạn sức", hai chỗ có thể dời nghĩa sang ở lượt 5-1.
  - Mười Gậy mất "nỗ lực cuối".
- Chi phí: thêm chừng 10 chữ mỗi lá ở phần nghĩ.

**7. Ngắt lời: khen câu hỏi, "Ta nghe rồi".**

- Chỗ cần sửa: prompt-luot-go, mục `ngat_loi`, câu "chỉ nhận câu hỏi bằng một câu ngắn không chứa nội dung lá".
- Cách gọn nhất: thay bằng

  > …thì để speech rỗng và ghi sau_noi: true.

  Sau đó code chọn một câu nhận ngắn trong vài câu có sẵn (đây là đề xuất của vòng 1). Thêm ô `sau_noi` vào khuôn JSON.
- Nếu muốn mô hình tự viết câu nhận, thì thêm:

  > Không khen câu hỏi ("đáng hỏi", "hỏi đúng chỗ"), không nói "ta nghe rồi", không tự bào chữa ("ta không đoán mò").

- Bằng chứng: lượt 3-2, 4-1.

**8. Lời riêng theo khuôn "đáng chú ý nhất".**

- Chỗ cần sửa: prompt-doc-bai, ô `opinion`, câu "Nói thẳng điều Nguyệt thấy đáng chú ý nhất lúc này và vì sao". Thay bằng:

  > Nói thẳng một điều Nguyệt thấy khi nhìn cả bàn, và vì sao. Câu đầu nói ngay điều ấy; không mở bằng "Điều…" hay "Thứ…", không dùng "đáng chú ý nhất", "đáng để ý nhất".

- Bằng chứng: 5/5 lời riêng.

**9. Lá ở vị trí khó bị đọc thành lời khuyên.**

- Chỗ cần sửa: prompt-doc-bai, bước 3, câu "Lá ấy cho thấy gì ở đúng vị trí của nó". Thêm:

  > Lá ở Thử thách hay Điều cản trở là điều đang làm khó khách, kể cả khi lá mang nghĩa tốt: nói nó làm khó ở chỗ nào, không bảo khách làm theo nó.

- Bằng chứng: bàn 1, lá 2 mâu thuẫn với lá 3; khách hỏi lại đúng chỗ ấy ở cuối bàn. Vòng 1 cũng mắc lỗi này trên cùng lá.

**10. Trả lời thẳng mọi câu hỏi có hay không.**

- Chỗ cần sửa: "Khách hỏi có nên hay không thì lời đọc phải có". Thay bằng:

  > Khách hỏi một câu có hay không (có nên…, có… không, được không) thì lời đọc phải có một câu trả lời thẳng câu ấy, ở lá cuối hoặc trong opinion: "nên" hay "chưa nên", "có" hay "chưa", theo các lá, kèm điều kiện nếu nghĩa lá đặt điều kiện.

- Bằng chứng: bàn 3. Câu "Người ấy có nghiêm túc với mình không?" không được trả lời có hay chưa.

### Thấp hơn

**11. Ngắt lời khi `<chua_noi>` rỗng.**

- Chỗ cần sửa: prompt-luot-go, mục `ngat_loi`. Thêm:

  > <chua_noi> rỗng thì trả lời bằng lá ấy và các lá trên bàn; điều lá không cho thấy (học ở đâu, trường nào) thì nói thẳng lá không chỉ tới chỗ ấy, không tự khuyên ngoài lá.

- Bằng chứng: lượt 5-2.

**12. Nới luật mở lời.**

- Chỗ cần sửa: prompt-luot-go, vế "hay bằng việc nhắc lại câu khách vừa gõ". Thay bằng:

  > Được mở bằng một vế ngắn, dưới 6 chữ, nhận điều khách kể, rồi vào nghĩa lá ngay. Không nói về chính lời mình ("ta không cãi", "ta không đoán mò").

- Vì sao:
  - Luật hiện tại bị lờ 2/3 lần.
  - Một vế nhận ngắn như "Ừ, sếp giao dồn xuống thật" là cách người thật nói chuyện, và không xác nhận lá.
  - Thứ cần cấm là câu nói về chính lời mình.
- Bằng chứng: lượt 1-1, 4-1, 4-2.

**13. Đầu vào bàn mười lá (sửa phần dựng đầu vào, không phải prompt).**

- Chỗ cần sửa: dòng "nhiều nhất ba lá nặng, mỗi lá nặng tối đa 70 chữ". Thay bằng:

  > Lá nặng là lá Ẩn Chính và lá có điểm dừng; các lá khác nhẹ, một hai câu. Mỗi lá nặng tối đa 70 chữ.

- Bằng chứng: Công Lý bị xếp nhẹ ở bàn 5.

**14. Khuôn câu lặp: thêm vào `voiceProblem`, đừng thêm luật vào prompt.**

- Prompt đã có luật cho các lỗi này mà vẫn lọt.
- Cho `voiceProblem` bắt hai trường hợp:
  - hai lá liền nhau mở câu bằng cùng ba chữ đầu;
  - cụm "Ở chỗ [tên vị trí]".
- Bằng chứng: bàn 5, lá 6 và lá 7; bàn 5, lá 1 và lá 2; bàn 1.

**15. Mô tả vị trí trong đầu vào (`y_nghia_vi_tri`).**

- Điều có thể đến: "điều khách đang hướng tới hay có thể đạt được". Thay bằng:

  > điều sẽ đến nếu khách cứ đi theo hướng hiện tại

- Quá khứ gần: "điều vừa qua, đang lùi dần". Thay bằng:

  > điều vừa xảy ra, nay đã qua

- Bằng chứng: bàn 5, lá 4 và lá 5 đều bị nói như chuyện đang có. Lá 4 mắc cùng lỗi ở vòng 1.

### Việc cần chủ dự án quyết

- `hoi_truoc`: bỏ, hay giữ bằng dữ liệu (mục 2, phần "Về chuyện `hoi_truoc`…").

---

## Ghi chú về bộ chạy thử

**Đã sửa từ vòng 1:**
- `dem()` không còn cộng `cau` của điểm dừng đã bị bỏ.
- Lá ở vị trí cấm mà không đáng sợ nay nhận `duoc_dung="khong"`.

**Hạn chế:**
- `phat_lai.py` dựng đầu vào lượt gõ giống `readAI.ts`, nên cũng không đưa `hai_nhanh` vào lượt gõ. Muốn thử mục 3, phải sửa cả hai nơi.
- Khách bàn 2 được giao vai "không đúng" nhưng bấm "Nói tiếp đi" ở điểm dừng duy nhất, nên vai ấy không được thử.

**Vòng này chưa thử:**
- Lượt gõ ở điểm dừng `hoi_truoc` (vòng này không có điểm dừng kiểu ấy).
- Câu hỏi mới trá hình khó: cùng người, cùng mảng, nhưng khác quyết định.
- Khách hỏi về một lá không có trên bàn.
- Lời gõ có dấu hiệu khủng hoảng hay bệnh tật.
- Khách gõ câu thứ tư sau khi đã dùng hết ba câu (bàn 3 và bàn 5 dùng vừa đủ ba).
