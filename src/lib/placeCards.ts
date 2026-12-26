import { assetUrl } from "./assets";
import { burst } from "./burst";
import { cardFlight } from "./cardFlight";

/**
 * Nguyệt đặt từng lá khách vừa chọn xuống bàn, ngay trước mắt khách: các lá trượt lên về phía nàng, rồi tay nàng cầm từng lá đưa vào từ
 * mép trên màn, chạm cạnh gần khách xuống khăn trước, hạ nốt cạnh kia, mở ngón và rút tay. Lá là lá DOM thật; bàn tay là
 * hand_place.png (art/nguyet_v2/tay_dat.py), mỗi khung vẽ bù phần lệch giữa hai dáng nên tay đi liền chứ không giật theo khung.
 */
const SHEET = "/assets/table/hand_place.png";
const FRAMES = 9;
const CELL = { w: 193, h: 588 };
/** Giữa cạnh dưới của lá khi đã nằm yên, trong một ô hình; và bề ngang lá mà bàn tay ấy kẹp vừa. */
const HOME = { x: 143.5, y: 592, card: 67 };
/** Bàn tay ở khung ấy lệch bao nhiêu so với lúc chạm khăn: 0–2 đang hạ, 3–4 cạnh gần đã chạm, 5–6 lá nằm phẳng, 7–8 rút tay. */
const SHIFT: [number, number][] = [[-49, -79], [-27, -41], [-10, -14], [-0.5, 0], [-0.5, 0], [0, 0], [0, 0], [-7, -14], [-15, -40]];
const NEAR = Math.hypot(...SHIFT[0]);

/** Các lá đi lên về phía Nguyệt. */
const TAKE_MS = 440;
const TAKE_GAP = 70;
/** Một lá: đưa vào, đặt xuống, rút ra (ms). Bàn đông lá thì nhanh tay hơn, để khách không phải chờ. */
const IN_MS = 420;
const LAY_MS = 190;
const OUT_MS = 300;
const pace = (n: number) => (n <= 3 ? 1 : n <= 5 ? 0.8 : 0.5);

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (u: number) => u * u * (3 - 2 * u);

export const preloadHand = () => void (new Image().src = assetUrl(SHEET));

/** Chỗ của lá trên đường đi, còn cách chỗ nằm `s` điểm ảnh của tranh: chéo theo cẳng tay lúc gần, dựng dần lên lúc xa. */
function along(s: number): [number, number] {
  const near = Math.min(s, NEAR) / NEAR;
  const far = Math.max(0, s - NEAR);
  return [SHIFT[0][0] * near - far * 0.25, SHIFT[0][1] * near - far * 0.97];
}

let finish: (() => void) | null = null;
/** Khách nói tiếp trước khi nàng đặt xong: mọi lá nằm ngay vào chỗ. */
export const settleCards = () => finish?.();

