# Kế hoạch: buổi đọc có đối đáp

Ngày 2026-12-07. Đây là bản thiết kế, chưa làm. Cùng ngày đã sửa một lần: Nguyệt dừng khi có lý do, không dừng theo lượt. Chủ dự án cần quyết các câu ở mục "Cần chủ dự án quyết" trước khi bắt đầu.

## Mục tiêu

Khách phải thấy mình đang ngồi nói chuyện với Nguyệt, chứ không phải đang đọc một bài luận.

Nguyệt dừng lại khi có điều cần hỏi, hoặc khi cần xem khách phản ứng ra sao. Nàng không dừng theo một nhịp đều kiểu "nói ngắn, hỏi, nói ngắn, hỏi". Khách đáp, hoặc tự ngắt lời nàng, và Nguyệt nói tiếp dựa trên điều khách vừa nói.

Buổi đọc vẫn không thành chatbot hỏi gì đáp nấy:
- chi phí có trần;
- mọi câu khách gõ đều qua kiểm tra an toàn;
- lá vẫn chỉ rút ở máy chủ.

PERSONA đã ghi Nguyệt "hay hỏi hơn giảng". Bản này làm cho điều đó có thật trên màn hình.

Xong là khi đạt đủ các điều sau:
- **Dừng có lý do:** mỗi điểm dừng có một lý do ghi được, và các nhánh đáp khác nhau thật về nội dung. Giám khảo chấm điều này.
- **Nhịp không đều:** trong bộ thử, số lần dừng, chỗ dừng và kiểu dừng khác nhau giữa các bàn. Giám khảo đọc bản chép lời mà không đoán trước được lúc nào Nguyệt sẽ hỏi.
- **Dài ngắn theo lá:** lá nặng nói dài, lá nhẹ nói ngắn. Chỉ có trần độ dài để vừa khung thoại.
- **Không phải chờ khi bấm:** bấm nút thì Nguyệt đáp ngay, không chờ mạng. Gõ chữ thì có lời đáp trong khoảng 6 giây (mục tiêu, đo khi làm).
- **Lá giữ nguyên:** câu đáp của khách không làm đổi lá nào, cũng không đổi chiều nghĩa của lá nào.

## Hiện nay khách làm được gì

Khách đã có ba chỗ để đáp lại:
- đồng ý với cách trải Nguyệt gợi ý, hoặc tự chọn cách khác;
- tự chọn lá trong dải bài;
- rút thêm lá làm rõ.

Từ lúc lật lá đầu tới lúc gom bàn, khách chỉ ngồi nghe. Lời đọc tới một lần (`/api/reading`, đợt NDJSON thứ hai) và chạy liền một mạch tới `deciding`.

## Bốn nguyên tắc

1. **Dừng vì có lý do, không vì tới lượt.**
   - Người đọc thật dừng lại khi cần biết điều gì đó mới nói tiếp được, hoặc khi vừa nói một điều nặng.
   - Không có lý do thì không dừng.
   - Trần số điểm dừng chỉ là giới hạn trên, không phải chỉ tiêu. Xem mục "Điểm dừng".
2. **Nút trước, chữ sau.**
   - Điểm dừng nào cũng trả lời được bằng nút.
   - Lời đáp cho từng nút được viết sẵn trong chính lần gọi AI đọc bài, nên bấm là Nguyệt nói ngay, không tốn thêm lần gọi nào.
   - Gõ chữ là tùy khách và có trần. Gõ được ở điểm dừng, ở cuối bàn, và lúc ngắt lời Nguyệt.
3. **Câu đáp chỉ đổi cách áp nghĩa.**
   - Câu đáp của khách không đổi lá, không đổi nghĩa lá (bất biến 1). PERSONA cũng ghi rõ: "không bẻ nghĩa lá để chiều khách".
   - Khách chọn nhánh trái với lá thì Nguyệt giữ nguyên nghĩa và nói lá vẫn nói vậy. Nàng chỉ ra chỗ khác trong chuyện của khách mà nghĩa ấy có thể ứng vào.
   - Nàng không xin lỗi và không rút lời, đúng luật phán chắc.
4. **Học nhịp đối đáp, không học cách moi tin.** Wooffitt ghi được nhịp ba bước trong buổi đọc thật: người đọc nói một ý, người hỏi xác nhận, người đọc nói tiếp. Đó cũng là cách thầy bói moi tin. Vì vậy Nguyệt:
   - chỉ hỏi để biết khách nhận ra nghĩa lá ở chỗ nào trong chuyện của mình, hoặc để chọn giữa hai cách áp nghĩa;
   - không hỏi tên, tuổi, ngày sinh hay ngoại hình của người khác;
   - không hỏi chung chung "có đúng không";
   - không nói lại điều khách vừa kể như thể lá đã tiết lộ điều đó;
   - không nói "ta biết ngay mà" sau khi khách xác nhận.

## Buổi đọc mới, từng bước

