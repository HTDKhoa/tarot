import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { sceneStore, useScene } from "@/lib/store";

/** Báo khi khách đã thấy được bìa rừng: ảnh giải mã xong, và nút đã bấm được (ref chỉ chạy sau hydrate). */
const seen = (el: HTMLImageElement | null) => void el?.decode().then(() => sceneStore.set({ still: true }), () => {});

/**
 * Ảnh tĩnh của bìa rừng, chụp từ chính cảnh 3D lúc đứng yên (đổi tranh hay khung bìa rừng thì chụp lại). Có sẵn trong HTML đầu tiên nên máy
 * yếu thấy rừng và bấm được ngay, không phải chờ three.js; cảnh thật vẽ xong bên dưới thì ảnh tan đi. Máy quay bìa rừng nhìn thẳng và
 * đứng yên, chỉ đổi góc nhìn theo màn, nên object-fit: cover của khung 16:9 (màn dọc 4:5) khớp cảnh ở mọi cỡ màn.
 */
export function ForestStill() {
  const drawn = useScene((s) => s.painted !== null);
  const indoors = useScene((s) => s.stage === "inside" || s.stage === "table");
  const [melting, setMelting] = useState(false);
  const [gone, setGone] = useState(false);
  if (drawn && !melting) setMelting(true);
  useEffect(() => {
    if (!melting) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [melting]);
  if (gone || indoors) return null;
  return (
    <picture className={`forest-still${melting ? " is-done" : ""}`}>
      <source media="(max-aspect-ratio: 4/5)" srcSet={assetUrl("/assets/forest/bia_rung_doc.webp")} />
      <img ref={seen} src={assetUrl("/assets/forest/bia_rung_ngang.webp")} alt="" fetchPriority="high" />
    </picture>
  );
}
