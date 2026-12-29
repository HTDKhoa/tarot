import { armRig } from "./armRig";
import { burst } from "./burst";
import { cardFlight } from "./cardFlight";
import { calm } from "./motion";
import { clamp, createHand, GRIP_CARD, mix, smooth } from "./nguyetHand";
import { playSound } from "./sound";
import { tableRig } from "./tableRig";

/**
 * Nguyệt đặt từng lá khách vừa chọn vào ô của nó, ngay trước mắt khách: tay nàng vuốt các lá ấy về một xấp ở chỗ khăn trống (chúng đang
 * nằm giữa khăn, đúng chỗ các ô sắp đặt), kẹp lấy lá trên cùng, nhấc sang ô, chạm cạnh gần khách xuống khăn trước, hạ nốt cạnh kia, mở ngón
 * rồi quay lại lấy lá kế. Lá là lá DOM thật; bàn tay ở nguyetHand.ts.
 */

/** Một lá: với tới, kẹp, nhấc sang, đặt xuống (ms); lá cuối xong thì rút tay. Bàn đông lá thì nhanh tay hơn, để khách không phải chờ. */
const REACH_MS = 340;
const GRIP_MS = 130;
const CARRY_MS = 460;
const LAY_MS = 190;
const EACH_MS = REACH_MS + GRIP_MS + CARRY_MS + LAY_MS;
const OUT_MS = 420;
/** Vuốt các lá đã chọn về một xấp, trước lá đầu; xấp nằm phía trên thì thêm một nhịp đưa lên. */
const PILE_MS = 460;
const PILE_UP_MS = 660;
const pace = (n: number) => (n <= 3 ? 1 : n <= 5 ? 0.8 : 0.5);
/** Khách nói tiếp trước khi nàng đặt xong: nàng làm nốt nhanh chừng này lần. */
const HURRY = 4;

let finish: (() => void) | null = null;
let hurry: (() => void) | null = null;
/** Các đường trượt đang chạy khi bàn xếp lại (rearrange, widenBook). */
let shifts: Animation[] = [];
/** Khách đi tiếp: nàng đặt nốt các lá còn lại thật nhanh, tay chỉ bài chờ nàng xong mới vào (armRig.busy). */
export const hurryCards = () => hurry?.();
const settleCards = () => finish?.();
/** Rời góc bàn giữa chừng: mọi thứ nằm ngay vào chỗ. */
export const settleTable = () => {
  settleCards();
  shifts.forEach((a) => a.finish());
};

/** Bàn dời chỗ cho lá mới, và tay nàng đi từ mép trên màn tới ô (ms). */
const SHIFT_MS = 520;
const SHIFT_EASE = "cubic-bezier(0.45, 0, 0.2, 1)";
const BRING_MS = 640;
/** Các lá cũ nhường chỗ một nhịp rồi tay mới vào. */
const BRING_WAIT = 200;

/**
 * `change` xếp lại bàn ngay lập tức (flushSync). Mọi thứ đang nằm trên bàn trượt từ chỗ cũ sang chỗ mới thay vì nhảy: lá đổi cỡ thì
 * co dần, chú thích giữ nguyên cỡ chữ, hộp thoại thấp xuống dần mà đáy vẫn bám mép màn. Trả về các ô vừa có thêm.
 */
