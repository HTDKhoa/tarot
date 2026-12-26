"use client";
import { useFrame } from "@react-three/fiber";
import { assetUrl } from "@/lib/assets";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { PX, PixelSprite, framePos, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { sceneStore, useScene } from "@/lib/store";
import { tableRig } from "@/lib/tableRig";
import { armRig } from "@/lib/armRig";
import { ELBOWS } from "./CameraRig";
import { calm } from "@/lib/motion";
import { poseFor } from "@/lib/armPose";
import { ROOM_STILL } from "@/lib/doorway";
import { FACE, NGUYET, OWL, POINT, SHEETS, type FaceKey, type PointPose } from "@/lib/keeperArt";
import type { Mouth } from "@/lib/mouth";
import { ROOM } from "@/lib/sceneArt";
import { tableCards } from "@/lib/tableCards";
import { project } from "@/lib/tableSpace";
import { TablePlane, flameAt, tableAssets } from "./TablePlane";
import { ROOM_LIGHT } from "./roomLight";
import type { EmotionTag } from "@/lib/tarot/types";
import { EYE_GLOW, FACE_EXPRESSION } from "@/lib/tarot/emotion";

const C = "/assets/characters";
const I = "/assets/interior";
const OVERSCAN = 1.08;

/** Thứ tự vẽ: lớp sáng tối nhân lên cả phòng, rồi lửa, quầng nến và mắt sáng nằm trên nó. */
const SHADE = 5;
const OVER_SHADE = 6;

/**
 * Tranh pixel 2D xếp lớp theo chiều sâu. Phối cảnh của phòng và bàn lấy từ khung dựng Blender (art/blender/canh); Nguyệt và Bấc là
 * sprite vẽ (art/nguyet_v2/vao_phong.py) đặt đúng chỗ trong khung ấy. Ánh sáng đã vẽ sẵn trong ảnh: sprite vẽ phẳng, chỉ lay sáng
 * tối theo nhịp nến.
 *
 * Nhịp thở: bốn thế (đầu, thân trên) nhích lên 0 hay 1 px cùng thời gian giữ (giây). Ngực nâng trước, đầu theo sau, rồi ngực hạ
 * trước, đầu hạ sau; khoảng 21 nhịp một phút. Hai cẳng tay tì trên bàn thuộc thân dưới nên đứng yên. */
const BREATH = [
  { head: 0, body: 0, hold: 1.4 },
  { head: 0, body: 1, hold: 0.17 },
  { head: 1, body: 1, hold: 1.1 },
  { head: 1, body: 0, hold: 0.17 },
] as const;

/** Mặt vẽ sẵn cho từng cặp mắt × miệng, nên đang nói nàng vẫn chớp mắt, đang nhìn xuống vẫn nói. Lớp mặt giữ nguyên điểm ảnh của
 * concept: mỗi ô bằng k điểm ảnh khung (0,5–0,58), nên chỉ hiện khi bộ đệm đủ dày để ô nhỏ nhất vẫn phủ trọn một điểm ảnh bộ đệm
 * (HD_SHOW, chừa chút để khỏi bật tắt liên tục quanh ngưỡng); thưa hơn (đồ họa nhẹ) thì dùng mặt ở lưới sprite. */
type Eyes = "mo" | "xuong" | "nua" | "nham";
const glowOf = (f: FaceKey) => (FACE[f] as { glow?: string }).glow;
const HD_MIN_K = Math.min(...Object.values(FACE).map((f) => f.k));
const HD_SHOW = 1.05;
const HD_HIDE = 1;
/** Một cái chớp: mi trên hạ nửa chừng, chạm mi dưới, rồi mở lại; hạ nhanh hơn mở. */
const BLINK: { eyes: Eyes; hold: number }[] = [
  { eyes: "nua", hold: 0.04 },
  { eyes: "nham", hold: 0.08 },
  { eyes: "nua", hold: 0.07 },
];
/** Vừa đưa tay chỉ thì mắt nhìn xuống lá chừng này giây rồi mới ngước lên khách. */
const LOOK_DOWN = 1.3;

/** Dáng tay, vẽ theo khung động tác dựng trong Blender: nghỉ; nhấc (tay rút sang bên, cổ tay kéo lên, ngón rủ theo); treo (đầu ngón trên
 * lá, trỏ đang duỗi); chạm lá. */
type Pose = "nghi" | "nhac_T" | "nhac_P" | PointPose | `treo_${PointPose}`;
const handOf = (p: Pose) => (p === "nghi" ? null : p.includes("T") ? "T" : "P");
/** Tay chỉ nằm trọn trong thân dưới, nên thân trên chỉ có ba ảnh: đủ hai tay, vắng tay trái, vắng tay phải. */
const upperOf = (p: Pose) => Math.max(0, SHEETS.tren.frames.indexOf(`nhac_${handOf(p)}`));
/** Mỗi dáng đi qua giữ chừng này giây: nhấc nhanh, treo trên lá lâu hơn một chút rồi mới chạm. */
const poseHold = (p: Pose) => (p.startsWith("treo") ? 0.15 : 0.11);
/** Các dáng đi qua khi đổi từ dáng này sang dáng kia: nhấc ngón khỏi lá trước, đổi tay thì đặt tay cũ xuống rồi mới đưa tay mới. */
function posePath(from: Pose, to: "nghi" | PointPose): Pose[] {
  if (from === to) return [];
  const a = handOf(from);
  const b = handOf(to);
  const steps: Pose[] = [];
  if (a && !from.includes("_")) steps.push(`treo_${from as PointPose}`);
  if (a !== b) {
    if (a) steps.push(`nhac_${a}`, "nghi");
    if (b) steps.push(`nhac_${b}`);
  }
  if (to !== "nghi") steps.push(`treo_${to}`, to);
  return steps.filter((p, i) => p !== (i ? steps[i - 1] : from));
}

/** Máy hạ tối đa ở góc mặt Nguyệt để lộ bàn tay (hàng khung): nhiều hơn thì mũ trùm chạm mép trên màn. */
const FACE_SHIFT_MAX = 24;
/** Ánh nến lay trên một nhóm sprite phẳng: sáng hơn thì ấm hơn. */
const tint = (group: THREE.Group | null) => {
  if (!group) return;
  const f = tableRig.candle - 0.92;
  group.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
    if (m?.color && m.blending === THREE.NormalBlending && !m.userData.shade) m.color.setRGB(1 + f * 0.34, 1 + f * 0.22, 1 + f * 0.1);
  });
};

