import { getCard, toPublic } from "./tarot/cards";
import { ASK_CLOSE, ASK_MORE, isOldFriend } from "./tarot/endAsk";
import { SPREADS, type SpreadId } from "./tarot/spreads";
import type { DrawnCard } from "./tarot/types";

/**
 * Dựng lại trang sổ của một phiên đã lưu. Bảng `messages` chỉ giữ lời và tag cảm xúc, không giữ lá nào đang được nói
 * hay câu thuộc phần nào; nên trang nhật ký chia lại theo những gì chắc chắn có trong lời: câu lật lá luôn mở bằng
 * câu gọi tên có "(Tên Anh)" (reader.ts, `NAMING`), lời gom lại trùng với `readings.summary`.
 */

export interface SavedCard {
  position: number;
  card_id: number;
  reversed: boolean;
  clarifier: boolean;
}
export interface SavedMessage {
  id: number;
  role: string;
  tag: string | null;
  text: string;
}

export type JournalLineKind = "image" | "meaning" | "opinion" | "aside";
export interface JournalLine {
  key: number;
  text: string;
  kind: JournalLineKind;
}

export interface JournalPage {
  cards: DrawnCard[];
  /** lời theo từng lá, cùng thứ tự với `cards` */
  byCard: JournalLine[][];
  /** lời không thuộc lá nào (mời rút thêm, lời dặn trước khi gom, phiên cũ không chia được) */
  asides: JournalLine[];
  /** lời gom lại và chào ra về */
  closing: JournalLine[];
}

export function toJournalCards(spread: string, saved: SavedCard[]): DrawnCard[] {
  const positions = SPREADS[spread as SpreadId]?.positions ?? [];
  let clar = 0;
  return [...saved]
    .sort((a, b) => a.position - b.position)
    .map((c) => ({
      position: c.position,
      positionLabel: c.clarifier ? `Rút thêm ${++clar}` : positions[c.position] ?? `Lá ${c.position + 1}`,
      card: toPublic(getCard(c.card_id), c.reversed ? "nguoc" : "xuoi"),
      reversed: c.reversed,
      clarifier: c.clarifier,
    }));
}

/** Câu gọi tên lá ("Giữa hai người là lá … (Tên Anh)."; phiên cũ là "Vị trí: Tên lá (Tên Anh).") đã có ở đầu mục, nên bỏ cho khỏi lặp (cùng quy tắc với sổ trên bàn). */
export const withoutTitle = (text: string) => text.replace(/^[^.]*\([A-Z][A-Za-z ]+\)[^.]*\.\s*/, "");
const OPINION_OPEN = /^Còn đây là ý riêng của ta\.\s*/;
/** câu thủ tục và câu nối giữa các lá, không thuộc lời về lá nào */
const ASIDE = /^(Bàn này còn lưỡng lự|Các lá đang kéo hai ngả|Bàn đã đủ chật)/;
/** câu hỏi khách khi vừa đọc hết các lá (câu cũ: "Ba lá đã lật hết rồi."): không ghi vào nhật ký */
const END_ASK = new Set<string>([...ASK_MORE, ...ASK_CLOSE]);
const fold = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();

export function buildJournal(spread: string, saved: SavedCard[], messages: SavedMessage[], summary: string | null): JournalPage {
  const cards = toJournalCards(spread, saved);
  // kich_ban, loi_dap: kịch bản và lời trao đổi giữa buổi (api/reading/turn), không phải lời của sổ
  const lines = [...messages].sort((a, b) => a.id - b.id).filter((m) => m.role === "nguyet" && !["shuffle", "kich_ban", "loi_dap"].includes(m.tag ?? "") && !END_ASK.has(m.text) && !/^\S+ lá đã lật (hết rồi|cả)\.$/.test(m.text));

  // lời gom lại: câu khuôn khi ghép từ dữ liệu, hoặc câu trùng phần đầu của summary khi AI viết
  const head = summary ? fold(summary).slice(0, 40) : "";
  let closeAt = lines.findIndex((m) => /^(Gom lại thì bàn này|Tóm lại, mấy lá này)/.test(m.text) || (head.length > 10 && fold(m.text).startsWith(head)));
  if (closeAt < 0) closeAt = lines.findIndex((m) => m.tag === "farewell");
  if (closeAt < 0) closeAt = lines.length;

  // mỗi lá bắt đầu ở lượt mà câu đầu gọi đúng tên Anh của nó trong ngoặc (reader.ts, cardTitle), theo thứ tự rút
  const starts: number[] = [];
  let from = 0;
  for (const c of cards) {
    const at = lines.findIndex((m, i) => i >= from && i < closeAt && m.text.split(".")[0].includes(`(${c.card.name_en})`));
    starts.push(at);
    if (at >= 0) from = at + 1;
  }

  const asides: JournalLine[] = [];
  const byCard: JournalLine[][] = cards.map(() => []);
  const firstStart = starts.find((s) => s >= 0) ?? closeAt;
  for (let i = 0; i < firstStart; i++) asides.push({ key: lines[i].id, text: lines[i].text, kind: "aside" });

  cards.forEach((c, ci) => {
    const s = starts[ci];
    if (s < 0) return;
    const next = starts.slice(ci + 1).find((x) => x >= 0) ?? closeAt;
    const image = fold(getCard(c.card.id).hinh_anh);
    let opinion = false;
    for (let i = s; i < next; i++) {
      const m = lines[i];
      const text = i === s ? withoutTitle(m.text) : m.text;
      if (ASIDE.test(m.text) || isOldFriend(m.text)) {
        // lời mời rút thêm (hay câu về lá người quen) nằm sau lá cuối của hình trải chính: in riêng như sổ trên bàn
        byCard[ci].push({ key: m.id, text: m.text, kind: "aside" });
        continue;
      }
      if (OPINION_OPEN.test(m.text) || m.tag === "tease") opinion = true;
      if (!text) continue;
      // ghép từ dữ liệu: lượt đầu là lời tả tranh (tag reveal); lời AI thì lượt đầu đã là nghĩa
      const kind: JournalLineKind = opinion ? "opinion" : m.tag === "reveal" && image.includes(fold(text).slice(0, 30)) ? "image" : "meaning";
      byCard[ci].push({ key: m.id, text, kind });
    }
  });

  const closing = lines.slice(closeAt).map((m) => ({ key: m.id, text: m.text, kind: "meaning" as const }));
  return { cards, byCard, asides, closing };
}

/** "Đêm 12 tháng 11" theo giờ Việt Nam, như Bấc ghi đầu trang. */
export function nightOf(iso: string) {
  const d = new Date(new Date(iso).toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }));
  return { night: `Đêm ${d.getDate()} tháng ${d.getMonth() + 1}`, month: `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`, time: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` };
}
