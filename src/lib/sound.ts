import table from "@/data/am_thanh.json";
import { assetUrl } from "./assets";
import { CUES, DOOR_OPEN } from "./doorway";
import { storageGet, storageSet } from "./storage";
import { sceneStore } from "./store";

/**
 * Tiếng của ngôi nhà (tệp do art/am_thanh.mjs xuất). Chưa có cú bấm nào thì không tạo gì, không tải gì: trình duyệt chặn tự phát, và lần
 * mở trang đầu không phải gánh. Tiếng nào chưa tải xong lúc cần thì bỏ qua, cảnh không bao giờ chờ tiếng.
 * Ba nền (rừng, phòng, nhạc) đi theo sceneStore.stage; tiếng đồ vật do chính chỗ chạy hoạt ảnh gọi playSound().
 */
type Name = keyof typeof table.tieng;
type Bed = keyof typeof table.nen;
/** "table": bài đang ở trên bàn, không có nhạc. "half": Nguyệt đang luận, nền lùi lại cho khách đọc. "off": hiện hỗ trợ khủng hoảng, im hẳn. */
export type Hush = "none" | "table" | "half" | "off";

const KEY = "nguyet_tieng";
/** Bộ giải mã mp3 có thể trễ vài chục mili giây: phát dư ra chừng này để không cụt đuôi (giữa hai tiếng trong tệp có 0,12 giây trống). */
const SLACK = 0.06;
/** Nền đổi mức: hằng số thời gian (giây); khoảng ba lần thế là xong. */
const FADE = 0.5;
/** Qua khung cửa: tiếng rừng bị tường gỗ chặn lại, rồi tiếng phòng dâng lên (giây kể từ lúc khách bước đi). */
const THRESHOLD = 2.6;
/** Bước chân: bốn bước trên lối đá, ba bước trên sàn gỗ. */
const STEPS = { buocDa: [0.5, 1.12, 1.74, 2.36], buocGo: [3.05, 3.72, 4.42] };
/** Lúc nào trong cú máy vào nhà thì phát gì (giây, theo doorway.t); cửa kêu khi cánh đã thật sự nhúc nhích, không kêu lúc máy còn chờ phòng tải. */
const WALK: [number, Name, number][] = [
  ...STEPS.buocDa.map((t, i): [number, Name, number] => [t, "buocDa", i]),
  ...STEPS.buocGo.map((t, i): [number, Name, number] => [t, "buocGo", i]),
  [DOOR_OPEN[0] + 0.01, "cua", 0],
  ...CUES.candles.map((t, i): [number, Name, number] => [t, "nen", i]),
];

let ctx: AudioContext | null = null;
let master: GainNode;
let things: GainNode;
let wall: BiquadFilterNode;
let beds: Record<Bed, GainNode>;
const files = new Map<string, Promise<AudioBuffer | null>>();
const ready = new Map<string, AudioBuffer>();
let hush: Hush = "none";
/** khách đã lọt qua khung cửa trong cú máy đang chạy */
let passed = false;
let mixed = "";
const turn: Partial<Record<Name, number>> = {};

function load(file: string) {
  const old = files.get(file);
  if (old) return old;
  const ac = ctx!;
  const job = fetch(assetUrl(`/assets/tieng/${file}.mp3`))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => ac.decodeAudioData(b))
    .then((b) => {
      ready.set(file, b);
      return b;
    })
    .catch(() => {
      files.delete(file); // mất mạng: cú bấm sau tải lại
      return null;
    });
  files.set(file, job);
  return job;
}

