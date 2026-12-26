/**
 * Bước qua cửa: máy đi thật từ lối mòn, qua khung cửa, tới ghế khách. Sau cánh cửa là căn phòng dựng bằng chính tranh trong nhà, mỗi
 * lớp đặt đúng quãng xa của nó (DoorRoom), nên đứng ngoài hiên thì Nguyệt nhỏ ở cuối phòng, tới ghế thì khớp khung nghỉ trong nhà.
 * Tới nơi, ảnh tĩnh của khung nghỉ hiện lên che lúc cảnh trong nhà thay vào bên dưới rồi tan đi. Không có lớp màu nào phủ màn.
 */

/** Ảnh tĩnh của khung nghỉ trong nhà cho màn ngang và màn dọc, chụp từ cảnh thật; đổi tranh hay khung trong nhà thì chụp lại. */
export const ROOM_STILL = { ngang: "/assets/interior/qua_cua_ngang.webp", doc: "/assets/interior/qua_cua_doc.webp" };

/** Đi từ chỗ đứng tới ghế khách (giây). */
export const DOOR_WALK = 6.6;
/** Cửa bắt đầu mở và mở hẳn lúc nào kể từ khi khách bước đi (giây): xong trước khi máy lọt qua khung cửa. */
export const DOOR_OPEN = [1.2, 2.9] as const;
/**
 * Kịch bản ánh sáng của cú máy (giây). Đèn hiên chập chờn rồi tắt, cửa mở vào bóng tối: chỉ có trăng, bóng Nguyệt và đôi mắt Bấc. Khách qua
 * ngưỡng cửa thì nến tự bắt lửa từng ngọn, sáng tới đâu phòng hiện tới đó; tới ghế thì hoạ tiết khăn sáng lướt qua và nàng mở mắt.
 */
export const CUES = { lampOut: 1.05, owlEyes: 2.7, owlBlink: 3.45, candles: [3.7, 4.15, 4.6, 4.95], candleSpread: 1.2, cloth: [5.2, 6.4], keeperEyes: 5.95 } as const;
/** Ảnh tĩnh hiện lên trên khung cuối, rồi tan đi trên cảnh thật. */
const COVER_MS = 160;
const MELT_MS = 420;

export const doorway = {
  /** thẻ DOM của ảnh tĩnh (components/ui/Doorway.tsx) */
  el: null as HTMLElement | null,
  /** đã đi được bao lâu (giây), CameraRig ghi */
  t: 0,
  /** tranh căn phòng sau cửa đã nạp xong (DoorRoom); chưa xong thì máy chờ trước lúc cửa hé */
  ready: false,
  /** lúc vừa tới ghế (performance.now), null khi không đi qua cửa */
  since: null as number | null,
};

let through: ((ok: boolean) => void) | null = null;

/** Chờ máy đi tới ghế. false: không có cảnh 3D để đi (ảnh tĩnh), người gọi tự mờ đen. */
export function walkThrough() {
  doorway.t = 0;
  doorway.since = null;
  return new Promise<boolean>((done) => {
    const still = setTimeout(() => doorway.t === 0 && through?.(false), 900);
    const late = setTimeout(() => through?.(true), 10000);
    through = (ok) => {
      through = null;
      clearTimeout(still);
      clearTimeout(late);
      if (!ok) return done(false);
      doorway.since = performance.now();
      void fadeStill(0, 1, COVER_MS).then(() => done(true));
    };
  });
}

/** Máy đã tới ghế khách (CameraRig gọi). */
export const passedDoor = () => through?.(true);

async function fadeStill(from: number, to: number, ms: number) {
  const el = doorway.el;
  if (!el) return;
  el.style.visibility = "visible";
  await el.animate([{ opacity: from }, { opacity: to }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {});
}

/** Cảnh thật đã vẽ xong bên dưới: ảnh tan đi. */
export const meltDoorway = () => fadeStill(1, 0, MELT_MS);
