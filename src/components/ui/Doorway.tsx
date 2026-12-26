import { assetUrl } from "@/lib/assets";
import { doorway, ROOM_STILL as ROOM } from "@/lib/doorway";

const bind = (el: HTMLElement | null) => void (doorway.el = el);
/** Giải mã ảnh ngay khi khách cất bước, để lúc tới nơi không phải chờ. */
const ready = (el: HTMLImageElement | null) => void el?.decode().catch(() => {});

/** Khung nghỉ trong nhà, che lúc cảnh rừng đổi sang cảnh trong nhà (lib/doorway.ts). */
export function Doorway() {
  return (
    <picture ref={bind} className="doorway">
      <source media="(max-aspect-ratio: 4/5)" srcSet={assetUrl(ROOM.doc)} />
      <img ref={ready} src={assetUrl(ROOM.ngang)} alt="" />
    </picture>
  );
}
