import "server-only";

/**
 * Trả lời theo từng phần trên cùng một kết nối (NDJSON, mỗi dòng một phần), để Nguyệt nói ngay phần đã viết xong.
 * `run` gửi các phần giữa bằng `send` (kèm `more: true`) và trả về phần cuối; hỏng giữa chừng thì phần cuối là `error`.
 * Khách rời trang giữa chừng thì vẫn viết nốt để sổ có đủ lời, chỉ thôi gửi.
 */
export function streamParts(where: string, run: (send: (part: object) => void) => Promise<object>): Response {
  const enc = new TextEncoder();
  let gone = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const send = (part: object) => {
        if (!gone) ctrl.enqueue(enc.encode(JSON.stringify(part) + "\n"));
      };
      try {
        send(await run((part) => send({ ...part, more: true })));
      } catch (err) {
        console.error(`[${where}] không viết được lời đọc`, err instanceof Error ? err.message : err);
        send({ error: "lines" });
      }
      if (!gone) ctrl.close();
    },
    cancel() {
      gone = true;
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