export function rearrange(change: () => void): HTMLElement[] {
  const field = document.querySelector<HTMLElement>(".table-field.is-synced:not(.is-exiting)");
  if (!field || calm()) {
    change();
    return [];
  }
  const slots = () => [...field.querySelectorAll<HTMLElement>(".table-slot")];
  const parts = (slot: HTMLElement) => [...slot.querySelectorAll<HTMLElement>(".tarot-card, .tarot-caption")];
  const talk = () => document.querySelector<HTMLElement>(".dialogue-zone > .dialogue");
  const book = field.querySelector<HTMLElement>(".notebook-peek");
  const at = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { x: el === book ? r.left : (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, top: r.top, w: el.offsetWidth };
  };
  const old = new Map([...slots().flatMap(parts), ...(book ? [book] : [])].map((el) => [el, at(el)]));
  const tall = talk()?.offsetHeight ?? 0;
  shifts.forEach((a) => a.cancel());
  shifts = [];
  change();
  const moves: [HTMLElement, Keyframe][] = [];
  for (const [el, a] of old) {
    if (!el.isConnected) continue;
    const b = at(el);
    const card = el.classList.contains("tarot-card");
    const x = a.x - b.x;
    const y = card ? a.y - b.y : a.top - b.top;
    const k = card ? a.w / b.w : 1;
    if (Math.abs(x) + Math.abs(y) > 0.5 || Math.abs(k - 1) > 0.005) moves.push([el, { translate: `${x}px ${y}px`, ...(card && { scale: `${k}` }) }]);
  }
  // hộp thoại đổi chiều cao thì trượt bằng translate thuần GPU (tránh animate minHeight/marginTop gây reflow 60fps trên điện thoại)
  const box = talk();
  const extra = box ? tall - box.offsetHeight : 0;
  if (box?.parentElement && Math.abs(extra) > 0.5) {
    moves.push([box.parentElement, { translate: `0 ${-extra}px` }]);
  }
  shifts = moves.map(([el, from]) => el.animate([from, {}], { duration: SHIFT_MS, easing: SHIFT_EASE }));
  return slots().filter((s) => !old.has(s.querySelector<HTMLElement>(".tarot-card")!));
}

/**
 * Lá rút thêm: bàn dời chỗ, rồi Nguyệt cầm lá từ phía nàng đưa xuống, đặt vào ô. Xong lúc lá đã nằm yên, để lời về lá ấy không nói ra
 * tên lá khi nó còn trên tay nàng. Đang ngẩng lên nhìn nàng, hay giảm chuyển động, thì lá nằm sẵn trên bàn.
 */
export function placeExtra(change: () => void): Promise<void> {
  settleCards();
  const slot = rearrange(change)[0];
  const field = slot?.closest<HTMLElement>(".table-field");
  const shell = slot?.querySelector<HTMLElement>(".tarot-slot");
  const card = shell?.querySelector<HTMLElement>(".tarot-card");
  if (!field || !shell || !card) return Promise.resolve();
  const to = card.getBoundingClientRect();
  const box = shell.getBoundingClientRect();
  const x = (to.left + to.right) / 2;
  const y = to.bottom;
  const main = field.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .tarot-card");
  // lá phụ nằm nhỏ hơn lá chính: lúc trên tay nàng nó to bằng lá chính, nhỏ dần khi hạ xuống ô. Tay theo đúng cỡ lá để luôn kẹp vừa.
  const k = card.offsetWidth / GRIP_CARD;
  const big = (main?.offsetWidth ?? card.offsetWidth) / card.offsetWidth;
  slot.dataset.placing = "true";
  slot.style.zIndex = "3";
  shell.style.transformOrigin = `${x - box.left}px ${to.bottom - box.top}px`;
  shell.style.transform = `translateY(${-y - to.height}px)`;
  const hand = createHand(field);
  armRig.busy = true;

  return new Promise((done) => {
    let raf = 0;
    let last = performance.now();
    let t = -BRING_WAIT;
    let landed = false;
    const land = () => {
      if (landed) return;
      landed = true;
      shell.style.cssText = "";
      slot.style.zIndex = "";
      delete slot.dataset.placing;
      done();
    };
    const tick = (now: number) => {
      t += Math.max(0, Math.min(50, now - last));
      last = now;
      if (t >= 0 && t < BRING_MS) {
        const v = t / BRING_MS;
        const u = 1 - (1 - v) ** 3;
        const lift = 1 - u;
        const near = mix(1, big, lift);
        const hx = x - 46 * k * lift;
        const hy = mix(-12, y, u);
        shell.style.transform = `translate(${(hx - x).toFixed(1)}px, ${(hy - y).toFixed(1)}px) rotate(${(6 * lift).toFixed(2)}deg) scale(${near.toFixed(3)}, ${(near * (0.94 - 0.08 * lift)).toFixed(3)})`;
        hand.show({ x: hx, y: hy, k: k * near, frame: lift > 0.4 ? 0 : lift > 0.14 ? 1 : lift > 0.02 ? 2 : 3, lift });
      } else if (t >= BRING_MS && t < BRING_MS + LAY_MS) {
        const w = (t - BRING_MS) / LAY_MS;
        if (w > 0.46) {
          if (!landed) {
            burst(slot, "land", "candle");
            playSound("datLa");
          }
          land();
        } else shell.style.transform = `scale(1, ${mix(0.94, 1, clamp(w * 2.2)).toFixed(3)})`;
        hand.show({ x, y, k, frame: w < 0.24 ? 3 : w < 0.46 ? 4 : w < 0.74 ? 5 : 6, lift: 0 });
      } else if (t >= BRING_MS) {
        const u = clamp((t - BRING_MS - LAY_MS) / OUT_MS);
        if (u > 0.4) armRig.busy = false; // tay đã rời lá: lá được lật
        if (u >= 1) return finish?.();
        const e = u * u;
        hand.show({ x: x - 40 * e, y: mix(y, -60, e), k, frame: u < 0.14 ? 6 : u < 0.36 ? 7 : 8, lift: Math.min(1, u * 1.6) });
      }
      raf = requestAnimationFrame(tick);
    };
    finish = () => {
      finish = hurry = null;
      armRig.busy = false;
      cancelAnimationFrame(raf);
      hand.remove();
      land();
    };
    tick(last);
  });
}

