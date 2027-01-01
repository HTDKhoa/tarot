import { sessionGet, sessionSet } from "./storage";

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

const KEY = "nguyet_google";
const randomHex = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
const loadSupabase = () => import("@/lib/supabase/client").then((m) => m.createClient(), () => null);

/** Nonce chống phát lại: Google nhận bản băm SHA-256, Supabase nhận bản gốc và tự so. */
export async function makeNonce() {
  const raw = randomHex();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  return { raw, hashed: Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("") };
}

/**
 * Đưa khách sang trang Google rồi quay về `next`. Google trả thẳng về /auth/google của trang mình nên khách thấy "Tiếp tục tới
 * straycards.com"; đi qua Supabase thì Google hiện địa chỉ supabase.co. Địa chỉ ấy phải có trong Authorized redirect URIs của OAuth client.
 * Chưa có Client ID hay trình duyệt không cho nhớ tạm thì vẫn đi qua Supabase như cũ. Trả về false khi không mở được.
 */
export async function goToGoogle(next: string): Promise<boolean> {
  if (GOOGLE_CLIENT_ID) {
    const nonce = await makeNonce();
    const state = randomHex();
    const note = JSON.stringify({ nonce: nonce.raw, state, next });
    sessionSet(KEY, note);
    if (sessionGet(KEY) === note) {
      const q = new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: `${location.origin}/auth/google`,
        response_type: "id_token",
        scope: "openid email profile",
        nonce: nonce.hashed,
        state,
        prompt: "select_account",
      });
      location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
      return true;
    }
  }
  const supabase = await loadSupabase();
  if (!supabase) return false;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  return !error;
}

/** Ở /auth/google: đổi token Google vừa trả (nằm sau dấu # nên không tới máy chủ) lấy phiên đăng nhập. Trả về nơi cần tới. */
export async function finishGoogle(): Promise<string> {
  const failed = "/?loi=dang-nhap";
  const back = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, "", location.pathname);
  const note = sessionGet(KEY);
  sessionSet(KEY, "");
  const token = back.get("id_token");
  if (!token || !note) return failed;
  const { nonce, state, next } = JSON.parse(note) as { nonce: string; state: string; next: string };
  if (back.get("state") !== state) return failed;
  const supabase = await loadSupabase();
  if (!supabase) return failed;
  const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token, nonce });
  return error ? failed : next;
}
