"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { CARD_BACK_NIGHT } from "./TarotCard";
import { clamp, createHand, GRIP_CARD, mix, preloadHand, smooth } from "@/lib/nguyetHand";
import { playSound, startShuffle, stopShuffle } from "@/lib/sound";

const SHEET = { shuffle: "/assets/table/shuffle.webp", down: "/assets/table/laydown.webp" };

/**
 * Cảnh cận bàn tay Nguyệt xào bài (tay dựng khối trong Blender: art/blender, vẽ nốt trong Aseprite: art/aseprite/nguyet_shuffle), chạy trong lúc
 * máy chủ rút lá. Có lá thì layDeck() cho nàng đặt luôn cả bộ xuống khăn, rồi dealRibbon() cho tay nàng kéo chính bộ ấy ra bàn và vuốt thành dải.
 * Màn rộng là dải dọc mép trái và cả bàn lia sang phải nhường chỗ; màn hẹp là một khung giữa bàn. Chỉ là hình: lá đã rút ở máy chủ.
 * Chưa mở lần nào thì không dựng, để nhịp khép không chạy lúc vào trang.
 */
export function Cinema({ shuffling }: { shuffling: boolean }) {
  const [opened, setOpened] = useState(shuffling);
  // nạp sẵn các dải hình khi vừa vào nhà, để cảnh mở ra là có hình ngay
  useEffect(() => {
    for (const src of [...Object.values(SHEET), CARD_BACK_NIGHT]) new Image().src = assetUrl(src);
    preloadHand();
  }, []);
  // tiếng xào chạy cùng nhịp với tranh; không có cảnh xào (giảm chuyển động) thì không có tiếng
  useEffect(() => {
    const loop = shuffling && document.querySelector(".cinema.is-shuffle .cinema-strip")?.getAnimations()[0];
    if (!loop) return;
    startShuffle((Number(loop.currentTime) % LOOP_MS) / 1000);
    return () => stopShuffle();
  }, [shuffling]);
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
/** Bộ bài chạm khăn ở khung thứ mười sáu của dải. */
const LAND_MS = (15 / LAY_FRAMES) * LAY_MS;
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
  stopShuffle(delay / 1000);
  playSound("datBo", (delay + LAND_MS) / 1000);
  await new Promise((r) => setTimeout(r, delay + LAY_MS * LAY_DONE));
  // giữ khung cuối tới khi ô cận khép hẳn, rồi trả về vòng xào cho lần sau
  setTimeout(() => lay.cancel(), LAY_MS);
}

/** Bộ bài thật nằm yên một thoáng ở chỗ bộ bài trong tranh: dựng dải 78 lá có thể khựng một nhịp. */
const HOLD_MS = 90;
/** Tay xuống tới bộ bài (ô cận khép trong lúc ấy), kéo nó xoay dọc về mép trái dải, vuốt sang phải, rồi rút lên. */
const REACH_MS = 440;
const DRAG_MS = 560;
const DEAL_MS = 980;
const LEAVE_MS = 400;
/** Gom phần còn lại của bộ bài về mép trái, rồi mang đi khỏi mép trên màn. */
const GATHER_MS = 640;
const CARRY_OFF_MS = 480;
/** Bộ bài đang nằm ở đâu trong tranh 200×432 của ô cận: tâm, bề dài (nằm ngang), bề cao (đã rút ngắn theo phối cảnh). */
const DECK = { x: 112.5, y: 202, long: 117, wide: 50 };
/** Tay lớn hơn cỡ vừa một lá chừng này: nàng úp cả lòng bàn tay lên bộ bài. */
const PALM = 1.25;
/** Lá nằm sâu trong xấp hơn chừng này lá thì ẩn. */
const BURIED = 5;

