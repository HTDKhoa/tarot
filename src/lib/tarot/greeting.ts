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

const HELLO_NAME = [
  (n: string) => `${n} đấy à.`,
  (n: string) => `Chào ${n}.`,
  (n: string) => `${n} tới rồi à.`,
  (n: string) => `A, ${n} tới rồi.`,
  (n: string) => `${n} vào đi.`,
];
const HELLO = ["Cậu đấy à.", "Chào cậu.", "Cậu tới rồi à.", "A, cậu tới rồi.", "Cậu vào đi."];
/** Khách lần đầu tới. */
const HELLO_NEW = ["Chào cậu.", "Chào cậu, mời cậu vào.", "Cậu vào đi, đừng ngại."];
const INTRO = [
  "Ta là Nguyệt. Còn con cú trên vai là Bấc, nó không cắn đâu.",
  "Ta tên Nguyệt. Con cú này là Bấc, trông dữ vậy thôi chứ hiền lắm.",
  "Ta là Nguyệt, còn đây là Bấc. Nó nhìn ai cũng vậy, cậu đừng sợ.",
];
/** Theo giờ Việt Nam: [trước giờ này, các cách nói]. */
const BY_HOUR: [number, string[]][] = [
  [5, [
    "Khuya rồi mà cậu chưa ngủ sao?",
    "Cậu không ngủ được hả?",
    "Sao giờ này cậu còn thức?",
    "Mai cậu có phải dậy sớm không?",
    "Cậu ngồi đi, ta cũng chưa ngủ.",
  ]],
  [11, [
    "Cậu ăn sáng chưa?",
    "Đêm qua cậu ngủ ngon không?",
    "Cậu uống trà không? Ta mới pha.",
    "Sáng nay cậu không bận gì hả?",
    "Cậu ngồi đi.",
  ]],
  [17, [
    "Cậu ăn trưa chưa?",
    "Cậu uống trà không? Ta mới pha.",
    "Hôm nay cậu có mệt không?",
    "Chiều nay cậu rảnh hả?",
    "Cậu ngồi đi.",
  ]],
  [21, [
    "Cậu ăn tối chưa?",
    "Hôm nay cậu có mệt không?",
    "Cậu ngồi đi, trà còn nóng đấy.",
    "Tối nay cậu rảnh hả?",
    "Hôm nay của cậu thế nào?",
  ]],
  [24, [
    "Khuya rồi, cậu chưa ngủ sao?",
    "Hôm nay của cậu thế nào?",
    "Cậu ngồi đi, uống trà không?",
    "Hôm nay cậu có mệt không?",
    "Cậu chưa buồn ngủ hả?",
  ]],
];
/** Chỉ nói với khách quen, giờ nào cũng được. */
const ANYTIME = [
  "Dạo này cậu sao rồi?",
  "Dạo này cậu khỏe không?",
  "Dạo này có gì vui không?",
  "Ta với Bấc vừa nhắc cậu xong.",
  "Bấc nhớ cậu lắm đấy.",
];
/** Câu mời ở menu (Trải bài, Lá bài của ngày): hỏi muốn xem gì. "Muốn hỏi chuyện gì" để dành cho ô nhập (FORM_INVITES), khỏi hỏi trùng. */
export const ASK_TODAY = [
  "Cậu muốn xem chuyện gì?",
  "Hôm nay cậu tới vì chuyện gì?",
  "Để ta trải bài cho cậu nhé?",
  "Cậu đang bận lòng chuyện gì à?",
  "Có chuyện gì khiến cậu cứ nghĩ mãi không?",
];
export const ASK_AGAIN = ["Cậu còn muốn hỏi gì nữa không?", "Cậu muốn xem gì nữa không?", "Cậu muốn hỏi thêm gì không?", "Còn gì nữa thì cậu cứ hỏi nhé."];

/** Nguyệt hỏi thăm chuyện lần trước (recallAI.ts soạn): một câu hỏi, và các câu khách có thể đáp kèm lời nàng đáp lại. */
export interface Recall {
  ask: string;
  replies: { guest: string; reader: string }[];
}
/** Khách quen quay lại mà có chuyện để hỏi thăm thì chừng này phần là nàng hỏi, còn lại chào như thường. */
export const feelsLikeAsking = () => Math.random() < 0.6;
/** Hỏi thăm xong thì chuyển sang chuyện hôm nay. */
const TODAY_AFTER = [
  "Thôi, hôm nay cậu đến chắc có thêm chuyện gì nữa nhỉ, nói ta nghe xem.",
  "Mà hôm nay cậu tới chắc lại có chuyện mới rồi, kể ta nghe đi.",
  "Rồi, còn hôm nay thì sao? Cậu muốn hỏi chuyện gì?",
  "Thôi, nói chuyện hôm nay đi. Cậu đang nghĩ gì vậy?",
  "Chắc cậu không tới chỉ để kể chuyện đó đâu nhỉ. Hôm nay có gì nào?",
  "Chuyện đó vậy là ta biết rồi. Còn hôm nay cậu muốn xem gì?",
];
/** Khách không muốn nói lại chuyện cũ: máy chủ không nhắc lại chuyện ấy lần nào nữa (api/recall). */
export const RECALL_SKIP = "Thôi, đừng nhắc";
const SKIPPED = ["Ừ, vậy ta không nhắc nữa.", "Được, chuyện đó mình bỏ qua.", "Ừ, thôi không nói chuyện đó nữa."];

