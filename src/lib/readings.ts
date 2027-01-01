import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { INVITE_MAX, OLD_PLANS, TRIALS_PER_MONTH, type PlanId, type PlanStatus } from "./plans";
import { vnMonthStart } from "./config";
import { createAdminClient } from "./supabase/admin";
import { getCard, toPublic } from "./tarot/cards";
import type { Draw } from "./tarot/draw";
import type { DrawnCard, ReaderLine } from "./tarot/types";

/** Ghi mã tài khoản đã dùng lượt thử trên máy này, để đổi tài khoản không được thử lại. */
export const TRIAL_COOKIE = "nguyet_thu";

/**
 * Chế độ phát triển, tạm thời (chủ dự án bật 2026-12-09): tài khoản có email trong biến server DEV_UNLIMITED_EMAILS
 * (nhiều email cách nhau bằng dấu phẩy; trên Cloudflare đặt bằng `wrangler secret put`) trải bài không giới hạn, không trừ
 * tiền. Xóa biến là tắt, không cần sửa code. Số token vẫn được ghi vào wallet_entries.
 * Cũng chính những email này mở được trang số liệu /so-lieu.
 */
export function devUnlimited(email: string | undefined): boolean {
  if (!email) return false;
  const list = (process.env.DEV_UNLIMITED_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
  return list.includes(email.toLowerCase());
}

/** Đọc bằng client secret key trong một truy vấn (hàm SQL wallet_status). */
export async function getPlanStatus(user: { id: string; email?: string }): Promise<PlanStatus> {
  const { data, error } = await createAdminClient().rpc("wallet_status", {
    p_user: user.id,
    p_month: vnMonthStart().toISOString(),
    // tên cũ từ hồi lượt thử có trần theo ngày: mốc bắt đầu đếm lượt thử của cả web
    p_day: vnMonthStart().toISOString(),
    p_trials: TRIALS_PER_MONTH,
  });
  if (error) throw new Error(`không đọc được số dư: ${error.message}`);
  const plan: PlanId = data.plan ?? "free";
  // máy này đã dùng lượt thử bằng tài khoản khác thì thôi
  const device = (await cookies()).get(TRIAL_COOKIE)?.value;
  const tried = data.tried || (!!device && device !== user.id);
  return {
    plan,
    expiresAt: data.expires_at,
    used: data.used,
    limit: plan === "free" ? 0 : OLD_PLANS[plan].readingsPerMonth,
    balance: data.balance,
    tried,
    trial: !tried && data.trials_left,
    full: !data.trials_left,
    gifts: data.gifts ?? 0,
    earned: data.earned ?? 0,
    ...(devUnlimited(user.email) ? { dev: true } : {}),
  };
}

/**
 * Lượt của gói cũ. Ghi lượt TRƯỚC khi gọi AI rồi mới đếm lại: gửi nhiều câu cùng một lúc thì câu nào cũng thấy các lượt kia, không câu nào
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

/** Lấy lượt thử của khách; false là khách đã dùng hay cả web hết suất tháng này. */
export async function takeTrial(admin: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await admin.rpc("trial_take", { p_user: userId, p_since: vnMonthStart().toISOString(), p_max: TRIALS_PER_MONTH });
  if (error) throw new Error(`không lấy được lượt thử: ${error.message}`);
  return data;
}

async function giveBackTrial(admin: SupabaseClient, userId: string) {
  const { error } = await admin.from("trials").delete().eq("user_id", userId);
  if (error) console.error("[lượt thử] không hoàn được", error.message);
}

/** Dùng một lượt tặng nhờ mời bạn cho buổi này; false là không còn hay cả web hết suất tháng này. */
export async function takeGift(admin: SupabaseClient, userId: string, readingId: string): Promise<boolean> {
  const { data, error } = await admin.rpc("invite_take", { p_user: userId, p_reading: readingId, p_since: vnMonthStart().toISOString(), p_max: TRIALS_PER_MONTH });
  if (error) throw new Error(`không lấy được lượt tặng: ${error.message}`);
  return data;
}

/** Trả lại lượt không mất tiền của buổi này, lượt tặng hay lượt thử. */
export async function giveBackFree(admin: SupabaseClient, userId: string, readingId: string) {
  const { data, error } = await admin.rpc("invite_back", { p_user: userId, p_reading: readingId });
  if (error) console.error("[lượt tặng] không hoàn được", error.message);
  else if (!data) await giveBackTrial(admin, userId);
}

/** Khách vừa trải xong một bài: nếu tới từ link mời thì người mời được một lượt. Hỏng thì bài sau của khách sẽ tính lại. */
export async function rewardInviter(admin: SupabaseClient, userId: string) {
  const { error } = await admin.rpc("invite_reward", { p_invitee: userId, p_max: INVITE_MAX });
  if (error) console.error("[mời bạn] không tặng được lượt", error.message);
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
