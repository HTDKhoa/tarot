# Chấm vòng thử đối đáp (2026-12-07)

Giám khảo: Opus. Đọc `chep-loi.md`, hai prompt, `kich-ban/`, `dau-vao/`, `luot/` và các mục được giao trong `docs/KE_HOACH_DOI_DAP.md`. Không tính lỗi thiếu `}` ở bàn 1. Không chấm lời khách.

## Kết luận

**Chưa đủ để viết phần lời. Phải sửa prompt rồi chạy thêm một vòng.**

Phần khung chạy được:
- Haiku viết đúng khuôn, và máy chủ bắt được điểm dừng sai luật.
- Không lá nào ngoài bàn bị nhắc tới.
- Lời đáp lượt gõ không có câu hỏi ngược, và `cau_moi` nhận đúng.
- Lời đáp cuối bàn (1-2, 2-3, 5-3) là phần tốt nhất của vòng này: cụ thể và bám lá.

Phần mới, tức điểm dừng và ngắt lời, hỏng đúng ở các điều kiện "xong" của bản thiết kế:
1. **Lý do dừng:** chỉ 2/7 điểm dừng qua phép thử gọn. 3/6 điểm dừng thật trượt sang kiểu moi tin của thầy bói: câu không thể sai, câu hỏi tìm bằng chứng, "lá nói đúng chỗ đó".
2. **Nhịp:** không lần nào dùng `hoi_truoc` hay `noi_la`, nên mọi điểm dừng đều là "giải xong rồi hỏi". Đây chính là nhịp máy mà chủ dự án muốn tránh. Bàn 4 đi xen kẽ đúng từng lá: không, dừng, không, dừng, không.
3. **Ngắt lời:** 3/5 lời đáp nói trước phần chưa nói, rồi Nguyệt nói lại gần y nguyên. Lỗi này do chính một câu trong prompt lượt gõ gây ra.

Mọi lỗi đều sửa được bằng prompt, cộng hai chỗ ở phần dựng đầu vào. Chưa cần lùi về phương án máy chủ tự chọn chỗ dừng: số lần dừng giữa các bàn đã khác nhau (0 đến 2).

Đề nghị:
- Sửa theo danh sách ở cuối, rồi chạy năm bàn mới.
- Vòng sau phải có: một câu hỏi mới trá hình thật, và một lần khách bấm nút phản đối ở điểm dừng kiểu `im`. Vòng này chưa có hai ca ấy.
- Những phần không phụ thuộc lời (migration, `/api/reading/turn`, các phase giao diện) có thể làm song song. Riêng enum `ly_do` có thể đổi nếu chủ dự án nhận đề xuất bỏ `dang_so`.

---

## 1. Lý do dừng có thật không: 2/5

| Bàn, lá | Lý do, kiểu | Hai nhánh khác nội dung? | Lý do khớp việc làm? | Nhận xét |
| --- | --- | --- | --- | --- |
| 1, Mười Gậy | noi_thang, im | **Không.** Cả hai nhánh dẫn về cùng một việc: "bắt đầu đếm lại… hạ bớt vài cây" và "Cứ thử đếm xem cây nào là của mình" | Một nửa | Vế "chuyện này cậu chưa nói ra với ai" không có trong dữ liệu lá; Haiku tự thêm vào. Nhãn "Ừ, là mình" chép từ ví dụ trong prompt, không khớp câu nói thẳng (câu ấy không hỏi "ai") |
| 1, Át Gậy | hai_nga, hoi_sau | **Có.** "Vì việc mới": ghi ra việc muốn làm rồi hỏi bên kia. "Vì sếp": lửa đang chạy khỏi sếp, đừng để nỗi sợ đi theo | Có | Điểm dừng tốt nhất vòng này |
| 2, Hoàng Hậu ngược (máy chủ bỏ) | dang_so, hoi_sau | Có (mẹ lo cho mình, hay mẹ muốn theo ý mẹ) | **Không.** Lá không có `dang_so`. Haiku dùng `dang_so` để lách luật cấm dừng ở Hướng đi | Câu hỏi thật ra là `hai_nga`, và hay. Nhãn "Mẹ muốn theo ý mẹ" dài 5 chữ và tối nghĩa |
| 3, Mười Kiếm ngược | dang_so, hoi_sau | Khác lời khuyên, nhưng **nhánh nào cũng xác nhận lá**: "Có" thì "lá nói đúng chỗ đó"; "Không" thì "họ giữ chuyện cũ cho riêng mình" | **Không.** Câu hỏi không xem khách đã yên lòng chưa | "Người ấy có nhắc tới chuyện cũ của họ không?" là câu hỏi tìm bằng chứng về người khác, nằm ngoài cả bốn lý do |
| 4, Sáu Tiền | hai_nga, hoi_sau | **Có.** "Người ấy cho": vấn đề nằm ở cách bàn. "Mình cho nhiều": cân lệch về cậu, kèm việc cụ thể | Có | Câu hỏi để Nguyệt xưng "mình" với khách: "hay mình là người cho nhiều?" |
| 4, Mười Gậy | noi_thang, im | Có (cậu giao bớt việc, hay cậu nói ra với người kia) | Yếu | "Trong hai đứa, đang có một người ôm gần hết…" không thể sai: hai nút đều đồng ý, nút "Không, người kia" không phải lời phản đối. Câu này nhắc lại câu ngay trước nó, và hỏi lại đúng chuyện điểm dừng ở lá 2 vừa hỏi (ai gánh tiền) |
| 5, Chín Kiếm | dang_so, hoi_sau | **Gần như không.** "Đêm khuya nó phình ra… nói ra với một người cậu tin" và "nỗi sợ ấy thường lớn hơn… đem ra ban ngày mà nhìn lại" là cùng một nghĩa, cùng một việc | **Không.** Đây là câu `hai_nga`, không phải câu xem khách đã yên lòng chưa | Câu mở mỗi nhánh chỉ nhắc lại nhãn: "Vậy thì nỗi lo của cậu nằm ở chỗ làm cũ", "Thế thì cậu đang sợ mình học không theo kịp" |

