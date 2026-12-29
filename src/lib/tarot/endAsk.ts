/**
 * Câu Nguyệt nói khi đã đọc hết các lá, ngay trên hàng nút. `ASK_MORE` khi khách hỏi thêm được; `ASK_CLOSE` khi chỉ còn nghe lời tóm lại
 * (lượt thử, hay lời ghép từ dữ liệu). Nhật ký không ghi lại các câu này (journal.ts).
 */
export const ASK_MORE = [
  "Cậu còn khúc mắc chỗ nào không?",
  "Ta đã trả lời được câu cậu hỏi chưa?",
  "Nghe tới đây, cậu còn chỗ nào chưa rõ không?",
  "Có chỗ nào cậu muốn ta nói kỹ hơn không?",
  "Cậu thấy ta nói có đúng chuyện của cậu không?",
  "Cậu còn muốn hỏi thêm gì không?",
  "Nghe xong cậu thấy sao? Còn lấn cấn gì thì cứ hỏi ta.",
  "Câu cậu hỏi, ta trả lời vậy đã đủ chưa?",
] as const;
export const ASK_CLOSE = [
  "Ta nói xong rồi. Cậu có muốn ta tóm lại không?",
  "Vậy là ta nói hết rồi. Để ta tóm lại cho cậu dễ nhớ nhé?",
  "Nãy giờ ta nói hơi nhiều. Cậu có cần ta tóm lại một lượt không?",
] as const;

/** Lá người quen của Nguyệt (id lá → câu nàng buột miệng sau khi đọc xong các lá): gợi trước rằng ngoài nàng còn những người xem bài khác. */
export const OLD_FRIENDS: ReadonlyMap<number, string> = new Map([
  [18, "Lá Mặt Trăng này ta quen lắm. Quen hơn cậu nghĩ."],
  [0, "Còn Kẻ Khờ này thì lâu rồi ta chưa gặp. Nghe đâu hắn đang theo một gánh xiếc."],
]);
const FRIEND_LINES = new Set(OLD_FRIENDS.values());
export const isOldFriend = (text: string) => FRIEND_LINES.has(text);
