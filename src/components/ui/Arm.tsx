"use client";
import { useEffect, useRef } from "react";
import { armRig } from "@/lib/armRig";
import { ELBOWS } from "@/components/scene/CameraRig";
import { ARM_REACH, poseFor } from "@/lib/armPose";
import { assetUrl } from "@/lib/assets";
import { POINT, SHEETS } from "@/lib/keeperArt";
import { tableCards, type CardSpot } from "@/lib/tableCards";
import { tableRig } from "@/lib/tableRig";
import { frameToCloth, project } from "@/lib/tableSpace";
import { sceneStore } from "@/lib/store";

/**
 * Ánh sáng dẫn hướng từ đầu ngón tay Nguyệt tới lá bài đang được nói.
 *
 * Cánh tay chỉ bài cùng thang pixel với thân nàng, thấy ở cả góc mặt Nguyệt lẫn góc mặt bàn. Lớp DOM này làm ba việc ở góc mặt bàn:
 * - giữ thẻ ảnh của bàn tay, nằm trên lá bài (cảnh 3D ở dưới lá); InteriorScene đặt chỗ mỗi khung qua `armRig.hand`;
 * - đo chỗ nằm của lá đang đọc rồi gửi đích của đầu ngón sang cảnh qua `armRig.want` (tay nào, dáng nào: armPose.ts);
 * - đọc lại đầu ngón thật (`armRig.tip`) để vẽ ánh sáng: lá gần thì đầu ngón sáng vàng dịu và hắt sáng lên lá ngay dưới
 *   tay; lá xa thì luồng bụi sáng pixel mảnh uốn cong nhẹ (7–9 hạt thưa) dẫn từ đầu ngón tới lá, lá phản hồi bằng quầng
 *   viền vàng dịu và đốm phản xạ ấm trên khăn quanh viền lá, rồi lắng êm về độ sáng dịu.
 * Đầu ngón đặt lên mép trên của lá đang đọc và không bao giờ nằm trên một lá khác.
 */

/** Kích thước một ô điểm ảnh của lớp canvas ánh sáng phép (một điểm ảnh nghệ thuật). */
const MAGIC_PIXEL = 3;
const FADE_OUT_MS = 350;
const HAND_SRC = `url(${assetUrl(SHEETS.ban.src)})`;
/** Ở góc mặt bàn đầu ngón đặt vào trong mép trên của lá chừng này phần bề cao lá; phải dừng trước một lá khác thì cách lá ấy
 * chừng này hàng khung; bàn tay rộng chừng ARM_BAND px mỗi bên ngón trỏ. */
const REACH_IN = 0.07;
const REACH_GAP = 4;
const ARM_BAND = 22;

interface Pose {
  /** đầu ngón trỏ, toạ độ màn (px CSS) */
  x: number;
  y: number;
  /** góc hướng tới lá (độ, dương = sang trái, âm = sang phải) dùng cho độ cong nhẹ của bụi sáng */
  aimDeg: number;
}

interface CardTarget {
  x: number;
  y: number;
  left: number;
  top: number;
  width: number;
  height: number;
  distant: boolean;
}

