/**
 * Vòng bụi bung quanh lá bài, vẽ từng ô 3 px trên canvas, 12 nhịp mỗi giây cho hợp với tranh pixel.
 * `land`: lá úp vừa chạm khăn, một vòng mỏng. `reveal`: lá vừa lật, mặt lá loé trắng rồi hiện dần, một mảng màu bung từ sau lá,
 * thành vành, rách ra rồi rời thành mảnh; vài nét vòng trăng mảnh hiện trên mặt lá trong tích tắc.
 */
const CELL = 3;
const TICK = 83;

/** bán kính trong, bán kính ngoài (theo nửa đường chéo lá), độ rách */
type Ring = [number, number, number];
const RINGS: Record<"land" | "reveal", Ring[]> = {
  land: [[0.66, 0.96, 0], [0.88, 1.06, 0.3], [0.98, 1.11, 0.6], [1.05, 1.14, 0.82]],
  reveal: [[0, 0.9, 0], [0, 1.08, 0], [0.5, 1.15, 0], [0.82, 1.18, 0.05], [0.94, 1.2, 0.26], [1.02, 1.21, 0.45], [1.07, 1.22, 0.62], [1.11, 1.23, 0.75], [1.15, 1.24, 0.86], [1.18, 1.25, 0.94]],
};
/** mảng sẫm dần theo nhịp, và mép sáng */
const EMBER = { fill: ["#b5644a", "#a55643", "#944c40", "#80433d", "#6b3a3a"], rim: "#e6b064" };
const MOON = { fill: ["#7468b4", "#665ba4", "#584f92", "#4b437d", "#403a69"], rim: "#c3c2ee" };
const FLASH = [1, 0.82, 0.5, 0.2];

function canvas(slot: HTMLElement, cls: string, w: number, h: number, cx: number, cy: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.className = cls;
  c.style.cssText = `width:${w * CELL}px;height:${h * CELL}px;left:${cx - (w * CELL) / 2}px;top:${cy - (h * CELL) / 2}px`;
  slot.append(c);
  return c;
}

/** Trả về hàm dọn dẹp (lá bị gỡ giữa chừng). */
export function burst(slot: HTMLElement, kind: "land" | "reveal", moon: boolean): () => void {
  const card = slot.querySelector<HTMLElement>(".tarot-card");
  if (!card || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  const s = slot.getBoundingClientRect();
  // offsetWidth không đổi khi lá đang co ngang lúc lật
  const w = card.offsetWidth;
  const h = card.offsetHeight;
  const b = card.getBoundingClientRect();
  const cx = b.left + b.width / 2 - s.left;
  const cy = b.top + b.height / 2 - s.top;
  const R = Math.hypot(w, h) / 2 / CELL;
  const side = Math.ceil(R * 2.6);
  const under = canvas(slot, "burst burst-under", side, side, cx, cy);
  const over = kind === "reveal" ? canvas(slot, "burst burst-over", Math.round(w / CELL), Math.round(h / CELL), cx, cy) : null;
  const ink = moon ? MOON : EMBER;
  const seed = w * 0.7 + s.left * 0.013;

  const ring = (t: number) => {
    const g = under.getContext("2d")!;
    g.clearRect(0, 0, side, side);
    const at = RINGS[kind][t];
    if (!at) return;
    const [r0, r1, gap] = at;
    const fill = ink.fill[Math.min(ink.fill.length - 1, kind === "land" ? t + 1 : t >> 1)];
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const dx = (x + 0.5 - side / 2) / R;
        const dy = (y + 0.5 - side / 2) / R;
        const r = Math.hypot(dx, dy);
        if (r > 1.3) continue;
        const a = Math.atan2(dy, dx);
        const edge = r1 + Math.sin(a * 5 + seed) * 0.035 + Math.sin(a * 11 + seed * 2) * 0.02;
        const torn = 0.5 + 0.5 * Math.sin(a * 7 + seed + Math.sin(a * 3) * 1.6);
        const thick = (r1 - r0) * (gap ? Math.min(1, Math.max(0, (torn - gap) * 2.4)) : 1);
        if (r >= edge || r <= edge - thick) continue;
        g.fillStyle = t < 4 && r > edge - 0.03 ? ink.rim : fill;
        g.fillRect(x, y, 1, 1);
      }
  };

  const flash = (t: number) => {
    if (!over) return;
    const g = over.getContext("2d")!;
    const W = over.width;
    const H = over.height;
    g.clearRect(0, 0, W, H);
    if (FLASH[t]) {
      g.fillStyle = `rgba(255, 246, 228, ${FLASH[t]})`;
      g.fillRect(0, 0, W, H);
    }
    // vòng trăng: vành tròn, cung khuyết bên trong và mười hai tia ngắn, rụng dần từng quãng
    if (t < 2 || t > 6) return;
    g.fillStyle = t < 4 ? "#fff6e4" : ink.rim;
    const q = W * 0.36;
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * Math.PI * 2;
      if (t > 4 && Math.sin(a * 9 + seed) < (t - 5) * 0.9) continue;
      const dot = (r: number, ox = 0) => g.fillRect(Math.round(W / 2 + ox + Math.cos(a) * r), Math.round(H / 2 + Math.sin(a) * r), 1, 1);
      dot(q);
      if (Math.cos(a) < 0.35) dot(q * 0.82, q * 0.3);
      if (i % 20 === 0) for (let r = q + 2; r < q + 6; r++) dot(r);
    }
  };

  // lật bài co bề ngang về 0 rồi mở ra (card-flip 0,5 s): mặt mới mở ra trong ánh trắng, mảng màu bung khi lá đã gần mở hết
  const flashAt = 250;
  const ringAt = kind === "reveal" ? 400 : 0;
  over?.animate([{ transform: "scaleX(0.02)" }, { transform: "scaleX(1)" }], { duration: 250, delay: flashAt, easing: "ease-in-out", fill: "backwards" });
  const t0 = performance.now();
  let last = "";
  let raf = 0;
  const step = (now: number) => {
    const ms = Math.max(0, now - t0);
    const f = Math.floor((ms - flashAt) / TICK);
    const k = Math.floor((ms - ringAt) / TICK);
    const key = `${f}|${k}`;
    if (key !== last) {
      last = key;
      if (f >= 0) flash(f);
      if (k >= 0) ring(k);
    }
    if (k < RINGS[kind].length) raf = requestAnimationFrame(step);
    else clear();
  };
  const clear = () => {
    cancelAnimationFrame(raf);
    under.remove();
    over?.remove();
  };
  raf = requestAnimationFrame(step);
  return clear;
}
