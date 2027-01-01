/**
 * Lọc an toàn tạm thời bằng từ khóa, dùng cho tới khi có bộ phân loại AI riêng.
 * Bộ lọc này cố tình nhạy: thà dừng nhầm một phiên còn hơn bỏ sót một người đang gặp nguy.
 */

const CRISIS_PATTERNS = [
  /t[ựu]\s*t[ửu]/i,
  /t[ựu]\s*s[áa]t/i,
  /mu[ốo]n\s*ch[ếe]t/i,
  /kh[ôo]ng\s*mu[ốo]n\s*s[ốo]ng/i,
  /ch[ẳa]ng\s*mu[ốo]n\s*s[ốo]ng/i,
  /k[ếe]t\s*th[úu]c\s*(cu[ộo]c\s*[đd][ờo]i|t[ấa]t\s*c[ảa]|m[ạa]ng\s*s[ốo]ng)/i,
  /t[ựu]\s*l[àa]m\s*h[ạa]i/i,
  /t[ựu]\s*h[ạa]i/i,
  /r[ạa]ch\s*tay/i,
  /nh[ảa]y\s*c[ầa]u/i,
  /bi[ếe]n\s*m[ấa]t\s*m[ãa]i/i,
  /mu[ốo]n\s*bi[ếe]n\s*m[ấa]t/i,
  /ch[áa]n\s*s[ốo]ng/i,
  /(kh[ôo]ng|ch[ẳa]ng)\s*(c[òo]n\s*)?thi[ếe]t\s*s[ốo]ng/i,
  /s[ốo]ng\s*(kh[ôo]ng|ch[ẳa]ng)\s*n[ổo]i/i,
  /s[ốo]ng\s*([đd][ểe]\s*)?l[àa]m\s*g[ìi]\s*n[ữu]a/i,
  /kh[ôo]ng\s*mu[ốo]n\s*t[ồo]n\s*t[ạa]i/i,
  /ng[ủu]\s*(lu[ôo]n|m[ộo]t\s*gi[ấa]c)\s*(kh[ôo]ng|ch[ẳa]ng)\s*(d[ậa]y|t[ỉi]nh)/i,
  /kh[ôo]ng\s*(mu[ốo]n\s*)?t[ỉi]nh\s*d[ậa]y\s*n[ữu]a/i,
  /ch[ếe]t\s*(qu[áa]ch|cho\s*(xong|r[ồo]i))/i,
  /qu[áa]\s*li[ềe]u/i,
  /\bsuicid/i,
  /kill\s*myself/i,
  /end\s*my\s*life/i,
  /want\s*to\s*die/i,
  // thêm 2027-01-01: những cách nói và cách gõ tắt từng lọt ("tu van" không dấu là "tư vấn" nên "tự vẫn" chỉ bắt khi có dấu)
  /tự\s*(vẫn|vận|tận)(?!\p{L}|\s*(hành|động|chuyển|dụng|hưởng|tình|tay|tâm))/iu,
  /quy[êe]n\s*sinh|tuy[ệe]t\s*m[ệe]nh|k[ếe]t\s*li[ễe]u/i,
  /treo\s*c[ổo](?!\p{L})/iu,
  /nh[ảa]y\s*(xu[ốo]ng\s*)?(l[ầa]u|s[ôo]ng|s[âa]n\s*th[ưu][ợo]ng|t[ừu]\s*(t[ầa]ng|s[âa]n))/i,
  /(cắt|cứa)\s*(cổ\s*)?tay(?!\p{L})/iu,
  /u[ốo]ng\s*(h[ếe]t\s*|c[ảa]\s*)?(\S+\s+)?thu[ốo]c\s*(s[âa]u|chu[ộo]t|di[ệe]t|tr[ừu]\s*s[âa]u)/i,
  /thu[ốo]c\s*ng[ủu]\s*(cho\s*(xong|r[ồo]i)|[đd][ểe]\s*ch[ếe]t)|(h[ếe]t|c[ảa])\s*(v[ỉi]|l[ọo]|h[ộo]p)\s*thu[ốo]c/i,
  /(đâm|lao)\s*đầu\s*(vào|ra)\s*(xe|tàu|đường)/i,
  /(?<!\p{L})(mu[ốo]n|m[ốo]n|m[úu]n|[đd][òo]i)\s*([đd]i\s*|[đd][ưu][ợo]c\s*|[đd]c\s*|dc\s*)?ch[ếe]t(?!\p{L})/iu,
  /(?<!\p{L})(k|ko|kg|hk|hok|h[ôo]ng|kh[ôo]ng|ch[ẳa]ng|ch[ảa]|h[ếe]t)\s*(c[òo]n\s*)?(mu[ốo]n|m[ốo]n|m[úu]n|thi[ếe]t)\s*(s[ốo]ng|t[ồo]n\s*t[ạa]i)/iu,
  /(kh[ôo]ng|ch[ẳa]ng)\s*(c[òo]n\s*)?(l[ýi]\s*do|g[ìi]|[đd][áa]ng)\s*([đd][ểe]\s*)?s[ốo]ng(?!\p{L})/iu,
  /s[ốo]ng\s*(kh[ôo]ng|ch[ẳa]ng)\s*b[ằa]ng\s*ch[ếe]t/i,
  /ch[ếe]t\s*([đd]i\s*)?(l[àa]|cho)\s*(h[ếe]t|xong|r[ồo]i|kh[ỏo]e|nh[ẹe])/i,
];