const Keeper = memo(function Keeper({ onFrame }: { onFrame: (up: boolean) => void }) {
  const speaking = useScene((s) => s.speaking);
  const mouth = useScene((s) => s.mouth);
  const tag = useScene((s) => s.tag);
  const pointing = useScene((s) => s.pointing);
  const [breath, setBreath] = useState(0);
  const [blink, setBlink] = useState(-1);
  const [pose, setPose] = useState<Pose>("nghi");
  const [down, setDown] = useState(false);
  const [hd, setHd] = useState(false);
  const lit = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Group>(null);
  const clocks = useRef({ breath: 0, blink: 3, again: false, pose: 0, look: 0, dialog: 0, dialogTop: Infinity });

  useFrame(({ camera, size, gl }, dt) => {
    const t = clocks.current;
    // số điểm ảnh bộ đệm trên một ô của lớp mặt ở mặt phẳng z = 0
    const cam = camera as THREE.PerspectiveCamera;
    const visH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const texel = ((size.height * gl.getPixelRatio() * PX * OVERSCAN) / visH) * HD_MIN_K;
    if (hd !== texel >= (hd ? HD_HIDE : HD_SHOW)) setHd(!hd);
    tint(lit.current);
    // bóng nàng trên khăn vẽ theo góc mặt Nguyệt: bàn nghiêng đi thì tan
    const sm = (shadow.current?.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial | undefined;
    if (sm) sm.opacity = Math.max(0, 1 - tableRig.progress * 4);
    // hơi thở, mắt và tay mỗi thứ một đồng hồ; miệng đi theo chữ trên hộp thoại (lib/mouth): đang nói nàng vẫn thở và vẫn chớp mắt
    // khách giảm chuyển động: nàng ngồi yên, không thở không chớp; miệng, nét mặt và tay chỉ bài vẫn đổi vì mang nghĩa
    const still = calm();
    if (!still) t.breath += dt;
    if (t.breath > BREATH[breath].hold) {
      t.breath = 0;
      const n = (breath + 1) % BREATH.length;
      setBreath(n);
      if (BREATH[n].body !== BREATH[breath].body) onFrame(BREATH[n].body === 1);
    }
    if (!still || blink >= 0) t.blink -= dt;
    if (t.blink <= 0) {
      const next = blink + 1;
      if (next < BLINK.length) {
        setBlink(next);
        t.blink = BLINK[next].hold;
      } else {
        setBlink(-1);
        // thỉnh thoảng chớp liền hai cái
        t.again = !t.again && Math.random() < 0.18;
        t.blink = t.again ? 0.12 : 2.4 + Math.random() * 4;
      }
    }

    // tay: dáng có đầu ngón gần cột của lá đang đọc nhất; đi qua các dáng trung gian chứ không nhảy thẳng
    let want: "nghi" | PointPose = "nghi";
    if (pointing) {
      const spot = tableCards.active !== null ? tableCards.spots[tableCards.active] : undefined;
      want = poseFor(spot ? project(spot.u, spot.v, 0).x : 372);
    }
    t.pose -= dt;
    if (t.pose <= 0 && pose !== want) {
      const [next] = still ? [want] : posePath(pose, want);
      setPose(next);
      t.pose = poseHold(next);
      if (pointing && next === (still ? want : `treo_${want}`)) t.look = LOOK_DOWN;
    }
    t.look = Math.max(0, t.look - dt);
    if (down !== (pointing && t.look > 0)) setDown(!down);

    // mép trên hộp thoại đổi theo độ dài câu: đo thưa (3 lần mỗi giây), chỉ khi đang chỉ bài ở góc mặt Nguyệt
    if (pointing && want !== "nghi" && tableRig.progress < 0.5) {
      t.dialog -= dt;
      if (t.dialog <= 0) {
        t.dialog = 0.33;
        const box = document.querySelector<HTMLElement>(".dialogue");
        t.dialogTop = box ? armRig.face.top + box.getBoundingClientRect().top / armRig.face.px : Infinity;
      }
      armRig.faceShift = THREE.MathUtils.clamp(POINT[want].y + 8 - t.dialogTop, 0, FACE_SHIFT_MAX);
    } else armRig.faceShift = 0;
  });

  const g = EYE_GLOW[tag];
  // nói xong một câu thì mặt đổi theo cảm xúc của câu (như ô chân dung); đang nói hay đang nhìn xuống lá thì là mặt chính
  const expr = speaking || down ? null : FACE_EXPRESSION[tag];
  const eyes: Eyes = expr === "03" ? "nham" : blink >= 0 ? BLINK[blink].eyes : down ? "xuong" : "mo";
  const lips: Mouth = speaking ? mouth : "kep";
  const key = `${eyes}_${expr ?? lips}` as FaceKey;
  const face = FACE[key];
  const glow = SHEETS.mat_sang.frames.indexOf(glowOf(key) ?? "");
  const { head, body } = BREATH[breath];
  const up = (at: { x: number; bottom: number }, by: number) => ({ x: at.x, bottom: at.bottom - by });
  return (
    <>
      {/* bóng người và tay đổ lên khăn, vẽ cho từng dáng */}
      <group ref={shadow}>
        <PixelSprite src={SHEETS.bong} frame={SHEETS.bong.frames.indexOf(pose)} position={[0, 0, 0.002]} at={NGUYET.shadow} overscan={OVERSCAN} mode="shade" />
      </group>
      {/* đặt ngay trước mặt bàn (z = 0.005 so với 0) để hai bàn tay nằm trên khăn, gần đồng phẳng nên không sinh thị sai khi lia
          dọc. Đầu nằm dưới thân một chút: chỗ nối ở cổ tự khuất */}
      <group ref={lit}>
        <PixelSprite src={`${C}/nguyet_dau.png`} mode="flat" position={[0, 0, 0.005]} at={up(NGUYET.head, head)} overscan={OVERSCAN} />
        <group visible={!hd}>
          <PixelSprite src={SHEETS.matnho} frame={SHEETS.matnho.frames.indexOf(face.low)} mode="flat" position={[0, 0, 0.0051]} at={up(NGUYET.face_low, head)} overscan={OVERSCAN} />
        </group>
        <group visible={hd}>
          <PixelSprite src={SHEETS.mat} frame={SHEETS.mat.frames.indexOf(key)} mode="flat" position={[0, 0, 0.0051]} at={up(face, head)} scale={face.k} overscan={OVERSCAN} />
        </group>
        <PixelSprite src={SHEETS.duoi} frame={SHEETS.duoi.frames.indexOf(pose)} mode="flat" position={[0, 0, 0.0052]} at={NGUYET.lower} overscan={OVERSCAN} />
        <PixelSprite src={SHEETS.tren} frame={upperOf(pose)} mode="flat" position={[0, 0, 0.0053]} at={up(NGUYET.upper, body)} overscan={OVERSCAN} />
      </group>
      <group visible={hd && glow >= 0}>
        <PixelSprite src={SHEETS.mat_sang} frame={Math.max(0, glow)} position={[0, 0, 0.0062]} at={up(face, head)} scale={face.k} overscan={OVERSCAN} renderOrder={OVER_SHADE} mode="glow" glowColor={g.color} glowStrength={g.strength * 0.18} />
      </group>
      <TableArm active={pointing} />
    </>
  );
});

/**
 * Cánh tay ở góc mặt bàn: khi thân nàng đã trôi khỏi mép trên màn, cũng dáng tay ấy nhìn từ trên xuống thò vào từ mép trên, đầu
 * ngón dừng ngay trên lá đang đọc (armRig.want). Đổi lá thì tay rút khỏi mép trên màn rồi mới vươn xuống lá kia; thôi chỉ cũng rút lên. Đầu ngón hiện tại ghi
 * vào armRig.tip để lớp DOM thắp sáng. Lá bài là DOM nằm trên cảnh 3D, nên tay cũng vẽ ở DOM (armRig.hand, Arm.tsx) để đè lên lá;
 * ở đây chỉ tính chỗ đứng.
 */
const ARM_WANT = { x: 320, y: 324 };
/** Hai tay nàng trên bàn hết ở hàng này: mép trên màn qua khỏi đây thì cánh tay góc mặt bàn mới hiện dần (chừng này hàng khung), để
 * không lúc nào có hai bàn tay cùng chỉ. */
const KEEPER_BOTTOM = 272;
const ARM_FADE_ROWS = 22;
/** Rút tay lên khỏi mép trên màn chừng này hàng khung nữa mới tính là khuất. */
const ARM_CLEAR = 14;
/** Còn cách lá quá chừng này hàng thì là dáng treo; vào trong thì chạm. */
const ARM_TOUCH = 3;
/** Bóng tay đổ lên khăn, về dưới-trái vì nến ở góc trên phải; tay còn treo thì bóng rời xa hơn. */
const ARM_SHADOW = { treo: { dx: -9, dy: 7 }, cham: { dx: -4, dy: 3 } };

function placeArm(el: HTMLElement | null, frame: number, at: { w: number; h: number; tx: number; ty: number }, tipX: number, tipY: number, opacity: number) {
  if (!el) return;
  el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
  if (opacity <= 0.01) return;
  const k = armRig.px;
  const x = armRig.left.x + (tipX - at.tx - ELBOWS.left[0]) * k;
  const y = armRig.left.y + (tipY - at.ty - ELBOWS.left[1]) * k;
  el.style.opacity = String(opacity);
  el.style.width = `${at.w * k}px`;
  el.style.height = `${at.h * k}px`;
  el.style.backgroundSize = `${SHEETS.ban.w * k}px auto`;
  // các khung chồng dọc, cách nhau một hàng trống
  el.style.backgroundPosition = `0 ${-frame * (SHEETS.ban.h + 1) * k}px`;
  el.style.transform = `translate(${x}px, ${y}px)`;
}

function TableArm({ active: pointing }: { active: boolean }) {
  const s = useRef({ pose: "T0" as PointPose, card: null as number | null, slide: 0, x: ARM_WANT.x, y: ARM_WANT.y, on: false });

  useFrame((_, dt) => {
    const active = pointing && !armRig.busy;
    const a = s.current;
    const { arm, shade } = armRig.hand;
    const hide = () => [arm, shade].forEach((el) => el && (el.style.visibility = "hidden"));
    armRig.touch = null;
    if (!active && (!a.on || calm())) {
      a.on = false;
      armRig.tip = null;
      hide();
      return;
    }
    const want = armRig.want ?? ARM_WANT;
    const spot = tableCards.active !== null ? tableCards.spots[tableCards.active] : undefined;
    const next = poseFor(spot ? project(spot.u, spot.v, 0).x : 372);
    const show = THREE.MathUtils.clamp((armRig.viewTop - KEEPER_BOTTOM) / ARM_FADE_ROWS, 0, 1);
    // tay khuất hẳn khi đầu ngón đã qua mép trên màn; chỉ lúc ấy mới đổi dáng và sang cột của lá khác
    const clear = Math.max(ARM_CLEAR, a.y - armRig.tableTop + ARM_CLEAR);
    const leaving = a.on && (!active || a.card !== tableCards.active);
    if (leaving && !calm()) a.slide = THREE.MathUtils.damp(a.slide, clear * 1.3, 12, dt);
    if (!a.on || (leaving && (calm() || a.slide >= clear))) {
      if (!active) {
        a.on = false;
        hide();
        return;
      }
      Object.assign(a, { on: true, pose: next, card: tableCards.active, x: want.x, y: want.y });
      a.slide = Math.max(ARM_CLEAR, want.y - armRig.tableTop + ARM_CLEAR);
    } else if (!leaving) {
      // chỗ nằm của lá đo xong sau khi tay đã bắt đầu vươn: còn ở ngoài mép thì theo ngay, đã vào thì trượt tới
      if (a.slide > clear * 0.6) Object.assign(a, { pose: next, x: want.x, y: want.y });
      a.slide = THREE.MathUtils.damp(a.slide, 0, 9, dt);
      a.x = THREE.MathUtils.damp(a.x, want.x, 10, dt);
      a.y = THREE.MathUtils.damp(a.y, want.y, 10, dt);
    }
    if (calm()) Object.assign(a, { slide: 0, x: want.x, y: want.y });
    const x = Math.round(a.x);
    // bám mép trên màn khi máy còn đang hạ; tới góc mặt bàn thì đúng hàng lớp DOM chọn
    const y = Math.round(a.y + Math.min(0, armRig.viewTop - armRig.tableTop) - a.slide);
    const phase = a.slide > ARM_TOUCH ? "treo" : "cham";
    const at = POINT[a.pose][phase];
    const frame = SHEETS.ban.frames.indexOf(phase === "treo" ? `treo_${a.pose}` : a.pose);
    placeArm(arm, frame, at, x, y, show);
    placeArm(shade, frame, at, x + ARM_SHADOW[phase].dx, y + ARM_SHADOW[phase].dy, show * 0.42);
    armRig.tip = active ? { x, y } : null;
    if (phase === "cham" && !leaving && show > 0.9) armRig.touch = a.card;
  });

  return null;
}

const OWL_SRC = [0, 1, 2, 3].map((i) => `${C}/bac_${i}.png`);
const OWL_GLOW_SRC = [0, 1, 2, 3].map((i) => `${C}/bac_glow_${i}.png`);

/** Bấc đậu trên vai trái của Nguyệt (bên phải người xem). Khung: 0 nghỉ, 1 hít, 2 nhắm mắt, 3 nghiêng đầu. */
function Owl({ up }: { up: boolean }) {
  const tag = useScene((s) => s.tag);
  const [f, setF] = useState(0);
  const t = useRef(0);
  const lit = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    tint(lit.current);
    if (calm()) {
      const rest = tag === "surprise" || tag === "reveal" ? 3 : 0;
      if (f !== rest) setF(rest);
      return;
    }
    t.current += dt;
    // nhịp thở chậm: nghỉ (0) giữ 1,2 s, hít (1) 0,6 s; chớp mắt (2) thoáng 0,15 s; nghiêng đầu (3) khi có điều bất ngờ
    const hold = f === 0 ? 1.2 : f === 2 ? 0.15 : f === 3 ? 1.6 : 0.6;
    if (t.current > hold) {
      t.current = 0;
      setF((prev) => {
        if (tag === "surprise" || tag === "reveal") return 3;
        if (prev === 0 && Math.random() < 0.18) return 2;
        if (prev === 0 && Math.random() < 0.05) return 3;
        return prev === 0 ? 1 : 0;
      });
    }
  });
  const at = { x: OWL.x, bottom: OWL.bottom - (up ? 1 : 0) };
  return (
    <>
      <group ref={lit}>
        {/* đuôi rủ ra sau vai: vẽ sau Nguyệt (z 0.003 < 0.005) */}
        <PixelSprite src={`${C}/bac_duoi.png`} mode="flat" position={[0, 0, 0.003]} at={at} overscan={OVERSCAN} />
        <PixelSprite src={OWL_SRC} frame={f} mode="flat" position={[0, 0, 0.007]} at={at} overscan={OVERSCAN} />
      </group>
      <PixelSprite src={OWL_GLOW_SRC} frame={f} position={[0, 0, 0.009]} at={at} overscan={OVERSCAN} renderOrder={OVER_SHADE} mode="glow" glowStrength={0.45} glowColor="#ffc46b" />
    </>
  );
}

