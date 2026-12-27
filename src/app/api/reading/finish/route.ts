import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { chosenName } from "@/lib/callName";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Draw } from "@/lib/tarot/draw";
import { closingVoice, composeClosing } from "@/lib/tarot/reader";
import { writeClosingWithAI, type AIClosing } from "@/lib/tarot/readAI";
import { SPREADS, type SpreadId } from "@/lib/tarot/spreads";
import { allSaid, HistorySchema, savedTalk, ScriptSchema } from "@/lib/tarot/talk";
import { sensitiveKind } from "@/lib/safety";
import type { Topic } from "@/lib/tarot/types";
import { saveLines } from "@/lib/readings";
import { streamParts } from "@/lib/ndjson";
import { tooFast } from "@/lib/tooFast";
import { HOLD_REPLY, type Pay } from "@/lib/plans";
import { openBill, readingBill } from "@/lib/wallet";
import type { ReaderLine } from "@/lib/tarot/types";

const DrawSchema = z.object({ cardId: z.number().int().min(0).max(77), reversed: z.boolean() });
const Body = z.object({
  readingId: z.string().uuid().nullable().optional(),
  demo: z
    .object({
      question: z.string().max(500).optional(),
      spread: z.string().optional(),
      topic: z.enum(["tinh_cam", "cong_viec", "tai_chinh", "ban_than"]),
      draws: z.array(DrawSchema).min(1).max(10),
      clarifiers: z.array(DrawSchema).max(3),
      script: ScriptSchema.optional(),
      history: HistorySchema.optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  const { supabase, user } = await getUser();

  let question: string;
  let spreadId: string | undefined;
  let topic: Topic;
  let draws: Draw[];
  let clarifiers: Draw[];
  // những lời đã nói, kể cả câu khách gõ: để Nguyệt không nói lại điều khách vừa bác
  let said: string[];
  let pay: Pay = "dev";

  if (supabase) {
    if (!user || !parsed.data.readingId) return NextResponse.json({ error: "Cần đăng nhập" }, { status: 401 });
    const { data: reading } = await supabase
      .from("readings")
      .select("id, question, spread, topic, status, pay, reading_cards(position, card_id, reversed, clarifier), messages(tag, text)")
      .eq("id", parsed.data.readingId)
      .single();
    if (!reading) return NextResponse.json({ error: "Không tìm thấy phiên" }, { status: 404 });
    if (reading.status !== "open") return NextResponse.json({ error: "Lần xem này đã khép lại rồi." }, { status: 409 });
    question = reading.question;
    spreadId = reading.spread;
    topic = reading.topic as Topic;
    pay = reading.pay;
    const rc = [...reading.reading_cards].sort((a, b) => a.position - b.position);
    draws = rc.filter((c) => !c.clarifier).map((c) => ({ cardId: c.card_id, reversed: c.reversed }));
    clarifiers = rc.filter((c) => c.clarifier).map((c) => ({ cardId: c.card_id, reversed: c.reversed }));
    said = allSaid(savedTalk(reading.messages));
  } else {
    if (!parsed.data.demo) return NextResponse.json({ error: "Thiếu dữ liệu của phiên đọc." }, { status: 400 });
    ({ topic, draws, clarifiers } = parsed.data.demo);
    question = parsed.data.demo.question ?? "";
    const { script, history } = parsed.data.demo;
    said = allSaid(script ? { script, history: history ?? [] } : null);
    spreadId = parsed.data.demo.spread;
  }

  const wait = await tooFast(user?.id, 503);
  if (wait) return wait;

  // Claude gom cả bàn lại thành lời kết và lời dặn; lỗi hay chưa có khóa thì ghép câu từ dữ liệu.
  const spread = spreadId ? SPREADS[spreadId as SpreadId] : undefined;
  const readingId = supabase ? parsed.data.readingId : null;
  const admin = readingId ? createAdminClient() : null;
  // lời gom thì lúc nào cũng có, kể cả khi số dư vừa cạn (need 0)
  const bill = (await openBill(admin, { userId: user?.id, readingId, pay, what: "gom", hold: HOLD_REPLY, need: 0 }))!;
  return streamParts("finish", async (send) => {
    const voice = closingVoice();
    const spoken: ReaderLine[] = [];
    let ai: AIClosing | null = null;
    try {
      ai = question && spread
        ? await writeClosingWithAI({ question, spread, draws, clarifiers, sensitive: sensitiveKind(question), name: chosenName(user), said }, async (sentence) => {
            const lines = voice.add(sentence);
            spoken.push(...lines);
            if (lines.length) send({ lines });
          }, bill.meter)
        : null;
    } finally {
      await bill.close(!!ai);
    }
    const sent = spoken.length;
    spoken.push(...voice.end());
    const { lines, summary, advice, themes } = composeClosing({ topic, draws, clarifiers, ai: ai && { ...ai, lines: spoken }, saved: !!readingId, name: chosenName(user) });

    if (admin && readingId) {
      // Khách chỉ được sửa note/happened; trạng thái và tóm tắt do server ghi bằng client secret key.
      const { error } = await admin
        .from("readings")
        .update({ status: "closed", summary, advice, closed_at: new Date().toISOString() })
        .eq("id", readingId);
      if (error) {
        console.error("[finish] không khép được phiên", error.message);
        return { error: "Không lưu được phần tổng kết. Cậu thử lại nhé." };
      }
      const lineError = await saveLines(admin, readingId, lines);
      if (lineError) console.error("[finish] không lưu được lời thoại", lineError.message);
    }
    const paid = admin && user && readingId && pay === "vi" ? await readingBill(admin, user.id, readingId) : null;
    return { lines: lines.slice(sent), summary, advice, themes, paid };
  });
}
