import { storageGet, storageSet } from "./storage";

const FROM = "nguyet_moi_tu";

/** Khách mở link mời (/?moi=…): nhớ mã tới lúc ghi tên, vì giữa chừng khách còn sang trang Google. */
export function keepInvite(code: string | null) {
  if (code && /^[0-9a-f]{12}$/.test(code)) storageSet(FROM, code);
}

/** Khách đã ghi tên: báo máy chủ khách tới từ link nào. Máy chủ tự xét có được tính không. Mạng lỗi thì lần mở trang sau gửi lại. */
export async function claimInvite() {
  const code = storageGet(FROM);
  if (!code) return;
  const r = await fetch("/api/invite", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
  if (r && r.status < 500 && r.status !== 401) storageSet(FROM, "");
}

const seenKey = (userId: string) => `nguyet_moi_${userId}`;
/** Khách đã thấy bảng mời khi được tặng bao nhiêu lượt; null là chưa thấy lần nào. */
export const inviteSeen = (userId: string) => {
  const v = storageGet(seenKey(userId));
  return v === null ? null : Number(v);
};
export const markInviteSeen = (userId: string, earned: number) => storageSet(seenKey(userId), String(earned));
