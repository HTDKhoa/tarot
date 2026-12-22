"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { useScene } from "@/lib/store";
import { EYE_GLOW, FACE_EXPRESSION } from "@/lib/tarot/emotion";

const P = "/assets/portrait";
const SPEAK = [0, 1, 2, 1, 0, 1, 1, 2, 1];
/**
 * Ô chân dung Nguyệt trong hộp thoại, dùng ở góc mặt bàn (lúc không thấy mặt nàng).
 * Cắt từ chính sprite của Nguyệt: miệng mấp máy khi nói, thỉnh thoảng chớp mắt,
 * mắt trăng khuyết đổi màu theo cảm xúc như ở cảnh 3D.
 *
 * Có `onLook` thì cả ô chân dung là nút "▲ Nhìn Nguyệt": ngẩng lên đúng chỗ khách đang nhìn (mặt nàng),
 * trong tầm ngón cái, và không nằm trên đường cánh tay Nguyệt vươn từ mép xa của bàn.
 */
export function Portrait({ onLook }: { onLook?: () => void }) {
  const speaking = useScene((s) => s.speaking);
  const mouthRest = useScene((s) => s.mouthRest);
  const tag = useScene((s) => s.tag);
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);

  // nạp sẵn các mặt nói, chớp mắt và biểu cảm để lúc đổi mặt không bị chớp trống
  useEffect(() => {
    const urls = [
      `${P}/nguyet_speak_1.png`,
      `${P}/nguyet_speak_2.png`,
      `${P}/nguyet_blink.png`,
      ...[...new Set(Object.values(FACE_EXPRESSION))].filter((e): e is string => !!e).map((e) => `${P}/nguyet_expr_${e}.png`),
    ];
    for (const u of urls) new Image().src = assetUrl(u);
  }, []);

  // Mỗi điểm ảnh của tranh phải phủ trọn một số nguyên điểm ảnh màn hình, không thì khe miệng lúc dày lúc mỏng khi nàng nói.
  // Lấy cỡ gần cỡ chuẩn nhất; lệch quá một phần năm thì giữ cỡ chuẩn (globals.css, --face).
  useEffect(() => {
    const fit = () => {
      const base = window.matchMedia("(min-width: 900px)").matches ? 96 : 64;
      const dpr = window.devicePixelRatio || 1;
      const size = (Math.max(1, Math.round((base * dpr) / 96)) * 96) / dpr;
      document.documentElement.style.setProperty("--face", `${Math.abs(size - base) <= base / 5 ? size : base}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (!speaking) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % SPEAK.length), 130);
    return () => clearInterval(t);
  }, [speaking]);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(() => {
        if (!alive) return;
        setBlink(true);
        setTimeout(() => alive && setBlink(false), 140);
        next();
      }, 2500 + Math.random() * 4000);
    };
    next();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  const expr = speaking ? null : FACE_EXPRESSION[tag];
  // chớp mắt chỉ có ở mặt cười chính
  const closed = blink && !speaking && !expr;
  const src = speaking
    ? `${P}/nguyet_speak_${mouthRest ? 0 : SPEAK[frame]}.png`
    : expr
      ? `${P}/nguyet_expr_${expr}.png`
      : closed
        ? `${P}/nguyet_blink.png`
        : `${P}/nguyet_idle.png`;
  const glow = assetUrl(`${P}/nguyet_glow.png`);
  const face = (
    <span className="portrait" aria-hidden>
      <img src={assetUrl(src)} alt="" />
      {!closed && !expr && (
        <span
          className="portrait-eye"
          style={{ maskImage: `url("${glow}")`, WebkitMaskImage: `url("${glow}")`, backgroundColor: EYE_GLOW[tag].color }}
        />
      )}
    </span>
  );
  if (!onLook) return face;
  return (
    <button type="button" className="portrait-look" onClick={onLook} aria-label="Nhìn Nguyệt" aria-keyshortcuts="ArrowUp">
      <span className="portrait-tag" aria-hidden>
        ▲ Nhìn<span className="portrait-tag-more"> Nguyệt</span>
      </span>
      {face}
    </button>
  );
}
