"use client";
import { useEffect, useRef } from "react";

/**
 * Sương tụ thành lá (thay cho đoạn xào bài). Lúc chờ máy chủ rút lá, sương tím pixel trôi xoáy ngang khăn, ngay chỗ
 * dải bài sẽ nằm; có lá thì sương kéo về từng lá đang thấy trên màn và lá hiện dần qua 16 bậc chấm Bayer, từ giữa ra
 * hai bên. Sương vẽ trên một canvas mỗi điểm ảnh bằng 3 px CSS (một pixel nghệ thuật), phóng kiểu pixelated: nét sắc,
 * không nhoè. Giảm chuyển động: không có sương, dải bài hiện ngay.
 */

const PX = 3;
/** nhịp lá hiện nối nhau (ms) từ lá giữa ra hai bên; sương của mỗi lá rời quỹ đạo sớm hơn lá ấy chừng này */
const STAGGER = 70;
const CARD_DELAY = 300;
const CARD_MS = 500;
const MIST_COLORS = ["92, 78, 130", "110, 108, 130", "160, 162, 192"];
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let masks: string[] | null = null;
/** 17 mặt nạ 12×12 (ô Bayer 4×4, mỗi ô 3 px): bậc n hiện những ô có ngưỡng < n. */
function ditherMasks() {
  if (masks) return masks;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 4 * PX;
  const ctx = cv.getContext("2d");
  const out: string[] = [];
  for (let n = 0; n <= 16; n++) {
    if (!ctx) break;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#000";
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (BAYER[y][x] < n) ctx.fillRect(x * PX, y * PX, PX, PX);
    out.push(`url("${cv.toDataURL()}")`);
  }
  masks = out;
  return out;
}

/**
 * Đánh số thứ tự hiện cho từng lá của dải (lá đang thấy gần giữa nhất hiện trước) vào `data-reveal`, rồi cho lá
 * hiện dần theo bậc chấm. Gọi trong layout effect, ngay khi dải hết ẩn, để không có khung nào thấy cả dải trần.
 */
export function revealRibbon(zone: HTMLElement) {
  const z = zone.getBoundingClientRect();
  const mid = z.left + z.width / 2;
  const cards = [...zone.querySelectorAll<HTMLElement>(".fan-card")].map((el) => {
    const r = el.getBoundingClientRect();
    const seen = r.right > z.left && r.left < z.right;
    return { el, seen, d: Math.abs(r.left + r.width / 2 - mid) };
  });
  const seen = cards.filter((c) => c.seen).sort((a, b) => a.d - b.d);
  const rank = new Map(seen.map((c, i) => [c.el, i]));
  cards.forEach((c) => (c.el.dataset.reveal = c.seen ? String(rank.get(c.el)) : ""));
  if (reduced()) return;
  const m = ditherMasks();
  if (m.length < 17) return;
  const frames = m.map((u) => ({ maskImage: u, WebkitMaskImage: u }));
  const last = seen.length;
  cards.forEach((c) => {
    const target = c.el.firstElementChild as HTMLElement | null;
    if (!target) return;
    target.classList.add("is-dithering");
    // lá ngoài tầm nhìn hiện cùng lúc với lá cuối cùng thấy được, nên cuộn tới đâu cũng đã có lá
    const order = c.seen ? (rank.get(c.el) ?? last) : last;
    target.animate(frames, { duration: CARD_MS, delay: CARD_DELAY + order * STAGGER, easing: "linear", fill: "backwards" });
  });
}

interface Particle {
  ph: number;
  sp: number;
  /** bán kính quỹ đạo, theo phần bề ngang dải bài (dải đổi cỡ thì sương đổi theo) */
  rf: number;
  yo: number;
  col: string;
  a: number;
  delay: number;
  tx?: number;
  ty?: number;
}

/** sinh số giả ngẫu nhiên cố định (cùng một hình sương mỗi lần, dễ kiểm tra bằng mắt) */
function seeded(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const ease = (u: number) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};

