"use client";
import { useFrame } from "@react-three/fiber";
import { assetUrl } from "@/lib/assets";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { PX, PixelSprite, depthScale, framePos, prepPixelTexture, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { sceneStore, useScene } from "@/lib/store";
import { tableRig } from "@/lib/tableRig";
import { armRig } from "@/lib/armRig";
import { POINT_ARM, armTipX, type ArmDir } from "@/lib/armSprites";
import type { EmotionTag } from "@/lib/tarot/types";
import { EYE_GLOW } from "@/lib/tarot/emotion";

const C = "/assets/characters";
const I = "/assets/interior";
const OVERSCAN = 1.08;

/** Nguyệt ngồi sau bàn (art/nguyet_v2/build_web.py, từ nguyet_seated_keeper_1x.png 160×176): ghế tay vịn thấp,
 * hai cẳng tay tì mép xa của bàn, bàn tay đan đặt lên khăn. Hàng 156 (mép dưới cẳng tay) trùng mép xa y = 250.
 * Mọi khung keeper_* khoét sẵn "ô tay" (cẳng tay bên phải người xem); lớp keeper_hand_rest lấp lại khi nàng ngồi đan tay,
 * còn khi chỉ bài thì cánh tay chỉ (PointArm) thò ra qua chính ô đó, từ dưới ống tay áo của nàng. */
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
      {/* nghỉ: bàn tay đan và cẳng tay bên phải người xem. Chỉ bài: nền ô tay (bóng lòng áo) rồi cánh tay chỉ, cả hai nằm
          SAU sprite Nguyệt nên phần trên của cánh tay tự khuất dưới ống tay áo. Dựng sẵn cả hai, chỉ đổi ẩn/hiện để không
          phải chờ nạp ảnh đúng lúc nàng đưa tay. */}
      <group visible={!pointing}>
        <PixelSprite src={`${C}/keeper_hand_rest.png`} position={[0, 0, 0.0055]} at={KEEPER_AT} overscan={OVERSCAN} />
      </group>
      <group visible={pointing}>
        <PixelSprite src={`${C}/keeper_point_fill.png`} position={[0, 0, ARM_Z - 0.001]} at={KEEPER_AT} overscan={OVERSCAN} />
      </group>
      <PointArm active={pointing} />
    </>
  );
}

/**
 * Cánh tay Nguyệt chỉ lá đang đọc: MỘT sprite trong cảnh cho cả hai góc máy (art/nguyet_v2/point_arm.py), cùng thang
 * pixel với thân nàng. Cánh tay trượt dọc trục của nó ra khỏi ống tay áo: ở góc mặt Nguyệt đầu ngón dừng ngay trên mép
 * hộp thoại; máy hạ xuống mặt bàn tới đâu thì tay vươn theo tới đó (tableRig.progress), nên đổi góc máy không có cánh tay
 * nào "bật ra" hay đổi cỡ. Hướng (trái / giữa / phải) và tầm vươn ở góc mặt bàn do lớp DOM chọn theo lá (armRig.want);
 * đầu ngón hiện tại ghi lại vào armRig.tip để lớp DOM thắp sáng đúng chỗ.
 */
const ARM_DIRS: ArmDir[] = ["left", "center", "right"];
const ARM_Z = 0.004;
const ARM_WANT = { dir: "center" as ArmDir, y: 324 };
/** Đầu ngón ở góc mặt Nguyệt khi không đo được hộp thoại, và mức thấp nhất (bàn tay vừa ló khỏi ống tay áo). */
const ARM_FACE_Y = 261;
const ARM_FACE_MIN = 257;
/** Mép xa của bàn (y khung): bóng tay chỉ đổ lên khăn từ đây trở xuống, về dưới-trái vì nến ở góc trên phải. */
const ARM_SHADOW = { dx: -2, dy: 3, from: 251 };
/** Ở góc mặt bàn bàn tay nằm xa nến, sát mép màn (vignette) nên chìm vào khăn: cho da tự sáng thêm theo ánh vàng ở đầu
 * ngón (lớp DOM vẽ). Chỉ lên ở cuối quãng hạ máy (mũ ba): giữa chừng còn thấy cả ống tay áo cạnh thân nàng, phải cùng
 * độ sáng; ở góc mặt Nguyệt bàn tay chỉ nhận ánh nến như thân nàng. */
const ARM_GLOW = 0.7;

