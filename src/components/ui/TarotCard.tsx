"use client";
import { memo, useMemo } from "react";
import type { DrawnCard } from "@/lib/tarot/types";
import { assetUrl } from "@/lib/assets";

// Trên bàn tên lá chỉ dùng tiếng Anh (chủ dự án chốt); tên Việt chỉ có trong lời Nguyệt.
const SUIT: Record<string, string> = { wands: "Wands", cups: "Cups", swords: "Swords", pentacles: "Pentacles" };

/** art/cards_clean.py back_night() */
export const CARD_BACK_NIGHT = "/assets/cards/card_back_night.webp";

/** Chữ in trên dải tên của lá. */
export const bandName = (c: DrawnCard["card"]) => (c.arcana === "major" ? c.name_en.replace(/^The /, "") : SUIT[c.suit ?? ""]);

interface Props {
  drawn?: DrawnCard;
  revealed: boolean;
  onClick?: () => void;
  selected?: boolean;
  label?: string;
  size?: "sm" | "md" | "lg" | "table";
  highlight?: boolean;
  /** tên đọc thay cho mặc định ("Lá bài úp", hay tên lá khi đã lật), ví dụ vị trí trong dải bài */
  name?: string;
  /** lá trong dải bài đã được chọn */
  pressed?: boolean;
  /** dải bài đi bằng phím mũi tên: chỉ một lá nằm trong thứ tự Tab (0), các lá khác -1 */
  tabIndex?: number;
  /** lá đã lật sẵn từ trước khi quay lại bàn: không chạy lại hoạt ảnh lật lá */
  still?: boolean;
  /** lưng lá đã nhuộm sẵn ánh nến trong ảnh (dải 78 lá): khỏi hòa màu từng lá lúc vẽ */
  night?: boolean;
}

/**
 * Mặt lá đứng yên (không phải nút, không lật): dùng ở trang tra cứu bộ bài, nằm trong một liên kết.
 * Cùng khung, tranh và dải tên với lá trên bàn. `lazy`: trang bộ bài có 78 lá, chỉ tải tranh khi lá sắp cuộn tới,
 * để tranh không giành băng thông với chữ và CSS lúc mở trang (khung lá có cỡ cố định nên không xô bố cục).
 * `alt`: chỉ cần khi cạnh lá không có sẵn tên (trang một lá).
 */
export const CardFace = memo(function CardFace({ card, size = "md", reversed = false, lazy = false, alt = "" }: { card: DrawnCard["card"]; size?: "sm" | "md" | "lg" | "xl"; reversed?: boolean; lazy?: boolean; alt?: string }) {
  const art = assetUrl(`/assets/cards/art/${String(card.id).padStart(2, "0")}.png`);
  const frameStyle = useMemo(() => ({ backgroundImage: `url("${assetUrl("/assets/cards/card_frame.png")}")` }), []);
  return (
    <span className={`tarot-slot tarot-${size}`}>
      <span className="tarot-card is-revealed is-still">
        <span className={`tarot-face tarot-front ${reversed ? "is-reversed" : ""}`} style={frameStyle}>
          <span className="tarot-art">
            <img src={art} alt={alt} width={356} height={624} loading={lazy ? "lazy" : undefined} decoding={lazy ? "async" : undefined} />
          </span>
          <span className="tarot-band" lang="en">{bandName(card)}</span>
        </span>
      </span>
    </span>
  );
});

/** Lá bài DOM: mặt sau / mặt trước pixel, lật bằng CSS 3D. Lá ngược thì xoay 180° mặt trước. */
export const TarotCard = memo(function TarotCard({ drawn, revealed, onClick, selected, label, size = "md", highlight, name, pressed, tabIndex, still = false, night = false }: Props) {
  const c = drawn?.card;
  // tranh lá do art/cards_clean.py xuất, số La Mã đã vẽ sẵn trong tranh
  const art = c ? assetUrl(`/assets/cards/art/${String(c.id).padStart(2, "0")}.png`) : null;
  const backStyle = useMemo(() => ({ backgroundImage: `url("${assetUrl(night ? CARD_BACK_NIGHT : "/assets/cards/card_back.png")}")` }), [night]);
  const frameStyle = useMemo(() => ({ backgroundImage: `url("${assetUrl("/assets/cards/card_frame.png")}")` }), []);
  return (
    <div className={`tarot-slot tarot-${size}`}>
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        aria-label={name ?? (revealed && c ? `${c.name_en}${drawn?.reversed ? " ngược" : ""}` : "Lá bài úp")}
        aria-pressed={pressed}
        tabIndex={tabIndex}
        className={`tarot-card ${revealed ? "is-revealed" : ""} ${still ? "is-still" : ""} ${selected ? "is-selected" : ""} ${highlight ? "is-highlight" : ""}`}
      >
        <span className="tarot-face tarot-back" style={backStyle} />
        <span className={`tarot-face tarot-front ${drawn?.reversed ? "is-reversed" : ""}`} style={frameStyle}>
          {c && (
            <>
              <span className="tarot-art">{art && <img src={art} alt="" width={356} height={624} decoding="async" />}</span>
              <span className="tarot-band" lang="en">{bandName(c)}</span>
            </>
          )}
        </span>
      </button>
      {size === "table" ? (
        // Trên bàn: vùng chú thích cố định (vị trí + chiều, rồi tên tối đa 2 dòng) để mọi lá thẳng hàng
        <div className="tarot-caption">
          {label && (
            <div className="tarot-pos">
              {label}
              {/* ô hẹp (điện thoại): "ngược" xuống dòng riêng và bỏ dấu chấm giữa, để chú thích không tràn sang lá bên */}
              {revealed && drawn?.reversed && (
                <span className="tarot-rev">
                  <span className="tarot-rev-dot"> · </span>ngược
                </span>
              )}
            </div>
          )}
          {revealed && c && (
            <div className="tarot-name" lang="en">
              {c.name_en}
            </div>
          )}
        </div>
      ) : (
        (label || (revealed && c)) && (
          <div className="tarot-caption">
            {label && <div className="tarot-pos">{label}</div>}
            {revealed && c && (
              <div className="tarot-name">
                <span lang="en">{c.name_en}</span>
                {drawn?.reversed && <span className="tarot-rev"> · ngược</span>}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
});
