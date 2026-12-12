"use client";
import { Children, useEffect, useMemo, useRef, useState } from "react";
import type { ReaderLine } from "@/lib/tarot/types";
import { sceneStore } from "@/lib/store";
import { useMedia } from "@/lib/useMedia";

interface Props {
  lines: ReaderLine[];
  /** gọi khi bắt đầu một câu (để lật bài đúng lúc) */
  onLine?: (line: ReaderLine, index: number) => void;
  /** gọi một lần khi câu đã hiện trọn (chạy xong chữ, được bấm hiện hết, hoặc bị bỏ qua): lúc này mới ghi vào sổ */
  onShown?: (line: ReaderLine, index: number) => void;
  /** gọi khi đã đọc hết các câu */
  onDone?: () => void;
  children?: React.ReactNode;
  busy?: boolean;
  /** ô chân dung người nói, gài ở góc trên phải khung (dùng khi không thấy mặt Nguyệt trong cảnh) */
  portrait?: React.ReactNode;
  /** tên trên thẻ tên; khách lạ đứng ngoài cửa chưa biết người trong nhà tên gì */
  speaker?: string;
  /** chữ nghiêng hiện trong khung lúc chờ máy chủ (busy, chưa có câu) */
  waitText?: string;
  /** tên lá đang được nói, ghi cạnh "Lá n/N" (vị trí, tên, chiều), để câu dài cuộn đi vẫn biết đang ở lá nào */
  stepLabel?: (revealPosition: number) => React.ReactNode;
  /**
   * Số lá của cả bàn, khi lời đọc chia thành nhiều đoạn (mỗi đoạn tới một điểm dừng): "Lá n/N" đếm theo `card`
   * của câu thay vì theo các câu lật lá trong đoạn đang đọc.
   */
  cardTotal?: number;
  /** "Khoan đã": khách ngắt lời ở câu này; chỉ hiện ở câu mà `canInterrupt` cho phép */
  onInterrupt?: (line: ReaderLine, index: number) => void;
  canInterrupt?: (line: ReaderLine) => boolean;
}

const SPEED_MS = 22;

/**
 * Hộp thoại kiểu game: chữ chạy từng ký tự, chạm để hiện hết câu hoặc sang câu sau.
 * Muốn đọc bộ câu mới thì đổi `key` để component mount lại.
 *
 * Trình đọc màn hình không nghe chữ chạy: mỗi câu được báo trọn một lần qua một vùng ẩn,
 * còn nút ▼ "Câu tiếp" là đường đi bằng bàn phím. Người dùng chọn giảm chuyển động thì chữ hiện ngay.
 *
 * Bộ câu lật nhiều lá (mỗi câu có `revealPosition` mở một lá) thì hiện "Lá 2/3" và lối tắt "Sang lá kế":
 * các câu bị bỏ qua vẫn đi qua `onShown` nên vẫn được ghi vào sổ, không mất chữ nào.
 */
