// Sinh bởi art/nguyet_v2/build_web.py (point_arm.py): cánh tay chỉ bài của Nguyệt trong cảnh, 1 px sprite = 1 px khung.
// Mỗi hướng là nguyên ảnh cánh tay V2 (không cắt, không nối). ax, ay: đầu ngón trỏ trong ảnh; sx, sy: điểm neo (tâm ống
// tay áo ngay dưới vạt áo choàng). Góc mặt Nguyệt: điểm neo trùng miệng tay áo của nàng (sleeveX, sleeveY, khung 640×360),
// chỉ vẽ từ clipY trở xuống; front (nếu có) là phần cẳng tay vẽ trước thân nàng. Góc mặt bàn: nguyên cánh tay thò
// xuống từ mép trên màn, đầu ngón ở cùng cột armTipX.
export type ArmDir = "left" | "center" | "right";
export const POINT_ARM: { w: number; h: number; sleeveX: number; sleeveY: number; clipY: number; dirs: Record<ArmDir, { src: string; ax: number; ay: number; sx: number; sy: number; front?: string }> } = {
  "w": 104,
  "h": 108,
  "sleeveX": 355,
  "sleeveY": 236,
  "clipY": 233,
  "dirs": {
    "left": {
      "src": "/assets/characters/keeper_point_left.png",
      "ax": 18,
      "ay": 90,
      "sx": 62,
      "sy": 40
    },
    "center": {
      "src": "/assets/characters/keeper_point_center.png",
      "ax": 51,
      "ay": 103,
      "sx": 51,
      "sy": 43
    },
    "right": {
      "src": "/assets/characters/keeper_point_right.png",
      "ax": 83,
      "ay": 93,
      "sx": 35,
      "sy": 40,
      "front": "/assets/characters/keeper_point_right_front.png"
    }
  }
};
/** Cột đầu ngón của một hướng (khung 640×360): ở góc mặt Nguyệt khi neo ở miệng tay áo, góc mặt bàn giữ cùng cột. */
export function armTipX(dir: ArmDir) {
  const d = POINT_ARM.dirs[dir];
  return POINT_ARM.sleeveX + d.ax - d.sx;
}
/** Hàng đầu ngón ở góc mặt Nguyệt (neo ở miệng tay áo). */
export function armFaceTipY(dir: ArmDir) {
  const d = POINT_ARM.dirs[dir];
  return POINT_ARM.sleeveY + d.ay - d.sy;
}
