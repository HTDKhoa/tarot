import { PageLink } from "@/components/ui/PageLink";
import { assetUrl } from "@/lib/assets";
import { nightOf, toJournalCards, type SavedCard } from "@/lib/journal";
import { SPREADS, type SpreadId } from "@/lib/tarot/spreads";
import { Thumb } from "@/components/ui/Notebook";

export interface SavedReadingRow {
  id: string;
  question: string;
  spread: string;
  happened: boolean | null;
  created_at: string;
  reading_cards: SavedCard[];
}

/** hình trải đông lá chỉ bày năm lá đầu trong mục lục, phần còn lại ghi số */
const SHOWN = 5;

/**
 * Mục lục cuốn sổ của Bấc: một trang giấy, chia theo tháng, mỗi lần xem bài là một dòng mực
 * (đêm nào, kiểu trải, câu hỏi, các lá đêm ấy, và con dấu "đã xảy ra" nếu khách đã đánh).
 */
export function JournalIndex({ rows }: { rows: SavedReadingRow[] }) {
  const months: { month: string; rows: SavedReadingRow[] }[] = [];
  for (const r of rows) {
    const { month } = nightOf(r.created_at);
    if (months.at(-1)?.month !== month) months.push({ month, rows: [] });
    months.at(-1)!.rows.push(r);
  }
  return (
    <div className="card-paper journal-index" style={{ borderImageSource: `url("${assetUrl("/assets/table/book_frame.png")}")` }}>
      <header className="card-paper-head">
        <img src={assetUrl("/assets/characters/owl_icon.png")} alt="" />
        <span>
          Sổ của Bấc
          <b>Mục lục</b>
        </span>
        {rows.length > 0 && <span className="journal-count">{rows.length} lần xem bài</span>}
      </header>
      {!rows.length && (
        <div className="journal-empty">
          <p>Sổ còn trắng. Cậu hỏi Nguyệt một câu, Bấc sẽ chép lại vào đây.</p>
          <PageLink className="notebook-close journal-enter" href="/?vao=1">
            Xem bài
          </PageLink>
        </div>
      )}
      {months.map((m) => (
        <section key={m.month} className="journal-month" aria-label={m.month}>
          <h2>{m.month}</h2>
          <ol className="journal-list">
            {m.rows.map((r) => {
              const { night, time } = nightOf(r.created_at);
              const cards = toJournalCards(r.spread, r.reading_cards).filter((c) => !c.clarifier);
              return (
                <li key={r.id}>
                  <PageLink href={`/nhat-ky/${r.id}`} className="journal-row">
                    <span className="journal-when">
                      <b>{night.replace(/ tháng \d+$/, "")}</b>
                      <span>{time}</span>
                    </span>
                    <span className="journal-what">
                      <span className="journal-kind">{SPREADS[r.spread as SpreadId]?.name ?? r.spread}</span>
                      <span className="journal-q">{r.question}</span>
                    </span>
                    {cards.length > 0 && (
                      <span className="journal-thumbs">
                        <span className="sr-only">{cards.map((c) => c.card.name_en + (c.reversed ? " ngược" : "")).join(", ")}</span>
                        {cards.slice(0, SHOWN).map((c) => (
                          <Thumb key={c.position} c={c} />
                        ))}
                        {cards.length > SHOWN && <span className="journal-more">+{cards.length - SHOWN}</span>}
                      </span>
                    )}
                    {r.happened !== null && <span className="journal-stamp">{r.happened ? "Đã xảy ra" : "Chưa xảy ra"}</span>}
                  </PageLink>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