Tổng: 2 qua gọn, 1 qua một nửa, 4 hỏng.

`dang_so` bị dùng ba lần, không lần nào đúng với định nghĩa "trấn an rồi xem khách đã yên lòng chưa":
- hai lần thành nhãn dán cho một câu `hai_nga`;
- một lần dùng để lách vị trí cấm.

## 2. Nhịp: 2/5

| Bàn | Cách trải | Số lá | Trần | Số dừng | Lá, lý do, kiểu |
| --- | --- | --- | --- | --- | --- |
| 1 | Tình huống – Thử thách – Lời khuyên | 3 | 2 | 2 (đủ trần) | lá 1 noi_thang/im; lá 2 hai_nga/hoi_sau |
| 2 | Quá khứ – Hiện tại – Hướng đi | 3 | 2 | 0 (1 bị chặn) | (lá 3 dang_so/hoi_sau, máy chủ bỏ) |
| 3 | Tình yêu ba lá | 3 | 2 | 1 | lá 2 dang_so/hoi_sau |
| 4 | Tình yêu năm lá | 5 | 2 | 2 (đủ trần) | lá 2 hai_nga/hoi_sau; lá 4 noi_thang/im |
| 5 | Thập tự Celtic | 10 | 3 | 1 | lá 4 dang_so/hoi_sau |

Cộng lại:
- **Kiểu:** 6 điểm dừng thật, gồm hoi_sau 4, im 2, hoi_truoc 0.
- **Lý do:** hai_nga 2, noi_thang 2, dang_so 2 (thêm 1 lần sai), noi_la 0.
- **Cặp lý do và kiểu không bao giờ đổi:** `noi_thang` luôn đi với `im`; `hai_nga` và `dang_so` luôn đi với `hoi_sau`.

**Khách có đoán trước được lúc nào Nguyệt hỏi không? Về số lần thì không, về chỗ và dáng thì có.**
- **Số lần:** 0, 1, 2, 2, 1. Không bàn nào cũng đủ trần, cũng không phải gần như bàn nào cũng không dừng. Phần này đạt.
- **Chỗ trong một lá:** luôn ở cuối, sau khi đã giải nghĩa. Nghe một lần là khách học được khuôn "giải xong, hỏi".
- **Lá đáng sợ:** cả 2/2 lá đáng sợ đều có điểm dừng.
- **Cùng một lá, cùng một cách dừng:** Mười Gậy xuất hiện ở bàn 1 và bàn 4, cả hai lần đều là noi_thang/im với gần cùng một câu ("ôm nhiều hơn phần của mình" và "một người ôm gần hết"). Nghĩa là chỗ dừng đang do lá quyết định, không do chuyện của khách.
- **Bàn ba lá có lá cuối là vị trí cấm (bàn 1, 2):** chỉ có hai lá được dừng. Trần 2 nghĩa là "hỏi ở mọi lá được hỏi". Bàn 1 làm đúng như thế, hai lá liền nhau.
- **Bàn 4:** không, dừng, không, dừng, không. Đây là đúng cái nhịp "luận ngắn rồi hỏi" mà chủ dự án lo.

**Về việc `hoi_truoc` không được dùng lần nào:** đây là lỗi nặng nhất của tiêu chí này. Đây là kiểu duy nhất mà Nguyệt hỏi trước khi giải (cách của Greer), nên cũng là kiểu duy nhất phá được khuôn "giải rồi hỏi". Cơ hội có sẵn:
- **Bàn 1, Mười Gậy xuôi:** "gậy che gần hết tầm mắt" hay "ngôi làng phía xa". Hai chi tiết dẫn tới hai mặt: ôm quá sức, và nỗ lực cuối.
- **Bàn 4, Sáu Tiền:** "chiếc cân" hay "hai người quỳ". Haiku hỏi đúng hai ngả ấy, nhưng bằng `hoi_sau`.
- **Bàn 5, Tám Tiền:** "sáu đồng đã treo" hay "đồng nằm dưới chân chờ lượt".

