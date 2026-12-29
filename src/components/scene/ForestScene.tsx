"use client";
import { useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PX, PixelSprite, depthScale, framePos, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { CUES, doorway } from "@/lib/doorway";
import { DoorRoom, doorTurn } from "./DoorRoom";
import { FOREST_OVERSCAN as OVERSCAN } from "./doorSpace";
import { ambientTime } from "@/lib/motion";
import { sceneStore, useScene } from "@/lib/store";

const A = "/assets/forest";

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
      if (!m) return;
      m.position.x = Math.sin(ambientTime(clock) * MIST_ITEMS[i].speed + MIST_ITEMS[i].phase) * 1.2;
      // sương tan khi cửa mở, để không có màn mờ nào phủ lên ô cửa và căn phòng
      (m.material as THREE.MeshBasicMaterial).opacity = 0.22 * (1 - doorTurn());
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

/** Đèn hiên lúc khách bước tới (1 → 0): chập chờn vài nhịp rồi tắt hẳn, nhường chỗ cho ánh trăng. */
const lampLeft = () => {
  if (sceneStore.get().stage !== "door") return 1;
  const x = CUES.lampOut - doorway.t;
  return x <= 0 ? 0 : x > 0.6 ? 1 : [0.25, 0.9, 0.1, 0.65, 0.3, 1][Math.floor(x * 10) % 6];
};

/** Ánh sáng chung của rừng; tối và lạnh hẳn đi khi đèn hiên tắt. */
function NightLight() {
  const amb = useRef<THREE.AmbientLight>(null);
  useFrame((_, dt) => {
    if (amb.current) amb.current.intensity = THREE.MathUtils.damp(amb.current.intensity, lampLeft() > 0 ? 1.6 : 0.62, 5, dt);
  });
  return <ambientLight ref={amb} color="#7d86c9" intensity={1.6} />;
}

/** Cửa sổ tầng trên tắt đèn cùng lúc với hiên: một đĩa xanh đêm phủ lên ô kính cam vẽ sẵn trong tranh nhà (tâm và bán kính px khung). */
const PANE = { x: 319.5, y: 138, r: 32 };
function DarkPane({ z }: { z: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const disc = useMemo(() => new THREE.CircleGeometry(1, 40), []);
  useEffect(() => () => disc.dispose(), [disc]);
  const [x, y] = framePos(PANE.x, PANE.y, z);
  const r = PANE.r * PX * depthScale(z) * OVERSCAN;
  useFrame((_, dt) => {
    const m = ref.current?.material as THREE.MeshBasicMaterial | undefined;
    if (!m || !ref.current) return;
    m.opacity = THREE.MathUtils.damp(m.opacity, lampLeft() > 0 ? 0 : 0.8, 6, dt);
    ref.current.visible = m.opacity > 0.01;
  });
  return (
    <mesh ref={ref} geometry={disc} position={[x * OVERSCAN, y * OVERSCAN, z]} scale={r}>
      <meshBasicMaterial color="#10162f" transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** Lâu lâu mới có một đêm thấy đèn rạp xiếc và đốm lửa trên núi: chọn một lần cho mỗi lượt mở trang. */
const FAR_LIGHTS = Math.random() < 1 / 3;
/** Đèn ở xa sau nhà (art/den_xa.py), hiện dần từ trong sương. Kiểu "shade": lớp có quầng mờ nên không cắt theo độ đục. */
function FarLights({ z }: { z: number }) {
  const g = useRef<THREE.Group>(null);
  const shown = useRef(0);
  useFrame((_, dt) => {
    const m = (g.current?.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial | undefined;
    if (!m) return;
    shown.current = Math.min(1, shown.current + Math.min(dt, 0.1) / 4);
    m.opacity = shown.current;
  });
  return (
    <group ref={g}>
      <PixelSprite src={`${A}/den_xa.png`} position={[0, 0, z]} at={{ x: 320, bottom: 360 }} overscan={OVERSCAN} mode="shade" opacity={0} />
    </group>
  );
}

/** Ánh lửa cộng sáng trên ngôi nhà, tắt theo đèn hiên. */
function HouseGlow({ z }: { z: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const m = (g.current?.children[0] as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = lampLeft();
  });
  return (
    <group ref={g}>
      <PixelSprite src={`${A}/house_glow.png`} position={[0, 0, z]} at={{ x: 320, bottom: 360 }} overscan={OVERSCAN} mode="glow" glowStrength={0.55} glowColor="#ffd2a0" />
    </group>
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
    // khách bước tới cửa: đèn chập chờn rồi tắt
    if (stage === "door") {
      ref.current.intensity = 2.6 * lampLeft();
      return;
    }
    // trước cửa: người trong nhà thắp đèn lên khi nghe có khách
    const target = stage === "gate" ? 2.6 + Math.sin(ambientTime(clock) * 3) * 0.12 : 1.2 + Math.sin(ambientTime(clock) * 3) * 0.08;
    ref.current.intensity = THREE.MathUtils.lerp(ref.current.intensity, target, 0.05);
  });
  return <pointLight ref={ref} position={[x, y, -1.0]} color="#ffb85c" intensity={1.2} distance={3.5} decay={1.4} />;
}

/**
 * Vũng ánh nến từ cửa và các ô kính loang xuống đất và sương trước nhà: chỗ "ngọn đèn cuối lối mòn" thắp vào khu rừng,
 * ấm đối lại sương và trăng lạnh. Cộng sáng, chập chờn cùng nhịp đèn cửa, tắt dần khi khách bước vào cửa.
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
      stage === "door" ? 0 : (stage === "gate" ? alpha * 1.25 : alpha) + Math.sin(ambientTime(clock) * 3) * alpha * 0.06;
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
  const loaded = useScene((s) => s.loaded);
  return (
    <group>
      {/* màn dọc lùi máy xa hơn khung 640×360: phần thừa phía dưới (sau khối chữ) là bóng tối của đất */}
      <color attach="background" args={["#0c0e1a"]} />
      <NightLight />
      <directionalLight color="#a9b8ff" intensity={0.9} position={[3, 3, 2]} />
      <DoorLight />

      {/* trời, trăng và dãy núi sương là một lớp liền (kéo thêm 60 hàng màu đỉnh trời phía trên khung);
          nhà và cây liễu là lớp khung đầy đủ, cửa chính ở x 320 */}
      <FrameLayer src={`${A}/sky.png`} z={-4} mode="flat" />
      <FrameLayer src={`${A}/sky_glow.png`} z={-3.99} mode="glow" glowStrength={1.8} />
      {loaded && FAR_LIGHTS && (
        <Suspense fallback={null}>
          <FarLights z={-3.98} />
        </Suspense>
      )}
      <FrameLayer src={`${A}/house.png`} z={houseZ} />
      <HouseGlow z={houseZ + 0.001} />
      <DarkPane z={houseZ + 0.0015} />
      {/* căn phòng sau cửa nạp sau, không bắt khách chờ ở màn đầu */}
      {loaded && (
        <Suspense fallback={null}>
          <DoorRoom />
        </Suspense>
      )}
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
