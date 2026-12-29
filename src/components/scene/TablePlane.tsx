"use client";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { assetUrl } from "@/lib/assets";
import { ambientTime } from "@/lib/motion";
import { CARD_BACK_NIGHT, bandName } from "@/components/ui/TarotCard";
import { armRig } from "@/lib/armRig";
import { tableCards, type CardSpot } from "@/lib/tableCards";
import { cardMood, type CardMood } from "@/lib/tarot/mood";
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
  vec4 card = vec4(0.0);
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
      // máy đứng yên ở góc mặt Nguyệt: lá theo ô điểm ảnh của khung; đang lia thì mịn theo điểm ảnh màn, cho trùng với lá DOM
      vec2 at = uv;
      float soft = 1.0;
      if (tilt >= 0.02) {
        float yc = vF.y - view.w;
        float st = min(yc / (view.z + view.y * yc), smax);
        at = vec2(320.0 + (vF.x - 320.0) * (1.0 - view.y * st) / view.x, st * 360.0);
        soft = 1.0 - 0.75 * tilt;
      }
      for (int j = 0; j < 4; j++) {
        for (int i = 0; i < 2; i++) {
          vec2 q = at + soft * vec2(du * (float(i) * 0.5 - 0.25), dv * (float(j) * 0.25 - 0.375));
          vec4 k = texture2D(cards, vec2(q.x / ${TABLE_W}.0, 1.0 - q.y / depth));
          card += vec4(k.rgb * k.a, k.a);
        }
      }
      card *= 0.125 * cardsOn;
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
    // ánh nến trên bàn đã nhuộm sẵn vào lá như lớp DOM: nhìn từ trên thì giữ nguyên, ngẩng lên thì nhận thêm ánh sáng của phòng.
    // Bóng đổ pha trong không gian màu thẳng nên phải đậm hơn mới bằng bóng của CSS.
    col = col * pow(1.0 - card.a, 2.2) + card.rgb * mix(light * 1.25, vec3(1.0), smoothstep(0.0, 1.0, tilt));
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

const RES = 3;
/** Bài trên bàn đổi xong chừng này mới vẽ sẵn lại lên khăn: không chen vào lúc lá đang lật hay đang được đặt xuống. */
const PAINT_IDLE_MS = 400;

const CARDS = "/assets/cards";
/** Độ mờ hai đầu dải bài, chép từ mask của .fan-zone trong globals.css. */
const FAN_FADE = [[0, 0], [0.07, 1], [0.93, 1], [1, 0]];
/** Ánh sáng phủ mặt lá, chép từ .table-slot .tarot-card::before (nhân) và ::after (hắt) trong globals.css. */
const NIGHT = ["rgba(246,206,184,0.9)", "rgba(184,146,174,0.84)", "rgba(96,70,118,0.76)"];
const NIGHT_LIT: Record<CardMood, string[]> = {
  candle: ["rgba(255,228,198,0.95)", "rgba(212,176,194,0.9)", "rgba(128,96,146,0.84)"],
  moon: ["rgba(198,206,246,0.92)", "rgba(146,142,194,0.86)", "rgba(88,72,132,0.8)"],
  warm: ["rgba(255,224,174,0.97)", "rgba(226,182,168,0.92)", "rgba(144,102,132,0.86)"],
};
/** linear-gradient(218deg) của CSS trên một lá w × h có tâm ở gốc toạ độ. */
function nightOver(ctx: CanvasRenderingContext2D, w: number, h: number, stops: string[]) {
  const r = (218 * Math.PI) / 180;
  const half = (Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r))) / 2;
  const [x, y] = [Math.sin(r) * half, -Math.cos(r) * half];
  const g = ctx.createLinearGradient(-x, -y, x, y);
  [0, 0.52, 1].forEach((at, i) => g.addColorStop(at, stops[i]));
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  const glow = ctx.createRadialGradient(w * 0.38, -h * 0.42, 0, w * 0.38, -h * 0.42, h * 0.7);
  glow.addColorStop(0, "rgba(255,196,120,0.14)");
  glow.addColorStop(1, "rgba(255,170,90,0)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = glow;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalCompositeOperation = "source-over";
}

/** Bóng đổ [x, y, nhòe, đậm] (px CSS), chép từ box-shadow của lá trong dải và lá trên bàn. */
const FAN_SHADOW = [[-7, 9, 16, 0.6]];
const CARD_SHADOW = [[-13, 16, 28, 0.38], [-7, 9, 16, 0.68], [-2, 3, 4, 0.9]];
/** Đặt một lá xuống chỗ của nó kèm bóng đổ, rồi `draw` vẽ mặt lá quanh gốc toạ độ. `css`: một px CSS bằng chừng nào px khăn. */
function lay(ctx: CanvasRenderingContext2D, css: number, s: CardSpot, shadows: number[][], draw: (w: number, h: number) => void) {
  ctx.save();
  ctx.translate(s.u, s.v);
  ctx.rotate((s.rot * Math.PI) / 180);
  ctx.fillStyle = "#0d1022";
  for (const [x, y, blur, a] of shadows) {
    ctx.shadowColor = `rgba(4,1,10,${a})`;
    ctx.shadowOffsetX = x * css * RES;
    ctx.shadowOffsetY = y * css * RES;
    ctx.shadowBlur = blur * css * RES;
    ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
  }
  ctx.shadowColor = "transparent";
  draw(s.w, s.h);
  ctx.restore();
}
/** Hai đầu dải mờ dần, như mask của .fan-zone. */
function fadeEnds(ctx: CanvasRenderingContext2D, [from, to]: number[], depth: number) {
  const g = ctx.createLinearGradient(from, 0, to, 0);
  FAN_FADE.forEach(([at, a]) => g.addColorStop(at, `rgba(0,0,0,${a})`));
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TABLE_W, depth);
  ctx.globalCompositeOperation = "source-over";
}

