"use client";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { assetUrl } from "@/lib/assets";
import { CUES, doorway, DOOR_OPEN } from "@/lib/doorway";
import { FACE, OWL } from "@/lib/keeperArt";
import { sceneStore } from "@/lib/store";
import { project } from "@/lib/tableSpace";
import { TABLE_THINGS } from "@/lib/tableThings";
import { useRadialTexture } from "./pixel";
import { flameAt } from "./TablePlane";
import { ROOM_LIGHT } from "./roomLight";
import { cancelUploads, compile, uploadAll } from "./WarmUp";
import { CM, DOOR_AT, DOOR_H, DOOR_W, EYE, FOCAL, HORIZON, TO_KEEPER } from "./doorSpace";

const L = "/assets/loi";
const T = "/assets/table";
/** cm trên khăn ứng với 1 px khăn */
const CLOTH = 120 / 640;
/** Cánh cửa mở vào trong, quá góc vuông một chút. */
const SWING = 1.75;
const GO = "#140a12";
const { smoothstep } = THREE.MathUtils;

/** Bốn chỗ lửa theo thứ tự bắt lửa (cm trong phòng): nến trên bệ bên trái, bên phải, rồi hai chân nến trên bàn. */
const FIRES = [
  [-74, 65, -436],
  [62, 63, -436],
  [45, 99, -319],
  [54, 94, -311],
] as const;
/** Ánh sáng chung của mọi mảng trong phòng: xyz là chỗ lửa, w là ánh sáng đã loang xa chừng nào (cm). */
const LIGHT = {
  fires: { value: FIRES.map(([x, y, z]) => new THREE.Vector4(x, y, z, 0)) },
  door: { value: new THREE.Vector4(...DOOR_AT, CM) },
  /** vòng sáng chạy trên hoạ tiết khăn: bán kính (cm) và độ sáng */
  sweep: { value: new THREE.Vector2(0, 0) },
};
/** Ánh sáng loang tới đây là phủ kín phòng, mọi mảng về đúng màu tranh. */
const FULL = 1800;

const VERT = /* glsl */ `
uniform vec4 door;
varying vec2 vUv;
varying vec3 vP;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = (w.xyz - door.xyz) / door.w;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
/** Chưa có lửa thì phòng chìm trong xanh đêm, chỉ cửa trăng còn sáng. Ánh nến loang theo bậc phẳng như các quầng nến vẽ tay trên tường. */
const FRAG = /* glsl */ `
${ROOM_LIGHT}
uniform sampler2D map;
uniform vec4 fires[4];
uniform vec2 sweep;
uniform float cloth;
varying vec2 vUv;
varying vec3 vP;
void main() {
  vec4 c = texture2D(map, vUv);
  if (c.a < 0.5) discard;
  float lit = 0.0;
  for (int i = 0; i < 4; i++) {
    float r = fires[i].w;
    if (r > 1.0) lit = max(lit, 1.0 - smoothstep(r * 0.35, r, distance(vP, fires[i].xyz)));
  }
  lit = floor(lit * 7.0 + 0.5) / 7.0;
  vec3 night = c.rgb * vec3(0.02, 0.026, 0.07);
  float moon = step(vP.z, -440.0) * (1.0 - smoothstep(71.0, 72.5, distance(vP.xy, vec2(0.0, 135.0))));
  // chỗ của điểm này trong khung nhìn từ ghế, để sáng tối khớp với cảnh trong nhà
  float k = ${FOCAL}.0 / max(${EYE.z}.0 - vP.z, 20.0);
  vec2 frame = vec2(320.0 + vP.x * k, ${HORIZON}.0 + (${EYE.y}.0 - vP.y) * k);
  night = mix(night, c.rgb * moonLight(frame), moon);
  vec3 room = c.rgb * roomLight(frame, 1.0);
  vec3 col = mix(night, room * (1.0 + vec3(0.9, 0.35, 0.0) * (1.0 - lit)), lit);
  if (cloth > 0.5) {
    float gold = (1.0 - c.a) * 2.55;
    float ring = exp(-pow((length((vP.xz - vec2(0.0, -296.0)) * vec2(0.62, 1.0)) - sweep.x) / 7.0, 2.0));
    col += c.rgb * vec3(7.0, 5.0, 2.6) * gold * ring * sweep.y;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function Lit({ map, side = THREE.FrontSide, cloth = false }: { map: THREE.Texture; side?: THREE.Side; cloth?: boolean }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...LIGHT, map: { value: map }, cloth: { value: cloth ? 1 : 0 } }, side, toneMapped: false }),
    [map, side, cloth],
  );
  useEffect(() => () => material.dispose(), [material]);
  return <primitive object={material} attach="material" />;
}