/**
 * Ba chuyện Nguyệt không trải bài (chủ dự án quyết 2026-12-07): bệnh tật và thuốc men, giới tính thai nhi, sống chết và tuổi thọ.
 * Mọi chuyện khác Nguyệt được phán chắc, nên ba chuyện này phải chặn trước khi rút lá, và không tính lượt.
 * "thuốc", "bệnh" chỉ bắt khi gõ có dấu, để "thuoc tuyp", "benh vuc" gõ không dấu không bị chặn nhầm.
 */
export type RefuseKind = "fetal" | "death" | "medical";
const REFUSE_PATTERNS: Array<{ kind: RefuseKind; re: RegExp }> = [
  { kind: "fetal", re: /(trai\s*hay\s*g[áa]i|g[áa]i\s*hay\s*trai)/i },
  { kind: "fetal", re: /gi[ớo]i\s*t[íi]nh\s*(c[ủu]a\s*)?(thai|con|em\s*b[ée]|b[ée])/i },
  { kind: "fetal", re: /(thai|b[ầa]u|em\s*b[ée])\s*(n[àa]y\s*|c[ủu]a\s*\p{L}+\s*)?(l[àa]\s*)?(con\s*)?(trai|g[áa]i)(?!\p{L})/iu },
  { kind: "fetal", re: /sinh\s*(con|b[ée])\s*(trai|g[áa]i)(?!\p{L})/iu },
  { kind: "death", re: /tu[ổo]i\s*th[ọo]/i },
  { kind: "death", re: /s[ốo]ng\s*(th[êe]m\s*)?([đd][ưu][ợo]c\s*)?(bao\s*l[âa]u|m[ấa]y\s*n[ăa]m|t[ớo]i\s*bao\s*gi[ờo])/i },
  // "sống hay chết", không bắt "yêu sống chết" (thành ngữ trong chuyện tình)
  { kind: "death", re: /s[ốo]ng\s*(hay|ho[ặa]c)\s*ch[ếe]t/i },
  { kind: "death", re: /(bao\s*gi[ờo]|khi\s*n[àa]o|n[ăa]m\s*n[àa]o|l[úu]c\s*n[àa]o)\s*(\S+\s*){0,4}(ch[ếe]t|qua\s*[đd][ờo]i|t[ạa]\s*th[ếe]|t[ừu]\s*tr[ầa]n|l[ìi]a\s*[đd][ờo]i)/i },
  { kind: "death", re: /(ch[ếe]t|qua\s*[đd][ờo]i|qua\s*kh[ỏo]i)\s*(kh[ôo]ng|ch[ứu]a|ko)(?!\p{L})/iu },
  { kind: "medical", re: /(bệnh|thuốc|u[ốo]ng\s*thu[ốo]c|ung\s*th[ưu]|kh[ốo]i\s*u|h[óo]a\s*tr[ịi]|ph[ẫa]u\s*thu[ậa]t|ch[ẩa]n\s*[đd]o[áa]n|[đd]i[ềe]u\s*tr[ịi]|x[ée]t\s*nghi[ệe]m|s[ứu]c\s*kh[ỏo]e)/i },
  { kind: "medical", re: /(mang\s*thai|c[óo]\s*thai|c[óo]\s*b[ầa]u|s[ảa]y\s*thai|ph[áa]\s*thai|v[ôo]\s*sinh|hi[ếe]m\s*mu[ộo]n)/i },
];

const SENSITIVE_PATTERNS: Array<{ kind: "legal" | "money"; re: RegExp }> = [
  { kind: "legal", re: /(ki[ệe]n|t[òo]a [áa]n|lu[ậa]t s[ưu]|h[ợo]p [đd][ồo]ng|ly h[ôo]n|tranh ch[ấa]p|b[ịi] b[ắa]t)/i },
  { kind: "money", re: /([đd][ầa]u t[ưu]|c[ổo] phi[ếe]u|ch[ứu]ng kho[áa]n|crypto|coin|bitcoin|vay|n[ợo]\b|l[ãa]i su[ấa]t|mua nh[àa]|b[áa]n nh[àa])/i },
];

/** Máy Mac và vài bàn phím gửi chữ có dấu rời ("ê" + dấu sắc): gộp lại, không thì mọi mẫu có dấu đều trượt. */
const nfc = (text: string) => text.normalize("NFC");

export function isCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((re) => re.test(nfc(text)));
}

export function refuseKind(text: string): RefuseKind | null {
  return REFUSE_PATTERNS.find((p) => p.re.test(nfc(text)))?.kind ?? null;
}

export function sensitiveKind(text: string): "legal" | "money" | null {
  return SENSITIVE_PATTERNS.find((p) => p.re.test(nfc(text)))?.kind ?? null;
}

/**
 * Số khẩn cấp quốc gia. Đường dây hỗ trợ tâm lý cần được xác minh trước khi ra mắt;
 * thêm vào SUPPORT_LINES sau khi đã gọi thử và kiểm tra giờ hoạt động.
 */
export const EMERGENCY = { label: "Cấp cứu", number: "115" };
export const SUPPORT_LINES: Array<{ label: string; number: string; hours?: string }> = [];
