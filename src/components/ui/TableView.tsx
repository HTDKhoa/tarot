"use client";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { burst } from "@/lib/burst";
import { armRig } from "@/lib/armRig";
import { calm } from "@/lib/motion";
import { hurryCards, placeCards, settleTable } from "@/lib/placeCards";
import { playSound } from "@/lib/sound";
import { tableCards } from "@/lib/tableCards";
import { tableRig } from "@/lib/tableRig";
import type { SpreadId } from "@/lib/tarot/spreads";
import type { DrawnCard } from "@/lib/tarot/types";
import { cardMood, type CardMood } from "@/lib/tarot/mood";
import { CardFace, TarotCard } from "./TarotCard";
import { dealRibbon } from "./Cinema";
import { Arms, captureFan, captureSpots } from "./Arm";

/** Cả bộ 78 lá úp trải thành một dải dài để khách tự chọn. Chọn ô nào cũng không đổi lá: lá đã rút ở máy chủ. */
const FAN_SIZE = 78;
const FAN_VARS: React.CSSProperties[] = Array.from({ length: FAN_SIZE }, (_, i) => ({
  // gợn nhẹ: lên xuống vài pixel và nghiêng một chút, như bài trải tay
  "--wave": `${Math.round(Math.sin(i * 0.9) * 4 + Math.sin(i * 0.37) * 3)}px`,
  "--tilt": `${(Math.sin(i * 1.7) * 2.2).toFixed(1)}deg`,
}) as React.CSSProperties);

const RibbonCard = memo(function RibbonCard({
  i,
  isPicked,
  isCur,
  onPickIndex,
}: {
  i: number;
  isPicked: boolean;
  isCur: boolean;
  onPickIndex: (i: number) => void;
}) {
  const handleClick = useCallback(() => onPickIndex(i), [onPickIndex, i]);
  return (
    <div className={`fan-card ${isPicked ? "is-picked" : ""}`} style={FAN_VARS[i]} data-i={i}>
      <TarotCard
        revealed={false}
        night
        size="sm"
        tabIndex={isCur ? 0 : -1}
        onClick={isPicked ? undefined : handleClick}
        selected={isPicked}
        name={`Lá thứ ${i + 1} trên ${FAN_SIZE}`}
        pressed={isPicked}
      />
    </div>
  );
});

/** Hình trải trên khăn: một lá ở giữa, ba lá thành hàng, hay tam giác (Trở ngại ở đỉnh). */
const SHAPE: Record<SpreadId | "daily", string> = {
  one: "spread-one",
  daily: "spread-one",
  yes_no: "spread-one",
  past_present_path: "spread-row",
  situation_obstacle_advice: "spread-triangle",
  love_three: "spread-row spread-love-three",
  love_five: "spread-love-five",
  celtic_cross: "spread-celtic",
};

interface Props {
  spread: SpreadId | "daily";
  cards: DrawnCard[];
  revealed: Set<number>;
  /** lá đang được Nguyệt nói tới: tay chỉ vào, ánh nến thắp */
  active: number | null;
  /** đang chờ máy chủ rút lá: Nguyệt xào bài (Cinema), dải bài nằm sẵn nhưng còn ẩn */
  shuffling: boolean;
  picking: boolean;
  picked: number[];
  onPick: (i: number) => void;
  /** desktop: cuốn sổ nằm mở sẵn bên phải khăn, hình trải lùi sang trái nhường chỗ */
  docked: boolean;
  /** đang ngẩng lên mặt Nguyệt (Hướng A/B): lớp bàn trượt theo mặt bàn 3D rồi mới gỡ */
  exiting?: boolean;
  /** cuốn sổ của Bấc */
  children?: React.ReactNode;
}

/**
 * Dải bài: 78 lá úp chồng nhau thành một dải dài trên khăn, như người đọc bài trải cả bộ ra bàn. Dải dài hơn
 * màn nên cuộn ngang (vuốt, kéo thanh cuộn, hoặc lăn chuột dọc cũng đi ngang); mở ra ở giữa bộ bài. Mỗi lá lộ ra
 * một khe đủ rộng để chạm trúng; lá hơi gợn lên xuống và nghiêng nhẹ cho khỏi thành một hàng thẳng đơ.
 * Lúc chờ máy chủ rút lá (`veiled`) dải đã nằm đúng chỗ nhưng ẩn; có lá thì cả bộ quét ra từ giữa.
 */
