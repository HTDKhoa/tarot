// Sinh bởi art/nguyet_v2/build_web.py (point_arm.py): cánh tay chỉ bài của Nguyệt trong cảnh, 1 px sprite = 1 px khung.
// Mỗi hướng có hai ảnh cùng cỡ w×h: src cho góc mặt Nguyệt, tableSrc cho góc mặt bàn (ống tay áo kéo thẳng tới mép trên).
// Góc mặt Nguyệt: góc trên trái ảnh đặt tại (sleeveX, sleeveY) của khung 640×360, sau thân nàng nên đầu ống tay áo tự
// khuất dưới áo choàng; ax, ay là đầu ngón trỏ trong ảnh; front (nếu có) là phần tay vẽ trước thân. Góc mặt bàn: tax, tay
// là đầu ngón trong tableSrc, đặt ở cột lớp DOM chọn (armRig.want.x), lộ tối đa reach hàng tính từ mép trên màn.
export type ArmDir = "left" | "center" | "right";
export const POINT_ARM: { w: number; h: number; sleeveX: number; sleeveY: number; clipY: number; dirs: Record<ArmDir, { src: string; tableSrc: string; ax: number; ay: number; sx: number; sy: number; tax: number; tay: number; reach: number; front?: string }> } = {
  "w": 104,
  "h": 96,
  "sleeveX": 314,
  "sleeveY": 212,
  "clipY": 94,
  "dirs": {
    "left": {
      "src": "/assets/characters/keeper_point_left.png",
      "tableSrc": "/assets/characters/keeper_table_left.png",
      "ax": 10,
      "ay": 82,
      "sx": 0,
      "sy": 0,
      "tax": 22,
      "tay": 90,
      "reach": 74
    },
    "center": {
      "src": "/assets/characters/keeper_point_center.png",
      "tableSrc": "/assets/characters/keeper_table_center.png",
      "ax": 46,
      "ay": 85,
      "sx": 0,
      "sy": 0,
      "tax": 52,
      "tay": 93,
      "reach": 76
    },
    "right": {
      "src": "/assets/characters/keeper_point_right.png",
      "tableSrc": "/assets/characters/keeper_table_right.png",
      "ax": 82,
      "ay": 83,
      "sx": 0,
      "sy": 0,
      "tax": 82,
      "tay": 90,
      "reach": 74,
      "front": "/assets/characters/keeper_point_right_front.png"
    }
  }
};
/** Cột đầu ngón của một hướng ở góc mặt Nguyệt (khung 640×360). */
export function armTipX(dir: ArmDir) {
  const d = POINT_ARM.dirs[dir];
  return POINT_ARM.sleeveX + d.ax - d.sx;
}
/** Hàng đầu ngón ở góc mặt Nguyệt. */
export function armFaceTipY(dir: ArmDir) {
  const d = POINT_ARM.dirs[dir];
  return POINT_ARM.sleeveY + d.ay - d.sy;
}
