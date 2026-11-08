// Sinh bởi art/arm.py: cánh tay Nguyệt vẽ sẵn cho từng góc (độ, theo chiều kim đồng hồ như CSS rotate).
// ax, ay: đầu ngón trỏ (mép dưới viền ngón, giữa trục) trong ảnh, tính bằng pixel sprite.
export const ARM_LEN = 760;
export const ARM_SPRITES: Record<string, { src: string; w: number; h: number; ax: number; ay: number }> = {
  "-30": {
    "src": "/assets/table/arm_m30.png",
    "w": 436,
    "h": 691,
    "ax": 404.29,
    "ay": 676.21
  },
  "-15": {
    "src": "/assets/table/arm_m15.png",
    "w": 259,
    "h": 751,
    "ax": 223.86,
    "ay": 743.46
  },
  "0": {
    "src": "/assets/table/arm_0.png",
    "w": 64,
    "h": 760,
    "ax": 28,
    "ay": 760
  },
  "15": {
    "src": "/assets/table/arm_p15.png",
    "w": 259,
    "h": 751,
    "ax": 27.16,
    "ay": 741.39
  },
  "30": {
    "src": "/assets/table/arm_p30.png",
    "w": 436,
    "h": 691,
    "ax": 24.29,
    "ay": 672.21
  }
};