const CANDLES = ["candle_a", "candle_b"] as const;
/** Sprite neo cạnh dưới ở gốc toạ độ, để nhóm cha đặt và phóng nó. */
const ORIGIN = { x: 320, bottom: 180 };

const Candle = memo(function Candle() {
  const halo = useRef<THREE.Mesh>(null);
  const wall = useRef<THREE.Group>(null);
  const tex = useRadialTexture("rgba(255,190,110,0.9)", "rgba(255,150,60,0)");
  const [flame, setFlame] = useState(0);
  const flash = useRef(0);
  const lastTag = useRef<EmotionTag>("neutral");
  const flames = useMemo(() => [0, 1, 2, 3].map((i) => `${I}/flame_${i}.png`), []);
  const tf = useRef(0);
  const flameRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, dt) => {
    const tag = sceneStore.get().tag;
    if (tag !== lastTag.current) {
      if (tag === "reveal" || tag === "surprise") flash.current = 1;
      lastTag.current = tag;
    }
    flash.current = Math.max(0, flash.current - dt * 1.5);
    const still = calm();
    const t = clock.elapsedTime;
    const flicker = still ? 0.9 : 0.88 + Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.05 + Math.random() * 0.03;
    const base = tag === "solemn" ? 0.55 : tag === "warm" ? 1.15 : 1;
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.09 * base * flicker * (1 + flash.current);
    // quầng nến trên tường và kệ
    const glow = wall.current?.children[0] as THREE.Mesh | undefined;
    if (glow) (glow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * base * (flicker * 2.6 - 1.6) * (1 + flash.current * 0.6));
    tableRig.setCandle(base * flicker * (1 + flash.current * 0.28));
    // ngọn lửa ngồi trên bấc ở mọi góc máy; một quầng sáng chung giữa hai ngọn
    const at = CANDLES.map((n) => flameAt(n, tableRig.progress));
    at.forEach((f, i) => {
      const g = flameRefs.current[i];
      if (!g) return;
      const [x, y] = framePos(f.x, f.y, 0.035);
      g.position.set(x * OVERSCAN, y * OVERSCAN, 0);
      g.scale.setScalar(f.scale);
      g.visible = tableRig.progress < 0.9;      // góc bàn: ngọn lửa ở ngoài mép trên màn, chỉ còn đuôi sáng ngả xanh trên sáp nến
    });
    const [lx, ly] = framePos((at[0].x + at[1].x) / 2, (at[0].y + at[1].y) / 2 - 6, 0.03);
    halo.current?.position.set(lx * OVERSCAN, ly * OVERSCAN, 0.04);
    if (!still) tf.current += dt;
    if (tf.current > 0.12) {
      tf.current = 0;
      setFlame((f) => (f + 1) % 4);
    }
  });

  return (
    <>
      <group ref={wall}>
        <PixelSprite src={`${I}/room_glow.png`} position={[0, 0, -0.79]} at={ROOM} overscan={OVERSCAN} mode="glow" glowStrength={1} />
      </group>
      <mesh ref={halo} scale={[2.6, 2.6, 1]} renderOrder={OVER_SHADE}>
        <planeGeometry />
        <meshBasicMaterial map={tex} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* hai ngọn lửa lệch nhịp nhau nửa vòng để không chập chờn cùng lúc */}
      {CANDLES.map((n, i) => (
        <group key={n} ref={(el) => void (flameRefs.current[i] = el)}>
          <PixelSprite src={flames} frame={(flame + i * 2) % 4} position={[0, 0, 0.035]} at={ORIGIN} overscan={OVERSCAN} renderOrder={OVER_SHADE} mode="glow" glowStrength={0.9} glowColor="#ffc47a" />
        </group>
      ))}
    </>
  );
});

