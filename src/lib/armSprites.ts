// Sinh bởi art/nguyet_v2/build_web.py từ docs/visual/nguyet-character-concept/hands/ (bộ tay mới của Nguyệt):
// 4 trạng thái (idle, left, center, right). ax, ay: điểm neo đầu ngón trong ảnh, tính bằng pixel sprite.
export type ArmOrientation = "idle" | "left" | "center" | "right";
export const ARM_LEN = 120;
export const ARM_SPRITES: Record<ArmOrientation, { src: string; w: number; h: number; ax: number; ay: number }> = {
  "idle": {
    "src": "/assets/table/arm_idle.png",
    "w": 120,
    "h": 120,
    "ax": 76.0,
    "ay": 93.0
  },
  "left": {
    "src": "/assets/table/arm_left.png",
    "w": 120,
    "h": 120,
    "ax": 32.0,
    "ay": 91.6
  },
  "center": {
    "src": "/assets/table/arm_center.png",
    "w": 120,
    "h": 120,
    "ax": 66.0,
    "ay": 99.0
  },
  "right": {
    "src": "/assets/table/arm_right.png",
    "w": 120,
    "h": 120,
    "ax": 91.0,
    "ay": 93.0
  }
};
