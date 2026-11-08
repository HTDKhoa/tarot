"use client";
import { useEffect, useRef } from "react";
import { armRig } from "@/lib/armRig";
import { assetUrl } from "@/lib/assets";
import { ARM_LEN, ARM_SPRITES } from "@/lib/armSprites";

/**
 * Cánh tay Nguyệt chỉ vào lá đang được nói.
 *
 * Cánh tay có ĐỘ DÀI CỐ ĐỊNH (ARM_LEN pixel sprite) và không bao giờ bị kéo giãn hay phóng to: chỉ đổi vị trí và góc.
 * Mỗi góc nghiêng 0°, ±15°, ±30° là một ảnh vẽ sẵn (art/arm.py: ống tay hình thang đổ bóng hình trụ, nếp vải và viền
 * vàng ở cổ tay), nên trình duyệt không phải xoay ảnh pixel; chỉ hai đường dự phòng vào ngang mới xoay thêm 90°, góc
 * vuông không làm vỡ nét. Điểm neo là đầu ngón trỏ; vai nằm cách đầu ngón đúng độ dài cánh tay, luôn ngoài
 * màn. Nguyệt ngồi phía trên bàn (mép dưới màn là phía người xem; chân dung trên hộp thoại chỉ là giao diện), nên tay
 * đi vào từ mép trên, ngón trỏ chỉ xuống về phía người xem như trong ảnh, vai ở ngoài màn phía trên. Cột bốn lá bên phải
 * của Thập tự Celtic (lá 7–10) ưu tiên vào từ góc trên phải (nghiêng +15°/+30°).
 * Bàn tay phải luôn nhìn thấy (không nằm sau hộp thoại hay sổ); nếu mọi đường từ trên đều bị che, tay được vào ngang từ
 * mép trái hay phải (90°/270°, vẫn là góc cố định). Lá bị cánh tay đè thì mờ đi tạm thời.
 *
 * Góc chỉ lấy trong vài giá trị cố định (0°, ±15°, ±30° quanh hướng đi vào) để nét pixel không vỡ lắt nhắt. Mỗi lần
 * đổi lá, góc được chọn sao cho tay đè ít nhất lên các lá khác (đo bằng điểm mẫu trên từng lá và chú thích của nó);
 * không né được thì lá bị đè mờ đi tạm thời.
 *
 * Đổi lá: tay rút ra theo trục của nó cho tới khi ra hẳn ngoài màn, đổi góc ở ngoài màn, rồi đưa vào lá mới, vượt quá
 * một chút rồi lùi về; đứng yên thì nhấp nhô 0–2 px. Cửa sổ đổi cỡ thì tay theo lá ngay. Giảm chuyển động: đặt thẳng.
 */

/** Bàn tay trong ảnh rộng 20 px, bằng bàn tay Nguyệt rộng 20 px khung ở góc mặt Nguyệt: một pixel sprite là một pixel khung. */
const HAND_SPRITE = 20 / 20;
/** Bàn tay (pixel sprite, gốc ở đầu ngón): từ đầu ngón lên tới cổ tay áo trong; ngón trỏ ở mép trái nắm tay. */
const HAND_LEN = 28;
const HAND_L = -6.5;
const HAND_R = 13.5;
/** Trục ống tay lệch phải trục ngón trỏ (ống tay ôm giữa nắm tay); cổ tay áo trong và vành ống tay ngoài. */
const SLEEVE_DX = 4;
const CUFF_TOP = 33;
const RIM_V = 37;
/** Khe giữa đầu ngón (kể cả viền) và lá hay chú thích của lá, tính bằng pixel sprite: dẫn mắt tới lá, không chọc vào. */
const TIP_GAP = 3;
/** Góc nghiêng quanh hướng đi vào, theo thứ tự ưu tiên. */
const TILTS = [0, -15, 15, -30, 30];
/** Góc xoay CSS của hướng đi vào: 0 là ngón chỉ xuống như trong ảnh (vào từ mép trên). */
const BASE = { top: 0, right: 90, left: 270 } as const;
const OUT_MS = 220;
const IN_MS = 520;
/** Tay vượt quá đích chừng này (pixel sprite) rồi mới lùi về. */
const OVERSHOOT = 2;
/** Bóng tay trên khăn: lệch xuống dưới (và nhích sang trái, xa nến) chừng này pixel sprite. */
const SHADOW = { x: -1, y: 4 };

