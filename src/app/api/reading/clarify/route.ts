import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { chosenName } from "@/lib/callName";
import { createAdminClient } from "@/lib/supabase/admin";
import { drawCards, type Draw } from "@/lib/tarot/draw";
import { SPREADS, MAX_CLARIFIERS, type SpreadId } from "@/lib/tarot/spreads";
import { clarifierEnd, clarifierVoice, composeClarifier } from "@/lib/tarot/reader";
import { writeClarifierWithAI } from "@/lib/tarot/readAI";
import { allSaid, HistorySchema, savedTalk, ScriptSchema } from "@/lib/tarot/talk";
import { sensitiveKind } from "@/lib/safety";
import type { Topic } from "@/lib/tarot/types";
import { saveLines, toDrawnCards } from "@/lib/readings";
import { streamParts } from "@/lib/ndjson";
import { tooFast } from "@/lib/tooFast";
import { HOLD_REPLY, NEED_EXTRA, type Pay } from "@/lib/plans";
import { openBill } from "@/lib/wallet";
import type { ReaderLine } from "@/lib/tarot/types";

const DrawSchema = z.object({ cardId: z.number().int().min(0).max(77), reversed: z.boolean() });
const Body = z.object({
  readingId: z.string().uuid().nullable().optional(),
  // chỉ dùng ở chế độ demo
  demo: z
    .object({
      question: z.string().max(500).optional(),
      topic: z.enum(["tinh_cam", "cong_viec", "tai_chinh", "ban_than"]),
      spread: z.string(),
      draws: z.array(DrawSchema).max(10),
      clarifiers: z.array(DrawSchema).max(MAX_CLARIFIERS),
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
  let topic: Topic;
  let spreadId: SpreadId;
  let draws: Draw[];
  let clarifiers: Draw[];
  // những lời đã nói, kể cả câu khách gõ: để Nguyệt không nói lại điều khách vừa bác
  let said: string[];
  let pay: Pay = "dev";

  if (supabase) {
    if (!user || !parsed.data.readingId) return NextResponse.json({ error: "Cần đăng nhập" }, { status: 401 });
    const { data: reading } = await supabase
      .from("readings")
      .select("id, question, topic, spread, status, pay, reading_cards(position, card_id, reversed, clarifier), messages(tag, text)")
      .eq("id", parsed.data.readingId)
      .single();
    if (!reading || reading.status !== "open") return NextResponse.json({ error: "Lần xem này đã khép lại rồi." }, { status: 409 });
    question = reading.question;
    topic = reading.topic as Topic;
    pay = reading.pay;
    spreadId = reading.spread as SpreadId;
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
    spreadId = parsed.data.demo.spread as SpreadId;
  }

  const spread = SPREADS[spreadId];
  if (!spread) return NextResponse.json({ error: "Kiểu trải không hợp lệ" }, { status: 400 });
  // Thập tự Celtic đã đủ mười lá, không bốc thêm lá làm rõ
  if (!spread.clarifiers) return NextResponse.json({ error: "Cách trải này không bốc thêm lá." }, { status: 409 });
  if (pay === "thu") return NextResponse.json({ error: "Lượt xem thử không có lá rút thêm." }, { status: 409 });
  if (clarifiers.length >= MAX_CLARIFIERS) return NextResponse.json({ error: "Đã rút thêm đủ 3 lá rồi." }, { status: 409 });

  const wait = await tooFast(user?.id, 503);
  if (wait) return wait;

  const readingId = parsed.data.readingId;
  // Phiên đã được xác nhận là của khách ở trên (đọc qua RLS); ghi bằng client secret key.
  const admin = supabase && readingId ? createAdminClient() : null;
  const bill = await openBill(admin, { userId: user?.id, readingId, pay, what: "rut", hold: HOLD_REPLY, need: NEED_EXTRA });
  if (!bill) return NextResponse.json({ error: "Tiền trà của cậu chỉ còn đủ để ta gom lại, không rút thêm được nữa." }, { status: 409 });

  const [d] = drawCards(1, [...draws, ...clarifiers].map((x) => x.cardId));
  const position = draws.length + clarifiers.length;
  const [card] = toDrawnCards([d], spread.positions, true, position);

  if (admin) {
    const { error } = await admin
      .from("reading_cards")
      .insert({ reading_id: readingId, position, card_id: d.cardId, reversed: d.reversed, clarifier: true });
    // Trùng vị trí nghĩa là một yêu cầu bốc thêm khác vừa ghi trước: không trả lá chưa được lưu.
    if (error) {
      console.error("[clarify] không lưu được lá làm rõ", error.message);
      await bill.close(false);
      return NextResponse.json({ error: "Bài trên bàn vừa thay đổi. Cậu thử lại nhé." }, { status: 409 });
    }
  }

  // Lá đi trước, lời theo sau: Claude nói lá làm rõ nghiêng bàn về phía nào; lỗi hay chưa có khóa thì ghép câu từ dữ liệu.
  return streamParts("clarify", async (send) => {
    send({ card, draw: supabase ? undefined : d, clarifiersLeft: MAX_CLARIFIERS - clarifiers.length - 1 });
    const voice = clarifierVoice(d);
    const lines: ReaderLine[] = [];
    const speak = (ls: ReaderLine[]) => {
      lines.push(...ls);
      return { lines: ls };
    };
    let ok = false;
    try {
      ok = !!question &&
      (await writeClarifierWithAI({ question, spread, draws, clarifiers, card: d, sensitive: sensitiveKind(question), name: chosenName(user), said }, async (sentence) => {
        const ls = voice.add(sentence);
        if (ls.length) send(speak(ls));
      }, bill.meter));
    } finally {
      await bill.close(ok);
    }
    const last = speak(ok ? [...voice.end(), ...clarifierEnd(clarifiers.length)] : composeClarifier(d, topic, clarifiers.length));
    if (admin && readingId) {
      const lineError = await saveLines(admin, readingId, lines);
      if (lineError) console.error("[clarify] không lưu được lời thoại", lineError.message);
    }
    return last;
  });
}
