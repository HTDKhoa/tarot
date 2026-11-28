// Sinh bởi art/arm.py từ art/aseprite/nguyet_hand.aseprite: 4 trạng thái (idle, left, center, right).
// ax, ay: điểm neo đầu ngón (mép dưới viền ngón, tâm ngang) trong ảnh, tính bằng pixel sprite.
export type ArmOrientation = "idle" | "left" | "center" | "right";
export const ARM_LEN = 120;
export const ARM_SPRITES: Record<ArmOrientation, { src: string; w: number; h: number; ax: number; ay: number }> = {
  "idle": {
    "src": "/assets/table/arm_idle.png",
    "w": 120,
    "h": 120,
    "ax": 52.0,
    "ay": 84.0
  },
  "left": {
    "src": "/assets/table/arm_left.png",
    "w": 120,
    "h": 120,
    "ax": 53.5,
    "ay": 93.0
  },
  "center": {
    "src": "/assets/table/arm_center.png",
    "w": 120,
    "h": 120,
    "ax": 53.5,
    "ay": 89.0
  },
  "right": {
    "src": "/assets/table/arm_right.png",
    "w": 120,
    "h": 120,
    "ax": 56.5,
    "ay": 89.0
  }
};
