// Sinh bởi art/nguyet_v2/build_web.py (point_arm.py): cánh tay chỉ bài của Nguyệt trong cảnh, 1 px sprite = 1 px khung.
// ax, ay: đầu ngón trỏ trong ảnh. Cánh tay trượt dọc trục của nó qua miệng ống tay áo: đầu ngón ở hàng y (khung 640×360)
// thì x = pivotX - (y - pivotY) / den (den 0 = thẳng đứng). Chỉ vẽ phần từ clipY trở xuống; y không vượt maxY.
export type ArmDir = "left" | "center" | "right";
export const POINT_ARM: { w: number; h: number; ax: number; ay: number; pivotX: number; pivotY: number; clipY: number; maxY: number; dirs: Record<ArmDir, { src: string; den: number }> } = {
  "w": 78,
  "h": 107,
  "ax": 9,
  "ay": 106,
  "pivotX": 351,
  "pivotY": 240,
  "clipY": 236,
  "maxY": 341,
  "dirs": {
    "left": {
      "src": "/assets/characters/keeper_point_left.png",
      "den": 2
    },
    "center": {
      "src": "/assets/characters/keeper_point_center.png",
      "den": 4
    },
    "right": {
      "src": "/assets/characters/keeper_point_right.png",
      "den": 0
    }
  }
};
export function armTipX(dir: ArmDir, y: number) {
  const den = POINT_ARM.dirs[dir].den;
  return Math.round(POINT_ARM.pivotX - (den ? (y - POINT_ARM.pivotY) / den : 0));
}