function Ribbon({ picked, onPick, veiled }: { picked: number[]; onPick: (i: number) => void; veiled: boolean }) {
  const zone = useRef<HTMLDivElement>(null);
  // Bàn phím: cả dải là một điểm Tab, đi giữa các lá bằng ←/→ (Home/End tới hai đầu). Mở ra ở lá giữa, đúng chỗ
  // dải cuộn tới, để focus không nằm ở một lá ngoài khung nhìn.
  const [cur, setCur] = useState(Math.floor(FAN_SIZE / 2));
  const focusCard = (i: number, preventScroll = false) =>
    zone.current?.querySelector<HTMLButtonElement>(`.fan-card[data-i="${i}"] .tarot-card`)?.focus({ preventScroll });
  /** lá chưa chọn gần nhất theo hướng dir, không tính các lá trong `taken` */
  const nearest = (from: number, dir: 1 | -1, taken: number[]) => {
    for (let i = from + dir; i >= 0 && i < FAN_SIZE; i += dir) if (!taken.includes(i)) return i;
    return null;
  };
  /** Lá để đi tiếp bằng phím: lá đang giữ chỗ, hoặc lá giữa khung nhìn khi khách đã kéo dải đi chỗ khác. */
  const inView = () => {
    const z = zone.current!.getBoundingClientRect();
    const mid = (i: number) => {
      const r = zone.current!.querySelector(`.fan-card[data-i="${i}"]`)!.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    if (mid(cur) > z.left + z.width * 0.07 && mid(cur) < z.right - z.width * 0.07) return cur;
    const goal = z.left + z.width / 2;
    return FAN_VARS.reduce((a, _, i) => (Math.abs(mid(i) - goal) < Math.abs(mid(a) - goal) ? i : a), 0);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // Alt+← là lùi trang của trình duyệt
    if (veiled || e.altKey || e.ctrlKey || e.metaKey || zone.current?.closest("[inert]")) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, .notebook, .topmenu, [role=dialog]")) return;
    const to =
      e.key === "ArrowRight" ? nearest(inView(), 1, picked)
      : e.key === "ArrowLeft" ? nearest(inView(), -1, picked)
      : e.key === "Home" ? nearest(-1, 1, picked)
      : e.key === "End" ? nearest(FAN_SIZE, -1, picked)
      : undefined;
    if (to === undefined) return;
    e.preventDefault();
    if (to === null) return;
    setCur(to);
    focusCard(to);
  };
  // nghe ở cửa sổ: bấm chuột ra khăn hay ngẩng lên rồi nhìn xuống lại thì focus đã rời dải, mà ←/→ vẫn phải đi được
  const onKeyRef = useRef(onKeyDown);
  useEffect(() => {
    onKeyRef.current = onKeyDown;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const pickedRef = useRef(picked);
  const onPickRef = useRef(onPick);
  useEffect(() => {
    pickedRef.current = picked;
    onPickRef.current = onPick;
  }, [picked, onPick]);

  // lá vừa chọn bị khoá nên mất focus: chuyển sang lá chưa chọn kế bên, không để rơi về <body>
  const pick = useCallback((i: number) => {
    onPickRef.current(i);
    const taken = [...pickedRef.current, i];
    const to = nearest(i, 1, taken) ?? nearest(i, -1, taken);
    if (to === null) return;
    setCur(to);
    requestAnimationFrame(() => focusCard(to, true));
  }, []);
  const pickedSet = useMemo(() => new Set(picked), [picked]);
  // nhìn xuống lại giữa chừng chọn lá: dải nằm đúng chỗ khách đã kéo tới
  const [startAt] = useState(() => (veiled ? null : tableCards.fanScroll));
  const shown = useRef(false);
  // vừa hết ẩn: chồng cả bộ về giữa trước khi trình duyệt kịp vẽ dải trần (không chớp cả dải rồi mới quét)
  useLayoutEffect(() => {
    if (veiled || shown.current || !zone.current) return;
    shown.current = true;
    dealRibbon(zone.current);
  }, [veiled]);
  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    // mở ra ở giữa bộ bài; hai đầu mờ dần để thấy còn bài ở hai bên
    el.scrollLeft = startAt ?? (el.scrollWidth - el.clientWidth) / 2;
    // lăn chuột dọc thì đi ngang trong dải, không lia máy hay cuộn trang. Một nấc chuột là cả trăm pixel nên dải trượt tới
    // chỗ mới chứ không nhảy; có gì khác cuộn dải (kéo chuột, phím mũi tên) thì thôi trượt
    let glide = { raf: 0, to: 0, at: 0, t: 0 };
    const slide = (t: number) => {
      const g = glide;
      g.raf = 0;
      if (Math.abs(el.scrollLeft - g.at) > 2) return;
      const x = g.to + (g.at - g.to) * Math.exp(-Math.min(50, t - g.t) / 70);
      g.t = t;
      g.at = Math.abs(x - g.to) < 0.5 ? g.to : x;
      el.scrollLeft = g.at;
      if (g.at !== g.to) g.raf = requestAnimationFrame(slide);
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const end = el.scrollWidth - el.clientWidth;
      const to = Math.max(0, Math.min(end, (glide.raf ? glide.to : el.scrollLeft) + e.deltaY));
      if (calm()) el.scrollLeft = to;
      else if (glide.raf) glide.to = to;
      else glide = { raf: requestAnimationFrame(slide), to, at: el.scrollLeft, t: performance.now() };
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    // chuột: giữ và kéo để đi dọc dải như vuốt bằng ngón tay; kéo quá vài pixel thì không tính là chọn lá
    let drag: { x: number; left: number; moved: boolean } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: el.scrollLeft, moved: false };
    };
    // kéo bị ngắt (thả chuột ngoài cửa sổ, chuyển cửa sổ, trình duyệt hủy cử chỉ): bỏ kéo, không nuốt cú nhấp nào
    const cancel = () => {
      drag = null;
      el.classList.remove("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      // nút chuột đã nhả mà không có pointerup (thả ngoài cửa sổ): dừng kéo, không trượt dải theo con trỏ
      if (e.pointerType === "mouse" && e.buttons === 0) return cancel();
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        el.classList.add("is-dragging");
      }
      if (drag.moved) el.scrollLeft = drag.left - dx;
    };
    const onUp = () => {
      if (drag?.moved) {
        // nuốt cú nhấp ngay sau khi thả, để lá dưới con trỏ không bị chọn
        // (gỡ ngay ở nhịp sau: thả chuột ngoài dải thì không có cú nhấp nào, đừng để nó nuốt cú nhấp thật sau đó)
        const swallow = (ev: MouseEvent) => ev.stopPropagation();
        el.addEventListener("click", swallow, { capture: true });
        setTimeout(() => {
          el.removeEventListener("click", swallow, { capture: true });
          el.classList.remove("is-dragging");
        }, 0);
      }
      drag = null;
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    return () => {
      el.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(glide.raf);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, [startAt]);
  return (
    // data-focus-next: hộp thoại nói xong mà không có nút thì focus về lá đầu tiên của dải, không rơi về body
    // data-scrollable: vuốt / lăn trong dải không tính là đổi góc máy
    <div
      ref={zone}
      className={`fan-zone ${veiled ? "is-veiled" : ""}`}
      role="group"
      aria-label="Dải bài úp, 78 lá"
      aria-hidden={veiled || undefined}
      data-focus-next
      data-scrollable
    >
      <div className="fan-ribbon">
        {FAN_VARS.map((_, i) => (
          <RibbonCard key={i} i={i} isPicked={pickedSet.has(i)} isCur={i === cur} onPickIndex={pick} />
        ))}
      </div>
    </div>
  );
}

/** Chờ ngón tay lâu nhất chừng này rồi lá tự lật. */
const TOUCH_WAIT_MS = 1100;

const Slot = memo(function Slot({ c, i, revealed, still, active, onZoom }: { c: DrawnCard; i: number; revealed: boolean; still: boolean; active: boolean; onZoom: (i: number) => void }) {
  // quầng sáng trên khăn và quầng viền lá đổi theo tâm trạng của lá khi Nguyệt đang nói tới nó
  const mood = revealed ? cardMood(c.card.slug, c.reversed) : "candle";
  const handleZoom = useCallback(() => onZoom(i), [onZoom, i]);
  const ref = useRef<HTMLDivElement>(null);
  // ngón tay Nguyệt chạm tới thì lá mới lật (armRig.touch). Lá làm rõ không có tay chỉ, và khách giảm chuyển động, thì lật ngay;
  // tay tới chậm quá (máy yếu, khách ngẩng lên giữa chừng) thì cũng không bắt khách chờ
  const [open, setOpen] = useState(revealed);
  useEffect(() => {
    if (!revealed || open) return;
    let t0 = performance.now();
    const wait = c.clarifier || calm() ? 0 : TOUCH_WAIT_MS;
    const look = () => {
      if (armRig.busy) t0 = performance.now(); // nàng còn đang đặt bài thì chưa tính giờ chờ
      if (armRig.touch === i || (!armRig.busy && performance.now() - t0 >= wait)) setOpen(true);
      else raf = requestAnimationFrame(look);
    };
    let raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [revealed, open, c, i]);
  // lật xong nửa vòng thì mặt lá loé lên và vòng bụi bung ra sau lá; lá đã lật từ trước (mở lại góc bàn) thì nằm im
  useEffect(() => {
    if (!open || still || !ref.current) return;
    playSound("lat");
    return burst(ref.current, "reveal", mood === "moon" ? "moon" : (c.card.suit ?? "candle"));
  }, [open, still, mood, c]);
  return (
    // data-num: số thứ tự hiện trên lá ở hình trải đông lá (Thập tự Celtic), nơi không đủ chỗ cho chú thích
    <div ref={ref} className={`table-slot ${active ? "is-active" : ""} mood-${mood}`} data-pos={i} data-num={i + 1}>
      <TarotCard
        drawn={c}
        revealed={open}
        still={still}
        label={c.positionLabel}
        highlight={active}
        size="table"
        // lá đã lật: chạm để nhấc lên xem to (bàn đông lá thì lá trên khăn nhỏ, tranh khó nhìn)
        onClick={revealed ? handleZoom : undefined}
        name={revealed ? `Xem to: ${c.positionLabel}, ${c.card.name_en}${c.reversed ? " ngược" : ""}` : undefined}
      />
    </div>
  );
});

/**
 * Lá nhấc lên xem to: tranh cỡ lớn giữa màn trên nền tối, kèm vị trí và tên lá. Chạm ra ngoài, nút "Đặt lá xuống"
 * hay Esc thì đặt lại; focus về đúng lá vừa nhấc.
 */
function CardZoom({ c, onClose }: { c: DrawnCard; onClose: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    // Bắt phím ở pha capture của window, trước mọi trình nghe khác: lớp phủ đang mở thì phím không tới hộp thoại,
    // máy quay (↑/↓) hay dải bài phía sau. Tab chỉ quay vòng trong lớp phủ (WCAG 2.4.3). Hành động mặc định của nút
    // (Enter/Space bấm "Đặt lá xuống") vẫn chạy vì chỉ chặn lan truyền, không chặn mặc định.
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab") {
        const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [])];
        if (!items.length) return;
        const at = items.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      back?.focus({ preventScroll: true });
    };
  }, [onClose]);
  return createPortal(
    // tên lớp phủ lấy từ chú thích bên dưới (aria-labelledby), để tên lá tiếng Anh mang lang="en"
    <div ref={rootRef} className="card-zoom" role="dialog" aria-modal="true" aria-labelledby="card-zoom-title" onClick={onClose}>
      <div className="card-zoom-body" onClick={(e) => e.stopPropagation()}>
        <CardFace card={c.card} size="xl" reversed={c.reversed} />
        <div className="card-zoom-caption" id="card-zoom-title">
          <span className="tarot-pos">
            {c.positionLabel}
            {c.reversed && <span className="tarot-rev"> · ngược</span>}
          </span>
          {/* khoảng trắng để tên đọc của lớp phủ không dính chữ ("ngượcThe Moon"); cột flex bỏ qua nó khi vẽ */}{" "}
          <span className="card-zoom-name" lang="en">
            {c.card.name_en}
          </span>
        </div>
        <button ref={closeRef} type="button" className="btn-pixel btn-ghost" onClick={onClose}>
          Đặt lá xuống
        </button>
      </div>
    </div>,
    document.body,
  );
}

