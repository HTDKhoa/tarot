// Sinh bởi art/arm.py: cánh tay Nguyệt vẽ sẵn cho từng góc (độ, theo chiều kim đồng hồ như CSS rotate).
// ax, ay: đầu ngón trỏ (mép dưới viền ngón, giữa trục) trong ảnh, tính bằng pixel sprite.
export const ARM_LEN = 600;
export const ARM_SPRITES: Record<string, { src: string; w: number; h: number; ax: number; ay: number }> = {
  "-30": {
    "src": "/assets/table/arm_m30.png",
    "w": 342,
    "h": 544,
    "ax": 320.88,
    "ay": 531.68
  },
  "-15": {
    "src": "/assets/table/arm_m15.png",
    "w": 202,
    "h": 592,
    "ax": 178.52,
    "ay": 585.78
  },
  "0": {
    "src": "/assets/table/arm_0.png",
    "w": 48,
    "h": 600,
    "ax": 24,
    "ay": 600
  },
  "15": {
    "src": "/assets/table/arm_p15.png",
    "w": 202,
    "h": 592,
    "ax": 23.23,
    "ay": 585.78
  },
  "30": {
    "src": "/assets/table/arm_p30.png",
    "w": 342,
    "h": 544,
    "ax": 20.88,
    "ay": 531.68
  }
};
