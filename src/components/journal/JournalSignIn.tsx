"use client";
import { useState } from "react";
import { goToGoogle } from "@/lib/googleAuth";

/** Nút đăng nhập trên trang nhật ký: đưa khách qua Google rồi quay lại đúng trang họ đang mở. */
export function JournalSignIn({ next, label = "Ghi tên bằng Google" }: { next: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const signIn = async () => {
    setErr(null);
    setBusy(true);
    if (!(await goToGoogle(next).catch(() => false))) {
      setBusy(false);
      setErr("Chưa mở được trang ghi tên lúc này. Cậu thử lại nhé.");
    }
  };

  return (
    <>
      <button type="button" className="btn-pixel btn-gold" onClick={signIn} disabled={busy}>
        {busy ? "Đang mở trang ghi tên…" : label}
      </button>
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}
    </>
  );
}
