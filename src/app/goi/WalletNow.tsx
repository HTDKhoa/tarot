"use client";
import { useEffect, useState } from "react";
import type { WalletRow } from "@/app/api/wallet/route";
import type { Me } from "@/components/ui/TopBar";
import { OLD_PLANS, formatVnd } from "@/lib/plans";
import { sessionGet, sessionSet } from "@/lib/storage";
import { hasSession } from "@/lib/supabase/session";
import { TEA_PAID } from "./TeaSlip";

const KEY = "nguyet_so_du";
const day = (iso: string) => new Date(iso).toLocaleDateString("vi-VN");

/** Số dư và lịch sử của khách. Hỏi từ trình duyệt, và chỉ khi khách đã ghi tên, để trang này là trang dựng sẵn như các trang khác. */
export function WalletNow() {
  const [status, setStatus] = useState<Me["status"]>(null);
  const [rows, setRows] = useState<WalletRow[]>([]);
  useEffect(() => {
    if (!hasSession()) return;
    // lần trước mở trang đã biết số dư thì hiện ngay, khỏi đợi máy chủ rồi đẩy các mức nạp xuống
    const known = sessionGet(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (known) setStatus(JSON.parse(known));
    const load = () => {
      fetch("/api/me", { cache: "no-store" })
        .then((r) => r.json())
        .then((me: Me) => {
          setStatus(me.status ?? null);
          sessionSet(KEY, JSON.stringify(me.status ?? null));
        })
        .catch(() => {});
      fetch("/api/wallet", { cache: "no-store" })
        .then((r) => r.json())
        .then((j: { rows?: WalletRow[] }) => setRows(j.rows ?? []))
        .catch(() => {});
    };
    load();
    // tiền vừa về trong lúc bảng quét mã đang mở: số dư phía sau đổi theo
    window.addEventListener(TEA_PAID, load);
    return () => window.removeEventListener(TEA_PAID, load);
  }, []);
  if (!status) return null;
  return (
    <section className="pixel-frame plan-current">
      <p>
        Tiền trà của cậu còn <b>{formatVnd(status.balance)}</b>.
        {status.dev && " Tài khoản này đang ở chế độ phát triển: trải bài không giới hạn, không trừ tiền."}
        {status.trial && " Cậu còn một lượt xem thử."}
        {status.gifts > 0 && ` Cậu còn ${status.gifts} lượt ta tặng vì đã rủ bạn.`}
        {status.plan !== "free" &&
          ` ${OLD_PLANS[status.plan].name} của cậu còn dùng tới ${day(status.expiresAt!)}, tháng này còn ${Math.max(0, status.limit - status.used)} lượt. Hết lượt thì mới trừ vào tiền trà.`}
      </p>
      {rows.length > 0 && (
        <details>
          <summary>Lịch sử tiền trà</summary>
          <ul className="wallet-rows">
            {rows.map((r) => (
              <li key={r.id}>
                <span>{day(r.at)}</span>
                <span>{r.kind === "nap" ? "Gửi tiền trà" : r.refunded ? "Xem bài, đã trả lại tiền" : "Xem bài"}</span>
                <b>{r.amount > 0 ? `+${formatVnd(r.amount)}` : formatVnd(r.amount)}</b>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
