import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { crisisLines, refusalLines } from "@/lib/tarot/reader";
import { isCrisis, refuseKind } from "@/lib/safety";
import { chooseSpreadWithAI } from "@/lib/tarot/chooseAI";
import { getPlanStatus, quotaMessage } from "@/lib/readings";
import { tooFast } from "@/lib/tooFast";

const Body = z.object({
  question: z.string().trim().min(3, "Câu hỏi hơi ngắn quá").max(500, "Câu hỏi dài quá 500 ký tự"),
});

/**
 * Nguyệt gợi ý cách trải cho câu hỏi, trước khi rút lá: khách đồng ý hay tự chọn cách khác rồi mới gọi /api/reading.
 * Không rút lá, không trừ lượt, không lưu gì. Vẫn chặn đúng như lúc rút lá (khủng hoảng, chưa ghi tên, hết lượt) để
 * khách không đi qua bước chọn rồi mới bị dừng. `plan` cho giao diện biết có khoá Thập tự Celtic hay không.
 */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const { question } = parsed.data;

  // An toàn trước hết, trước cả AI: không trải bài khi có dấu hiệu khủng hoảng.
  if (isCrisis(question)) {
    return NextResponse.json({ crisis: true, lines: crisisLines() });
  }
  // Bệnh tật, giới tính thai nhi, sống chết: Nguyệt không trải bài, nói lý do ngay ở bước gợi ý.
  const refused = refuseKind(question);
  if (refused) {
    return NextResponse.json({ refused: true, lines: refusalLines(refused) });
  }

  const { supabase, user } = await getUser();
  if (supabase && !user) {
    return NextResponse.json({ error: "Cậu cần ghi tên (đăng nhập) trước đã." }, { status: 401 });
  }
  // chế độ demo (không có sổ khách) mở mọi cách trải để thử được cả Thập tự Celtic
  let plan: string = "year";
  if (supabase && user) {
    const wait = await tooFast(user.id);
    if (wait) return wait;
    const status = await getPlanStatus(supabase, user);
    plan = status.plan;
    if (status.used >= status.limit) {
      return NextResponse.json({ error: "quota", message: quotaMessage(status) }, { status: 429 });
    }
  }

  const choice = await chooseSpreadWithAI(question, { allowCeltic: plan === "year" });
  return NextResponse.json({ spread: choice.spread, reason: choice.reason, by: choice.by, ask: choice.ask, plan });
}