/** Gọi trong layout effect, ngay khi hình trải thay chỗ dải bài (chưa kịp vẽ), để lá không chớp ở ô đích. */
export function placeCards(field: HTMLElement) {
  const from = cardFlight.from;
  cardFlight.from = [];
  settleCards();
  if (!from.length || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const layer = document.createElement("div");
  layer.className = "place-layer";
  layer.ariaHidden = "true";
  const [shade, hand] = [1, 0].map((row) => {
    const el = document.createElement("div");
    el.className = `place-hand ${row ? "is-shade" : ""}`;
    el.style.backgroundImage = `url("${assetUrl(SHEET)}")`;
    layer.append(el);
    return el;
  });

  const plans = from.flatMap((f, k) => {
    const slot = field.querySelector<HTMLElement>(`.table-spread:not(.spread-clarifiers) .table-slot[data-pos="${k}"]`);
    const shell = slot?.querySelector<HTMLElement>(".tarot-slot");
    const card = shell?.querySelector<HTMLElement>(".tarot-card");
    if (!f || !slot || !shell || !card) return [];
    const to = card.getBoundingClientRect();
    const box = shell.getBoundingClientRect();
    const x = (to.left + to.right) / 2;
    slot.dataset.placing = "true";
    shell.style.transformOrigin = `${x - box.left}px ${to.bottom - box.top}px`;
    // lá cuộn khuất khỏi dải thì đi từ mép màn gần nhất, không từ quá xa
    const fx = Math.min(Math.max(f.left + f.width / 2, -f.width), window.innerWidth + f.width);
    const k1 = card.offsetWidth / HOME.card;
    return [{ slot, shell, x, y: to.bottom, k: k1, fx, fy: f.bottom, small: f.width / card.offsetWidth, far: (to.bottom / k1 + 40) / 0.9, landed: false }];
  });
  if (!plans.length) return;
  field.append(layer);
  // lớp bàn trượt theo máy quay nên gốc của lớp này không hẳn là góc màn
  const o = layer.getBoundingClientRect();

  const p = pace(plans.length);
  const each = (IN_MS + LAY_MS + OUT_MS) * p;
  // lá đầu vừa khuất thì tay đã đưa nó xuống, không để bàn trống một nhịp
  const start = TAKE_MS + 30;
  const topX = plans.reduce((s, c) => s + c.x, 0) / plans.length;

  const showHand = (c: (typeof plans)[number], frame: number, [dx, dy]: [number, number], lift: number) => {
    const [sx, sy] = SHIFT[frame];
    const x = c.x - o.left + (dx - sx - HOME.x) * c.k;
    const y = c.y - o.top + (dy - sy - HOME.y) * c.k;
    // bóng về dưới-trái vì nến ở góc trên phải; tay càng cao bóng càng rời xa
    const off = [[0, 0], [-(4 + lift * 16) * c.k, (3 + lift * 12) * c.k]];
    [hand, shade].forEach((el, i) => {
      el.style.width = `${CELL.w * c.k}px`;
      el.style.height = `${CELL.h * c.k}px`;
      el.style.backgroundPosition = `${(frame / (FRAMES - 1)) * 100}% ${i * 100}%`;
      el.style.transform = `translate(${(x + off[i][0]).toFixed(1)}px, ${(y + off[i][1]).toFixed(1)}px)`;
    });
  };

  let raf = 0;
  const t0 = performance.now();
  const tick = (now: number) => {
    const t = now - t0;
    let busy = false;
    plans.forEach((c, i) => {
      // 1. lá rời dải, đi lên về phía Nguyệt cho tới khi khuất
      const u = clamp((t - i * TAKE_GAP) / TAKE_MS);
      if (u < 1) {
        const e = u * u * (2.2 - 1.2 * u);
        const x = c.fx + (topX - c.fx) * smooth(u) - c.x;
        c.shell.style.transform = `translate(${x.toFixed(1)}px, ${(c.fy + (-30 - c.fy) * e - c.y).toFixed(1)}px) rotate(${(-5 * u).toFixed(1)}deg) scale(${c.small.toFixed(3)})`;
        busy = true;
        return;
      }
      // 2. tới lượt: tay cầm lá đưa vào, đặt xuống, rút ra
      const v = t - start - i * each;
      if (v < 0) {
        c.shell.style.visibility = "hidden";
        busy = true;
        return;
      }
      if (v >= each) return land(c);
      busy = true;
      if (v < IN_MS * p) {
        const s = c.far * (1 - clamp(v / (IN_MS * p))) ** 2.4;
        const [dx, dy] = along(s);
        const up = Math.min(1, s / NEAR);
        c.shell.style.visibility = "";
        c.shell.style.transform = `translate(${(dx * c.k).toFixed(1)}px, ${(dy * c.k).toFixed(1)}px) rotate(${(5 * up).toFixed(2)}deg) scale(1, ${(0.92 - 0.12 * up).toFixed(3)})`;
        showHand(c, s > 70 ? 0 : s > 32 ? 1 : s > 9 ? 2 : 3, [dx, dy], up);
      } else if (v < (IN_MS + LAY_MS) * p) {
        const w = (v / p - IN_MS) / LAY_MS;
        // cạnh kia hạ nốt trong nửa đầu, rồi ngón tay mở ra
        c.shell.style.transform = `scale(1, ${(0.92 + 0.08 * clamp(w * 2.2)).toFixed(3)})`;
        showHand(c, w < 0.24 ? 3 : w < 0.46 ? 4 : w < 0.74 ? 5 : 6, [0, 0], 0);
        if (w > 0.46) land(c);
      } else {
        const s = c.far * clamp((v / p - IN_MS - LAY_MS) / OUT_MS) ** 2;
        showHand(c, s < 9 ? 6 : s < 30 ? 7 : 8, along(s), Math.min(1, s / NEAR));
      }
    });
    if (busy) raf = requestAnimationFrame(tick);
    else finish?.();
  };
  const land = (c: (typeof plans)[number]) => {
    if (c.landed) return;
    c.landed = true;
    c.shell.style.cssText = "";
    delete c.slot.dataset.placing;
    burst(c.slot, "land", false);
  };
  finish = () => {
    finish = null;
    cancelAnimationFrame(raf);
    layer.remove();
    for (const c of plans) {
      c.shell.style.cssText = "";
      delete c.slot.dataset.placing;
    }
  };
  tick(t0);
}
