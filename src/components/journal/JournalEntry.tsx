import { PageLink } from "@/components/ui/PageLink";
import { assetUrl } from "@/lib/assets";
import { buildJournal, nightOf, type JournalLine, type SavedCard, type SavedMessage } from "@/lib/journal";
import { SPREADS, type SpreadId } from "@/lib/tarot/spreads";
import type { DrawnCard } from "@/lib/tarot/types";
import { MiniCard, Thumb } from "@/components/ui/Notebook";
import { PageShell } from "@/components/ui/PageShell";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { NoteEditor } from "./NoteEditor";

export interface SavedReading {
  id: string;
  question: string;
  spread: string;
  summary: string | null;
  advice: string | null;
  note: string | null;
  happened: boolean | null;
  created_at: string;
  reading_cards: SavedCard[];
  messages: SavedMessage[];
}

/** Đầu mục một lá trong sổ (như sổ trên bàn), tên lá dẫn sang trang tra cứu lá đó để đọc kỹ sau buổi đọc. */
function EntryHead({ c }: { c: DrawnCard }) {
  return (
    <div className="nb-head">
      <MiniCard c={c} />
      <h4>
        <span className="nb-pos">{c.positionLabel}</span>
        <PageLink className="nb-name" lang="en" href={`/la-bai/${c.card.slug}`}>
          {c.card.name_en}
        </PageLink>
        {c.reversed && <span className="nb-rev">ngược</span>}
      </h4>
    </div>
  );
}

/** Ba giọng của lời Nguyệt trong sổ: tả tranh nghiêng nhỏ, nghĩa chữ thường, ý riêng trên nền da mờ. */
function Lines({ lines }: { lines: JournalLine[] }) {
  return lines.map((l, i) => {
    if (l.kind === "opinion") {
      const first = lines[i - 1]?.kind !== "opinion";
      return (
        <p key={l.key} className={`nb-opinion ${first ? "is-first" : ""}`}>
          {first && <span className="nb-opinion-label">Nguyệt nói riêng</span>}
          {l.text.replace(/^Còn đây là ý riêng của ta\.\s*/, "")}
        </p>
      );
    }
    return (
      <p key={l.key} className={l.kind === "image" ? "nb-image" : l.kind === "aside" ? "nb-aside" : undefined}>
        {l.text}
      </p>
    );
  });
}

/**
 * Một trang nhật ký là một trang sổ của Bấc mở trên bàn: bên trái tấm khăn của Nguyệt bày lại đúng hình trải đêm ấy
 * bằng tranh thật, bên phải trang giấy chép câu hỏi, lời dặn, lời Nguyệt theo từng lá, rồi lề sổ để khách ghi thêm.
 */
export function JournalEntry({ r }: { r: SavedReading }) {
  const spread = SPREADS[r.spread as SpreadId];
  const page = buildJournal(r.spread, r.reading_cards, r.messages, r.summary);
  const main = page.cards.filter((c) => !c.clarifier);
  const extra = page.cards.filter((c) => c.clarifier);
  const celtic = r.spread === "celtic_cross";
  const { night, time } = nightOf(r.created_at);
  const cloth = `radial-gradient(ellipse 80% 55% at 70% 8%, rgba(255, 190, 110, 0.22), transparent 70%), url("${assetUrl("/assets/table/cloth_tile.png")}")`;

  return (
    <PageShell title={night} lead={`${spread?.name ?? r.spread} · lúc ${time}`}>
      <nav className="deck-crumb" aria-label="Đường dẫn">
        <PageLink href="/nhat-ky">← Cả nhật ký</PageLink>
      </nav>
      <div className={`journal-sheet ${main.length ? "" : "is-bare"}`}>
        {main.length > 0 && (
          <figure className="journal-table card-sheet-art" style={{ backgroundImage: cloth }}>
            {/* hình trải vẽ lại như trên bàn đêm ấy (cùng lưới với trang tổng kết trong sổ); mỗi lá mở trang tra cứu của nó */}
            <div className={`nb-spread journal-spread ${r.spread === "situation_obstacle_advice" ? "is-triangle" : ""} ${celtic ? "is-celtic" : ""}`}>
              {main.map((c, i) => (
                <PageLink
                  key={c.position}
                  href={`/la-bai/${c.card.slug}`}
                  className="nb-spread-slot"
                  data-num={i + 1}
                  aria-label={`${c.positionLabel}: ${c.card.name_en}${c.reversed ? ", ngược" : ""}`}
                >
                  <Thumb c={c} />
                  {!celtic && <span className="journal-pos">{c.positionLabel}</span>}
                </PageLink>
              ))}
            </div>
            {extra.length > 0 && (
              <div className="nb-spread is-clarifiers journal-spread">
                {extra.map((c) => (
                  <PageLink key={c.position} href={`/la-bai/${c.card.slug}`} className="nb-spread-slot" aria-label={`${c.positionLabel}: ${c.card.name_en}${c.reversed ? ", ngược" : ""}`}>
                    <Thumb c={c} />
                    <span className="journal-pos">{c.positionLabel}</span>
                  </PageLink>
                ))}
              </div>
            )}
          </figure>
        )}

        <article className="card-paper journal-paper" style={{ borderImageSource: `url("${assetUrl("/assets/table/book_frame.png")}")` }}>
          <header className="card-paper-head">
            <img src={assetUrl("/assets/characters/owl_icon.png")} alt="" />
            <span>
              Sổ của Bấc
              <b>Bài đêm ấy</b>
            </span>
          </header>
          <section className="nb-ask">
            <h3>Cậu hỏi</h3>
            <p className="notebook-question">{r.question}</p>
          </section>
          {/* lời dặn đứng đầu trang như trang tổng kết trên bàn: điều khách mang về, thấy ngay không cần cuộn */}
          {r.advice && (
            <div className="notebook-advice">
              <b>Lời dặn</b>
              <p>{r.advice}</p>
            </div>
          )}
          {(page.asides.length > 0 || page.byCard.some((l) => l.length)) && (
            <section className="journal-words">
              <h3>Lời Nguyệt</h3>
              <Lines lines={page.asides} />
              {page.cards.map((c, i) =>
                page.byCard[i].length ? (
                  <div key={c.position} className="nb-entry">
                    <EntryHead c={c} />
                    <Lines lines={page.byCard[i]} />
                  </div>
                ) : null,
              )}
            </section>
          )}
          {page.closing.length > 0 && (
            <section className="journal-closing">
              <h3>Tóm lại</h3>
              <Lines lines={page.closing} />
            </section>
          )}
          <NoteEditor id={r.id} note={r.note ?? ""} happened={r.happened} />
        </article>
      </div>

      <footer className="journal-foot">
        <PageLink href="/nhat-ky" className="btn-pixel">
          Về nhật ký
        </PageLink>
        <DeleteButton
          label="Xóa lần xem này"
          warning="Câu hỏi, các lá, lời của Nguyệt và ghi chú của lần này sẽ bị xóa hẳn, không lấy lại được. Lượt trải bài đã dùng trong tháng vẫn được tính."
          endpoint={`/api/reading/${r.id}`}
          redirectTo="/nhat-ky"
        />
      </footer>
    </PageShell>
  );
}
