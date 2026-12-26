import { CAM_D, FRAME_H, FRAME_W, PX, depthScale, framePos } from "./pixel";

/** Không gian sau cánh cửa, theo khung dựng Blender (art/blender/canh/qua_cua.py): cm, gốc ở chân cửa, x sang phải, y lên, z về phía khách. */

export const FOREST_OVERSCAN = 1.12;
const INSIDE_OVERSCAN = 1.08;
/** Mép trái (bản lề), bề ngang và cạnh dưới của cánh cửa trong khung 640×360 (cắt từ house.png: art/nguyet_v2/tay_dat.py). */
const DOOR = { x: 309, w: 22, h: 39, bottom: 260 };
/** Ngay trước mặt lớp nhà. */
export const DOOR_Z = -1.398;
/** Cánh cửa cao 2 m. */
export const DOOR_H = 200;
export const DOOR_W = (DOOR.w * DOOR_H) / DOOR.h;
/** 1 cm trong phòng dài bao nhiêu đơn vị cảnh rừng. */
export const CM = (DOOR.h * PX * depthScale(DOOR_Z) * FOREST_OVERSCAN) / DOOR_H;
const [doorX, doorY] = framePos(DOOR.x + DOOR.w / 2, DOOR.bottom, DOOR_Z);
export const DOOR_AT: [number, number, number] = [doorX * FOREST_OVERSCAN, doorY * FOREST_OVERSCAN, DOOR_Z];

/** Mắt khách ở ghế: cao 138 cm, qua cửa 130 cm, cách Nguyệt 200 cm. Tranh trong nhà vẽ từ đúng chỗ này. */
export const EYE = { y: 138, z: -130 };
export const TO_KEEPER = 200;
/** Tiêu cự và hàng chân trời của tranh trong nhà (px khung). */
export const FOCAL = 500;
export const HORIZON = 88;

/** Khung nghỉ ở góc mặt Nguyệt (CameraRig của cảnh trong nhà). */
export const INSIDE_VIEW = { focus: [0, -0.25] as [number, number], portraitFocus: [0, -0.34] as [number, number], zoom: 1, portraitZoom: 0.74 };

/** Chiều cao nhìn thấy tại z = 0, chừa 6% lề cho thị sai. */
export const viewHeight = (aspect: number, zoom: number, frameW = FRAME_W * PX, frameH = FRAME_H * PX) => (Math.min(frameH, frameW / aspect) * 0.94) / zoom;
/** Góc nhìn dọc (độ) của máy đứng ở CAM_D. */
export const fovFor = (visH: number) => (2 * Math.atan(visH / 2 / CAM_D) * 180) / Math.PI;

/** Ống kính ở ghế khách: góc nhìn dọc (độ) và độ dời ống kính để thấy đúng khung nghỉ trong nhà mà mọi đường đứng vẫn đứng. */
export function seatLens(aspect: number, portrait: boolean) {
  const v = INSIDE_VIEW;
  const half = viewHeight(aspect, portrait ? v.portraitZoom : v.zoom) / 2 / (PX * INSIDE_OVERSCAN);
  const mid = FRAME_H / 2 - (portrait ? v.portraitFocus : v.focus)[1] / (PX * INSIDE_OVERSCAN);
  return { fov: (2 * Math.atan(half / FOCAL) * 180) / Math.PI, shift: (HORIZON - mid) / half };
}
