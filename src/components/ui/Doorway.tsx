import { assetUrl } from "@/lib/assets";
import { doorway, ROOM_STILL as ROOM } from "@/lib/doorway";

const bind = (el: HTMLDivElement | null) => void (doorway.el = el);

/** Căn phòng nhìn qua khung cửa lúc khách bước vào. Chỗ và cỡ do lib/doorway.ts ghi thẳng mỗi khung hình. */
export function Doorway() {
  return (
    <div ref={bind} className="doorway" aria-hidden>
      <div className="doorway-wall" />
      <div className="doorway-hole">
        <picture className="doorway-room">
          <source media="(max-aspect-ratio: 4/5)" srcSet={assetUrl(ROOM.doc)} />
          <img src={assetUrl(ROOM.ngang)} alt="" />
        </picture>
        <div className="doorway-light" />
        <div className="doorway-jamb" />
      </div>
    </div>
  );
}
