"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { PixelSprite, framePos, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { ambientTime } from "@/lib/motion";
import { sceneStore } from "@/lib/store";

const A = "/assets/forest";
const OVERSCAN = 1.12;

type Mode = "lit" | "flat" | "glow";
/** Lớp nền rộng bằng khung, neo đáy ở y = 360 (đáy khung) trừ khi chỉ định khác. */
export function FrameLayer({ src, z, mode = "lit", glowStrength, glowColor, bottom = 360 }: { src: string; z: number; mode?: Mode; glowStrength?: number; glowColor?: string; bottom?: number }) {
  return <PixelSprite src={src} position={[0, 0, z]} at={{ x: 320, bottom }} overscan={OVERSCAN} mode={mode} glowStrength={glowStrength} glowColor={glowColor} />;
}

const MIST_ITEMS = [
  { y: -0.9, z: -1.0, w: 5, h: 0.9, speed: 0.05, phase: 0 },
  { y: -1.3, z: -0.2, w: 6, h: 0.8, speed: -0.04, phase: 2 },
  { y: -0.4, z: -2.4, w: 7, h: 1.2, speed: 0.03, phase: 4 },
] as const;

function Mist() {
  const tex = useRadialTexture("rgba(170,180,230,0.55)", "rgba(170,180,230,0)");
  const refs = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (m) m.position.x = Math.sin(ambientTime(clock) * MIST_ITEMS[i].speed + MIST_ITEMS[i].phase) * 1.2;
    });
  });
  return (
    <>
      {MIST_ITEMS.map((it, i) => (
        <mesh key={i} ref={(m) => { if (m) refs.current[i] = m; }} position={[0, it.y, it.z]} scale={[it.w, it.h, 1]}>
          <planeGeometry />
          <meshBasicMaterial map={tex} transparent opacity={0.22} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function DoorLight() {
  const ref = useRef<THREE.PointLight>(null);
  const [x0, y0] = framePos(320, 240, -1.35);
  const x = x0 * OVERSCAN;
  const y = y0 * OVERSCAN;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const stage = sceneStore.get().stage;
    // trước cửa: người trong nhà thắp đèn lên khi nghe có khách; bước vào cửa: đèn bừng hẳn
    const target = stage === "door" ? 6 : stage === "gate" ? 2.6 + Math.sin(ambientTime(clock) * 3) * 0.12 : 1.2 + Math.sin(ambientTime(clock) * 3) * 0.08;
    ref.current.intensity = THREE.MathUtils.lerp(ref.current.intensity, target, 0.05);
  });
  return <pointLight ref={ref} position={[x, y, -1.0]} color="#ffb85c" intensity={1.2} distance={3.5} decay={1.4} />;
}

/** Mép trái (bản lề), bề ngang và cạnh dưới của cánh cửa trong khung 640×360 (cắt từ house.png: art/nguyet_v2/tay_dat.py). */
const DOOR = { x: 309, w: 22, bottom: 260 };
/** Cửa bắt đầu mở và mở xong lúc nào kể từ khi khách bước đi (giây): xong ngay trước khi ánh đèn phủ kín. */
const DOOR_OPEN = [0.85, 1.75] as const;

/** Cánh cửa mở vào trong, quay quanh bản lề bên trái, để lộ khoảng sáng ấm phía sau. */
function Door({ z }: { z: number }) {
  const leaf = useRef<THREE.Group>(null);
  const inside = useRef<THREE.Group>(null);
  const t = useRef(0);
  const [hx] = framePos(DOOR.x, 0, z);
  const at = { x: DOOR.x + DOOR.w / 2, bottom: DOOR.bottom };
  useFrame((_, dt) => {
    t.current = sceneStore.get().stage === "door" ? t.current + dt : 0;
    const u = THREE.MathUtils.smootherstep(t.current, DOOR_OPEN[0], DOOR_OPEN[1]);
    if (inside.current) inside.current.visible = u > 0;
    if (!leaf.current) return;
    leaf.current.visible = u > 0;
    leaf.current.scale.x = Math.cos(u * 1.3);
  });
  return (
    <>
      <group ref={inside} visible={false}>
        <PixelSprite src={`${A}/door_in.png`} position={[0, 0, z]} at={at} overscan={OVERSCAN} mode="flat" />
      </group>
      <group ref={leaf} position={[hx * OVERSCAN, 0, 0]} visible={false}>
        <group position={[-hx * OVERSCAN, 0, 0]}>
          <PixelSprite src={`${A}/door_leaf.png`} position={[0, 0, z + 0.005]} at={at} overscan={OVERSCAN} />
        </group>
      </group>
    </>
  );
}

/**
 * Vũng ánh nến từ cửa và các ô kính loang xuống đất và sương trước nhà: chỗ "ngọn đèn cuối lối mòn" thắp vào khu rừng,
 * ấm đối lại sương và trăng lạnh. Cộng sáng, chập chờn cùng nhịp đèn cửa, bừng lên khi khách bước tới cửa.
 */
function WarmSpill({ py, z, w, h, alpha }: { py: number; z: number; w: number; h: number; alpha: number }) {
  const tex = useRadialTexture("rgba(255,170,84,1)", "rgba(255,150,70,0)");
  const ref = useRef<THREE.Mesh>(null);
  const [x, y] = framePos(320, py, z);
  useFrame(({ clock }) => {
    const m = ref.current?.material as THREE.MeshBasicMaterial | undefined;
    if (!m) return;
    const stage = sceneStore.get().stage;
    const target =
      stage === "door" ? alpha * 1.6 : (stage === "gate" ? alpha * 1.25 : alpha) + Math.sin(ambientTime(clock) * 3) * alpha * 0.06;
    m.opacity = THREE.MathUtils.lerp(m.opacity, target, 0.05);
  });
  return (
    <mesh ref={ref} position={[x * OVERSCAN, y * OVERSCAN, z]} scale={[w * OVERSCAN, h * OVERSCAN, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={tex} transparent opacity={alpha} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

export function ForestScene() {
  const houseZ = -1.4;
  return (
    <group>
      {/* màn dọc lùi máy xa hơn khung 640×360: phần thừa phía dưới (sau khối chữ) là bóng tối của đất */}
      <color attach="background" args={["#0c0e1a"]} />
      <ambientLight color="#7d86c9" intensity={1.6} />
      <directionalLight color="#a9b8ff" intensity={0.9} position={[3, 3, 2]} />
      <DoorLight />

      {/* trời, trăng và dãy núi sương là một lớp liền (kéo thêm 60 hàng màu đỉnh trời phía trên khung);
          nhà và cây liễu là lớp khung đầy đủ, cửa chính ở x 320 */}
      <FrameLayer src={`${A}/sky.png`} z={-4} mode="flat" />
      <FrameLayer src={`${A}/sky_glow.png`} z={-3.99} mode="glow" glowStrength={1.8} />
      <FrameLayer src={`${A}/house.png`} z={houseZ} />
      <PixelSprite src={`${A}/house_glow.png`} position={[0, 0, houseZ + 0.01]} at={{ x: 320, bottom: 360 }} overscan={OVERSCAN} mode="glow" glowStrength={0.55} glowColor="#ffd2a0" />
      <Door z={houseZ + 0.02} />
      <Mist />
      {/* vũng sáng sau chân nhà (trên sương xa), rồi vệt sáng nhạt hơn trên mặt đất trước cửa (trên lớp đất, dưới cây gần) */}
      <WarmSpill py={262} z={houseZ + 0.08} w={3.4} h={1.1} alpha={0.2} />
      {/* đất có thêm 60 hàng chuyển bậc về bóng tối phía dưới khung (màn dọc thấy tới đó) */}
      <FrameLayer src={`${A}/ground.png`} z={-0.6} bottom={420} />
      {/* đèn đá dọc lối mòn: ánh lửa trong bốn chiếc đèn */}
      <FrameLayer src={`${A}/ground_glow.png`} z={-0.59} mode="glow" glowStrength={0.8} glowColor="#ffb85c" />
      <WarmSpill py={288} z={-0.45} w={4.4} h={0.75} alpha={0.1} />
      <Fireflies count={46} />
      <FrameLayer src={`${A}/near.png`} z={0.6} />
    </group>
  );
}
