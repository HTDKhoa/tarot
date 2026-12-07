import { getCard } from "./cards";

/** Câu trả lời của kiểu trải "Có hay không": có, không, hoặc lá chưa nghiêng hẳn bên nào (lúc đó mới mời bốc thêm). */
export type Lean = "co" | "khong" | "chua_ro";

/**
 * Hướng nghiêng lấy cố định từ chính lá đã rút (trường yes_no của dữ liệu, Tarotoo MIT), không để AI tự quyết:
 * trung thực với lá bài. Lá xuôi giữ nguyên; lá ngược hạ một bậc (có → chưa rõ, chưa rõ → không, không → không).
 */
export function yesNoLean(cardId: number, reversed: boolean): Lean {
  const v = getCard(cardId).yes_no;
  if (!reversed) return v === "yes" ? "co" : v === "no" ? "khong" : "chua_ro";
  return v === "yes" ? "chua_ro" : "khong";
}

/** Câu nói hướng nghiêng, Nguyệt dùng làm ý đầu của lời đọc. */
export const LEAN_TEXT: Record<Lean, string> = {
  co: "Lá này nói có.",
  khong: "Lá này nói không.",
  chua_ro: "Lá này chưa nghiêng hẳn về bên nào.",
};
