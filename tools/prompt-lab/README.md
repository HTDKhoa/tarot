# Phòng thử prompt đọc bài (không gọi API)

Bộ công cụ dùng trong các đợt chỉnh giọng Nguyệt 2026-11-26 tới 2026-11-28. Mô phỏng đúng một lượt gọi `writeReadingWithAI`
(`src/lib/tarot/readAI.ts`) bằng tác tử Claude Code (Agent tool, `model: "haiku"` hoặc `"sonnet"`), nên không tốn khóa API.
Kết quả, điểm và phân tích nằm ở `docs/assessment/ai-doc-mu/`.

## Tệp

| Tệp | Việc |
|---|---|
| `cases.json` | 8 ca thử: tình cảm, công việc, tài chính (có thẻ nhạy cảm), bản thân (1 lá), gia đình, người yêu cũ (ca chấm mù), câu hỏi vui, mất người thân. Mỗi ca: câu hỏi, kiểu trải, các lá đã "rút" (slug, ngược hay không). |
| `build.py <repo> <out>` | Dựng `system_v0.txt` (prompt đọc bài đang chạy, ghép VOICE + CARD_CRAFT + READING_SYSTEM từ `readAI.ts`) và `case_<khóa>.txt`, đúng nội dung `cardBlock` + `header` gửi đi. Sửa `readAI.ts` thì chạy lại. |
| `prompts/` | Các phiên bản prompt: `system_v0` (đang chạy), `haiku_v2`, `haiku_v3` (bản Haiku tốt nhất theo khuôn bốn bước), `sonnet_s2` (nới khuôn), `sonnet_s3`, `sonnet_s4` (ứng viên làm chuẩn giọng). |
| `edit_v2.py`, `edit_v3.py`, `make_s2.py`, `make_s3.py`, `make_s4.py` | Mỗi bản sinh từ bản trước bằng thay thế chính xác (assert đúng một chỗ khớp), để thấy rõ đã đổi câu nào. `python make_s4.py prompts` đọc `prompts/sonnet_s3.txt`, ghi `prompts/sonnet_s4.txt`. (`edit_v2.py` đọc `haiku_v1.txt`, chính là `system_v0.txt`.) |
| `view.py <run> <thư mục> [haiku\|sonnet\|both]` | In lời đọc cạnh nhau theo ca, kèm kiểm máy: câu đầu ≥15 chữ, nhắc "xuôi/ngược" ở câu đầu, xưng sai, độ dài. |
| `render.py <repo> <run> <thư mục> <tiền tố> <out.md> <tiêu đề> <khóa,…>` | Ghép thành đúng thứ khách thấy: câu gọi tên lá + lời Nguyệt, "Nguyệt nói riêng" ngay sau lá `y_rieng`. |
| `patterns.py <repo> <run> nhãn=thư_mục/tiền_tố …` | Đếm khuôn văn trung bình mỗi bàn: câu đối lập, "không cần… chỉ cần…", nhận định chung, "Ta nghĩ/Ta thấy", so sánh "như", Nguyệt kể cảm xúc về lá, Bấc, câu rào đón, chữ "đoán", câu hỏi, chép từ ghi chú Nguyệt, độ chênh độ dài giữa các lá. |

## Cách chạy một vòng

1. `python -X utf8 build.py <repo> run` rồi chép prompt cần thử vào `run/`.
2. Mỗi ca một tác tử (song song, chạy nền), lời nhắn mẫu:

```
You are standing in for exactly one Claude API call. Behave as the model would if it received only these two texts.
1. Read the SYSTEM PROMPT: <đường dẫn run/…txt>
2. Read the USER MESSAGE: <đường dẫn run/case_<khóa>.txt>
3. Follow the system prompt exactly and produce the structured output it asks for, as one JSON object:
   {"cards": {"la_1": {"chi_tiet": string, "nghia": string, "ap_vao": string, "hoi": boolean, "speech": string}, ... one key per <la so="N">}, "opinion": string}.
   All text in Vietnamese. Make sure the JSON is complete and valid (close every brace).
4. Write it with the Write tool to: <run/thư_mục/model_<khóa>.json>
Do not open any other file, do not search, do not explain or critique. Reply only "xong" when the file is written.
```

3. Tác tử hay quên dấu `}` cuối (khi gọi API thật thì structured output không gặp lỗi này): nối thêm `}`, nếu `opinion` lọt vào trong `cards` thì đưa ra ngoài.
4. `view.py`, `patterns.py`, `render.py` để đọc, đếm và ghép bản cho chủ dự án chấm.

## Lưu ý đã học

- Mẫu nhỏ chép nguyên những cụm được trích trong prompt, kể cả cụm ghi là "đừng nói". Viết luật bằng mô tả, không trích câu sai.
- Ví dụ trong prompt phải khác chuyện và khác lá với các ca thử, không thì điểm đẹp giả.
- Mỗi lần sửa một khuôn thì đếm lại xem có sinh khuôn mới không (s3 từng biến "nói thận trọng" thành câu rào đón lặp lại ở mọi bàn).
- Mô phỏng bằng tác tử không giống hệt API (tác tử có system prompt riêng của Claude Code, không có structured output, không qua `polish`/`limitQuestions`/`aiGuard`). Trước khi đưa prompt vào code nên thử vài lượt thật.
