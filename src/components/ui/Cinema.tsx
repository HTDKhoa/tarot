"use client";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { OPEN_MS, placeLoop, placeTurns } from "@/lib/cinema";

const SHEET = { shuffle: "/assets/table/shuffle.png", down: "/assets/table/laydown.png", place: "/assets/table/place.png" };

/** Một cảnh cận: mở ra khi `on`, khép lại khi thôi. Chưa mở lần nào thì không dựng, để nhịp khép không chạy lúc vào trang. */
function Shot({ kind, on, style }: { kind: "shuffle" | "place"; on: boolean; style?: React.CSSProperties }) {
  const [opened, setOpened] = useState(on);
  if (on && !opened) setOpened(true);
  if (!opened) return null;
  return (
    <div className={`cinema is-${kind} ${on ? "" : "is-out"}`} aria-hidden>
      <div className="cinema-strip" style={{ ...style, backgroundImage: `url("${assetUrl(SHEET[kind])}")` }} />
      {kind === "shuffle" && <div className="cinema-strip is-down" style={{ backgroundImage: `url("${assetUrl(SHEET.down)}")` }} />}
    </div>
  );
}

/**
 * Hai cảnh cận bàn tay Nguyệt (tay dựng khối trong Blender: art/blender, vẽ nốt trong Aseprite: art/aseprite/nguyet_shuffle). `shuffling`: nàng xào bài trong lúc máy chủ rút
 * lá, có lá thì layDeck() cho nàng đặt luôn cả bộ xuống khăn. `placing`: nàng đặt từng lá khách vừa chọn xuống khăn, mỗi lá một vòng. Màn rộng là dải dọc mép trái và cả bàn lia sang
 * phải nhường chỗ; màn hẹp là một khung giữa bàn. Chỉ là hình: lá đã rút ở máy chủ, và khách bấm nói tiếp lúc nào cũng được.
 */
export function Cinema({ shuffling, placing, n }: { shuffling: boolean; placing: boolean; n: number }) {
  // nạp sẵn các dải hình khi vừa vào nhà, để cảnh mở ra là có hình ngay
  useEffect(() => {
    for (const src of Object.values(SHEET)) new Image().src = assetUrl(src);
  }, []);
  return (
    <>
      <Shot kind="shuffle" on={shuffling} />
      <Shot kind="place" on={placing} style={{ animationDuration: `${placeLoop(n)}ms`, animationDelay: `${OPEN_MS}ms`, animationIterationCount: placeTurns(n) }} />
    </>
  );
}

/** Một vòng xào, và dải đặt cả bộ xuống khăn: 24 khung, 16 hình mỗi giây. */
const LOOP_MS = 1000;
const LAY_FRAMES = 24;
const LAY_MS = 1500;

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
      { opacity: 1, backgroundPositionX: "100%" },
    ],
    { duration: LAY_MS, delay, easing: `steps(${LAY_FRAMES}, jump-none)`, fill: "forwards" },
  );
  // tab bị ẩn thì trình duyệt có thể không báo xong: hẹn giờ để khách không phải chờ mãi
  await Promise.race([lay.finished, new Promise((r) => setTimeout(r, delay + LAY_MS + 400))]);
  // giữ khung cuối tới khi ô cận khép hẳn, rồi trả về vòng xào cho lần sau
  setTimeout(() => lay.cancel(), 600);
}

/** Ô cận khép ra thì cả bộ đã nằm giữa bàn; một nhịp sau mới quét ra. */
const DEAL_DELAY = 260;
const DEAL_MS = 620;

/** Cả bộ chồng ở giữa rồi quét ra hai bên thành dải. Gọi trong layout effect, ngay khi dải hết ẩn, để không chớp dải trần. */
export function dealRibbon(zone: HTMLElement) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const z = zone.getBoundingClientRect();
  const mid = z.left + z.width / 2;
  const cards = [...zone.querySelectorAll<HTMLElement>(".fan-card")].map((el) => ({ el, r: el.getBoundingClientRect() }));
  for (const { el, r } of cards) {
    // lá ngoài tầm nhìn đứng sẵn ở chỗ của nó; lá sát mép thì đi cùng, không thì bóng của nó lộ ra trước khi dải quét tới
    if (r.right < z.left - r.width || r.left > z.right + r.width) continue;
    const dx = mid - (r.left + r.width / 2);
    el.firstElementChild?.animate(
      [
        { transform: `translate(${dx.toFixed(1)}px, 0)`, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        { transform: "none" },
      ],
      { duration: DEAL_MS, delay: DEAL_DELAY, fill: "backwards" },
    );
  }
}