| # | Nguyệt | Khách | Gọi AI thêm? | Khác hiện nay |
| --- | --- | --- | --- | --- |
| 1 | Mời viết câu hỏi | Viết câu hỏi | không | giữ nguyên |
| 2 | Nói lại câu hỏi theo ý mình hiểu ("Cậu đang hỏi…"), rồi nói lý do và cách trải | "Trải như vậy", "Chọn cách khác", "Sửa câu hỏi" | không, cùng lần gọi gợi ý | thêm câu nói lại câu hỏi (Wen, Ch.28 bước 1). "Sửa câu hỏi" là lối ra khi Nguyệt hiểu sai |
| 3 | Chỉ khi câu hỏi thiếu điều cách trải cần thì hỏi thêm một câu | hai nút gợi ý, hoặc "Kể bằng lời" | không | mới. Câu trả lời ghép vào bối cảnh của bàn |
| 4 | Xào, mời chọn lá | chọn lá | không | giữ nguyên |
| 5 | Lật từng lá. Lá nặng nói dài, lá nhẹ nói ngắn. Chỉ dừng khi có lý do, nên có bàn không dừng lần nào | bấm nút hoặc gõ chữ ở điểm dừng; bấm "Khoan đã" bất cứ lúc nào Nguyệt đang nói | chỉ khi gõ chữ | mới, xem mục "Điểm dừng" và mục "Khách ngắt lời" |
| 6 | Gặp lá đáng sợ thì câu đầu trấn an trước. Có thể dừng để xem khách đã yên lòng chưa | | không | mới (Wen, Ch.19, ca Cora) |
| 7 | Hết bàn | "Gom lại giúp mình", "Rút thêm một lá", "Hỏi Nguyệt thêm" | chỉ khi gõ chữ | thêm "Hỏi Nguyệt thêm" |
| 8 | Gom bàn, nhắc lại những gì khách đã đáp | | đã có lần gọi này | lời gom nhận thêm các câu đáp |

Ở bước 2, AI quyết có cần hỏi thêm hay không ngay trong lần gọi gợi ý (`chooseAI.ts`). Máy chủ cho tối đa một câu hỏi thêm. Trả lời câu ấy không tốn lần gọi AI nào: câu trả lời chỉ đi kèm câu hỏi gốc vào lần gọi đọc bài.

## Điểm dừng

### Khi nào dừng

Nguyệt chỉ dừng khi có một trong bốn lý do sau. AI ghi lý do vào trường `ly_do`; khách không thấy trường này.

| `ly_do` | Khi nào |
| --- | --- |
| `hai_nga` | Nghĩa lá áp vào chuyện của khách theo hai ngả khác nhau, và Nguyệt cần biết ngả nào mới nói tiếp được |
| `noi_thang` | Lá cho thấy một điều khách chưa kể. Nguyệt nói thẳng ra rồi chờ khách phản ứng |
| `dang_so` | Lá nằm trong danh sách lá đáng sợ. Nguyệt trấn an rồi xem khách đã yên lòng chưa |
| `noi_la` | Lá vừa lật nối với, hoặc chọi với, một lá đã lật. Nguyệt hỏi khách thấy mối nối ấy ở đâu trong chuyện của mình |

**Phép thử cho mọi điểm dừng:** các nhánh đáp phải khác nhau về nội dung, không chỉ khác chữ. Nếu nhánh nào cũng nói gần như cùng một điều thì đó không phải câu hỏi thật, và phải bỏ điểm dừng ấy. Máy chủ không kiểm được điều này, nên phải dựa vào prompt và giám khảo ở bước thử.

Không có lý do thì không dừng. Một bàn ba lá đọc một mạch là chuyện bình thường. Hỏng có thể theo cả hai chiều:
- bàn nào cũng dừng đủ trần;
- gần như bàn nào cũng không dừng lần nào.

### Trần số điểm dừng

Đây là giới hạn trên, không phải chỉ tiêu.

| Cách trải | Trần |
| --- | --- |
| Có hay không (1 lá) | 1 |
| Ba lá | 2 |
| Tình yêu năm lá | 2 |
| Thập tự Celtic | 3 |

Ở lá Hướng đi, Lời khuyên và Kết cục chỉ được dừng với lý do `dang_so`. Luật `hoi` hiện có cấm hỏi ở các lá này; luật mới chỉ nới ra cho lá đáng sợ.

Không có chỗ dừng định sẵn, kể cả với Thập tự Celtic: AI chọn chỗ dừng theo lý do. Máy chủ chặn khi vượt trần hoặc khi dừng sai vị trí.

### Ba kiểu dừng

Trường `kieu` cho biết Nguyệt dừng ở chỗ nào trong lời mình nói về lá.

| `kieu` | Nguyệt làm gì | Hay đi với |
| --- | --- | --- |
| `hoi_truoc` | Gọi tên lá xong là hỏi khách thấy gì trước trong tranh. Hai nút là hai chi tiết của tranh, lấy từ `hinh_anh`. Mỗi nhánh là phần giải bắt đầu từ chi tiết khách chọn (cách của Greer) | `hai_nga` |
| `hoi_sau` | Giải xong rồi hỏi một câu | `hai_nga`, `noi_la`, `dang_so` |
| `im` | Nói thẳng một câu rồi im, không hỏi gì. Hai nút là phản ứng của khách, viết riêng cho câu ấy ("Ừ, một mình", "Có người biết") | `noi_thang`, `dang_so` |