export function Mist({ gather }: { gather: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const gatherAt = useRef<number | null>(null);

  useEffect(() => {
    if (gather && gatherAt.current === null) gatherAt.current = performance.now();
  }, [gather]);

  useEffect(() => {
    const cv = ref.current;
    const field = cv?.parentElement;
    const ctx = cv?.getContext("2d");
    if (!cv || !field || !ctx || reduced()) return;
    const rnd = seeded(7);
    let parts: Particle[] = [];
    let assigned = false;
    let t0 = 0;
    let raf = 0;
    let fr: DOMRect | null = null;
    let zone: DOMRect | null = null;
    let w = 0;
    let h = 0;
    let dirty = true;
    let observedZone: Element | null = null;

    const markDirty = () => {
      dirty = true;
    };
    const ro = new ResizeObserver(markDirty);
    ro.observe(field);
    window.addEventListener("resize", markDirty, { passive: true });

    const measure = () => {
      fr = field.getBoundingClientRect();
      const nw = Math.ceil(fr.width / PX);
      const nh = Math.ceil(fr.height / PX);
      if (cv.width !== nw || cv.height !== nh) {
        cv.width = nw;
        cv.height = nh;
        cv.style.width = `${nw * PX}px`;
        cv.style.height = `${nh * PX}px`;
      }
      w = nw;
      h = nh;
      const zoneEl = field.querySelector<HTMLElement>(".fan-zone");
      if (zoneEl && zoneEl !== observedZone) {
        ro.observe(zoneEl);
        observedZone = zoneEl;
      }
      zone = zoneEl?.getBoundingClientRect() ?? null;
      if (zone && zone.width >= 60 && w >= 2 && h >= 2) {
        dirty = false;
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (dirty || !fr || !zone || zone.width < 60) {
        measure();
      }
      // lúc máy còn đang lia xuống bàn, vùng bàn có thể chưa có cỡ thật: chờ tới khi dải bài có bề ngang
      if (!fr || !zone || zone.width < 60 || w < 2 || h < 2) return;
      // tâm dải sương: giữa dải bài, hơi thấp (giữa thân lá chứ không phải mép trên vùng cuộn)
      const cx = zone.left + zone.width / 2 - fr.left;
      const cy = zone.top + zone.height * 0.55 - fr.top;
      if (!parts.length) {
        const n = Math.round(Math.min(320, Math.max(120, zone.width / 2.3)));
        parts = Array.from({ length: n }, () => ({
          ph: rnd() * Math.PI * 2,
          sp: 0.25 + rnd() * 0.35,
          rf: 0.1 + rnd() * 0.3,
          yo: -60 + rnd() * 100,
          col: MIST_COLORS[Math.floor(rnd() * MIST_COLORS.length)],
          a: 0.35 + rnd() * 0.45,
          delay: 0,
        }));
      }
      const g = gatherAt.current;
      if (g !== null && !assigned) {
        // mỗi hạt sương nhận một lá đang thấy và một điểm trong lá ấy để tụ về, rời quỹ đạo theo nhịp lá hiện
        assigned = true;
        const cards = [...field.querySelectorAll<HTMLElement>(".fan-card[data-reveal]")]
          .filter((el) => el.dataset.reveal !== "")
          .map((el) => ({ r: (el.firstElementChild as HTMLElement | null)?.getBoundingClientRect(), order: Number(el.dataset.reveal) }))
          .filter((c): c is { r: DOMRect; order: number } => !!c.r);
        if (cards.length) {
          const frCur = fr;
          parts.forEach((p) => {
            const c = cards[Math.floor(rnd() * cards.length)];
            p.tx = c.r.left - frCur.left + 6 + rnd() * (c.r.width - 12);
            p.ty = c.r.top - frCur.top + 8 + rnd() * (c.r.height - 16);
            p.delay = (c.order * STAGGER) / 1000;
          });
        }
      }
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of parts) {
        const ang = p.ph + t * p.sp;
        let x = cx + Math.cos(ang) * p.rf * zone.width * 1.4;
        let y = cy + p.yo * 0.6 + Math.sin(ang * 1.3) * 18;
        let a = p.a * Math.min(1, t / 0.5);
        if (g !== null) {
          const s = (now - g) / 1000 - p.delay;
          if (p.tx !== undefined && p.ty !== undefined) {
            const u = ease(s / 0.55);
            x += (p.tx - x) * u;
            y += (p.ty - y) * u;
            a *= 1 - ease((s - 0.45) / 0.35);
          } else {
            a *= 1 - ease(s / 0.6);
          }
        }
        if (a <= 0.03) continue;
        alive = true;
        ctx.fillStyle = `rgba(${p.col}, ${a.toFixed(2)})`;
        ctx.fillRect(Math.floor(x / PX), Math.floor(y / PX), 1, 1);
      }
      // sương đã tụ hết vào lá: dừng hẳn, không chạy rAF không công suốt lúc khách chọn lá
      if (g !== null && !alive && now - g > 400) {
        ctx.clearRect(0, 0, w, h);
        cancelAnimationFrame(raf);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", markDirty);
    };
  }, []);

  return <canvas ref={ref} className="mist-veil" aria-hidden />;
}
