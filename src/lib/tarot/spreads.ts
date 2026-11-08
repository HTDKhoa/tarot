export type SpreadId =
  | "yes_no"
  | "past_present_path"
  | "situation_obstacle_advice"
  | "love_three"
  | "love_five"
  | "celtic_cross"
  // kiểu cũ, không còn cho chọn; giữ để các phiên cũ trong nhật ký vẫn mở được
  | "one";

export interface Spread {
  id: SpreadId;
  name: string;
  description: string;
  /** câu lý do Nguyệt nói khi gợi ý cách này mà không có lý do do AI viết theo câu hỏi (đoán theo từ khóa) */
  reason: string;
  positions: string[];
  /** khách được chọn kiểu này (hoặc Nguyệt gợi ý); false: chỉ còn để đọc lại phiên cũ */
  selectable: boolean;
  /** chỉ gói năm dùng được (Thập tự Celtic) */
  yearOnly?: boolean;
  /** có được bốc thêm lá làm rõ không */
  clarifiers: boolean;
}

/** Thứ tự cũng là thứ tự khách thấy trong danh sách "Chọn cách khác". */
export const SPREADS: Record<SpreadId, Spread> = {
  yes_no: {
    id: "yes_no",
    name: "Có hay không",
    description: "Một lá: việc này đang nghiêng về phía nào.",
    reason: "Cậu đang hỏi về một việc cụ thể, cần biết nó nghiêng về đâu.",
    positions: ["Câu trả lời"],
    selectable: true,
    clarifiers: true,
  },
  past_present_path: {
    id: "past_present_path",
    name: "Quá khứ – Hiện tại – Hướng đi",
    description: "Nhìn câu chuyện theo dòng thời gian.",
    reason: "Chuyện này có gốc từ trước, nên nhìn theo dòng thời gian.",
    positions: ["Quá khứ", "Hiện tại", "Hướng đi"],
    selectable: true,
    clarifiers: true,
  },
  situation_obstacle_advice: {
    id: "situation_obstacle_advice",
    name: "Tình huống – Thử thách – Lời khuyên",
    description: "Khi cậu đang kẹt và cần một lối ra.",
    reason: "Có vẻ cậu đang vướng ở đâu đó. Tìm chỗ vướng trước đã.",
    positions: ["Tình huống", "Thử thách", "Lời khuyên"],
    selectable: true,
    clarifiers: true,
  },
  love_three: {
    id: "love_three",
    name: "Tình yêu, ba lá",
    description: "Cậu, người ấy, và điều giữa hai người.",
    reason: "Câu hỏi của cậu có hai người trong đó.",
    positions: ["Cậu", "Người ấy", "Mối quan hệ"],
    selectable: true,
    clarifiers: true,
  },
  love_five: {
    id: "love_five",
    name: "Tình yêu, năm lá",
    description: "Kỹ hơn: thêm điều cản trở và hướng đi.",
    reason: "Chuyện hai người này cần nhìn kỹ hơn một chút.",
    positions: ["Cậu", "Người ấy", "Điều nối hai người", "Điều cản trở", "Hướng đi"],
    selectable: true,
    clarifiers: true,
  },
  celtic_cross: {
    id: "celtic_cross",
    name: "Thập tự Celtic",
    description: "Mười lá cho câu hỏi cần đọc sâu.",
    reason: "Câu hỏi này rộng, cần đọc sâu.",
    positions: [
      "Hiện tại",
      "Thử thách",
      "Gốc rễ",
      "Quá khứ gần",
      "Điều có thể đến",
      "Tương lai gần",
      "Bản thân",
      "Người và việc quanh cậu",
      "Hy vọng và nỗi sợ",
      "Kết cục",
    ],
    selectable: true,
    yearOnly: true,
    clarifiers: false,
  },
  one: {
    id: "one",
    name: "Một lá",
    description: "Một câu hỏi, một lá.",
    reason: "Một câu hỏi, ta rút một lá.",
    positions: ["Thông điệp"],
    selectable: false,
    clarifiers: true,
  },
};

export const SELECTABLE_SPREADS: SpreadId[] = (Object.keys(SPREADS) as SpreadId[]).filter((id) => SPREADS[id].selectable);

/** Kiểu trải khách dùng được theo gói: Thập tự Celtic chỉ cho gói năm. */
export const spreadAllowed = (id: SpreadId, plan: string | null | undefined) =>
  SPREADS[id].selectable && (!SPREADS[id].yearOnly || plan === "year");

/** Lời Nguyệt khi khách chọn Thập tự Celtic mà chưa có gói năm (server trả 403 với đúng câu này). */
export const CELTIC_LOCKED =
  "Thập tự Celtic là mười lá, ta chỉ trải cho khách có gói năm. Cậu chọn một cách khác, hay xem gói năm nhé.";

export const MAX_CLARIFIERS = 3;
/** Số lá làm rõ còn được bốc ngay khi mở phiên, theo kiểu trải. */
export const clarifiersFor = (id: SpreadId) => (SPREADS[id].clarifiers ? MAX_CLARIFIERS : 0);
