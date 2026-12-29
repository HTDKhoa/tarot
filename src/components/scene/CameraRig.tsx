"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { CAM_D, FRAME_H, FRAME_W, PX, framePos } from "./pixel";
import { armRig } from "@/lib/armRig";
import { DOOR_OPEN, DOOR_WALK, doorway, passedDoor } from "@/lib/doorway";
import { CM, DOOR_AT, EYE, TO_KEEPER, fovFor, seatLens, viewHeight } from "./doorSpace";
import { calm } from "@/lib/motion";
import { tableRig } from "@/lib/tableRig";
import { walkSounds } from "@/lib/sound";
import { sceneStore } from "@/lib/store";
import { project as clothAt } from "@/lib/tableSpace";

/**
 * Camera nhìn thẳng (không xoay) để pixel không bị méo. Góc nhìn tự tính để phủ kín khung ngắm
 * (mặc định 640×360) ở mọi tỉ lệ màn hình (cắt hai bên khi màn hình dọc). Con trỏ chuột tạo hiệu ứng thị sai nhẹ.
 * Trong nhà, đổi giữa mặt Nguyệt và mặt bàn chạy theo một lò xo giảm chấn tới hạn đồng bộ cả hai trục X/Y,
 * đồng thời áp toạ độ chiếu xuống `tableRig` ngay trong cùng khung vẽ để lá bài DOM bám chặt 1:1 vào mặt khăn.
 *
 * Đi vào nhà là một chuyển động liền: máy đi từ lối mòn, qua khung cửa đang mở, tới ghế khách (lib/doorway.ts, DoorRoom), dừng đúng khung
 * nghỉ trong nhà. Khách chọn vào thẳng thì `arrive` cho máy tiến nốt một đoạn ngắn sau lúc mờ đen.
 */
/**
 * Khuỷu tay Nguyệt ở mép xa của bàn (pixel khung 640×360, mặt bàn z = 0, overscan 1.08): ngay sau hai bàn tay
 * đang đặt trên bàn ở góc mặt Nguyệt (keeper hands x ~296 và ~344, y 251), lùi vào phía người nàng.
 * Bàn tay trong sprite ở `HAND_LEFT_X0` / `HAND_RIGHT_X0` của art/characters.py; dời bàn tay thì dời gốc này theo.
 */
export const ELBOWS = { left: [290, 236], right: [349, 236] } as const;
const TABLE_Z = 0;
const OVERSCAN = 1.08;
const tmp = new THREE.Vector3();
const restCam = new THREE.PerspectiveCamera();

function projectWorld(cam: THREE.Camera, x: number, y: number, z: number, w: number, h: number) {
  tmp.set(x, y, z).project(cam);
  return { x: ((tmp.x + 1) / 2) * w, y: ((1 - tmp.y) / 2) * h };
}

function project(cam: THREE.Camera, u: number, v: number, w: number, h: number) {
  const [x, y] = framePos(u, v, TABLE_Z);
  return projectWorld(cam, x * OVERSCAN, y * OVERSCAN, TABLE_Z, w, h);
}

/** Lò xo giảm chấn tới hạn (critically-damped spring): khởi động có quán tính, dừng dứt khoát không nảy. */
function stepSpring(t: number, v: number, target: number, omega: number, dt: number): [number, number] {
  const h = Math.min(dt, 0.05);
  const f = 1 + 2 * h * omega;
  const oo = omega * omega;
  const hoo = h * oo;
  const hhoo = h * hoo;
  const detInv = 1 / (f + hhoo);
  const nextT = (f * t + h * v + hhoo * target) * detInv;
  const nextV = (v + hoo * (target - t)) * detInv;
  if (Math.abs(target - nextT) < 0.0005 && Math.abs(nextV) < 0.001) return [target, 0];
  return [nextT, nextV];
}

