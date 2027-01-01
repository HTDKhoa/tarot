import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { chosenName } from "@/lib/callName";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Draw } from "@/lib/tarot/draw";
import { writeTurnWithAI, type AITurn } from "@/lib/tarot/readAI";
import { crisisLines, soonLine, turnFallback, turnRefusal, turnVoice } from "@/lib/tarot/reader";
import { HistorySchema, savedTalk, ScriptSchema } from "@/lib/tarot/talk";
import { askedLast, saidBefore, typedCount, type Exchange, type Script } from "@/lib/tarot/script";
import { MAX_TYPED, SPREADS, clarifiersFor, type SpreadId } from "@/lib/tarot/spreads";
import { isCrisis, refuseKind, sensitiveKind } from "@/lib/safety";
import { streamParts } from "@/lib/ndjson";
import { tooFast } from "@/lib/tooFast";
import { giveBackFree } from "@/lib/readings";
import { HOLD_REPLY, NEED_EXTRA, TRIAL_TYPED, type Pay } from "@/lib/plans";
import { openBill } from "@/lib/wallet";

/**
 * Khách gõ chữ giữa buổi đọc: đáp ở điểm dừng (dung), ngắt lời bằng "Khoan đã" (ngat), hỏi thêm khi đã đọc xong (cuoi),
 * hoặc bấm "Nói tiếp đi" ở điểm dừng (tiep: chỉ ghi lại, không gọi AI).
 * Lời đã nói dựng lại từ kịch bản máy chủ lưu lúc đọc bài (tag 'kich_ban') và các lần trao đổi trước (tag 'loi_dap').
 */

const DrawSchema = z.object({ cardId: z.number().int().min(0).max(77), reversed: z.boolean() });

