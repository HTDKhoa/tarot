import type { ReaderLine } from "./types";

/**
 * Những câu Nguyệt nói đầu mỗi buổi, khách quen nghe đi nghe lại: mỗi câu có vài cách nói để không lần nào cũng y nhau.
 * Các cách nói của cùng một câu phải cùng ý và cùng thông tin.
 */

const last = new WeakMap<readonly unknown[], number>();
/** Chọn ngẫu nhiên một cách nói, không trùng cách vừa dùng. Chỉ cho câu chữ; lá bài rút ở draw.ts. */
export function vary<T>(ways: readonly T[]): T {
  const before = last.get(ways);
  const free = ways.map((_, i) => i).filter((i) => i !== before);
  const i = free[Math.floor(Math.random() * free.length)];
  last.set(ways, i);
  return ways[i];
}

const HELLO_NAME = [(n: string) => `${n} đấy à.`, (n: string) => `Chào ${n}.`, (n: string) => `${n} tới rồi à.`];
const HELLO = ["Lại gặp cậu rồi.", "Cậu tới rồi à.", "Chào cậu."];
/** Theo giờ Việt Nam: [trước giờ này, các cách nói]. */
const BY_HOUR: [number, string[]][] = [
  [5, ["Khuya vậy rồi mà cậu còn chưa ngủ sao?", "Giờ này còn thức, chắc cậu đang nghĩ chuyện gì.", "Cậu không ngủ được sao? Ngồi đây với ta một lát."]],
  [11, ["Mới sáng mà cậu đã tới tìm ta rồi.", "Cậu ăn sáng chưa? Ngồi xuống đây.", "Sáng nay ta cũng đang rảnh. Cậu ngồi đi."]],
  [17, ["Cậu ngồi xuống đây.", "Cậu ngồi nghỉ một lát đi.", "Cậu uống trà không? Ta vừa pha xong."]],
  [21, ["Tối rồi, cậu ăn gì chưa?", "Hết một ngày rồi, cậu ngồi nghỉ chút đi.", "Cậu ngồi đi, trà vẫn còn nóng."]],
  [24, ["Khuya rồi, cậu ngồi đi. Không vội đâu.", "Cũng khuya rồi, cậu chưa ngủ sao?", "Giờ này yên tĩnh rồi, cậu cứ thong thả."]],
];
/** Câu mời ở menu (Trải bài, Lá bài của ngày). */
export const ASK_TODAY = ["Hôm nay cậu muốn hỏi chuyện gì?", "Cậu đang có chuyện gì muốn hỏi không?", "Cậu muốn trải bài, hay xem lá của ngày thôi?", "Hôm nay cậu muốn xem chuyện gì?"];
export const ASK_AGAIN = ["Cậu còn muốn hỏi gì nữa không?", "Cậu muốn xem gì nữa không?", "Còn chuyện gì thì cậu cứ hỏi nhé."];
/** Lời mời viết câu hỏi, nằm ngay trên ô nhập. Cách nào cũng phải nói: kể cho cụ thể, và Nguyệt gợi ý cách trải. */
export const FORM_INVITES = [
  "Cậu đang nghĩ chuyện gì, kể ta nghe. Kể càng cụ thể, ta đọc càng sát. Cách trải thì ta sẽ gợi ý.",
  "Có chuyện gì thì cậu cứ kể. Kể rõ một chút để ta đọc cho sát, còn cách trải thì ta gợi ý cho.",
  "Cậu muốn hỏi chuyện gì? Chuyện thế nào, với ai, cậu cứ viết ra đây. Cách trải thì để ta gợi ý.",
  "Dạo này cậu hay nghĩ tới chuyện gì nhất? Cậu kể càng rõ, ta càng dễ đọc. Trải kiểu nào thì ta gợi ý sau.",
];
/** Nguyệt gợi ý cách trải, đứng sau câu lý do. `what`: tên cách trải và số lá. */
export const PROPOSE = [(what: string) => `Ta muốn trải theo cách ${what}.`, (what: string) => `Ta nghĩ nên trải theo cách ${what}.`, (what: string) => `Vậy ta trải theo cách ${what} nhé.`];
export const CHOOSE_INVITES = ["Cậu muốn trải theo cách nào? Cứ chọn cách cậu thấy hợp.", "Vậy cậu chọn đi, thích cách nào cũng được.", "Được, cậu xem thử thích cách nào."];
/** Xào xong, mời khách chọn lá trong dải bài. `n`: "một lá", "3 lá". */
export const SHUFFLED = ["Ta xào xong rồi.", "Xong rồi đây.", "Rồi, bài đây."];
export const DRAW_INVITES = [
  (n: string) => `Cậu chọn ${n} trong dải bài này nhé, thích lá nào thì chọn lá đó.`,
  (n: string) => `Cậu chọn ${n} đi, đừng nghĩ nhiều quá.`,
  (n: string) => `Cậu nhìn qua một lượt rồi chọn ${n} nhé.`,
];
/** Khách chọn lá xong mà lời đọc chưa tới. */
export const LOOKING = ["Để ta nhìn bài một chút đã.", "Khoan, để ta xem cậu chọn được gì nào.", "Đợi ta một chút, ta đang nhìn bài."];

/** Lời Nguyệt chào khi khách bước vào. `askName`: chưa hỏi tên lần nào, câu cuối hỏi luôn và ô gõ tên mở ra ngay sau đó. */
export function greeting(opts: { name?: string | null; hour: number; returning: boolean; askName?: boolean }): ReaderLine[] {
  const hello = !opts.returning ? "Chào cậu." : opts.name && !opts.askName ? vary(HELLO_NAME)(opts.name) : vary(HELLO);
  const time = vary(BY_HOUR.find(([before]) => opts.hour < before)![1]);
  const intro = opts.returning ? "" : "Ta là Nguyệt. Còn con cú trên vai là Bấc, nó không cắn đâu. ";
  const ask = opts.askName ? `${opts.returning ? "Lần trước ta quên chưa hỏi. " : ""}Cậu muốn ta gọi là gì?` : opts.returning ? vary(ASK_TODAY) : "Cậu muốn hỏi chuyện gì?";
  return [
    { tag: "greet", text: `${hello} ${time}` },
    { tag: "neutral", text: intro + ask },
  ];
}