/**
 * Lớp cộng sáng (lửa, mắt, sương). Để `transparent` tắt cho nó vẽ cùng lượt với phòng, sau các mảng (renderOrder 0.5) và trước tấm
 * khoét ô cửa; nếu không thì đứng ngoài hiên không thấy nó.
 */
const ADD = { blending: THREE.AdditiveBlending, transparent: false, depthWrite: false, toneMapped: false } as const;

/** Cửa đang mở tới đâu (0–1). */
export const doorTurn = () => (sceneStore.get().stage === "door" ? THREE.MathUtils.smootherstep(doorway.t, DOOR_OPEN[0], DOOR_OPEN[1]) : 0);

/** Bản riêng của texture: ô pixel vẫn sắc khi tới gần, còn lúc phòng nhỏ xíu ngoài xa thì không nhấp nháy. */
function useLayer(src: string) {
  // không dùng useTexture: nó đưa cả bản chung lên GPU, thứ không ai vẽ
  const shared = useLoader(THREE.TextureLoader, assetUrl(src));
  const tex = useMemo(() => {
    const t = shared.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }, [shared]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

interface BoardProps {
  src: string;
  /** góc trên trái của ảnh trong khung 640×360 */
  x: number;
  y: number;
  /** cách mắt ở ghế (cm) */
  far: number;
  /** cỡ một ô ảnh (px khung) */
  k?: number;
  /** lớp cộng sáng, màu này */
  glow?: string;
  ref?: React.Ref<THREE.Mesh>;
}

/** Một mảng tranh đứng thẳng, đặt đúng quãng xa của nó. */
function Board({ src, x, y, far, k = 1, glow, ref }: BoardProps) {
  const tex = useLayer(src);
  const { width, height } = tex.image as { width: number; height: number };
  const s = far / FOCAL;
  const w = width * k * s;
  const h = height * k * s;
  return (
    <mesh ref={ref} position={[(x - 320) * s + w / 2, EYE.y - (y - HORIZON) * s - h / 2, EYE.z - far]} scale={[w, h, 1]} renderOrder={glow ? 0.5 : 0}>
      <planeGeometry />
      {glow ? <meshBasicMaterial map={tex} color={glow} {...ADD} /> : <Lit map={tex} />}
    </mesh>
  );
}

/** Một mặt nằm ngang (sàn, trần, khăn): hàng đầu của ảnh ở phía xa. */
function Flat({ src, y, z0, w, d, cloth }: { src: string; y: number; z0: number; w: number; d: number; cloth?: boolean }) {
  const tex = useLayer(src);
  return (
    <mesh position={[0, y, z0 + d / 2]} rotation-x={-Math.PI / 2} scale={[w, d, 1]}>
      <planeGeometry />
      <Lit map={tex} side={THREE.DoubleSide} cloth={cloth} />
    </mesh>
  );
}

function Side({ x }: { x: number }) {
  const tex = useLayer(`${L}/hong.png`);
  return (
    <mesh position={[x, 137, -225]} rotation-y={-Math.PI / 2} scale={[446, 274, 1]}>
      <planeGeometry />
      <Lit map={tex} side={THREE.DoubleSide} />
    </mesh>
  );
}

const THINGS = ["teapot", "cup", "candle_a", "candle_b"] as const;
const awayOf = (v: number) => TO_KEEPER - v * CLOTH;

/** Ngọn lửa thứ i đã cháy tới đâu: 0 chưa bắt, vọt lên quá 1 lúc vừa bén, rồi về 1. */
const flameOf = (i: number) => {
  const x = doorway.t - CUES.candles[i];
  return x <= 0 ? 0 : Math.min(1, x / 0.12) * (1 + 0.9 * Math.exp(-x * 5));
};

/** Ấm, chén, nến đứng trên khăn, mỗi thứ ở quãng xa của chân nó; lửa và quầng nến. */
function OnTable() {
  const halo = useRadialTexture("rgba(255,190,110,1)", "rgba(255,150,60,0)");
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);
  const haloRefs = useRef<(THREE.Mesh | null)[]>([]);
  const flames = (["candle_a", "candle_b"] as const).map((n) => ({ n, at: flameAt(n, 0), far: awayOf(TABLE_THINGS[n].v) }));
  useFrame(() => {
    flameRefs.current.forEach((m, i) => void (m && (m.visible = flameOf(i + 2) > 0)));
    haloRefs.current.forEach((m, i) => {
      if (!m) return;
      const f = flameOf(i);
      m.visible = f > 0;
      const b = (i < 2 ? 0.04 : 0.05) * f;
      (m.material as THREE.MeshBasicMaterial).color.setRGB(b, b, b);
    });
  });
  return (
    <>
      {THINGS.map((n) => {
        const { u, v, face } = TABLE_THINGS[n];
        const p = project(u, v, 0);
        return <Board key={n} src={`${T}/${n}_face.png`} x={Math.round(p.x) - face.foot[0]} y={Math.round(p.y) - face.foot[1]} far={awayOf(v)} />;
      })}
      {flames.map(({ n, at, far }, i) => (
        <Board key={n} ref={(el) => void (flameRefs.current[i] = el)} src="/assets/interior/flame_0.png" x={at.x - 5} y={at.y - 16} far={far - 0.5} glow="#ffc47a" />
      ))}
      {FIRES.map(([x, y, z], i) => (
        <mesh key={i} ref={(el) => void (haloRefs.current[i] = el)} position={[x, y, z + 3]} scale={[90, 90, 1]} renderOrder={0.5}>
          <planeGeometry />
          <meshBasicMaterial map={halo} {...ADD} />
        </mesh>
      ))}
    </>
  );
}

/** Những dải sương nằm là là trên sàn, [x, y, z, rộng, sâu] cm: tràn ra cửa đón khách, tan khi nến lên. */
const MIST = [
  [30, 5, -70, 420, 190],
  [-60, 9, -150, 440, 220],
  [50, 13, -230, 460, 200],
  [-20, 17, -330, 460, 210],
] as const;

/** Phần chỉ có lúc còn tối: sương, mắt Bấc; rồi mắt Nguyệt mở ra khi khách tới ghế. */
function Omens() {
  const fog = useRadialTexture("rgba(150,170,235,1)", "rgba(110,130,210,0)");
  const mist = useRef<(THREE.Mesh | null)[]>([]);
  const owl = useRef<THREE.Mesh>(null);
  const gaze = useRef<THREE.Mesh>(null);
  const faces = useRef<(THREE.Mesh | null)[]>([]);
  const f = FACE.mo_kep;
  const at = { x: f.x - (73 * f.k) / 2, y: f.bottom - 81 * f.k, k: f.k };
  useFrame(() => {
    const t = doorway.t;
    const set = (m: THREE.Mesh | null, v: number) => {
      if (!m) return;
      m.visible = v > 0.002;
      (m.material as THREE.MeshBasicMaterial).color.setScalar(v);
    };
    const dark = 1 - smoothstep(t, CUES.candles[1], CUES.keeperEyes);
    mist.current.forEach((m, i) => {
      set(m, 0.028 * dark);
      if (m) m.position.x = MIST[i][0] + Math.sin(t * 0.5 + i * 1.9) * 26;
    });
    // mắt cú mở ra trong bóng tối, chớp một cái, rồi dịu lại khi nến lên
    const shut = t < CUES.owlEyes || (t > CUES.owlBlink && t < CUES.owlBlink + 0.13);
    const eye = shut ? 0 : 0.45 + 2.6 * dark * smoothstep(t, CUES.owlEyes, CUES.owlEyes + 0.25);
    if (owl.current) {
      owl.current.visible = eye > 0;
      (owl.current.material as THREE.MeshBasicMaterial).color.set("#ffc46b").multiplyScalar(eye);
    }
    const o = t - CUES.keeperEyes;
    const open = o < 0 ? 0 : o < 0.12 ? 1 : 2;
    faces.current.forEach((m, i) => void (m && (m.visible = i === open)));
    const g = o < 0.12 ? 0 : 1.7 * Math.exp(-(o - 0.12) * 5);
    if (gaze.current) {
      gaze.current.visible = g > 0.02;
      (gaze.current.material as THREE.MeshBasicMaterial).color.set("#b9a4ff").multiplyScalar(g);
    }
  });
  return (
    <>
      {["nham", "nua", "mo"].map((n, i) => (
        <Board key={n} ref={(el) => void (faces.current[i] = el)} src={`${L}/mat_${n}.png`} {...at} far={TO_KEEPER - 0.3} />
      ))}
      <Board ref={gaze} src={`${L}/mat_sang.png`} {...at} far={TO_KEEPER - 0.6} glow="#b9a4ff" />
      <Board ref={owl} src="/assets/characters/bac_glow_0.png" x={OWL.x - 20} y={OWL.bottom - 84} far={TO_KEEPER - 0.6} glow="#ffc46b" />
      {MIST.map(([x, y, z, w, h], i) => (
        <mesh key={i} ref={(el) => void (mist.current[i] = el)} position={[x, y, z]} rotation-x={-Math.PI / 2} scale={[w, h, 1]} renderOrder={0.5}>
          <planeGeometry />
          <meshBasicMaterial map={fog} {...ADD} />
        </mesh>
      ))}
    </>
  );
}

/**
 * Căn phòng sau cánh cửa. Tranh do art/blender/canh/ve_loi_vao.py bày ra theo đúng quãng xa trong khung Blender. Mọi mảng vẽ trước, rồi một
 * tấm trong suốt chỉ ghi độ sâu khoét ô cửa trên bức tranh ngôi nhà, nên lúc cửa còn đóng cảnh rừng không đổi một điểm ảnh nào.
 */
export function DoorRoom() {
  const portrait = useThree((s) => s.size.width / s.size.height < 0.8);
  const kind = portrait ? "doc" : "ngang";
  const deep = portrait ? 78.75 : 67.5;
  const hole = useRef<THREE.Group>(null);
  const leaf = useRef<THREE.Group>(null);
  const door = useLayer("/assets/forest/door_leaf.png");

  // căn phòng ẩn cho tới khi ảnh đã lên GPU và shader đã biên dịch, để khách đứng ngoài rừng không thấy khựng
  const all = useRef<THREE.Group>(null);
  const [ready, setReady] = useState(false);
  const { gl, camera, scene } = useThree();
  useEffect(() => {
    const maps = new Set<THREE.Texture>();
    all.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as (THREE.MeshBasicMaterial & Partial<THREE.ShaderMaterial>) | undefined;
      const map = m?.map ?? m?.uniforms?.map.value;
      if (map) maps.add(map);
    });
    let live = true;
    void Promise.all([compile(gl, scene, camera), uploadAll(gl, maps)]).then(() => {
      if (!live) return;
      setReady(true);
      doorway.ready = true;
    });
    return () => {
      live = false;
      cancelUploads(maps);
      doorway.ready = false;
    };
  }, [gl, camera, scene]);
  useLayoutEffect(() => {
    // sau mọi mảng của phòng, trước mọi lớp tranh trong suốt của rừng
    hole.current?.traverse((o) => void (o.renderOrder = 1));
  }, []);

  useFrame(() => {
    const u = doorTurn();
    if (hole.current) hole.current.visible = u > 0;
    if (leaf.current) {
      leaf.current.visible = u > 0;
      leaf.current.rotation.y = u * SWING;
    }
    CUES.candles.forEach((at, i) => {
      const x = Math.min(1, Math.max(0, (doorway.t - at) / CUES.candleSpread));
      // ba ngọn đầu chỉ soi quanh mình, để còn thấy từng ngọn lên; ngọn cuối mới loang ra cả phòng
      const last = i === CUES.candles.length - 1;
      LIGHT.fires.value[i].w = x <= 0 ? 0 : last ? 60 + (FULL - 60) * x ** 2.6 : 60 + 110 * (1 - (1 - x) ** 2);
    });
    const w = (doorway.t - CUES.cloth[0]) / (CUES.cloth[1] - CUES.cloth[0]);
    LIGHT.sweep.value.set(w * 58, w > 0 && w < 1 ? Math.sin(Math.PI * w) : 0);
  });

  return (
    <group ref={all} visible={ready} position={DOOR_AT} scale={CM}>
      <group>
        <Board src={`${L}/vach.png`} x={-73} y={-125} far={318} />
        <Flat src={`${L}/san.png`} y={0} z0={-448} w={500} d={446} />
        <Flat src={`${L}/tran.png`} y={274} z0={-448} w={500} d={446} />
        <Side x={-250} />
        <Side x={250} />
        <Board src={`${L}/rem.png`} x={-42} y={-164} far={270} />
        <Board src={`${L}/chan_sau.png`} x={87} y={371} far={194} />
        <Board src={`${L}/nguoi.png`} x={200} y={56} far={TO_KEEPER} />
        <Flat src={`${L}/khan_${kind}.webp`} y={74} z0={-330} w={120} d={deep} cloth />
        <Board src={`${L}/ban_${kind}.png`} x={portrait ? 65 : 87} y={portrait ? 352 : 330} far={TO_KEEPER - deep - 1.5} />
        <OnTable />
        <Omens />
      </group>
      {/* bề dày của vách quanh khung cửa */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * DOOR_W) / 2, DOOR_H / 2, -7]} rotation-y={Math.PI / 2} scale={[14, DOOR_H, 1]}>
          <planeGeometry />
          <meshBasicMaterial color={GO} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, DOOR_H, -7]} rotation-x={Math.PI / 2} scale={[DOOR_W, 14, 1]}>
        <planeGeometry />
        <meshBasicMaterial color={GO} side={THREE.DoubleSide} />
      </mesh>
      <group ref={leaf} position={[-DOOR_W / 2, 0, -0.4]} visible={false}>
        <mesh position={[DOOR_W / 2, DOOR_H / 2, 0]} scale={[DOOR_W, DOOR_H, 1]}>
          <planeGeometry />
          <meshLambertMaterial map={door} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <group ref={hole} visible={false}>
        <mesh position={[0, DOOR_H / 2, 0]} scale={[DOOR_W, DOOR_H, 1]}>
          <planeGeometry />
          <meshBasicMaterial colorWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
