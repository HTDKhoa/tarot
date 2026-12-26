"use client";
import Link from "next/link";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { CardFace } from "./TarotCard";
import { TypeBox } from "./TypeBox";
import { assetUrl } from "@/lib/assets";
import { clothOf } from "@/lib/tarot/suits";
import type { PublicCard, Suit } from "@/lib/tarot/types";

/** Các nhóm của bộ bài theo thứ tự quen thuộc; tên chất theo cách gọi tiếng Việt trong tên lá ("Bảy Kiếm"). */
const GROUPS: Array<{ suit: Suit | null; title: string }> = [
  { suit: null, title: "Ẩn Chính" },
  { suit: "wands", title: "Gậy" },
  { suit: "cups", title: "Cốc" },
  { suit: "swords", title: "Kiếm" },
  { suit: "pentacles", title: "Tiền" },
];

/** Lá đặt tay lên khăn: nghiêng lệch nhau một chút, không thẳng hàng như lưới ảnh. */
const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -0.5, 1.8];
const GLOW = "radial-gradient(ellipse 70% 60% at 82% 0%, rgba(255, 190, 110, 0.16), transparent 70%)";

/** Bỏ dấu và viết thường, để gõ "bay kiem" hay "seven of" đều tìm ra. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

/** Lối sang trang một lá, chỉ tải trước khi khách trỏ, chạm hoặc Tab tới lá đó. Theo mặc định của Next thì mỗi lá lọt vào
 * màn hình là hai lượt gọi Worker, lướt hết bộ bài tốn hơn trăm lượt trong hạn mức miễn phí. */
function CardLink({ slug, children }: { slug: string; children: ReactNode }) {
  const [near, setNear] = useState(false);
  return (
    <Link
      href={`/la-bai/${slug}`}
      prefetch={near ? undefined : false}
      onPointerEnter={() => setNear(true)}
      onFocus={() => setNear(true)}
      className="deck-item"
    >
      {children}
    </Link>
  );
}

/** Lưới cả bộ 78 lá theo nhóm, với ô tìm theo tên Việt hoặc tên Anh. */
export function DeckIndex({ cards }: { cards: PublicCard[] }) {
  const [q, setQ] = useState("");
  const boxRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const needle = fold(q.trim());
  const shown = useMemo(
    () => (needle ? cards.filter((c) => fold(`${c.name_vi} ${c.name_en}`).includes(needle)) : cards),
    [cards, needle],
  );
  return (
    <>
      <div className="deck-search">
        <label htmlFor="tim-la" className="deck-search-label">
          Tìm lá
        </label>
        <TypeBox ref={boxRef} id="tim-la" type="search" onText={setQ} autoCapitalize="none" placeholder="Ví dụ: Ẩn Sĩ, The Star, bảy kiếm" />
        <span className="deck-search-count" aria-live="polite">
          {needle ? `${shown.length} lá` : "78 lá"}
        </span>
      </div>
      {shown.length === 0 && (
        <div className="deck-empty" role="status">
          <p>Không có lá nào mang tên đó. Thử gõ tên khác, có dấu hay không dấu đều được.</p>
          <button
            type="button"
            className="btn-pixel btn-ghost"
            onClick={() => {
              if (boxRef.current) boxRef.current.value = "";
              setQ("");
            }}
          >
            Xem lại cả 78 lá
          </button>
        </div>
      )}
      {GROUPS.map((g) => {
        const list = shown.filter((c) => c.suit === g.suit);
        const key = g.suit ?? "major";
        if (!list.length) return null;
        return (
          // mỗi nhóm là một tấm khăn trải bài, nhuộm màu riêng: lá nằm trên khăn dưới ánh nến, nhãn nhóm thêu như thẻ tên
          <section key={key} className="deck-group" data-suit={key} aria-labelledby={`nhom-${key}`} style={{ backgroundImage: `${GLOW}, ${clothOf(g.suit)}` }}>
            <h2 id={`nhom-${key}`}>
              <img src={assetUrl(g.suit ? `/assets/cards/suit_${g.suit}.png` : "/assets/cards/major_star.png")} alt="" width={32} height={32} />
              {g.title}
              <span>{list.length} lá</span>
            </h2>
            <ul className="deck-grid">
              {list.map((c, i) => (
                <li key={c.id} style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
                  <CardLink slug={c.slug}>
                    <CardFace card={c} size="md" lazy />
                    <span className="deck-name">{c.name_vi}</span>
                    <span className="deck-name-en" lang="en">
                      {c.name_en}
                    </span>
                  </CardLink>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