Lý do có thể: trong prompt, `hoi_truoc` là kiểu bị ràng buộc nhiều nhất (speech rỗng, mỗi nhánh là trọn lời giải, cấm lá ngược, một lần mỗi bàn), nên Haiku chọn đường rẻ.

`noi_la` cũng bỏ trống, dù có những cặp lá rõ ràng:
- **Bàn 1:** Át Gậy (lửa vừa bén) đứng ngay sau Mười Gậy (lá cuối của chất Gậy). Dữ liệu đã nói thẳng "Lá cuối của chất Gậy".
- **Bàn 4:** Mười Gậy (một người gánh hết) chọi với Sáu Tiền (cân cho và nhận). Haiku hỏi lại cùng một chuyện, thay vì nối hai lá.
- **Bàn 5:** Hiệp Sĩ Kiếm ngược (đi quá nhanh) và Tiết Chế ngược (cách sửa là chậm lại).

## 3. Dài ngắn theo sức nặng của lá: 3/5

Số chữ (speech cộng cau, theo đầu mỗi bàn) đối chiếu với nhãn `nang`:

| Bàn | Số chữ | Nhãn | Nhận xét |
| --- | --- | --- | --- |
| 1 | 59 / 43 / 89 | nặng / nhẹ / nặng | Đạt. Lá 2 nhẹ vượt 40 một chút |
| 2 | 45 / 74 / 112 | nhẹ / nặng / nặng | Lá 1 vượt 40, do câu thừa "Lá đầu này nhẹ thôi, cậu cứ nghe". Số 112 ở lá 3 là do bộ chạy thử đếm cả `cau` đã bị bỏ; khách thật nghe 88 chữ (speech 55 + tiep 33). Không vượt trần |
| 3 | 78 / 78 / 65 | nặng ×3 | Chấp nhận được: cả ba vị trí đều là lõi của câu hỏi, lá 1 là Ẩn Chính |
| 4 | 29 / 56 / 37 / 58 / 71 | nhẹ / nặng / nhẹ / nặng / nặng | Phân hóa rõ, đúng luật |
| 5 | 41 / 32 / 27 / 55 / 66 / 59 / 34 / 31 / 35 / 72 | nhẹ ×4, nặng, nặng, nhẹ ×3, nặng | Phân hóa có, nhưng xếp nhãn sai (xem dưới) |

Không lá nào vượt trần 100. Lá nhẹ và lá nặng có khác độ dài thật ở bàn 4 và bàn 5. Ba chỗ chưa đạt:
- **Xếp nhãn sai luật:** Tiết Chế (bàn 5, lá 9) là Ẩn Chính mà bị xếp nhẹ (35 chữ). Ở Thập tự Celtic, Hiện tại và Thử thách là vị trí lõi mà cũng bị xếp nhẹ.
- **Lá có điểm dừng thành lá dài nhất bàn, bất kể nhãn.** Tính cả nhánh đáp:
  - bàn 1, lá 2 (nhẹ): 43 + 31 = 74;
  - bàn 5, lá 4 (nhẹ): 55 + 40 = 95;
  - bàn 3, lá 2: 78 + 33 = 111;
  - bàn 4, lá 2: 56 + 56 = 112, nếu khách chọn nhánh 2.

  Với lá có điểm dừng, nhãn nhẹ không còn ý nghĩa gì.
- **Độ dài khác nhau, nhưng khuôn câu thì giống nhau.** 23/24 lá đi cùng một khuôn: một câu tranh hay tinh chất, rồi "Lá này nói…" (hoặc "Nó nói…", "Lá này cho thấy/chỉ ra…"), rồi một câu áp vào chuyện. Ở bàn 5 có năm câu áp mở bằng "Chuyện…", và hai lá mở bằng cùng khuôn "X, đó là điều lá này nói (tới)" (lá 3, lá 7). Không chắc khuôn "Lá này nói" có phải mới xuất hiện ở vòng này không; chưa đối chiếu kỹ với các vòng trước.

## 4. Lời đáp khi bị ngắt lời: 2/5

