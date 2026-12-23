import { POINT, type PointPose } from "./keeperArt";

const POSES = Object.keys(POINT) as PointPose[];

/** Ở góc mặt bàn cánh tay lộ tối đa chừng này hàng khung tính từ mép trên màn. */
export const ARM_REACH = 115;

/**
 * Nguyệt chỉ một lá bằng dáng nào: dáng có đầu ngón gần cột của lá nhất. `x` là cột của lá ở góc mặt Nguyệt (khung 640×360);
 * lá bên trái người xem thì là tay phải của nàng. Cả hai góc máy dùng chung kết quả này nên lia máy qua lại vẫn là bàn tay ấy.
 */
export function poseFor(x: number): PointPose {
  return POSES.reduce((best, p) => (Math.abs(POINT[p].x - x) < Math.abs(POINT[best].x - x) ? p : best), POSES[0]);
}
