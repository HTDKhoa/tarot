"use client";
import { useFrame } from "@react-three/fiber";
import { assetUrl } from "@/lib/assets";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PixelSprite, framePos, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { sceneStore, useScene } from "@/lib/store";
import { tableRig } from "@/lib/tableRig";
import { armRig } from "@/lib/armRig";
import { ARM_SPRITES } from "@/lib/armSprites";
import type { EmotionTag } from "@/lib/tarot/types";
import { EYE_GLOW } from "@/lib/tarot/emotion";

const C = "/assets/characters";
const I = "/assets/interior";
const OVERSCAN = 1.08;

/** Nguyệt ngồi sau bàn (art/nguyet_v2/build_web.py, từ nguyet_seated_keeper_1x.png 160×176): ghế tay vịn thấp,
 * hai cẳng tay tì mép xa của bàn, bàn tay đan đặt lên khăn. Hàng 156 (mép dưới cẳng tay) trùng mép xa y = 250. */
const KEEPER_W = 160;
const KEEPER_H = 176;
const KEEPER_FOREARM = 156;
const KEEPER_AT = { x: 320, bottom: 250 - KEEPER_FOREARM + KEEPER_H };
/** Hai ngọn nến trên chân nến đồng ở mép xa bên phải bàn (sáp vẽ sẵn trong tabletop.png, đáy ngọn lửa trùm bấc). */
const FLAMES_AT = [
  { x: 440, bottom: 229 },
  { x: 418, bottom: 239 },
];
/** Phòng neo đáy ở y 340 để hàng nến sàn và vệt nước hiện ngay trên mép xa của bàn. */
const ROOM_AT = { x: 320, bottom: 340 };

interface Anchors {
  /** điểm chân cú (giữa hai chân) trong khung keeper */
  owl_feet?: [number, number];
  /** điểm chân trong chính sprite cú, và cỡ sprite: thân và đuôi rủ xuống dưới điểm bám */
  owl_feet_sprite?: [number, number];
  owl_frame?: [number, number];
}

function useAnchors() {
  const [a, setA] = useState<Anchors>({});
  useEffect(() => {
    fetch(assetUrl(`${C}/anchors.json`))
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => setA(normalizeAnchors(j)))
      .catch(() => {});
  }, []);
  return a;
}

function normalizeAnchors(j: Record<string, unknown>): Anchors {
  const pair = (k: string): [number, number] | undefined => {
    const v = j[k];
    return Array.isArray(v) && v.length >= 2 ? [Number(v[0]), Number(v[1])] : undefined;
  };
  return { owl_feet: pair("owl_feet_in_keeper"), owl_feet_sprite: pair("owl_feet_in_owl_sprite"), owl_frame: pair("owl_frame") };
}

/** Frame idle 1–2 nâng phần trên người lên 1px (anchors.json: upper_dy). */
const IDLE_ORDER = [0, 1, 2, 3, 2, 1];
const idleUp = (i: number) => i === 1 || i === 2;

const GLOW = EYE_GLOW;