/**
 * Sổ ghim nở rộng tới trang tổng kết: máy quay lia sang phải (CameraRig) mang theo khăn và các lá, sổ với hộp thoại trượt cùng lượt,
 * thay vì cả bàn giật sang trái. `change` xếp lại trang ngay lập tức (flushSync).
 */
export function widenBook(change: () => void) {
  const pick = () => [".table-spread", ".notebook.is-docked", ".dialogue-zone"].map((q) => document.querySelector<HTMLElement>(q));
  const [spread, book, talk] = pick();
  if (calm() || !spread || !book || !talk) return void rearrange(change);
  const at = () => [spread, book, talk].map((el) => el.getBoundingClientRect());
  const a = at();
  change();
  const b = at();
  const cloth = (a[0].left + a[0].right - b[0].left - b[0].right) / 2;
  // máy quay tới khung vẽ sau mới bắt đầu lia: giữ các lá ở chỗ cũ ngay từ bây giờ
  tableRig.dx = cloth;
  tableRig.apply();
  const slide = (el: HTMLElement, x: number, y = 0) => el.animate([{ translate: `${x}px ${y}px` }, {}], { duration: 700, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  shifts = [slide(spread, 0, a[0].top - b[0].top), slide(book, a[1].left - b[1].left - cloth), slide(talk, a[2].left - b[2].left)];
}

let talkFrom: number | null = null;
const talkZone = () => document.querySelector<HTMLElement>(".play-zone > .dialogue-zone");
const middle = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  return (r.left + r.right) / 2;
};
/** Đổi góc máy: hộp thoại đứng giữa màn ở góc mặt Nguyệt, ở cột bàn bên trái khi có sổ ghim. Nhớ chỗ cũ rồi trượt cùng lượt với máy. */
export const rememberTalk = () => {
  const el = talkZone();
  talkFrom = el && middle(el);
};
export function slideTalk() {
  const el = talkZone();
  const from = talkFrom;
  talkFrom = null;
  if (!el || from === null || calm()) return;
  const x = from - middle(el);
  if (Math.abs(x) > 1) el.animate([{ translate: `${x}px 0` }, {}], { duration: 700, easing: SHIFT_EASE });
}

/** Gọi trong layout effect, ngay khi hình trải thay chỗ dải bài (chưa kịp vẽ), để lá không chớp ở ô đích. */
export function placeCards(field: HTMLElement) {
  const from = cardFlight.from;
  cardFlight.from = [];
  settleCards();
  if (!from.length || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  // Đọc hết kích thước/vị trí trước khi ghi style để tránh buộc trình duyệt reflow theo từng lá (nhất là Thập tự Celtic).
  const plans = from.flatMap((f, i) => {
    const slot = field.querySelector<HTMLElement>(`.table-spread:not(.spread-clarifiers) .table-slot[data-pos="${i}"]`);
    const shell = slot?.querySelector<HTMLElement>(".tarot-slot");
    const card = shell?.querySelector<HTMLElement>(".tarot-card");
    if (!f || !slot || !shell || !card) return [];
    const to = card.getBoundingClientRect();
    const box = shell.getBoundingClientRect();
    const cardW = card.offsetWidth;
    const x = (to.left + to.right) / 2;
    // lá cuộn khuất khỏi dải thì đi từ mép màn gần nhất, không từ quá xa
    const fx = Math.min(Math.max(f.left + f.width / 2, -f.width), window.innerWidth + f.width);
    return [{ slot, shell, x, y: to.bottom, originX: x - box.left, originY: to.bottom - box.top, k: cardW / GRIP_CARD, fx, fy: f.bottom, small: f.width / cardW, to, landed: false }];
  });
  if (!plans.length) return;
  type Plan = (typeof plans)[number];
  const hand = createHand(field);
  armRig.busy = true;

  const p = pace(plans.length);
  /** Lá nhỏ trong dải lớn dần lên cỡ lá trên bàn; bàn tay chỉ lớn theo một nửa, để không phồng lên trông thấy. */
  const grip = (c: Plan, scale: number) => c.k * (0.5 + 0.5 * scale);
  /** Lá nằm ngang trong ô (thập tự Celtic) thì lúc chờ vẫn nằm dọc như các lá khác, `turn` 1 → 0 là tay nàng xoay nó ngang ra khi đặt. */
  const pose = (c: Plan, x: number, y: number, scale: number, turn: number, tilt = 0, squash = 1) => {
    let [dx, dy, angle] = [x - c.x, y - c.y, tilt];
    if (turn && c.to.width > c.to.height) {
      const a = (turn * Math.PI) / 2;
      const low = c.to.height / 2;
      dx += scale * low * Math.sin(a);
      dy += scale * (low * Math.cos(a) - mix(low, c.to.width / 2, turn));
      angle -= turn * 90;
    }
    c.shell.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)}, ${(scale * squash).toFixed(3)})`;
  };
  const lie = (c: Plan) => pose(c, c.fx, c.fy, c.small, 1);
  for (const c of plans) {
    c.slot.dataset.placing = "true";
    c.shell.style.transformOrigin = `${c.originX}px ${c.originY}px`;
    lie(c);
  }

  // Xấp chờ: bên trái hình trải nếu còn đủ chỗ, không thì phía Nguyệt ngồi, ngay trên ô nào còn trống nhiều nhất (có thể thò ra mép trên màn).
  const small = Math.min(...plans.map((c) => c.small));
  const wide = small * plans[0].k * GRIP_CARD;
  const beside = Math.min(...plans.map((c) => c.to.left)) - 24 - wide / 2;
  const above = (x: number) => Math.min(...plans.filter((c) => Math.abs(c.x - x) < (wide + c.to.width) / 2).map((c) => c.to.top)) - 10;
  const roomy = plans.reduce((a, c) => (above(c.x) > above(a.x) + 1 ? c : a));
  const pile = beside - wide / 2 >= 10 ? { x: beside, y: plans[0].fy } : { x: roomy.x, y: Math.min(plans[0].fy, above(roomy.x)) };
  const up = pile.y < plans[0].fy - 20;
  /** Tay bắt đầu vuốt từ lá xa xấp nhất. */
  const far = plans.reduce((a, c) => (Math.abs(c.fx - pile.x) > Math.abs(a.fx - pile.x) ? c : a));
  const [farX, farY] = [far.fx, far.fy];
  const starts = plans.map((c) => ({ x: c.fx, y: c.fy, small: c.small }));
  /** Xấp còn từ lá i trở đi: lá sắp đặt nằm trên cùng, mỗi lá bên dưới lệch ra một chút cho thấy bề dày. Sâu hơn bốn lá thì ẩn, kẻo bóng chồng thành mảng đen. */
  const stack = (i: number) =>
    plans.slice(i).forEach((c, r, rest) => {
      const top = Math.min(rest.length, 4) - 1;
      const high = r ? Math.min(r - 1, top) : top;
      c.shell.style.opacity = r > top ? "0" : "";
      Object.assign(c, { fx: pile.x + high, fy: pile.y - high * 1.5, small });
      c.slot.style.zIndex = r ? "1" : "2";
      lie(c);
    });
  const gather = (u: number) => {
    // gom đủ lá theo chiều ngang rồi mới đưa cả xấp lên, không lá nào bị bỏ lại
    const along = smooth(clamp(up ? u * 1.6 : u));
    const x = mix(farX, pile.x, along);
    const y = mix(farY, pile.y, smooth(clamp(up ? u * 2 - 1 : along)));
    const side = Math.sign(farX - pile.x);
    plans.forEach((c, i) => {
      const s = starts[i];
      // tay đi qua lá nào thì lá ấy theo tay; lá nằm bên kia xấp dồn vào ở nhịp cuối
      const reach = Math.min(wide * 0.7, Math.max(1, (s.x - pile.x) * side * 0.6));
      const held = Math.max(smooth(clamp(((s.x - x) * side) / reach)), smooth(clamp(along * 5 - 4)));
      Object.assign(c, { fx: mix(s.x, x, held), fy: mix(s.y, y, held), small: mix(s.small, small, held) });
      lie(c);
    });
    hand.show({ x, y, k: grip(far, small), frame: 5, lift: 0 });
  };

  const step = (i: number, t: number) => {
    const c = plans[i];
    if (t < REACH_MS) {
      // từ mép trên màn (lá đầu) hay từ lá vừa đặt
      const u = smooth(t / REACH_MS);
      const q = plans[i - 1];
      const [x1, y1] = q || plans.length === 1 ? [c.fx, c.fy] : [farX, farY];
      const [x0, y0, k0] = q ? [q.x, q.y, q.k] : [x1 - 30, -50, grip(c, c.small)];
      const k = mix(k0, grip(c, c.small), u);
      const lift = q ? Math.sin(Math.PI * u) : 1 - u;
      const frame = q && u < 0.12 ? 6 : u < 0.3 ? 7 : u < 0.72 ? 8 : u < 0.92 ? 7 : 6;
      return hand.show({ x: mix(x0, x1, u), y: mix(y0, y1, u) - (q ? lift * 34 * k : 0), k, frame, lift });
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
      pose(c, x, y, scale, 1 - u, 5 * up, 0.94 - 0.1 * up);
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
  let next = -1;
  const piling = plans.length < 2 ? 0 : up ? PILE_UP_MS : PILE_MS;
  let rate = 1 / p;
  const tick = (now: number) => {
    // trang khựng thì tay đi tiếp từ chỗ cũ, không nhảy cóc
    at += Math.max(0, Math.min(50, now - last)) * rate;
    last = now;
    const past = at - REACH_MS;
    const t = past < piling ? Math.min(at, REACH_MS) : at - piling;
    const i = Math.floor(t / EACH_MS);
    plans.slice(0, i).forEach(land);
    if (past >= 0 && past < piling) gather(past / piling);
    else if (i < plans.length) {
      if (piling && past >= 0 && next !== i) stack((next = i));
      step(i, t - i * EACH_MS);
    }
    else {
      const c = plans[plans.length - 1];
      const u = clamp((t - plans.length * EACH_MS) / OUT_MS);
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
    burst(c.slot, "land", "candle");
    playSound("datLa");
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