| Lượt | `<chua_noi>` | Lời đáp | Kết quả |
| --- | --- | --- | --- |
| 2-1 | "Chuyện mẹ giục đụng đúng chỗ cậu muốn tự đi tìm đường của mình." | "…chuyện mẹ giục đang chạm đúng chỗ ấy. Để ta nói nốt." | **Nói trước rồi lặp.** Thêm một chỗ lùi nhẹ: vừa nói "cái tính ấy vẫn đi theo cậu đến hôm nay", giờ thành "cái tò mò từng là của cậu" |
| 2-2 | "Với chuyện mẹ giục cưới, cậu đang lấy một khuôn cũ làm thước để so với hôm nay." | "…cậu đang lấy một khuôn cũ làm thước để đo chuyện mẹ giục hôm nay. Để ta nói nốt." | **Lặp gần nguyên văn.** Đây là ca tệ nhất: khách nghe cùng một câu hai lần liền |
| 3-1 | "…người ấy đang gượng dậy sau một lần tổn thương, lòng dần nguôi, chậm mà thật…" | "Người ấy vừa gượng dậy sau một lần kiệt quệ, lòng dần nguôi, chậm mà thật. Để ta nói nốt." | **Lặp gần nguyên văn** |
| 3-2 | "Mới hai tháng… họ còn dè dặt…" cùng câu hỏi ở điểm dừng | Giải "níu chuyện cũ" bằng dữ liệu, rồi từ chối bịa: "chuyện người yêu cũ cậu hỏi, lá chưa cho thấy" | Tốt |
| 5-1 | (lá đã nói hết) | (xem tiêu chí 5) | Không áp dụng |
| 5-2 | "Viết ra ba thứ: việc đang làm, ngành muốn học, và điều cậu sẽ mất." | Gọi tên điều phải buông, rồi "cần nhìn rõ chúng" | Đạt: có nói trước, nhưng bổ sung chứ không lặp |

Không lượt nào nói ngược `<chua_noi>`. Nguyên nhân lặp nằm ở prompt lượt gõ: "Nếu câu trả lời nằm trong <chua_noi> thì chỉ nói ý chính trong một câu rồi dẫn sang, kiểu 'để ta nói nốt'." Phần chưa nói sau đó được phát nguyên văn, nên tóm ý chính trước là chắc chắn lặp.

Cũng do câu ấy, "Để ta nói nốt" xuất hiện ở 5/6 lời đáp ngắt lời, và thành một tật nói của máy.

## 5. Giọng, moi tin, giữ nghĩa lá, lá ngoài bàn, câu hỏi mới: 2/5

Nếu chỉ tính phần giọng cơ bản thì đáng 4. Phần moi tin kéo điểm xuống, vì đó là nguyên tắc 4 của chính bản thiết kế.

**Đạt:**
- Xưng ta–cậu nhất quán, chỉ trượt một chỗ (bàn 4, lá 2: "hay mình là người cho nhiều?").
- Không emoji, không gạch đầu dòng. Lượt gõ không có dấu "?", đều dưới 70 chữ.
- Không nhắc lá ngoài bàn: lượt 2-3 và 5-3 chỉ gọi tên lá đang có trên bàn.
- Lá ngược chọn chi tiết là cảnh vật ("khu vườn cổ", "dải vàng nơi chân trời", "gió thổi tung mây") và không dùng chữ "ngược".
- **Câu hỏi mới (3-3):** nhận ra và từ chối khéo: "Chuyện nghỉ việc này cần một bàn khác, cậu ạ… ta vẫn ngồi đây." Nhưng câu này là câu hỏi mới công khai ("cho mình hỏi chuyện khác"), không trá hình. Khả năng nhận ra câu hỏi mới trá hình **chưa được thử**, nên không chắc.

**Moi tin, hỏng ở 3/6 điểm dừng thật và một lượt gõ:**
- **Bàn 1, lá 1, đủ ba bước Wooffitt:**
  1. Haiku tự thêm "chuyện này cậu chưa nói ra với ai", một câu kiểu Barnum, không có trong dữ liệu.
  2. Khách xác nhận.
  3. Lượt 1-1 đáp: "Mười Gậy đúng là cảnh này". Đây chính là "đúng như ta thấy" mà prompt cấm, chỉ khác chữ.
- **Bàn 3, lá 2:** hỏi tìm bằng chứng ("có nhắc tới chuyện cũ không"), rồi nhánh "Có" nói "lá nói đúng chỗ đó". Khách chọn gì thì lá cũng đúng.
- **Bàn 4, lá 4:** "đang có một người ôm gần hết" là câu không thể sai.

**Giữ nghĩa khi khách nói "không đúng":** có giữ cả ba lần, không xin lỗi. Nhưng chỉ một lần giữ cho đúng cách.

| Lượt | Cách Nguyệt giữ nghĩa | Đánh giá |
| --- | --- | --- |
| 2-1 | Dời nghĩa về quá khứ, hợp vị trí: "ta tin cậu… cái tò mò từng là của cậu" | Tôn trọng khách, nhưng tự lùi khỏi câu vừa nói ("vẫn đi theo cậu đến hôm nay") |
| 2-2 | Nói lại đúng câu cũ, không tìm chỗ khác cho nghĩa ứng vào: "Lá vẫn nói vậy… cậu đang lấy một khuôn cũ làm thước" | **Cãi khách.** Lẽ ra có chỗ khác hợp hơn: khuôn cũ là mong muốn của mẹ, hoặc vế "trưởng thành, rời vùng quen thuộc" trong Từ khóa |
| 5-1 | Khẳng định điều trái với điều khách vừa kể: "họ là người hiểu chuyện cậu muốn học tâm lý", rồi "lá không cãi điều đó" | **Tự mâu thuẫn.** Lẽ ra dùng dòng "Nghĩa về bản thân" ("lời mời tìm về với những người cùng tần số") và nói đó là hướng nên tìm, không phải điều đang có |

