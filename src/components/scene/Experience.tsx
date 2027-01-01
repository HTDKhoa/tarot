"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { storageGet } from "@/lib/storage";
import { Bloom, EffectComposer, HueSaturation, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import { CameraRig } from "./CameraRig";
import { ForestScene } from "./ForestScene";
import { INSIDE_VIEW } from "./doorSpace";
import { InteriorScene } from "./InteriorScene";
import { SceneCanvas } from "./SceneCanvas";
import { WarmQueue, WarmHouse } from "./WarmUp";
import { CAM_D } from "./pixel";
import { sceneStore, useScene, type Quality, type Stage } from "@/lib/store";

/**
 * Mức "high": bộ đệm dày bằng điểm ảnh thật của màn chia cho một số nguyên, rồi phóng lên bằng CSS (image-rendering: pixelated). Chia
 * chẵn thì mọi điểm ảnh bộ đệm phóng lên bằng nhau; trước đây cao cố định 720 hay 1080 hàng nên cứ vài hàng lại có một hàng dày gấp
 * đôi, thấy rõ nhất trên mặt Nguyệt. `coarse`: máy đuối thì chia thêm trước khi phải xuống mức "low" (cao 420, không bloom).
 */
const MAX_PIXELS = 2.2e6;
function targetDpr(quality: Quality, coarse: number) {
  if (typeof window === "undefined") return 1;
  const dpr = window.devicePixelRatio || 1;
  if (quality === "low") return Math.min(dpr, Math.max(0.35, 420 / window.innerHeight));
  return dpr / (Math.ceil(Math.sqrt((window.innerWidth * window.innerHeight * dpr * dpr) / MAX_PIXELS)) + coarse);
}

/**
 * Máy có đuối không: đo 2 giây, sau khi cảnh đã lên màn 1 giây. Lấy khung ở giữa (trung vị) chứ không chia trung bình, để một lần
 * khựng vì nạp ảnh không bị tính là máy yếu. Ngưỡng nằm dưới 30: iPad, iPhone bật Chế độ nguồn điện thấp chỉ cho trang vẽ 30 khung dù
 * máy rất khỏe, và mức "nhẹ" cũng chỉ vẽ 30 khung nên hạ xuống không mượt hơn, chỉ xấu đi.
 */
const SLOW_FRAME = 1 / 26;

function FpsProbe({ onLow }: { onLow: () => void }) {
  const frames = useRef<number[]>([]);
  const time = useRef(0);
  const done = useRef(false);
  useFrame((_, dt) => {
    if (done.current || !sceneStore.get().loaded) return;
    time.current += dt;
    if (time.current <= 1) return;
    frames.current.push(dt);
    if (time.current > 3) {
      done.current = true;
      const mid = frames.current.sort((a, b) => a - b)[frames.current.length >> 1];
      if (mid > SLOW_FRAME) onLow();
    }
  });
  return null;
}

/**
 * Giới hạn số khung vẽ mỗi giây (SceneCanvas `frameloop="never"`, tự gọi `advance`): cảnh pixel không cần 120 khung trên
 * màn 120 Hz, và máy yếu (mức "nhẹ") vẽ 30 khung là đủ, đỡ pin và đỡ nóng máy. Tab ẩn thì rAF tự dừng; quay lại
 * thì đồng hồ của cảnh nối tiếp như vừa qua một khung, không nhảy cóc cả quãng đã ẩn.
 */
/** Lúc khách gõ trên điện thoại: vừa đủ để đèn còn lay, máy rảnh cho bàn phím (TypeBox.tsx). */
const TYPING_FPS = 5;

function FrameCap({ fps }: { fps: number }) {
  const advance = useThree((s) => s.advance);
  const get = useThree((s) => s.get);
  useEffect(() => {
    const step = 1000 / fps;
    let raf = 0;
    let last = -Infinity;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      // dung sai một phần tư khung, để màn đúng `fps` Hz không rơi khung chỉ vì rAF lệch vài phần nghìn giây
      if (t - last < step * 0.75) return;
      const clock = get().clock;
      if (t - last > 1000) clock.elapsedTime = (t - step) / 1000;
      last = t;
      advance(t / 1000);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [advance, get, fps]);
  return null;
}

function Effects({ quality }: { quality: Quality }) {
  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Vignette offset={0.42} darkness={0.42} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.95} luminanceThreshold={0.86} luminanceSmoothing={0.2} radius={0.65} />
      <HueSaturation saturation={0.08} />
      <Vignette offset={0.42} darkness={0.44} />
    </EffectComposer>
  );
}

