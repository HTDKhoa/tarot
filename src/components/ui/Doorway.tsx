import { assetUrl } from "@/lib/assets";
import { doorway, ROOM_STILL as ROOM } from "@/lib/doorway";

const bind = (el: HTMLDivElement | null) => void (doorway.el = el);
/** Giải mã ảnh ngay khi khách cất bước, để lúc cửa hé không phải chờ. */
const ready = (el: HTMLImageElement | null) => void el?.decode().catch(() => {});

/** Căn phòng nhìn qua khung cửa lúc khách bước vào. Chỗ và cỡ do lib/doorway.ts ghi thẳng mỗi khung hình. */
export function Doorway() {
  return (
    <div ref={bind} className="doorway" aria-hidden>
      <div className="doorway-wall" />
      <div className="doorway-hole">
        <picture className="doorway-room">
          <source media="(max-aspect-ratio: 4/5)" srcSet={assetUrl(ROOM.doc)} />
          <img ref={ready} src={assetUrl(ROOM.ngang)} alt="" />
        </picture>
        <div className="doorway-light" />
        <div className="doorway-jamb" />
      </div>
    </div>
  );
}