interface Plan {
  key: string;
  target: CardTarget;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeOutCubic = (u: number) => 1 - (1 - u) ** 3;

// đổi qua lại giữa px CSS và pixel khung 640×360 trên mặt bàn, qua mốc CameraRig chiếu sẵn (armRig.left, armRig.px)
const frameX = (sx: number) => ELBOWS.left[0] + (sx - armRig.left.x) / armRig.px;
const frameY = (sy: number) => ELBOWS.left[1] + (sy - armRig.left.y) / armRig.px;
const screenX = (fx: number) => armRig.left.x + (fx - ELBOWS.left[0]) * armRig.px;
const screenY = (fy: number) => armRig.left.y + (fy - ELBOWS.left[1]) * armRig.px;

/** Đo chỗ nằm của các lá trên khăn (px khăn) lúc máy đứng yên ở góc mặt bàn, để cảnh 3D vẽ tiếp khi ngẩng lên nhìn Nguyệt. */
export function captureSpots(root: HTMLElement) {
  // máy còn đang lia thì lá DOM chưa về chỗ: đo lúc này là ghi sai chỗ nằm, lá trên khăn chạy lệch khỏi lá DOM thành hai lá
  if (!armRig.ready || (!tableRig.still && tableCards.spots.length)) return;
  const spots: (CardSpot | undefined)[] = [];
  root.querySelectorAll<HTMLElement>(".table-slot").forEach((slot) => {
    const card = slot.querySelector<HTMLElement>(".tarot-card");
    if (!card || card.offsetWidth < 4) return;
    const r = card.getBoundingClientRect();
    const at = frameToCloth(frameX((r.left + r.right) / 2), frameY((r.top + r.bottom) / 2));
    const rot = parseFloat(getComputedStyle(card).rotate) || 0;
    spots[Number(slot.dataset.pos)] = { ...at, w: card.offsetWidth / armRig.px, h: card.offsetHeight / armRig.px, rot };
  });
  const old = tableCards.spots;
  const same = spots.length === old.length && spots.every((s, i) => s && old[i] && Math.abs(s.u - old[i].u) + Math.abs(s.v - old[i].v) + Math.abs(s.w - old[i].w) < 0.2);
  if (!same || tableCards.fan.length) tableCards.setSpots(spots);
}

/** Như trên, cho dải bài úp lúc khách còn đang chọn lá: chỉ các lá đang thấy, hai đầu mờ dần như .fan-zone. */
export function captureFan(root: HTMLElement) {
  const zone = root.querySelector<HTMLElement>(".fan-zone:not(.is-veiled)");
  if (!armRig.ready || !zone || (!tableRig.still && tableCards.fan.length)) return;
  const z = zone.getBoundingClientRect();
  const fan: CardSpot[] = [];
  zone.querySelectorAll<HTMLElement>(".fan-card").forEach((el) => {
    const card = el.querySelector<HTMLElement>(".tarot-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    if (r.right < z.left || r.left > z.right) return;
    const at = frameToCloth(frameX((r.left + r.right) / 2), frameY((r.top + r.bottom) / 2));
    fan.push({ ...at, w: card.offsetWidth / armRig.px, h: card.offsetHeight / armRig.px, rot: parseFloat(el.style.getPropertyValue("--tilt")) || 0 });
  });
  tableCards.fanScroll = zone.scrollLeft;
  const mid = frameY((z.top + z.bottom) / 2);
  tableCards.setFan(fan, [z.left, z.right].map((x) => frameToCloth(frameX(x), mid).u));
}

/** Lá đang đọc: gửi hướng chỉ và tầm vươn sang cánh tay trong cảnh, trả về đích ánh sáng trên lá. */
function planFor(root: HTMLElement): Plan | null {
  const slot = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active");
  const card = slot?.querySelector<HTMLElement>(".tarot-card");
  if (!slot || !card) return null;
  const cr = card.getBoundingClientRect();
  if (cr.width < 4) return null;
  const targetX = (cr.left + cr.right) / 2;
  const targetY = cr.top + Math.min(24, cr.height * 0.14);

  // Đầu ngón đặt lên mép trên của chính lá ấy. Lá khác nằm phía trên trong đúng cột tay đi qua (Thập tự Celtic) thì
  // dừng trên lá đó, để bàn tay không bao giờ che một lá khác. Lá ở hẳn hàng trên thì xét cả ô của nó: năm lá trên
  // màn thấp có lá nhỏ, khe giữa hai lá hàng trên lọt được ngón tay nhưng không lọt được cả bàn tay.
  captureSpots(root);
  const band = ARM_BAND * armRig.px;
  // lá nằm hẳn phía trên thì tính cả bề ngang bàn tay của dáng sắp dùng, vì tay đè lên lá
  const spot = tableCards.spots[Number(slot.dataset.pos)];
  const hand = POINT[poseFor(spot ? project(spot.u, spot.v, 0).x : 372)].cham;
  const handL = Math.max(band, hand.tx * armRig.px);
  const handR = Math.max(band, (hand.w - hand.tx) * armRig.px);
  let stop = cr.top;
  root.querySelectorAll<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot .tarot-card").forEach((el) => {
    const r = el.getBoundingClientRect();
    const above = r.bottom < cr.top;
    const col = above ? (el.closest(".table-slot") ?? el).getBoundingClientRect() : r;
    if (el !== card && r.width > 4 && col.left < targetX + (above ? handR : band) && col.right > targetX - (above ? handL : band)) stop = Math.min(stop, r.top);
  });
  const txFrame = Math.round(clamp(frameX(targetX), frameX(48), frameX(window.innerWidth - 48)));
  const y = Math.round(Math.min(stop < cr.top ? frameY(stop) - REACH_GAP : frameY(cr.top + cr.height * REACH_IN), frameY(0) + ARM_REACH));
  armRig.want = { x: txFrame, y };