/**
 * Trong nhà có hai góc máy trên cùng một trục dọc: mặt Nguyệt ở trên, mặt bàn ngay bên dưới.
 * Cả hai cảnh cùng được dựng nên khi đổi góc, camera lia liền một mạch thay vì cắt.
 */
/**
 * Mép trên khung ở góc mặt bàn (toạ độ thế giới, mặt bàn ở z = 0): đặt vòng chấm vàng trên khăn đúng tâm
 * vùng lá bài ở cả màn ngang lẫn điện thoại, đồng thời vẫn giữ quầng ấm của ngọn nến ở góc trên phải.
 */
const TABLE_VIEW_TOP = -1.26;

function World({ stage }: { stage: Stage }) {
  const { size } = useThree();
  const portrait = size.width / size.height < 0.8;
  if (stage === "forest" || stage === "gate" || stage === "door") {
    return (
      <>
        <ForestScene />
        <Painted key="forest" place="forest" />
        {/* Nhà và cây liễu rộng gần nửa khung. Desktop hạ tâm khung 0.12 để trăng còn trọn; khối chữ tiêu đề hạ sát đáy (globals.css .forest-hero) nên cửa nhà vẫn nổi.
            Màn dọc lùi máy (0.5) để lọt trọn nhà, cửa sổ và lối đèn, rồi kéo khung lên sát mép trên màn hình:
            cảnh chiếm khoảng 60% phía trên, phần dưới tối dành cho khối chữ và nút */}
        <CameraRig focus={[0, -0.12]} zoom={1} portraitZoom={0.5} portraitFocus={[0, -1.24]} />
        <WarmHouse portrait={portrait} eager={stage === "gate" || stage === "door"} />
      </>
    );
  }
  const onTable = stage === "table";
  // Góc mặt bàn: cùng khung và cùng độ zoom với góc mặt Nguyệt, máy lia dọc đồng bộ với lớp bài DOM
  // theo lò xo giảm chấn tới hạn, cộng lệch ngang khi sổ ghim bên phải.
  return (
    <>
      {/* máy đứng trước để tính trước: khăn, lá và đồ trên bàn đọc tiến độ của chính khung hình ấy, không trễ một khung */}
      <CameraRig key="house-cam" {...INSIDE_VIEW} tableTop={TABLE_VIEW_TOP} tableZoom={1.15} shift={onTable} arrive />
      <InteriorScene portrait={portrait} />
      <Painted key="house" place="house" />
    </>
  );
}

/** Báo cảnh này đã lên màn: đếm qua khung thứ ba, vì khung đầu còn đang dựng shader. */
function Painted({ place }: { place: "forest" | "house" }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) sceneStore.set({ painted: place });
  });
  useEffect(() => () => sceneStore.set({ painted: null }), []);
  return null;
}

/** Cùng Suspense với cảnh nên chỉ chạy khi mọi ảnh đã nạp: khung đầu tiên vẽ xong thì báo màn chờ lui đi. */
function FirstFrame() {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    sceneStore.set({ loaded: true });
  });
  return null;
}

export default function Experience() {
  const stage = useScene((s) => s.stage);
  const quality = useScene((s) => s.quality);
  const typing = useScene((s) => s.typing);
  const [dpr, setDpr] = useState(1);
  const [coarse, setCoarse] = useState(0);

  useEffect(() => {
    const saved = storageGet("nguyet_quality") as Quality | null;
    if (saved === "high" || saved === "low") sceneStore.set({ quality: saved });
  }, []);
  useEffect(() => {
    const update = () => setDpr(targetDpr(quality, coarse));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [quality, coarse]);

  return (
    <SceneCanvas
      className="pixel-canvas"
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, position: [0, 0, CAM_D], near: 0.1, far: 50 }}
      flat
      frameloop="never"
    >
      <FrameCap fps={typing && window.matchMedia("(pointer: coarse)").matches ? TYPING_FPS : quality === "low" ? 30 : 60} />
      <WarmQueue />
      <Suspense fallback={null}>
        <World stage={stage} />
        <Effects quality={quality} />
        <FirstFrame />
      </Suspense>
      <FpsProbe
        key={coarse}
        onLow={() => {
          if (storageGet("nguyet_quality")) return;
          if (coarse === 0) setCoarse(1);
          else sceneStore.set({ quality: "low" });
        }}
      />
    </SceneCanvas>
  );
}