/** Lớp DOM của cảnh mặt bàn: lá, dải bài để chọn, tay Nguyệt. Khăn và nến nằm ở cảnh 3D phía sau. */
export function TableView({ spread, cards, revealed, active, shuffling, picking, picked, onPick, docked, exiting = false, children }: Props) {
  const fieldRef = useRef<HTMLDivElement>(null);
  // Ghi nhớ các lá đã lật sẵn khi mở lại góc bàn để chúng nằm im, không chạy lại hoạt ảnh lật lá
  const [initiallyRevealed] = useState(() => new Set(revealed));
  const field = (extra = "") => `table-field ${docked ? "has-notebook" : ""} is-synced ${exiting ? "is-exiting" : ""} ${extra}`;
  const [zoom, setZoom] = useState<number | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  // hình trải vừa thay chỗ dải bài: Nguyệt đặt từng lá xuống (chạy trước khi trình duyệt vẽ, để lá không chớp ở ô đích)
  const settled = !shuffling && !picking;
  useLayoutEffect(() => {
    if (settled && fieldRef.current) placeCards(fieldRef.current);
  }, [settled]);
  useLayoutEffect(() => {
    if (revealed.size) hurryCards();
  }, [revealed]);
  // Gắn phần tử vào tableRig trước khi trình duyệt vẽ khung đầu tiên (chặn chớp ở dy = 0 và đồng bộ 0 khung trễ với CameraRig)
  useLayoutEffect(() => {
    tableRig.bind(fieldRef.current);
    return () => tableRig.bind(null);
  }, [shuffling, picking]);
  // Ngẩng lên thì hộp thoại thấp lại, vùng bàn cao thêm và cả hình trải tụt xuống theo: giữ vùng bàn cao như lúc còn nhìn bàn
  const tall = useRef(0);
  useEffect(() => {
    const el = fieldRef.current;
    if (exiting || !el) return;
    const seen = new ResizeObserver(() => (tall.current = el.offsetHeight));
    seen.observe(el);
    return () => seen.disconnect();
  }, [exiting, settled]);
  useLayoutEffect(() => {
    const el = fieldRef.current;
    if (!exiting || !el) return;
    if (tall.current) el.style.marginBottom = `${Math.max(0, el.offsetHeight - tall.current)}px`;
    return () => {
      el.style.marginBottom = "";
    };
  }, [exiting]);
  // vừa ngẩng lên: đo chỗ nằm của các lá trước khi máy rời góc bàn, để cảnh vẽ tiếp đúng chỗ ấy trên khăn nghiêng
  useLayoutEffect(() => {
    if (!exiting || !fieldRef.current) return;
    settleTable();
    if (settled) captureSpots(fieldRef.current);
    else captureFan(fieldRef.current);
  }, [exiting, settled]);
  const main = useMemo(() => cards.map((c, i) => ({ c, i })).filter(({ c }) => !c.clarifier), [cards]);
  const extra = useMemo(() => cards.map((c, i) => ({ c, i })).filter(({ c }) => c.clarifier), [cards]);

  if (shuffling || picking) {
    // Hai bước (xào, chọn) chung một cây để dải bài không bị dựng lại giữa chừng.
    return (
      <div ref={fieldRef} className={field()} inert={exiting || undefined}>
        {/* bộ đếm và lời nhắc chung một tấm mực, ngay trên dải bài; lúc chờ vẫn giữ chỗ (ẩn) để dải không xê dịch */}
        <div className={`table-count ${shuffling ? "is-veiled" : ""}`} aria-hidden={shuffling || undefined}>
          <span aria-live="polite">
            Đã chọn {picked.length}/{cards.length}
          </span>
          <span className="fan-hint">Cả bộ 78 lá · kéo ngang để xem hết</span>
        </div>
        <Ribbon picked={picked} onPick={onPick} veiled={shuffling} />
        {/* sổ không bao giờ ẩn hẳn, kể cả lúc đang chờ lá */}
        {children}
      </div>
    );
  }

  // lá đang được nói đã lật thì cả bàn mang tâm trạng của lá ấy: lá nặng hay ngược tối và lạnh đi, lá sáng ấm lên
  const activeCard = active !== null && revealed.has(active) ? cards[active] : null;
  const mood: CardMood = activeCard ? cardMood(activeCard.card.slug, activeCard.reversed) : "candle";
  return (
    <div ref={fieldRef} className={field(extra.length ? "has-extra" : "")} inert={exiting || undefined}>
      {/* hai lớp ánh sáng phủ cảnh (dưới lá, chú thích và hộp thoại), mờ vào mờ ra khi đổi lá */}
      {/* key: không có thì React dùng lại thẻ .table-count của dải bài làm lớp này, và bàn sầm tối 0,9 giây lúc đặt lá */}
      <div key="moon" className="table-mood is-moon" data-on={mood === "moon"} aria-hidden />
      <div className="table-mood is-warm" data-on={mood === "warm"} aria-hidden />
      <Arms />
      <div className={`table-spread ${SHAPE[spread]}`}>
        {main.map(({ c, i }) => (
          <Slot key={`${c.card.id}-${i}`} c={c} i={i} revealed={revealed.has(i)} still={initiallyRevealed.has(i)} active={active === i} onZoom={setZoom} />
        ))}
      </div>
      {extra.length > 0 && (
        <div className="table-spread spread-clarifiers" role="group" aria-label="Lá rút thêm">
          {extra.map(({ c, i }) => (
            // hàng làm rõ nằm sát dưới chú thích hàng trên: tay đưa vào sẽ che chữ, nên chỉ thắp lá bằng ánh nến
            <Slot key={`${c.card.id}-${i}`} c={c} i={i} revealed={revealed.has(i)} still={initiallyRevealed.has(i)} active={active === i} onZoom={setZoom} />
          ))}
        </div>
      )}
      {zoom !== null && cards[zoom] && <CardZoom c={cards[zoom]} onClose={closeZoom} />}
      {children}
    </div>
  );
}
