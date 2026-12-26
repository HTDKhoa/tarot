import { armRig } from "./armRig";
import { burst } from "./burst";
import { cardFlight } from "./cardFlight";
import { clamp, createHand, GRIP_CARD, mix, smooth } from "./nguyetHand";

/**
 * Nguyệt đặt từng lá khách vừa chọn vào ô của nó, ngay trước mắt khách: tay nàng xuống chỗ lá đang nằm, kẹp lấy, nhấc sang ô, chạm cạnh
 * gần khách xuống khăn trước, hạ nốt cạnh kia, mở ngón rồi đi thẳng sang lá kế. Lá chưa tới lượt cứ nằm chờ trên khăn, nên bàn không lúc
 * nào trống. Lá là lá DOM thật; bàn tay ở nguyetHand.ts.
 */

/** Một lá: với tới, kẹp, nhấc sang, đặt xuống (ms); lá cuối xong thì rút tay. Bàn đông lá thì nhanh tay hơn, để khách không phải chờ. */
const REACH_MS = 340;
const GRIP_MS = 130;
const CARRY_MS = 460;
const LAY_MS = 190;
const EACH_MS = REACH_MS + GRIP_MS + CARRY_MS + LAY_MS;
const OUT_MS = 420;
const pace = (n: number) => (n <= 3 ? 1 : n <= 5 ? 0.8 : 0.5);
/** Khách nói tiếp trước khi nàng đặt xong: nàng làm nốt nhanh chừng này lần. */
const HURRY = 4;

let finish: (() => void) | null = null;
let hurry: (() => void) | null = null;
/** Khách đi tiếp: nàng đặt nốt các lá còn lại thật nhanh, tay chỉ bài chờ nàng xong mới vào (armRig.busy). */
export const hurryCards = () => hurry?.();
/** Rời góc bàn giữa chừng: mọi lá nằm ngay vào chỗ. */
export const settleCards = () => finish?.();

/** Gọi trong layout effect, ngay khi hình trải thay chỗ dải bài (chưa kịp vẽ), để lá không chớp ở ô đích. */
export function placeCards(field: HTMLElement) {
  const from = cardFlight.from;
  cardFlight.from = [];
  settleCards();
  if (!from.length || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const plans = from.flatMap((f, i) => {
    const slot = field.querySelector<HTMLElement>(`.table-spread:not(.spread-clarifiers) .table-slot[data-pos="${i}"]`);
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
    return [{ slot, shell, x, y: to.bottom, k: card.offsetWidth / GRIP_CARD, fx, fy: f.bottom, small: f.width / card.offsetWidth, landed: false }];
  });
  if (!plans.length) return;
  type Plan = (typeof plans)[number];
  const hand = createHand(field);
  armRig.busy = true;

  const p = pace(plans.length);
  /** Lá nhỏ trong dải lớn dần lên cỡ lá trên bàn; bàn tay chỉ lớn theo một nửa, để không phồng lên trông thấy. */
  const grip = (c: Plan, scale: number) => c.k * (0.5 + 0.5 * scale);
  const lie = (c: Plan) => (c.shell.style.transform = `translate(${(c.fx - c.x).toFixed(1)}px, ${(c.fy - c.y).toFixed(1)}px) scale(${c.small.toFixed(3)})`);
  plans.forEach(lie);

  const step = (i: number, t: number) => {
    const c = plans[i];
    if (t < REACH_MS) {
      // từ mép trên màn (lá đầu) hay từ lá vừa đặt
      const u = smooth(t / REACH_MS);
      const q = plans[i - 1];
      const [x0, y0, k0] = q ? [q.x, q.y, q.k] : [c.fx - 30, -50, grip(c, c.small)];
      const k = mix(k0, grip(c, c.small), u);
      const lift = q ? Math.sin(Math.PI * u) : 1 - u;
      const frame = q && u < 0.12 ? 6 : u < 0.3 ? 7 : u < 0.72 ? 8 : u < 0.92 ? 7 : 6;
      return hand.show({ x: mix(x0, c.fx, u), y: mix(y0, c.fy, u) - (q ? lift * 34 * k : 0), k, frame, lift });
    }
    if (t < REACH_MS + GRIP_MS) {
      const u = (t - REACH_MS) / GRIP_MS;
      return hand.show({ x: c.fx, y: c.fy, k: grip(c, c.small), frame: u < 0.35 ? 5 : u < 0.7 ? 4 : 3, lift: 0 });
    }
    if (t < EACH_MS - LAY_MS) {
      const v = (t - REACH_MS - GRIP_MS) / CARRY_MS;
      const u = smooth(v);
      const up = Math.sin(Math.PI * v);
      const scale = mix(c.small, 1, u);
      const x = mix(c.fx, c.x, u);
      const y = mix(c.fy, c.y, u) - up * 24 * c.k;
      c.slot.style.zIndex = "3"; // trên các lá khác, dưới bàn tay (.place-layer)
      c.shell.style.transform = `translate(${(x - c.x).toFixed(1)}px, ${(y - c.y).toFixed(1)}px) rotate(${(5 * up).toFixed(2)}deg) scale(${scale.toFixed(3)}, ${(scale * (0.94 - 0.1 * up)).toFixed(3)})`;
      return hand.show({ x, y, k: grip(c, scale), frame: v < 0.1 || v > 0.9 ? 3 : v < 0.24 || v > 0.76 ? 2 : 1, lift: up });
    }
    // cạnh kia hạ nốt trong nửa đầu, rồi ngón tay mở ra
    const w = (t - EACH_MS + LAY_MS) / LAY_MS;
    c.shell.style.transform = `scale(1, ${mix(0.94, 1, clamp(w * 2.2)).toFixed(3)})`;
    if (w > 0.46) land(c);
    hand.show({ x: c.x, y: c.y, k: c.k, frame: w < 0.24 ? 3 : w < 0.46 ? 4 : w < 0.74 ? 5 : 6, lift: 0 });
  };

  let raf = 0;
  let last = performance.now();
  let at = 0;
  let rate = 1 / p;
  const tick = (now: number) => {
    // trang khựng thì tay đi tiếp từ chỗ cũ, không nhảy cóc
    at += Math.max(0, Math.min(50, now - last)) * rate;
    last = now;
    const i = Math.floor(at / EACH_MS);
    plans.slice(0, i).forEach(land);
    if (i < plans.length) step(i, at - i * EACH_MS);
    else {
      const c = plans[plans.length - 1];
      const u = clamp((at - plans.length * EACH_MS) / OUT_MS);
      if (u > 0.55) armRig.busy = false;
      if (u >= 1) return finish?.();
      const e = u * u;
      hand.show({ x: c.x - 40 * e, y: mix(c.y, -60, e), k: c.k, frame: u < 0.14 ? 6 : u < 0.36 ? 7 : 8, lift: Math.min(1, u * 1.6) });
    }
    raf = requestAnimationFrame(tick);
  };
  const land = (c: Plan) => {
    if (c.landed) return;
    c.landed = true;
    c.shell.style.cssText = "";
    c.slot.style.zIndex = "";
    delete c.slot.dataset.placing;
    burst(c.slot, "land", false);
  };
  hurry = () => (rate = HURRY / p);
  finish = () => {
    finish = hurry = null;
    armRig.busy = false;
    cancelAnimationFrame(raf);
    hand.remove();
    for (const c of plans) {
      c.shell.style.cssText = "";
      c.slot.style.zIndex = "";
      delete c.slot.dataset.placing;
    }
  };
  tick(last);
}
