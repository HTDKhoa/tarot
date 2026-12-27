import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { costUsd } from "./claude";
import { MARKUP, VND_PER_USD, type Pay } from "./plans";
import type { Meter } from "./tarot/readAI";

/** Đọc bài, đáp câu khách gõ, đọc lá rút thêm, gom lại. */
type What = "doc" | "dap" | "rut" | "gom";

export interface Bill {
  meter: Meter;
  /** Gọi AI xong. `used`: khách có nghe lời AI viết không; không, hay lời viết dở, thì không trừ tiền. */
  close(used: boolean): Promise<void>;
}

/**
 * Giữ chỗ tiền TRƯỚC khi gọi AI, xong thì đổi thành số tiền thật (supabase/migrations/0005_wallet.sql).
 * Trả về null khi số dư chưa tới `need`. Buổi không trả bằng số dư thì chỉ ghi số token để đo chi phí.
 * `admin` null (chế độ demo): không ghi gì.
 */
export async function openBill(
  admin: SupabaseClient | null,
  o: { userId?: string; readingId?: string | null; pay: Pay; what: What; hold: number; need: number },
): Promise<Bill | null> {
  const meter: Meter = {};
  if (!admin || !o.userId || !o.readingId) return { meter, close: async () => {} };

  if (o.pay !== "vi") {
    return {
      meter,
      close: async () => {
        if (!meter.usage) return;
        const { error } = await admin.from("wallet_entries").insert({ user_id: o.userId, reading_id: o.readingId, what: o.what, amount: 0, usage: { ...meter.usage, done: !!meter.done } });
        if (error) console.error("[ví] không ghi được số token", error.message);
      },
    };
  }

  const { data: entry, error } = await admin.rpc("wallet_hold", { p_user: o.userId, p_reading: o.readingId, p_what: o.what, p_hold: o.hold, p_need: o.need });
  if (error) throw new Error(`không giữ chỗ được tiền: ${error.message}`);
  if (entry === null) return null;
  return {
    meter,
    close: async (used) => {
      const cost = used && meter.done && meter.usage ? Math.round(costUsd(meter.usage) * VND_PER_USD * MARKUP) : 0;
      const { error } = await admin.rpc("wallet_settle", { p_entry: entry, p_cost: cost, p_usage: meter.usage ? { ...meter.usage, done: !!meter.done } : null });
      // không chốt được thì khoản giữ chỗ tự trả lại khách sau 10 phút
      if (error) console.error("[ví] không chốt được tiền", JSON.stringify({ entry, cost, error: error.message }));
    },
  };
}

/** Buổi này đã trừ bao nhiêu và còn lại bao nhiêu, báo cho khách khi buổi xem kết thúc. */
export async function readingBill(admin: SupabaseClient, userId: string, readingId: string): Promise<{ charged: number; balance: number } | null> {
  const [{ data: rows }, { data: wallet }] = await Promise.all([
    admin.from("wallet_entries").select("amount").eq("reading_id", readingId),
    admin.from("wallets").select("balance").eq("user_id", userId).maybeSingle(),
  ]);
  return rows && wallet ? { charged: rows.reduce((sum, r) => sum - r.amount, 0), balance: wallet.balance } : null;
}
