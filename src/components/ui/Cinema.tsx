"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { preloadHand } from "@/lib/placeCards";

const SHEET = { shuffle: "/assets/table/shuffle.png", down: "/assets/table/laydown.png" };

/**
 * Cảnh cận bàn tay Nguyệt xào bài (tay dựng khối trong Blender: art/blender, vẽ nốt trong Aseprite: art/aseprite/nguyet_shuffle), chạy trong lúc
 * máy chủ rút lá. Có lá thì layDeck() cho nàng đặt luôn cả bộ xuống khăn, rồi dealRibbon() nhấc chính bộ ấy ra giữa bàn và quét thành dải.
 * Màn rộng là dải dọc mép trái và cả bàn lia sang phải nhường chỗ; màn hẹp là một khung giữa bàn. Chỉ là hình: lá đã rút ở máy chủ.
 * Chưa mở lần nào thì không dựng, để nhịp khép không chạy lúc vào trang.
 */
export function Cinema({ shuffling }: { shuffling: boolean }) {
  const [opened, setOpened] = useState(shuffling);
  // nạp sẵn các dải hình khi vừa vào nhà, để cảnh mở ra là có hình ngay
  useEffect(() => {
    for (const src of Object.values(SHEET)) new Image().src = assetUrl(src);
    preloadHand();
  }, []);
  if (shuffling && !opened) setOpened(true);
  if (!opened) return null;
  return (
    <div className={`cinema is-shuffle ${shuffling ? "" : "is-out"}`} aria-hidden>
      <div className="cinema-strip" style={{ backgroundImage: `url("${assetUrl(SHEET.shuffle)}")` }} />
      <div className="cinema-strip is-down" style={{ backgroundImage: `url("${assetUrl(SHEET.down)}")` }} />
    </div>
  );
}

/** Một vòng xào, và dải đặt cả bộ xuống khăn: 24 khung, 16 hình mỗi giây, thêm một khung cuối chỉ còn khăn. */
const LOOP_MS = 1000;
const LAY_FRAMES = 24;
const LAY_MS = 1500;
/** Tới đây tay đã rút khỏi khung: nhấc bộ bài đi luôn, không để khách nhìn một ô đứng yên. */
const LAY_DONE = 0.82;

/**
 * Xào xong đặt xuống luôn: chờ hết vòng xào đang chạy rồi nối thẳng sang dải đặt bộ bài (khung đầu của dải là khung kế tiếp của vòng
 * xào), nên tay và máy quay đi liền một mạch. Xong khi bộ bài đã nằm trên khăn và tay đã rút.
 */
export async function layDeck() {
  const shot = document.querySelector(".cinema.is-shuffle:not(.is-out)");
  const loop = shot?.querySelector(".cinema-strip")?.getAnimations()[0];
  if (!loop) return; // khách chọn giảm chuyển động: không có cảnh xào
  const delay = LOOP_MS - (Number(loop.currentTime) % LOOP_MS);
  const lay = shot!.querySelector(".is-down")!.animate(
    [
      { opacity: 1, backgroundPositionX: "0%" },
      { opacity: 1, backgroundPositionX: `${((LAY_FRAMES - 1) / LAY_FRAMES) * 100}%` },
    ],
    { duration: LAY_MS, delay, easing: `steps(${LAY_FRAMES}, jump-none)`, fill: "forwards" },
  );
  await new Promise((r) => setTimeout(r, delay + LAY_MS * LAY_DONE));
  // giữ khung cuối tới khi ô cận khép hẳn, rồi trả về vòng xào cho lần sau
  setTimeout(() => lay.cancel(), LAY_MS);
}

/** Bộ bài nhấc khỏi ô cận, xoay dọc lại và đáp xuống giữa bàn; đáp xong thì quét ra. */
const LIFT_MS = 560;
/** Bộ bài thật nằm yên một thoáng ở chỗ bộ bài trong tranh rồi mới nhấc: dựng dải 78 lá có thể khựng một nhịp. */
const HOLD_MS = 90;
const DEAL_MS = 620;
/** Bộ bài đang nằm ở đâu trong tranh 200×432 của ô cận: tâm, bề dài (nằm ngang), bề cao (đã rút ngắn theo phối cảnh). */
const DECK = { x: 112.5, y: 202, long: 117, wide: 50 };