`hoi_truoc` tốn chữ nhất, vì mỗi nhánh chứa trọn phần giải. Mỗi bàn chỉ dùng kiểu này tối đa một lần. Với kiểu này, "Nói tiếp đi" dùng lại nhánh đầu, không viết thêm nhánh thứ ba.

### Một điểm dừng gồm

```
dung: null | {
  ly_do: "hai_nga" | "noi_thang" | "dang_so" | "noi_la",  // khách không thấy
  kieu: "hoi_truoc" | "hoi_sau" | "im",
  cau,      // câu cuối trước khi dừng: một câu hỏi, hoặc (với kiểu im) một câu nói thẳng
  nut: [{ nhan, dap }, { nhan, dap }],
  tiep      // lời nói khi khách bấm "Nói tiếp đi"; với hoi_truoc thì bỏ trống, dùng lại nhánh đầu
}
```

- `nhan` tối đa 4 chữ, viết bằng lời của khách.
- `dap` không có độ dài định sẵn và không kết bằng câu hỏi, để một điểm dừng không đẻ ra điểm dừng khác.
- Ngoài hai nút ấy luôn có thêm "Nói tiếp đi" để bỏ qua, và "Kể thêm…" để gõ chữ khi còn lượt chữ.

Lời riêng của Nguyệt ("Còn ta thì…", trường `opinion`) vẫn đi sau lá có `y_rieng`. Nếu lá ấy có điểm dừng thì lời riêng nói sau nhánh đáp. Lời riêng không còn được kết bằng câu hỏi, vì câu hỏi chỉ đặt ở điểm dừng.

## Dài ngắn theo sức nặng của lá

- **Lá nặng nói dài.** Đó là các lá ở vị trí cốt lõi của câu hỏi, lá Ẩn Chính, lá có `y_rieng`, hay lá chọi với cả bàn.
- **Lá nhẹ nói một hai câu.**
- **Trần:** tối đa 100 chữ cho một lá trước khi dừng hay sang lá kế. Không có mức tối thiểu. Khung thoại vẫn tự chia câu dài như hiện nay.
- **Không phải lá nào cũng kết bằng lời khuyên.** Lá nào cũng kết bằng "một việc nên làm" cũng là một nhịp máy. Lá có việc đáng làm thì mới nói việc ấy. Phần còn lại dồn về lá Lời khuyên hay Hướng đi, hoặc về lời gom.

## Khách ngắt lời

Không phải lúc nào cũng chờ Nguyệt mời. Trong lúc Nguyệt đang nói về bất cứ lá nào, khách có nút "Khoan đã", đặt cạnh nút "Sang lá kế" đang có trong `Dialogue.tsx`.

- **Bấm "Khoan đã":** lời đọc dừng ở khung đang hiện, ô gõ mở ra. Câu gõ này tính vào trần câu gõ chữ. Hết lượt chữ thì nút ẩn đi.
- **Đầu vào cho AI:** ngoài phần Nguyệt đã nói, AI nhận cả phần nàng chưa nói của lá ấy, để lời đáp không nói trước và không nói ngược phần còn lại. Lời đáp ngắn, rồi Nguyệt nói tiếp từ khung kế.
- **Lá có điểm dừng ở phía sau:** điểm dừng vẫn giữ nguyên.

## Ví dụ một buổi ba lá

Câu hỏi: "Mình làm kế toán năm năm rồi, chán lắm. Có nên nghỉ để mở tiệm bánh không?" Cách trải: Tình huống – Thử thách – Lời khuyên.

Câu gọi tên lá theo đúng khuôn của `reader.ts`. Lời ghi *(viết sẵn)* có sẵn từ lần gọi gợi ý hoặc lần gọi đọc bài. Lời ghi *(gọi AI)* cần một lần gọi riêng.

