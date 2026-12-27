import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPayOSConfigured, newOrderCode, payos } from "@/lib/payos";
import { TOPUPS } from "@/lib/plans";
import { SITE_URL } from "@/lib/config";

const Body = z.object({ amount: z.literal([...TOPUPS]) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Không có mức nạp này. Cậu tải lại trang rồi chọn lại nhé." }, { status: 400 });
  const { supabase, user } = await getUser();
  if (!supabase || !user) return NextResponse.json({ error: "Cậu cần ghi tên (đăng nhập) trước khi nạp tiền." }, { status: 401 });
  if (!isPayOSConfigured()) return NextResponse.json({ error: "Lúc này chưa nhận thanh toán được. Cậu quay lại sau nhé." }, { status: 503 });
  const FAILED = "Chưa tạo được mã thanh toán, lỗi ở phía ta. Cậu bấm lại sau ít phút nhé.";

  const { amount } = parsed.data;
  const orderCode = newOrderCode();
  const origin = new URL(req.url).origin || SITE_URL;

  let link;
  try {
    link = await payos().paymentRequests.create({
      orderCode,
      amount,
      description: "NGUYET NAP TIEN", // tối đa 25 ký tự
      items: [{ name: "Nạp tiền", quantity: 1, price: amount }],
      returnUrl: `${origin}/thanh-toan?order=${orderCode}`,
      cancelUrl: `${origin}/thanh-toan?order=${orderCode}&huy=1`,
    });
  } catch (e) {
    // payOS lỗi hay không trả lời: báo khách bằng một câu dễ hiểu thay vì để lỗi 500 trần
    console.error("[payments/create] payOS không tạo được link", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: FAILED }, { status: 502 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("payments").insert({
    user_id: user.id,
    order_code: orderCode,
    plan: "nap",
    amount,
    checkout_url: link.checkoutUrl,
  });
  if (error) return NextResponse.json({ error: FAILED }, { status: 500 });
  return NextResponse.json({ checkoutUrl: link.checkoutUrl, orderCode });
}
