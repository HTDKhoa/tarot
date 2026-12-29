"use client";
import { useState, useSyncExternalStore } from "react";
import { TOPUP_MAX, TOPUP_MIN, formatVnd, isTopup } from "@/lib/plans";
import { hasSession } from "@/lib/supabase/session";

const never = () => () => {};

export function BuyButton({ amount }: { amount: number }) {
  // trang dựng sẵn chưa biết khách là ai; máy chủ kiểm lại khi tạo đơn
  const loggedIn = useSyncExternalStore(never, hasSession, () => false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const buy = async () => {
    setErr(null);
    if (!loggedIn) {
      // thư viện Supabase chỉ tải khi khách bấm ghi tên, như ở trang chủ
      const supabase = await import("@/lib/supabase/client").then((m) => m.createClient(), () => null);
      if (!supabase) return setErr("Lúc này chưa ghi tên được nên chưa gửi được tiền trà. Cậu quay lại sau nhé.");
      await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback?next=/goi` } });
      return;
    }
    if (!isTopup(amount)) return setErr(`Cậu gửi từ ${formatVnd(TOPUP_MIN)} tới ${formatVnd(TOPUP_MAX)} nhé.`);
    setBusy(true);
    // lỗi mạng và lỗi máy chủ đều thành một câu khách hiểu được, không lộ lỗi kỹ thuật (tiếng Anh) ra màn hình
    let r: Response;
    try {
      r = await fetch("/api/payments/create", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ amount }) });
    } catch {
      setErr("Chưa kết nối được. Cậu kiểm tra mạng rồi bấm lại nhé.");
      return setBusy(false);
    }
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.checkoutUrl) {
      location.href = j.checkoutUrl;
      return;
    }
    setErr(typeof j.error === "string" ? j.error : "Chưa tạo được mã thanh toán, lỗi ở phía ta. Cậu bấm lại sau ít phút nhé.");
    setBusy(false);
  };
  return (
    <div>
      <button className="btn-pixel btn-gold btn-block" onClick={buy} disabled={busy}>
        {busy ? "Đợi ta một chút…" : loggedIn ? "Gửi Nguyệt" : "Ghi tên để gửi"}
      </button>
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}
    </div>
  );
}
