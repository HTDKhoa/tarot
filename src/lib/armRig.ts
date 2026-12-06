import type { ArmDir } from "./armSprites";

/**
 * Cầu nối cánh tay chỉ bài giữa cảnh 3D và lớp DOM. Cánh tay là sprite trong cảnh (InteriorScene PointArm): ở góc mặt
 * Nguyệt neo ở miệng tay áo của nàng, ở góc mặt bàn thò xuống từ mép trên màn; lớp DOM (Arm.tsx) chỉ vẽ ánh sáng ở đầu
 * ngón và luồng bụi sáng tới lá. Không phải state React: đọc trong vòng rAF / useFrame, không gây render lại.
 */
export const armRig = {
  /** true khi đang ở góc mặt bàn và mốc chiếu bên dưới dùng được */
  ready: false,
  /** px CSS cho một pixel khung ở mặt bàn */
  px: 1,
  /** Mốc chiếu (px CSS) của điểm ELBOWS.left / ELBOWS.right trên mặt bàn, CameraRig cập nhật mỗi khung ở góc mặt bàn */
  left: { x: 0, y: 0 },
  right: { x: 0, y: 0 },
  /** Góc mặt Nguyệt lúc máy đứng yên: hàng khung nằm ở mép trên màn và px CSS cho một pixel khung (CameraRig ghi) */
  face: { top: 0, px: 1 },
  /** Hàng khung đang nằm ở mép trên màn (theo máy lúc này) và ở góc mặt bàn lúc máy đứng yên (CameraRig ghi mỗi khung) */
  viewTop: 0,
  tableTop: 0,
  /** Số hàng khung máy hạ thêm ở góc mặt Nguyệt để bàn tay chỉ bài lộ trên hộp thoại (PointArm ghi, CameraRig dùng) */
  faceShift: 0,
  /** Lớp DOM muốn tay chỉ hướng nào và vươn tới toạ độ nào (pixel khung 640×360) ở góc mặt bàn; giữ giá trị cuối khi
   * ngẩng lên nhìn Nguyệt để nàng vẫn chỉ về đúng phía lá đang đọc. */
  want: null as null | { dir: ArmDir; x: number; y: number },
  /** Đầu ngón trỏ hiện tại theo pixel khung (cảnh 3D ghi mỗi khung khi đang chỉ bài), null khi tay đang đan. */
  tip: null as null | { x: number; y: number; dir: ArmDir },
};