  const distant = Math.hypot(targetX - screenX(txFrame), cr.top + 8 - screenY(y)) > Math.max(76, 36 * armRig.px);
  return {
    key: `${slot.dataset.pos}`,
    target: { x: targetX, y: targetY, left: cr.left, top: cr.top, width: cr.width, height: cr.height, distant },
  };
}

/** Vẽ đốm sáng đầu ngón, luồng bụi sáng pixel mảnh (khi lá xa), phản xạ ấm trên khăn nhung và hạt sáng quanh viền lá. */
function drawMagic(
  ctx: CanvasRenderingContext2D,
  gw: number,
  gh: number,
  pose: Pose,
  target: CardTarget,
  now: number,
  tipLight: number,
  connectProg: number,
  cardLit: number,
  reduce: boolean,
) {
  ctx.clearRect(0, 0, gw, gh);
  if (tipLight <= 0.01) return;

  const px = (x: number) => Math.round(x / MAGIC_PIXEL);
  const py = (y: number) => Math.round(y / MAGIC_PIXEL);
  const dot = (gx: number, gy: number, rgba: string, w = 1, h = 1) => {
    if (gx < -2 || gy < -2 || gx > gw + 2 || gy > gh + 2) return;
    ctx.fillStyle = rgba;
    ctx.fillRect(gx, gy, w, h);
  };

  const tx = px(pose.x);
  const ty = py(pose.y);
  // Nhịp sáng thở chậm bình tĩnh (~2.2s), không chớp giật liên tục
  const pulse = reduce ? 0.94 : 0.9 + 0.1 * Math.sin(now / 1100);

  // 1. Ánh sáng vàng dịu nơi đầu ngón trỏ (ngôi sao 4 cánh mảnh + quầng bậc pixel ấm, không chói gắt)
  const aHalo = tipLight * pulse;
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const r2 = dx * dx + dy * dy;
      if (r2 > 9 || r2 <= 1) continue;
      if ((dx + dy) % 2 !== 0 && r2 > 5) continue;
      const falloff = r2 <= 4 ? 0.2 : 0.08;
      dot(tx + dx, ty + dy, `rgba(217, 174, 85, ${(falloff * aHalo).toFixed(3)})`);
    }
  }
  dot(tx - 1, ty, `rgba(246, 216, 140, ${(0.5 * aHalo).toFixed(3)})`, 3, 1);
  dot(tx, ty - 1, `rgba(246, 216, 140, ${(0.5 * aHalo).toFixed(3)})`, 1, 3);
  dot(tx, ty, `rgba(255, 246, 214, ${(0.92 * aHalo).toFixed(3)})`);
  const glint = reduce ? 0.65 : 0.52 + 0.34 * Math.sin(now / 900);
  if (aHalo * glint > 0.1) {
    const gc1 = `rgba(246, 216, 140, ${(0.68 * aHalo * glint).toFixed(3)})`;
    const gc2 = `rgba(217, 174, 85, ${(0.3 * aHalo * glint).toFixed(3)})`;
    dot(tx - 2, ty, gc1);
    dot(tx + 2, ty, gc1);
    dot(tx, ty - 2, gc1);
    dot(tx, ty + 2, gc1);
    dot(tx - 3, ty, gc2);
    dot(tx + 3, ty, gc2);
    dot(tx, ty - 3, gc2);
    dot(tx, ty + 3, gc2);
  }

  // 2. Kết nối ánh sáng mảnh bằng bụi vàng pixel thưa cho lá xa (không vẽ tia đặc hay đường thẳng cứng)
  if (target.distant && connectProg > 0.02) {
    const ex = px(target.x);
    const ey = py(target.y);
    const dx = ex - tx;
    const dy = ey - ty;
    const len = Math.max(1, Math.hypot(dx, dy));
    const sway = reduce ? 0 : Math.sin(now / 1600) * 1.1;
    const bow = clamp(len * 0.15, 4, 13) * (pose.aimDeg >= 0 ? -1 : 1) + sway;
    const cx = (tx + ex) * 0.5 + (-dy / len) * bow;
    const cy = (ty + ey) * 0.5 + (dx / len) * bow;

    const bez = (u: number) => {
      const m = 1 - u;
      return {
        x: m * m * tx + 2 * m * u * cx + u * u * ex,
        y: m * m * ty + 2 * m * u * cy + u * u * ey,
      };
    };

    const trailSteps = Math.max(9, Math.min(20, Math.round(len / 4.2)));
    for (let i = 1; i < trailSteps; i++) {
      const u = i / trailSteps;
      if (u > connectProg) break;
      const p = bez(u);
      const env = Math.sin(u * Math.PI);
      const shimmer = reduce ? 0.65 : 0.55 + 0.45 * Math.sin(now / 950 - i * 0.7);
      const alpha = 0.22 * env * shimmer * tipLight;
      if (alpha < 0.03) continue;
      dot(Math.round(p.x), Math.round(p.y), `rgba(243, 214, 139, ${alpha.toFixed(3)})`);
    }

    const moteCount = reduce ? 6 : 8;
    for (let i = 0; i < moteCount; i++) {
      const phase = reduce ? (i + 0.5) / moteCount : ((now / 3200 + i / moteCount) % 1);
      if (phase > connectProg) continue;
      const p = bez(phase);
      const env = Math.sin(phase * Math.PI);
      const drift = reduce ? 0 : Math.sin(now / 900 + i * 2.1) * 1.1;
      const mx = Math.round(p.x + (-dy / len) * drift);
      const my = Math.round(p.y + (dx / len) * drift);
      const bright = i % 3 === 0;
      const a = (bright ? 0.82 : 0.56) * env * tipLight;
      if (a < 0.04) continue;
      dot(mx, my, bright ? `rgba(255, 246, 214, ${a.toFixed(3)})` : `rgba(246, 216, 140, ${a.toFixed(3)})`);
      if (bright && a > 0.34) {
        dot(mx, my + 1, `rgba(217, 174, 85, ${(a * 0.32).toFixed(3)})`);
      }
    }
  }

  // 3. Phản xạ ánh sáng ấm trên khăn nhung quanh viền lá + vài ngôi sao pixel mảnh bình tĩnh
  if (cardLit > 0.08) {
    const cl = px(target.left);
    const ct = py(target.top);
    const cw = Math.max(6, Math.round(target.width / MAGIC_PIXEL));
    const ch = Math.max(10, Math.round(target.height / MAGIC_PIXEL));

    // Phản xạ pixel ấm loang nhẹ ra các điểm ảnh khăn nhung sát viền lá (mạnh hơn ở mép trên hướng về tay)
    const clothBase = 0.11 * cardLit * pulse;
    for (let x = cl - 1; x <= cl + cw; x += 2) {
      const mid = 1 - Math.abs((x - (cl + cw * 0.5)) / Math.max(1, cw * 0.6));
      if (mid > 0.15) {
        dot(x, ct - 2, `rgba(243, 214, 139, ${(clothBase * 1.25 * mid).toFixed(3)})`);
        if ((x + ct) % 2 === 0) {
          dot(x, ct - 3, `rgba(217, 174, 85, ${(clothBase * 0.65 * mid).toFixed(3)})`);
        }
        dot(x, ct + ch + 1, `rgba(217, 174, 85, ${(clothBase * 0.72 * mid).toFixed(3)})`);
      }
    }
    for (let y = ct; y <= ct + ch; y += 3) {
      const mid = 1 - Math.abs((y - (ct + ch * 0.48)) / Math.max(1, ch * 0.6));
      if (mid > 0.15) {
        const col = `rgba(217, 174, 85, ${(clothBase * 0.85 * mid).toFixed(3)})`;
        dot(cl - 2, y, col);
        dot(cl + cw + 1, y, col);
      }
    }

    // 3 ngôi sao pixel 4 cánh mảnh hai bên lá, nhấp nháy rất chậm
    const stars = [
      { sx: cl - 3, sy: ct + Math.round(ch * 0.28), phase: 0.0 },
      { sx: cl + cw + 2, sy: ct + Math.round(ch * 0.54), phase: 2.1 },
      { sx: cl - 2, sy: ct + Math.round(ch * 0.72), phase: 4.0 },
    ];
    for (const st of stars) {
      const tw = reduce ? 0.6 : 0.4 + 0.5 * Math.max(0, Math.sin(now / 1050 + st.phase));
      const a = tw * cardLit;
      if (a < 0.12) continue;
      dot(st.sx, st.sy, `rgba(255, 246, 214, ${(0.82 * a).toFixed(3)})`);
      const armCol = `rgba(246, 216, 140, ${(0.42 * a).toFixed(3)})`;
      dot(st.sx - 1, st.sy, armCol);
      dot(st.sx + 1, st.sy, armCol);
      dot(st.sx, st.sy - 1, armCol);
      dot(st.sx, st.sy + 1, armCol);
    }

    if (!reduce) {
      const emberCount = 5;
      for (let i = 0; i < emberCount; i++) {
        const cycle = (now / 3600 + i * 0.21) % 1;
        const env = Math.sin(cycle * Math.PI);
        const side = i % 3;
        const bx = side === 0 ? cl + Math.round(((i * 0.37) % 1) * cw) : side === 1 ? cl - 1 : cl + cw;
        const by = side === 0 ? ct - 1 : ct + Math.round(((i * 0.29) % 0.45) * ch);
        const mx = bx + Math.round(Math.sin(now / 1100 + i * 1.9) * 0.8);
        const my = by - Math.round(cycle * 4);
        const a = 0.42 * env * cardLit;
        if (a < 0.04) continue;
        dot(mx, my, i % 2 === 0 ? `rgba(255, 246, 214, ${a.toFixed(3)})` : `rgba(246, 216, 140, ${a.toFixed(3)})`);
      }
    }
  }
}

