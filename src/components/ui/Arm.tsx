"use client";
import { useEffect, useRef } from "react";
import { armRig } from "@/lib/armRig";
import { sceneStore } from "@/lib/store";
import { assetUrl } from "@/lib/assets";
import { ARM_SPRITES, type ArmOrientation } from "@/lib/armSprites";

/**
 * Cử chỉ chỉ tay nhẹ của Nguyệt và ánh sáng dẫn hướng tới lá bài đang được nói.
 *
 * Nguyệt ngồi phía trên bàn: bàn tay phải góc 3/4 và ống tay áo chuông rộng bất đối xứng (vẽ bằng Aseprite
 * tại art/aseprite/nguyet_hand.aseprite với 4 khung: idle nghỉ bình tĩnh và 3 hướng cổ tay left/center/right)
 * chỉ cử động gọn trong một vùng hạn chế gần người nàng ở mép trên mặt bàn — không vươn dài xuyên bàn,
 * không che lá nào.
 * Chuỗi trạng thái 4 nhịp (idle → pointing → selecting → settled):
 * - Idle: khi chưa có lá nào được chọn trên bàn (ví dụ bước quyết định/tổng kết), tay thả lỏng ở thế nghỉ
 *   `arm_idle.png` với nhịp thở rất chậm (~3.4s, tối đa 1 px).
 * - Lá gần: đầu ngón phát sáng vàng dịu và hắt ánh sáng cục bộ tức thì lên lá ngay dưới tay (không nối dây).
 * - Lá xa: tay giữ nguyên trong vùng cử chỉ gọn, khẽ xoay cổ tay về phía lá; luồng bụi sáng pixel mảnh
 *   uốn cong nhẹ (7–9 hạt thưa) dẫn từ đầu ngón tới lá được chọn, lá phản hồi bằng quầng viền vàng dịu,
 *   ánh sáng trên tranh và đốm phản xạ ấm trên lớp khăn nhung quanh viền lá, rồi lắng êm về độ sáng dịu.
 */

/** Tỉ lệ quy đổi từ 1 pixel khung sang 1 pixel sprite tay: đồng nhất mật độ pixel với Nguyệt và để ống tay vòm luôn rõ. */
const HAND_SPRITE = 1.65;
/** Kích thước một ô điểm ảnh của lớp canvas ánh sáng phép (khớp phong cách Mist.tsx). */
const MAGIC_PIXEL = 3;

const ENTER_MS = 440;
const SHIFT_MS = 360;
const FADE_OUT_MS = 350;
/** Bóng tay trên khăn: đổ nhẹ về dưới-trái, trùng hướng ánh nến góc trên phải. */
const SHADOW = { x: -3.2, y: 4.5 };

interface Pose {
  /** đầu ngón trỏ (hoặc mép dưới bàn tay nghỉ), toạ độ màn (px CSS) */
  x: number;
  y: number;
  /** trạng thái tay trong 4 khung vẽ tay Aseprite */
  dir: ArmOrientation;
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
  pose: Pose;
  target: CardTarget | null;
}

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeOutCubic = (u: number) => 1 - (1 - u) ** 3;
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
const toBox = (r: DOMRect): Box => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });

function chooseOrientation(aimDeg: number): ArmOrientation {
  if (aimDeg > 7) return "left";
  if (aimDeg < -7) return "right";
  return "center";
}

