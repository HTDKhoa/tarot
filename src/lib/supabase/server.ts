import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL, supabaseMode } from "@/lib/config";

/** null = chế độ demo có chủ đích. Production thiếu cấu hình thì ném MissingConfigError. */
export async function createClient() {
  if (supabaseMode() === "demo") return null;
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Gọi từ Server Component thì không ghi được cookie; route handler sẽ làm mới phiên.
        }
      },
    },
  });
}

export interface AppUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

/**
 * Khách đang ghi tên. Kiểm chữ ký phiên ngay tại máy chủ bằng khóa công khai của Supabase (giữ sẵn trong bộ nhớ), không
 * gọi Supabase Auth mỗi lượt như auth.getUser(). Database cũng tin phiên theo đúng cách này (RLS), nên không nới gì thêm.
 * Đổi user_metadata xong phải refreshSession(): dữ liệu ở đây nằm trong phiên, không đọc lại từ máy chủ Auth.
 */
export async function getUser() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  const user: AppUser | null = c?.sub ? { id: c.sub, email: c.email, user_metadata: c.user_metadata } : null;
  return { supabase, user };
}
