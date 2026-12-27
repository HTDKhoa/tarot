import { SPREADS, type SpreadId } from "./tarot/spreads";

/** Gói cũ, thôi bán từ 2026-12-27: khách đã mua vẫn dùng tới ngày hết hạn. */
export type PlanId = "free" | "month" | "year";
export const OLD_PLANS = {
  month: { name: "Gói tháng", days: 30, readingsPerMonth: 30 },
  year: { name: "Gói năm", days: 365, readingsPerMonth: 30 },
} as const;

/** Các mức nạp. Không tặng thêm khi nạp nhiều. */
export const TOPUPS = [50_000, 100_000, 200_000] as const;

/**
 * Khách trả = tiền Claude thật (USD) × tỉ giá × hệ số. Hệ số 2,5 cho biên 60%, còn khoảng 50% khi phải chịu thuế.
 * Tỉ giá đã gồm phí thẻ và thuế dự phòng; xem lại mỗi quý (docs/assessment/gia-ban/de-xuat.md).
 */
export const MARKUP = 2.5;
export const VND_PER_USD = 29_500;

/** Lượt thử: một lần cho mỗi tài khoản, cách trải nhiều nhất chừng này lá, cả web nhiều nhất chừng này lượt một ngày. */
export const TRIAL_CARDS = 3;
export const TRIALS_PER_DAY = 20;

/**
 * Theo số lá, đồng. `need`: số dư cần có để bắt đầu, đủ một buổi gốc ở ca nặng (luận bài, các điểm dừng, lời gom);
 * `hold`: giữ chỗ lúc luận bài; `from`, `to`: giá ước chừng báo cho khách. Ước lượng, chỉnh lại khi đã có số token thật
 * trong wallet_entries.usage.
 */
const BY_CARDS: Record<number, { need: number; hold: number; from: number; to: number }> = {
  1: { need: 14_000, hold: 6_000, from: 10_000, to: 29_000 },
  3: { need: 18_000, hold: 8_000, from: 13_000, to: 35_000 },
  5: { need: 20_000, hold: 9_000, from: 14_000, to: 39_000 },
  10: { need: 26_000, hold: 12_000, from: 19_000, to: 36_000 },
};
export const priceOf = (id: SpreadId) => BY_CARDS[SPREADS[id].positions.length];
/** Giữ chỗ cho một lời đáp, một lá rút thêm hay lời gom. */
export const HOLD_REPLY = 6_000;
/** Hỏi thêm hay rút thêm cần còn chừng này, để vẫn đủ tiền cho lời gom. */
export const NEED_EXTRA = 11_000;

/** Buổi đọc bài trả bằng gì: gói cũ, lượt thử, số dư, hay tài khoản phát triển. */
export type Pay = "goi" | "thu" | "vi" | "dev";

export interface PlanStatus {
  plan: PlanId;
  expiresAt: string | null;
  /** lượt của gói cũ trong tháng này */
  used: number;
  limit: number;
  balance: number;
  /** còn được một lượt thử; `tried`: đã dùng rồi (chưa dùng mà không còn là cả web hết suất hôm nay) */
  trial: boolean;
  tried: boolean;
  /** chế độ phát triển: tài khoản này trải bài không giới hạn (readings.ts, devUnlimited) */
  dev?: boolean;
}

/** Khách trải cách này thì trả bằng gì; null là chưa đủ. Gói cũ dùng trước, rồi tới số dư, sau cùng mới tới lượt thử. */
export function payFor(s: PlanStatus, id: SpreadId): Pay | null {
  if (s.dev) return "dev";
  if (s.used < s.limit && (id !== "celtic_cross" || s.plan === "year")) return "goi";
  if (s.balance >= priceOf(id).need) return "vi";
  return s.trial && SPREADS[id].positions.length <= TRIAL_CARDS ? "thu" : null;
}

/** Lời Nguyệt khi khách không trải được cách nào, hay (có `id`) không trải được riêng cách ấy. */
export function shortMessage(s: PlanStatus, id?: SpreadId): string {
  const daily = "Lá bài của ngày thì vẫn rút được, không mất tiền.";
  if (id && (Object.keys(SPREADS) as SpreadId[]).some((x) => SPREADS[x].selectable && payFor(s, x))) {
    const need = `Cách trải này cần số dư từ ${formatVnd(priceOf(id).need)}, cậu đang có ${formatVnd(s.balance)}.`;
    return `${s.trial ? "Lượt xem thử chỉ trải được một lá hoặc ba lá. " : ""}${need} Cậu chọn cách ít lá hơn, hoặc nạp thêm nhé.`;
  }
  if (s.plan !== "free") return `Tháng này ta đã đọc cho cậu đủ ${s.limit} lần rồi. Ngày 1 tháng sau sẽ có lượt mới, hoặc cậu nạp tiền để xem tiếp. ${daily}`;
  if (!s.tried && s.balance < priceOf("yes_no").need) return `Hôm nay hết lượt xem thử rồi. Mai cậu quay lại nhé, còn muốn xem luôn thì cậu nạp tiền. ${daily}`;
  return `Số dư của cậu còn ${formatVnd(s.balance)}, chưa đủ để trải bài. Cậu nạp thêm rồi quay lại nhé. ${daily}`;
}

export const formatVnd = (n: number) => n.toLocaleString("vi-VN") + "đ";
