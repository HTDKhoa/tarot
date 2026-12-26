"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { useScene } from "@/lib/store";

const C = "/assets/characters";
// Ba khung của Bấc như trong cảnh: nghỉ, hít (mắt hạ 1 px, kèm ánh mắt), chớp mắt (không có ánh).
// Nhịp do CSS chạy (globals.css, "màn chờ") để Bấc thở ngay từ HTML đầu tiên, trước khi JS tải xong.
const FRAMES: [string, string | null][] = [
  [`${C}/bac_0.png`, `${C}/bac_glow_0.png`],
  [`${C}/bac_1.png`, `${C}/bac_glow_1.png`],
  [`${C}/bac_2.png`, null],
];

/** Màn chờ lúc mở trang: Bấc thở, chớp mắt cho tới khi bìa rừng thấy được và bấm được (ảnh tĩnh ForestStill, hoặc cảnh 3D nếu tới trước), rồi mờ đi. */
export function BootSplash() {
  const loaded = useScene((s) => s.loaded || (s.still && s.stage === "forest"));
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    // gỡ hẳn sau khi đã mờ xong (0.6s)
    const t = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(t);
  }, [loaded]);
  if (gone) return null;
  return (
    <div className={`boot${loaded ? " is-done" : ""}`} role="status">
      <div className="boot-owl" aria-hidden>
        {FRAMES.map(([owl, glow], i) => (
          <span key={owl} className={`boot-frame f${i}`}>
            {/* crossOrigin trùng TextureLoader của cảnh, để vào nhà dùng lại đúng ảnh đã tải */}
            <img src={assetUrl(owl)} width={40} height={84} alt="" crossOrigin="anonymous" />
            {glow && <img className="boot-glint" src={assetUrl(glow)} width={40} height={84} alt="" crossOrigin="anonymous" />}
          </span>
        ))}
      </div>
      <p className="boot-name">Ngôi Nhà Trong Rừng</p>
      <p className="boot-line">Bấc đang khêu đèn…</p>
    </div>
  );
}