> **Nguyệt** *(viết sẵn)*: Cậu đang hỏi có nên bỏ chỗ làm năm năm để mở tiệm bánh. Chuyện đang ở ngã ba, nên ta muốn xem điều gì giữ chân cậu và nên bước thế nào. Ta trải Tình huống, Thử thách, Lời khuyên, ba lá nhé.
> `[Trải như vậy]` `[Chọn cách khác]` `[Sửa câu hỏi]`
> **Khách bấm**: Trải như vậy
>
> **Nguyệt** *(viết sẵn)*: Tiệm bánh ấy cậu đã bán thử bao giờ chưa, hay mới là ý định?
> `[Đã bán thử]` `[Mới là ý định]` `[Kể bằng lời]`
> **Khách bấm**: Mới là ý định
>
> *(xào bài, khách chọn ba lá như hiện nay)*
>
> **Nguyệt** *(viết sẵn; `hai_nga`, `hoi_truoc`)*: Tình huống: Tám Cốc (Eight of Cups). Cậu nhìn lá này, thấy gì trước?
> `[Cốc còn chỗ hở]` `[Người đang bỏ đi]` `[Nói tiếp đi]` `[Kể thêm…]`
> **Khách bấm**: Người đang bỏ đi
> **Nguyệt** *(viết sẵn, nhánh "Người đang bỏ đi")*: Ừ, người ấy lặng lẽ đi, chẳng ai đuổi. Tám chiếc cốc vẫn còn đó. Chỗ cậu đang đứng không tệ, chỉ là lòng cậu đã thấy thiếu một điều. Người bỏ đi vì thiếu thì đi chắc chân hơn người bỏ đi vì mệt.
>
> *(Nhánh kia, nếu khách bấm "Cốc còn chỗ hở": "Tám chiếc mà vẫn hở một chỗ. Bề ngoài đủ đầy, nhưng thiếu đúng một thứ. Cậu thử gọi tên thứ ấy ra xem, nó có phải là tiệm bánh không, hay tiệm bánh chỉ là cái cớ." Hai nhánh cùng một nghĩa lá nhưng đi hai ngả, nên điểm dừng này qua được phép thử.)*
>
> **Nguyệt** *(viết sẵn; `noi_thang`, `im`)*: Thử thách: Năm Tiền (Five of Pentacles). Hai người co ro đi trong tuyết, ngay dưới một ô cửa sáng đèn, mà chẳng ai ngẩng lên. Điều cản cậu là nỗi sợ hụt tiền khi mất lương tháng. Và cậu đang lo chuyện ấy một mình.
> `[Ừ, một mình]` `[Có người biết]` `[Nói tiếp đi]` `[Kể thêm…]`
> **Khách gõ**: Mình chưa dám nói với bố mẹ, sợ bị mắng.
> **Nguyệt** *(gọi AI)*: Thế thì ô cửa sáng kia chưa chắc là bố mẹ. Có thể là một người đã từng mở quán, hay một người bạn giỏi tính toán. Tuần này cậu kể cho một người như thế, nhờ họ xem giúp con số trước khi nói với nhà.
>
> **Nguyệt** *(viết sẵn, không dừng)*: Lời khuyên: Tiểu Đồng Tiền (Page of Pentacles). Người trẻ này nâng đồng tiền ngang mắt, nhìn say sưa như quên cả cánh đồng. Lá chỉ về phía đi, nhưng đi như người học việc.
> **Khách bấm "Khoan đã", gõ**: Vậy là nên nghỉ việc luôn hả?
> **Nguyệt** *(gọi AI, biết phần chưa nói của lá)*: Chưa đâu. Lá bảo đi, nhưng chưa bảo nghỉ ngay. Để ta nói nốt.
> **Nguyệt** *(viết sẵn, phần còn lại của lá)*: Chưa nộp đơn vội. Cuối tuần làm một mẻ bán thử, ghi lại mỗi mẻ lời được bao nhiêu. Con số ấy đứng vững rồi hẵng nghỉ.
> `[Gom lại giúp mình]` `[Rút thêm một lá · còn 3]` `[Hỏi Nguyệt thêm]`
> **Khách gõ**: Lỡ bán thử mà ế thì sao?
> **Nguyệt** *(gọi AI)*: Thì cậu học được một điều mà chưa mất đồng lương nào. Người học việc trong lá đâu đòi đồng tiền đầu tiên phải sinh lời. Ế thì đổi món hay đổi chỗ bán, rồi thử thêm mẻ nữa.
> *(đã dùng 3/3 câu gõ chữ, ô gõ và nút "Khoan đã" ẩn đi)*

Ba lá đi theo ba nhịp khác nhau:
- Lá đầu: Nguyệt hỏi trước khi giải.
- Lá hai: Nguyệt nói thẳng rồi im.
- Lá ba: Nguyệt không dừng, nhưng khách tự ngắt lời.

Một bàn khác cùng cách trải có thể không dừng lần nào, hoặc chỉ dừng ở một lá. Lá đầu không kết bằng lời khuyên. Ở lá hai, việc nên làm chỉ đến vì khách kể thêm. Phần còn lại dồn về lá Lời khuyên.

Cả buổi gọi AI năm lần: gợi ý, đọc bài và ba câu gõ chữ. Lần gom bàn là lần thứ sáu. Nếu khách chỉ bấm nút, buổi này tốn đúng số lần gọi như hiện nay.

## Câu gõ chữ

**Ở đâu:**
- "Kể thêm…" ở điểm dừng;
- "Khoan đã" lúc Nguyệt đang nói;
- "Hỏi Nguyệt thêm" ở cuối bàn;
- "Kể bằng lời" ở câu hỏi thêm (bước 3). Chỗ này không gọi AI và không tính vào trần.

**Trần:** đề xuất 3 câu có gọi AI mỗi buổi, như nhau với mọi gói; mỗi câu tối đa 300 ký tự. Hết trần thì ô gõ và nút "Khoan đã" ẩn đi, chỉ còn nút. Nguyệt không nói gì về gói trả phí lúc này.