function placeArm(mesh: THREE.Mesh | null, tex: THREE.Texture, tipX: number, tipY: number, clipY: number, z: number) {
  if (!mesh) return;
  const rows = THREE.MathUtils.clamp(tipY - clipY + 1, 0, POINT_ARM.h);
  mesh.visible = rows > 0;
  if (!rows) return;
  const mat = mesh.material as THREE.MeshBasicMaterial;
  if (mat.map !== tex) mat.map = tex;
  // chỉ lấy `rows` hàng dưới cùng của ảnh (đầu ngón ở đáy): phần trên luôn khuất sau ống tay áo
  tex.repeat.set(1, rows / POINT_ARM.h);
  const k = depthScale(z) * OVERSCAN;
  const [wx, wy] = framePos(tipX - POINT_ARM.ax + POINT_ARM.w / 2, tipY + 1 - rows / 2, z);
  mesh.position.set(wx * OVERSCAN, wy * OVERSCAN, z);
  mesh.scale.set(POINT_ARM.w * PX * k, rows * PX * k, 1);
}

function PointArm({ active }: { active: boolean }) {
  const maps = useTexture(ARM_DIRS.map((d) => assetUrl(POINT_ARM.dirs[d].src))) as THREE.Texture[];
  // mỗi lớp (tay, bóng) cắt ảnh ở một hàng khác nhau nên cần bản texture riêng (chung ảnh nguồn)
  const armTex = useMemo(() => maps.map((t) => prepPixelTexture(t.clone())), [maps]);
  const shadowTex = useMemo(() => maps.map((t) => prepPixelTexture(t.clone())), [maps]);
  const arm = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const reach = useRef<number | null>(null);
  const dir = useRef<ArmDir>("center");
  const face = useRef({ wait: 0, y: ARM_FACE_Y });

  useFrame((_, dt) => {
    if (!active) {
      reach.current = null;
      armRig.tip = null;
      if (arm.current) arm.current.visible = false;
      if (shadow.current) shadow.current.visible = false;
      return;
    }
    const want = armRig.want ?? ARM_WANT;
    // mép trên hộp thoại đổi theo độ dài câu: đo lại thưa (3 lần mỗi giây), đổi sang hàng khung của góc mặt Nguyệt
    face.current.wait -= dt;
    if (face.current.wait <= 0) {
      face.current.wait = 0.33;
      const box = document.querySelector<HTMLElement>(".dialogue");
      face.current.y = box ? armRig.face.top + box.getBoundingClientRect().top / armRig.face.px - 3 : ARM_FACE_Y;
    }
    const faceY = THREE.MathUtils.clamp(face.current.y, ARM_FACE_MIN, want.y);
    const t = tableRig.progress;
    const down = t * t * (3 - 2 * t);
    const goal = Math.min(THREE.MathUtils.lerp(faceY, want.y, down), POINT_ARM.maxY);
    // vừa đưa tay: bắt đầu từ trong ống tay áo rồi trượt ra; đổi hướng: rút nhẹ về rồi vươn lại
    if (reach.current === null) reach.current = Math.min(goal, ARM_FACE_MIN - 6);
    if (want.dir !== dir.current) {
      dir.current = want.dir;
      reach.current = Math.max(ARM_FACE_MIN - 6, reach.current - 10);
    }
    reach.current = THREE.MathUtils.damp(reach.current, goal, 9, dt);
    const y = Math.round(reach.current);
    const x = armTipX(dir.current, y);
    const i = ARM_DIRS.indexOf(dir.current);
    armRig.tip = { x, y, dir: dir.current };
    placeArm(arm.current, armTex[i], x, y, POINT_ARM.clipY, ARM_Z);
    if (arm.current) {
      const mat = arm.current.material as THREE.MeshLambertMaterial;
      mat.emissiveMap = armTex[i];
      mat.emissiveIntensity = ARM_GLOW * down * down * down;
    }
    placeArm(shadow.current, shadowTex[i], x + ARM_SHADOW.dx, y + ARM_SHADOW.dy, ARM_SHADOW.from, ARM_Z - 0.002);
  });

  return (
    <>
      <mesh ref={shadow} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex[1]} color="#0b0408" transparent opacity={0.4} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={arm} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshLambertMaterial map={armTex[1]} emissiveMap={armTex[1]} emissive="#ffe6c8" emissiveIntensity={0} transparent alphaTest={0.5} />
      </mesh>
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
