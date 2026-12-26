/**
 * Cầu nối cánh tay chỉ bài giữa cảnh 3D và lớp DOM. Cánh tay là sprite trong cảnh (InteriorScene): ở góc mặt
 * Nguyệt là chính thân nàng ở dáng chỉ, ở góc mặt bàn thò xuống từ mép trên màn (TableArm tính chỗ, vẽ ở lớp DOM để nằm trên lá bài); lớp DOM (Arm.tsx) vẽ ánh sáng ở đầu
 * ngón và luồng bụi sáng tới lá. Không phải state React: đọc trong vòng rAF / useFrame, không gây render lại.
 */
export const armRig = {
  /** Tay nàng đang bận đặt bài (placeCards): tay chỉ bài chờ ngoài mép màn, không có hai bàn tay cùng lúc */
  busy: false,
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
  /** Số hàng khung máy hạ thêm ở góc mặt Nguyệt để bàn tay chỉ bài lộ trên hộp thoại (Keeper ghi, CameraRig dùng) */
  faceShift: 0,
  /** Lớp DOM muốn đầu ngón vươn tới toạ độ nào (pixel khung 640×360) ở góc mặt bàn. Ở góc mặt Nguyệt đích là chính lá ấy
   * trên khăn nghiêng (tableCards + tableSpace). */
  want: null as null | { x: number; y: number },
  /** Đầu ngón trỏ hiện tại theo pixel khung (cảnh 3D ghi mỗi khung khi đang chỉ bài), null khi tay đang đan. */
  tip: null as null | { x: number; y: number },
  /** Lá mà đầu ngón đang chạm ở góc mặt bàn (cảnh 3D ghi): lá chỉ lật khi ngón tay đã tới. */
  touch: null as number | null,
  /** Thẻ DOM của bàn tay ở góc mặt bàn và bóng của nó (Arm.tsx gắn, TableArm đặt chỗ mỗi khung) */
  hand: { arm: null as HTMLElement | null, shade: null as HTMLElement | null },
};