/** Nửa bề ngang ống tay ngoài ở khoảng cách u phía trên vành (khớp `hw` của art/arm.py, cộng viền 1 px). */
const sleeveHalf = (u: number) => {
  const k = Math.max(u, 0);
  return 17.5 + 5.5 * Math.exp(-(((k - 7) / 11) ** 2)) + 4 * (1 - Math.exp(-k / 220));
};

interface Pose {
  /** đầu ngón trỏ (mép dưới của viền ngón), toạ độ màn */
  x: number;
  y: number;
  /** góc của cả cánh tay theo chiều kim đồng hồ; 0 là ngón chỉ xuống như trong ảnh */
  deg: number;
  /** phần góc do CSS xoay (0 khi vào từ trên, 90/270 khi vào ngang); phần còn lại là ảnh vẽ sẵn */
  rot: number;
}

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

const rad = (d: number) => (d * Math.PI) / 180;
/** Hướng từ đầu ngón về phía vai (toạ độ màn, y xuống), với góc xoay CSS (chiều kim đồng hồ). */
const axis = (deg: number) => ({ x: Math.sin(rad(deg)), y: -Math.cos(rad(deg)) });
const easeOutCubic = (u: number) => 1 - (1 - u) ** 3;
const easeInCubic = (u: number) => u * u * u;
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);

/** Quãng đường từ p theo hướng d tới khi ra khỏi màn. */
function exitDistance(p: { x: number; y: number }, d: { x: number; y: number }, w: number, h: number) {
  const tx = d.x > 1e-6 ? (w - p.x) / d.x : d.x < -1e-6 ? -p.x / d.x : Infinity;
  const ty = d.y > 1e-6 ? (h - p.y) / d.y : d.y < -1e-6 ? -p.y / d.y : Infinity;
  return Math.max(0, Math.min(tx, ty));
}

const toBox = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
const union = (a: Box, b: Box): Box => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) });

/** Điểm (x, y) trên màn có nằm trên cánh tay không: bàn tay hay ống tay hình thang (cả viền). */
function onArm(pose: Pose, x: number, y: number, s: number) {
  const a = rad(pose.deg);
  const dx = x - pose.x;
  const dy = y - pose.y;
  // lx ngang trục tay, v từ đầu ngón về phía vai, đơn vị pixel sprite
  const lx = (dx * Math.cos(a) + dy * Math.sin(a)) / s;
  const v = -(-dx * Math.sin(a) + dy * Math.cos(a)) / s;
  if (v < 0 || v > ARM_LEN) return false;
  if (v <= HAND_LEN) return lx >= HAND_L && lx <= HAND_R;
  // cổ tay áo trong (hẹp) rồi ống tay ngoài loe chuông
  return Math.abs(lx - SLEEVE_DX) <= (v < CUFF_TOP ? 10.5 : sleeveHalf(v - RIM_V));
}

/** Phần tay đè lên một hình chữ nhật trên màn (0..1), đo bằng lưới điểm mẫu. */
function covered(pose: Pose, box: Box, s: number) {
  let hit = 0;
  let n = 0;
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 7; j++) {
      n++;
      if (onArm(pose, box.l + ((i + 0.5) / 5) * (box.r - box.l), box.t + ((j + 0.5) / 7) * (box.b - box.t), s)) hit++;
    }
  }
  return hit / n;
}

/** Phần bàn tay bị che bởi các hộp `occ` hay nằm ngoài màn (0..1). */
function handHidden(pose: Pose, occ: Box[], s: number, w: number, h: number) {
  const a = rad(pose.deg);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  let hid = 0;
  let n = 0;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 5; j++) {
      // điểm trên bàn tay: lx ngang trục, ly âm về phía vai
      const lx = (HAND_L + ((i + 0.5) / 4) * (HAND_R - HAND_L)) * s;
      const ly = -((j + 0.5) / 5) * HAND_LEN * s;
      const x = pose.x + lx * cos - ly * sin;
      const y = pose.y + lx * sin + ly * cos;
      n++;
      if (x < 0 || y < 0 || x > w || y > h || occ.some((b) => x >= b.l && x <= b.r && y >= b.t && y <= b.b)) hid++;
    }
  }
  return hid / n;
}