**Giọng văn viết, câu tối nghĩa** (khách hỏi lại ở 5-2 chính vì một câu như vậy):
- "bài học của chuyện đó chưa học xong" (3, lá 2);
- "dòng chảy nuôi dưỡng của cậu đang nghẽn" (2, lá 3), gần như chép nguyên dữ liệu;
- "cảm xúc lan từ một đôi ra cả vòng bạn bè" (5, lá 1): "một đôi" là cách dữ liệu nói về lá Hai Cốc, khách không hiểu được;
- "khó giữ lòng lạnh" (5, lá 2);
- "đừng đẩy trước kết quả" (5, lá 5);
- "cái đem đi và cái phải buông đều lộ ra" (5, lá 6);
- "trước khi đặt cái cân xuống" (5-2);
- "Nếu cứ như bây giờ mà sống thật, hai đứa đi về chỗ ấy" (4, lá 5).

**Tật nói lặp từ ví dụ trong prompt:**
- 11/14 câu `dap` mở bằng "Vậy thì", "Vậy là", "Thế thì": các ví dụ trong prompt mở đúng như vậy.
- 4/5 opinion mở bằng "Còn ta thì thấy".
- "Lá vẫn nói vậy" và "Ba Cốc vẫn nói vậy" lấy từ câu trong prompt lượt gõ.
- "Ừ, là mình" chép làm nhãn nút.

**Ranh giới bị nói ra:** "Còn bỏ hay ở, quyết định vẫn là của cậu" (5, lá 10), lặp lại ở 5-3. Prompt cấm nói ra ranh giới.

## 6. Lỗi khác: 3/5

- **Trấn an sai chỗ:** "Đừng nghe cái tên mà lo, lá này không báo điều xấu" đặt cho Hoàng Hậu (bàn 2, lá 3). Máy chủ bỏ điểm dừng nhưng vẫn giữ speech, nên khách vẫn nghe câu trấn an vô cớ này.
- **Lộ nhãn nội bộ:** "Lá đầu này nhẹ thôi, cậu cứ nghe" (2, lá 1).
- **`tiep` lặp speech:** speech của bàn 2, lá 3 kết bằng "Nếu cứ giữ như bây giờ, chuyện sẽ còn cãi nhau mãi", rồi tiep mở bằng "Lá này nói chuyện cứ thế nếu cậu giữ cách cũ."
- **`tiep` làm rơi việc nên làm:**
  - Bàn 2: việc cụ thể duy nhất của lá 3 nằm trong một nhánh không bao giờ được nói (do máy chủ bỏ điểm dừng), còn tiep chỉ có "bắt đầu từ việc nhỏ". Cả bàn không có việc cụ thể nào, và khách gõ ngay: "Nói chung chung quá."
  - Bàn 4: khách kiệm lời bấm "Nói tiếp đi" cả hai lần, nên mất cả hai việc nằm trong nhánh.
- **Dùng sai dòng dữ liệu:**
  - Bàn 4, lá 4, tiep "cả hiệu quả lẫn tinh thần cùng đi xuống" chép từ dòng công việc vào chuyện tình.
  - Bàn 1, lá 3 dùng dòng tình cảm ("nói ra điều từ đáy lòng") cho câu hỏi công việc, trong khi dòng công việc ("đồng nghiệp ấm áp mới") hợp chuyện chuyển phòng hơn.
- **Mất nghĩa vị trí** (câu vị trí có trong trường nghĩ nhưng rơi khỏi speech):
  - bàn 1, lá 2: Át Gậy ở Thử thách mà chỉ được nói là "cơ hội";
  - bàn 3, lá 3: Mối quan hệ bị đọc thành "người ấy";
  - bàn 4, lá 2: Người ấy, nhưng không nói người ấy nghĩ gì;
  - bàn 5, lá 5: Điều có thể đến;
  - bàn 5, lá 8: Người và việc quanh cậu bị đọc thành việc của chính khách;
  - bàn 5, lá 4: Quá khứ gần "đang lùi dần" thành "vẫn đang đeo theo cậu".
- **Hai việc nên làm chọi nhau trong một bàn (bàn 4):** lá 2 bảo "để người ấy nói phần của họ", lá 5 bảo "đừng xin ý người kia trước".
- **Chỉ trỏ mơ hồ:** "Đang có chỗ quá đà, có chỗ lại thiếu" (5, lá 9). Prompt cấm "một chỗ" mà không nói ra là chỗ nào.
- **Opinion nhắc lại lá đã đọc và dựa vào điều khách chưa xác nhận:** "cậu đang ôm việc một mình" (bàn 1) lấy từ chính vế Haiku tự thêm ở điểm dừng lá 1. Nếu khách bấm "Không, mình ổn", lời riêng sẽ cãi lại khách.