function liftDeck(card: { width: number; height: number }, x: number, y: number) {
  const shot = document.querySelector<HTMLElement>(".cinema.is-shuffle");
  const strip = shot?.querySelector<HTMLElement>(".is-down");
  if (!shot || !strip?.getAnimations().length) return false;
  const r = strip.getBoundingClientRect();
  const k = r.width / 200;
  const py = parseFloat(getComputedStyle(shot).getPropertyValue("--py")) / 100;
  // bộ bài trong tranh nhường chỗ cho bộ bài thật: khung cuối của dải chỉ còn khăn
  strip.animate([{ opacity: 1, backgroundPositionX: "100%" }, { opacity: 1, backgroundPositionX: "100%" }], { duration: LIFT_MS + HOLD_MS });
  const deck = document.createElement("div");
  deck.className = "deck-lift";
  deck.style.cssText = `width:${card.width}px;height:${card.height}px;background-image:url("${assetUrl("/assets/cards/card_back.png")}")`;
  document.querySelector(".stage-root")!.append(deck);
  const at = (cx: number, cy: number, turn: number, sx: number, sy: number) =>
    `translate(${(cx - card.width / 2).toFixed(1)}px, ${(cy - card.height / 2).toFixed(1)}px) rotate(${turn}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  const x0 = r.left + DECK.x * k;
  const y0 = r.top + (r.height - 432 * k) * py + DECK.y * k;
  const [sx, sy] = [(DECK.wide * k) / card.width, (DECK.long * k) / card.height];
  deck.animate(
    [
      { transform: at(x0, y0, -90, sx, sy), easing: "cubic-bezier(0.3, 0, 0.5, 1)" },
      { offset: 0.22, transform: at(x0, y0 - 16, -88, sx * 1.06, sy * 1.06), easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
      { transform: at(x, y, 0, 1, 1) },
    ],
    { duration: LIFT_MS, delay: HOLD_MS, fill: "both" },
  ).onfinish = () => deck.remove();
  return true;
}

/** Cả bộ từ ô cận ra giữa bàn rồi quét ra hai bên thành dải. Gọi trong layout effect, ngay khi dải hết ẩn, để không chớp dải trần. */
export function dealRibbon(zone: HTMLElement) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const z = zone.getBoundingClientRect();
  const mid = z.left + z.width / 2;
  const cards = [...zone.querySelectorAll<HTMLElement>(".fan-card")].map((el) => ({ el, r: el.getBoundingClientRect() }));
  const middle = cards[cards.length >> 1].r;
  const face = zone.querySelector<HTMLElement>(".tarot-card")!;
  // cả bàn đang lia về chỗ cũ khi ô cận khép: nhắm tới chỗ dải sẽ đứng, không phải chỗ nó đang ở
  const field = zone.closest<HTMLElement>(".table-field");
  const pan = parseFloat((field && getComputedStyle(field).translate) || "") || 0;
  const lifted = liftDeck({ width: face.offsetWidth, height: face.offsetHeight }, mid - pan, middle.top + middle.height / 2);
  const delay = lifted ? HOLD_MS + LIFT_MS - 40 : 0;
  // 78 cái bóng chồng một chỗ thành một khối đen: cất bóng tới khi dải đã quét ra; dòng đếm lá cũng chờ tới lúc ấy
  zone.classList.add("is-dealing");
  setTimeout(() => zone.classList.remove("is-dealing"), delay + DEAL_MS * 0.4);
  zone.parentElement?.querySelector(".table-count")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay, fill: "backwards" });
  for (const { el, r } of cards) {
    // lá ngoài tầm nhìn đứng sẵn ở chỗ của nó; lá sát mép thì đi cùng, không thì bóng của nó lộ ra trước khi dải quét tới
    const near = r.right >= z.left - r.width && r.left <= z.right + r.width;
    const dx = near ? mid - (r.left + r.width / 2) : 0;
    const stacked = `translate(${dx.toFixed(1)}px, 0)`;
    el.firstElementChild?.animate(
      [
        { transform: stacked, opacity: 0, easing: "step-start" },
        { offset: 0.001, transform: stacked, opacity: 1, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        { transform: "none", opacity: 1 },
      ],
      { duration: DEAL_MS, delay, fill: "backwards" },
    );
  }
}

/** Chọn đủ lá: các lá còn lại được gạt sang trái, nối nhau ra khỏi bàn, chỉ còn những lá khách đã chọn. */
const SWEEP_MS = 380;
const SWEEP_WAVE = 200;
export async function sweepRibbon(picked: number[]) {
  const zone = document.querySelector<HTMLElement>(".fan-zone");
  if (!zone || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const z = zone.getBoundingClientRect();
  zone.querySelectorAll<HTMLElement>(".fan-card").forEach((el, i) => {
    if (picked.includes(i)) return;
    const r = el.getBoundingClientRect();
    const out = r.right < z.left || r.left > z.right;
    el.firstElementChild?.animate([{ transform: "none" }, { transform: `translate(${-(z.width + r.width * 2).toFixed(0)}px, 0)` }], {
      duration: out ? 1 : SWEEP_MS,
      delay: out ? 0 : ((r.left - z.left) / z.width) * SWEEP_WAVE,
      easing: "cubic-bezier(0.55, 0, 0.85, 0.5)",
      fill: "forwards",
    });
  });
  await new Promise((r) => setTimeout(r, SWEEP_MS + SWEEP_WAVE - 60));
}