interface Plan {
  key: string;
  pose: Pose;
  veil: HTMLElement[];
}

/** Chọn chỗ đặt đầu ngón và góc cho lá đang được nói, né các lá khác; null khi không có lá nào để chỉ. */
function planFor(root: HTMLElement, s: number, w: number, h: number): Plan | null {
  // lá làm rõ chỉ được thắp bằng ánh nến (hàng ấy sát chú thích hàng trên), nên tay chỉ vào hình trải chính
  const slot = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active");
  const card = slot?.querySelector<HTMLElement>(".tarot-card");
  if (!slot || !card) return null;
  const cr = card.getBoundingClientRect();
  if (cr.width < 4) return null;
  const gap = TIP_GAP * s;
  const others = [...root.querySelectorAll<HTMLElement>(".table-spread .table-slot")]
    .filter((el) => el !== slot)
    .map((el) => {
      const c = el.querySelector<HTMLElement>(".tarot-card");
      const box = c ? union(toBox(el.getBoundingClientRect()), toBox(c.getBoundingClientRect())) : toBox(el.getBoundingClientRect());
      return { el, box };
    });
  // sổ ghim trên desktop nằm trên lớp tay: tay không được chui dưới nó
  const nb = root.querySelector<HTMLElement>(".notebook.is-docked");
  const hard = nb ? [toBox(nb.getBoundingClientRect())] : [];
  // những thứ nằm trên lớp tay và che mất bàn tay: hộp thoại, sổ (gập hay ghim)
  const occ = [...document.querySelectorAll<HTMLElement>(".dialogue-zone, .notebook-peek, .notebook.is-docked")]
    .map((el) => toBox(el.getBoundingClientRect()))
    .filter((b) => b.r > b.l && b.b > b.t);

  const candidates: Array<{ pose: Pose; side: keyof typeof BASE; fallback?: boolean }> = [];
  const rightColumn = !!slot.closest(".spread-celtic") && Number(slot.dataset.num) >= 7;
  // đầu ngón dừng trên mép trên của lá một khe nhỏ (chú thích nằm dưới lá nên không bị che)
  for (const t of TILTS)
    candidates.push({ side: "top", pose: { x: (cr.left + cr.right) / 2, y: cr.top - gap, deg: BASE.top + t, rot: BASE.top } });
  // đường dự phòng: vào ngang từ hai mép bên, chỉ dùng khi mọi đường kia đều để bàn tay bị che
  for (const t of TILTS) {
    const y = (cr.top + cr.bottom) / 2;
    candidates.push({ side: "left", fallback: true, pose: { x: cr.left - gap, y, deg: BASE.left + t, rot: BASE.left } });
    candidates.push({ side: "right", fallback: true, pose: { x: cr.right + gap, y, deg: BASE.right + t, rot: BASE.right } });
  }
  let best: { score: number; pose: Pose; veil: HTMLElement[] } | null = null;
  candidates.forEach(({ pose, side, fallback }, k) => {
    const hits = others.map((o) => ({ el: o.el, f: covered(pose, o.box, s) }));
    const hardHit = hard.some((b) => covered(pose, b, s) > 0.02);
    const hidden = handHidden(pose, occ, s, w, h) > 0.25;
    const tilt = Math.abs(pose.deg - pose.rot);
    // cột bốn lá bên phải của Thập tự Celtic: ưu tiên vào từ góc trên phải (nghiêng dương)
    const fromTopRight = side === "top" && pose.deg > 0;
    // bàn tay phải nhìn thấy; rồi ít đè lá nhất; hòa thì nghiêng ít hơn (lá 7–10: góc trên phải trước);
    // vào ngang từ hai bên chỉ là đường dự phòng
    const score =
      (hidden ? 50 : 0) +
      (hardHit ? 100 : 0) +
      hits.reduce((a, x) => a + x.f, 0) +
      tilt * 0.002 -
      (rightColumn && fromTopRight ? 0.05 : 0) +
      // dự phòng đắt hơn cả việc làm mờ vài lá: chỉ dùng khi mọi đường từ trên đều để bàn tay bị che
      (fallback ? 20 : 0) +
      k * 1e-5;
    if (!best || score < best.score) best = { score, pose, veil: hits.filter((x) => x.f > 0.04).map((x) => x.el) };
  });
  const chosen = best as { score: number; pose: Pose; veil: HTMLElement[] } | null;
  if (!chosen) return null;
  return { key: `${slot.dataset.pos}`, pose: chosen.pose, veil: chosen.veil };
}