export function Dialogue({
  lines,
  onLine,
  onShown,
  onDone,
  children,
  busy,
  portrait,
  speaker = "Nguyệt",
  waitText = "Nguyệt đang xào bài…",
  stepLabel,
  cardTotal,
  onInterrupt,
  canInterrupt,
}: Props) {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(0);
  const doneRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const line = lines[idx];
  const full = line?.text ?? "";
  const typing = !reduce && shown < full.length;
  const finished = lines.length === 0 || (idx >= lines.length - 1 && !typing);
  // các câu mở lá: chương của bộ câu
  const starts = useMemo(() => lines.flatMap((l, i) => (l.revealPosition !== undefined ? [i] : [])), [lines]);
  // lời đọc chia đoạn: lá đang nói là `card` của câu gần nhất có đánh dấu
  let cardNow: number | undefined;
  if (cardTotal) {
    for (let i = idx; i >= 0; i--) {
      if (lines[i]?.card !== undefined) {
        cardNow = lines[i].card;
        break;
      }
    }
  }
  const chapter = cardNow !== undefined ? cardNow + 1 : starts.filter((s) => s <= idx).length;
  const chapterCount = cardNow !== undefined ? cardTotal! : starts.length;
  // "Sang lá kế" dừng ở câu lật lá kế, hoặc ở câu dừng của lá này (không bỏ qua chỗ Nguyệt chờ khách đáp)
  const nextStart = lines.findIndex((l, i) => i > idx && (l.revealPosition !== undefined || !!l.stop));
  const chapterPos = cardNow ?? (chapter > 0 ? lines[starts[chapter - 1]].revealPosition : undefined);
  const chapterLabel = chapterPos !== undefined ? stepLabel?.(chapterPos) : undefined;
  const interruptible = !finished && !!line && !!onInterrupt && !!canInterrupt?.(line);
  // bộ nhiều lá: tiến độ "Lá n/N" và "Sang lá kế"; bàn một lá vẫn có hàng này khi được "Khoan đã"
  const multi = chapterCount > 1 && chapter > 0;
  // children từ JSX điều kiện có thể là mảng toàn `false` (vẫn truthy): lọc bỏ để không dựng .dialogue-actions rỗng
  const actionItems = Children.toArray(children);
  const hasActions = finished && actionItems.length > 0;
  // đã đọc xong và hiện nút chọn ("Gom lại giúp mình"...) thì ẩn hàng "Lá 3/3" thừa để khỏi đội cao hộp thoại
  const showSteps = (multi || interruptible) && !hasActions;

  useEffect(() => {
    if (!line) return;
    onLine?.(line, idx);
    sceneStore.set({ tag: line.tag });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, idx]);

  // câu hiện trọn thì báo một lần, để sổ ghi theo nhịp chữ chạy chứ không in trước
  const shownRef = useRef(-1);
  useEffect(() => {
    if (!line || typing || shownRef.current >= idx) return;
    shownRef.current = idx;
    onShown?.(line, idx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, idx, typing]);

  useEffect(() => {
    const prevChar = shown > 0 ? full[shown - 1] : "";
    const punctPause = /[.,!?…;:]/.test(prevChar);
    sceneStore.set({ speaking: typing && !punctPause });
    if (!typing) return;
    const delay = /[.!?…]/.test(prevChar) ? 210 : /[,;:]/.test(prevChar) ? 110 : SPEED_MS;
    const t = setTimeout(() => setShown((s) => Math.min(full.length, s + (full[s] === " " ? 2 : 1))), delay);
    return () => clearTimeout(t);
  }, [shown, typing, full]);

  useEffect(() => {
    if (finished && !doneRef.current && lines.length) {
      doneRef.current = true;
      onDone?.();
    }
  }, [finished, lines.length, onDone]);

  useEffect(() => () => sceneStore.set({ speaking: false }), []);

  // Đổi bước làm nút cũ biến mất thì focus rơi về <body>: đưa nó tới nút hành động đầu tiên,
  // hoặc tới ▼ khi còn câu. Không giành focus khi khách đang ở chỗ khác (sổ, ô nhập…).
  useEffect(() => {
    const root = rootRef.current;
    const active = document.activeElement;
    if (!root || (active && active !== document.body && !root.contains(active))) return;
    // nói xong mà không có nút (lúc chọn lá): sang chỗ cảnh đánh dấu data-focus-next, ví dụ dải bài
    const target = finished
      ? (root.querySelector<HTMLElement>(".dialogue-actions button, .dialogue-actions a") ??
        // dải bài: lá đang giữ chỗ Tab (lá giữa, trong khung nhìn) trước, rồi mới tới nút đầu tiên
        document.querySelector<HTMLElement>('[data-focus-next] [tabindex="0"]:not([disabled])') ??
        document.querySelector<HTMLElement>("[data-focus-next] button:not([disabled])"))
      : root.querySelector<HTMLElement>(".dialogue-next");
    target?.focus({ preventScroll: true });
  }, [finished, idx]);

  // Nút hành động có thể hiện sau khi câu đã xong (đọc xong lá cuối thì "Gom lại giúp mình" mới hiện): nếu lúc đó
  // focus đang ở <body> thì đưa tới nút đầu tiên. Chỉ nhặt focus bị rơi, không giành focus của chỗ khác.
  useEffect(() => {
    if (!finished || document.activeElement !== document.body) return;
    rootRef.current?.querySelector<HTMLElement>(".dialogue-actions button, .dialogue-actions a")?.focus({ preventScroll: true });
  }, [finished, idx, children]);

  const advance = () => {
    if (typing) setShown(full.length);
    else if (idx < lines.length - 1) {
      setIdx(idx + 1);
      setShown(0);
    }
  };

  const skipCard = () => {
    if (nextStart < 0) return;
    for (let i = idx + 1; i < nextStart; i++) onShown?.(lines[i], i);
    setIdx(nextStart);
    setShown(0);
  };

  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && !(e.target instanceof HTMLTextAreaElement) && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        advanceRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visible = reduce ? full : full.slice(0, shown);
  // khung chữ có chiều cao cố định ở góc mặt bàn: câu dài thì giữ dòng đang chạy trong tầm nhìn
  const textRef = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);
  const lastScrollHeightRef = useRef(0);
  // đã cuộn thì dòng trên cùng mờ dần, để dòng cũ trôi đi dưới ô chân dung chứ không bị cắt ngang
  const markScrolled = (el: HTMLElement) => {
    const next = el.scrollTop > 1;
    if (next === scrolledRef.current) return;
    scrolledRef.current = next;
    el.classList.toggle("is-scrolled", next);
  };
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const sh = el.scrollHeight;
    const ch = el.clientHeight;
    if (sh <= ch + 1) {
      lastScrollHeightRef.current = sh;
      if (scrolledRef.current) {
        scrolledRef.current = false;
        el.classList.remove("is-scrolled");
      }
      return;
    }
    if (sh !== lastScrollHeightRef.current || el.scrollTop < sh - ch - 1) {
      lastScrollHeightRef.current = sh;
      el.scrollTop = sh;
    }
    markScrolled(el);
  }, [visible]);
  return (
    <div ref={rootRef} className={`dialogue pixel-frame ${portrait ? "has-portrait" : ""} ${hasActions ? "has-actions" : ""}`}>
      <div className="dialogue-name" aria-hidden>
        {speaker}
      </div>
      {portrait}
      {/* chữ chạy chỉ để nhìn; chạm vào đâu trong khung cũng là "tiếp" */}
      <div ref={textRef} className="dialogue-text" onClick={advance} onScroll={(e) => markScrolled(e.currentTarget)} aria-hidden>
        {portrait && <span className="portrait-spacer" />}
        {busy && !line ? <span className="dialogue-wait">{waitText}</span> : visible}
        {!finished && line && <span className="next-room" />}
      </div>
      {/* trình đọc màn hình nghe trọn câu một lần, kèm tên người nói */}
      <p className="sr-only" aria-live="polite" aria-atomic>
        {busy && !line ? waitText : line ? `${speaker}: ${full}` : ""}
      </p>
      {showSteps && (
        <div className="dialogue-steps">
          {multi && chapterLabel && <span className="dialogue-step-card">{chapterLabel}</span>}
          {interruptible && (
            <button type="button" className="dialogue-skip dialogue-interrupt" onClick={() => onInterrupt!(line, idx)} aria-label="Khoan đã: ngắt lời Nguyệt để hỏi">
              Khoan đã
            </button>
          )}
          {multi && (
            <span className="dialogue-step">
              Lá {chapter}/{chapterCount}
            </span>
          )}
          {multi && !finished && nextStart >= 0 && (
            <button type="button" className="dialogue-skip" onClick={skipCard} aria-label="Sang lá kế. Phần còn lại của lá này đã ghi vào sổ">
              Sang lá kế <span aria-hidden>▸</span>
            </button>
          )}
        </div>
      )}
      {!finished && line && (
        <button type="button" className={`dialogue-next ${typing ? "is-typing" : ""}`} onClick={advance} aria-label={typing ? "Hiện hết câu" : "Câu tiếp"}>
          ▼
        </button>
      )}
      {hasActions && <div className="dialogue-actions">{actionItems}</div>}
    </div>
  );
}