const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Đo dải: những lá đang ở trong tầm nhìn, chỗ tay bắt đầu và kết thúc đường vuốt (chừa hai đầu dải mờ dần). */
function measure(zone: HTMLElement) {
  const z = zone.getBoundingClientRect();
  const face = zone.querySelector<HTMLElement>(".tarot-card")!;
  const card = { w: face.offsetWidth, h: face.offsetHeight };
  const cards = [...zone.querySelectorAll<HTMLElement>(".fan-card")].map((el, i) => {
    const r = el.firstElementChild!.getBoundingClientRect();
    return { i, el, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, near: r.right >= z.left - card.w && r.left <= z.right + card.w };
  });
  const near = cards.filter((c) => c.near);
  return { cards, near, card, step: near[1].x - near[0].x, y: near[near.length >> 1].y, left: z.left + z.width * 0.07 + card.w * 0.6, right: z.right - z.width * 0.07 - card.w * 0.5, end: Math.max(...near.map((c) => c.x)) };
}

/** Kéo lá đi ngang dx px trên màn: lá nằm trong vỏ nghiêng (--tilt), trượt thẳng theo vỏ thì cả xấp lệch lên lệch xuống. */
function slider(el: HTMLElement) {
  const a = (parseFloat(el.style.getPropertyValue("--tilt")) * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  return (dx: number) => `translate(${(dx * ca).toFixed(1)}px, ${(-dx * sa).toFixed(1)}px)`;
}

/** Cả bộ bài úp, dày cạnh, nằm trên lớp trên cùng để đi qua ô cận và ra khỏi màn. */
function deckAt(card: { w: number; h: number }) {
  const deck = document.createElement("div");
  deck.className = "deck-lift";
  deck.style.cssText = `width:${card.w}px;height:${card.h}px;background-image:url("${assetUrl("/assets/cards/card_back.png")}")`;
  document.querySelector(".stage-root")!.append(deck);
  const at = (cx: number, cy: number, turn = 0, sx = 1, sy = 1) =>
    `translate(${(cx - card.w / 2).toFixed(1)}px, ${(cy - card.h / 2).toFixed(1)}px) rotate(${turn}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  return { deck, at };
}

/**
 * Trải dải: tay Nguyệt úp lên bộ bài vừa đặt trong ô cận, kéo về mép trái rồi vuốt một đường sang phải, lá rơi lại sau tay thành dải.
 * Gọi trong layout effect, ngay khi dải hết ẩn, để không chớp dải trần.
 */
export function dealRibbon(zone: HTMLElement) {
  const shot = document.querySelector<HTMLElement>(".cinema.is-shuffle");
  const strip = shot?.querySelector<HTMLElement>(".is-down");
  if (still() || !shot || !strip?.getAnimations().length) return;
  const m = measure(zone);
  // cả bàn đang lia về chỗ cũ khi ô cận khép: nhắm tới chỗ dải sẽ đứng, không phải chỗ nó đang ở
  const field = zone.closest<HTMLElement>(".table-field");
  const pan = parseFloat((field && getComputedStyle(field).translate) || "") || 0;
  const [left, right, end] = [m.left - pan, m.right - pan, m.end - pan];

  const r = strip.getBoundingClientRect();
  const k = r.width / 200;
  const py = parseFloat(getComputedStyle(shot).getPropertyValue("--py")) / 100;
  const x0 = r.left + DECK.x * k;
  const y0 = r.top + (r.height - 432 * k) * py + DECK.y * k;
  const drag = HOLD_MS + REACH_MS;
  const deal = drag + DRAG_MS;
  // bộ bài trong tranh nhường chỗ cho bộ bài thật: khung cuối của dải chỉ còn khăn
  strip.animate([{ opacity: 1, backgroundPositionX: "100%" }, { opacity: 1, backgroundPositionX: "100%" }], { duration: deal });
  const { deck, at } = deckAt(m.card);
  deck.animate([{ transform: at(x0, y0, -90, (DECK.wide * k) / m.card.w, (DECK.long * k) / m.card.h) }, { transform: at(left, m.y) }], {
    duration: DRAG_MS,
    delay: drag,
    easing: "cubic-bezier(0.45, 0, 0.3, 1)",
    fill: "both",
  });
  // rời ánh sáng của ô cận sang ánh nến trên bàn: bộ bài sẫm dần về đúng màu lá trong dải
  deck.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DRAG_MS, delay: drag, fill: "both", pseudoElement: "::after" });
  setTimeout(() => deck.remove(), deal + 40);
  playSound("trai", deal / 1000);

  // Đừng cất bóng của lá lúc trải rồi trả lại: đổi 78 cái bóng nhòe giữa chừng là khựng hình.
  // Dòng đếm lá chờ tới lúc dải bung ra.
  zone.parentElement?.querySelector(".table-count")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: deal + DEAL_MS * 0.5, fill: "backwards" });
  /** Tay (và xấp bài dưới tay) ở đâu sau u phần đường vuốt. */
  const sweep = (u: number) => mix(left, end, smooth(u));
  const N = 24;
  const top = m.near[m.near.length - 1];
  // chỉ hoạt ảnh các lá trong tầm nhìn: lá ngoài khung đứng sẵn đúng chỗ của nó, bỏ ~56 hoạt ảnh rỗng
  for (const c of m.near) {
    const { el, x } = c;
    const own = x - pan;
    const move = slider(el);
    const frames: Keyframe[] = [{ transform: "none", opacity: 0, easing: "step-start" }];
    // lá nằm trước chỗ tay đặt thì trượt ra ngay nhịp đầu
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const dx = own < left ? (left - own) * (1 - smooth(clamp(u * 3))) : Math.min(0, sweep(u) - own);
      // trong xấp chỉ lá trên cùng và mấy lá sắp rơi ra là hiện: ba chục cái bóng chồng một chỗ thành một mảng đen
      const buried = c !== top && own - sweep(u) > BURIED * m.step;
      frames.push({ offset: 0.001 + 0.999 * u, transform: move(dx), opacity: buried ? 0 : 1 });
    }
    el.firstElementChild?.animate(frames, { duration: DEAL_MS, delay: deal, fill: "backwards" });
  }

  const palm = (m.card.w / GRIP_CARD) * PALM;
  const low = m.card.h * 0.5;
  const base = m.y + low;
  // tay tới mép phải của dải thì nhấc lên, phần dải khuất bên ngoài tự chạy nốt
  let off = 1;
  while (off > 0.5 && sweep(off) > right) off -= 0.02;
  const leave = deal + DEAL_MS * off;
  createHand(document.querySelector(".stage-root")!).play((t) => {
    if (t < drag) {
      const u = smooth(clamp((t - HOLD_MS) / REACH_MS));
      return { x: mix(x0 - 40, x0, u), y: mix(-50, y0 + low * 0.7, u), k: palm, frame: u < 0.6 ? 8 : u < 0.9 ? 7 : 6, lift: 1 - u };
    }
    if (t < deal) {
      const u = ease((t - drag) / DRAG_MS);
      return { x: mix(x0, left, u), y: mix(y0 + low * 0.7, base, u), k: palm, frame: 5, lift: 0 };
    }
    if (t < leave) return { x: sweep((t - deal) / DEAL_MS), y: base, k: palm, frame: 5, lift: 0 };
    // rời khăn mà vẫn còn đà của đường vuốt
    const u = clamp((t - leave) / LEAVE_MS);
    return { x: sweep(off) + 60 * smooth(Math.min(1, u * 1.4)), y: mix(base, -60, u * u), k: palm, frame: u < 0.16 ? 6 : u < 0.36 ? 7 : 8, lift: Math.min(1, u * 1.6) };
  }, leave + LEAVE_MS);
}

/** Cùng đường cong với cubic-bezier(0.45, 0, 0.3, 1) của bộ bài, để tay không trượt khỏi nó. */
function ease(x: number) {
  let s = x;
  for (let i = 0; i < 6; i++) {
    const v = 3 * s * (1 - s) ** 2 * 0.45 + 3 * s * s * (1 - s) * 0.3 + s ** 3;
    const d = 3 * (1 - s) ** 2 * 0.45 + 6 * s * (1 - s) * (0.3 - 0.45) + 3 * s * s * (1 - 0.3);
    s = clamp(s - (v - x) / Math.max(d, 0.05));
  }
  return 3 * s * s * (1 - s) + s ** 3;
}

/**
 * Chọn đủ lá: tay Nguyệt vuốt ngược từ phải về trái, gom phần còn lại thành xấp rồi mang đi khỏi mép trên màn; chỉ còn những lá khách đã
 * chọn nằm lại. Xong khi xấp bài vừa rời khăn.
 */
export async function gatherRibbon(picked: number[]) {
  const zone = document.querySelector<HTMLElement>(".fan-zone");
  if (!zone || still()) return;
  const m = measure(zone);
  const REACH = 360;
  playSound("gom", REACH / 1000);
  const sweep = (u: number) => mix(m.end, m.left, smooth(u));
  const N = 20;
  zone.parentElement?.querySelector(".table-count")?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" });
  const pickedSet = new Set(picked);
  let last: (typeof m.near)[number] | undefined;
  for (let k = m.near.length - 1; k >= 0; k--) {
    if (!pickedSet.has(m.near[k].i)) {
      last = m.near[k];
      break;
    }
  }
  for (const c of m.cards) {
    if (pickedSet.has(c.i)) continue;
    if (c.near) {
      const move = slider(c.el);
      const frames: Keyframe[] = [];
      for (let j = 0; j <= N; j++) {
        const u = j / N;
        const dx = c.x < m.left ? (m.left - c.x) * smooth(clamp(u * 3 - 2)) : Math.min(0, sweep(u) - c.x);
        frames.push({ transform: move(dx), opacity: c !== last && c.x - sweep(u) > BURIED * m.step ? 0 : 1 });
      }
      c.el.firstElementChild?.animate(frames, { duration: GATHER_MS, delay: REACH, fill: "both" });
    }
    // gom xong thì xấp bài thật (deckAt) thay chỗ chúng
    c.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: REACH + GATHER_MS, fill: "forwards" });
  }
  const palm = (m.card.w / GRIP_CARD) * PALM;
  const base = m.y + m.card.h * 0.5;
  const lift = REACH + GATHER_MS;
  const top = -m.card.h;
  const start = Math.min(m.end, m.right);
  createHand(document.querySelector(".stage-root")!).play((t) => {
    if (t < REACH) {
      const u = smooth(t / REACH);
      return { x: mix(start + 30, start, u), y: mix(-50, base, u), k: palm, frame: u < 0.6 ? 8 : u < 0.9 ? 7 : 6, lift: 1 - u };
    }
    if (t < lift) return { x: Math.min(start, sweep((t - REACH) / GATHER_MS)), y: base, k: palm, frame: 5, lift: 0 };
    const u = (t - lift) / CARRY_OFF_MS;
    return { x: m.left, y: mix(base, top + m.card.h * 0.5, u * u), k: palm, frame: u < 0.15 ? 4 : 3, lift: Math.min(1, u * 1.5) };
  }, lift + CARRY_OFF_MS);
  await new Promise((done) => setTimeout(done, lift));
  const { deck, at } = deckAt(m.card);
  const path = Array.from({ length: 13 }, (_, i) => ({ transform: at(m.left, mix(m.y, top, (i / 12) ** 2)) }));
  void deck.animate(path, { duration: CARRY_OFF_MS, fill: "forwards" }).finished.then(() => deck.remove());
  // tay mang xấp bài khuất rồi mới quay lại với các lá đã chọn; hình trải thay chỗ dải trong lúc ấy
  await new Promise((done) => setTimeout(done, CARRY_OFF_MS * 0.8));
}
