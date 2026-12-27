"use client";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { assetUrl } from "@/lib/assets";
import { ambientTime } from "@/lib/motion";
import { tableCards } from "@/lib/tableCards";
import { tableRig } from "@/lib/tableRig";
import { TABLE_W, project, tableDepth, tableParams } from "@/lib/tableSpace";
import { SPOUT, TABLE_WOOD } from "@/lib/sceneArt";
import { TABLE_THINGS, type ThingArt, type ThingName } from "@/lib/tableThings";
import { PX, PixelSprite, depthScale, framePos, prepPixelTexture } from "./pixel";

const T = "/assets/table";
const OVERSCAN = 1.08;
/** Vùng khung mà mặt phẳng của khăn phủ: đủ rộng và sâu cho cả hai góc máy, kể cả màn dọc. */
const AREA = { x0: -80, x1: 720, y0: 240, y1: 800 };
/** Tâm ánh nến trên khăn (px khăn): giữa hai chân nến. */
const CANDLE_UV = [
  (TABLE_THINGS.candle_a.u + TABLE_THINGS.candle_b.u) / 2,
  (TABLE_THINGS.candle_a.v + TABLE_THINGS.candle_b.v) / 2,
] as const;

/** Tiến độ góc máy mà ảnh gỗ bàn nhường chỗ cho mép bàn vẽ trong shader. */
const WOOD_T = 0.2;