function Keeper({ onFrame }: { onFrame: (up: boolean) => void }) {
  const speaking = useScene((s) => s.speaking);
  const tag = useScene((s) => s.tag);
  const pointing = useScene((s) => s.pointing);
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const idle = useMemo(() => IDLE_ORDER.map((i) => `${C}/keeper_idle_${i}.png`), []);
  const speak = useMemo(() => [0, 1, 2, 1].map((i) => `${C}/keeper_speak_${i}.png`), []);
  const acc = useRef(0);
  const frameRef = useRef(0);
  const nextBlink = useRef(3);

  useFrame((_, dt) => {
    acc.current += dt;
    const fps = speaking ? 9 : 3;
    if (acc.current > 1 / fps) {
      acc.current = 0;
      const n = (frameRef.current + 1) % (speaking ? speak.length : idle.length);
      frameRef.current = n;
      setFrame(n);
      onFrame(!speaking && idleUp(IDLE_ORDER[n % IDLE_ORDER.length]));
    }
    nextBlink.current -= dt;
    if (nextBlink.current <= 0) {
      setBlink(true);
      setTimeout(() => setBlink(false), 140);
      nextBlink.current = 2.5 + Math.random() * 4;
    }
  });

  const g = GLOW[tag];
  const blinking = blink && !speaking;
  const src = blinking ? `${C}/keeper_blink.png` : speaking ? speak[frame % speak.length] : idle[frame % idle.length];
  const up = !speaking && !blinking && idleUp(IDLE_ORDER[frame % IDLE_ORDER.length]);
  const all = useMemo(() => [...idle, ...speak, `${C}/keeper_blink.png`], [idle, speak]);
  const glows = useMemo(() => [`${C}/keeper_glow.png`, `${C}/keeper_glow_up.png`, `${C}/keeper_glow_blink.png`], []);
  return (
    <>
      {/* nạp sẵn mọi frame để đổi frame không bị nháy; đặt ngay trước mặt bàn (z = 0.005 vs 0) để hai bàn tay đan nằm trên
          khăn, gần đồng phẳng nên không sinh thị sai khi lia dọc */}
      <PixelSprite src={all} frame={all.indexOf(src)} position={[0, 0, 0.005]} at={KEEPER_AT} overscan={OVERSCAN} />
      <PixelSprite src={glows} frame={blinking ? 2 : up ? 1 : 0} position={[0, 0, 0.006]} at={KEEPER_AT} overscan={OVERSCAN} mode="glow" glowColor={g.color} glowStrength={g.strength * 0.18} />
      {/* bàn tay đan đặt trên khăn; khi đang chỉ lá thì tay này vươn ra thành cánh tay chỉ bài (PointArm) */}
      {!pointing && <PixelSprite src={`${C}/keeper_hand_rest.png`} position={[0, 0, 0.0055]} at={KEEPER_AT} overscan={OVERSCAN} />}
      {pointing && <PointArm />}
    </>
  );
}

/**
 * Cánh tay Nguyệt chỉ lá đang đọc ở góc mặt nàng, cùng thang pixel với thân (bộ tay ARM_SPRITES, 1 px sprite = 1 px khung,
 * như lớp tay ở góc mặt bàn). Lệch ngang và hướng chỉ lấy theo armRig.tip (Arm.tsx tính ở góc mặt bàn) nên hai góc nhìn
 * chỉ cùng một phía; đầu ngón chạm mép khăn ngay trên hộp thoại (góc này không thấy phần khăn xa hơn).
 */
const ARM_DEFAULT = { x: 318, y: 300, dir: "center" as const };
const ARM_FACE_Y = 262;
function PointArm() {
  const [shown, setShown] = useState<{ x: number; y: number; dir: "left" | "center" | "right" }>(() => armRig.tip ?? ARM_DEFAULT);
  const cur = useRef({ x: shown.x, y: ARM_FACE_Y });
  useFrame((_, dt) => {
    const t = armRig.tip ?? ARM_DEFAULT;
    cur.current.x = THREE.MathUtils.damp(cur.current.x, THREE.MathUtils.clamp(t.x, 284, 352), 9, dt);
    cur.current.y = THREE.MathUtils.damp(cur.current.y, ARM_FACE_Y, 9, dt);
    const x = Math.round(cur.current.x);
    const y = Math.round(cur.current.y);
    if (x !== shown.x || y !== shown.y || t.dir !== shown.dir) setShown({ x, y, dir: t.dir });
  });
  const sp = ARM_SPRITES[shown.dir];
  const at = { x: shown.x - sp.ax + sp.w / 2, bottom: shown.y - sp.ay + sp.h };
  return <PixelSprite src={sp.src} position={[0, 0, 0.0056]} at={at} overscan={OVERSCAN} />;
}

