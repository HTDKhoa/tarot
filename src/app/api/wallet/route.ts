import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";

/** Một dòng trong lịch sử số dư: một lần nạp, hay cả một buổi xem. */
export interface WalletRow {
  id: number;
  at: string;
  kind: "nap" | "xem";
  /** nạp là số dương, trừ là số âm */
  amount: number;
  /** đã trả lại vì buổi ấy dừng giữa chừng */
  refunded: boolean;
}

/** Lịch sử nạp và trừ tiền của khách, mới nhất trước. Các khoản của cùng một buổi xem gộp thành một dòng. */
export async function GET() {
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json({ rows: [] });
  const { data, error } = await supabase
    .from("wallet_entries")
    .select("id, what, amount, refunded, reading_id, created_at")
    .eq("settled", true)
    .order("id", { ascending: false })
    .limit(200);
  if (error) {
    console.error("[ví] không đọc được lịch sử", error.message);
    return NextResponse.json({ error: "Chưa đọc được lịch sử." }, { status: 500 });
  }
  const rows = new Map<string, WalletRow>();
  for (const e of data) {
    // lần AI hỏng, lượt thử, gói cũ: không trừ đồng nào thì không cần kể
    if (!e.amount && !e.refunded) continue;
    const key = e.reading_id ?? `nap:${e.id}`;
    const row = rows.get(key);
    if (row) {
      row.amount += e.amount;
      row.at = e.created_at;
      row.refunded ||= e.refunded > 0;
    } else rows.set(key, { id: e.id, at: e.created_at, kind: e.what === "nap" ? "nap" : "xem", amount: e.amount, refunded: e.refunded > 0 });
  }
  return NextResponse.json({ rows: [...rows.values()].slice(0, 20) });
}
