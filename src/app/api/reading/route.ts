import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { chosenName } from "@/lib/callName";
import { createAdminClient } from "@/lib/supabase/admin";
import { drawCards } from "@/lib/tarot/draw";
import { MAX_TYPED, SELECTABLE_SPREADS, SPREADS, clarifiersFor, type SpreadId } from "@/lib/tarot/spreads";
import { cardLines, composeReading, crisisLines, defaultFlow, endingLines, openingLines, refusalLines } from "@/lib/tarot/reader";
import { scriptOf } from "@/lib/tarot/script";
import { writeReadingWithAI, type AIEnding } from "@/lib/tarot/readAI";
import { isCrisis, refuseKind, sensitiveKind } from "@/lib/safety";
import { chooseTopic } from "@/lib/tarot/choose";
import { chooseSpreadWithAI } from "@/lib/tarot/chooseAI";
import { getPlanStatus, giveBackFree, giveBackTurn, rewardInviter, saveLines, takeGift, takeTrial, takeTurn, toDrawnCards, TRIAL_COOKIE } from "@/lib/readings";
import { TRIAL_TYPED, hasGift, payFor, priceOf, shortMessage, type Pay, type PlanStatus } from "@/lib/plans";
import { openBill, type Bill } from "@/lib/wallet";
import { tooFast } from "@/lib/tooFast";
import { streamParts } from "@/lib/ndjson";
import type { ReaderLine } from "@/lib/tarot/types";