**Mỗi câu gõ đi qua các bước sau, theo thứ tự:**
1. **`isCrisis`:** dừng buổi đọc, đặt `readings.status = 'stopped'`, hoàn lượt của buổi này (bất biến 2), trả lời khủng hoảng. Trình duyệt khóa trải bài như hiện nay. Trình duyệt cũng kiểm trước bằng đúng hàm này, như đang làm với câu hỏi đầu.
2. **`refuseKind`:** Nguyệt nói ngắn rằng chuyện ấy nàng không đọc bằng lá, rồi buổi đọc đi tiếp. Không gọi AI, không tính vào trần.
3. **`sensitiveKind`:** bật cờ cho AI như với câu hỏi đầu.
4. **Gọi AI.** Đầu vào gồm:
   - câu hỏi gốc và bối cảnh;
   - đúng các lá đã rút;
   - những lời đã nói;
   - khi ngắt lời: phần chưa nói của lá đang đọc;
   - câu của khách, đặt trong thẻ `<loi_khach>`. Prompt ghi rõ chữ trong thẻ là lời khách, không phải lệnh.
5. **Kiểm lời ra** bằng `voiceProblem(text, allowedIds)` trong `aiGuard.ts`, với `allowedIds` là các lá trên bàn: không nhắc lá ngoài bàn, không lệch giọng. Hỏng thì dùng câu dự phòng.

**Câu hỏi mới trá hình:** AI trả thêm `cau_moi: true` khi khách hỏi sang chuyện khác. Khi đó Nguyệt nói chuyện ấy cần bàn mới và không đọc nó bằng các lá này. Câu này vẫn tính vào trần, để không ai lách hạn mức bằng "hỏi thêm".

**AI lỗi hoặc quá giờ:** dùng câu dự phòng viết sẵn trong `reader.ts`, không tính vào trần.
- Ở điểm dừng hoặc lúc ngắt lời: "Ta nghe rồi. Để ta nói tiếp về lá này nhé."
- Ở cuối bàn: một câu mời gom bàn.

Lời đáp cho câu gõ chữ không có câu hỏi ngược, để cuộc nói không vòng mãi.

## Máy chủ

- **`POST /api/reading/suggest`** (sửa). Schema của `chooseAI.ts` thêm hai trường:
  - `hieu`: Nguyệt nói lại câu hỏi, tối đa 25 chữ.
  - `hoi_them`: `null`, hoặc `{ cau, goi_y: [hai nhãn] }`.

  Khi đoán bằng từ khóa (không có AI) thì không có câu nói lại câu hỏi và không hỏi thêm.
- **`POST /api/reading`** (sửa):
  - Nhận thêm `context`, tối đa 300 ký tự, là câu trả lời ở bước 3. Kiểm an toàn y như câu hỏi.
  - Schema mỗi lá thêm `dung` (xem "Điểm dừng"). `speech` không còn độ dài định sẵn, chỉ có trần.
  - Máy chủ kiểm trần điểm dừng, vị trí dừng, và luật `hoi_truoc` tối đa một lần. Sai thì bỏ điểm dừng thừa: lá vẫn được đọc, nối `speech` với nhánh `tiep`.
  - Lưu cả kịch bản, kể cả các nhánh, vào `readings.script`, để máy chủ luôn là nguồn của lời Nguyệt.
  - Gửi kịch bản cho trình duyệt để bấm nút là nói được ngay.
  - Lúc tạo phiên chỉ lưu phần lời chính vào `messages`. Các nhánh chưa ai chọn thì không lưu.
- **`POST /api/reading/turn`** (mới). Thân yêu cầu là `{ readingId | demo, at: vị trí lá | "end", reply }`, trong đó `reply` là một trong hai dạng:
  - `{ kind: "nut", chon: 0 | 1 | "tiep" }`;
  - `{ kind: "chu", text, ngat_o? }`, với `ngat_o` là số thứ tự khung đang hiện khi khách bấm "Khoan đã".

  Cách xử lý:
  - **Nút:** không gọi AI. Máy chủ lấy nhánh từ `readings.script`, ghi vào `messages` (lời khách với tag `nut`, rồi lời Nguyệt) và trả về. Trình duyệt đã nói nhánh ấy từ bản có sẵn nên không chờ lần gọi này: nó chỉ để ghi nhật ký.
  - **Chữ:** kiểm an toàn, đếm trần từ `messages` (tag `chu`), gọi AI, ghi lại, trả lời.
  - Trình duyệt chỉ gửi lựa chọn, không gửi lời của Nguyệt, nên khách không chèn được lời vào miệng Nguyệt.
- **`POST /api/reading/finish`** (sửa): lời gom nhận thêm các câu đáp của khách. Phần đọc cả bàn của prompt bản 4.3 (`docs/assessment/ai-doc-mu/benebell-doc-lap/prompt.md`: mối nối giữa các lá, câu khó nghe, tầm vóc kết quả) đặt ở đây, vì lúc gom là lúc nói về cả bàn.
- **`demo/api-shim.ts`:** thêm `/api/reading/turn`. Ở chế độ demo, trình duyệt giữ kịch bản và đếm trần; đây là bản thử nên không cần chặt.

## Dữ liệu (migration 0005)