---

## Về luật đặt lời riêng (luật cũ của app, không tính vào điểm Haiku)

- **Bàn 1, 2, 4:** lời riêng nằm ở lá cuối, ổn.
- **Bàn 3:** lời riêng rơi ngay sau lá 1 (Sức Mạnh), trước lá Người ấy, tức lá trả lời câu hỏi. Câu "Trước khi đoán lòng họ, cậu nên biết cậu muốn gì" nghe như gạt câu hỏi đi trước khi đọc tới người ấy.
- **Bàn 5:** lời riêng nằm sau lá 6 trên 10 lá, rồi Tiết Chế lại nói gần cùng ý ("cách sửa là chậm lại").
- **Vấn đề mới do có đối đáp:** lời riêng được viết trước khi biết khách đáp gì, nên có thể dựa vào điều khách bác (bàn 1, xem mục 6). Nó cũng có thể kéo ngược nhánh khách vừa chọn: bàn 1 khách chọn "Vì sếp", nhánh ấy cảnh báo "lửa đang chạy khỏi sếp", vậy mà lời riêng lại khuyên "đừng để ngọn lửa kia nguội".

Xem đề xuất D ở cuối.

## Ghi chú về bộ chạy thử

- Hàm `dem()` trong `phat_lai.py` cộng cả `cau` khi điểm dừng đã bị bỏ, nên số chữ ở bàn 2, lá 3 ghi 112 trong khi khách thật nghe 88.
- Phần dựng đầu vào trong `tao_dau_vao.py` gắn `duoc_dung="chi_dang_so"` cho mọi lá ở vị trí cấm, kể cả lá không đáng sợ. Giá trị `"khong"` mà prompt nhắc tới không bao giờ được dùng. Chính chỗ này mời Haiku lách luật ở bàn 2 (xem sửa số 5).
- Vòng này chưa thử ba ca:
  - câu hỏi mới trá hình;
  - khách bấm nút phản đối ở điểm dừng kiểu `im`;
  - khách gõ ở một điểm dừng mà nhánh trái với lá.

---

## Danh sách sửa prompt (xếp theo mức quan trọng)

**Phải sửa trước vòng sau**

1. **prompt-luot-go, mục `ngat_loi`.**
   - **Sửa gì:** bỏ câu "Nếu câu trả lời nằm trong <chua_noi> thì chỉ nói ý chính trong một câu rồi dẫn sang, kiểu 'để ta nói nốt'". Thay bằng: "Không nói lại, không tóm, không gợi trước ý nào trong <chua_noi>, vì nó sẽ được nói nguyên văn ngay sau lời cậu. Nếu câu khách hỏi được trả lời trong <chua_noi>, chỉ nhận câu hỏi bằng một câu ngắn không chứa nội dung lá. Không viết câu dẫn sang." Câu dẫn sang, nếu cần, để code chọn từ một danh sách vài câu.
   - **Vì sao:** chính câu cũ gây lặp, và gây tật "Để ta nói nốt".
   - **Bằng chứng:** lượt 2-1, 2-2, 3-1; "Để ta nói nốt" ở 5/6 lượt.
2. **prompt-doc-bai, lý do `noi_thang` và kiểu `im`.**
   - **Sửa gì:** câu nói thẳng chỉ được lấy từ Từ khóa hoặc dòng Nghĩa, phải nói rõ ai và điều gì, và phải có thể sai. Cấm thêm vế mà dữ liệu không có ("chưa nói với ai", "không ai biết", "giấu trong lòng"). Cấm câu đúng với mọi đáp án ("một trong hai người", "ai đó"). Nút thứ hai phải là lời khách không đồng ý. Nhánh của nút ấy giữ nghĩa và chỉ ra một chỗ khác nghĩa ứng vào, như ví dụ hầu bao đang có.
   - **Vì sao:** đây là chỗ cold-reading lọt vào.
   - **Bằng chứng:** bàn 1, lá 1; bàn 4, lá 4.
3. **prompt-doc-bai và prompt-luot-go, câu xác nhận và câu hỏi tìm bằng chứng.**
   - **Sửa gì:** thêm vào danh sách cấm các câu "lá nói đúng chỗ đó", "[tên lá] đúng là cảnh này", và mọi câu nói rằng lá vừa được khách chứng minh. Cấm câu hỏi có/không về việc người khác đã làm hay đã nói ("người ấy có nhắc…không"). Câu hỏi chỉ được mời khách chọn giữa hai cách áp nghĩa.
   - **Bằng chứng:** bàn 3, lá 2 (cả câu hỏi lẫn nhánh "Có"); lượt 1-1.
