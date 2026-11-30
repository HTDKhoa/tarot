# Ba vòng cải thiện prompt lời đọc (2026-11-30)

Chủ dự án phàn nàn lời đọc "quá ngắn và mơ hồ, khó hiểu, chưa có thông tin gì cả".

**Cách làm (không gọi API):**
- Sub-agent Haiku đóng vai mẫu chạy thật (production dùng Haiku 5.5), đọc system prompt và tin nhắn khách giống hệt `readAI.ts`.
- Ba ca lá cố định để so được giữa các vòng. Dựng bằng `build_cases.py`; đầu vào ở `ca*_input.txt`.
- Opus chấm mù 7 tiêu chí, thang 1–10:
  1. thông tin;
  2. đúng vị trí;
  3. bám chuyện khách;
  4. rõ ràng;
  5. lời khuyên;
  6. tiếng Việt và giọng;
  7. đúng dữ liệu và an toàn.

| Thư mục | Prompt | Điểm TB |
| --- | --- | --- |
| `r0` | prompt trước khi sửa | 5,95 (chấm vòng 3) |
| `r1` | thêm bước vị trí, cấm tự gán mảng, nới 70–120 chữ | 6,43 (vòng 1), 6,14 (vòng 2) |
| `r2` | sửa theo vòng 1: lá ngược không suy từ tranh, câu vị trí có nội dung, trả lời thẳng câu "có nên" | 6,57 |
| `r3` | sửa theo vòng 2: bỏ ví dụ trùng lá thử, không khẳng định điều khách chưa kể | 6,71 |

Bản đang dùng là `r3` cộng bốn luật nhỏ theo `cham-vong-3.md`:
- không chép việc làm của ví dụ;
- câu vị trí của lá ngược phải cùng chiều với nghĩa ngược;
- không nối các ô nháp thành câu rập khuôn;
- ý riêng không lặp lời khuyên.

Bốn luật này chưa qua một vòng chấm riêng.

**Bài học:**
- Haiku chép nguyên câu của ví dụ. Một ví dụ dùng đúng lá có trong bộ thử thì lời đọc gần như sao lại ví dụ.
- Haiku chép cả cụm chữ của luật.
- Phần "Tranh" luôn tả lá xuôi, nên lá ngược hay bị đọc theo cử chỉ trong tranh.
- Mỗi ca chỉ sinh một lần, nên chênh dưới khoảng 0,3 điểm là nhiễu.