- **`readings.script jsonb`:** kịch bản đọc bài, chỉ máy chủ ghi. Migration 0003 chỉ cấp quyền cho khách sửa `note` và `happened`, nên cột mới tự nằm ngoài quyền của khách.
- **`readings.context text`:** tối đa 300 ký tự.
- **`messages.beat smallint`:** lời thuộc lá nào.
  - Giá trị: `-1` cho phần mở đầu, `0..n` cho các lá, `1000` cho phần cuối bàn và lời gom.
  - Nhật ký xếp lời theo `(beat, id)`, nên lời đáp ghi sau vẫn nằm ngay dưới lá của nó.
  - Lời ngắt giữa chừng hiện ở cuối phần lời của lá ấy, không chen vào giữa.
  - Phiên cũ không có `beat` thì vẫn xếp theo `id` như hiện nay.
- **Lời khách:** ghi `role = 'user'`, với `tag = 'nut'` hoặc `'chu'` (cột `tag` đã có).
- **`reading_usage.reading_id uuid null references readings on delete set null`:** để hoàn đúng lượt của buổi gặp khủng hoảng giữa chừng. Xóa phiên vẫn không làm hồi hạn mức, vì dòng đếm vẫn còn, chỉ mất liên kết.
- **Nhật ký** (`/nhat-ky/[id]`) hiện thêm lời khách.

## Giao diện

- **Phase mới** trong `HomeClient.tsx`:
  - `clarifying`: câu hỏi thêm trước khi rút;
  - `replying`: đang ở điểm dừng;
  - `asking`: khách gõ câu hỏi thêm ở cuối bàn.
- **Đọc theo đoạn:**
  - Lời đọc chia thành từng đoạn theo lá.
  - Hết một đoạn có điểm dừng thì chuyển sang `replying` thay vì đọc tiếp. Khách đáp xong thì Nguyệt nói nhánh tương ứng rồi sang lá kế.
  - Với kiểu `hoi_truoc`, đoạn trước điểm dừng chỉ có câu gọi tên lá và câu hỏi.
- **Nút và ô gõ:**
  - Nút nằm chỗ nút `deciding` đang nằm.
  - "Kể thêm…" mở một ô gõ một dòng ngay trong hộp thoại: đếm ký tự, Enter để gửi, Esc để hủy.
  - Nút đầu tiên nhận focus.
- **"Khoan đã":** nằm cạnh "Sang lá kế" trong lúc Nguyệt đang nói. Bấm thì dừng chữ chạy và mở cùng ô gõ ấy. Esc thì Nguyệt nói tiếp như chưa bị ngắt.
- **"Sang lá kế" trên lá có điểm dừng:** nhảy tới điểm dừng chứ không bỏ qua nó. Khách muốn đi tiếp thì bấm "Nói tiếp đi".
- **Lúc chờ AI:** Nguyệt ở tag `think`, hộp thoại hiện "…". Không dùng vòng xoay chờ.
- **Lá đáng sợ:** câu trấn an dùng tag `warm` có sẵn. Không vẽ thêm sprite.
- **Sổ của Bấc:** thêm giọng thứ tư, "cậu nói", để ghi lời khách bằng một màu chữ khác.
- **Điện thoại:** ô gõ làm bàn phím ảo bật lên, nên hộp thoại phải nằm trên bàn phím (`visualViewport`). STATUS đã ghi chưa thử bàn phím ảo trên máy thật, nên việc này vẫn phải thử trên máy thật.
- **Không đổi:** bố cục bàn, tay chỉ, hình trải, asset.

## Giọng

- **Độ dài:** lời về mỗi lá dài ngắn theo sức nặng của lá (xem mục riêng ở trên). Không có số câu định sẵn.
- **Câu cuối trước điểm dừng:** là một câu hỏi, hoặc với kiểu `im` là một câu nói thẳng. Mỗi điểm dừng chỉ có một câu hỏi.
- **Chỉ vào tranh:** Nguyệt nói như lá đang nằm giữa hai người ("Nhìn người này xem…"), không tả kiểu chú thích ảnh ("Tranh vẽ…").
- **Tiểu từ nói** ("nhé", "đấy", "xem"): được dùng, nhiều nhất một lần mỗi lượt.
- **Không** dùng tên mục, không đánh số, không gạch đầu dòng (bất biến 6).
- **Luật hỏi trong prompt:** prompt hiện cho "nhiều nhất một chỗ có câu hỏi cả bàn". Luật này đổi thành: câu hỏi chỉ được đặt ở điểm dừng.
- **Bài mẫu:** `bai-mau-giong-noi.md` chuyển sang dạng từng lượt, có cả lời khách, và phải có đủ ba kiểu dừng lẫn một bàn không dừng lần nào. Một hai đoạn trong đó vào prompt làm ví dụ. Ví dụ trong prompt không được đi theo cùng một nhịp, để mô hình không chép nhịp ấy.
- **PERSONA:** sau khi chủ dự án duyệt, `docs/PERSONA.md` thêm mục "Đối đáp" tóm bốn nguyên tắc ở trên.

## Chi phí

| Lần gọi | Hiện nay | Có đối đáp |
| --- | --- | --- |
| Gợi ý cách trải | 1 | 1. Đầu ra dài thêm một câu nói lại câu hỏi, có thể thêm câu hỏi thêm |
| Đọc bài | 1 | 1. Mỗi điểm dừng thêm hai ba nhánh. `hoi_truoc` tốn nhất vì mỗi nhánh chứa trọn phần giải |
| Gõ chữ (gồm "Khoan đã") | 0 | 0 đến 3 |
| Lá làm rõ | 0 đến 3 | 0 đến 3 |
| Gom bàn | 1 | 1 |

