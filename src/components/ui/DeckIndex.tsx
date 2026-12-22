"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CardFace } from "./TarotCard";
import { TypeBox } from "./TypeBox";
import { assetUrl } from "@/lib/assets";
import type { PublicCard } from "@/lib/tarot/types";

/** Các nhóm của bộ bài theo thứ tự quen thuộc; tên chất theo cách gọi tiếng Việt trong tên lá ("Bảy Kiếm"). */
const GROUPS: Array<{ key: string; title: string; match: (c: PublicCard) => boolean }> = [
  { key: "major", title: "Ẩn Chính", match: (c) => c.arcana === "major" },
  { key: "wands", title: "Gậy", match: (c) => c.suit === "wands" },
  { key: "cups", title: "Cốc", match: (c) => c.suit === "cups" },
  { key: "swords", title: "Kiếm", match: (c) => c.suit === "swords" },
  { key: "pentacles", title: "Tiền", match: (c) => c.suit === "pentacles" },
];

/** Lá đặt tay lên khăn: nghiêng lệch nhau một chút, không thẳng hàng như lưới ảnh. */
const TILTS = [-2, 1.5, -1, 2, -1.5, 1, -0.5, 1.8];
const CLOTH = `radial-gradient(ellipse 70% 60% at 82% 0%, rgba(255, 190, 110, 0.16), transparent 70%), url("${assetUrl("/assets/table/cloth_tile.png")}")`;

/** Bỏ dấu và viết thường, để gõ "bay kiem" hay "seven of" đều tìm ra. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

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
        const list = shown.filter(g.match);
        if (!list.length) return null;
        return (
          // mỗi nhóm là một tấm khăn trải bài: lá nằm trên khăn dưới ánh nến, nhãn nhóm thêu như thẻ tên
          <section key={g.key} className="deck-group" aria-labelledby={`nhom-${g.key}`} style={{ backgroundImage: CLOTH }}>
            <h2 id={`nhom-${g.key}`}>
              {g.title}
              <span>{list.length} lá</span>
            </h2>
            <ul className="deck-grid">
              {list.map((c, i) => (
                <li key={c.id} style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}>
                  <Link href={`/la-bai/${c.slug}`} className="deck-item">
                    <CardFace card={c} size="md" lazy />
                    <span className="deck-name">{c.name_vi}</span>
                    <span className="deck-name-en" lang="en">
                      {c.name_en}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
