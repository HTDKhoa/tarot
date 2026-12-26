import "server-only";
import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Chặn một tài khoản gọi AI dồn dập (kịch bản tự động, bấm liên tục), để nó không ăn hết phần của khách khác.
 * Bộ đếm miễn phí của Cloudflare (`ratelimits` trong wrangler.jsonc), đếm riêng ở từng trung tâm dữ liệu nên chỉ là
 * gần đúng; hạn mức tháng vẫn do reading_usage giữ. Không có bộ đếm (next dev) hay bộ đếm lỗi thì cho qua.
 * Luôn gọi SAU khi kiểm khủng hoảng: khách cần giúp thì không bao giờ bị chặn ở đây.
 */
export async function tooFast(userId: string | undefined, status = 429): Promise<NextResponse | null> {
  if (!userId) return null;
  try {
    const env = getCloudflareContext().env as { AI_LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> } };
    if (!env.AI_LIMIT || (await env.AI_LIMIT.limit({ key: userId })).success) return null;
  } catch {
    return null;
  }
  return NextResponse.json({ error: "Khoan, cậu hỏi nhanh quá, ta chưa kịp xem. Đợi chừng một phút rồi hỏi lại ta nhé." }, { status });
}