function Owl({ anchors, up }: { anchors: Anchors; up: boolean }) {
  const tag = useScene((s) => s.tag);
  const frames = useMemo(() => [0, 1, 2, 3].map((i) => `${C}/owl_idle_${i}.png`), []);
  const [f, setF] = useState(0);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    // nhịp thở chậm: nghỉ (0) giữ 1,2 s, hít (1) 0,6 s; chớp mắt (2) thoáng 0,15 s; nghiêng đầu (3) khi có điều bất ngờ
    const hold = f === 0 ? 1.2 : f === 2 ? 0.15 : 0.6;
    if (t.current > hold) {
      t.current = 0;
      setF((prev) => {
        if (tag === "surprise" || tag === "reveal") return 3;
        if (prev === 0 && Math.random() < 0.18) return 2;
        return prev === 0 ? 1 : 0;
      });
    }
  });
  // Bấc đậu trên vai trái của Nguyệt (bên phải người xem, phía không có bím tóc); neo theo điểm chân trong khung keeper
  // điểm chân của sprite (sx, sy) đặt đúng lên điểm vai (fx, fy) trong khung keeper; `at` neo theo tâm ngang và cạnh dưới
  const [fx, fy] = anchors.owl_feet ?? [120, 86];
  const [sx, sy] = anchors.owl_feet_sprite ?? [13, 66];
  const [ow, oh] = anchors.owl_frame ?? [40, 84];
  const left = KEEPER_AT.x - KEEPER_W / 2 + fx - sx;
  const top = KEEPER_AT.bottom - KEEPER_H + fy - sy - (up ? 1 : 0);
  const at = { x: left + ow / 2, bottom: top + oh };
  // ánh mắt theo từng khung: nghỉ, hít (mắt hạ 1 px), nghiêng đầu (mắt sang phải 1 px); khung chớp mắt không có ánh
  const glows = useMemo(() => [`${C}/owl_glow.png`, `${C}/owl_glow_breath.png`, `${C}/owl_glow_tilt.png`], []);
  return (
    <>
      {/* đuôi rủ ra sau vai: vẽ sau Nguyệt (z 0.003 < 0.005); đầu, thân và móng ở trước nàng */}
      <PixelSprite src={`${C}/owl_tail.png`} position={[0, 0, 0.003]} at={at} overscan={OVERSCAN} />
      <PixelSprite src={frames} frame={f} position={[0, 0, 0.007]} at={at} overscan={OVERSCAN} />
      {f !== 2 && <PixelSprite src={glows} frame={f === 3 ? 2 : f} position={[0, 0, 0.009]} at={at} overscan={OVERSCAN} mode="glow" glowStrength={0.45} glowColor="#ffc46b" />}
    </>
  );
}

