# Kế hoạch: Nguyệt gợi ý kiểu trải, khách đồng ý hoặc tự chọn

Ngày 2026-11-08. Chủ dự án đã chốt:
- Celtic Cross chỉ mở cho gói năm.
- Yes/No trả lời theo kiểu "nghiêng về Có / Không / Chưa rõ".
- Tình yêu có hai biến thể 3 lá và 5 lá.
- `readAI.ts` sửa chồng lên phần chủ dự án đang sửa và commit cả hai.

Lá bài của ngày không đổi.

## Các kiểu trải

| id | Tên khách thấy | Số lá | Vị trí | Ai dùng được | Lá làm rõ |
| --- | --- | --- | --- | --- | --- |
| `yes_no` | Có hay không | 1 | Câu trả lời | mọi người | có |
| `past_present_path` | Quá khứ – Hiện tại – Hướng đi | 3 | (giữ nguyên) | mọi người | có |
| `situation_obstacle_advice` | Tình huống – Thử thách – Lời khuyên | 3 | Tình huống, Thử thách, Lời khuyên | mọi người | có |
| `love_three` | Tình yêu, ba lá | 3 | Cậu, Người ấy, Mối quan hệ | mọi người | có |
| `love_five` | Tình yêu, năm lá | 5 | Cậu, Người ấy, Điều nối hai người, Điều cản trở, Hướng đi | mọi người | có |
| `celtic_cross` | Thập tự Celtic | 10 | Hiện tại, Thử thách, Gốc rễ, Quá khứ gần, Điều có thể đến, Tương lai gần, Bản thân, Người và việc quanh cậu, Hy vọng và nỗi sợ, Kết cục | chỉ gói năm | không |

Riêng `one` (Thông điệp) không còn cho chọn. Nó vẫn nằm trong `SPREADS` để các phiên cũ trong nhật ký vẫn mở được.

Vị trí "Trở ngại" của kiểu trải cũ đổi tên thành "Thử thách" theo cách gọi của chủ dự án. Các phiên cũ vẫn giữ nhãn đã lưu.

## Luồng

1. **Khách viết câu hỏi, bấm "Xào bài".** Server kiểm tra khủng hoảng trước, rồi kiểm tra lượt (`POST /api/reading/suggest`). Bước này chưa rút lá và chưa trừ lượt.
2. **Nguyệt gợi ý** kiểu trải hợp với câu hỏi (Haiku, `chooseAI.ts`).
   - AI chỉ thấy những kiểu khách dùng được: không phải gói năm thì không có Celtic Cross trong danh sách.
   - Nếu AI lỗi, hết giờ hoặc chưa có khoá, server đoán bằng từ khoá (`choose.ts`): có hay không, tình yêu, đang phải chọn. Cách đoán này không bao giờ ra Celtic Cross.
3. **Hộp thoại** hiện câu lý do của Nguyệt, rồi "Ta muốn trải {tên}, {n} lá." Hai nút:
   - "Trải như vậy": đi tiếp.
   - "Chọn cách khác": hộp thoại liệt kê các kiểu trải (tên kèm số lá). Celtic Cross hiện cho mọi người nhưng khoá với gói tháng và khách miễn phí, kèm dòng "Gói năm" và lối sang trang gói.
4. **Rút lá** (`POST /api/reading` với `spread`). Server kiểm tra lại quyền: Celtic Cross khi không có gói năm trả lỗi 403, Nguyệt nói rõ. Sau đó sương trôi, sương tụ thành lá, khách chọn n lá như hiện nay.
5. **Đọc bài** theo kiểu trải: AI viết theo nghĩa từng vị trí.
   - Yes/No: hướng nghiêng lấy cố định từ lá đã rút, không để AI tự quyết. Dùng trường `yes_no` của dữ liệu lá (Tarotoo, MIT).
     - Lá xuôi: yes → nghiêng về Có; maybe → Chưa rõ; no → nghiêng về Không.
     - Lá ngược hạ một bậc: yes → Chưa rõ; maybe → nghiêng về Không; no → nghiêng về Không.
     - Nguyệt nói rõ hướng nghiêng trong câu đầu, rồi giải vì sao. Không phán chắc, không đưa mốc thời gian.

## Bàn

- **Một lá** (Yes/No): như lá đơn hiện nay.
- **Ba lá:** hàng ngang hoặc tam giác như hiện nay. Tình yêu ba lá dùng hàng ngang: Cậu, Mối quan hệ, Người ấy, để hai người hai bên và mối quan hệ ở giữa.
- **Năm lá (Tình yêu):** hai hàng.
  - Hàng trên: Cậu, Điều nối hai người, Người ấy.
  - Hàng dưới: Điều cản trở, Hướng đi.
- **Celtic Cross:** chữ thập sáu lá bên trái và cột bốn lá bên phải.
  - Lá Thử thách nằm ngang, đè lên lá Hiện tại.
  - Lá nhỏ theo cả bề ngang lẫn bề cao màn.
  - Trên điện thoại chỉ lá đang được nói mới hiện chú thích, các lá khác chỉ hiện số thứ tự. Tên đủ nằm trong sổ.
- **Tay chỉ** vẫn chỉ vào lá đang được nói. Lá Thử thách nằm ngang thì tay chỉ vào mép trên của nó.

## Chia việc (mỗi việc: typecheck, lint, build; có giao diện thì chụp desktop và mobile)

1. **Dữ liệu kiểu trải.** Sửa `spreads.ts` (id mới, số lá, ai dùng được, có lá làm rõ không), đoán từ khoá trong `choose.ts`, ánh xạ Yes/No trong `yesNo.ts`.
2. **Server.**
   - Thêm `POST /api/reading/suggest`: kiểm tra khủng hoảng, lượt và quyền theo gói, rồi AI gợi ý.
   - `POST /api/reading` kiểm tra quyền Celtic Cross; Celtic Cross không có lá làm rõ.
   - Mở rộng prompt chọn cách trải trong `chooseAI.ts`.
3. **Prompt đọc bài.** `readAI.ts` thêm nghĩa từng vị trí cho các kiểu trải mới và luật Yes/No; `reader.ts` (bản ghép câu khi không có AI) cũng nói hướng nghiêng Yes/No.
4. **Giao diện chọn kiểu trải** trong `HomeClient`: bước gợi ý, nút "Trải như vậy" và "Chọn cách khác", danh sách kiểu trải, Celtic Cross khoá kèm lối sang trang gói.
5. **Bàn:** hình trải năm lá và Celtic Cross trong `TableView` và CSS, chú thích gọn trên điện thoại, tay chỉ lá nằm ngang.
6. **Trang gói** ghi "Thập tự Celtic (10 lá) cho câu hỏi cần đọc sâu" ở gói năm. `DESIGN.md` và `docs/PERSONA.md` ghi luật Yes/No.

## Rủi ro

- **Celtic Cross tốn token hơn** vì AI viết 10 lá một lần. Chỉ gói năm dùng được, vẫn tính 1 lượt; cần theo dõi chi phí.
- **Celtic Cross trên điện thoại 390 px** khá chật: lá chỉ còn khoảng 52 px. Cần chụp và chỉnh kỹ.
- **Câu "có nên … không"** nằm giữa Yes/No và Tình huống – Thử thách – Lời khuyên. Prompt sẽ ưu tiên Yes/No khi khách hỏi một việc cụ thể sắp tới, và ưu tiên Tình huống – Thử thách – Lời khuyên khi khách đang cân nhắc hoặc đang kẹt.
