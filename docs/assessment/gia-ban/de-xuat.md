# Đề xuất giá bán

Ngày 27/12/2026. Chủ dự án đã chọn cách **nạp tiền, trừ dần theo giá Claude**. Hệ số 2,5, các mức nạp và lượt thử đã làm vào mã cùng ngày (mục 7). Bảng giá dưới đây đã tính lại theo mã thật, cao hơn bản gửi lần đầu.

**Nhãn:** [Đ] đo từ mã · [T] tra được, có nguồn ở cuối · [G] giả định của tôi. Chưa gọi API thật lần nào, nên mọi chi phí AI dưới đây là **ước lượng**.

**Cập nhật 28/12/2026: gộp lời dặn.** Bốn loại lời gọi Sonnet nay dùng chung một bản dặn và một khuôn trả lời, nên cả buổi chỉ trả đủ tiền lời dặn một lần (khoảng 1.750đ), các lần sau khoảng 70đ. Cùng ngày chủ dự án chọn giữ giá một lá khoảng 10.000đ, nên hệ số lên **3,1** (biên khoảng 68%, sau thuế khoảng 58%). Ước lượng mới, khách trả: 1 lá 10.000đ (nặng 31.000đ), 3 lá 13.000đ (38.000đ), 5 lá 15.000đ (43.000đ), Celtic 21.000đ (43.000đ). Các bảng bên dưới là số trước khi gộp, với hệ số 2,5. Khách dừng quá 5 phút giữa hai lời gọi thì lần sau trả đủ tiền lời dặn lại, thêm khoảng 5.200đ. Ba gói tên Trăng Non, Trăng Khuyết, Trăng Rằm, ô tự nhập tên Tùy Tâm, từ 15.000đ; với khách gọi là "tiền trà".

## 1. Kết luận

- Khách nạp tiền qua QR. Mỗi buổi xem, web lấy số token thật Claude báo về, tính ra tiền vốn, **nhân 2,5** rồi trừ vào số dư.
- **Biên 60% trên tiền đã dùng**, khách dùng ít hay nhiều cũng vậy. Khi doanh thu vượt mốc phải chịu thuế thì còn khoảng 50%.
- Ba mức nạp: **50.000đ, 100.000đ, 200.000đ**. Không tặng thêm tiền khi nạp nhiều, vì tặng là trừ vào biên.
- **Dùng thử: 1 lượt trải 3 lá, một lần duy nhất, sau khi đăng nhập Google.** Lá bài của ngày vẫn miễn phí mãi (không tốn tiền AI).
- Thôi bán gói tháng và gói năm. Celtic mở cho mọi khách đủ số dư.
- Vẫn giữ 3 câu hỏi thêm và 3 lá rút thêm như hiện nay, vì khách dùng thêm thì trả thêm.

| Cách trải | Khách trả, mức thường | Khách trả, ca nặng | 50.000đ xem được (mức thường) |
| --- | --- | --- | --- |
| 1 lá | 10.450đ | 29.050đ | gần 5 buổi |
| 3 lá | 12.850đ | 34.850đ | gần 4 buổi |
| 5 lá | 14.350đ | 38.700đ | khoảng 3 buổi rưỡi |
| Celtic 10 lá | 19.300đ | 36.250đ | khoảng 2 buổi rưỡi |

Bản gửi lần đầu ghi 3 lá 10.250đ, vì tính trước một cách giảm chi phí (dùng chung bộ nhớ đệm giữa các loại lời gọi). Tra lại tài liệu của Claude thì cách ấy không dùng được khi mỗi loại lời gọi có khuôn trả lời riêng, vì đổi khuôn là mất bộ nhớ đệm (đã gỡ bằng khuôn chung ngày 28/12/2026). Biên vẫn 60%.

## 2. Một lượt xem tốn bao nhiêu

Sonnet 5.6 luận bài, trả lời, đọc lá rút thêm và viết lời gom. Haiku 5.5 lo phần gợi ý và hỏi thăm, chỉ khoảng 15đ mỗi lần. Lá bài của ngày ghép từ dữ liệu, 0đ [Đ].

Đơn vị: đồng mỗi buổi, tính với 29.500đ/USD.

| Cách trải | Mức thường | Dùng hết cỡ |
| --- | --- | --- |
| 1 lá | 4.200 | 11.600 |
| 3 lá | 5.150 | 13.950 |
| 5 lá | 5.750 | 15.500 |
| Celtic 10 lá | 7.700 | 14.500 |

