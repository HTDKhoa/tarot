"use client";
import { useEffect, useState } from "react";
import type { Me } from "@/components/ui/TopBar";
import { PLANS } from "@/lib/plans";
import { hasSession } from "@/lib/supabase/session";

/** Gói khách đang dùng. Hỏi từ trình duyệt, và chỉ khi khách đã ghi tên, để trang Gói là trang dựng sẵn như các trang khác. */
export function PlanNow() {
  const [status, setStatus] = useState<Me["status"]>(null);
  useEffect(() => {
    if (!hasSession()) return;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((me: Me) => setStatus(me.status ?? null))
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
