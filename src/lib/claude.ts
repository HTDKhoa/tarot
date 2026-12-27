import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Mẫu Claude viết lời Nguyệt (đọc bài, đối đáp, lá làm rõ, lời gom): Sonnet 5.6, chủ dự án chọn 2026-12-22. */
export const NGUYET_MODEL = "claude-sonnet-5-6";
/** Mẫu Claude gợi ý cách trải: Haiku 5.5, vì khách chỉ chờ bước này vài giây và việc này đơn giản. */
export const CHOOSE_MODEL = "claude-haiku-5-5";

/** Giá mỗi mẫu, USD cho một triệu token (platform.claude.com, tra 2026-12-27). Đổi mẫu ở trên thì phải đổi giá ở đây. */
const PRICE = {
  [NGUYET_MODEL]: { in: 2, write: 2.5, read: 0.1, out: 10 },
};

/** Số token của một lần gọi, theo Claude báo về. */
export interface Usage {
  model: keyof typeof PRICE;
  in: number;
  /** ghi vào bộ nhớ đệm, đọc từ bộ nhớ đệm */
  write: number;
  read: number;
  out: number;
}
export function costUsd(u: Usage): number {
  const p = PRICE[u.model];
  return (u.in * p.in + u.write * p.write + u.read * p.read + u.out * p.out) / 1_000_000;
}

let client: Anthropic | null = null;

/**
 * Client Claude dùng chung phía máy chủ. Chưa đặt ANTHROPIC_API_KEY thì trả về null: mọi chỗ gọi AI phải có đường lui.
 * Mặc định không thử lại (khách đang chờ); mỗi lời gọi tự đặt thời gian chờ, lời đọc bài thì thử lại một lần.
 */
export function claude(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return (client ??= new Anthropic({ apiKey, maxRetries: 0 }));
}

/** Ghi loại lỗi khi gọi Claude, không ghi câu hỏi của khách. */
export function logClaudeError(where: string, err: unknown) {
  if (err instanceof Anthropic.APIError) console.warn(`[${where}] lỗi API`, err.status, err.name);
  else console.warn(`[${where}] lỗi`, err instanceof Error ? err.name : "không rõ");
}
