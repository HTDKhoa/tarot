import { Fragment } from "react";

/** Câu nói với con cú chứ không nói với khách: gọi tên "Bấc, …" ở đầu câu, hay "…, Bấc." ở cuối câu. */
const TO_BAC = /^(?:(?:Này|Kìa|Thôi nào)\s+)?Bấc(?:\s+(?:ơi|à|này))?\s*,|,\s*Bấc(?:\s+(?:ơi|à|ạ))?\s*[.!?…]/u;

/**
 * Lời Nguyệt, câu nói với Bấc thì nghiêng và mờ đi một bậc, để khách biết nàng đang quay sang con cú và không lẫn với lời đọc bài.
 * `end`: chữ chạy tới ký tự thứ mấy.
 */
export function Spoken({ text, end = text.length }: { text: string; end?: number }) {
  if (!text.includes("Bấc")) return text.slice(0, end);
  const starts = [0, ...[...text.matchAll(/[.!?…]+["”]?\s+/gu)].map((m) => m.index + m[0].length)];
  return starts.map((at, i) => {
    const whole = text.slice(at, starts[i + 1]);
    const said = whole.slice(0, Math.max(0, end - at));
    return TO_BAC.test(whole) ? (
      <span key={at} className="to-bac">
        {said}
      </span>
    ) : (
      <Fragment key={at}>{said}</Fragment>
    );
  });
}
