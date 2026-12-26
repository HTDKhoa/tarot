import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Mẫu Claude viết lời Nguyệt (đọc bài, đối đáp, lá làm rõ, lời gom): Sonnet 5.6, chủ dự án chọn 2026-12-22. */
export const NGUYET_MODEL = "claude-sonnet-5-6";
/** Mẫu Claude gợi ý cách trải: Haiku 5.5, vì khách chỉ chờ bước này vài giây và việc này đơn giản. */
export const CHOOSE_MODEL = "claude-haiku-5-5";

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
