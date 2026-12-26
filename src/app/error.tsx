"use client";
import { useEffect } from "react";
import { PageLink } from "@/components/ui/PageLink";

/** Lỗi không lường trước (kể cả máy chủ thiếu cấu hình). Chi tiết chỉ ghi ở log máy chủ, không lộ ra trình duyệt. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="page-wrap">
      <main className="page-inner">
        <h1 className="title-pixel">Có trục trặc rồi</h1>
        <p className="page-lead">Lỗi ở phía ta, không phải do cậu. Cậu thử lại sau một lát nhé.</p>
        <p style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
          <button type="button" className="btn-pixel btn-gold" onClick={() => retry()}>
            Thử lại
          </button>
          <PageLink className="btn-pixel btn-ghost" href="/">
            Về trang chủ
          </PageLink>
        </p>
      </main>
    </div>
  );
}