/** khách lạ đi chừng nửa lối mòn rồi dừng trước thềm, chờ người trong nhà lên tiếng (1.2 là sát cửa) */
const GATE_DOLLY = 0.6;
/** Vào thẳng: máy còn lùi hơn khung nghỉ chừng này rồi tiến nốt (thang dolly: 1 = 4.6 đơn vị). */
const ARRIVE_FROM = -0.1;
/** Ghế khách trong cảnh rừng, và chỗ Nguyệt ngồi ở cuối đường đi. */
const SEAT = { x: DOOR_AT[0], y: DOOR_AT[1] + EYE.y * CM, z: DOOR_AT[2] + EYE.z * CM };
const KEEPER_Z = SEAT.z - TO_KEEPER * CM;
const { smoothstep, lerp } = THREE.MathUtils;

export function CameraRig({
  focus = [0, 0] as [number, number],
  zoom = 1,
  tableZoom,
  portraitZoom,
  portraitFocus,
  frame = [FRAME_W, FRAME_H] as [number, number],
  shift = false,
  arrive = false,
  tableTop = -1.26,
}: {
  focus?: [number, number];
  zoom?: number;
  /** độ thu phóng riêng cho góc mặt bàn */
  tableZoom?: number;
  portraitZoom?: number;
  /** tâm khung riêng cho màn dọc (mặc định dùng `focus`) */
  portraitFocus?: [number, number];
  /** khung ngắm tính bằng pixel ảnh (1 px = PX đơn vị) */
  frame?: [number, number];
  /** đọc sceneStore.shiftX để lệch khung ngang (cảnh bàn có sổ mở bên phải) */
  shift?: boolean;
  /** vừa bước vào: bắt đầu hơi xa rồi tiến về khung nghỉ */
  arrive?: boolean;
  /** mép trên khung ở góc mặt bàn (toạ độ thế giới) */
  tableTop?: number;
}) {
  const { camera, size, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  // gọi một lần lúc mount (khởi tạo lười), không đọc ref trong lúc render
  const [arriveFrom] = useState(() => (arrive && !calm() && doorway.since === null ? ARRIVE_FROM : 0));
  const dolly = useRef(arriveFrom);
  /** chỗ đứng và góc nhìn lúc cất bước vào nhà */
  const walkFrom = useRef({ x: 0, y: 0, z: 0, fov: 0 });
  /** thị sai chuột dâng dần sau khi bước vào, để ảnh khung nghỉ khớp với cảnh thật */
  const settled = useRef(0);
  const ready = useRef(false);
  const transT = useRef(0);
  const transV = useRef(0);
  const faceShift = useRef(0);
  /** độ lệch ngang đang có: sổ nở rộng lúc tổng kết thì máy lia theo, không nhảy */
  const shiftNow = useRef(0);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const portrait = aspect < 0.8;
    const frameW = frame[0] * PX;
    const frameH = frame[1] * PX;
    const { stage, shiftX } = sceneStore.get();
    // chiều cao nhìn thấy tại z = 0, chừa 6% lề cho thị sai
    // màn hình dọc có thể lùi camera (zoom < 1) để thấy trọn nhân vật; phần thừa trên/dưới là nền tối
    const z = portrait && portraitZoom ? portraitZoom : stage === "table" && tableZoom ? tableZoom : zoom;
    const fc = portrait && portraitFocus ? portraitFocus : focus;
    const visH = viewHeight(aspect, z, frameW, frameH);
    const fov = fovFor(visH);
    const reduce = calm();
    if (stage === "door") {
      const from = walkFrom.current;
      if (doorway.t === 0) Object.assign(from, { x: cam.position.x, y: cam.position.y, z: cam.position.z, fov: cam.fov });
      const before = doorway.t;
      doorway.t += Math.min(dt, 0.1);
      if (!doorway.ready) doorway.t = Math.min(doorway.t, DOOR_OPEN[0]);
      walkSounds(before, doorway.t);
      // khoảng cách tới Nguyệt rút theo cấp số nhân, nên trên màn mọi thứ lớn lên đều tay; rời chỗ êm, qua cửa rồi thì chậm dần tới ghế
      const e = smoothstep(doorway.t / DOOR_WALK, 0, 1);
      const far = from.z - KEEPER_Z;
      cam.position.z = KEEPER_Z + far * ((TO_KEEPER * CM) / far) ** e;
      const k = (from.z - cam.position.z) / (from.z - SEAT.z);
      cam.position.x = lerp(from.x, SEAT.x, k);
      cam.position.y = lerp(from.y, SEAT.y, k);
      cam.rotation.set(0, 0, 0);
      // ngoài rừng là ống kính dài; gần tới cửa thì mở rộng dần và dời xuống mặt bàn, tới ghế là đúng ống kính của tranh trong nhà
      const lens = seatLens(aspect, portrait);
      cam.fov = lerp(from.fov, lens.fov, smoothstep(e, 0.35, 1));
      cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[9] = lens.shift * smoothstep(e, 0.6, 1);
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      if (doorway.t >= DOOR_WALK) passedDoor();
      return;
    }
    const snap = !ready.current || reduce;
    const nextFov = snap ? fov : THREE.MathUtils.damp(cam.fov, fov, 3.2, dt);
    if (Math.abs(cam.fov - nextFov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    if (stage === "gate") {
      dolly.current = reduce ? GATE_DOLLY : THREE.MathUtils.damp(dolly.current, GATE_DOLLY, 1.4, dt);
    } else {
      dolly.current = reduce ? 0 : THREE.MathUtils.damp(dolly.current, 0, 2, dt);
    }
    const d = dolly.current;
    const maxX = Math.max(0, (frameW - visH * aspect) / 2) * 0.9;

    if (stage === "inside" || stage === "table") {
      const goal = stage === "table" ? 1 : 0;
      if (snap) {
        transT.current = goal;
        transV.current = 0;
      } else {
        const [nt, nv] = stepSpring(transT.current, transV.current, goal, 6.8, dt);
        transT.current = nt;
        transV.current = nv;
      }
      const t = transT.current;
      shiftNow.current = snap || t < 0.5 ? shiftX : THREE.MathUtils.damp(shiftNow.current, shiftX, 7, dt);
      // góc mặt Nguyệt lúc máy đứng yên (không tính thị sai chuột): hàng khung ở mép trên màn và cỡ một pixel khung,
      // để cảnh đổi mép trên hộp thoại (px CSS) sang hàng khung khi đặt đầu ngón tay chỉ bài
      armRig.face.px = (size.height * PX * OVERSCAN) / visH;
      armRig.face.top = FRAME_H / 2 - (fc[1] + visH / 2) / (PX * OVERSCAN);
      // thị sai theo chuột: tắt khi khách giảm chuyển động
      settled.current = THREE.MathUtils.damp(settled.current, doorway.since !== null && sceneStore.get().painted !== "house" ? 0 : 1, 1.2, dt);
      const still = reduce ? 0 : (1 - t) * settled.current;
      const px = THREE.MathUtils.clamp(pointer.x * 0.12, -0.12, 0.12) * still;
      const faceX = THREE.MathUtils.clamp(fc[0] + px, -maxX - 0.12, maxX + 0.12);
      // đang chỉ bài ở góc mặt Nguyệt: hạ máy vừa đủ để bàn tay lộ trên hộp thoại (PointArm đo, armRig.faceShift hàng khung)
      faceShift.current = snap ? armRig.faceShift : THREE.MathUtils.damp(faceShift.current, armRig.faceShift, 4, dt);
      const faceY = fc[1] - faceShift.current * PX * OVERSCAN + pointer.y * 0.05 * still;
      // ống kính mở ra cùng một nhịp với đường lia; hai đầu đường đi tính theo ống kính của chính góc ấy, nên vừa bấm đổi góc
      // khăn không giật khỏi các lá
      const near = portrait && portraitZoom ? portraitZoom : zoom;
      const tableH = viewHeight(aspect, portrait && portraitZoom ? portraitZoom : (tableZoom ?? zoom), frameW, frameH);
      const nowH = THREE.MathUtils.lerp(viewHeight(aspect, near, frameW, frameH), tableH, t);
      cam.fov = fovFor(nowH);
      cam.updateProjectionMatrix();
      const tableX = fc[0] + shiftNow.current * tableH * aspect;
      const tableY = tableTop - tableH / 2;

      cam.position.set(THREE.MathUtils.lerp(faceX, tableX, t), THREE.MathUtils.lerp(faceY, tableY, t), CAM_D - d * 4.6);
      cam.rotation.set(0, 0, 0);
      cam.updateMatrixWorld();
      armRig.viewTop = FRAME_H / 2 - (cam.position.y + nowH / 2) / (PX * OVERSCAN);
      armRig.tableTop = FRAME_H / 2 - tableTop / (PX * OVERSCAN);

      restCam.fov = fovFor(tableH);
      restCam.aspect = cam.aspect;
      restCam.near = cam.near;
      restCam.far = cam.far;
      restCam.position.set(fc[0] + shiftX * tableH * aspect, tableY, CAM_D);
      restCam.rotation.set(0, 0, 0);
      restCam.updateProjectionMatrix();
      restCam.updateMatrixWorld();

      // lớp DOM bám theo giữa vòng chấm, kể cả lúc khăn bắt đầu nghiêng
      const ringV = portrait ? 216 : 162;
      const ring = clothAt(320, ringV, t);
      const pNow = project(cam, ring.x, ring.y, size.width, size.height);
      const flat = clothAt(320, ringV, 1);
      const pRest = project(restCam, flat.x, flat.y, size.width, size.height);
      tableRig.progress = t;
      tableRig.dx = pNow.x - pRest.x;
      tableRig.dy = pNow.y - pRest.y;
      // khăn thu nhỏ dần khi nghiêng đi: đo ở hai điểm cạnh giữa vòng chấm, theo bề ngang và theo chiều sâu
      const span = (cam: THREE.Camera, at: number, o: { x: number; y: number }) => {
        const u = clothAt(420, ringV, at);
        const v = clothAt(320, ringV + 40, at);
        return [project(cam, u.x, u.y, size.width, size.height).x - o.x, project(cam, v.x, v.y, size.width, size.height).y - o.y];
      };
      const now = span(cam, t, pNow);
      const rest = span(restCam, 1, pRest);
      tableRig.sx = now[0] / rest[0];
      tableRig.sy = now[1] / rest[1];
      tableRig.ringX = pRest.x;
      tableRig.ringY = pRest.y;
      tableRig.apply();

      const l = project(cam, ELBOWS.left[0], ELBOWS.left[1], size.width, size.height);
      const r = project(cam, ELBOWS.right[0], ELBOWS.right[1], size.width, size.height);
      const far = project(cam, ELBOWS.left[0] + 40, ELBOWS.left[1], size.width, size.height);
      armRig.left = l;
      armRig.right = r;
      armRig.px = (far.x - l.x) / 40;
      armRig.ready = stage === "table" && t > 0.88;

      ready.current = true;
      return;
    }

    // Bìa rừng / trước thềm
    cam.rotation.set(0, 0, 0);
    transT.current = 0;
    transV.current = 0;
    tableRig.progress = 0;
    tableRig.dx = 0;
    tableRig.dy = 0;
    tableRig.apply();
    armRig.ready = false;

    const still = reduce ? 0 : 1 - Math.min(1, Math.max(0, d));
    const px = THREE.MathUtils.clamp(pointer.x * 0.12, -0.12, 0.12) * still;
    const offset = shift ? shiftX * visH * aspect : 0;
    const tx = THREE.MathUtils.clamp(fc[0] + px, -maxX - 0.12, maxX + 0.12) + offset;
    // độ lệch tâm khung mờ dần khi máy tiến vào cửa, để điểm đến vẫn là cánh cửa như cũ
    const ty = fc[1] * Math.max(0, 1 - d) + pointer.y * 0.05 * still - (stage === "gate" ? Math.min(d * 0.75, 0.82) : 0);
    cam.position.x = snap ? tx : THREE.MathUtils.damp(cam.position.x, tx, 4, dt);
    cam.position.y = snap ? ty : THREE.MathUtils.damp(cam.position.y, ty, 3.2, dt);
    cam.position.z = CAM_D - d * 4.6;
    ready.current = true;
  });
  return null;
}
