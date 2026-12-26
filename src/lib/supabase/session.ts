import { isSupabaseConfigured } from "@/lib/config";

/**
 * Chỉ gọi ở trình duyệt. Trình duyệt có đang giữ phiên ghi tên không (cookie của @supabase/ssr, JS đọc được)?
 * Không có thì chắc chắn là khách lạ, khỏi hỏi máy chủ. Có thì chưa chắc còn hạn: máy chủ vẫn là nơi quyết định.
 */
export const hasSession = () => /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/.test(document.cookie);

/** Có sổ khách mà trình duyệt không giữ phiên nào: khách lạ. */
export const isStranger = () => isSupabaseConfigured() && !hasSession();
