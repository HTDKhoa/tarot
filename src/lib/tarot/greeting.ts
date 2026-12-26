import type { ReaderLine } from "./types";

/** Lời Nguyệt chào khi khách bước vào. `askName`: chưa hỏi tên lần nào, câu cuối hỏi luôn và ô gõ tên mở ra ngay sau đó. */
export function greeting(opts: { name?: string | null; hour: number; returning: boolean; askName?: boolean }): ReaderLine[] {
  const hello = opts.name && !opts.askName ? `${opts.name} đấy à.` : "Lại gặp cậu rồi.";
  const time =
    opts.hour < 5 ? "Khuya vậy rồi mà cậu còn chưa ngủ à." :
    opts.hour < 11 ? "Chào buổi sáng. Cậu ngồi đi." :
    opts.hour < 17 ? "Chào cậu. Ngồi xuống đây." :
    opts.hour < 21 ? "Tối rồi, cậu ăn gì chưa?" :
    "Khuya rồi, cậu ngồi đi. Không vội đâu.";
  const intro = opts.returning ? "" : "Ta là Nguyệt. Còn con cú trên vai là Bấc, nó không cắn đâu. ";
  const ask = opts.askName
    ? `${opts.returning ? "Lần trước ta quên chưa hỏi. " : ""}Cậu muốn ta gọi là gì?`
    : opts.returning ? "Hôm nay cậu muốn hỏi chuyện gì?" : "Cậu muốn hỏi chuyện gì?";
  return [
    { tag: "greet", text: opts.returning ? `${hello} ${time}` : time },
    { tag: "neutral", text: intro + ask },
  ];
}
