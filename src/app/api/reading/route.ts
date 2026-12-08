import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { drawCards } from "@/lib/tarot/draw";
import { CELTIC_LOCKED, SPREADS, clarifiersFor, spreadAllowed, type SpreadId } from "@/lib/tarot/spreads";
import { composeReading, crisisLines, defaultFlow, refusalLines } from "@/lib/tarot/reader";
import { scriptOf } from "@/lib/tarot/script";
import { writeReadingWithAI } from "@/lib/tarot/readAI";
import { isCrisis, refuseKind, sensitiveKind } from "@/lib/safety";
import { chooseTopic } from "@/lib/tarot/choose";
import { chooseSpreadWithAI } from "@/lib/tarot/chooseAI";
import { getPlanStatus, quotaMessage, saveLines, toDrawnCards } from "@/lib/readings";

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

  // An toàn trước hết, trước cả AI: không trải bài khi có dấu hiệu khủng hoảng, và không tính vào hạn mức.
  if (isCrisis(question)) {
    return NextResponse.json({ crisis: true, lines: crisisLines() });
  }
  // Bệnh tật, giới tính thai nhi, sống chết: Nguyệt không trải bài, không tính lượt.
  const refused = refuseKind(question);
  if (refused) {
    return NextResponse.json({ refused: true, lines: refusalLines(refused) });
  }

  const { supabase, user } = await getUser();
  if (supabase && !user) {
    return NextResponse.json({ error: "Cậu cần ghi tên vào sổ khách (đăng nhập) trước đã." }, { status: 401 });
  }

  // chế độ demo (không có sổ khách) mở mọi cách trải để thử được cả Thập tự Celtic
  let plan: string = "year";
  if (supabase && user) {
    const status = await getPlanStatus(supabase, user.id);
    plan = status.plan;
    if (status.used >= status.limit) {
      return NextResponse.json({ error: "quota", message: quotaMessage(status) }, { status: 429 });
    }
  }

  const asked = parsed.data.spread;
  if (asked && !spreadAllowed(asked, plan)) {
    return SPREADS[asked].yearOnly
      ? NextResponse.json({ error: "locked", message: CELTIC_LOCKED }, { status: 403 })
      : NextResponse.json({ error: "Kiểu trải không hợp lệ" }, { status: 400 });
  }
  // Gọi AI sau khi đã qua kiểm tra khủng hoảng và hạn mức, để không tốn lượt gọi cho phiên sẽ bị chặn.
  const choice = asked ? { spread: asked, reason: null, by: "client" } : await chooseSpreadWithAI(question, { allowCeltic: plan === "year" });
  const spreadId = choice.spread;
  const spread = SPREADS[spreadId];
  // AI chỉ quyết định số lá qua cách trải; lá vẫn rút ở đây bằng crypto RNG.
  const draws = drawCards(spread.positions.length);
  const cards = toDrawnCards(draws, spread.positions);

  let readingId: string | null = null;
  const admin = supabase && user ? createAdminClient() : null;
  if (supabase && user && admin) {
    const { data, error } = await supabase
      .from("readings")
      .insert({ user_id: user.id, question, topic, spread: spreadId })
      .select("id")
      .single();
    if (error) {
      console.error("[reading] không tạo được phiên", error.message);
      return NextResponse.json({ error: "Không lưu được phiên đọc bài." }, { status: 500 });
    }
    const id: string = data.id;
    // Lá bài và lời thoại chỉ server được ghi (RLS chặn khách), nên dùng client secret key.
    const failed =
      (await admin.from("reading_cards").insert(draws.map((d, i) => ({ reading_id: id, position: i, card_id: d.cardId, reversed: d.reversed })))).error ??
      (await admin.from("messages").insert({ reading_id: id, role: "user", text: question })).error ??
      (await admin.from("reading_usage").insert({ user_id: user.id })).error;
    if (failed) {
      console.error("[reading] không lưu được lá bài", failed.message);
      await admin.from("readings").delete().eq("id", id);
      return NextResponse.json({ error: "Không lưu được phiên đọc bài." }, { status: 500 });
    }
    readingId = id;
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
    clarifiersLeft: clarifiersFor(spreadId),
  };

  // Lời đọc viết sau: Claude viết nghĩa từng lá theo đúng câu hỏi; lỗi hay chưa có khóa thì ghép câu từ dữ liệu.
  const writeLines = async () => {
    const sensitive = sensitiveKind(question);
    const ai = await writeReadingWithAI({ question, spread, draws, sensitive });
    // khách đã nghe Nguyệt nói vì sao trải như vậy (gợi ý bằng AI, hay tự chọn sau gợi ý): câu mở không đoán chủ đề
    const { lines, offerClarifier } = composeReading({ question, topic, spread, draws, sensitive, byAI: choice.by !== "keywords", ai });
    // Khách được gõ chữ giữa buổi (điểm dừng, "Khoan đã", "Hỏi Nguyệt thêm") khi lời đọc do AI viết.
    // Kịch bản theo từng lá lưu riêng một dòng để máy chủ dựng lại lời đã nói; khách không ghi được bảng messages.
    // Có sổ khách mà không có phiên để lưu kịch bản thì không trò chuyện được (máy chủ không dựng lại được lời đã nói).
    let talk = !!ai && (!supabase || !!readingId);
    if (admin && readingId) {
      // sổ giữ lời đọc mặc định (như khi khách bấm "Nói tiếp đi" ở mọi điểm dừng)
      const lineError = await saveLines(admin, readingId, defaultFlow(lines));
      if (lineError) console.error("[reading] không lưu được lời thoại", lineError.message);
      if (talk) {
        const { error } = await admin
          .from("messages")
          .insert({ reading_id: readingId, role: "nguyet", tag: "kich_ban", text: JSON.stringify(scriptOf(lines, draws.length)) });
        if (error) {
          console.error("[reading] không lưu được kịch bản", error.message);
          talk = false;
        }
      }
    }
    // không có chỗ dựng lại lời đã nói thì đọc một mạch: bỏ điểm dừng, lời nói tiếp nối liền vào
    return { lines: talk ? lines : defaultFlow(lines), offerClarifier, talk };
  };

  // Trả hai đợt trên cùng một kết nối (NDJSON): lá bài ngay để khách bắt đầu chọn, lời đọc khi Nguyệt viết xong.
  // Khách chọn lá trong lúc AI viết, nên gần như không phải chờ thêm.
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      ctrl.enqueue(enc.encode(JSON.stringify(head) + "\n"));
      try {
        ctrl.enqueue(enc.encode(JSON.stringify(await writeLines()) + "\n"));
      } catch (err) {
        console.error("[reading] không viết được lời đọc", err instanceof Error ? err.message : err);
        ctrl.enqueue(enc.encode(JSON.stringify({ error: "lines" }) + "\n"));
      }
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
