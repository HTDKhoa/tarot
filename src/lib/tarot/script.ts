import type { ReaderLine, StopKind } from "./types";

/**
 * Kịch bản một buổi đọc, chia theo lá. Máy chủ lưu nó (messages, tag 'kich_ban') để dựng lại những lời đã nói
 * khi khách gõ chữ giữa buổi (api/reading/turn); trình duyệt ở chế độ demo tự dựng và gửi kèm.
 */
export interface ScriptCard {
  /** các khung lời của lá, khung cuối là câu dừng nếu lá có điểm dừng */
  lines: string[];
  kind: StopKind | "";
  /** lời nói tiếp khi khách bấm "Nói tiếp đi" */
  tiep: string[];
  /** điều Nguyệt tính nói cho hai kiểu khách đáp ở điểm dừng (phiên cũ không có) */
  nhanh?: string;
}
export interface Script {
  cards: ScriptCard[];
  opinion: string[];
}

export type TurnMode = "dung" | "ngat" | "cuoi" | "tiep";
/** Một lần khách gõ (hay bấm "Nói tiếp đi") giữa buổi. `at` = -1: sau khi đã đọc xong các lá. */
export interface Exchange {
  at: number;
  frame: number;
  mode: TurnMode;
  khach: string;
  nguyet: string;
  /** câu Nguyệt hỏi lại ở cuối lời đáp: lượt khách đáp ngay sau đó không tính vào số câu được hỏi */
  hoi?: string;
}

/** Câu Nguyệt vừa hỏi lại mà khách chưa đáp; undefined khi nàng không hỏi gì. */
export const askedLast = (history: Exchange[]) => history.at(-1)?.hoi;
/** Số câu khách đã tự hỏi (ngắt lời, hỏi thêm), không kể câu đáp lại điều Nguyệt hỏi. */
export const typedCount = (history: Exchange[]) => history.filter((h, i) => (h.mode === "ngat" || h.mode === "cuoi") && !askedLast(history.slice(0, i))).length;

export function scriptOf(lines: ReaderLine[], n: number): Script {
  const cards: ScriptCard[] = Array.from({ length: n }, () => ({ lines: [], kind: "", tiep: [] }));
  const opinion: string[] = [];
  for (const l of lines) {
    const c = l.card === undefined ? null : cards[l.card];
    if (c) {
      c.lines.push(l.text);
      if (l.stop) {
        c.kind = l.stop.kind;
        c.tiep = l.stop.tiep.map((t) => t.text);
        c.nhanh = l.stop.nhanh;
      }
    } else if (l.kind === "opinion") opinion.push(l.text);
  }
  return { cards, opinion };
}

/**
 * Những lời đã nói tới chỗ khách gõ, theo thứ tự khách nghe ("Nguyệt: …", "Khách: …").
 * `upto`: lá và khung đang nói (khách ngắt lời hay đáp ở điểm dừng), hoặc "end" khi đã đọc xong các lá.
 * Điểm dừng đã qua mà chưa ghi gì thì coi như khách bấm "Nói tiếp đi".
 */
export function saidBefore(script: Script, history: Exchange[], upto: { card: number; frame: number } | "end"): string[] {
  const out: string[] = [];
  const say = (ex: Exchange) =>
    ex.mode === "tiep"
      ? ["Khách bấm: Nói tiếp đi", `Nguyệt: ${ex.nguyet}`]
      : [`Khách${ex.mode === "ngat" ? " (bấm Khoan đã)" : ""}: ${ex.khach}`, `Nguyệt: ${ex.nguyet}`];
  script.cards.forEach((c, k) => {
    if (upto !== "end" && k > upto.card) return;
    c.lines.forEach((t, f) => {
      if (upto !== "end" && k === upto.card && f > upto.frame) return;
      out.push(`Nguyệt: ${t}`);
      const here = history.filter((h) => h.at === k && h.frame === f);
      here.forEach((h) => out.push(...say(h)));
      const passed = upto === "end" || k < upto.card;
      if (c.kind && f === c.lines.length - 1 && passed && !here.some((h) => h.mode === "dung" || h.mode === "tiep")) {
        out.push("Khách bấm: Nói tiếp đi", ...c.tiep.map((x) => `Nguyệt: ${x}`));
      }
    });
  });
  if (upto === "end") {
    out.push(...script.opinion.map((x) => `Nguyệt: ${x}`));
    history.filter((h) => h.at === -1).forEach((h) => out.push(...say(h)));
  }
  return out;
}
