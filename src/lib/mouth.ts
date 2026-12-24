/** Khẩu hình của Nguyệt khi nói: khép, hé, mở, tròn. */
export type Mouth = "kep" | "he" | "mo" | "tron";

/** Từ khẩu hình này sang khẩu hình kia luôn qua miệng hé, để miệng không nhảy đột ngột. */
const toward = (from: Mouth, to: Mouth): Mouth => (from === to || from === "he" || to === "he" ? to : "he");

/** Hình miệng của một chữ tiếng Việt; phụ âm không khép môi thì giữ hình đang có. */
function shapeOf(ch: string): Mouth | null {
  const [base, mark] = ch.toLowerCase().normalize("NFD");
  if (base === "a" || base === "e") return "mo";
  if (base === "o" || base === "u") return mark === "\u031b" ? "he" : "tron"; // ơ, ư không tròn môi
  if (base === "i" || base === "y" || base === " ") return "he";
  if (base === "m" || base === "b" || base === "p") return "kep";
  return null;
}

/** Mỗi hình giữ ít nhất chừng này (ms); hình đi ngang qua thì thoáng hơn. */
const HOLD = 110;
const PASS = 55;
let now: Mouth = "kep";
let want: Mouth = "kep";
let since = 0;

/** Khẩu hình lúc chữ `ch` vừa hiện trên hộp thoại (gọi theo nhịp chữ chạy); ở dấu câu thì miệng khép hẳn. */
export function mouthAt(ch: string, t: number): Mouth {
  if (/[.,!?…;:]/.test(ch)) {
    now = want = "kep";
    since = t;
    return now;
  }
  want = shapeOf(ch) ?? want;
  if (now !== want && t - since >= (now === "kep" || now === "he" ? PASS : HOLD)) {
    now = toward(now, want);
    since = t;
  }
  return now;
}
