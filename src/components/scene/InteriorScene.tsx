"use client";
import { useFrame } from "@react-three/fiber";
import { assetUrl } from "@/lib/assets";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PixelSprite, framePos, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { sceneStore, useScene } from "@/lib/store";
import { tableRig } from "@/lib/tableRig";
import type { EmotionTag } from "@/lib/tarot/types";
import { EYE_GLOW } from "@/lib/tarot/emotion";

const C = "/assets/characters";
const I = "/assets/interior";
const OVERSCAN = 1.08;

const KEEPER_W = 160;
const KEEPER_H = 176;
/** Vị trí theo manifest.json của bộ asset (góc trên trái → tâm ngang + cạnh dưới). Hạ thêm 1.5 px để hàng 174–175 (đệm đen dưới đầu ngón) ẩn sau mép bàn y = 250, đầu ngón hàng 173 tì sát mặt bàn. */
const KEEPER_AT = { x: 240 + KEEPER_W / 2, bottom: 76.5 + KEEPER_H };
/** Lớp tay chỉ (160×206) cùng mép trên với KEEPER_AT, vươn thêm 30 px qua mép xa xuống mặt khăn bàn khi đang đọc lá. */
const KEEPER_POINT_AT = { x: KEEPER_AT.x, bottom: KEEPER_AT.bottom + 30 };
const CANDLE_AT = { x: 478 + 10, bottom: 254 + 40 };
const FLAME_AT = { x: 478 + 5 + 5, bottom: 254 - 9 + 16 };
const CRYSTAL_AT = { x: 142 + 14, bottom: 266 + 28 };

interface Anchors {
  /** góc trên trái của sprite cú trong khung keeper */
  owl_offset?: [number, number];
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
  const v = j["owl_sprite_offset_in_keeper"];
  return Array.isArray(v) && v.length >= 2 ? { owl_offset: [Number(v[0]), Number(v[1])] } : {};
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
      {/* nạp sẵn mọi frame để đổi frame không bị nháy; đặt sát sau mép bàn (z = -0.01 vs 0) để mặt bàn che gọn 2 hàng đệm đen dưới đầu ngón mà không sinh thị sai khi lia dọc */}
      <PixelSprite src={all} frame={all.indexOf(src)} position={[0, 0, -0.01]} at={KEEPER_AT} overscan={OVERSCAN} />
      <PixelSprite src={glows} frame={blinking ? 2 : up ? 1 : 0} position={[0, 0, -0.008]} at={KEEPER_AT} overscan={OVERSCAN} mode="glow" glowColor={g.color} glowStrength={g.strength} />
      {/* Tay phải vươn nhẹ ra bàn khi đang đọc lá: đặt phía trước mặt bàn (z = 0.008) để hiện tự nhiên khi ngẩng lên nhìn Nguyệt */}
      <group visible={pointing}>
        <PixelSprite src={`${C}/keeper_point_arm.png`} position={[0, 0, 0.008]} at={KEEPER_POINT_AT} overscan={OVERSCAN} />
        <PixelSprite src={`${C}/keeper_point_glow.png`} position={[0, 0, 0.009]} at={KEEPER_POINT_AT} overscan={OVERSCAN} mode="glow" glowColor="#ffd280" glowStrength={1.6} />
      </group>
    </>
  );
}