- **Thường** [G]: chỉ đáp ở các điểm dừng, không hỏi thêm, không rút thêm lá.
- **Hết cỡ** [G]: đủ điểm dừng, 3 câu hỏi thêm, 3 lá rút thêm (Celtic không có), câu nào AI cũng viết dài gấp đôi.
- Khi đã có khách thật, xem số token trong bảng `wallet_entries` rồi chỉnh lại bảng ước chừng ở `src/lib/plans.ts`.

Cách ước: độ dài lời dặn đo bằng cách chạy chính mã này với máy AI giả [Đ], rồi nhân 0,6 token mỗi ký tự, tỉ lệ lấy từ token đo thật trong `docs/assessment/ai-doc-mu` [Đ]. Token ra suy từ thời gian trả lời thật ngày 22/12/2026 [G].

## 3. Giá đang bán lời lỗ ra sao

Chi phí ở mức thường, mã hiện nay, chưa thuế:

| Khách dùng | Gói tháng 69.000đ | Gói năm 399.000đ |
| --- | --- | --- |
| 4 lượt 3 lá mỗi tháng | lời 48.000đ (70%) | lời 147.000đ (37%) |
| 8 lượt 3 lá mỗi tháng | lời 27.000đ (39%) | **lỗ 105.000đ** |
| Hết 30 lượt 3 lá mỗi tháng | **lỗ 88.500đ** | **lỗ 1.491.000đ** |
| Hết 30 lượt, toàn Celtic | không áp dụng, chỉ gói năm có | **lỗ 2.517.000đ** |
| Đạt 50% khi dùng tối đa | 6 lượt/tháng | 3 lượt/tháng |
| Hết lời khi dùng quá | 13 lượt/tháng | 6 lượt/tháng |

- Hạn mức đếm theo tháng dương lịch, nên gói 30 ngày vắt qua hai tháng có thể dùng tới 60 lượt, lỗ khoảng 246.000đ.
- Khách miễn phí 3 lượt mỗi tháng tốn tới 15.750đ một người, **lặp lại hằng tháng**.

## 4. Vì sao trừ dần, và phải chấp nhận gì

| Cách | Được | Mất |
| --- | --- | --- |
| Gói tháng | Quen thuộc | Người dùng nhiều làm lỗ |
| Gói lượt (29.000đ một lượt, 79.000đ ba lượt) | Khách biết trước giá; lời khoảng 22.000đ mỗi buổi 3 lá | Phải giới hạn câu hỏi thêm để giữ biên |
| **Nạp tiền, trừ dần** (đã chọn) | Biên gần như cố định; mỗi buổi rẻ hơn; công bằng | Lời khoảng 7.700đ mỗi buổi 3 lá; khách không biết trước giá chính xác |

Để khách bớt ngại:
- Số dư hiện bằng **đồng**. Không dùng "token" hay "credit".
- Trước khi trải, web báo giá ước chừng, ví dụ "Khoảng 13.000đ, hỏi thêm nhiều có thể tới 35.000đ".
- Trong lúc Nguyệt đọc bài không hiện tiền chạy. Buổi xem kết thúc mới báo "Buổi này trừ 13.240đ, số dư còn 36.760đ".

Giá tham khảo [T], chỉ lấy số:

| Nơi bán | Giá |
| --- | --- |
| Người đọc bài ở Việt Nam | 35.000–49.000đ một câu; khoảng 100.000đ ba câu |
| Web xem tự động ở Việt Nam | 29.000đ một bản đầy đủ |
| Web tarot AI nước ngoài | 4–15 USD/tháng; mua lẻ từ 2,99 USD cho khoảng 6 lần 3 lá |

Một buổi 3 lá khoảng 13.000đ, rẻ hơn hẳn các nơi trong nước và ngang web nước ngoài bán lẻ (khoảng 13.000đ một lần 3 lá).

## 5. Hệ số nhân và lời lỗ

Cộng 50% vào giá vốn chỉ cho biên 33%. Muốn biên 50% phải nhân đôi.