const Body = z.object({
  question: z.string().trim().min(3, "Câu hỏi hơi ngắn quá").max(500, "Câu hỏi dài quá 500 ký tự"),
  // Cách trải: khách đồng ý với gợi ý của Nguyệt (/api/reading/suggest) hay tự chọn cách khác thì gửi kèm;
  // không gửi thì AI chọn từ chính câu hỏi (chooseAI.ts).
  // Chủ đề chỉ còn là phỏng đoán nội bộ cho người đọc ghép câu (reader.ts), không giới hạn điều khách được hỏi.
  topic: z.enum(["tinh_cam", "cong_viec", "tai_chinh", "ban_than"]).optional(),
  spread: z.enum(Object.keys(SPREADS) as [SpreadId, ...SpreadId[]]).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const { question } = parsed.data;
  const topic = parsed.data.topic ?? chooseTopic(question);

  // An toàn trước hết, trước cả AI: không trải bài khi có dấu hiệu khủng hoảng, và không trừ tiền.
  if (isCrisis(question)) {
    return NextResponse.json({ crisis: true, lines: crisisLines() });
  }
  // Bệnh tật, giới tính thai nhi, sống chết: Nguyệt không trải bài, không trừ tiền.
  const refused = refuseKind(question);
  if (refused) {
    return NextResponse.json({ refused: true, lines: refusalLines(refused) });
  }

  const { supabase, user } = await getUser();
  if (supabase && !user) {
    return NextResponse.json({ error: "Cậu cần ghi tên (đăng nhập) trước đã." }, { status: 401 });
  }

  let status: PlanStatus | null = null;
  let allow = SELECTABLE_SPREADS;
  if (supabase && user) {
    const wait = await tooFast(user.id);
    if (wait) return wait;
    const s = (status = await getPlanStatus(user));
    allow = allow.filter((id) => payFor(s, id));
    if (!allow.length) return NextResponse.json({ error: "quota", message: shortMessage(s) }, { status: 429 });
  }

  const asked = parsed.data.spread;
  if (asked && !SPREADS[asked].selectable) return NextResponse.json({ error: "Kiểu trải không hợp lệ" }, { status: 400 });
  if (asked && status && !allow.includes(asked)) {
    return NextResponse.json({ error: "locked", message: shortMessage(status, asked) }, { status: 403 });
  }
  // Gọi AI sau khi đã qua kiểm tra khủng hoảng và số dư, để không tốn lượt gọi cho phiên sẽ bị chặn.
  const choice = asked ? { spread: asked, reason: null, by: "client" } : await chooseSpreadWithAI(question, allow);
  const spreadId = choice.spread;

  // Trả tiền cho buổi này: lấy lượt hay giữ chỗ tiền trước khi rút lá và gọi AI. `undo` trả lại khi buổi đọc không thành.
  const gift = !!status && hasGift(status);
  const pay: Pay = status ? payFor(status, spreadId)! : "dev";
  const admin = supabase && user ? createAdminClient() : null;
  const id = crypto.randomUUID();
  let undo = async () => {};
  let bill: Bill | null;
  const FAILED = { error: "Không lưu được phiên đọc bài." };
  try {
    if (admin && user && status) {
      const short = () => NextResponse.json({ error: "quota", message: shortMessage({ ...status, trial: false, full: true, used: status.limit }) }, { status: 429 });
      if (pay === "goi") {
        const turn = await takeTurn(admin, user.id, status.limit);
        if (turn === null) return short();
        undo = () => giveBackTurn(admin, turn);
      } else if (pay === "thu") {
        if (!(await (gift ? takeGift(admin, user.id, id) : takeTrial(admin, user.id)))) return short();
        undo = () => giveBackFree(admin, user.id, id);
      }
    }
    const { need, hold } = priceOf(spreadId);
    bill = await openBill(admin, { userId: user?.id, readingId: id, pay, what: "doc", need, hold });
    if (!bill) return NextResponse.json({ error: "quota", message: "Tiền trà của cậu vừa thay đổi, giờ không đủ để trải cách này. Cậu xem lại nhé." }, { status: 429 });
  } catch (e) {
    console.error("[reading]", e instanceof Error ? e.message : e);
    await undo();
    return NextResponse.json(FAILED, { status: 500 });
  }
  const { meter, close } = bill;

  // lượt thử không có lá rút thêm, nên Nguyệt cũng không mời rút
  const spread = pay === "thu" ? { ...SPREADS[spreadId], clarifiers: false } : SPREADS[spreadId];
  // AI chỉ quyết định số lá qua cách trải; lá vẫn rút ở đây bằng crypto RNG.
  const draws = drawCards(spread.positions.length);
  const cards = toDrawnCards(draws, spread.positions);

  let readingId: string | null = null;
  if (user && admin) {
    // Phiên, lá bài và lời thoại chỉ server được ghi (RLS chặn khách), nên dùng client secret key.
    const fail = async (what: string, message: string) => {
      console.error("[reading]", what, message);
      await Promise.all([undo(), close(false)]);
      return NextResponse.json(FAILED, { status: 500 });
    };
    const { error } = await admin.from("readings").insert({ id, user_id: user.id, question, topic, spread: spreadId, pay });
    if (error) return fail("không tạo được phiên", error.message);
    const saved = await Promise.all([
      admin.from("reading_cards").insert(draws.map((d, i) => ({ reading_id: id, position: i, card_id: d.cardId, reversed: d.reversed }))),
      admin.from("messages").insert({ reading_id: id, role: "user", text: question }),
    ]);
    const failed = saved.find((r) => r.error)?.error;
    if (failed) {
      await admin.from("readings").delete().eq("id", id);
      return fail("không lưu được lá bài", failed.message);
    }
    readingId = id;
    if (pay === "thu" && !gift) (await cookies()).set(TRIAL_COOKIE, user.id, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 365 * 86_400 });
  }

  const head = {
    readingId,
    demo: !supabase,
    topic,
    spread: spreadId,
    // câu Nguyệt nói vì sao trải như vậy, đặt trước lời mời chọn lá; null khi đoán bằng từ khóa
    reason: choice.reason,
    // Ở chế độ demo, trình duyệt giữ danh sách lá để gửi lại khi bốc thêm hoặc kết thúc.
    draws: supabase ? undefined : draws,
    cards,
    clarifiersLeft: pay === "thu" ? 0 : clarifiersFor(spreadId),
    pay: status ? pay : undefined,
    // số câu khách được hỏi thêm
    turnsLeft: pay === "thu" ? TRIAL_TYPED : MAX_TYPED,
  };

  const sensitive = sensitiveKind(question);
  // khách đã nghe Nguyệt nói vì sao trải như vậy (gợi ý bằng AI, hay tự chọn sau gợi ý): câu mở không đoán chủ đề
  const input = { question, topic, spread, draws, sensitive };

  // Ghi lời vào sổ như khi khách bấm "Nói tiếp đi" ở mọi điểm dừng.
  const log = async (lines: ReaderLine[]) => {
    const error = admin && readingId ? await saveLines(admin, readingId, defaultFlow(lines)) : null;
    if (error) console.error("[reading] không lưu được lời thoại", error.message);
  };

  // Khách được gõ chữ giữa buổi (điểm dừng, "Khoan đã", "Hỏi Nguyệt thêm") khi lời đọc do AI viết.
  // Kịch bản theo từng lá lưu riêng một dòng để máy chủ dựng lại lời đã nói; khách không ghi được bảng messages.
  // Có sổ khách mà không có chỗ lưu kịch bản thì không trò chuyện được (máy chủ không dựng lại được lời đã nói).
  const said: ReaderLine[] = [];
  let talk = !supabase || !!readingId;
  let scriptRow: number | null = null;
  const saveScript = async () => {
    if (!admin || !readingId || !talk) return;
    const text = JSON.stringify(scriptOf(said, draws.length));
    const { data, error } = scriptRow
      ? await admin.from("messages").update({ text }).eq("id", scriptRow).select("id").single()
      : await admin.from("messages").insert({ reading_id: readingId, role: "nguyet", tag: "kich_ban", text }).select("id").single();
    if (!error) scriptRow = data.id;
    else {
      console.error("[reading] không lưu được kịch bản", error.message);
      // lá sau lưu lại cả kịch bản; chỉ bỏ hẳn khi ngay lần đầu đã không lưu được
      talk = !!scriptRow;
    }
  };

  // Lá bài đi trước để khách bắt đầu chọn; lời đọc theo sau, lá nào Claude viết xong thì gửi ngay lá ấy.
  // Lỗi hay chưa có khóa thì ghép câu từ dữ liệu.
  return streamParts("reading", async (send) => {
    send(head);
    /** ghi rồi gửi: khách đáp ở lá nào thì kịch bản của lá ấy phải có trong sổ trước */
    const speak = async (lines: ReaderLine[]) => {
      said.push(...lines);
      await Promise.all([saveScript(), log(lines)]);
      // không có chỗ dựng lại lời đã nói thì đọc một mạch: bỏ điểm dừng, lời nói tiếp nối liền vào
      return { lines: talk ? lines : defaultFlow(lines), talk };
    };
    let ai: AIEnding | null = null;
    try {
      ai = await writeReadingWithAI({ question, spread, draws, sensitive, name: chosenName(user) }, async (i, card) => {
        send(await speak([...(i ? [] : openingLines(input, true)), ...cardLines(input, i, card)]));
      }, meter);
    } finally {
      await close(!!ai);
    }
    // AI viết dở hay lời ghép từ dữ liệu thì không tính tiền, không tính lượt
    if (!meter.done) await undo();
    else if (admin && user) await rewardInviter(admin, user.id);
    if (!ai) {
      const all = composeReading(input);
      await log(all.lines);
      return { ...all, talk: false };
    }
    const end = endingLines(input, ai, talk && head.turnsLeft > 0);
    return { ...(await speak(end.lines)), offerClarifier: end.offerClarifier };
  });
}
