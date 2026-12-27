"use client";
import { memo, useCallback, useEffect, useRef } from "react";
import { assetUrl } from "@/lib/assets";
import type { DrawnCard, ReaderLine } from "@/lib/tarot/types";
import type { SpreadId } from "@/lib/tarot/spreads";
import { TIGHT } from "@/lib/useMedia";
import { Spoken } from "./Spoken";

/** Một dòng Nguyệt đã nói, gắn với lá đang được lật lúc đó (null: lời mở đầu hoặc gom lại). */
export interface LogEntry {
  key: string;
  line: ReaderLine;
  card: number | null;
  /** câu khách gõ cho Nguyệt giữa buổi (đáp ở điểm dừng, "Khoan đã", hỏi thêm) */
  khach?: boolean;
}

interface Props {
  question: string;
  cards: DrawnCard[];
  log: LogEntry[];
  recap: { themes: string[]; advice: string } | null;
  open: boolean;
  /** desktop: sổ nằm mở sẵn bên phải khăn */
  docked: boolean;
  /** mở tới trang tổng kết (khi gom xong) */
  toRecap: boolean;
  onOpenChange: (open: boolean) => void;
  /** kiểu trải, để trang tổng kết vẽ lại đúng hình trải */
  spread?: SpreadId;
}

/** cuộn mượt, trừ khi người dùng chọn giảm chuyển động */
const smooth = (): ScrollBehavior => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Câu lật lá mở đầu bằng câu gọi tên lá (reader.ts, `NAMING`), tên ấy đã có ở đề mục ngay trên, nên bỏ phần đó cho khỏi lặp. */
const withoutTitle = (text: string) => text.replace(/^[^.]*\([A-Z][A-Za-z ]+\)[^.]*\.\s*/, "");

/** "Còn đây là ý riêng của ta." đã thành nhãn của khối ý riêng trong sổ. */
const OPINION_OPEN = /^Còn đây là ý riêng của ta\.\s*/;

/** Lá vẽ nhỏ trong sổ: khung lá và biểu tượng chất (hoặc ngôi sao Ẩn Chính), lá ngược thì lộn ngược. */
export function MiniCard({ c }: { c: DrawnCard }) {
  const icon = assetUrl(c.card.arcana === "major" ? "/assets/cards/major_star.png" : `/assets/cards/suit_${c.card.suit}.png`);
  return (
    <span className={`nb-card ${c.reversed ? "is-reversed" : ""}`} data-suit={c.card.suit ?? "major"} style={{ backgroundImage: `url("${assetUrl("/assets/cards/card_mini.png")}")` }} aria-hidden>
      <img src={icon} alt="" decoding="async" />
    </span>
  );
}

/** Tranh thật của lá, thu nhỏ, cho hình trải vẽ lại ở trang tổng kết; lá ngược thì lộn ngược. */
export function Thumb({ c }: { c: DrawnCard }) {
  const art = assetUrl(`/assets/cards/art/${String(c.card.id).padStart(2, "0")}.png`);
  return (
    <span className={`nb-thumb ${c.reversed ? "is-reversed" : ""}`} aria-hidden>
      <img src={art} alt="" width={356} height={624} decoding="async" />
    </span>
  );
}

/** Đầu mục của một lá: lá vẽ nhỏ, vị trí, tên, dấu "ngược". */
function CardHead({ c }: { c: DrawnCard }) {
  return (
    <div className="nb-head">
      <MiniCard c={c} />
      <h4>
        <span className="nb-pos">{c.positionLabel}</span>
        <span className="nb-name" lang="en">
          {c.card.name_en}
        </span>
        {c.reversed && <span className="nb-rev">ngược</span>}
      </h4>
    </div>
  );
}

/** Đêm hôm nay, như Bấc ghi đầu trang. */
const tonight = () => {
  const d = new Date();
  return `Đêm ${d.getDate()} tháng ${d.getMonth() + 1}`;
};

/** Câu đầu tiên trong lời Nguyệt về một lá, cho trang tổng kết. */
function firstSentence(entries: LogEntry[]) {
  // các câu nghĩa của lá (lời AI gộp tên lá vào câu đầu; tên đã có ở đề mục nên bỏ đi)
  const meaning = entries.filter((e) => e.line.kind === "meaning");
  const pool = meaning.length ? meaning : entries.filter((e) => e.line.tag !== "reveal");
  const sentences = pool
    .map((e) => (e.line.revealPosition !== undefined ? withoutTitle(e.line.text) : e.line.text))
    .flatMap((t) => t.match(/[^.!?…]+[.!?…]+/g) ?? [t])
    .map((t) => t.trim())
    .filter(Boolean);
  // ưu tiên câu nói thẳng với khách; không có thì câu cuối (phần áp vào câu hỏi), không lấy câu mở đầu thường là
  // lý thuyết chất bài ("Nếu Gậy bắt đầu bằng một tia lửa…")
  return sentences.find((t) => /(?<![\p{L}])cậu(?![\p{L}])/u.test(t)) ?? sentences.at(-1) ?? "";
}

