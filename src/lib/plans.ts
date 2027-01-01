import { SPREADS, type SpreadId } from "./tarot/spreads";

/** Gói cũ, thôi bán từ 2026-12-27: khách đã mua vẫn dùng tới ngày hết hạn. */
export type PlanId = "free" | "month" | "year";
export const OLD_PLANS = {
  month: { name: "Gói tháng", days: 30, readingsPerMonth: 30 },
  year: { name: "Gói năm", days: 365, readingsPerMonth: 30 },
} as const;

/** Ba gói tiền trà (chủ dự án chọn tên 2026-12-28, chọn mức 2026-12-30). Không tặng thêm khi gửi nhiều. Với khách thì gọi là "tiền trà", không ghi "nạp tiền". */
export const TOPUPS = [
  { name: "Trăng Non", amount: 25_000 },
  { name: "Trăng Khuyết", amount: 50_000 },
  { name: "Trăng Rằm", amount: 100_000 },
] as const;
/** Khách cũng tự nhập được số khác. Mức thấp nhất phải đủ mở một buổi một lá (`need` bên dưới); trần để gõ thừa số 0 không thành đơn thật. */
export const TOPUP_MIN = 15_000;
export const TOPUP_MAX = 10_000_000;
export const isTopup = (amount: number) => Number.isInteger(amount) && amount >= TOPUP_MIN && amount <= TOPUP_MAX;

/**
 * Khách trả = tiền Claude thật (USD) × tỉ giá × hệ số. Hệ số 3,1 giữ giá một lá khoảng 10.000đ
 * (chủ dự án chọn 2026-12-28), biên khoảng 68%, còn khoảng 58% khi phải chịu thuế.
 * Tỉ giá đã gồm phí thẻ và thuế dự phòng; xem lại mỗi quý (docs/assessment/gia-ban/de-xuat.md).
 */
export const MARKUP = 3.1;
export const VND_PER_USD = 29_500;

/**
 * Lượt thử: một lần cho mỗi tài khoản, cách trải nhiều nhất chừng này lá. Không có trần theo ngày; cả web dừng khi tiền Claude
 * cho lượt thử chạm 100 USD một tháng (chủ dự án chọn 2027-01-01). Đếm lượt theo giá ca nặng, khoảng 9.000đ một lượt kể cả
 * câu hỏi thêm (docs/assessment/gia-ban/de-xuat.md), nên tiền thật thường thấp hơn. Chỉnh lại khi có số token thật trong wallet_entries.
 */
export const TRIAL_CARDS = 3;
export const TRIALS_PER_MONTH = Math.floor((100 * VND_PER_USD) / 9_000);
/** Lượt thử và lượt tặng được hỏi thêm chừng này câu (chủ dự án chọn 2027-01-01); không rút thêm lá. */
export const TRIAL_TYPED = 1;
/**
 * Lượt tặng: mỗi người bạn mới tới từ link mời và trải xong bài đầu thì người mời được một lượt như lượt thử, mỗi tài khoản nhiều
 * nhất chừng này (chủ dự án chọn 2027-01-01). Tính chung vào mức tháng ở trên.
 */
export const INVITE_MAX = 3;

/**
 * Theo số lá, đồng. `need`: số dư cần có để bắt đầu, đủ một buổi gốc ở ca nặng (luận bài, các điểm dừng, lời gom);
 * `hold`: giữ chỗ lúc luận bài; `from`, `to`: giá ước chừng báo cho khách. Ước lượng, chỉnh lại khi đã có số token thật
 * trong wallet_entries.usage.
 */
const BY_CARDS: Record<number, { need: number; hold: number; from: number; to: number }> = {
  1: { need: 15_000, hold: 9_000, from: 10_000, to: 31_000 },
  3: { need: 20_000, hold: 11_000, from: 13_000, to: 38_000 },
  5: { need: 22_000, hold: 13_000, from: 15_000, to: 43_000 },
  10: { need: 30_000, hold: 16_000, from: 21_000, to: 43_000 },
};
export const priceOf = (id: SpreadId) => BY_CARDS[SPREADS[id].positions.length];
/** Giữ chỗ cho một lời đáp, một lá rút thêm hay lời gom. */
export const HOLD_REPLY = 8_000;
/** Hỏi thêm hay rút thêm cần còn chừng này, để vẫn đủ tiền cho lời gom. */
export const NEED_EXTRA = 14_000;

