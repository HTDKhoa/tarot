"use client";
import { useFrame } from "@react-three/fiber";
import { assetUrl } from "@/lib/assets";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { PX, PixelSprite, depthScale, framePos, prepPixelTexture, useRadialTexture } from "./pixel";
import { Fireflies } from "./Fireflies";
import { sceneStore, useScene } from "@/lib/store";
import { tableRig } from "@/lib/tableRig";
import { armRig } from "@/lib/armRig";
import { POINT_ARM, armFaceTipY, armTipX, type ArmDir } from "@/lib/armSprites";
import type { EmotionTag } from "@/lib/tarot/types";
import { EYE_GLOW, FACE_EXPRESSION } from "@/lib/tarot/emotion";
import FACE_HD from "./keeperFaceHd.json";

const C = "/assets/characters";
const I = "/assets/interior";
const OVERSCAN = 1.08;

/** Nguyệt ngồi sau bàn (art/nguyet_v2/build_web.py, từ nguyet_seated_keeper_1x.png 160×176): ghế tay vịn thấp,
 * hai cẳng tay tì mép xa của bàn, bàn tay đan đặt lên khăn. Hàng 156 (mép dưới cẳng tay) trùng mép xa y = 250.
 * Mọi khung keeper_* khoét sẵn "vùng tay trái" của nàng (tay áo và cẳng tay bên phải người xem, tới viền vàng mép áo
 * choàng); lớp keeper_hand_rest lấp lại khi nàng ngồi đan tay, còn khi chỉ bài thì cả cánh tay chỉ (PointArm, có ống tay
 * áo riêng) vươn ra qua vùng đó, từ dưới mép áo choàng. Tay áo dáng nghỉ mở sang ngang nên không dùng lại được: gắn một
 * cẳng tay chĩa xuống vào nó thì cổ tay áo gập 90 độ. */
const KEEPER_W = 160;
const KEEPER_H = 176;
const KEEPER_FOREARM = 156;
const KEEPER_AT = { x: 320, bottom: 250 - KEEPER_FOREARM + KEEPER_H };
/** Hai ngọn lửa trên hai cây nến đồng góc trên phải của bàn nhung V2 (ngọn lửa vẽ sẵn trong tabletop.png, đáy ngọn lửa
 * động trùm lên đúng chỗ đó; art/nguyet_v2/build_web.py TABLE_FLAMES). */
