# Chạy thử trọn một buổi (không gọi API)

`build.py` ở thư mục trên chỉ dựng một lượt đọc bài. Bộ này chạy cả buổi: đọc bài, khách đáp ở điểm dừng, khách hỏi thêm, lá làm rõ, lời gom.
Nó gọi đúng các route của web ở chế độ demo (`/api/reading`, `turn`, `clarify`, `finish`), chỉ thay hai thứ: Claude bằng tệp trả lời, và lá rút bằng lá cho sẵn trong tệp ca. Lời ra vì vậy đã qua phần lọc câu của `readAI.ts` như thật, và về từng khúc như lúc stream.

| Tệp | Việc |
|---|---|
| `lab.mjs` | `node lab.mjs <repo> <thư mục vòng> <ca.json>` (đường dẫn tuyệt đối). Lời gọi nào chưa có câu trả lời thì ghi `<vòng>/<ca>/<n>-<việc>.{sys,user}.txt` rồi dừng ca ấy; viết `<n>-<việc>.json` rồi chạy lại. Xong thì có `<ca>/buoi.md`. |
| `ban.json` | 12 ca. `draws`: số thứ tự lá trong `tarot_vi.json`, kèm có ngược không. `guest`: lời khách; `at: "stop"` để trống thì bộ chạy dừng chờ điền, vì lời ấy phải viết theo câu Nguyệt vừa nói. |
| `mot-luot.md` | Hướng dẫn cho tác tử đóng một lượt gọi (dùng cho lượt đọc bài). |
| `ca-buoi.md` | Hướng dẫn cho tác tử làm nốt chuỗi đáp và gom của **một** ca. |

Lời nhắn mẫu: `Read <…>/mot-luot.md and do what it says, with B = <vòng>/<ca>/1-doc`.

Đã học:
- Mỗi tác tử một ca. Một tác tử làm nhiều ca thì chuyện ca này lẫn sang ca kia.
- So bản cũ với bản mới thì chép `src/` của từng bản ra riêng rồi truyền làm `<repo>` (cần `package.json`, `tsconfig.json`, liên kết `node_modules`).
- Chấm mù: xáo nhãn lại ở từng ca, để khóa nhãn ngoài thư mục giám khảo được đọc.
- Tác tử Haiku có suy nghĩ (khoảng 30.000 token mỗi lượt đọc bài), còn web gọi Haiku với `thinking: disabled`. Điểm của Haiku ở đây vì vậy là mức trần, phải thử lại bằng API thật.
