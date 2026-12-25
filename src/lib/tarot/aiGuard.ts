import "server-only";
import { allCards } from "./cards";

/**
 * Kiểm lời AI viết cho Nguyệt trước khi khách đọc. Trả về lý do không dùng được, hoặc null nếu ổn.
 * `allowedIds`: các lá đã rút trong phiên; lời thoại chỉ được nhắc tên những lá này (bất biến 1).
 *
 * Tên Việt so đúng chữ hoa ("Mặt Trời" là tên lá, "ánh mặt trời" là câu thường); tên Anh không phân biệt hoa thường.
 */
export function voiceProblem(text: string, allowedIds: number[] = []): string | null {
  if (!text.trim()) return "trống";
  // lộ vai: Nguyệt không bao giờ xưng "tôi". Không tính "cái tôi" (bản ngã, có trong nghĩa lá) và câu trong ngoặc kép
  // (câu Nguyệt gợi ý khách nhắn cho người khác).
  const own = text.replace(/[“"][^”"]*[”"]/gu, "").replace(/(?<!\p{L})cái tôi(?!\p{L})/giu, "");
  if (/(?<![\p{L}])tôi(?![\p{L}])/iu.test(own)) return "xưng tôi";
  if (/\p{Extended_Pictographic}/u.test(text)) return "emoji";
  if (/^\s*[-•*]\s/mu.test(text)) return "gạch đầu dòng";
  // "con số cậu tính ra" là chuyện tiền nong, không phải "số cậu long đong"
  if (/(?<!con )số cậu|vận hạn|cúng giải/iu.test(text)) return "giọng thầy bói";
  // bất biến 2: không bao giờ bảo khách hoãn, gác hay né việc đi khám, gặp bác sĩ, luật sư (hai bản đọc mù từng lỡ nói vậy)
  if (DEFER_HELP.some((re) => re.test(text))) return "khuyên gác việc tìm chuyên môn";
  const lower = text.toLowerCase();
  for (const c of allCards()) {
    if (allowedIds.includes(c.id)) continue;
    if (lower.includes(c.name_en.toLowerCase()) || viNameRe(c.name_vi).test(text)) return `nhắc lá chưa rút: ${c.name_en}`;
  }
  return null;
}

const HELP = "(?:đi khám|khám bệnh|chuyện khám|việc khám|bác sĩ|bệnh viện|luật sư|chuyên gia)";
const DEFER_HELP = [
  // "chuyện đi khám để sau", "gặp luật sư thì tính sau"
  new RegExp(`${HELP}[^.?!…]{0,25}(?:để sau|tính sau|gác lại|hoãn lại|khoan đã|chưa vội)`, "iu"),
  // "đừng mang chuyện khám ra bàn", "chưa cần đi khám"; trừ lời khuyến khích như "đừng ngại đi khám", "đừng để lỡ việc khám"
  new RegExp(`(?:đừng|chưa cần|không cần|khoan)\\s+(?!ngại|sợ|chần chừ|trì hoãn|chờ|đợi|để|quên|bỏ qua|giấu)[^.?!…]{0,20}${HELP}`, "iu"),
];

const reCache = new Map<string, RegExp>();
/** Tên Việt đứng trọn: "Nữ Hoàng" (The Empress) không khớp vào "Nữ Hoàng Gậy" trong dữ liệu lá Queen. */
function viNameRe(name: string): RegExp {
  let re = reCache.get(name);
  if (!re) {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    re = new RegExp(`(?<!\\p{L})${esc}(?!\\p{L}|\\s+\\p{Lu})`, "u");
    reCache.set(name, re);
  }
  return re;
}