/** Cuốn sổ của Bấc trên bàn: câu hỏi, lời Nguyệt theo từng lá, và trang tổng kết. Chữ thật, đọc được bằng trình đọc màn hình. */
export const Notebook = memo(function Notebook({ question, cards, log, recap, open, docked, toRecap, onOpenChange, spread }: Props) {
  const pageRef = useRef<HTMLDivElement>(null);
  const recapRef = useRef<HTMLElement>(null);
  const peekRef = useRef<HTMLButtonElement>(null);
  const shown = open || docked;

  // mở sổ thì đưa focus vào trang sổ (phím mũi tên cuộn được ngay); gom xong thì lật tới trang tổng kết, focus ở lại nút
  // của hộp thoại, trừ khi sổ đang phủ lên nó (màn chật)
  useEffect(() => {
    if (!shown) return;
    const recapped = toRecap && recapRef.current;
    const page = pageRef.current;
    // chỉ cuộn trang sổ (scrollIntoView cuộn cả vùng chơi, màn thấp thì đẩy mất đầu sổ); sổ vừa mở ra thì mở đúng trang
    if (recapped && page) page.scrollTo({ top: page.scrollTop + recapped.getBoundingClientRect().top - page.getBoundingClientRect().top, behavior: docked ? smooth() : "auto" });
    if (!docked && (!recapped || window.matchMedia(TIGHT).matches)) page?.focus({ preventScroll: true });
  }, [shown, toRecap, docked]);

  // gập sổ: mép sổ chỉ có lại trên bàn sau lần vẽ kế tiếp, nên chờ một khung rồi mới trả focus về đó
  const close = useCallback(() => {
    onOpenChange(false);
    requestAnimationFrame(() => peekRef.current?.focus());
  }, [onOpenChange]);

  // sổ mở trên điện thoại: Esc để gập
  useEffect(() => {
    if (!open || docked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, docked, close]);

  // có câu mới thì cuộn trang tới đó: giữ đề mục của lá đang nói trong tầm nhìn nếu vừa trang,
  // còn không thì ưu tiên câu mới nhất (sổ ghim trên desktop thấp hơn sổ mở trên điện thoại)
  useEffect(() => {
    const page = pageRef.current;
    if (!shown || toRecap || !page) return;
    const entries = page.querySelectorAll<HTMLElement>("[data-entry]");
    const last = entries[entries.length - 1];
    if (!last) return;
    const heads = page.querySelectorAll<HTMLElement>(".nb-head");
    const head = heads[heads.length - 1];
    const lastBottom = last.offsetTop + last.offsetHeight;
    const headTop = head && head.offsetTop <= last.offsetTop ? head.offsetTop : last.offsetTop;
    const top = Math.max(headTop - 8, lastBottom - page.clientHeight + 12);
    if (top > page.scrollTop) page.scrollTo({ top, behavior: smooth() });
  }, [log.length, shown, toRecap]);

  const byCard = (i: number) => log.filter((e) => e.card === i);

  return (
    <>
      {!docked && !open && (
        <button
          ref={peekRef}
          type="button"
          className="notebook-peek"
          aria-expanded={false}
          aria-controls="so-cua-bac"
          onClick={() => onOpenChange(true)}
        >
          <img className="notebook-cover" src={assetUrl("/assets/table/book.png")} alt="" />
          {/* trang đầu thò ra từ dưới bìa: luôn ghi câu hỏi của khách */}
          <span className="notebook-edge">
            <span className="notebook-edge-text">Cậu hỏi: {question}</span>
          </span>
          <span className="sr-only">Mở sổ</span>
        </button>
      )}
      {shown && (
        <div
          id="so-cua-bac"
          className={`notebook ${docked ? "is-docked" : "is-open"}`}
          role="region"
          aria-label="Sổ của Bấc"
          // khung giấy đi qua assetUrl để bản demo một file vẫn có ảnh
          style={{ borderImageSource: `url("${assetUrl("/assets/table/book_frame.png")}")` }}
        >
          <div className="notebook-head">
            <img className="nb-owl" src={assetUrl("/assets/characters/owl_icon.png")} alt="" />
            <h2>
              Sổ của Bấc
              <span className="nb-date">{tonight()}</span>
            </h2>
            {!docked && (
              <button type="button" className="notebook-close" onClick={close}>
                Gập sổ
              </button>
            )}
          </div>
          {/* tabIndex: vùng cuộn phải nhận được focus thì mới đọc hết bằng bàn phím (Safari không tự cho) */}
          <div ref={pageRef} className="notebook-page" data-scrollable tabIndex={0} role="group" aria-label="Trang sổ">
            <section className="nb-ask">
              <h3>Cậu hỏi</h3>
              <p className="notebook-question">{question}</p>
            </section>
            {/* chưa có câu nào (đang xào bài) thì chưa mở mục này, tránh một tiêu đề trống */}
            {log.length > 0 && (
              <section>
                <h3>Lời Nguyệt</h3>
                {log.map((e) => {
                  const k = e.line.kind;
                  if (e.line.revealPosition !== undefined && e.card !== null && cards[e.card]) {
                    return (
                      <div key={e.key} data-entry className="nb-entry">
                        <CardHead c={cards[e.card]} />
                        {/* phần sau tên lá: lời tả tranh (ghép câu) in nghiêng, lời Nguyệt (AI, đã gộp tên) in thường */}
                        {withoutTitle(e.line.text) && <p className={k === "image" ? "nb-image" : undefined}><Spoken text={withoutTitle(e.line.text)} /></p>}
                      </div>
                    );
                  }
                  if (e.khach) {
                    return (
                      <p key={e.key} data-entry className="nb-khach">
                        <span className="nb-opinion-label">Cậu nói</span>
                        {e.line.text}
                      </p>
                    );
                  }
                  if (k === "opinion") {
                    const first = OPINION_OPEN.test(e.line.text);
                    return (
                      <p key={e.key} data-entry className={`nb-opinion ${first ? "is-first" : ""}`}>
                        {first && <span className="nb-opinion-label">Nguyệt nói riêng</span>}
                        <Spoken text={e.line.text.replace(OPINION_OPEN, "")} />
                      </p>
                    );
                  }
                  return (
                    <p key={e.key} data-entry className={k === "image" ? "nb-image" : k === "meaning" ? undefined : "nb-aside"}>
                      <Spoken text={e.line.text} />
                    </p>
                  );
                })}
              </section>
            )}
            {recap && (
              <section ref={recapRef} className="notebook-recap" aria-label="Trang tổng kết">
                <h3>Bài hôm nay</h3>
                {/* lời dặn đứng đầu trang: điều khách mang về, thấy ngay không cần cuộn */}
                {recap.advice && (
                  <div className="notebook-advice">
                    <b>Lời dặn</b>
                    <p>{recap.advice}</p>
                  </div>
                )}
                {/* hình trải vẽ lại bằng tranh thật thu nhỏ, đúng hình trên bàn; lá làm rõ thành một hàng nhỏ phía dưới.
                    Thập tự Celtic vẽ lại chữ thập và cột bốn lá (lưới như trên bàn), mỗi lá chỉ ghi số: mười nhãn vị trí
                    không vừa cột sổ, tên vị trí đã có ở danh sách ngay dưới */}
                <div
                  className={`nb-spread ${spread === "situation_obstacle_advice" ? "is-triangle" : ""} ${spread === "celtic_cross" ? "is-celtic" : ""}`}
                  aria-hidden
                >
                  {cards
                    .filter((c) => !c.clarifier)
                    .map((c, i) => (
                      <span key={`${c.card.id}-${i}`} className="nb-spread-slot" data-num={i + 1}>
                        <Thumb c={c} />
                        {spread !== "celtic_cross" && <span className="nb-pos">{c.positionLabel}</span>}
                      </span>
                    ))}
                </div>
                {cards.some((c) => c.clarifier) && (
                  <div className="nb-spread is-clarifiers" aria-hidden>
                    {cards
                      .filter((c) => c.clarifier)
                      .map((c, i) => (
                        <span key={`${c.card.id}-${i}`} className="nb-spread-slot">
                          <Thumb c={c} />
                        </span>
                      ))}
                  </div>
                )}
                <ul>
                  {cards.map((c, i) => {
                    const summaryLine = firstSentence(byCard(i));
                    return (
                      <li key={`${c.card.id}-${i}`}>
                        <b>
                          {c.positionLabel} · <span lang="en">{c.card.name_en}</span>
                          {c.reversed ? " (ngược)" : ""}
                        </b>
                        {summaryLine && <span> {summaryLine}</span>}
                      </li>
                    );
                  })}
                </ul>
                {recap.themes.length > 0 && (
                  <div className="nb-themes">
                    <b>Các lá nói về</b>
                    <span className="nb-stamps">
                      {recap.themes.map((t) => (
                        <span key={t} className="nb-stamp">
                          {t}
                        </span>
                      ))}
                    </span>
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </>
  );
});
