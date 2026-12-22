/**
 * Đọc dần JSON mẫu đang viết, để Nguyệt nói ngay phần đã xong thay vì chờ cả câu trả lời.
 * Mỗi hàm giữ chỗ đã đọc và chỉ xét phần chữ mới: máy chủ miễn phí có rất ít thời gian CPU cho mỗi yêu cầu.
 */

/** Gọi `onCard` mỗi khi một ô "la_k" trong "cards" đã viết xong (object ở tầng thứ ba). Trả về hàm nhận toàn bộ chữ đã có. */
export function cardReader(onCard: (k: number, value: unknown) => Promise<void>) {
  let pos = 0;
  let depth = 0;
  let start = 0;
  let nameFrom = 0;
  let inString = false;
  return async (raw: string) => {
    for (; pos < raw.length; pos++) {
      const c = raw[pos];
      if (inString) {
        if (c === "\\") {
          if (pos + 1 >= raw.length) return;
          pos++;
        } else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === "{") {
        if (++depth === 3) start = pos;
      } else if (c === "}" && depth-- === 3) {
        const name = /"la_(\d+)"\s*:\s*$/.exec(raw.slice(nameFrom, start));
        const body = raw.slice(start, pos + 1);
        nameFrom = pos + 1;
        // bước qua dấu đóng trước khi chờ, để lần gọi sau không đọc lại nó
        pos++;
        if (name) await onCard(Number(name[1]), JSON.parse(body));
        pos--;
      }
    }
  };
}

/** Đọc dần một ô chữ ở tầng ngoài cùng: trả về phần chữ đã viết của ô `name` và ô ấy đã đóng chưa. */
export function fieldReader(name: string) {
  const open = new RegExp(`"${name}"\\s*:\\s*"`);
  let pos = -1;
  let text = "";
  let closed = false;
  return (raw: string): { text: string; closed: boolean } => {
    if (closed) return { text, closed };
    if (pos < 0) {
      const m = open.exec(raw);
      if (!m) return { text, closed };
      pos = m.index + m[0].length;
    }
    let end = pos;
    while (end < raw.length && raw[end] !== '"') {
      const step = raw[end] !== "\\" ? 1 : raw[end + 1] === "u" ? 6 : 2;
      if (end + step > raw.length) break;
      end += step;
    }
    if (end > pos) text += JSON.parse(`"${raw.slice(pos, end)}"`);
    pos = end;
    closed = raw[end] === '"';
    return { text, closed };
  };
}