export const recallAsk = (recall: Recall, name: string | null): ReaderLine[] => [
  { tag: "tease", text: `${name ? vary(HELLO_NAME)(name) : vary(HELLO)} ${recall.ask}` },
];
/** `reply`: câu khách bấm; không có là khách bảo đừng nhắc. */
export const recallAnswer = (reply?: Recall["replies"][number]): ReaderLine[] =>
  reply
    ? [{ tag: "warm", text: reply.reader }, { tag: "neutral", text: vary(TODAY_AFTER) }]
    : [{ tag: "gentle", text: `${vary(SKIPPED)} ${vary(ASK_TODAY)}` }];
/**
 * Khách vừa ghi tên xong thì được chào đã, chưa hỏi "muốn hỏi gì" (chủ dự án yêu cầu 2027-01-01). `n`: tên khách, hay "cậu"; không đặt đầu câu.
 * Nàng đã chào và xưng tên lúc khách bước vào, nên ở đây không giới thiệu lại.
 */
const WELCOME_BACK = [
  (n: string) => `Chào ${n}, mừng cậu quay lại. Dạo này cậu khỏe không?`,
  (n: string) => `A, ${n} đấy à. Nãy giờ ta chưa nhận ra cậu.`,
  (n: string) => `Chào ${n}. Được gặp lại cậu, ta vui lắm.`,
  (n: string) => `Ồ, ${n} quay lại rồi. Bấc nhớ cậu lắm đấy.`,
];
const THANKS = ["Cảm ơn cậu. Lần sau cậu tới là ta nhận ra ngay.", "Xong rồi, cảm ơn cậu nhé. Từ giờ ta nhớ cậu rồi đấy.", "Ta ghi lại rồi, cảm ơn cậu nhé."];
const GLAD = ["Được làm quen với cậu, ta vui lắm.", "Ta vui vì được quen cậu.", "Bấc cũng chào cậu đấy."];
/** Chào xong thì để khách tự chọn ở menu, không hỏi dồn. */
const SETTLE = ["Cậu ngồi thoải mái nhé, khi nào muốn trải bài thì bảo ta.", "Cậu cứ thong thả, muốn trải bài lúc nào cũng được.", "Cậu ngồi cho thoải mái đã, rồi mình trải bài."];
/** Khách quen vừa ghi tên. */
export const welcomeBack = (name: string | null): ReaderLine[] => [
  { tag: "greet", text: vary(WELCOME_BACK)(name || "cậu") },
  { tag: "warm", text: vary(SETTLE) },
];
/** Khách mới vừa ghi tên: câu cuối hỏi tên gọi, ô gõ tên mở ra ngay sau đó. */
export const welcomeNew = (): ReaderLine[] => [
  { tag: "warm", text: vary(THANKS) },
  { tag: "neutral", text: "Cậu muốn ta gọi là gì?" },
];
/** Khách vừa cho biết tên gọi lần đầu (chuỗi rỗng: cứ gọi "cậu"). */
export const niceToMeet = (name: string): ReaderLine[] => [
  { tag: "greet", text: `${name ? `Chào ${name}, ta nhớ tên cậu rồi.` : "Ừ, vậy ta cứ gọi là cậu."} ${vary(GLAD)}` },
  { tag: "warm", text: vary(SETTLE) },
];
/** Lời mời viết câu hỏi, nằm ngay trên ô nhập. Hỏi thẳng một câu, không dặn cách hỏi hay cách trải (gửi xong Nguyệt mới gợi ý cách trải). */
export const FORM_INVITES = ["Cậu muốn hỏi chuyện gì?", "Cậu muốn hỏi gì?", "Cậu muốn hỏi ta chuyện gì?", "Cậu định hỏi chuyện gì?"];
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
  const hello = !opts.returning ? vary(HELLO_NEW) : opts.name && !opts.askName ? vary(HELLO_NAME)(opts.name) : vary(HELLO);
  const byHour = BY_HOUR.find(([before]) => opts.hour < before)![1];
  // khách quen: đôi lúc thay câu theo giờ bằng một câu riêng cho người đã quen
  const time = vary(opts.returning && Math.random() < 0.35 ? ANYTIME : byHour);
  const intro = opts.returning ? "" : `${vary(INTRO)} `;
  const ask = opts.askName ? `${opts.returning ? "Lần trước ta quên chưa hỏi. " : ""}Cậu muốn ta gọi là gì?` : vary(ASK_TODAY);
  return [
    { tag: "greet", text: `${hello} ${time}` },
    { tag: "neutral", text: intro + ask },
  ];
}
