import type { EmotionTag } from "./types";

/** Màu và độ sáng của mắt trăng khuyết + mặt dây chuyền theo cảm xúc. Cảnh 3D và ô chân dung dùng chung. */
export const EYE_GLOW: Record<EmotionTag, { color: string; strength: number }> = {
  greet: { color: "#ffe6a0", strength: 2.6 },
  neutral: { color: "#ffffff", strength: 2.0 },
  think: { color: "#d9e4ff", strength: 1.7 },
  shuffle: { color: "#ffffff", strength: 2.2 },
  reveal: { color: "#fff2c4", strength: 3.4 },
  warm: { color: "#ffd27a", strength: 2.8 },
  tease: { color: "#ffe9b0", strength: 2.2 },
  // three.js không đọc được biến CSS nên giữ mã màu; trùng moonlit-blue (Xanh Trăng) trong DESIGN.md
  concern: { color: "#9ec3ff", strength: 1.8 },
  surprise: { color: "#ffffff", strength: 4.0 },
  solemn: { color: "#b9b4ff", strength: 1.5 },
  gentle: { color: "#ffd9a8", strength: 1.6 },
  farewell: { color: "#ffe6a0", strength: 2.4 },
};

/**
 * Mặt Nguyệt khi đã nói xong một câu, theo tag của câu (sáu biểu cảm của nhóm vẽ, art/nguyet_v2/build_web.py và
 * face_small.py). null: giữ mặt cười chính (cũng là mặt lúc đang nói, vì chỉ mặt này có khung miệng mấp máy).
 * Ô chân dung và Nguyệt trong cảnh 3D dùng chung.
 */
export const FACE_EXPRESSION: Record<EmotionTag, string | null> = {
  greet: null,
  neutral: null,
  farewell: null,
  warm: "02",
  reveal: "02",
  think: "03",
  shuffle: "03",
  surprise: "04",
  tease: "05",
  concern: "06",
  gentle: "06",
  solemn: "01",
};