/**
 * Lần đầu gặp mỗi kiểu nét (bóng nhòe, ảnh xoay, ánh nến nhân, mép mờ) card đồ họa phải dựng bút vẽ, cộng lại hơn 100 ms: vẽ mồi trước
 * lên một canvas bỏ đi, mỗi việc một khung (hàng chờ của WarmUp), để lần đầu khách ngẩng lên không khựng.
 */
export function rehearseCards(gl: THREE.WebGLRenderer, queue: (job: () => void) => void) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 640;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const tex = new THREE.CanvasTexture(cv);
  const css = 640 / window.innerWidth;
  const s = { u: 100, v: 100, w: 50, h: 93, rot: 1.4 };
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  ctx.imageSmoothingQuality = "high";
  const job = (draw: () => void) =>
    queue(() => {
      draw();
      tex.needsUpdate = true;
      gl.initTexture(tex);
    });
  const art = new Image();
  art.onload = () => {
    for (const b of CARD_SHADOW) job(() => lay(ctx, css, s, [b], () => {}));
    job(() => lay(ctx, css, s, [], (w, h) => ctx.drawImage(art, -w / 2, -h / 2, w, h)));
    job(() => lay(ctx, css, s, [], (w, h) => nightOver(ctx, w, h, NIGHT)));
    job(() => fadeEnds(ctx, [0, 200], 200));
    queue(() => tex.dispose());
  };
  art.src = assetUrl(CARD_BACK_NIGHT);
}

/**
 * Vẽ các lá đang nằm trên khăn vào một canvas theo toạ độ khăn; lá nghiêng, co lại là việc của shader. Lá vẽ y như lớp DOM
 * (TarotCard và .table-slot trong globals.css: khung, tranh, dải tên, bóng, ánh nến) để lúc đổi tay không thấy lá nhảy.
 */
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
  /** bản bài đang chờ vẽ sẵn, và nó đổi lần cuối lúc nào */
  const waiting = useRef({ version: -1, since: 0 });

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

  /** Vẽ lại khi có gì đổi. `now`: máy đang lia, cần ngay; không thì đợi bài trên bàn nằm yên rồi vẽ sẵn. */
  const paint = (now: boolean) => {
    const { spots, fan, fanEdge, cards, revealed, active, version } = tableCards;
    if (drawn.current === version) return;
    if (!now) {
      const w = waiting.current;
      const t = performance.now();
      if (w.version !== version) Object.assign(w, { version, since: t });
      if (t - w.since < PAINT_IDLE_MS) return;
    }
    drawn.current = version;
    const cv = tex.image as HTMLCanvasElement;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.clearRect(0, 0, TABLE_W, depth);
    ctx.imageSmoothingQuality = "high";
    /** một px CSS của lớp DOM bằng chừng này px khăn */
    const css = 1 / armRig.px;
    const night = fan.length ? image(CARD_BACK_NIGHT) : null;
    for (const s of fan) lay(ctx, css, s, FAN_SHADOW, (w, h) => night && ctx.drawImage(night, -w / 2, -h / 2, w, h));
    if (fan.length) fadeEnds(ctx, fanEdge, depth);

    const frame = image(`${CARDS}/card_frame.png`);
    const back = image(`${CARDS}/card_back.png`);
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-pixel");
    // lá đang được nói nằm trên cùng (Thập tự Celtic: lá Hiện tại đè lên lá Thử thách nằm ngang)
    const order = cards.map((_, i) => i).sort((a, b) => Number(a === active) - Number(b === active));
    for (const i of order) {
      const s = spots[i];
      if (!s) continue;
      const { card, reversed } = cards[i];
      const up = revealed.has(i);
      const art = image(`${CARDS}/art/${String(card.id).padStart(2, "0")}.png`);
      lay(ctx, css, s, CARD_SHADOW, (w, h) => {
        const face = up ? frame : back;
        if (face) ctx.drawImage(face, -w / 2, -h / 2, w, h);
        if (up && art) {
          // ô tranh 89×156 tại (4, 4) trong lá 97×181
          const [aw, ah] = [(w * 89) / 97, (h * 156) / 181];
          ctx.save();
          ctx.translate(0, -h / 2 + (w * 4) / 97 + ah / 2);
          if (reversed) ctx.rotate(Math.PI);
          ctx.drawImage(art, -aw / 2, -ah / 2, aw, ah);
          ctx.restore();
          ctx.font = `${w * 0.13}px ${font}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#241420";
          ctx.fillText(bandName(card), 0, h / 2 - (h * 11.5) / 181);
        }
        nightOver(ctx, w, h, up && i === active ? NIGHT_LIT[cardMood(card.slug, reversed)] : NIGHT);
      });
    }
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
    // ở góc mặt bàn lá là phần tử DOM: lớp lá trên khăn nhường chỗ khi máy đứng yên, và được vẽ sẵn từ lúc ấy, để vừa ngẩng
    // lên là có ngay chứ không chờ tải ảnh hay đẩy ảnh lên card đồ họa giữa chừng
    const hasCards = tableCards.cards.length > 0;
    u.cardsOn.value = t > 0.996 || !hasCards ? 0 : 1;
    if (hasCards) cards.paint(t <= 0.996);
    const spot = tableCards.active !== null && tableCards.revealed.has(tableCards.active) ? tableCards.spots[tableCards.active] : undefined;
    if (spot && t <= 0.996) {
      const lying = Math.abs(spot.rot) > 45;
      u.lit.value.set(spot.u, spot.v, (lying ? spot.h : spot.w) / 2, (lying ? spot.w : spot.h) / 2);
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