export function Arms() {
  const layer = useRef<HTMLDivElement>(null);
  const magicRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let key: string | null = null;
    let cardTarget: CardTarget | null = null;
    let lastPose: Pose | null = null;
    let fadeOut: { t0: number; pose: Pose; target: CardTarget } | null = null;
    let seqStart = 0;
    let pointedSlot: HTMLElement | null = null;
    let lastTipX = "";
    let lastTipY = "";

    let cachedCv: HTMLCanvasElement | null = null;
    let cachedCtx: CanvasRenderingContext2D | null = null;
    let canvasDirty = false;
    const getCtx = (cv: HTMLCanvasElement | null) => {
      if (!cv) return null;
      if (cv !== cachedCv) {
        cachedCv = cv;
        cachedCtx = cv.getContext("2d");
      }
      return cachedCtx;
    };

    let plan: Plan | null = null;
    let fresh = 0;
    let lastPlanAt = -Infinity;
    let seen: { key: string | null; s: number; w: number; h: number } | null = null;
    let tickFn: FrameRequestCallback | null = null;
    const schedule = () => {
      if (!raf && tickFn) raf = requestAnimationFrame(tickFn);
    };
    const stir = (ms = 1500) => {
      fresh = Math.max(fresh, performance.now() + ms);
      if (sceneStore.get().pointing || fadeOut !== null) schedule();
    };
    const onStir = () => stir();
    const stirEvents = ["resize", "pointerup", "keyup", "wheel"] as const;
    stirEvents.forEach((ev) => window.addEventListener(ev, onStir, { passive: true }));
    const watch = new ResizeObserver(onStir);
    if (layer.current?.parentElement) watch.observe(layer.current.parentElement);

    const clearPointed = () => {
      if (!pointedSlot) return;
      delete pointedSlot.dataset.pointed;
      delete pointedSlot.dataset.pointDist;
      pointedSlot.style.removeProperty("--tip-x");
      pointedSlot.style.removeProperty("--tip-y");
      lastTipX = "";
      lastTipY = "";
      pointedSlot = null;
    };

    const setPointed = (slot: HTMLElement | null, pose: Pose, ct: CardTarget) => {
      if (pointedSlot && pointedSlot !== slot) clearPointed();
      pointedSlot = slot;
      if (!slot) return;
      if (slot.dataset.pointed !== "true") slot.dataset.pointed = "true";
      const distKind = ct.distant ? "far" : "near";
      if (slot.dataset.pointDist !== distKind) slot.dataset.pointDist = distKind;
      const tipPctX = `${clamp(((pose.x - ct.left) / Math.max(1, ct.width)) * 100, 15, 85).toFixed(1)}%`;
      const tipPctY = `${ct.distant ? 16 : 10}%`;
      if (tipPctX !== lastTipX) {
        lastTipX = tipPctX;
        slot.style.setProperty("--tip-x", tipPctX);
      }
      if (tipPctY !== lastTipY) {
        lastTipY = tipPctY;
        slot.style.setProperty("--tip-y", tipPctY);
      }
    };

    const clearCanvas = () => {
      if (!canvasDirty) return;
      const cv = magicRef.current;
      const ctx = getCtx(cv);
      if (cv && ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      canvasDirty = false;
    };

    const tick = (now: number) => {
      raf = 0;
      const root = layer.current?.parentElement;
      const pointing = sceneStore.get().pointing;
      if (!root || !armRig.ready) {
        clearPointed();
        clearCanvas();
        if (pointing) schedule();
        return;
      }
      if (root.querySelector(".notebook.is-open")) {
        clearCanvas();
        if (pointing) schedule();
        return;
      }

      const s = armRig.px;
      const w = window.innerWidth;
      const h = window.innerHeight;

      const activeSlot = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active");
      const activeKey = activeSlot?.dataset.pos ?? null;
      const keyChanged = !seen || seen.key !== activeKey;
      if (keyChanged || !seen || Math.abs(seen.s - s) > s * 0.005 || seen.w !== w || seen.h !== h) {
        seen = { key: activeKey, s, w, h };
        if (keyChanged) lastPlanAt = -Infinity;
        stir(2400);
      }
      if (now < fresh && (keyChanged || now - lastPlanAt >= 80)) {
        lastPlanAt = now;
        plan = planFor(root);
      }

      if ((plan?.key ?? null) !== key) {
        const prevTarget = cardTarget;
        key = plan?.key ?? null;
        cardTarget = plan?.target ?? null;
        seqStart = now;
        fadeOut = lastPose && prevTarget && !cardTarget && !reduce ? { t0: now, pose: lastPose, target: prevTarget } : null;
      } else if (plan) {
        cardTarget = plan.target;
      }

      const cv = magicRef.current;
      const drawCanvas = (p: Pose, ct: CardTarget, tipLight: number, connectProg: number, cardLit: number) => {
        if (!cv) return;
        const gw = Math.max(1, Math.ceil(w / MAGIC_PIXEL));
        const gh = Math.max(1, Math.ceil(h / MAGIC_PIXEL));
        if (cv.width !== gw || cv.height !== gh) {
          cv.width = gw;
          cv.height = gh;
        }
        const ctx = getCtx(cv);
        if (ctx) {
          drawMagic(ctx, gw, gh, p, ct, now, tipLight, connectProg, cardLit, reduce);
          canvasDirty = tipLight > 0.01;
        }
      };

      // đầu ngón thật của cánh tay trong cảnh (đang trượt ra hay đã yên), đổi sang px màn
      const tip = pointing ? armRig.tip : null;
      if (!cardTarget || !tip) {
        // không còn lá đang đọc: tắt điểm chọn trên lá và cho ánh sáng lắng dần trong 350 ms
        clearPointed();
        lastPose = null;
        if (fadeOut) {
          const rem = 1 - clamp((now - fadeOut.t0) / FADE_OUT_MS, 0, 1);
          if (rem > 0.01) {
            drawCanvas(fadeOut.pose, fadeOut.target, rem * 0.84, fadeOut.target.distant ? rem : 0, rem * 0.84);
            schedule();
            return;
          }
          fadeOut = null;
        }
        clearCanvas();
        if (pointing || (now < fresh && activeSlot !== null)) schedule();
        return;
      }
      const tx = screenX(tip.x + 0.5);
      const ty = screenY(tip.y + 0.5);
      const pose: Pose = {
        x: tx,
        y: ty,
        aimDeg: (-Math.atan2(cardTarget.x - tx, Math.max(24, cardTarget.y - ty)) * 180) / Math.PI,
      };
      lastPose = pose;

      const elapsed = now - seqStart;
      // Lá gần sáng lên tức thì (~140 ms); lá xa nối bụi sáng rồi mới thắp lá (420–780 ms); sau đó lắng êm về 0.84
      const settleStart = cardTarget.distant ? 860 : 520;
      const settleScale = reduce ? 0.86 : 1 - 0.16 * easeOutCubic(clamp((elapsed - settleStart) / 600, 0, 1));
      const tipLight = (reduce ? 1 : clamp((elapsed - (cardTarget.distant ? 180 : 100)) / 220, 0, 1)) * settleScale;
      const connectProg = !cardTarget.distant ? 0 : reduce ? 1 : clamp((elapsed - 220) / 420, 0, 1);
      const cardLit =
        (reduce ? 1 : clamp((elapsed - (cardTarget.distant ? 420 : 140)) / (cardTarget.distant ? 360 : 240), 0, 1)) *
        settleScale;

      if (cardLit > 0.05 && activeSlot) {
        setPointed(activeSlot, pose, cardTarget);
      } else {
        clearPointed();
      }

      drawCanvas(pose, cardTarget, tipLight, connectProg, cardLit);
      schedule();
    };

    tickFn = tick;
    // vòng lặp chỉ chạy khi đang chỉ bài: lúc thôi chỉ vẫn cần thêm một nhịp để tắt điểm chọn trên lá và xoá ánh sáng
    let wasPointing = sceneStore.get().pointing;
    let lastShiftX = sceneStore.get().shiftX;
    const unsub = sceneStore.subscribe(() => {
      const s = sceneStore.get();
      if (s.pointing) {
        if (!wasPointing || s.shiftX !== lastShiftX) stir(2400);
        schedule();
      } else if (wasPointing || fadeOut !== null) {
        schedule();
      }
      wasPointing = s.pointing;
      lastShiftX = s.shiftX;
    });
    if (sceneStore.get().pointing) schedule();
    return () => {
      cancelAnimationFrame(raf);
      unsub();
      stirEvents.forEach((ev) => window.removeEventListener(ev, onStir));
      watch.disconnect();
      clearPointed();
    };
  }, []);

  return (
    <div ref={layer} className="arm-layer" aria-hidden>
      <div ref={(el) => void (armRig.hand.shade = el)} className="arm-hand is-shade" style={{ backgroundImage: HAND_SRC }} />
      <div ref={(el) => void (armRig.hand.arm = el)} className="arm-hand" style={{ backgroundImage: HAND_SRC }} />
      <canvas ref={magicRef} className="arm-magic" />
    </div>
  );
}