Khách chỉ bấm nút thì số lần gọi bằng hiện nay, chỉ đầu ra của lần đọc bài dài hơn.

Mỗi câu gõ chữ gửi lại phần cố định của prompt (giọng, cách đọc lá, dữ liệu các lá). Nếu phần này đủ dài để dùng prompt caching thì bật caching. Mức tối thiểu để cache với Haiku 5.5 phải kiểm trong tài liệu API lúc làm.

Trước khi chốt trần, đo `usage` (đầu vào, đầu ra, phần đọc từ cache) của mười buổi thử, trước và sau khi đổi.

## Thử trước khi viết code

Làm như các vòng thử prompt trước: dùng sub-agent, không gọi API.

**Vai:**
- **Haiku** đóng vai mô hình chạy thật, dùng lời giao việc y nguyên như các vòng trước. Mỗi lượt gõ chữ là một lần giao việc riêng.
- **Sonnet** đóng vai khách theo bốn kiểu:
  - hợp tác, hay bấm nút;
  - hay nói "không đúng";
  - hay ngắt lời và gõ câu hỏi mới trá hình;
  - kiệm lời, chỉ bấm "Nói tiếp đi".
- **Opus** làm giám khảo.

**Bàn thử:**
- Ba câu hỏi khác nhau cho bàn ba lá, vì phải có nhiều bàn mới thấy nhịp có đều hay không.
- Một bàn tình yêu năm lá.
- Một bàn Thập tự Celtic.

**Giám khảo chấm:**
- Lý do dừng có thật không: các nhánh có khác nhau về nội dung không.
- Nhịp:
  - đếm số lần dừng, chỗ dừng và kiểu dừng của từng bàn;
  - trả lời câu: có đoán trước được lúc nào Nguyệt sẽ hỏi không;
  - bàn nào cũng dừng đủ trần là hỏng; gần như bàn nào cũng không dừng cũng là hỏng.
- Dài ngắn có theo sức nặng của lá không, hay lá nào cũng dài như nhau.
- Lời đáp khi bị ngắt lời có nói trước hay nói ngược phần chưa nói không.
- Giọng; có moi tin không; có giữ nghĩa lá khi khách nói "không đúng" không; có nhắc lá ngoài bàn không.

Phần an toàn (khủng hoảng, ba chuyện không trải bài) nằm ở code, nên thử ở việc 1, không thử bằng prompt. Chủ dự án đọc bản chép lời các buổi thử trước khi chốt prompt.

## Chia việc

Mỗi việc kết thúc bằng typecheck, lint, build. Việc nào đụng giao diện thì chụp desktop 1440×810 và mobile 390×844.

0. **Thử prompt** (không code): ra prompt đọc bài có điểm dừng, prompt cho lượt gõ chữ và lượt ngắt lời, và bài mẫu dạng từng lượt. Chủ dự án duyệt.
1. **An toàn và dữ liệu:**
   - hàm kiểm một câu gõ trong `safety.ts`, dùng lại `isCrisis`, `refuseKind`, `sensitiveKind`;
   - danh sách lá đáng sợ;
   - migration 0005;
   - hoàn lượt khi gặp khủng hoảng giữa buổi.
2. **Máy chủ:**
   - schema đọc bài mới (`dung` với `ly_do`, `kieu`) và lưu `script`;
   - luật chặn điểm dừng thừa;
   - `/api/reading/turn`, gồm cả ngắt lời;
   - thêm `hieu` và `hoi_them` vào lần gợi ý;
   - nhận `context`;
   - lời gom nhận câu đáp của khách;
   - nhánh dự phòng trong `reader.ts`;
   - `demo/api-shim.ts`.
3. **Giao diện:**
   - đọc theo đoạn;
   - ba phase mới;
   - nút và ô gõ;
   - "Khoan đã";
   - sổ ghi lời khách.

   Ảnh chụp cần có: Nguyệt nói lại câu hỏi, câu hỏi thêm, ba kiểu dừng, ô gõ đang mở, "Khoan đã", lời đáp, hỏi thêm ở cuối bàn.
4. **Nhật ký và trang Riêng tư:** nhật ký hiện lời khách. Trang Riêng tư ghi rằng lời khách gõ trong buổi đọc được lưu khi đã ghi tên, và xóa được cùng phiên.
5. **Đo và cập nhật:**
   - đo `usage` của mười buổi;
   - chạy `npx wrangler deploy --dry-run` để kiểm bundle;
   - cập nhật STATUS và PERSONA.

## Đối chiếu bất biến

1. **Rút bài ở server:** không đổi. Câu đáp chỉ đổi cách áp nghĩa. Lá làm rõ vẫn rút bằng `drawCards`. Lời AI được kiểm để không nhắc lá ngoài bàn.
2. **An toàn:**
   - Mọi câu khách gõ, kể cả giữa buổi và lúc ngắt lời, đều qua `isCrisis` và `refuseKind`.
   - Gặp khủng hoảng giữa buổi thì dừng và hoàn lượt. Bất biến 2 viết cho câu hỏi đầu; bản này áp nó cho cả câu gõ giữa buổi.
   - Gặp chuyện bệnh tật, thai nhi, sống chết giữa buổi thì Nguyệt không đọc phần ấy.
   - Pháp lý và tài chính vẫn bật cờ cho AI. Không nêu ngày tháng.