/** Tính vị trí tay gọn trong vùng cử chỉ phía trên bàn (không đè lên bất kỳ lá nào) và đích ánh sáng trên lá chọn. */
function planFor(root: HTMLElement, s: number, w: number, h: number): Plan | null {
  const mainCards = [...root.querySelectorAll<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot .tarot-card")]
    .map((el) => toBox(el.getBoundingClientRect()))
    .filter((b) => b.r - b.l > 4 && b.b - b.t > 4);
  if (!mainCards.length) return null;

  const allCards = [...root.querySelectorAll<HTMLElement>(".table-spread .table-slot .tarot-card")]
    .map((el) => toBox(el.getBoundingClientRect()))
    .filter((b) => b.r - b.l > 4 && b.b - b.t > 4);

  const spreadLeft = Math.min(...allCards.map((b) => b.l));
  const spreadRight = Math.max(...allCards.map((b) => b.r));
  const spreadWidth = Math.max(80, spreadRight - spreadLeft);
  const spreadCenterX = (spreadLeft + spreadRight) / 2;
  const minCardTop = Math.min(...allCards.map((b) => b.t));

  const topbar = document.querySelector<HTMLElement>(".topbar")?.getBoundingClientRect();
  const topbarBottom = topbar ? topbar.bottom : 48;
  const nb = root.querySelector<HTMLElement>(".notebook.is-docked")?.getBoundingClientRect();
  const nbLeft = nb && nb.width > 4 ? nb.left : w;

  // Vùng cử chỉ ngang gọn quanh tâm bàn (phía Nguyệt ngồi), tránh sát mép màn và tránh sổ ghim
  const marginX = Math.max(48, Math.round(34 * s));
  const rightLimit = Math.max(marginX + 20, Math.min(w - marginX, nbLeft - Math.round(32 * s)));
  const anchorX = clamp(spreadCenterX, marginX, rightLimit);
  const nearGap = Math.max(2, Math.round(1.5 * s));
  const handHalfW = Math.round(16 * s);

  const slot = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active");
  const card = slot?.querySelector<HTMLElement>(".tarot-card");
  if (!slot || !card) {
    // Trạng thái nghỉ (idle): bàn vẫn đang bày lá (ví dụ bước quyết định/tổng kết), tay thả lỏng ở mép trên bàn
    let safeCeiling = h * 0.28;
    for (const b of allCards) {
      if (anchorX + handHalfW > b.l && anchorX - handHalfW < b.r) {
        safeCeiling = Math.min(safeCeiling, b.t - nearGap - Math.round(6 * s));
      }
    }
    const idleMaxY = Math.round((ARM_SPRITES.idle.ay - 4) * s);
    const preferredIdleY = Math.max(topbarBottom + Math.round(34 * s), Math.round(h * 0.12));
    const idleY = Math.max(
      Math.min(safeCeiling, topbarBottom + Math.round(20 * s)),
      Math.min(safeCeiling, idleMaxY, Math.max(preferredIdleY, minCardTop - nearGap - Math.round(10 * s))),
    );
    return {
      key: "idle",
      pose: { x: anchorX, y: idleY, dir: "idle", aimDeg: 0 },
      target: null,
    };
  }

  const cr = card.getBoundingClientRect();
  if (cr.width < 4) return null;

  const maxDx = Math.min(130, Math.max(42, spreadWidth * 0.27));
  const cardCenterX = (cr.left + cr.right) / 2;
  let tipX = clamp(anchorX + clamp(cardCenterX - anchorX, -maxDx, maxDx), marginX, rightLimit);

  // Lá đích nằm dưới một lá khác cùng cột (ví dụ lá 1 của Celtic Cross dưới lá 5): nếu để nguyên, đầu ngón dừng ngay trên
  // lá chặn và trông như đang chỉ lá đó. Dời tay sang làn trống gần nhất (khe giữa các cột, không lá nào nằm trên đích),
  // rồi để luồng bụi sáng dẫn tới lá đích.
  const crBox = toBox(cr);
  const isTarget = (b: Box) => Math.abs(b.l - crBox.l) < 1 && Math.abs(b.t - crBox.t) < 1;
  const blocked = (x: number) =>
    allCards.some((b) => !isTarget(b) && b.t < crBox.t && x + handHalfW > b.l - nearGap && x - handHalfW < b.r + nearGap);
  if (blocked(tipX)) {
    const lanes = [crBox.l, crBox.r, ...allCards.flatMap((b) => [b.l, b.r])]
      .flatMap((edge) => [edge - handHalfW - nearGap * 2, edge + handHalfW + nearGap * 2])
      .map((x) => clamp(x, marginX, rightLimit))
      .filter((x) => !blocked(x))
      .sort((a, b) => Math.abs(a - cardCenterX) - Math.abs(b - cardCenterX));
    if (lanes.length) tipX = lanes[0];
  }

  // Vùng cử chỉ dọc gọn phía trên bàn, luôn đứng phía trên mọi lá trong dải ngang của bàn tay (không che lá)
  let safeCeiling = h * 0.32;
  for (const b of allCards) {
    if (tipX + handHalfW > b.l && tipX - handHalfW < b.r) {
      safeCeiling = Math.min(safeCeiling, b.t - nearGap);
    }
  }
  // Đảm bảo ống tay áo rộng phía trên đầu ngón luôn nối liền vào mép trên màn (không bao giờ hở mép trên ảnh)
  const minPointAy = Math.min(ARM_SPRITES.left.ay, ARM_SPRITES.center.ay, ARM_SPRITES.right.ay);
  const spriteMaxTipY = Math.round((minPointAy - 2) * s);
  const preferredMinY = Math.max(topbarBottom + Math.round(40 * s), Math.round(h * 0.135));
  const maxTipY = Math.min(spriteMaxTipY, Math.round(h * 0.27), Math.round(topbarBottom + 90 * s));
  const isNearHoriz = Math.abs(cardCenterX - tipX) <= Math.max(48, 28 * s);
  const isNearVert = cr.top - nearGap <= maxTipY;

  let tipY: number;
  if (isNearHoriz && isNearVert) {
    tipY = Math.min(cr.top - nearGap, safeCeiling, spriteMaxTipY);
  } else {
    const calmY = Math.min(maxTipY, Math.max(preferredMinY, minCardTop - nearGap));
    tipY = Math.min(calmY, safeCeiling, spriteMaxTipY);
  }
  tipY = Math.max(Math.min(safeCeiling, topbarBottom + Math.round(24 * s)), tipY);

  const targetX = cardCenterX;
  const targetY = cr.top + Math.min(24, cr.height * 0.14);

  // Góc hướng về lá (dương = lá ở bên trái, âm = lá ở bên phải)
  const dx = targetX - tipX;
  const dy = Math.max(24, targetY - tipY);
  const aimDeg = (-Math.atan2(dx, dy) * 180) / Math.PI;
  const dir = chooseOrientation(aimDeg);

  const dist = Math.hypot(cardCenterX - tipX, cr.top + 8 - tipY);
  const distant = dist > Math.max(76, 36 * s);

  return {
    key: `${slot.dataset.pos}`,
    pose: { x: tipX, y: tipY, dir, aimDeg },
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
  const armRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLImageElement>(null);
  const magicRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let key: string | null = null;
    let target: Pose | null = null;
    let cardTarget: CardTarget | null = null;
    let fadeOut: { t0: number; pose: Pose; target: CardTarget } | null = null;
    let anim: { kind: "enter" | "shift"; t0: number; from: Pose } | null = null;
    let seqStart = 0;
    let pointedSlot: HTMLElement | null = null;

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

    const clearPointed = () => {
      if (!pointedSlot) return;
      delete pointedSlot.dataset.pointed;
      delete pointedSlot.dataset.pointDist;
      pointedSlot.style.removeProperty("--tip-x");
      pointedSlot.style.removeProperty("--tip-y");
      pointedSlot = null;
    };

    const setPointed = (slot: HTMLElement | null, pose: Pose, ct: CardTarget) => {
      if (pointedSlot && pointedSlot !== slot) clearPointed();
      pointedSlot = slot;
      if (!slot) return;
      if (slot.dataset.pointed !== "true") slot.dataset.pointed = "true";
      const distKind = ct.distant ? "far" : "near";
      if (slot.dataset.pointDist !== distKind) slot.dataset.pointDist = distKind;
      const tipPctX = clamp(((pose.x - ct.left) / Math.max(1, ct.width)) * 100, 15, 85);
      const tipPctY = ct.distant ? 16 : 10;
      slot.style.setProperty("--tip-x", `${tipPctX.toFixed(1)}%`);
      slot.style.setProperty("--tip-y", `${tipPctY}%`);
    };

    const place = (el: HTMLImageElement | null, p: Pose, s: number, dx = 0, dy = 0) => {
      if (!el) return;
      const sp = ARM_SPRITES[p.dir] ?? ARM_SPRITES.center;
      const src = assetUrl(sp.src);
      if (el.getAttribute("src") !== src) el.setAttribute("src", src);
      const ox = sp.ax * s;
      const oy = sp.ay * s;
      const set = (k: "width" | "height" | "transformOrigin" | "transform" | "visibility", v: string) => {
        if (el.style[k] !== v) el.style[k] = v;
      };
      set("width", `${sp.w * s}px`);
      set("height", `${sp.h * s}px`);
      set("transformOrigin", `${ox}px ${oy}px`);
      set("transform", `translate(${Math.round(p.x - ox + dx)}px, ${Math.round(p.y - oy + dy)}px)`);
      set("visibility", "visible");
    };

    const clearCanvas = () => {
      const cv = magicRef.current;
      const ctx = cv?.getContext("2d");
      if (cv && ctx) ctx.clearRect(0, 0, cv.width, cv.height);
    };

    const hide = () => {
      [armRef.current, shadowRef.current].forEach((el) => el && (el.style.visibility = "hidden"));
      clearCanvas();
    };

    const currentPose = (now: number, s: number): Pose | null => {
      if (!target) return null;
      if (!anim) {
        if (reduce) return target;
        // Nhịp thở rất chậm bình tĩnh (~3.4s, tối đa 1 px theo bậc nguyên) — không nhấp nhô vội vã
        const b = Math.sin(now / 1700) > 0.35 ? 1 : 0;
        // Nhấn cổ tay nhẹ khi ánh sáng vừa bừng lên ở một lá mới rồi lắng êm về vị trí ổn định
        const emphasis =
          cardTarget && now - seqStart < 620
            ? Math.sin(clamp((now - seqStart - 160) / 460, 0, 1) * Math.PI) * 2.5 * s
            : 0;
        return { ...target, y: target.y + b + Math.round(emphasis) };
      }
      const dur = anim.kind === "enter" ? ENTER_MS : SHIFT_MS;
      const u = clamp((now - anim.t0) / dur, 0, 1);
      if (anim.kind === "enter") {
        const e = easeOutCubic(u);
        return {
          x: anim.from.x + (target.x - anim.from.x) * e,
          y: anim.from.y + (target.y - anim.from.y) * e,
          dir: target.dir,
          aimDeg: target.aimDeg,
        };
      }
      const e = easeInOut(u);
      const lift = Math.sin(Math.PI * u) * 3.5 * s;
      const dir = u < 0.45 ? anim.from.dir : target.dir;
      return {
        x: anim.from.x + (target.x - anim.from.x) * e,
        y: anim.from.y + (target.y - anim.from.y) * e - lift,
        dir,
        aimDeg: anim.from.aimDeg + (target.aimDeg - anim.from.aimDeg) * e,
      };
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const root = layer.current?.parentElement;
      if (!root || !armRig.ready) {
        clearPointed();
        return hide();
      }
      if (root.querySelector(".notebook.is-open")) {
        clearCanvas();
        return;
      }

      const s = armRig.px / HAND_SPRITE;
      const w = window.innerWidth;
      const h = window.innerHeight;

      const activeSlot = root.querySelector<HTMLElement>(".table-spread:not(.spread-clarifiers) .table-slot.is-active");
      const hasMainCards = !!root.querySelector(".table-spread:not(.spread-clarifiers) .table-slot .tarot-card");
      const activeKey = activeSlot?.dataset.pos ?? (hasMainCards ? "idle" : null);
      if (!seen || seen.key !== activeKey || Math.abs(seen.s - s) > s * 0.005 || seen.w !== w || seen.h !== h) {
        seen = { key: activeKey, s, w, h };
        stir(2400);
      }
      if (now < fresh) plan = planFor(root, s, w, h);

      if ((plan?.key ?? null) !== key) {
        const prevPose = currentPose(now, s);
        const prevTarget = cardTarget;
        key = plan?.key ?? null;
        target = plan?.pose ?? null;
        // báo hướng tay cho cảnh 3D (ngẩng lên nhìn Nguyệt vẫn thấy nàng chỉ cùng hướng); chỉ set khi đổi để không vẽ lại thừa
        if (target && target.dir !== "idle" && sceneStore.get().pointDir !== target.dir) sceneStore.set({ pointDir: target.dir });
        cardTarget = plan?.target ?? null;
        seqStart = now;
        if (prevPose && prevTarget && !cardTarget && !reduce) {
          fadeOut = { t0: now, pose: prevPose, target: prevTarget };
        } else {
          fadeOut = null;
        }
        if (!target || reduce) {
          anim = null;
        } else if (prevPose) {
          anim = { kind: "shift", t0: now, from: prevPose };
        } else {
          anim = { kind: "enter", t0: now, from: { x: target.x, y: target.y - 32 * s, dir: target.dir, aimDeg: target.aimDeg } };
        }
      } else if (plan) {
        target = plan.pose;
        cardTarget = plan.target;
      }

      if (anim) {
        const dur = anim.kind === "enter" ? ENTER_MS : SHIFT_MS;
        if (now - anim.t0 >= dur) anim = null;
      }

      const pose = currentPose(now, s);
      if (!pose) {
        clearPointed();
        return hide();
      }

      place(armRef.current, pose, s);
      place(shadowRef.current, pose, s, SHADOW.x * s, SHADOW.y * s);

      const cv = magicRef.current;
      const drawCanvas = (
        p: Pose,
        ct: CardTarget,
        tipLight: number,
        connectProg: number,
        cardLit: number,
      ) => {
        if (!cv) return;
        const gw = Math.max(1, Math.ceil(w / MAGIC_PIXEL));
        const gh = Math.max(1, Math.ceil(h / MAGIC_PIXEL));
        if (cv.width !== gw || cv.height !== gh) {
          cv.width = gw;
          cv.height = gh;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          drawMagic(ctx, gw, gh, p, ct, now, tipLight, connectProg, cardLit, reduce);
        }
      };

      // Trạng thái nghỉ (idle): tắt điểm chọn trên lá và cho ánh sáng lắng dần trong 350 ms
      if (!cardTarget) {
        clearPointed();
        if (fadeOut) {
          const rem = 1 - clamp((now - fadeOut.t0) / FADE_OUT_MS, 0, 1);
          if (rem > 0.01) {
            drawCanvas(fadeOut.pose, fadeOut.target, rem * 0.84, fadeOut.target.distant ? rem : 0, rem * 0.84);
          } else {
            fadeOut = null;
            clearCanvas();
          }
        } else {
          clearCanvas();
        }
        return;
      }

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
    };

    Object.values(ARM_SPRITES).forEach((sp) => {
      const im = new Image();
      im.src = assetUrl(sp.src);
    });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      stirEvents.forEach((ev) => window.removeEventListener(ev, onStir));
      watch.disconnect();
      clearPointed();
    };
  }, []);

  return (
    <div ref={layer} className="arm-layer" aria-hidden>
      <img ref={shadowRef} className="table-arm is-shadow" src={assetUrl(ARM_SPRITES.center.src)} alt="" />
      <img ref={armRef} className="table-arm" src={assetUrl(ARM_SPRITES.center.src)} alt="" />
      <canvas ref={magicRef} className="arm-magic" />
    </div>
  );
}
