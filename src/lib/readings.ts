import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS, type PlanId } from "./plans";
import { vnMonthStart } from "./config";
import { getCard, toPublic } from "./tarot/cards";
import type { Draw } from "./tarot/draw";
import type { DrawnCard, ReaderLine } from "./tarot/types";

export interface PlanStatus {
  plan: PlanId;
  expiresAt: string | null;
  used: number;
  limit: number;
  /** chế độ phát triển: tài khoản này trải bài không giới hạn (xem devUnlimited) */
  dev?: boolean;
}

/**
 * Chế độ phát triển, tạm thời (chủ dự án bật 2026-12-09): tài khoản có email trong biến server DEV_UNLIMITED_EMAILS
 * (nhiều email cách nhau bằng dấu phẩy; trên Cloudflare đặt bằng `wrangler secret put`) được tính như gói năm, không giới
 * hạn lượt trải bài. Khách khác vẫn theo hạn mức. Xóa biến là tắt, không cần sửa code. Lượt vẫn được ghi vào reading_usage.
 */
function devUnlimited(email: string | undefined): boolean {
  if (!email) return false;
  const list = (process.env.DEV_UNLIMITED_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
  return list.includes(email.toLowerCase());
}

export async function getPlanStatus(supabase: SupabaseClient, user: { id: string; email?: string }): Promise<PlanStatus> {
  const [{ data: sub }, { count }] = await Promise.all([
    supabase.from("subscriptions").select("plan, expires_at").eq("user_id", user.id).maybeSingle(),
    // Đếm ở reading_usage chứ không ở readings: khách xóa phiên thì hạn mức tháng không "hồi" lại.
    supabase
      .from("reading_usage")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", vnMonthStart().toISOString()),
  ]);
  const active = sub && new Date(sub.expires_at) > new Date();
  const plan: PlanId = active ? (sub.plan as PlanId) : "free";
  const status = { plan, expiresAt: active ? sub.expires_at : null, used: count ?? 0, limit: PLANS[plan].readingsPerMonth };
  return devUnlimited(user.email) ? { ...status, plan: "year", limit: Number.MAX_SAFE_INTEGER, dev: true } : status;
}

/**
 * Ghi lượt TRƯỚC khi gọi AI rồi mới đếm lại: gửi nhiều câu cùng một lúc thì câu nào cũng thấy các lượt kia, không câu nào
 * lọt quá hạn mức. Trả về mã lượt để hoàn khi trải bài không thành; null là đã hết lượt. `admin`: client secret key.
 */
export async function takeTurn(admin: SupabaseClient, userId: string, limit: number): Promise<number | null> {
  const { data, error } = await admin.from("reading_usage").insert({ user_id: userId }).select("id").single();
  if (error) throw new Error(`không ghi được lượt: ${error.message}`);
  const { count, error: countError } = await admin
    .from("reading_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", vnMonthStart().toISOString());
  if (!countError && (count ?? 0) <= limit) return data.id;
  await giveBackTurn(admin, data.id);
  if (countError) throw new Error(`không đếm được lượt: ${countError.message}`);
  return null;
}

export async function giveBackTurn(admin: SupabaseClient, id: number) {
  const { error } = await admin.from("reading_usage").delete().eq("id", id);
  if (error) console.error("[lượt] không hoàn được", error.message);
}

/** Lời Nguyệt khi khách đã dùng hết lượt tháng này (dùng chung cho gợi ý kiểu trải và rút lá). */
export function quotaMessage(status: PlanStatus): string {
  return status.plan === "free"
    ? `Tháng này cậu đã dùng hết ${status.limit} lượt trải bài miễn phí. Ngày 1 tháng sau sẽ có lượt mới. Lá bài của ngày thì vẫn rút được, còn nếu muốn xem nhiều hơn, cậu xem các gói nhé.`
    : `Tháng này ta đã đọc cho cậu đủ ${status.limit} lần rồi. Ngày 1 tháng sau sẽ có lượt mới, còn lá bài của ngày thì vẫn rút được.`;
}

export function toDrawnCards(draws: Draw[], labels: string[], clarifier = false, offset = 0): DrawnCard[] {
  return draws.map((d, i) => ({
    position: offset + i,
    positionLabel: clarifier ? `Rút thêm ${offset + i - labels.length + 1}` : labels[i],
    card: toPublic(getCard(d.cardId), d.reversed ? "nguoc" : "xuoi"),
    reversed: d.reversed,
    clarifier,
  }));
}

/** Ghi lời thoại của Nguyệt. `admin` là client secret key: khách không có quyền ghi bảng messages. */
export async function saveLines(admin: SupabaseClient, readingId: string, lines: ReaderLine[]) {
  if (!lines.length) return null;
  const { error } = await admin.from("messages").insert(lines.map((l) => ({ reading_id: readingId, role: "nguyet", tag: l.tag, text: l.text })));
  return error;
}