function Candle() {
  const light = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.Mesh>(null);
  const tex = useRadialTexture("rgba(255,190,110,0.9)", "rgba(255,150,60,0)");
  const [flame, setFlame] = useState(0);
  const flash = useRef(0);
  const lastTag = useRef<EmotionTag>("neutral");
  const flames = useMemo(() => [0, 1, 2, 3].map((i) => `${I}/flame_${i}.png`), []);
  const tf = useRef(0);
  // một nguồn sáng giữa hai ngọn lửa (ánh nến chung của cụm chân nến)
  const mx = (FLAMES_AT[0].x + FLAMES_AT[1].x) / 2;
  const my = (FLAMES_AT[0].bottom + FLAMES_AT[1].bottom) / 2 - 8;
  const [fx0, fy0] = framePos(mx, my, 0.03);
  const lx = fx0 * OVERSCAN;
  const ly = fy0 * OVERSCAN;

  useFrame(({ clock }, dt) => {
    const tag = sceneStore.get().tag;
    if (tag !== lastTag.current) {
      if (tag === "reveal" || tag === "surprise") flash.current = 1;
      lastTag.current = tag;
    }
    flash.current = Math.max(0, flash.current - dt * 1.5);
    const t = clock.elapsedTime;
    const flicker = 0.88 + Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.05 + Math.random() * 0.03;
    const base = tag === "solemn" ? 0.55 : tag === "warm" ? 1.15 : 1;
    if (light.current) light.current.intensity = 4.2 * base * flicker * (1 + flash.current * 0.8);
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.18 * base * flicker * (1 + flash.current);
    tableRig.setCandle(base * flicker * (1 + flash.current * 0.28));
    tf.current += dt;
    if (tf.current > 0.12) {
      tf.current = 0;
      setFlame((f) => (f + 1) % 4);
    }
  });

  return (
    <>
      <pointLight ref={light} position={[lx, ly, 0.9]} color="#ffb061" intensity={4.2} distance={5} decay={1.2} />
      <mesh ref={halo} position={[lx, ly, 0.04]} scale={[2.6, 2.6, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={tex} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* hai ngọn lửa lệch nhịp nhau nửa vòng để không chập chờn cùng lúc */}
      {FLAMES_AT.map((at, i) => (
        <PixelSprite key={i} src={flames} frame={(flame + i * 2) % 4} position={[0, 0, 0.035]} at={at} overscan={OVERSCAN} mode="glow" glowStrength={1.7} glowColor="#ffc47a" />
      ))}
    </>
  );
}

/**
 * Ảnh mặt bàn (art/nguyet_v2/build_web.py): 30 hàng đầu là đạo cụ nhô lên trên mép xa (sáp nến, ấm trà),
 * mép xa của khăn ở y 250 của khung. Neo theo cạnh dưới nên chiều cao phần khăn vẫn là 420 / 480.
 */
const T = "/assets/table";
const TABLE_FAR = 250;
const TABLE_IMG_H = { landscape: 420, portrait: 480 };

/** Hạt bụi sáng ấm lơ lửng phía trên mặt bàn (lớp tiền cảnh) với thị sai chuột rất nhẹ; tắt ở mức đồ họa nhẹ. */
function TableDust() {
  const quality = useScene((s) => s.quality);
  const g = useRef<THREE.Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!g.current) return;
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

/**
 * Trong nhà là một khung liền từ trên xuống: Nguyệt, rồi ngay dưới tay nàng là mặt bàn nhìn chếch từ trên
 * (kiểu sàn và bàn trong game HD-2D). Toàn bộ cụm tiền cảnh (mặt bàn z = 0, Nguyệt ngồi z = 0.005, Bấc z = 0.007,
 * lửa nến z = 0.035) đặt gần đồng phẳng để không bị lệch thị sai khi máy lia dọc; rèm ở z = -0.3 và bức tường phía sau ở z = -0.8 giữ chiều sâu.
 */
export function InteriorScene({ portrait = false }: { portrait?: boolean }) {
  const anchors = useAnchors();
  const [up, setUp] = useState(false);
  return (
    <group>
      <color attach="background" args={["#08060d"]} />
      <ambientLight color="#5a5f9e" intensity={1.1} />
      <directionalLight color="#8ea2ff" intensity={0.6} position={[-4, 2, 3]} />

      <PixelSprite src={`${I}/room.png`} position={[0, 0, -0.8]} at={ROOM_AT} overscan={OVERSCAN} />
      <PixelSprite src={`${I}/room_glow.png`} position={[0, 0, -0.79]} at={ROOM_AT} overscan={OVERSCAN} mode="glow" glowStrength={1.6} glowColor="#dfe6ff" />
      {/* rèm và chùm oải hương khô hai bên: lớp giữa, sau Nguyệt và mặt bàn, lệch thị sai nhẹ với bức tường */}
      <PixelSprite src={`${I}/props_front.png`} position={[0, 0, -0.3]} at={ROOM_AT} overscan={OVERSCAN} />
      <PixelSprite
        src={portrait ? `${T}/tabletop_doc.png` : `${T}/tabletop.png`}
        position={[0, 0, 0]}
        at={{ x: 320, bottom: TABLE_FAR + (portrait ? TABLE_IMG_H.portrait : TABLE_IMG_H.landscape) }}
        overscan={OVERSCAN}
      />
      <Keeper onFrame={setUp} />
      <Owl anchors={anchors} up={up} />
      <Candle />
      <Fireflies count={14} area={[5, 2.6, 1]} center={[0, 0.3, -0.3]} color="#ffd9a0" size={3} />
      <TableDust />
    </group>
  );
}
