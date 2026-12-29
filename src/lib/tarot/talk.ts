import "server-only";
import { z } from "zod";
import { isOldFriend } from "./endAsk";
import { saidBefore, type Exchange, type Script } from "./script";

/** Khuôn của kịch bản và các lần trao đổi: lưu trong messages (tag 'kich_ban', 'loi_dap'), hoặc trình duyệt gửi kèm ở chế độ demo. */
const Stop = z.enum(["", "hoi_truoc", "hoi_sau", "im"]);
export const ScriptSchema = z.object({
  cards: z
    .array(
      z.object({
        lines: z.array(z.string().max(600)).max(12),
        kind: Stop,
        tiep: z.array(z.string().max(600)).max(8),
        nhanh: z.string().max(400).optional(),
      }),
    )
    .max(10),
  // câu trả lời và ý riêng nói liền nhau: tám chín câu là thường
  opinion: z.array(z.string().max(600)).max(13),
});
export const ExchangeSchema = z.object({
  at: z.number().int().min(-1).max(9),
  frame: z.number().int().min(0).max(40),
  mode: z.enum(["dung", "ngat", "cuoi", "tiep"]),
  khach: z.string().max(300),
  nguyet: z.string().max(1500),
  hoi: z.string().max(300).optional(),
});
export const HistorySchema = z.array(ExchangeSchema).max(20);

/** Kịch bản và các lần trao đổi đã lưu của một phiên; null khi phiên không có kịch bản hay dữ liệu hỏng. */
export function savedTalk(messages: { tag: string | null; text: string }[]): { script: Script; history: Exchange[] } | null {
  const saved = messages.find((m) => m.tag === "kich_ban");
  if (!saved) return null;
  try {
    return {
      script: ScriptSchema.parse(JSON.parse(saved.text)),
      history: messages.filter((m) => m.tag === "loi_dap").map((m) => ExchangeSchema.parse(JSON.parse(m.text))),
    };
  } catch {
    return null;
  }
}

/** Mọi lời đã nói trong buổi, cho lá làm rõ và lời gom (bỏ câu về lá người quen, không phải chuyện của khách); rỗng khi phiên không trò chuyện được. */
export const allSaid = (talk: { script: Script; history: Exchange[] } | null): string[] =>
  talk ? saidBefore({ ...talk.script, opinion: talk.script.opinion.filter((t) => !isOldFriend(t)) }, talk.history, "end") : [];