| Nhân | Biên | Sau thuế 10% | Buổi 3 lá, mức thường | Lời khi khách dùng hết 50.000đ |
| --- | --- | --- | --- | --- |
| 1,5 | 33% | 23% | 7.700đ | 16.650đ |
| 2 | 50% | 40% | 10.300đ | 25.000đ |
| **2,5** | **60%** | **50%** | 12.850đ | 30.000đ |
| 3 | 67% | 57% | 15.400đ | 33.350đ |

**Thuế** [T]: doanh thu dưới 1 tỷ đồng mỗi năm thì hộ, cá nhân kinh doanh chưa phải chịu. Vượt mốc đó, tôi trừ dự phòng 10% doanh thu. Đây không phải tư vấn thuế, bạn nên hỏi lại khi gần tới mốc.

**Số dư tối thiểu**, để không ai bị cắt ngang giữa buổi:

| | 1 lá | 3 lá | 5 lá | Celtic |
| --- | --- | --- | --- | --- |
| Cần có để bắt đầu | 14.000đ | 18.000đ | 20.000đ | 26.000đ |

- Mức này đủ trả một buổi gốc ở ca nặng: luận bài, các điểm dừng và lời gom.
- Mỗi câu hỏi thêm hay lá rút thêm cần còn ít nhất 11.000đ, để vẫn đủ tiền cho lời gom.
- Nếu một buổi vẫn tốn quá số dư thì trừ về 0, web chịu phần thiếu. Không để khách nợ.

**Hòa vốn:** hiện không có phí hạ tầng hằng tháng (chưa kể tên miền). Nếu sau này phải trả Cloudflare và Supabase (30 USD, khoảng 885.000đ/tháng) thì khách cần dùng khoảng 1,5 triệu đồng mỗi tháng để bù.

## 6. Dùng thử

> Cập nhật 01/01/2027: lượt thử và lượt tặng được hỏi thêm một câu. Ca nặng khoảng 9.000đ một lượt, 100 USD mỗi tháng đủ khoảng 330 lượt.

**1 lượt trải một lá hoặc ba lá, một lần cho mỗi tài khoản.** Có luận bài, một lần trò chuyện ở điểm dừng và lời gom. Không có câu hỏi thêm hay lá rút thêm. Đủ để khách thấy cái hay nhất là lời luận riêng cho câu hỏi của mình.

Mỗi khách thử tốn khoảng **5.150đ**, ca nặng 7.000đ.

| Khách nạp lần đầu | Tỉ lệ nạp để không lỗ |
| --- | --- |
| 50.000đ | 17,2% |
| 100.000đ | 8,6% |
| 200.000đ | 4,3% |

Tức là cứ 100 người thử thì cần 17 người nạp 50.000đ và dùng hết. Khách nạp lại thì cần ít người hơn. Tỉ lệ thật chưa biết, phải đo.

**Lưu ý:** biên 60% là trên tiền khách trả, chưa trừ lượt thử. Nếu 10% người thử nạp tiền, mỗi khách cần nạp tổng cộng khoảng 86.000đ để bù hết lượt thử, và khoảng 515.000đ thì biên chung mới còn 50%. Vì vậy cần trần lượt thử mỗi ngày.

**Chặn lấy nhiều lượt thử:**
1. Bắt đăng nhập Google, như hiện nay.
2. Dấu đã thử gắn với tài khoản và vẫn còn khi khách xóa dữ liệu. Trang quyền riêng tư đã nói rõ. Không cần giữ email.
3. Mỗi máy một lượt thử (cookie). Không ghi địa chỉ mạng: mạng di động hay dùng chung địa chỉ, và đã có trần ở dòng 4.
4. **Trần 20 lượt thử mỗi ngày cho cả web.** Dù bị phá, mỗi tháng cũng chỉ tốn khoảng 3,1 triệu (ca nặng 4,2 triệu). Hết suất thì mời khách quay lại hôm sau.

**Không trừ tiền khi:**
- buổi xem dừng vì an toàn (khủng hoảng, bệnh tật, thai nhi, sống chết); nếu khủng hoảng hiện ra giữa buổi thì hoàn cả buổi;
- AI lỗi và web dùng lời ghép sẵn, hoặc phải gọi lại vì lần trước hỏng;
- gợi ý cách trải và hỏi thăm (khoảng 15đ mỗi lần, web chịu).

## 7. Đã làm và còn lại

