import { NextResponse } from "next/server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getUser } from "@/lib/supabase/server";
import { getPlanStatus } from "@/lib/readings";
import { MissingConfigError, vnHour } from "@/lib/config";
import { greeting } from "@/lib/tarot/greeting";
import { NAME_MAX, chosenName, cleanName } from "@/lib/callName";

/** Trạng thái người dùng + lời chào của Nguyệt khi bước vào nhà. */
export async function GET() {
  let auth;
  try {
    auth = await getUser();
  } catch (e) {
    if (!(e instanceof MissingConfigError)) throw e;
    // Lỗi cấu hình: ghi rõ vào log, trình duyệt chỉ nhận mã lỗi chung.
    console.error(e.message);
    return NextResponse.json({ error: "misconfigured" }, { status: 503 });
  }
  const { supabase, user } = auth;
  if (!supabase) {
    return NextResponse.json({ configured: false, user: null, name: null, askName: false, status: null, greeting: greeting({ hour: vnHour(), returning: false }) });
  }
  if (!user) {
    return NextResponse.json({ configured: true, user: null, name: null, askName: false, status: null, greeting: greeting({ hour: vnHour(), returning: false }) });
  }
  const chosen = chosenName(user);
  const askName = chosen === undefined;
  // chưa hỏi lần nào thì lấy tên trong tài khoản Google (chữ cuối) để điền sẵn vào ô, và xem khách đã từng trải bài chưa;
  // hỏi rồi thì không cần hai truy vấn này nữa
  const [status, first] = await Promise.all([
    // không đọc được số dư thì khách vẫn vào nhà như thường
    getPlanStatus(user).catch((e) => {
      console.error("[me]", e instanceof Error ? e.message : e);
      return null;
    }),
    askName
      ? Promise.all([
          supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
          supabase.from("readings").select("id").eq("user_id", user.id).limit(1),
        ])
      : null,
  ]);
  const name = (chosen ?? cleanName(first?.[0].data?.display_name?.split(" ").at(-1) ?? "")) || null;
  return NextResponse.json({
    configured: true,
    user: { id: user.id, email: user.email },
    name,
    askName,
    status,
    greeting: greeting({ name, hour: vnHour(), returning: !askName || !!first?.[1].data?.length, askName }),
  });
}

/** Tên gọi nằm trong phiên (getUser): đổi xong phải lấy phiên mới, không thì tới một giờ sau Nguyệt vẫn gọi tên cũ. */
async function renewSession(supabase: SupabaseClient) {
  const { error } = await supabase.auth.refreshSession();
  if (error) console.error("[tên gọi] không làm mới được phiên", error.message);
}

/** Khách chọn tên Nguyệt gọi mình (chuỗi rỗng: cứ gọi "cậu"). Lưu trong tài khoản, đăng nhập máy khác vẫn còn. */
const Body = z.object({ name: z.string().max(200).transform(cleanName).pipe(z.string().max(NAME_MAX)) });
export async function PATCH(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tên không hợp lệ" }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json({ error: "Cậu cần đăng nhập trước." }, { status: 401 });
  const { error } = await supabase.auth.updateUser({ data: { goi_la: parsed.data.name } });
  if (error) {
    console.error("[tên gọi] không lưu được", error.message);
    return NextResponse.json({ error: "Chưa lưu được tên." }, { status: 500 });
  }
  await renewSession(supabase);
  return NextResponse.json({ ok: true });
}

/**
 * "Xóa toàn bộ dữ liệu của tôi": mọi phiên (kèm lá bài, lời thoại), bộ nhớ, hồ sơ và tên gọi.
 * Giữ lại lịch sử thanh toán (kế toán), số dư, sổ trừ tiền (không có câu hỏi hay lá bài), gói cũ còn hạn và dấu đã dùng lượt thử.
 */
export async function DELETE() {
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json({ error: "Cậu cần đăng nhập trước." }, { status: 401 });

  // Client của khách: RLS chỉ cho xóa dữ liệu của chính mình.
  for (const [table, column] of [["readings", "user_id"], ["user_memory", "user_id"], ["profiles", "id"]] as const) {
    const { error } = await supabase.from(table).delete().eq(column, user.id);
    if (error) {
      console.error("[xóa dữ liệu]", table, error.message);
      return NextResponse.json({ error: "Chưa xóa xong. Cậu thử lại nhé, phần còn lại sẽ được xóa tiếp." }, { status: 500 });
    }
  }
  const { error } = await supabase.auth.updateUser({ data: { goi_la: null } });
  if (error) {
    console.error("[xóa dữ liệu] tên gọi", error.message);
    return NextResponse.json({ error: "Chưa xóa xong. Cậu thử lại nhé, phần còn lại sẽ được xóa tiếp." }, { status: 500 });
  }
  await renewSession(supabase);
  return NextResponse.json({ ok: true });
}