const FLAMES_AT = [
  { x: 543, bottom: 272 },
  { x: 574, bottom: 303 },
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

let anchorsCache: Anchors | null = null;
let anchorsPromise: Promise<Anchors> | null = null;

function loadAnchors(): Promise<Anchors> {
  if (anchorsCache) return Promise.resolve(anchorsCache);
  if (!anchorsPromise) {
    anchorsPromise = fetch(assetUrl(`${C}/anchors.json`))
      .then((r) => (r.ok ? r.json() : {}))
      .then((j) => {
        anchorsCache = normalizeAnchors(j);
        return anchorsCache;
      })
      .catch(() => {
        anchorsPromise = null;
        return {};
      });
  }
  return anchorsPromise;
}

function useAnchors() {
  const [a, setA] = useState<Anchors>(() => anchorsCache ?? {});
  useEffect(() => {
    if (anchorsCache) return;
    let cancelled = false;
    void loadAnchors().then((res) => {
      if (!cancelled) setA(res);
    });
    return () => {
      cancelled = true;
    };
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
/** Các mặt theo cảm xúc của sprite ngồi (art/nguyet_v2/face_small.py). 03 nhắm mắt: không có bản chớp, không có ánh mắt. */
const EXPRS = [...new Set(Object.values(FACE_EXPRESSION))].filter((e): e is string => !!e);
const exprSrc = (e: string, up: boolean, blink: boolean) =>
  `${C}/keeper_expr_${e}${blink && e !== "03" ? "_blink" : up ? "_up" : ""}.png`;
const EXPR_FRAMES = EXPRS.flatMap((e) => [exprSrc(e, false, false), exprSrc(e, true, false), ...(e === "03" ? [] : [exprSrc(e, false, true)])]);
const EXPR_GLOWS = EXPRS.filter((e) => e !== "03").flatMap((e) => [`${C}/keeper_glow_expr_${e}.png`, `${C}/keeper_glow_expr_${e}_up.png`]);

const SPEAK_SEQ = [0, 1, 2, 1, 0, 1, 1, 2, 1];

/** Lớp mặt giữ nguyên điểm ảnh concept (art/nguyet_v2/face_hd.py), đặt chồng lên mặt sprite. Mỗi ô concept vẽ
 * bằng k điểm ảnh sprite (0,5–0,58), nên chỉ hiện khi bộ đệm đủ dày để ô nhỏ nhất vẫn phủ trọn một điểm ảnh bộ đệm
 * (HD_SHOW, chừa chút để khỏi bật tắt liên tục quanh ngưỡng; màn dọc vẽ cao 1080 cho đủ, xem Experience targetDpr); thưa
 * hơn (đồ họa nhẹ) thì phép lấy mẫu gần nhất rơi mất ô, nên giữ mặt sprite thường. */
type FaceHdKey = keyof typeof FACE_HD;
const HD_KEYS = Object.keys(FACE_HD) as FaceHdKey[];
const HD_SRC = HD_KEYS.map((k) => `${C}/keeper_hd_${k}.png`);
const HD_INDEX = new Map(HD_KEYS.map((k, i) => [k, i]));
const HD_GLOW_KEYS = HD_KEYS.filter((k) => "glow" in FACE_HD[k]);
const HD_GLOW_SRC = HD_GLOW_KEYS.map((k) => `${C}/keeper_hd_glow_${k}.png`);
const HD_GLOW_INDEX = new Map(HD_GLOW_KEYS.map((k, i) => [k, i]));
const HD_MIN_K = Math.min(...HD_KEYS.map((k) => FACE_HD[k].k));
const HD_SHOW = 1.05;
const HD_HIDE = 1;
const SPEAK_FACE: FaceHdKey[] = ["idle", "speak_1", "speak_2"];

const Keeper = memo(function Keeper({ onFrame }: { onFrame: (up: boolean) => void }) {
  const speaking = useScene((s) => s.speaking);
  const mouthRest = useScene((s) => s.mouthRest);
  const tag = useScene((s) => s.tag);
  const pointing = useScene((s) => s.pointing);
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const idle = useMemo(() => IDLE_ORDER.map((i) => `${C}/keeper_idle_${i}.png`), []);
  const speak = useMemo(() => SPEAK_SEQ.map((i) => `${C}/keeper_speak_${i}.png`), []);
  const acc = useRef(0);
  const frameRef = useRef(0);
  const nextBlink = useRef(3);
  const lastUp = useRef(false);
  const blinkTimer = useRef<number | null>(null);
  const [hd, setHd] = useState(false);
  const hdRef = useRef(false);

  useEffect(
    () => () => {
      if (blinkTimer.current !== null) clearTimeout(blinkTimer.current);
    },
    [],
  );

  useFrame(({ camera, size, gl }, dt) => {
    // số điểm ảnh bộ đệm trên một điểm ảnh khung ở mặt phẳng z = 0 (CameraRig: chiều cao thấy được visH)
    const cam = camera as THREE.PerspectiveCamera;
    const visH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const texel = ((size.height * gl.getPixelRatio() * PX * OVERSCAN) / visH) * HD_MIN_K;
    const nextHd = hdRef.current ? texel >= HD_HIDE : texel >= HD_SHOW;
    if (nextHd !== hdRef.current) {
      hdRef.current = nextHd;
      setHd(nextHd);
    }
    acc.current += dt;
    const fps = speaking ? 7.5 : 3;
    if (acc.current > 1 / fps) {
      acc.current = 0;
      const n = (frameRef.current + 1) % (speaking ? speak.length : idle.length);
      frameRef.current = n;
      setFrame(n);
      const nextUp = !speaking && idleUp(IDLE_ORDER[n % IDLE_ORDER.length]);
      if (nextUp !== lastUp.current) {
        lastUp.current = nextUp;
        onFrame(nextUp);
      }
    }
    nextBlink.current -= dt;
    if (nextBlink.current <= 0) {
      setBlink(true);
      if (blinkTimer.current !== null) clearTimeout(blinkTimer.current);
      blinkTimer.current = window.setTimeout(() => {
        blinkTimer.current = null;
        setBlink(false);
      }, 140);
      nextBlink.current = 2.5 + Math.random() * 4;
    }
  });

  const g = GLOW[tag];
  // ngừng ở dấu câu: khung đầu của SPEAK_SEQ là miệng khép
  const mouth = mouthRest ? 0 : frame % SPEAK_SEQ.length;
  // nói xong một câu thì mặt đổi theo cảm xúc của câu (như ô chân dung); đang nói giữ mặt chính có khung miệng mấp máy
  const expr = speaking ? null : FACE_EXPRESSION[tag];
  const blinking = blink && !speaking;
  const up = !speaking && !blinking && idleUp(IDLE_ORDER[frame % IDLE_ORDER.length]);
  const src = expr
    ? exprSrc(expr, up, blinking)
    : blinking
      ? `${C}/keeper_blink.png`
      : speaking
        ? speak[mouth]
        : idle[frame % idle.length];
  const all = useMemo(() => [...new Set([...idle, ...speak, `${C}/keeper_blink.png`, ...EXPR_FRAMES])], [idle, speak]);
  const allIndex = useMemo(() => new Map(all.map((u, i) => [u, i])), [all]);
  const glows = useMemo(() => [`${C}/keeper_glow.png`, `${C}/keeper_glow_up.png`, `${C}/keeper_glow_blink.png`, ...EXPR_GLOWS], []);
  const glowIndex = useMemo(() => new Map(glows.map((u, i) => [u, i])), [glows]);
  const glowSrc =
    blinking || expr === "03"
      ? `${C}/keeper_glow_blink.png`
      : expr
        ? `${C}/keeper_glow_expr_${expr}${up ? "_up" : ""}.png`
        : `${C}/keeper_glow${up ? "_up" : ""}.png`;
  const rest = useMemo(() => [`${C}/keeper_hand_rest.png`, `${C}/keeper_hand_rest_up.png`], []);
  const hdKey: FaceHdKey = expr
    ? ((blinking && expr !== "03" ? `${expr}_blink` : expr) as FaceHdKey)
    : blinking
      ? "blink"
      : speaking
        ? SPEAK_FACE[SPEAK_SEQ[mouth]]
        : "idle";
  const hdFace = FACE_HD[hdKey];
  // khung thở nhích phần trên người lên 1 px: lớp mặt đi cùng
  const hdAt = { x: hdFace.x, bottom: hdFace.bottom - (up ? 1 : 0) };
  const hdGlow = HD_GLOW_INDEX.get(hdKey);
  return (
    <>
      {/* nạp sẵn mọi frame để đổi frame không bị nháy; đặt ngay trước mặt bàn (z = 0.005 vs 0) để hai bàn tay đan nằm trên
          khăn, gần đồng phẳng nên không sinh thị sai khi lia dọc */}
      <PixelSprite src={all} frame={allIndex.get(src) ?? 0} position={[0, 0, 0.005]} at={KEEPER_AT} overscan={OVERSCAN} />
      <group visible={!hd}>
        <PixelSprite src={glows} frame={glowIndex.get(glowSrc) ?? 0} position={[0, 0, 0.006]} at={KEEPER_AT} overscan={OVERSCAN} mode="glow" glowColor={g.color} glowStrength={g.strength * 0.18} />
      </group>
      <group visible={hd}>
        <PixelSprite src={HD_SRC} frame={HD_INDEX.get(hdKey) ?? 0} position={[0, 0, 0.0052]} at={hdAt} scale={hdFace.k} overscan={OVERSCAN} />
        <group visible={hdGlow !== undefined}>
          <PixelSprite src={HD_GLOW_SRC} frame={hdGlow ?? 0} position={[0, 0, 0.0062]} at={hdAt} scale={hdFace.k} overscan={OVERSCAN} mode="glow" glowColor={g.color} glowStrength={g.strength * 0.18} />
        </group>
      </group>
      {/* nghỉ: bàn tay đan, tay áo và cẳng tay bên phải người xem (tay áo vắt qua hàng thở nên có bản nhích 1 px đi cùng
          khung thở). Chỉ bài: nền vùng tay (lòng áo choàng) rồi cánh tay chỉ, cả hai nằm SAU sprite Nguyệt nên đầu trên
          ống tay áo tự khuất dưới mép áo choàng. Dựng sẵn cả hai, chỉ đổi ẩn/hiện để không phải chờ nạp ảnh đúng lúc
          nàng đưa tay. */}
      <group visible={!pointing}>
        <PixelSprite src={rest} frame={up ? 1 : 0} position={[0, 0, 0.0055]} at={KEEPER_AT} overscan={OVERSCAN} />
      </group>
      <group visible={pointing}>
        <PixelSprite src={`${C}/keeper_point_fill.png`} position={[0, 0, ARM_Z - 0.001]} at={KEEPER_AT} overscan={OVERSCAN} />
      </group>
      <PointArm active={pointing} />
    </>
  );
});

/**
 * Cánh tay Nguyệt chỉ lá đang đọc: một cánh tay liền (ống tay áo + cẳng tay + bàn tay trái trên một trục thẳng), chép từ
 * ảnh tham chiếu của chủ dự án (art/nguyet_v2/arm_copy.py, point_arm.py), cùng thang pixel với thân nàng, không kéo dãn.
 *  - Góc mặt Nguyệt: mỗi hướng đặt ở một chỗ cố định dưới mép áo choàng (khuỷu đưa ra, duỗi thẳng, khuỷu khép), đầu trên
 *    ống tay áo khuất sau thân nàng; máy hạ vừa đủ (armRig.faceShift) để bàn tay lộ trên hộp thoại.
 *  - Góc mặt bàn: khi thân nàng đã trôi khỏi mép trên màn, cánh tay đổi sang lớp thứ hai (mờ dần ~150 ms): cánh tay thò
 *    xuống từ mép trên màn, đầu ngón ở cùng cột với góc mặt Nguyệt và ở hàng lớp DOM chọn (armRig.want), bám theo mép
 *    trên màn khi máy còn đang hạ.
 * Đổi hướng hay vừa đưa tay: tay rút lên một chút rồi vươn lại. Đầu ngón hiện tại ghi vào armRig.tip để lớp DOM thắp sáng.
 */
const ARM_DIRS: ArmDir[] = ["left", "center", "right"];
const ARM_Z = 0.004;
const ARM_WANT = { dir: "center" as ArmDir, x: 320, y: 324 };
/** Thân Nguyệt (cả hai bàn tay trên mép bàn) hết ở hàng này: mép trên màn qua khỏi đây thì đổi sang lớp tay góc mặt bàn. */
const KEEPER_BOTTOM = KEEPER_AT.bottom;
/** Thời gian mờ chuyển giữa hai lớp tay (giây) và quãng rút tay khi đổi hướng (hàng khung). */
const ARM_FADE = 0.15;
const ARM_SLIDE = 10;
/** Máy hạ tối đa ở góc mặt Nguyệt để lộ bàn tay (hàng khung): nhiều hơn thì mũ trùm chạm mép trên màn. */
const FACE_SHIFT_MAX = 24;
/** Bóng tay đổ lên khăn, về dưới-trái vì nến ở góc trên phải; ở góc mặt Nguyệt chỉ đổ từ mép xa của bàn trở xuống. */
const ARM_SHADOW = { dx: -2, dy: 3, from: 251 };
/** Ở góc mặt bàn bàn tay nằm xa nến, sát mép màn (vignette) nên chìm vào khăn: cho da tự sáng thêm theo ánh vàng ở đầu
 * ngón (lớp DOM vẽ). Ở góc mặt Nguyệt bàn tay chỉ nhận ánh nến như thân nàng. */
const ARM_GLOW = 0.7;

/** Đặt sprite một hướng với đầu ngón (ax, ay) tại (tipX, tipY); chỉ vẽ các hàng từ clipY trở xuống. */
function placeArm(mesh: THREE.Mesh | null, tex: THREE.Texture, ax: number, ay: number, tipX: number, tipY: number, clipY: number, z: number, opacity: number) {
  if (!mesh) return;
  const top = tipY - ay;
  const rows = THREE.MathUtils.clamp(top + POINT_ARM.h - clipY, 0, POINT_ARM.h);
  mesh.visible = rows > 0 && opacity > 0.01;
  if (!mesh.visible) return;
  const mat = mesh.material as THREE.MeshBasicMaterial;
  if (mat.map !== tex) mat.map = tex;
  mat.opacity = opacity * ((mat.userData.baseOpacity as number | undefined) ?? 1);
  // chỉ lấy `rows` hàng dưới cùng của ảnh: phần trên khuất sau thân nàng
  tex.repeat.set(1, rows / POINT_ARM.h);
  const k = depthScale(z) * OVERSCAN;
  const [wx, wy] = framePos(tipX - ax + POINT_ARM.w / 2, top + POINT_ARM.h - rows / 2, z);
  mesh.position.set(wx * OVERSCAN, wy * OVERSCAN, z);
  mesh.scale.set(POINT_ARM.w * PX * k, rows * PX * k, 1);
}

function PointArm({ active }: { active: boolean }) {
  const faceMaps = useTexture(ARM_DIRS.map((d) => assetUrl(POINT_ARM.dirs[d].src))) as THREE.Texture[];
  const tableMaps = useTexture(ARM_DIRS.map((d) => assetUrl(POINT_ARM.dirs[d].tableSrc))) as THREE.Texture[];
  // mỗi lớp (tay, bóng; góc mặt / góc bàn) cắt ảnh ở một hàng khác nhau nên cần bản texture riêng
  const tex = useMemo(
    () => [
      faceMaps.map((t) => prepPixelTexture(t.clone())),
      faceMaps.map((t) => prepPixelTexture(t.clone())),
      tableMaps.map((t) => prepPixelTexture(t.clone())),
      tableMaps.map((t) => prepPixelTexture(t.clone())),
    ],
    [faceMaps, tableMaps],
  );
  const fronts = useTexture(ARM_DIRS.map((d) => assetUrl(POINT_ARM.dirs[d].front ?? POINT_ARM.dirs[d].src))) as THREE.Texture[];
  const frontTex = useMemo(() => fronts.map((t) => prepPixelTexture(t.clone())), [fronts]);
  useEffect(
    () => () => {
      tex.forEach((group) => group.forEach((t) => t.dispose()));
    },
    [tex],
  );
  useEffect(
    () => () => {
      frontTex.forEach((t) => t.dispose());
    },
    [frontTex],
  );
  const frontArm = useRef<THREE.Mesh>(null);
  const faceArm = useRef<THREE.Mesh>(null);
  const faceShadow = useRef<THREE.Mesh>(null);
  const tableArm = useRef<THREE.Mesh>(null);
  const tableShadow = useRef<THREE.Mesh>(null);
  const dir = useRef<ArmDir>("center");
  const slide = useRef(ARM_SLIDE);
  const tableXRef = useRef(ARM_WANT.x);
  const mode = useRef(0);
  const shown = useRef(false);
  const dialog = useRef({ wait: 0, top: Infinity });

  useFrame((_, dt) => {
    if (!active) {
      shown.current = false;
      armRig.tip = null;
      armRig.faceShift = 0;
      for (const m of [faceArm, faceShadow, tableArm, tableShadow, frontArm]) if (m.current) m.current.visible = false;
      return;
    }
    const want = armRig.want ?? ARM_WANT;
    const toTable = armRig.viewTop > KEEPER_BOTTOM ? 1 : 0;
    if (!shown.current) {
      shown.current = true;
      dir.current = want.dir;
      slide.current = ARM_SLIDE;
      tableXRef.current = want.x;
      mode.current = toTable;
    }
    if (want.dir !== dir.current) {
      dir.current = want.dir;
      slide.current = ARM_SLIDE;
    }
    slide.current = THREE.MathUtils.damp(slide.current, 0, 10, dt);
    tableXRef.current = THREE.MathUtils.damp(tableXRef.current, want.x, 10, dt);
    mode.current = THREE.MathUtils.clamp(mode.current + Math.sign(toTable - mode.current) * (dt / ARM_FADE), 0, 1);
    const i = ARM_DIRS.indexOf(dir.current);
    const d = POINT_ARM.dirs[dir.current];
    const faceX = armTipX(dir.current);
    const tableX = Math.round(tableXRef.current);
    const faceY = Math.round(armFaceTipY(dir.current) - slide.current);
    // bám mép trên màn khi máy còn đang hạ; tới góc mặt bàn thì đúng hàng lớp DOM chọn
    const tableY = Math.round(want.y + Math.min(0, armRig.viewTop - armRig.tableTop) - slide.current);

    // mép trên hộp thoại đổi theo độ dài câu: đo thưa (3 lần mỗi giây) chỉ khi ở góc mặt Nguyệt
    if (mode.current < 0.99) {
      dialog.current.wait -= dt;
      if (dialog.current.wait <= 0) {
        dialog.current.wait = 0.33;
        const box = document.querySelector<HTMLElement>(".dialogue");
        dialog.current.top = box ? armRig.face.top + box.getBoundingClientRect().top / armRig.face.px : Infinity;
      }
      armRig.faceShift = THREE.MathUtils.clamp(armFaceTipY(dir.current) + 3 - dialog.current.top, 0, FACE_SHIFT_MAX);
    } else {
      armRig.faceShift = 0;
    }

    const m = mode.current;
    placeArm(faceArm.current, tex[0][i], d.ax, d.ay, faceX, faceY, POINT_ARM.clipY, ARM_Z, 1 - m);
    placeArm(faceShadow.current, tex[1][i], d.ax, d.ay, faceX + ARM_SHADOW.dx, faceY + ARM_SHADOW.dy, ARM_SHADOW.from, ARM_Z - 0.002, 1 - m);
    if (d.front) placeArm(frontArm.current, frontTex[i], d.ax, d.ay, faceX, faceY, POINT_ARM.clipY, 0.0058, 1 - m);
    else if (frontArm.current) frontArm.current.visible = false;
    placeArm(tableArm.current, tex[2][i], d.tax, d.tay, tableX, tableY, -Infinity, ARM_Z, m);
    placeArm(tableShadow.current, tex[3][i], d.tax, d.tay, tableX + ARM_SHADOW.dx, tableY + ARM_SHADOW.dy, -Infinity, ARM_Z - 0.002, m);
    if (tableArm.current) {
      const mat = tableArm.current.material as THREE.MeshLambertMaterial;
      mat.emissiveMap = tex[2][i];
      mat.emissiveIntensity = ARM_GLOW;
    }
    armRig.tip = { x: m > 0.5 ? tableX : faceX, y: m > 0.5 ? tableY : faceY, dir: dir.current };
  });

  return (
    <>
      <mesh ref={faceShadow} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex[1][1]} color="#0b0408" transparent opacity={0.4} userData={{ baseOpacity: 0.4 }} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={tableShadow} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex[3][1]} color="#0b0408" transparent opacity={0.4} userData={{ baseOpacity: 0.4 }} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={faceArm} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshLambertMaterial map={tex[0][1]} transparent alphaTest={0.01} />
      </mesh>
      <mesh ref={frontArm} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshLambertMaterial map={frontTex[2]} transparent alphaTest={0.01} />
      </mesh>
      <mesh ref={tableArm} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshLambertMaterial map={tex[2][1]} emissiveMap={tex[2][1]} emissive="#ffe6c8" emissiveIntensity={0} transparent alphaTest={0.01} />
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

const Candle = memo(function Candle() {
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
    if (light.current) light.current.intensity = 5.4 * base * flicker * (1 + flash.current * 0.8);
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
      <pointLight ref={light} position={[lx, ly, 0.9]} color="#ffb061" intensity={5.4} distance={10} decay={1.0} />
      <mesh ref={halo} position={[lx, ly, 0.04]} scale={[2.6, 2.6, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={tex} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* hai ngọn lửa lệch nhịp nhau nửa vòng để không chập chờn cùng lúc; sáng vừa phải vì đè lên ngọn lửa vẽ sẵn của bàn,
          mạnh hơn thì cháy trắng và ngả xanh chanh dưới tone mapping */}
      {FLAMES_AT.map((at, i) => (
        <PixelSprite key={i} src={flames} frame={(flame + i * 2) % 4} position={[0, 0, 0.035]} at={at} overscan={OVERSCAN} mode="glow" glowStrength={0.9} glowColor="#ffc47a" />
      ))}
    </>
  );
});

/**
 * Ảnh mặt bàn (art/nguyet_v2/build_web.py): bàn nhung V2 640×360 đặt 1 px = 1 px khung, đệm gỗ tối ra 800 px bề ngang.
 * 6 hàng đầu là viền gỗ phía trên mép xa (y 250 của khung), nơi cẳng tay Nguyệt tì lên; neo theo cạnh dưới.
 */
const T = "/assets/table";
const TABLE_FAR = 250;
const TABLE_IMG_H = { landscape: 444, portrait: 504 };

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

const preloadedUrls = new Set<string>();

/** Nạp trước ảnh và neo của cảnh trong nhà (chỉ tải texture vào cache, không chạy useFrame/setState khi còn ở ngoài rừng). */
export function preloadInteriorAssets(portrait: boolean) {
  const candidates = [
    `${I}/room.png`,
    `${I}/room_glow.png`,
    `${I}/props_front.png`,
    portrait ? `${T}/tabletop_doc.png` : `${T}/tabletop.png`,
    ...[0, 1, 2, 3].map((i) => `${I}/flame_${i}.png`),
    ...[0, 1, 2, 3].map((i) => `${C}/keeper_idle_${i}.png`),
    ...[0, 1, 2].map((i) => `${C}/keeper_speak_${i}.png`),
    `${C}/keeper_blink.png`,
    ...EXPR_FRAMES,
    `${C}/keeper_glow.png`,
    `${C}/keeper_glow_up.png`,
    `${C}/keeper_glow_blink.png`,
    ...EXPR_GLOWS,
    ...HD_SRC,
    ...HD_GLOW_SRC,
    `${C}/keeper_hand_rest.png`,
    `${C}/keeper_hand_rest_up.png`,
    `${C}/keeper_point_fill.png`,
    `${C}/owl_tail.png`,
    ...[0, 1, 2, 3].map((i) => `${C}/owl_idle_${i}.png`),
    `${C}/owl_glow.png`,
    `${C}/owl_glow_breath.png`,
    `${C}/owl_glow_tilt.png`,
    ...ARM_DIRS.flatMap((d) => {
      const dir = POINT_ARM.dirs[d];
      return dir.front ? [dir.src, dir.tableSrc, dir.front] : [dir.src, dir.tableSrc];
    }),
  ].map(assetUrl);

  const toLoad = candidates.filter((u) => !preloadedUrls.has(u));
  if (toLoad.length) {
    toLoad.forEach((u) => preloadedUrls.add(u));
    useTexture.preload(toLoad);
  }
  void loadAnchors();
}

const StaticInterior = memo(function StaticInterior({ portrait }: { portrait: boolean }) {
  return (
    <>
      <color attach="background" args={["#08060d"]} />
      <ambientLight color="#b8b6d8" intensity={1.75} />
      <directionalLight color="#dce2ff" intensity={0.85} position={[-2, 2.5, 4]} />
      <pointLight position={[0, -1.6, 2.4]} color="#ffd5a6" intensity={2.4} distance={10} decay={1.1} />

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
      <Candle />
      <Fireflies count={14} area={[5, 2.6, 1]} center={[0, 0.3, -0.3]} color="#ffd9a0" size={3} />
      <TableDust />
    </>
  );
});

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
      <StaticInterior portrait={portrait} />
      <Keeper onFrame={setUp} />
      <Owl anchors={anchors} up={up} />
    </group>
  );
}
