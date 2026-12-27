"use client";
import { useEffect, useState } from "react";
import type { Me } from "@/components/ui/TopBar";
import { PLANS } from "@/lib/plans";
import { sessionGet, sessionSet } from "@/lib/storage";
import { hasSession } from "@/lib/supabase/session";

const KEY = "nguyet_goi";

/** Gói khách đang dùng. Hỏi từ trình duyệt, và chỉ khi khách đã ghi tên, để trang Gói là trang dựng sẵn như các trang khác. */
export function PlanNow() {
  const [status, setStatus] = useState<Me["status"]>(null);
  useEffect(() => {
    if (!hasSession()) return;
    // lần trước mở trang đã biết gói thì hiện ngay, khỏi đợi máy chủ rồi đẩy bảng gói xuống
    const known = sessionGet(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (known) setStatus(JSON.parse(known));
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((me: Me) => {
        setStatus(me.status ?? null);
        sessionSet(KEY, JSON.stringify(me.status ?? null));
      })
      .catch(() => {});
  }, []);
  if (status?.dev) return <p className="pixel-frame plan-current">Tài khoản này đang ở chế độ phát triển: trải bài không giới hạn, mở mọi cách trải.</p>;
  if (!status || status.plan === "free") return null;
  return (
    <p className="pixel-frame plan-current">
      Cậu đang dùng <b>{PLANS[status.plan].name}</b>, còn hạn tới {new Date(status.expiresAt!).toLocaleDateString("vi-VN")}. Mua thêm sẽ cộng dồn ngày.
    </p>
  );
}
