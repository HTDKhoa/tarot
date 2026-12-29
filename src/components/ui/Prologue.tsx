"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { useScene } from "@/lib/store";

/**
 * Chuyện "bộ bài đi lạc" (cũng là nghĩa của tên miền Stray Cards), chỉ kể cho khách tới lần đầu.
 * Câu cuối dừng ở gốc liễu để nối thẳng vào lời giới thiệu ở bìa rừng; không nói lá đi lạc ấy là lá nào,
 * cũng không gợi ý các lá kia giờ là ai, làm gì (chủ dự án quyết 2026-12-30).
 */
const STORY = [
  "Ngày xưa có một bộ bài tarot. Một đêm nọ, các lá bài rủ nhau bỏ đi, mỗi lá một ngả.",
  "Đi lâu ngày, chúng hóa thành người, sống lẫn giữa mọi người mà không ai hay.",
  "Còn một lá đi lạc vào khu rừng này, rồi ở lại bên gốc liễu già.",
];
const LAST = STORY.length - 1;
/** đủ để đọc xong một câu; chạm vào màn thì sang câu sau ngay */
const BEAT_MS = 6000;
/** lá cuối là lá ở lại, các lá khác bay mỗi lá một ngả (globals.css) */
const CARDS = [0, 1, 2, 3, 4, 5];

export function Prologue({ onDone }: { onDone: () => void }) {
  // màn chờ lui đi rồi mới bắt đầu kể
  const ready = useScene((s) => s.loaded || s.still);
  // giảm chuyển động: hiện cả chuyện một lần, không có lá bay
  const [beat, setBeat] = useState(() => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? LAST : 0));
  useEffect(() => {
    if (!ready || beat >= LAST) return;
    const t = setTimeout(() => setBeat((b) => Math.min(b + 1, LAST)), BEAT_MS);
    return () => clearTimeout(t);
  }, [ready, beat]);

  return (
    <section
      className={`prologue ${ready ? `is-told beat-${beat}` : ""}`}
      aria-label="Chuyện bộ bài đi lạc"
      onClick={() => setBeat((b) => Math.min(b + 1, LAST))}
    >
      <div className="prologue-cards" aria-hidden="true">
        {CARDS.map((i) => (
          <img key={i} src={assetUrl("/assets/cards/card_back.png")} alt="" />
        ))}
      </div>
      <div className="prologue-story">
        {/* đủ câu trong trang từ đầu để chữ không xô nhau và trình đọc màn hình đọc được liền mạch */}
        {STORY.map((line, i) => (
          <p key={i} className={i <= beat ? "is-on" : ""}>
            {line}
          </p>
        ))}
        <button
          type="button"
          className={`btn-pixel ${beat === LAST ? "btn-gold" : "btn-ghost"}`}
          onClick={(e) => {
            e.stopPropagation();
            onDone();
          }}
        >
          {beat === LAST ? "Tới ngôi nhà ấy" : "Bỏ qua"}
        </button>
      </div>
    </section>
  );
}