async function startBed(name: Bed) {
  if (files.has(name)) return;
  const buffer = await load(name);
  if (!buffer || !ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = table.noi;
  src.loopEnd = table.noi + table.nen[name];
  src.connect(beds[name]);
  // nền dâng lên từ im lặng, dù tệp về muộn
  beds[name].gain.cancelScheduledValues(ctx.currentTime);
  beds[name].gain.setValueAtTime(0, ctx.currentTime);
  src.start(0, table.noi);
  mixed = "";
  mix();
}

/** Đưa các nền về mức hợp với chỗ khách đang đứng. Gọi ở mỗi lần sceneStore đổi (cả khẩu hình từng chữ), nên không có gì mới thì về ngay. */
function mix() {
  if (!ctx) return;
  const { stage } = sceneStore.get();
  if (stage !== "door") passed = false;
  const key = `${stage}|${hush}|${passed}`;
  if (key === mixed) return;
  mixed = key;
  const inside = stage === "inside" || stage === "table";
  const open = hush !== "off";
  const to = (p: AudioParam, v: number, tau = FADE) => p.setTargetAtTime(v, ctx!.currentTime, tau);
  to(beds.rung.gain, !open || inside ? 0 : passed ? 0.3 : 1);
  to(beds.phong.gain, !open || !(inside || passed) ? 0 : hush === "half" ? 0.5 : 1);
  // nhạc: đủ to ngoài rừng và suốt lối vào, khẽ lại khi khách đã ngồi, tắt khi bài lên bàn
  to(beds.nhac.gain, hush !== "none" ? 0 : inside ? 0.45 : 1, inside && hush === "none" ? 1 : FADE);
  to(wall.frequency, passed || inside ? 320 : 9000);
  to(things.gain, open ? 1 : 0);
}

/** Tạo loa và tải tiếng; chỉ gọi được trong một cú bấm. Bấm lại lúc trình duyệt đã tạm dừng tiếng (điện thoại có cuộc gọi) thì nối lại. */
function wake() {
  if (!sceneStore.get().sound) return;
  if (!ctx) {
    if (typeof AudioContext === "undefined") return;
    ctx = new AudioContext();
    const gain = (v: number, out: AudioNode) => {
      const g = ctx!.createGain();
      g.gain.value = v;
      g.connect(out);
      return g;
    };
    master = gain(1, ctx.destination);
    things = gain(1, master);
    wall = ctx.createBiquadFilter();
    wall.type = "lowpass";
    wall.frequency.value = 9000;
    wall.connect(master);
    beds = { rung: gain(0, wall), phong: gain(0, master), nhac: gain(0, master) };
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  master.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
  // cái cần trước tải trước: ngoài rừng là lối vào nhà và gió, trong nhà là lửa nến
  const { stage } = sceneStore.get();
  void (async () => {
    if (stage === "forest" || stage === "gate") {
      await load("vao_nha");
      await startBed("rung");
    }
    await startBed("phong");
    await startBed("nhac");
    await load("bai");
    await startBed("rung");
    await load("vao_nha");
  })();
}

/** Gắn một lần khi trang mở (HomeClient). */
export function setupSound() {
  sceneStore.set({ sound: storageGet(KEY) !== "off" });
  const onHide = () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (sceneStore.get().sound) ctx.resume().catch(() => {});
  };
  // cú bấm đầu tiên mà là để tắt tiếng thì đừng bật lên
  const onClick = (e: MouseEvent) => !(e.target as Element).closest?.("[data-sound-toggle]") && wake();
  window.addEventListener("click", onClick, true);
  document.addEventListener("visibilitychange", onHide);
  const off = sceneStore.subscribe(mix);
  return () => {
    window.removeEventListener("click", onClick, true);
    document.removeEventListener("visibilitychange", onHide);
    off();
  };
}

export function toggleSound() {
  const sound = !sceneStore.get().sound;
  storageSet(KEY, sound ? "on" : "off");
  sceneStore.set({ sound });
  if (sound) return wake();
  if (!ctx) return;
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  setTimeout(() => !sceneStore.get().sound && void ctx?.suspend(), 400);
}

export function setHush(h: Hush) {
  hush = h;
  mix();
}

/** Phát một tiếng sau `delay` giây. Không nói `i` thì các biến thể thay phiên nhau, để ba lá liền không kêu y hệt. */
export function playSound(name: Name, delay = 0, i?: number) {
  const { tep, bien } = table.tieng[name];
  const buffer = ready.get(tep);
  if (!ctx || !buffer || ctx.state !== "running" || hush === "off" || !sceneStore.get().sound) return;
  const n = i ?? (turn[name] = ((turn[name] ?? -1) + 1) % bien.length);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(things);
  src.start(ctx.currentTime + delay, bien[n][0], bien[n][1] + SLACK);
}

/** CameraRig gọi ở mỗi khung của cú máy vào nhà: phát những tiếng nằm giữa hai mốc giờ. */
export function walkSounds(from: number, to: number) {
  for (const [t, name, i] of WALK) if (from < t && t <= to) playSound(name, 0, i);
  if (!passed && to >= THRESHOLD) {
    passed = true;
    mix();
  }
}

let shuffle: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
/** Vòng xào bài, bắt đầu ở đúng chỗ tranh đang chạy (`at` giây trong vòng một giây). */
export function startShuffle(at: number) {
  stopShuffle();
  const [start, length] = table.tieng.xao.bien[0];
  const buffer = ready.get(table.tieng.xao.tep);
  if (!ctx || !buffer || ctx.state !== "running" || hush === "off" || !sceneStore.get().sound) return;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buffer;
  src.loop = true;
  src.loopStart = start;
  src.loopEnd = start + length;
  src.connect(gain).connect(things);
  src.start(0, start + at);
  shuffle = { src, gain };
}
export function stopShuffle(delay = 0) {
  if (!ctx || !shuffle) return;
  const at = ctx.currentTime + delay;
  shuffle.gain.gain.setTargetAtTime(0, at, 0.02);
  shuffle.src.stop(at + 0.15);
  shuffle = null;
}