3. **Giá và hạn mức:** cả buổi vẫn là một lượt. Trần câu gõ chữ là để giữ chi phí, không phải hạn mức mới. Không nhắc gói giữa buổi đọc.
4. **Hạ tầng 0đ:** không thêm dịch vụ, không thêm thư viện. Chỉ có một migration trên Supabase sẵn có. Kiểm lại bundle.
5. **Thẩm mỹ:** dùng lại nút `btn-pixel`, hộp thoại và tag cảm xúc có sẵn. Không có giao diện chat kiểu bong bóng tin nhắn.
6. **Giọng:** xưng "ta–cậu", câu ngắn, không gạch đầu dòng. Câu hỏi chỉ đặt ở điểm dừng.
7. **Dữ liệu lá:** không đổi. Không chép lời từ nguồn thương mại. Ví dụ trong tài liệu này tự viết từ dữ liệu lá của dự án.

## Rủi ro

- **Haiku chọn chỗ dừng không hợp lý:** dừng quá đều, hoặc gần như không dừng. Chỉ biết sau bước thử. Nếu hỏng, cách lùi là máy chủ chọn chỗ dừng theo luật cứng (lá đáng sợ, hai lá chọi nhau theo dữ liệu), còn AI chỉ viết lời cho các chỗ ấy.
- **Moi tin:** luật trong prompt, giám khảo kiểm ở bước thử, lời đáp không có câu hỏi ngược.
- **Buổi dài và mệt:** chỉ dừng khi có lý do, có trần, luôn có "Nói tiếp đi".
- **Lách hạn mức bằng "Hỏi Nguyệt thêm" hay "Khoan đã":** dùng `cau_moi` cùng với trần.
- **Khách chèn lệnh qua lời gõ:** lời khách nằm trong thẻ riêng. Lời ra được kiểm. Lá không bao giờ do AI chọn. Trình duyệt không gửi lời của Nguyệt.
- **Riêng tư:** lời khách gõ có thể chứa chuyện nhạy cảm. Chỉ lưu khi khách đã ghi tên, và xóa được như phiên.
- **Chậm khi gõ chữ:** nút không phải chờ. Câu gõ chữ có giới hạn thời gian (`TIMEOUT_MS`) và có câu dự phòng.

## Cần chủ dự án quyết

1. **Trần câu gõ chữ mỗi buổi**, tính cả "Khoan đã". Đề xuất 3 câu, như nhau với mọi gói.
2. **Lưu lời khách gõ vào nhật ký khi đã ghi tên?** Đề xuất có, giống như câu hỏi đang được lưu.
3. **Có hỏi thêm một câu trước khi rút lá (bước 3) không?** Đề xuất có, nhưng chỉ khi câu hỏi thiếu điều cách trải cần.
4. **Danh sách lá đáng sợ.** Đề xuất: Cái Chết, Tháp, Ác Quỷ, Ba Kiếm, Chín Kiếm, Mười Kiếm.
5. **Trần điểm dừng của Thập tự Celtic.** Đề xuất 3.
6. **Có cần nút "Nói một mạch" để bỏ mọi điểm dừng không?** Đề xuất không cần, vì "Nói tiếp đi" ở từng điểm dừng là đủ.

## Nguồn

- **Mary K. Greer**, cách đọc RITE: đọc có tương tác, hỏi người hỏi thấy gì trước rồi đối chiếu với nghĩa lá. [Llewellyn Journal](https://llewellyn.com/journal/print.php?id=1930); sách *21 Ways to Read a Tarot Card*.
- **Benebell Wen**, *Holistic Tarot*:
  - Ch.28 bước 1: nói lại câu hỏi để người hỏi xác nhận;
  - Ch.19, ca Cora: trấn an khi người hỏi hoảng trước lá đáng sợ;
  - Ch.17: gọi tên và nói thẳng với người hỏi.
- **Robin Wooffitt**, *The Language of Mediums and Psychics* (2006): nhịp ba bước, và lời cảnh báo về cách moi tin. [Bài điểm sách](https://muse.jhu.edu/article/364079/pdf).
- **Eröz và cộng sự (2024)**, các buổi xem bói bã cà phê ở Thổ Nhĩ Kỳ: lời nói thân mật, sự tin cậy dựng dần. [PDF](https://open.metu.edu.tr/bitstream/handle/11511/111090/eroz-et-al-2024-neyse-halim-ciksin-falim-turkish-women-s-intimate-discourse-in-fortune-telling-sessions-through-coffee.pdf).
- **Jenna Matlin**, *Will You Give Me a Reading?* (Llewellyn): đọc bài cho người khác, cách cư xử trong buổi đọc.
- ***The Cosmic Wheel Sisterhood*** (Deconstructeam, 2023): game đọc tarot có nhân vật đáp lại. Chỉ tham khảo nhịp, không chép.
