/**
 * Bước qua cửa: từ lúc cửa hé, khoảng trống trong khung cửa là một ô nhìn vào căn phòng thật (ảnh tĩnh `qua_cua_*`, chụp từ chính
 * cảnh trong nhà lúc máy còn lùi ARRIVE_FROM; đổi tranh hay khung trong nhà thì phải chụp lại). Máy đi tiếp thì khung cửa lớn dần cho tới khi căn phòng tràn kín màn; lúc ấy cảnh 3D mới đổi ở bên dưới, và ảnh
 * tan đi trên đúng khung hình ấy. Không có lớp màu nào phủ màn, nên khách thấy một cú máy liền.
 *
 * DoorwayRig (ForestScene) đo khung cửa mỗi khung hình, CameraRig đọc `since` để căn phòng thật tiến cùng nhịp với ảnh.
 */

/** Ảnh tĩnh của căn phòng cho màn ngang và màn dọc. */
export const ROOM_STILL = { ngang: "/assets/interior/qua_cua_ngang.webp", doc: "/assets/interior/qua_cua_doc.webp" };

/** Cánh cửa nằm ở độ sâu nào trong cảnh rừng (ngay trước lớp nhà). */
export const DOOR_Z = -1.38;
/** Còn cách cửa chừng này thì khung cửa đã rộng hơn cả màn, máy coi như lọt qua. */
export const DOOR_NEAR = 0.27;
/** Đi từ chỗ đứng tới khi lọt qua khung cửa (giây). */
export const DOOR_WALK = 3;
/** Vào tới nơi, máy còn lùi hơn khung nghỉ chừng này (thang dolly: 1 = 4.6 đơn vị) rồi tiến nốt, mỗi giây bớt theo exp(-ARRIVE_RATE). */
export const ARRIVE_FROM = -0.1;
const ARRIVE_RATE = 1.3;
/** Ảnh tan đi trên cảnh thật. */
const MELT_MS = 420;
/** Căn phòng nằm sâu sau cửa chừng nào: càng nhỏ thì lúc nhìn từ ngoài phòng càng bé. */
const ROOM_DEPTH = 2.4;

export const doorway = {
  /** thẻ DOM của ô cửa (components/ui/Doorway.tsx) */
  el: null as HTMLElement | null,
  /** đã đi được bao lâu (giây), CameraRig ghi */
  t: 0,
  /** lúc căn phòng vừa tràn kín màn (performance.now), null khi không đi qua cửa */
  since: null as number | null,
};

let through: ((ok: boolean) => void) | null = null;

/** Chờ máy đi lọt qua cửa. false: không có cảnh 3D để đi (ảnh tĩnh), người gọi tự mờ đen. */
export function walkThrough() {
  doorway.t = 0;
  doorway.since = null;
  return new Promise<boolean>((done) => {
    const still = setTimeout(() => doorway.t === 0 && through?.(false), 900);
    const late = setTimeout(() => through?.(true), 9000);
    through = (ok) => {
      through = null;
      clearTimeout(still);
      clearTimeout(late);
      if (ok) fill();
      done(ok);
    };
  });
}

/** Máy đã lọt qua cửa (CameraRig gọi). */
export const passedDoor = () => through?.(true);

/** Độ lùi của máy ở cảnh trong nhà, tính từ đồng hồ chung với ảnh. */
export const arriveDolly = () => (doorway.since === null ? 0 : ARRIVE_FROM * Math.exp((-ARRIVE_RATE * (performance.now() - doorway.since)) / 1000));

/** Đặt ô cửa theo khung hình này: cạnh ô (px CSS), máy còn cách chỗ lọt qua bao xa (đơn vị cảnh), và ánh đèn còn chói bao nhiêu (1 lúc cửa vừa hé, 0 khi mắt đã quen). */
export function showDoorway(box: { left: number; top: number; right: number; bottom: number }, w: number, h: number, ahead: number, glow: number) {
  const el = doorway.el;
  if (!el) return;
  const [wall, hole] = el.children as unknown as HTMLElement[];
  const [room, light, jamb] = hole.children as unknown as HTMLElement[];
  const [top, right, bottom, left] = [box.top, w - box.right, h - box.bottom, box.left].map((v) => Math.max(0, v));
  const inset = [top, right, bottom, left].map((v) => `${v.toFixed(1)}px`).join(" ");
  // phòng không được nhỏ hơn hẳn ô cửa, kẻo lộ mép tranh; phần hụt còn lại chìm trong bóng ở mép (jamb)
  const cover = Math.max(1 - (2 * top) / h, 1 - (2 * bottom) / h, 1 - (2 * left) / w, 1 - (2 * right) / w);
  const scale = Math.max(ROOM_DEPTH / (ROOM_DEPTH + ahead), cover * 0.9);
  el.style.visibility = "visible";
  // mắt quen dần với ánh trong phòng thì vách ngoài tối lại, khung cửa thành cái bóng ôm lấy căn phòng
  wall.style.opacity = (1 - glow).toFixed(3);
  hole.style.clipPath = `inset(${inset})`;
  room.style.transform = `scale(${scale.toFixed(4)})`;
  light.style.opacity = (glow * 0.9).toFixed(3);
  jamb.style.transform = `scale(${scale.toFixed(4)})`;
  jamb.style.opacity = Math.min(1, (1 - scale) * 12).toFixed(3);
}

/** Căn phòng tràn kín màn. Từ đây ảnh tự tiến nốt bằng hoạt ảnh của trình duyệt, nên cảnh 3D có khựng lúc dựng thì hình vẫn đi. */
function fill() {
  const el = doorway.el;
  doorway.since = performance.now();
  if (!el) return;
  const hole = el.children[1] as HTMLElement;
  const [room, light, jamb] = hole.children as unknown as HTMLElement[];
  el.style.visibility = "visible";
  hole.style.clipPath = "none";
  light.style.opacity = jamb.style.opacity = "0";
  room.style.transform = "none";
  const far = 7 - ARRIVE_FROM * 4.6;
  const steps = Array.from({ length: 25 }, (_, i) => far / (7 - ARRIVE_FROM * 4.6 * Math.exp((-ARRIVE_RATE * i) / 6)));
  room.animate(steps.map((s) => ({ transform: `scale(${s.toFixed(5)})` })), { duration: 4000, fill: "forwards" });
}

/** Cảnh thật đã vẽ xong bên dưới: ảnh tan đi. */
export async function meltDoorway() {
  await doorway.el?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MELT_MS, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {});
}