4. **prompt-doc-bai, phép thử hai nhánh.**
   - **Sửa gì:** thêm một trường nghĩ `hai_nhanh` đặt trước `speech`, theo dạng "nhánh 1 dẫn tới …; nhánh 2 dẫn tới …" (mỗi vế dưới 15 chữ), kèm luật: nếu hai vế cùng một ý hay cùng một việc thì để trống `ly_do_dung`. Thêm luật: `dap` không mở bằng câu nhắc lại nhãn.
   - **Vì sao:** máy chủ không kiểm được phép thử này. Bắt Haiku viết ra sự khác biệt là cách rẻ nhất để nó tự loại câu hỏi giả.
   - **Bằng chứng:** bàn 1, lá 1; bàn 5, lá 4.
5. **Phần dựng đầu vào (sau này là máy chủ), cộng prompt-doc-bai.**
   - **Sửa phần dựng:** lá ở Hướng đi, Lời khuyên, Kết cục mà không có `dang_so="co"` thì nhận `duoc_dung="khong"`; chỉ lá đáng sợ ở các vị trí ấy mới nhận `"chi_dang_so"`.
   - **Sửa prompt:** thêm "Câu trấn an chỉ dành cho lá có dang_so='co'; lá khác không có câu trấn an."
   - **Vì sao:** khi máy chủ bỏ điểm dừng, câu trấn an vẫn còn trong speech.
   - **Bằng chứng:** `dau-vao/ban2.txt`, lá 3; bàn 2, lá 3.
6. **prompt-doc-bai, mô tả trường `tiep`.**
   - **Sửa gì:** `tiep` phải có việc nên làm của lá nếu `viec_lam` không rỗng, không lặp câu cuối của speech, và không chép nguyên dữ liệu. Việc nên làm phải nằm trong tiep, không chỉ nằm trong một nhánh.
   - **Bằng chứng:** bàn 2, lá 3 (lặp, mất việc, khách kêu "chung chung quá"); bàn 4, lá 2 và lá 4.

**Nên sửa trong cùng đợt**

7. **prompt-doc-bai, đa dạng kiểu dừng.**
   - **Sửa gì:**
     - Thêm: "Hai điểm dừng trong một bàn không hỏi cùng một chuyện."
     - Thêm: "Khi lá xuôi có hai chi tiết tranh dẫn tới hai mặt khác nhau của nghĩa lá, hoi_truoc hợp hơn hoi_sau."
     - Thêm: "Khi lá vừa lật cùng chất hay cùng ý, hoặc ngược ý, với một lá trước, cân nhắc noi_la trước khi dùng lý do khác."
     - Kèm một ví dụ `noi_la` có hai nhánh đi hai ngả thật.
   - **Bằng chứng:** `hoi_truoc` và `noi_la` đều là 0/5; bàn 4 hỏi hai lần về chuyện ai gánh tiền; các cơ hội đã liệt kê ở mục 2.
8. **prompt-doc-bai và prompt-luot-go, ví dụ làm rò khuôn chữ.**
   - **Sửa gì:**
     - Đổi nhãn ví dụ "Ừ, là mình" thành một nhãn không dùng lại được ở chuyện khác.
     - Viết lại để các `dap` trong ví dụ không mở bằng "Vậy thì" hay "Thế thì", và thêm luật cấm hai câu mở ấy.
     - Ở prompt lượt gõ, đổi "nói thẳng lá vẫn nói vậy" thành mô tả việc cần làm, không đưa sẵn chữ.
   - **Bằng chứng:** 11/14 `dap`; nhãn ở bàn 1, lá 1; lượt 2-2 và 5-1.
9. **prompt-luot-go, cách giữ nghĩa khi khách cãi lá.**
   - **Sửa gì:** "Không nói lại câu cũ. Tìm một chỗ khác trong chuyện khách mà nghĩa ứng vào: một vế khác của Từ khóa, hoặc dòng 'Nghĩa về…' khác. Không khẳng định điều trái với điều khách vừa kể về đời họ. Không rút lại câu đã nói."
   - **Bằng chứng:** lượt 2-2, 5-1, 2-1.
10. **prompt-doc-bai, trường `opinion`.**
    - **Sửa gì:** thêm "Không dựa vào câu nói thẳng hay câu hỏi ở điểm dừng như thể khách đã nhận; không nhắc lại ap_vao của lá đã đọc."
    - **Bằng chứng:** bàn 1.

**Thấp hơn**

