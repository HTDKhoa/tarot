import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { TRIAL_COOKIE } from "@/lib/readings";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

const LOGIN = { error: "Cậu cần đăng nhập trước." };

/** Mã trong link mời của khách. */
export async function POST() {
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json(LOGIN, { status: 401 });
  const { data, error } = await createAdminClient().rpc("invite_code", { p_user: user.id });
  if (error) {
    console.error("[mời bạn] không lấy được mã", error.message);
    return NextResponse.json({ error: "Chưa lấy được link." }, { status: 500 });
  }
  return NextResponse.json({ code: data });
}

const Body = z.object({ code: z.string().regex(/^[0-9a-f]{12}$/) });

/**
 * Khách vừa ghi tên và tới từ link mời. Mọi điều kiện kiểm ở máy chủ (hàm SQL invite_claim). Luôn trả lời như nhau, không cho biết
 * mã có thật hay tài khoản có được tính hay không.
 */
export async function PUT(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Mã không hợp lệ" }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json(LOGIN, { status: 401 });
  // máy này đã xem thử bằng tài khoản khác: không phải người mới
  const device = (await cookies()).get(TRIAL_COOKIE)?.value;
  if (!device || device === user.id) {
    const { error } = await createAdminClient().rpc("invite_claim", { p_user: user.id, p_code: parsed.data.code });
    if (error) {
      console.error("[mời bạn] không ghi được", error.message);
      return NextResponse.json({ error: "Chưa ghi được." }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