const SHADE_AREA = { x: 320, y: 360, w: 1100, h: 1100 };
/** Lớp sáng tối của căn phòng (roomLight.ts), nhân lên mọi thứ đã vẽ. Máy hạ xuống xem bài thì tan đi: mặt khăn có ánh nến riêng. */
function RoomShade() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vF; void main() { vF = vec2(${SHADE_AREA.x}.0, ${SHADE_AREA.y}.0) + vec2(uv.x - 0.5, 0.5 - uv.y) * vec2(${SHADE_AREA.w}.0, ${SHADE_AREA.h}.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${ROOM_LIGHT}\nuniform float candle; uniform float fade; varying vec2 vF; void main() { gl_FragColor = vec4(mix(roomLight(vF, candle), vec3(1.0), fade), 1.0); }`,
        uniforms: { candle: { value: 1 }, fade: { value: 0 } },
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcColorFactor,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame(() => {
    material.uniforms.candle.value = tableRig.candle / 0.9;
    material.uniforms.fade.value = THREE.MathUtils.smoothstep(tableRig.progress, 0.1, 0.8);
  });
  const [x, y] = framePos(SHADE_AREA.x, SHADE_AREA.y, 0);
  return (
    <mesh position={[x * OVERSCAN, y * OVERSCAN, 0]} scale={[SHADE_AREA.w * PX * OVERSCAN, SHADE_AREA.h * PX * OVERSCAN, 1]} renderOrder={SHADE} material={material}>
      <planeGeometry />
    </mesh>
  );
}

/** Hạt bụi sáng ấm lơ lửng phía trên mặt bàn (lớp tiền cảnh) với thị sai chuột rất nhẹ; tắt ở mức đồ họa nhẹ. */
function TableDust() {
  const quality = useScene((s) => s.quality);
  const g = useRef<THREE.Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!g.current || calm()) return;
    g.current.position.x = THREE.MathUtils.damp(g.current.position.x, -pointer.x * 0.08, 3, dt);
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, -pointer.y * 0.05, 3, dt);
  });
  if (quality === "low") return null;
  return (
    <group ref={g}>
      <Fireflies count={10} area={[5.4, 2.8, 0.7]} center={[0, -2.55, 0.85]} color="#f6c496" size={2.5} />
    </group>
  );
}

const preloadedUrls = new Set<string>();

/** Nạp trước ảnh của cảnh trong nhà (chỉ tải texture vào cache, không chạy useFrame/setState khi còn ở ngoài rừng). */
export function preloadInteriorAssets(portrait: boolean) {
  const toLoad = [
    ...["room", "room_glow", "moon_glow", "curtains", "flame_0", "flame_1", "flame_2", "flame_3"].map((n) => `${I}/${n}.png`),
    ...tableAssets(portrait),
    `${C}/nguyet_dau.png`,
    ...Object.values(SHEETS).map((s) => s.src),
    ...OWL_SRC,
    ...OWL_GLOW_SRC,
    `${C}/bac_duoi.png`,
    portrait ? ROOM_STILL.doc : ROOM_STILL.ngang,
  ]
    .map(assetUrl)
    .filter((u) => !preloadedUrls.has(u));
  if (toLoad.length) {
    toLoad.forEach((u) => preloadedUrls.add(u));
    useTexture.preload(toLoad);
  }
}

const StaticInterior = memo(function StaticInterior({ portrait }: { portrait: boolean }) {
  return (
    <>
      <color attach="background" args={["#08060d"]} />
      <PixelSprite src={`${I}/room.png`} mode="flat" position={[0, 0, -0.8]} at={ROOM} overscan={OVERSCAN} />
      <PixelSprite src={`${I}/moon_glow.png`} position={[0, 0, -0.79]} at={ROOM} overscan={OVERSCAN} mode="glow" glowStrength={0.9} glowColor="#dfe6ff" />
      {/* rèm hai bên: lớp giữa, sau Nguyệt và mặt bàn, lệch thị sai nhẹ với bức tường */}
      <PixelSprite src={`${I}/curtains.png`} mode="flat" position={[0, 0, -0.3]} at={ROOM} overscan={OVERSCAN} />
      <TablePlane portrait={portrait} />
      <RoomShade />
      <Candle />
      <Fireflies count={14} area={[5, 2.6, 1]} center={[0, 0.3, -0.3]} color="#ffd9a0" size={3} />
      <TableDust />
    </>
  );
});

/**
 * Trong nhà là một khung liền từ trên xuống: Nguyệt, rồi ngay dưới tay nàng là mặt bàn. Bàn nằm ngang theo phối cảnh khi nhìn
 * Nguyệt và nghiêng dần về phía khách khi máy hạ xuống xem bài (TablePlane). Toàn bộ cụm tiền cảnh (mặt bàn z = 0, Nguyệt ngồi z = 0.005, Bấc z = 0.007,
 * lửa nến z = 0.035) đặt gần đồng phẳng để không bị lệch thị sai khi máy lia dọc; rèm ở z = -0.3 và bức tường phía sau ở z = -0.8 giữ chiều sâu.
 */
export function InteriorScene({ portrait = false }: { portrait?: boolean }) {
  const [up, setUp] = useState(false);
  return (
    <group>
      <StaticInterior portrait={portrait} />
      <Keeper onFrame={setUp} />
      <Owl up={up} />
    </group>
  );
}