const VERT = /* glsl */ `
varying vec2 vF;
uniform vec4 area;
void main() {
  vF = vec2(mix(area.x, area.z, uv.x), mix(area.w, area.y, uv.y));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/**
 * Với mỗi điểm ảnh khung, đi ngược phép chiếu của bàn (tableSpace.ts) để biết nó nhìn vào chỗ nào trên khăn. Tính theo ô
 * khung nguyên nên khăn nghiêng góc nào thì điểm ảnh vẫn vuông và đều. Khi khăn nằm ngang, một ô khung phủ nhiều hàng khăn:
 * lấy trung bình vài điểm rồi pha thêm điểm sáng nhất, để đường thêu vàng mảnh không đứt đoạn.
 */
const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D cloth;
uniform sampler2D cards;
uniform vec4 view;
uniform float depth;
uniform float tilt;
uniform float cardsOn;
uniform vec2 candle;
uniform float candleI;
uniform vec4 lit;
uniform float litI;
uniform vec3 things[4];
varying vec2 vF;

float bayer(vec2 p) {
  vec2 q = mod(floor(p), 4.0);
  vec2 h = mod(q, 2.0);
  vec2 g = floor(q / 2.0);
  float lo = mod(2.0 * h.x + 3.0 * h.y, 4.0);
  float hi = mod(2.0 * g.x + 3.0 * g.y, 4.0);
  return (4.0 * lo + hi + 0.5) / 16.0 - 0.5;
}

// ngoài mép phải của tranh: soi gương qua lại 7 cột gỗ cuối, để mặt bàn chạy tiếp mà vân không đứt
float plank(float u) {
  float over = u - ${TABLE_W}.0;
  return over < 0.0 ? u : ${TABLE_W}.0 - 7.0 + abs(mod(over, 14.0) - 7.0);
}

void main() {
  vec2 p = floor(vF) + 0.5;
  float smax = depth / 360.0;
  float Y = p.y - view.w;
  if (Y < 0.0) discard;
  float s = Y / (view.z + view.y * Y);
  // mặt trước của bàn (phần dưới mép gần): gờ gỗ rồi tới bóng tối dưới gầm
  bool front = s > smax;
  // ở góc mặt Nguyệt, thành bàn và chân bàn là ảnh gỗ dựng khối nằm ngay dưới khăn (Wood)
  if (front && tilt < ${WOOD_T}) discard;
  float sc = min(s, smax);
  float w = 1.0 / (1.0 - view.y * sc);
  float u = 320.0 + (p.x - 320.0) / (view.x * w);
  // nhìn từ trên xuống, sổ nở rộng lúc tổng kết đẩy máy lệch phải quá mép tranh tới 15 px: bàn dài thêm 24 px gỗ (plank)
  if (u < 0.0 || u >= ${TABLE_W}.0 + 24.0 * smoothstep(0.6, 1.0, tilt)) discard;
  vec3 col;
  vec2 uv = vec2(u, sc * 360.0);
  if (front) {
    float row = floor(p.y - (view.w + view.z * smax / (1.0 - view.y * smax)));
    col = row < 1.0 ? vec3(0.105, 0.052, 0.043) : row < 3.0 ? vec3(0.052, 0.026, 0.024) : row < 7.0 ? vec3(0.03, 0.014, 0.016) : vec3(0.008, 0.004, 0.007);
  } else {
    float dv = 360.0 * view.z / ((view.z + view.y * Y) * (view.z + view.y * Y));
    float du = 1.0 / (view.x * w);
    if (tilt > 0.995) {
      col = texture2D(cloth, vec2(plank(u) / ${TABLE_W}.0, 1.0 - uv.y / depth)).rgb;
    } else {
      vec3 sum = vec3(0.0);
      vec3 hi = vec3(0.0);
      float best = -1.0;
      for (int j = 0; j < 5; j++) {
        for (int i = 0; i < 2; i++) {
          vec2 q = uv + vec2(du * (float(i) * 0.5 - 0.25), dv * (float(j) * 0.2 - 0.4));
          vec3 c = texture2D(cloth, vec2(plank(q.x) / ${TABLE_W}.0, 1.0 - clamp(q.y, 0.5, depth - 0.5) / depth)).rgb;
          sum += c;
          float l = c.r + c.g + c.b;
          if (l > best) { best = l; hi = c; }
        }
      }
      col = mix(sum * 0.1, hi, 0.38 * (1.0 - tilt));
    }
    // bóng tiếp xúc dưới chân đồ vật, kéo dài về phía xa ngọn nến
    for (int i = 0; i < 4; i++) {
      vec2 away = normalize(things[i].xy - candle + vec2(0.01, 0.0));
      vec2 d = uv - things[i].xy - away * things[i].z * 0.35;
      col *= 1.0 - 0.55 * (1.0 - smoothstep(things[i].z * 0.7, things[i].z * 1.35, length(d)));
    }
    if (cardsOn > 0.0) {
      vec2 at = tilt < 0.02 ? uv : vec2(320.0 + (vF.x - 320.0) / (view.x * w), sc * 360.0);
      vec4 c = vec4(0.0);
      for (int j = 0; j < 4; j++) {
        for (int i = 0; i < 2; i++) {
          vec2 q = at + vec2(du * (float(i) * 0.5 - 0.25), dv * (float(j) * 0.25 - 0.375));
          vec4 k = texture2D(cards, vec2(q.x / ${TABLE_W}.0, 1.0 - q.y / depth));
          c += vec4(k.rgb * k.a, k.a);
        }
      }
      c *= 0.125 * cardsOn;
      col = col * (1.0 - c.a) + c.rgb;
    }
  }

  // ánh sáng: nền tím đêm, nến ấm loang tròn trên khăn (nên thành bầu dục khi khăn nằm ngang), trăng lạnh hắt từ cửa sổ
  float d = distance(uv, candle);
  float pool = 1.0 / (1.0 + pow(d / 105.0, 2.2));
  float glow = candleI * pool * (1.0 + bayer(p) * 0.16);
  vec3 light = vec3(0.7, 0.66, 0.82) + vec3(1.35, 0.72, 0.3) * glow;
  float moon = smoothstep(170.0, 6.0, uv.y) * smoothstep(300.0, 60.0, abs(u - 320.0));
  light += vec3(0.26, 0.34, 0.58) * moon * (1.0 - 0.65 * tilt);
  // nhìn từ trên xuống: chỗ nằm của lá sáng, ra tới mép khăn thì tối dần
  light *= 1.0 - 0.68 * tilt * smoothstep(0.3, 1.0, length((uv - vec2(320.0, depth * 0.5)) / vec2(330.0, depth * 0.62)));
  col *= light;
  if (!front) {
    col += vec3(0.105, 0.036, 0.0095) * glow;
    col += vec3(0.006, 0.0085, 0.017) * moon * (1.0 - 0.65 * tilt);
    // lá đang đọc: quầng vàng thở nhẹ trên khăn quanh viền lá
    if (litI > 0.0) {
      vec2 e = abs(uv - lit.xy) - lit.zw;
      float o = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
      col += vec3(0.62, 0.36, 0.1) * litI * (o > 0.0 ? exp(-o / 9.0) * 0.55 : 0.1);
    }
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const RES = 2;

/** Vẽ các lá đang nằm trên khăn vào một canvas theo toạ độ khăn; lá nghiêng, co lại hay sáng tối là việc của shader. */
function useCardCanvas(depth: number) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = TABLE_W * RES;
    cv.height = depth * RES;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, [depth]);
  useEffect(() => () => tex.dispose(), [tex]);
  const images = useRef(new Map<string, HTMLImageElement>());
  const drawn = useRef(-1);

  const image = (src: string) => {
    const url = assetUrl(src);
    let img = images.current.get(url);
    if (!img) {
      img = new Image();
      img.onload = () => (drawn.current = -1);
      img.src = url;
      images.current.set(url, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  };

  /** Vẽ lại khi có gì đổi; trả về số lá đang có trên khăn. */
  const paint = () => {
    const { spots, cards, revealed, version } = tableCards;
    if (drawn.current === version) return;
    drawn.current = version;
    const cv = tex.image as HTMLCanvasElement;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.clearRect(0, 0, TABLE_W, depth);
    cards.forEach((c, i) => {
      const s = spots[i];
      if (!s) return;
      const up = revealed.has(i);
      const art = image(up ? `/assets/cards/art/${String(c.card.id).padStart(2, "0")}.png` : "/assets/cards/card_back.png");
      const x = s.u - s.w / 2;
      const y = s.v - s.h / 2;
      ctx.fillStyle = "rgba(6,3,10,0.55)";
      ctx.fillRect(x - 3, y + 2, s.w + 4, s.h + 4);
      ctx.fillStyle = up ? "#c9a45c" : "#8a6632";
      ctx.fillRect(x, y, s.w, s.h);
      if (!art) return;
      ctx.save();
      ctx.translate(s.u, s.v);
      if (up && c.reversed) ctx.rotate(Math.PI);
      ctx.imageSmoothingQuality = "high";
      const m = up ? 1.6 : 0;
      ctx.drawImage(art, -s.w / 2 + m, -s.h / 2 + m, s.w - 2 * m, s.h - 2 * m);
      ctx.restore();
    });
    tex.needsUpdate = true;
  };
  return { tex, paint };
}

/** Đặt một ảnh sao cho điểm chân của nó nằm đúng tại (x, y) của khung, phóng `s` lần quanh điểm chân. */
function placeFoot(mesh: THREE.Mesh, art: ThingArt, x: number, y: number, s: number, z: number) {
  const k = depthScale(z) * OVERSCAN;
  const [wx, wy] = framePos(x + (art.w / 2 - art.foot[0] - 0.5) * s, y + (art.h / 2 - art.foot[1]) * s, z);
  mesh.position.set(wx * OVERSCAN, wy * OVERSCAN, z);
  mesh.scale.set(art.w * s * PX * k, art.h * s * PX * k, 1);
}

const NAMES: ThingName[] = ["teapot", "cup", "book", "candle_a", "candle_b"];
const BASE_SCALES = NAMES.map((n) => project(TABLE_THINGS[n].u, TABLE_THINGS[n].v, 0).scale);
/** Bán kính bóng tiếp xúc dưới chân đồ vật (px khăn); quyển sổ nằm sát khăn nên bóng đã nằm trong ảnh. */
const CONTACT: Partial<Record<ThingName, number>> = { teapot: 27, cup: 20, candle_a: 15, candle_b: 15 };
const CONTACTS = NAMES.filter((n) => CONTACT[n]);
const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

/** Toạ độ khung và tỉ lệ của đáy ngọn lửa trên một cây nến ở tiến độ góc máy t. */
export function flameAt(name: "candle_a" | "candle_b", t: number) {
  const th = TABLE_THINGS[name];
  const p = project(th.u, th.v, t);
  const s0 = p.scale / project(th.u, th.v, 0).scale;
  const m = smooth(0.35, 0.65, t);
  const f = th.face.flame!;
  const g = th.top.flame!;
  return { x: p.x + f[0] * s0 * (1 - m) + g[0] * p.scale * m, y: p.y + f[1] * s0 * (1 - m) + g[1] * p.scale * m, scale: s0 * (1 - m) + p.scale * m };
}

/**
 * Ấm trà, chén, sổ và hai cây nến: đứng thẳng trên bàn ở góc mặt Nguyệt, nhìn từ trên xuống ở góc mặt bàn. Hai ảnh của mỗi thứ chung một
 * điểm chân trên khăn và mờ vào nhau giữa đường máy lia, lúc khung hình đang chạy nhanh nhất.
 */
function Things() {
  const faces = useTexture(NAMES.map((n) => assetUrl(`${T}/${n}_face.png`))) as THREE.Texture[];
  const tops = useTexture(NAMES.map((n) => assetUrl(`${T}/${n}_top.png`))) as THREE.Texture[];
  useLayoutEffect(() => [...faces, ...tops].forEach(prepPixelTexture), [faces, tops]);
  const faceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const topRefs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(() => {
    const t = tableRig.progress;
    const f = tableRig.candle - 0.92;
    const m = smooth(0.35, 0.65, t);
    NAMES.forEach((n, i) => {
      const th = TABLE_THINGS[n];
      const p = project(th.u, th.v, t);
      const s0 = p.scale / BASE_SCALES[i];
      // cây nến đứng gần khách hơn khuỷu tay Nguyệt nên nằm trước nàng
      const z = 0.012 + i * 0.001;
      const set = (mesh: THREE.Mesh | null, art: ThingArt, s: number, a: number) => {
        if (!mesh) return;
        mesh.visible = a > 0.01;
        if (!mesh.visible) return;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = a;
        mat.color.setRGB(1 + f * 0.34, 1 + f * 0.22, 1 + f * 0.1);
        const still = t < 0.002 || t > 0.998;
        placeFoot(mesh, art, still ? Math.round(p.x) + 0.5 : p.x, still ? Math.round(p.y) : p.y, s, z);
      };
      set(faceRefs.current[i], th.face, s0, 1 - m);
      // ở góc mặt bàn quyển sổ chính là ô "Sổ của Bấc" của lớp DOM
      set(topRefs.current[i], th.top, p.scale, n === "book" ? 0 : m);
    });
  });
  return (
    <>
      {NAMES.map((n, i) => (
        <group key={n}>
          <mesh ref={(el) => void (faceRefs.current[i] = el)}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={faces[i]} transparent alphaTest={0.01} toneMapped={false} />
          </mesh>
          <mesh ref={(el) => void (topRefs.current[i] = el)} visible={false}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={tops[i]} transparent alphaTest={0.01} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const STEAM: ThingArt = { w: 18, h: 46, foot: [9, 46] };
const STEAM_FRAMES = 10;

/** Hơi trà bốc từ vòi ấm: chỉ ở góc mặt Nguyệt, tan đi khi máy lia xuống bàn. */
function Steam() {
  const sheet = useTexture(assetUrl(`${T}/steam.png`)) as THREE.Texture;
  const mesh = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    prepPixelTexture(sheet);
    sheet.repeat.set(1 / STEAM_FRAMES, 1);
  }, [sheet]);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const a = 0.3 * (1 - smooth(0, 0.3, tableRig.progress));
    m.visible = a > 0.01;
    if (!m.visible) return;
    sheet.offset.x = (Math.floor(ambientTime(clock) * 6) % STEAM_FRAMES) / STEAM_FRAMES;
    (m.material as THREE.MeshBasicMaterial).opacity = a;
    const p = project(TABLE_THINGS.teapot.u, TABLE_THINGS.teapot.v, tableRig.progress);
    placeFoot(m, STEAM, Math.round(p.x) + SPOUT[0] + 0.5, Math.round(p.y) + SPOUT[1], 1, 0.0155);
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={sheet} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Thành bàn, diềm và chân bàn ở góc mặt Nguyệt. */
function Wood({ portrait }: { portrait: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.visible = tableRig.progress < WOOD_T;
  });
  const name = portrait ? "table_wood_doc" : "table_wood";
  return (
    <group ref={g}>
      <PixelSprite src={`/assets/interior/${name}.png`} mode="flat" position={[0, 0, -0.001]} at={TABLE_WOOD[name]} overscan={OVERSCAN} />
    </group>
  );
}

export function TablePlane({ portrait }: { portrait: boolean }) {
  const depth = tableDepth(portrait);
  const cloth = useTexture(assetUrl(portrait ? `${T}/tabletop_doc.png` : `${T}/tabletop.png`)) as THREE.Texture;
  useLayoutEffect(() => void prepPixelTexture(cloth), [cloth]);
  const cards = useCardCanvas(depth);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          area: { value: new THREE.Vector4(AREA.x0, AREA.y0, AREA.x1, AREA.y1) },
          cloth: { value: null },
          cards: { value: null },
          view: { value: new THREE.Vector4() },
          depth: { value: 360 },
          tilt: { value: 0 },
          cardsOn: { value: 0 },
          candle: { value: new THREE.Vector2(...CANDLE_UV) },
          candleI: { value: 1 },
          lit: { value: new THREE.Vector4() },
          litI: { value: 0 },
          things: { value: CONTACTS.map((n) => new THREE.Vector3(TABLE_THINGS[n].u, TABLE_THINGS[n].v, CONTACT[n])) },
        },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  const params = useRef(tableParams(0));

  useFrame(({ clock }) => {
    const t = tableRig.progress;
    const u = material.uniforms;
    const p = tableParams(t, params.current);
    u.view.value.set(p.a, p.k, p.b, p.y0);
    u.tilt.value = t;
    u.depth.value = depth;
    u.cloth.value = cloth;
    u.cards.value = cards.tex;
    u.candleI.value = tableRig.candle;
    // ở góc mặt bàn lá là phần tử DOM: lớp lá trên khăn nhường chỗ ngay khi lớp DOM hiện xong (globals.css .is-moving)
    const hasCards = tableCards.cards.length > 0;
    u.cardsOn.value = t > 0.996 || !hasCards ? 0 : 1;
    if (t <= 0.996 && hasCards) cards.paint();
    const spot = tableCards.active !== null && tableCards.revealed.has(tableCards.active) ? tableCards.spots[tableCards.active] : undefined;
    if (spot && t <= 0.996) {
      u.lit.value.set(spot.u, spot.v, spot.w / 2, spot.h / 2);
      u.litI.value = (0.85 + 0.15 * Math.sin(ambientTime(clock) * 1.7)) * (1 - t);
    } else u.litI.value = 0;
  });

  const [cx, cy] = framePos((AREA.x0 + AREA.x1) / 2, (AREA.y0 + AREA.y1) / 2, 0);
  return (
    <>
      <mesh position={[cx * OVERSCAN, cy * OVERSCAN, 0]} scale={[(AREA.x1 - AREA.x0) * PX * OVERSCAN, (AREA.y1 - AREA.y0) * PX * OVERSCAN, 1]} material={material}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <Wood portrait={portrait} />
      <Things />
      <Steam />
    </>
  );
}
