/** Tên khách muốn Nguyệt gọi: tên thật hay biệt danh. Chuỗi rỗng là khách muốn cứ gọi "cậu". */
export const NAME_MAX = 24;
/** Chế độ demo (không có sổ khách) giữ tên trong trình duyệt. */
export const NAME_KEY = "nguyet_ten";

/** Chỉ giữ chữ, số và vài dấu có trong tên: tên này đi vào lời thoại và vào đề bài gửi AI. */
export const cleanName = (raw: string) =>
  raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Tên khách đã chọn, nằm trong tài khoản (user_metadata của Supabase); undefined là chưa hỏi lần nào. */
export function chosenName(user: { user_metadata?: Record<string, unknown> } | null): string | undefined {
  const name = user?.user_metadata?.goi_la;
  return typeof name === "string" ? cleanName(name).slice(0, NAME_MAX) : undefined;
}
