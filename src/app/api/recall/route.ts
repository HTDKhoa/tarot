import { NextResponse } from "next/server";
import { vnDateKey } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { recallable, recallWithAI } from "@/lib/tarot/recallAI";
import { tooFast } from "@/lib/tooFast";

const none = () => NextResponse.json({ recall: null });

/** Lâu quá thì khách cũng quên mất mình từng hỏi gì. */
const MAX_DAYS = 60;
const agoText = (days: number) =>
  days === 1 ? "hôm qua" : days < 7 ? "mấy hôm trước" : days < 14 ? "tuần trước" : days < 30 ? "mấy tuần trước" : "hơn một tháng trước";

/**
 * Câu hỏi thăm chuyện lần trước, gọi lúc khách quen đang đi vào nhà. Chỉ xét lần trải bài gần nhất, từ hôm trước trở về, và mỗi
 * lần trải chỉ nhắc một lần: đã nhắc (hay khách bảo đừng nhắc) thì chuyện ấy và mọi chuyện cũ hơn không bao giờ được nhắc lại.
 * Lần gần nhất dừng vì khủng hoảng thì không hỏi thăm gì cả. Có trục trặc gì thì trả về null, Nguyệt chào như thường.
 */
export async function POST() {
  const { supabase, user } = await getUser();
  if (!supabase || !user || (await tooFast(user.id))) return none();

  const [{ data: last }, { data: memory, error }] = await Promise.all([
    supabase.from("readings").select("question, status, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("user_memory").select("profile").eq("user_id", user.id).maybeSingle(),
  ]);
  if (error || !last || last.status === "stopped") return none();

  const created = new Date(last.created_at);
  const days = Math.round((Date.parse(vnDateKey()) - Date.parse(vnDateKey(created))) / 86_400_000);
  if (days < 1 || days > MAX_DAYS) return none();
  const profile = (memory?.profile ?? {}) as { nhac_toi?: string };
  if (profile.nhac_toi && created <= new Date(profile.nhac_toi)) return none();

  // ghi "đã nhắc" trước khi gọi AI: mở nhiều tab hay AI lỗi cũng không gọi lại cho cùng một chuyện
  const { error: saveError } = await createAdminClient()
    .from("user_memory")
    .upsert({ user_id: user.id, profile: { ...profile, nhac_toi: last.created_at }, updated_at: new Date().toISOString() });
  if (saveError) {
    console.error("[hỏi thăm] không ghi được", saveError.message);
    return none();
  }
  if (!recallable(last.question)) return none();
  return NextResponse.json({ recall: await recallWithAI(last.question, agoText(days)) });
}