Đã làm trên nhánh `claude/gia-ban-131ad4`:
- Sổ tiền và các hàm giữ chỗ, trừ, hoàn, cộng tiền: `supabase/migrations/0005_wallet.sql`.
- Đo token thật mỗi lần gọi và đổi ra đồng: `src/lib/claude.ts`, `src/lib/wallet.ts`.
- Mức nạp, hệ số, số dư tối thiểu, giá ước chừng: `src/lib/plans.ts`.
- Trang Nạp tiền, lịch sử, báo giá trước khi trải, báo số đã trừ khi xong buổi, điều khoản và quyền riêng tư.

Còn phải làm tay, theo thứ tự:
1. Chạy `0005_wallet.sql` trên Supabase rồi deploy mã mới **ngay sau đó**. Giữa hai bước, web cũ không tạo được buổi xem.
2. Đặt trần chi tiêu trong trang quản lý Claude API.
3. Nạp thử 50.000đ thật, xem một buổi, so số bị trừ với hóa đơn Claude.

**Một kẽ hở biết trước:** buổi xem dừng vì khủng hoảng thì được trả lại cả tiền, nên có người có thể cố ý gõ câu ấy ở cuối buổi để xem không mất tiền. Tôi vẫn để vậy, vì tính tiền người đang khủng hoảng thì tệ hơn.

**Khách đang có gói cũ:** giữ nguyên quyền tới ngày hết hạn, dùng hết lượt của gói trước rồi mới trừ số dư. Tôi chưa biết đang có bao nhiêu khách vì không mở cơ sở dữ liệu.

**Điều khoản cần nói rõ:** tiền nạp chỉ dùng để xem bài trong web, không chuyển cho người khác, không hết hạn, không hoàn lại (bạn quyết 27/12/2026). Tôi chưa tra quy định về tiền nạp trước, nên hỏi lại trước khi mở bán.

## 8. Khi nào hết chỗ miễn phí

| Dịch vụ | Mốc [T] | Nghĩa là |
| --- | --- | --- |
| Claude API | 500 USD/tháng ở hạng đầu | **Chạm sớm nhất:** khoảng 2.800 buổi 3 lá/tháng. Chạm trần thì khách chỉ nhận lời ghép sẵn |
| Cloudflare Workers | 100.000 lượt gọi/ngày | Còn xa, vì ảnh và tệp tĩnh không tính |
| Supabase | 500 MB dữ liệu, 50.000 người dùng/tháng | Còn xa. Tạm dừng nếu một tuần không ai dùng |
| payOS | Trang chủ ghi miễn phí; nguồn khác nói có giới hạn tùy ngân hàng | **Chưa chắc.** Bạn xem trong tài khoản payOS của mình |

## 9. Muốn đổi giả định

```
Chi phí một lần gọi (USD) = (vào mới × 2 + ghi đệm × 2,5 + đọc đệm × 0,1 + ra × 10) / 1.000.000    ← Sonnet 5.6
Chi phí theo tỉ giá khác  = chi phí trong bảng × tỉ giá mới / 29.500
Khách trả                 = chi phí × hệ số nhân
Biên                      = 1 − 1 / hệ số nhân − thuế
Hệ số nhân cần có         = 1 / (1 − biên muốn có − thuế)
Tỉ lệ nạp để không lỗ     = chi phí lượt thử / (số tiền nạp × biên)
```

Tỉ giá 29.500đ [G] = 26.100đ [T] × 1,025 phí thẻ × 1,10 thuế dự phòng trên hóa đơn API, làm tròn lên. Nên lấy một tỉ giá cố định trong mã và xem lại mỗi quý. Nếu chi phí thật lên 32.000đ mà chưa sửa, biên còn 57%; nếu chỉ 26.100đ, biên là 65%.

## Nguồn (tra 27/12/2026)

- Giá và hạn mức Claude API: platform.claude.com/docs, trang Pricing và Rate limits.
- Tỉ giá bán ra của Vietcombank ngày 26 và 27/12/2026: doanhnghiepkinhtexanh.vn.
- Ngưỡng thuế 1 tỷ đồng (Nghị định 141/2026/NĐ-CP): xaydungchinhsach.chinhphu.vn.
- Hạ tầng: trang giá của Cloudflare Workers và Supabase; payos.vn; monapay.vn (bài kiểm ngày 28/09/2026).
- Giá thị trường: trangtarot.com, mocditarot.vn, vanmenhviet.com, tarotai.chat, nostra-tarot, Tarotap, Tarotoo, FlipTarot, Overchat.