/** Buổi đọc bài trả bằng gì: gói cũ, lượt thử (kể cả lượt tặng), số dư, hay tài khoản phát triển. */
export type Pay = "goi" | "thu" | "vi" | "dev";

export interface PlanStatus {
  plan: PlanId;
  expiresAt: string | null;
  /** lượt của gói cũ trong tháng này */
  used: number;
  limit: number;
  balance: number;
  /** còn được một lượt thử; `tried`: đã dùng rồi (chưa dùng mà không còn là cả web hết suất tháng này) */
  trial: boolean;
  tried: boolean;
  /** cả web hết suất không mất tiền tháng này */
  full: boolean;
  /** lượt tặng nhờ mời bạn: còn lại, và đã được tặng cả thảy */
  gifts: number;
  earned: number;
  /** chế độ phát triển: tài khoản này trải bài không giới hạn (readings.ts, devUnlimited) */
  dev?: boolean;
}

/** Dùng được lượt tặng cho buổi này không. */
export const hasGift = (s: PlanStatus) => s.gifts > 0 && !s.full;

/** Khách trải cách này thì trả bằng gì; null là chưa đủ. Gói cũ dùng trước, rồi tới lượt tặng, số dư, sau cùng mới tới lượt thử. */
export function payFor(s: PlanStatus, id: SpreadId): Pay | null {
  if (s.dev) return "dev";
  if (s.used < s.limit && (id !== "celtic_cross" || s.plan === "year")) return "goi";
  const small = SPREADS[id].positions.length <= TRIAL_CARDS;
  if (small && hasGift(s)) return "thu";
  if (s.balance >= priceOf(id).need) return "vi";
  return s.trial && small ? "thu" : null;
}

/** Lời Nguyệt khi khách không trải được cách nào, hay (có `id`) không trải được riêng cách ấy. */
export function shortMessage(s: PlanStatus, id?: SpreadId): string {
  const daily = "Lá bài của ngày thì vẫn rút được, không mất tiền.";
  if (id && (Object.keys(SPREADS) as SpreadId[]).some((x) => SPREADS[x].selectable && payFor(s, x))) {
    const need = `Cách trải này cần có từ ${formatVnd(priceOf(id).need)} tiền trà, mà cậu còn ${formatVnd(s.balance)}.`;
    return `${hasGift(s) ? "Lượt tặng chỉ trải được một lá hoặc ba lá. " : s.trial ? "Lượt xem thử chỉ trải được một lá hoặc ba lá. " : ""}${need} Cậu chọn cách ít lá hơn, hoặc gửi thêm nhé.`;
  }
  if (s.plan !== "free") return `Tháng này ta đã đọc cho cậu đủ ${s.limit} lần rồi. Ngày 1 tháng sau sẽ có lượt mới, hoặc cậu gửi tiền trà để xem tiếp. ${daily}`;
  if (s.gifts && s.full) return `Tháng này hết lượt miễn phí rồi. Lượt tặng của cậu vẫn còn, từ ngày 1 tháng sau là dùng được. Muốn xem luôn thì cậu gửi tiền trà nhé. ${daily}`;
  if (!s.tried && s.balance < priceOf("yes_no").need) return `Tháng này hết lượt xem thử rồi. Ngày 1 tháng sau sẽ có lượt mới, còn muốn xem luôn thì cậu gửi tiền trà. ${daily}`;
  return `Tiền trà của cậu còn ${formatVnd(s.balance)}, chưa đủ để trải bài. Cậu gửi thêm rồi quay lại nhé. ${daily}`;
}

export const formatVnd = (n: number) => n.toLocaleString("vi-VN") + "đ";
