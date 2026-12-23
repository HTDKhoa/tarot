/**
 * Nhịp chung của hai cảnh cận (Cinema.tsx) và các lá DOM trên bàn (TableView): khung bàn tay chạm khăn trong dải hình thì
 * đúng lúc ấy lá trên bàn đáp xuống. Số khung và chỗ chạm khăn theo art/aseprite/nguyet_shuffle/place.lua.
 */
/** Màn có sổ ghim: dải cận nằm dọc mép trái, bàn vẫn thấy ở bên phải. Khớp truy vấn `docked` trong HomeClient và CSS. */
export const WIDE = "(min-width: 1024px) and (min-aspect-ratio: 4/3)";
/** Dải mở xong thì tay mới bắt đầu hạ lá đầu tiên. */
export const OPEN_MS = 300;
export const PLACE_FRAMES = 16;
/** khung chạm khăn, và khung máy bắt đầu lia đi (đếm từ 0) */
const TOUCH = 6;
const LEAVE = 11;

/** Một vòng đặt lá: ít lá thì thong thả, bàn đông lá (Thập tự Celtic) thì nhanh tay để khách không phải chờ. */
export const placeLoop = (n: number) => (n <= 3 ? 1120 : n <= 5 ? 800 : 480);
/** Cả cảnh đặt bài dài bao lâu, tính tới lúc dải khép lại. */
export const placeMs = (n: number) => OPEN_MS + (n - 1) * placeLoop(n) + (placeLoop(n) * LEAVE) / PLACE_FRAMES;
/** Số vòng dải hình chạy: vòng cuối dừng khi tay đã rút, không quay lại với một lá thừa trong lúc dải khép. */
export const placeTurns = (n: number) => n - 1 + (LEAVE + 1.5) / PLACE_FRAMES;
/** Lá thứ k đáp xuống khăn lúc nào. Màn hẹp thì dải che cả bàn, nên lá đáp nối nhau ngay sau khi dải khép. */
export const landAt = (k: number, n: number, wide: boolean) =>
  wide ? OPEN_MS + k * placeLoop(n) + (placeLoop(n) * TOUCH) / PLACE_FRAMES : placeMs(n) + 280 + k * 100;