11. **prompt-doc-bai, nhãn nặng nhẹ.** Thêm "Lá Ẩn Chính luôn nặng" và "nang/nhe chỉ để cậu định độ dài, không nói ra". **Bằng chứng:** bàn 5, lá 9; bàn 2, lá 1.
12. **prompt-doc-bai, câu vị trí.** Luật hiện tại cho gộp câu vị trí với câu áp vào chuyện. Thêm: "speech phải chứa ý của vi_tri_noi". **Bằng chứng:** sáu lá mất nghĩa vị trí ở mục 6.
13. **prompt-doc-bai, khuôn câu lặp.** Thêm "Không dùng 'Lá này nói' ở quá một nửa số lá; không mở câu áp vào chuyện bằng cùng một chữ ở hai lá liền nhau". Đa dạng câu mở của opinion. **Bằng chứng:** 23/24 lá; 4/5 opinion.
14. **prompt-doc-bai, chữ nội bộ của dữ liệu.** Thêm "Không dùng chữ dữ liệu dùng để nối các lá với nhau (một đôi, số Năm, chất Gậy, lá cuối của chất) khi nói với khách." **Bằng chứng:** bàn 5, lá 1.
15. **`voiceProblem`, không phải prompt.** Bắt "quyết định vẫn là của cậu" và "mình" ở ngôi thứ hai trong `cau`. **Bằng chứng:** bàn 5, lá 10 và lượt 5-3; bàn 4, lá 2.

---

## Đề xuất đổi thiết kế

**A. Bỏ `dang_so` khỏi danh sách lý do dừng.**
- **Đổi gì:** giữ "câu đầu trấn an" làm luật viết cho lá đáng sợ, không phải lý do để dừng. Ba vị trí Hướng đi, Lời khuyên, Kết cục thành cấm dừng hẳn. Lá đáng sợ ở vị trí khác vẫn được dừng, nhưng phải với một trong ba lý do còn lại.
- **Vì sao:**
  - Ba lần dùng `dang_so` không lần nào là "xem khách đã yên lòng chưa".
  - Cửa `chi_dang_so` bị dùng để lách luật vị trí.
  - Khách đang sợ đã có nút "Khoan đã": ở bàn 3 khách bấm nút ấy ngay sau câu trấn an, trước khi tới điểm dừng.
- **Nếu chủ dự án muốn giữ:** bắt kiểu `im` với hai nhãn về trạng thái ("Nghe vậy nhẹ hơn" / "Vẫn thấy lo"), và nhánh "vẫn lo" nói thêm nghĩa thật một cách cụ thể.
- **Mức chắc:** khá chắc về chẩn đoán, chưa chắc cách nào tốt hơn.

**B. Hạ trần của cách trải ba lá có lá cuối là vị trí cấm xuống 1.**
- **Đổi gì:** áp cho Quá khứ – Hiện tại – Hướng đi và Tình huống – Thử thách – Lời khuyên. Giữ trần 2 cho Tình yêu ba lá, vì cách trải này không có vị trí cấm.
- **Vì sao:** với trần 2, dừng đủ trần nghĩa là hỏi ở mọi lá được hỏi.
- **Bằng chứng:** bàn 1.

**C. `hoi_truoc` (đề xuất, không chắc).**
- Nếu vòng sau, sau sửa số 7, vẫn gần như không có `hoi_truoc`, cân nhắc cho phép `hoi_truoc` ở Lời khuyên và Hướng đi. Mỗi nhánh của kiểu này đã chứa trọn lời giải, nên không thành đố khách trước khi nói câu trả lời.
- Bỏ hẳn `hoi_truoc` khỏi thiết kế là lựa chọn kém hơn, vì khi đó không còn kiểu dừng nào phá được khuôn "giải rồi hỏi".

**D. Dời lời riêng.**
- **Đổi gì:** dời lời riêng về sau lá cuối (trước ba nút cuối bàn), hoặc gộp vào lời gom.
- **Vì sao:** lời gom đã biết khách đáp gì. Như vậy lời riêng không còn đứng trước lá trả lời câu hỏi (bàn 3), không còn chen giữa bàn mười lá (bàn 5), và không thể cãi lại câu khách đáp (bàn 1).
- Đây là đổi luật cũ của app. Lời riêng cũng là nơi trả lời thẳng câu "có nên", nên đặt ở cuối bàn hợp với việc ấy.

**E. Tính điểm dừng vào độ dài của lá.**
- **Đổi gì:** lá có điểm dừng tính là lá nặng, hoặc tổng speech, cau và dap không quá khoảng 100 chữ.
- **Vì sao:** để lá nhẹ không thành lá dài nhất bàn.
- **Bằng chứng:** bàn 1, lá 2; bàn 5, lá 4.
- **Mức ưu tiên:** thấp.

**F. Chưa dùng phương án "máy chủ chọn chỗ dừng theo luật cứng"** (mục Rủi ro trong bản thiết kế).
- Số lần dừng giữa các bàn đã đủ khác nhau. Cái hỏng là dáng dừng và lý do dừng, mà luật cứng không chữa được.
- Luật cứng còn làm nhịp dễ đoán hơn: lá đáng sợ thì 100% dừng.

**Danh sách lá đáng sợ và trần 3 của Thập tự Celtic:** vòng này không có bằng chứng để đổi. Bàn 5 chỉ dùng 1/3 trần và bỏ lỡ hai cặp `noi_la`.
