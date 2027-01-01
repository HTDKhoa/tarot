"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Ghi tên bằng Google ngay trên trang (Google Identity Services), không chuyển khách sang trang Supabase:
 * Google trả một ID token tại chỗ, trang đưa token đó cho Supabase (`signInWithIdToken`) để mở phiên như cũ.
 * Khách không rời ngôi nhà, không thấy tên miền supabase.co, và không phụ thuộc danh sách địa chỉ quay về.
 *
 * Nút là nút của chính Google (theo quy định thương hiệu của Google), sắc tối cho hợp đêm. Thư viện Google không tải
 * được, chưa có Client ID hay Google từ chối nguồn trang thì hiện nút "Ghi tên" cũ (chuyển trang qua Supabase).
 */

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const GSI_SRC = "https://accounts.google.com/gsi/client";

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential?: string }) => void; nonce?: string; ux_mode?: "popup"; use_fedcm_for_button?: boolean }): void;
  renderButton(el: HTMLElement, o: Record<string, string | number>): void;
}
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

let loading: Promise<GoogleId | null> | null = null;
/** Tải thư viện Google một lần cho cả trang; quá 6 giây hay lỗi thì coi như không có. */
function loadGoogle(): Promise<GoogleId | null> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  loading ??= new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = GSI_SRC;
    s.async = true;
    const timer = setTimeout(() => resolve(null), 6000);
    s.onload = () => {
      clearTimeout(timer);
      resolve(window.google?.accounts?.id ?? null);
    };
    s.onerror = () => {
      clearTimeout(timer);
      loading = null;
      resolve(null);
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** Nonce chống phát lại: Google nhận bản băm SHA-256, Supabase nhận bản gốc và tự so. */
async function makeNonce() {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return { raw, hashed: Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("") };
}

const noopSubscribe = () => () => {};
const serverFalse = () => false;

/** Trình duyệt trong app (Facebook, Instagram, Zalo, TikTok, WebView Android…) thường chặn popup/FedCM của Google. */
function isInAppBrowser() {
  if (typeof navigator === "undefined") return false;
  return /FBAN|FBAV|Instagram|Zalo|Line\/|TikTok|BytedanceWebview|musical_ly|MicroMessenger|\bwv\b/i.test(navigator.userAgent);
}

/**
 * Google từ chối đăng nhập trong các app ấy (403 disallowed_useragent, từ 2021): mời khách sang trình duyệt trước, nhưng
 * vẫn để nút ghi tên tại chỗ vì có app mở link bằng trình duyệt thật thì Google cho vào. Android mở bằng `intent:`, iPhone (iOS 17 trở lên) bằng `x-safari-https:`; app nào không nhận thì bấm
 * không có gì xảy ra, nên luôn kèm lời chỉ cách tự mở và nút chép link.
 */
function browserLink() {
  const scheme = location.protocol.slice(0, -1);
  return /Android/i.test(navigator.userAgent)
    ? `intent://${location.host}/#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`
    : `x-safari-${scheme}://${location.host}/`;
}

function LeaveApp({ onTry }: { onTry?: () => void }) {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const copy = () => {
    const done = navigator.clipboard?.writeText(`${location.origin}/`);
    if (!done) return setCopied("no");
    done.then(() => setCopied("yes"), () => setCopied("no"));
  };
  return (
    <div className="leave-app">
      <p>Trong app này Google hay chặn đăng nhập. Cậu mở bằng trình duyệt cho chắc, nút không chạy thì bấm dấu ba chấm ở góc màn hình.</p>
      <a className="btn-pixel btn-gold" href={browserLink()}>
        Mở bằng trình duyệt
      </a>
      {onTry && (
        <button type="button" className="btn-pixel btn-ghost" onClick={onTry}>
          Ghi tên ở đây
        </button>
      )}
      <button type="button" className="gsi-alt" onClick={copy}>
        {copied === "yes" ? "Đã chép link" : "Chép link"}
      </button>
      <span role="status" className={copied === "no" ? "leave-app-note" : "sr-only"}>
        {copied === "no" ? `Chưa chép được. Cậu mở trình duyệt rồi gõ ${location.host} nhé.` : copied ? "Đã chép link" : ""}
      </span>
    </div>
  );
}

export function GoogleSignIn({
  onSignedIn,
  onError,
  onFallback,
  fallback,
}: {
  /** phiên đã mở (cookie Supabase đã ghi) */
  onSignedIn: () => void;
  /** Google hay Supabase từ chối: người trong nhà nói rõ và mời thử lại */
  onError: () => void;
  /** lối thoát tay chuyển sang Supabase OAuth khi iframe Google bị chặn im lặng */
  onFallback?: () => void;
  /** nút cũ (chuyển trang qua Supabase) khi không dùng được nút Google */
  fallback: React.ReactNode;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const inApp = useSyncExternalStore(noopSubscribe, isInAppBrowser, serverFalse);
  const [state, setState] = useState<"loading" | "ready" | "busy" | "fallback">(CLIENT_ID ? "loading" : "fallback");

  useEffect(() => {
    if (!CLIENT_ID || inApp) return;
    let alive = true;
    (async () => {
      // thư viện Supabase (~67 KB gzip) tải cùng lúc với nút Google, chỉ khi khách được mời ghi tên
      const [gid, nonce, sb] = await Promise.all([loadGoogle(), makeNonce(), import("@/lib/supabase/client").catch(() => null)]);
      if (!alive) return;
      if (!gid || !slot.current) return setState("fallback");
      gid.initialize({
        client_id: CLIENT_ID,
        nonce: nonce.hashed,
        ux_mode: "popup",
        use_fedcm_for_button: true,
        callback: async ({ credential }) => {
          const supabase = sb?.createClient();
          if (!credential || !supabase) return onError();
          setState("busy");
          const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: credential, nonce: nonce.raw });
          if (!alive) return;
          if (error) {
            setState("ready");
            return onError();
          }
          onSignedIn();
        },
      });
      gid.renderButton(slot.current, {
        type: "standard",
        theme: "filled_black",
        size: "large",
        text: "signin_with",
        shape: "rectangular",
        logo_alignment: "left",
        locale: "vi",
        width: 260,
      });
      setState("ready");
    })();
    return () => {
      alive = false;
    };
    // chỉ dựng nút một lần cho mỗi lần hiện; hai hàm gọi lại đọc trạng thái mới nhất qua closure của lần dựng ấy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (inApp) return <LeaveApp onTry={onFallback} />;
  if (state === "fallback") return fallback;
  return (
    <div className="gsi-slot" aria-busy={state !== "ready"}>
      <div ref={slot} hidden={state === "busy"} />
      {state === "loading" && <span className="hint">Đợi chút nhé…</span>}
      {state === "busy" && <span className="hint">Đang ghi tên cậu…</span>}
      {state === "ready" && onFallback && (
        <button type="button" className="gsi-alt" onClick={onFallback}>
          Không bấm được? Ghi tên cách khác
        </button>
      )}
    </div>
  );
}