function Owl({ anchors, up }: { anchors: Anchors; up: boolean }) {
  const tag = useScene((s) => s.tag);
  const frames = useMemo(() => [0, 1, 2, 3].map((i) => `${C}/owl_idle_${i}.png`), []);
  const [f, setF] = useState(0);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    if (t.current > 0.45) {
      t.current = 0;
      // thở 0-1, thỉnh thoảng chớp (2); nghiêng đầu (3) khi có điều bất ngờ
      setF((prev) => {
        if (tag === "surprise" || tag === "reveal") return 3;
        if (Math.random() < 0.08) return 2;
        return prev === 0 ? 1 : 0;
      });
    }
  });
  // cú đậu trên vai trái của Nguyệt; offset là góc trên trái sprite cú trong khung keeper
  const [ox, oy] = anchors.owl_offset ?? [16, 65];
  const at = { x: KEEPER_AT.x - KEEPER_W / 2 + ox + 20, bottom: KEEPER_AT.bottom - KEEPER_H + oy + 44 - (up ? 1 : 0) };
  const glows = useMemo(() => [`${C}/owl_glow.png`, `${C}/owl_glow_tilt.png`], []);
  return (
    <>
      <PixelSprite src={frames} frame={f} position={[0, 0, -0.004]} at={at} overscan={OVERSCAN} />
      {f !== 2 && <PixelSprite src={glows} frame={f === 3 ? 1 : 0} position={[0, 0, -0.002]} at={at} overscan={OVERSCAN} mode="glow" glowStrength={2.6} glowColor="#ffc46b" />}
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
  const flameAt = FLAME_AT;
  const [fx0, fy0] = framePos(flameAt.x, flameAt.bottom - 8, 0.03);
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
    if (light.current) light.current.intensity = 9 * base * flicker * (1 + flash.current * 0.8);
    if (halo.current) (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.42 * base * flicker * (1 + flash.current);
    tableRig.setCandle(base * flicker * (1 + flash.current * 0.28));
    tf.current += dt;
    if (tf.current > 0.12) {
      tf.current = 0;
      setFlame((f) => (f + 1) % 4);
    }
  });

  return (
    <>
      <pointLight ref={light} position={[lx, ly, 0.9]} color="#ffb061" intensity={9} distance={7} decay={1.2} />
      <mesh ref={halo} position={[lx, ly, 0.04]} scale={[2.6, 2.6, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={tex} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <PixelSprite src={`${I}/candle.png`} position={[0, 0, 0.03]} at={CANDLE_AT} overscan={OVERSCAN} />
      <PixelSprite src={flames} frame={flame} position={[0, 0, 0.035]} at={flameAt} overscan={OVERSCAN} mode="glow" glowStrength={2.8} glowColor="#ffd08a" />
    </>
  );
}

/** Ảnh mặt bàn (art/table.py tabletop): mép trên là mép xa của bàn ở y 250 của khung, ngay dưới tay Nguyệt. */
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
 * (kiểu sàn và bàn trong game HD-2D). Toàn bộ cụm tiền cảnh (mặt bàn z = 0, Nguyệt z = -0.01, quả cầu z = 0.02,
 * nến z = 0.03) đặt gần đồng phẳng để không bị lệch thị sai khi máy lia dọc; bức tường phía sau ở z = -0.8 giữ chiều sâu.
 */
export function InteriorScene({ portrait = false }: { portrait?: boolean }) {
  const anchors = useAnchors();
  const [up, setUp] = useState(false);
  return (
    <group>
      <color attach="background" args={["#08060d"]} />
      <ambientLight color="#5a5f9e" intensity={1.1} />
      <directionalLight color="#8ea2ff" intensity={0.6} position={[-4, 2, 3]} />

      <PixelSprite src={`${I}/room.png`} position={[0, 0, -0.8]} at={{ x: 320, bottom: 360 }} overscan={OVERSCAN} />
      <PixelSprite src={`${I}/room_glow.png`} position={[0, 0, -0.79]} at={{ x: 320, bottom: 360 }} overscan={OVERSCAN} mode="glow" glowStrength={1.6} glowColor="#dfe6ff" />
      <PixelSprite
        src={portrait ? `${T}/tabletop_doc.png` : `${T}/tabletop.png`}
        position={[0, 0, 0]}
        at={{ x: 320, bottom: TABLE_FAR + (portrait ? TABLE_IMG_H.portrait : TABLE_IMG_H.landscape) }}
        overscan={OVERSCAN}
      />
      <Keeper onFrame={setUp} />
      <Owl anchors={anchors} up={up} />
      <PixelSprite src={`${I}/crystal.png`} position={[0, 0, 0.02]} at={CRYSTAL_AT} overscan={OVERSCAN} />
      <PixelSprite src={`${I}/crystal_glow.png`} position={[0, 0, 0.025]} at={CRYSTAL_AT} overscan={OVERSCAN} mode="glow" glowStrength={2} glowColor="#c9b6ff" />
      <Candle />
      <Fireflies count={14} area={[5, 2.6, 1]} center={[0, 0.3, -0.3]} color="#ffd9a0" size={3} />
      <TableDust />
    </group>
  );
}