const Body = z.object({
  readingId: z.string().uuid().nullable().optional(),
  // chế độ demo (không có sổ khách): trình duyệt gửi kèm những gì máy chủ không lưu
  demo: z
    .object({
      question: z.string().max(500),
      spread: z.enum(Object.keys(SPREADS) as [SpreadId, ...SpreadId[]]),
      draws: z.array(DrawSchema).min(1).max(10),
      script: ScriptSchema,
      history: HistorySchema,
      clarifiers: z.array(DrawSchema).max(3).default([]),
    })
    .optional(),
  /** lá đang nói (thứ tự trong cách trải), hay "end" khi đã đọc xong các lá */
  at: z.union([z.number().int().min(0).max(9), z.literal("end")]),
  mode: z.enum(["dung", "ngat", "cuoi", "tiep"]),
  /** khung lời đang hiện của lá ấy (khi ngắt lời) */
  frame: z.number().int().min(0).max(40).optional(),
  text: z.string().trim().max(300, "Câu dài quá 300 ký tự").optional(),
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ", 400);
  const { at, mode, frame } = parsed.data;
  const text = parsed.data.text ?? "";
  if (mode !== "tiep" && !text) return fail("Cậu chưa gõ gì cả.", 400);
  if ((mode === "cuoi") !== (at === "end")) return fail("Dữ liệu không hợp lệ", 400);

  const { supabase, user } = await getUser();
  let question: string;
  let spreadId: SpreadId;
  let draws: Draw[];
  let clarifiers: Draw[];
  let script: Script;
  let history: Exchange[];
  let typed: number;
  let readingCreated: string | null = null;
  let pay: Pay = "dev";

  if (supabase) {
    const readingId = parsed.data.readingId;
    if (!user || !readingId) return fail("Cần đăng nhập", 401);
    // đọc bằng client của khách: RLS chỉ cho thấy phiên của chính họ
    const { data: reading } = await supabase
      .from("readings")
      .select("id, question, spread, status, pay, created_at, reading_cards(position, card_id, reversed, clarifier), messages(role, tag, text)")
      .eq("id", readingId)
      .single();
    if (!reading) return fail("Không tìm thấy phiên", 404);
    if (reading.status !== "open") return fail("Lần xem này đã khép lại rồi.", 409);
    const saved = savedTalk(reading.messages);
    if (!saved) return fail("Phiên này không trò chuyện được.", 409);
    question = reading.question;
    spreadId = reading.spread as SpreadId;
    readingCreated = reading.created_at;
    pay = reading.pay;
    const pick = (clarifier: boolean): Draw[] =>
      reading.reading_cards
        .filter((c) => c.clarifier === clarifier)
        .sort((a, b) => a.position - b.position)
        .map((c) => ({ cardId: c.card_id, reversed: c.reversed }));
    draws = pick(false);
    clarifiers = pick(true);
    ({ script, history } = saved);
    typed = reading.messages.filter((m) => m.role === "user" && m.tag === "chu").length;
  } else {
    const demo = parsed.data.demo;
    if (!demo) return fail("Thiếu dữ liệu của phiên đọc.", 400);
    ({ question, draws, clarifiers, script, history } = demo);
    spreadId = demo.spread;
    typed = typedCount(history);
  }

  const spread = SPREADS[spreadId];
  const maxTyped = pay === "thu" ? TRIAL_TYPED : MAX_TYPED;
  const k = at === "end" ? -1 : at;
  const card = k >= 0 ? script.cards[k] : null;
  if (k >= draws.length || (k >= 0 && !card)) return fail("Dữ liệu không hợp lệ", 400);
  // điểm dừng: lá phải có điểm dừng, và mỗi điểm dừng chỉ được đáp một lần
  if (mode === "dung" || mode === "tiep") {
    if (!card?.kind) return fail("Lá này không có điểm dừng.", 400);
    if (history.some((h) => h.at === k && (h.mode === "dung" || h.mode === "tiep"))) return fail("Cậu đã đáp ở lá này rồi.", 409);
  }
  // khung ngắt lời phải là một khung lời của lá, không phải câu dừng (lúc ấy ô gõ đã mở)
  if (mode === "ngat" && (frame === undefined || !card || frame >= card.lines.length - (card.kind ? 1 : 0))) return fail("Dữ liệu không hợp lệ", 400);
  const stopFrame = card ? card.lines.length - 1 : 0;
  // Nguyệt vừa hỏi lại và khách đang đáp: câu này không tính vào số câu được hỏi
  const asked = mode === "cuoi" ? askedLast(history) : undefined;
  const admin = supabase && user ? createAdminClient() : null;
  const readingId = parsed.data.readingId ?? null;

  /** Ghi lại một lần trao đổi: lời khách (tính trần nếu là câu gõ ngoài điểm dừng) và lời Nguyệt kèm chỗ nói. */
  const record = async (ex: Exchange) => {
    if (!admin || !readingId) return;
    const rows = [
      // câu có tính số lần đã ghi từ trước khi gọi AI
      ...(ex.mode === "dung" || asked ? [{ reading_id: readingId, role: "user", tag: "dap", text: ex.khach }] : []),
      { reading_id: readingId, role: "nguyet", tag: "loi_dap", text: JSON.stringify(ex) },
    ];
    const { error } = await admin.from("messages").insert(rows);
    if (error) console.error("[turn] không lưu được lời trao đổi", error.message);
  };

  if (mode === "tiep") {
    await record({ at: k, frame: stopFrame, mode, khach: "", nguyet: card!.tiep.join(" ") });
    return NextResponse.json({ ok: true });
  }

  // An toàn trước hết: khủng hoảng thì dừng buổi đọc và trả lại tiền hay lượt của cả buổi; ba chuyện không đọc thì từ chối, không tính câu.
  if (isCrisis(text)) {
    if (admin && readingId && user && readingCreated) {
      await admin.from("readings").update({ status: "stopped" }).eq("id", readingId);
      if (pay === "vi") {
        const { error } = await admin.rpc("wallet_refund", { p_user: user.id, p_reading: readingId });
        if (error) console.error("[turn] không trả lại được tiền", readingId, error.message);
      } else if (pay === "thu") await giveBackFree(admin, user.id, readingId);
      else if (pay === "goi") {
        const { data: usage } = await admin
          .from("reading_usage")
          .select("id")
          .eq("user_id", user.id)
          // lượt được ghi ngay trước khi tạo phiên (takeTurn), nên lùi mốc một phút
          .gte("created_at", new Date(Date.parse(readingCreated) - 60_000).toISOString())
          .order("created_at")
          .limit(1);
        if (usage?.[0]) await admin.from("reading_usage").delete().eq("id", usage[0].id);
      }
    }
    return NextResponse.json({ crisis: true, lines: crisisLines() });
  }
  const refused = refuseKind(text);
  if (refused) return NextResponse.json({ lines: turnRefusal(refused), refused: true, left: maxTyped - typed });

  const counted = mode !== "dung" && !asked;
  if (counted && typed >= maxTyped) return fail("het", 429);
  // 429 ở đường này nghĩa là hết câu được hỏi, nên hỏi dồn dập thì báo 503
  const wait = await tooFast(user?.id, 503);
  if (wait) return wait;

  // Ghi câu hỏi trước khi gọi AI rồi mới đếm lại: gửi dồn nhiều câu cùng lúc cũng không được quá số câu. Không đáp được thì gỡ ra.
  let unask = async () => {};
  if (admin && readingId && counted) {
    const { data: mine, error } = await admin.from("messages").insert({ reading_id: readingId, role: "user", tag: "chu", text }).select("id").single();
    if (error) {
      console.error("[turn] không lưu được câu hỏi", error.message);
      return fail("Chưa gửi được câu hỏi.", 500);
    }
    unask = async () => {
      const { error } = await admin.from("messages").delete().eq("id", mine.id);
      if (error) console.error("[turn] không gỡ được câu hỏi", error.message);
    };
    const { data: first } = await admin.from("messages").select("id").eq("reading_id", readingId).eq("tag", "chu").order("id").limit(maxTyped);
    if (!first?.some((m) => m.id === mine.id)) {
      await unask();
      return fail("het", 429);
    }
  }

  const bill = await openBill(admin, { userId: user?.id, readingId, pay, what: "dap", hold: HOLD_REPLY, need: counted ? NEED_EXTRA : 0 }).catch(async (e) => {
    await unask();
    throw e;
  });
  if (!bill) {
    await unask();
    return fail("Tiền trà của cậu chỉ còn đủ để ta gom lại, không hỏi thêm được nữa.", 402);
  }

  const upto = k < 0 ? ("end" as const) : { card: k, frame: mode === "ngat" ? frame! : stopFrame };
  // Nguyệt nghĩ ra câu nào nói câu ấy: các lượt đã đủ gửi trước, phần cuối kèm số câu còn được hỏi
  return streamParts("turn", async (send) => {
    const voice = turnVoice();
    let reply: AITurn | null = null;
    try {
      reply = await writeTurnWithAI(
        {
          question,
          spread,
          // chỉ các lá đã lật tới lúc khách gõ
          draws: k < 0 ? draws : draws.slice(0, k + 1),
          sensitive: sensitiveKind(question),
          name: chosenName(user),
          mode,
          said: saidBefore(script, history, upto),
          planned: mode === "dung" ? card!.tiep.join(" ") : undefined,
          branches: mode === "dung" ? card!.nhanh : undefined,
          unsaid: mode === "ngat" ? card!.lines.slice(frame! + 1).join(" ") : undefined,
          text,
          ...(k < 0 ? { clarifiers, canDraw: pay !== "thu" && clarifiers.length < clarifiersFor(spreadId), asked } : {}),
        },
        async (sentence) => {
          const lines = voice.add(sentence);
          if (lines.length) send({ lines });
        },
        bill.meter,
      );
    } finally {
      await bill.close(!!reply);
    }
    const left = maxTyped - typed - (counted && reply ? 1 : 0);
    if (!reply) {
      await unask();
      // không viết được lời đáp: ở điểm dừng thì Nguyệt nói tiếp như khách bấm "Nói tiếp đi"
      if (mode === "dung") await record({ at: k, frame: stopFrame, mode: "tiep", khach: "", nguyet: card!.tiep.join(" ") });
      return { lines: turnFallback(mode), fallback: true, left };
    }
    const { speech, ask, invite } = reply;
    const lines = speech ? voice.end() : [soonLine()];
    // hỏi lại hay mời rút thêm thì đứng thành câu riêng, sau lời đáp
    const last = ask ?? invite;
    if (last) lines.push({ tag: "think", text: last, ...(ask ? { ask: true as const } : {}) });
    const nguyet = [speech || lines[0].text, last].filter(Boolean).join(" ");
    await record({ at: k, frame: upto === "end" ? 0 : upto.frame, mode, khach: text, nguyet, ...(ask ? { hoi: ask } : {}) });
    return { lines, left, offerClarifier: !!invite };
  });
}