export function Arms() {
  const layer = useRef<HTMLDivElement>(null);
  const armRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    // lá đang chỉ, chỗ đích, và đoạn chuyển động đang chạy (rút ra hay đưa vào)
    let key: string | null = null;
    let target: Pose | null = null;
    let pending: Plan | null = null;
    let anim: { kind: "out" | "in"; t0: number; from: Pose } | null = null;
    let veiled: HTMLElement[] = [];
    // Chỗ đặt tay (planFor đo mọi lá, chấm điểm từng góc) chỉ tính lại khi bàn có thể vừa đổi: đổi lá, đổi cỡ
    // màn hay cỡ tay, khách vừa thao tác (mở sổ, cuộn, bấm). Sau mỗi lần như vậy tính lại mỗi khung trong một lúc
    // (`fresh`) để theo kịp lá đang bay về chỗ và máy đang lia; còn lại dùng kết quả cũ, mỗi khung chỉ tính nhấp nhô.
    let plan: Plan | null = null;
    let fresh = 0;
    let seen: { key: string | null; s: number; w: number; h: number } | null = null;
    const stir = (ms = 1500) => {
      fresh = Math.max(fresh, performance.now() + ms);
    };
    const onStir = () => stir();
    const stirEvents = ["resize", "pointerup", "keyup", "wheel"] as const;
    stirEvents.forEach((ev) => window.addEventListener(ev, onStir, { passive: true }));
    const watch = new ResizeObserver(onStir);
    if (layer.current?.parentElement) watch.observe(layer.current.parentElement);

    const setVeil = (els: HTMLElement[]) => {
      veiled.filter((e) => !els.includes(e)).forEach((e) => e.classList.remove("is-arm-veiled"));
      els.forEach((e) => e.classList.add("is-arm-veiled"));
      veiled = els;
    };
    const place = (el: HTMLImageElement | null, p: Pose, s: number, dx = 0, dy = 0) => {
      if (!el) return;
      const sp = ARM_SPRITES[String(p.deg - p.rot)];
      const src = assetUrl(sp.src);
      if (el.getAttribute("src") !== src) el.setAttribute("src", src);
      // đầu ngón trong ảnh vẽ sẵn là gốc xoay; CSS chỉ xoay thêm khi tay vào ngang
      const ox = sp.ax * s;
      const oy = sp.ay * s;
      // chỉ ghi khi đổi: phần lớn khung tay đứng yên, nhấp nhô theo bậc nguyên nên ít khi đổi
      const set = (k: "width" | "height" | "transformOrigin" | "transform" | "visibility", v: string) => {
        if (el.style[k] !== v) el.style[k] = v;
      };
      set("width", `${sp.w * s}px`);
      set("height", `${sp.h * s}px`);
      set("transformOrigin", `${ox}px ${oy}px`);
      set("transform", `translate(${Math.round(p.x - ox + dx)}px, ${Math.round(p.y - oy + dy)}px) rotate(${p.rot}deg)`);
      set("visibility", "visible");
    };
    const hide = () => {
      [armRef.current, shadowRef.current].forEach((el) => el && (el.style.visibility = "hidden"));
    };
    /** chỗ tay ra hẳn ngoài màn theo trục của nó, tính từ tư thế p */
    const offscreen = (p: Pose, s: number, w: number, h: number): Pose => {
      const d = axis(p.deg);
      const dist = exitDistance(p, d, w, h) + 6 * s;
      return { ...p, x: p.x + d.x * dist, y: p.y + d.y * dist };
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const root = layer.current?.parentElement;
      if (!root || !armRig.ready) return hide();
      const s = armRig.px / HAND_SPRITE; // px CSS cho một pixel sprite tay
      const w = window.innerWidth;
      const h = window.innerHeight;
      // lá đang được nói: đọc thuộc tính, không đo bố cục, nên rẻ để hỏi mỗi khung
      const activeKey = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active")?.dataset.pos ?? null;
      // cỡ tay lấy từ máy quay đang tiến dần về đích (damp) nên lệch li ti mỗi khung: chỉ tính là đổi khi quá 0.5%
      if (!seen || seen.key !== activeKey || Math.abs(seen.s - s) > s * 0.005 || seen.w !== w || seen.h !== h) {
        seen = { key: activeKey, s, w, h };
        stir(2500);
      }
      if (now < fresh) plan = planFor(root, s, w, h);

      // đổi lá (hay hết lá để chỉ): rút tay ra trước, rồi mới đưa vào lá mới
      if ((plan?.key ?? null) !== key) {
        key = plan?.key ?? null;
        pending = plan;
        if (target && !reduce) {
          if (anim?.kind !== "out") anim = { kind: "out", t0: now, from: currentPose(now, s, w, h) ?? target };
        } else {
          target = plan?.pose ?? null;
          anim = target && !reduce ? { kind: "in", t0: now, from: offscreen(target, s, w, h) } : null;
        }
      } else if (plan && (!anim || anim.kind === "in")) {
        // cùng lá: theo đúng chỗ lá mỗi khung (đổi cỡ cửa sổ, lá còn đang bay về chỗ)
        target = plan.pose;
        pending = plan;
      }

      if (anim?.kind === "out" && now - anim.t0 >= OUT_MS) {
        target = pending?.pose ?? null;
        anim = target ? { kind: "in", t0: now, from: offscreen(target, s, w, h) } : null;
      }
      if (anim?.kind === "in" && now - anim.t0 >= IN_MS) anim = null;

      const pose = currentPose(now, s, w, h);
      if (!pose) {
        setVeil([]);
        return hide();
      }
      // lá bị tay đè mờ đi khi tay đang ở trên bàn (không mờ lúc tay đang rút ra)
      setVeil(anim?.kind === "out" ? [] : (pending?.veil ?? []));
      place(armRef.current, pose, s);
      // bóng tay trên khăn: lệch xuống dưới vài pixel, theo toạ độ màn (không xoay theo tay)
      place(shadowRef.current, pose, s, SHADOW.x * s, SHADOW.y * s);
    };

    /** tư thế tay ở thời điểm now: đang rút ra, đang đưa vào (vượt quá rồi lùi về), hay đứng yên nhấp nhô */
    function currentPose(now: number, s: number, w: number, h: number): Pose | null {
      if (!target) return null;
      if (!anim) {
        if (reduce) return target;
        // nhấp nhô 0–2 px dọc trục tay, theo bậc nguyên để nét pixel không nhoè
        const d = axis(target.deg);
        const b = Math.round(1 + Math.sin(now / 260));
        return { ...target, x: target.x - d.x * b, y: target.y - d.y * b };
      }
      const u = Math.min(1, (now - anim.t0) / (anim.kind === "out" ? OUT_MS : IN_MS));
      if (anim.kind === "out") {
        const end = offscreen(anim.from, s, w, h);
        const e = easeInCubic(u);
        return { ...anim.from, x: anim.from.x + (end.x - anim.from.x) * e, y: anim.from.y + (end.y - anim.from.y) * e };
      }
      const d = axis(target.deg);
      const start = offscreen(target, s, w, h);
      const far = (start.x - target.x) * d.x + (start.y - target.y) * d.y;
      const os = OVERSHOOT * s;
      // 0–75%: từ ngoài màn vào, quá đích một chút; 75–100%: lùi về đúng đích
      const off = u < 0.75 ? far + (-os - far) * easeOutCubic(u / 0.75) : -os + os * easeInOut((u - 0.75) / 0.25);
      return { ...target, x: target.x + d.x * off, y: target.y + d.y * off };
    }

    // tải sẵn mọi góc để lúc đổi lá ảnh mới đã có
    Object.values(ARM_SPRITES).forEach((sp) => (new Image().src = assetUrl(sp.src)));
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      stirEvents.forEach((ev) => window.removeEventListener(ev, onStir));
      watch.disconnect();
      setVeil([]);
    };
  }, []);

  return (
    <div ref={layer} className="arm-layer" aria-hidden>
      <img ref={shadowRef} className="table-arm is-shadow" src={assetUrl(ARM_SPRITES["0"].src)} alt="" />
      <img ref={armRef} className="table-arm" src={assetUrl(ARM_SPRITES["0"].src)} alt="" />
    </div>
  );
}
