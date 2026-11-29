/**
 * Vị trí hai khuỷu tay Nguyệt trên màn (px CSS) và cỡ một pixel khung (frame) ở mặt bàn, do CameraRig chiếu
 * từ cảnh 3D mỗi khung khi đang ở góc mặt bàn. Lớp DOM (TableView) đọc để vẽ cánh tay vươn đúng từ người nàng,
 * cùng thang với cơ thể nàng, tới lá đang chỉ. Không phải state React: đọc trong vòng rAF, không gây render lại.
 */
export const armRig = {
  ready: false,
  /** px CSS cho một pixel khung ở mặt bàn */
  px: 1,
  left: { x: 0, y: 0 },
  right: { x: 0, y: 0 },
  /** Đầu ngón tay chỉ bài theo toạ độ khung 640×360 (Arm.tsx tính ở góc mặt bàn), cảnh 3D đọc để vẽ cánh tay Nguyệt
   * cùng thang với thân nàng. Giữ giá trị cuối khi rời góc mặt bàn để ngẩng lên vẫn thấy tay ở đúng chỗ. */
  tip: null as null | { x: number; y: number; dir: "left" | "center" | "right" },
};
