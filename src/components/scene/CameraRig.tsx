"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { CAM_D, FRAME_H, FRAME_W, PX, framePos } from "./pixel";
import { armRig } from "@/lib/armRig";
import { ARRIVE_FROM, arriveDolly, DOOR_NEAR, DOOR_WALK, DOOR_Z, doorway, passedDoor } from "@/lib/doorway";
import { calm } from "@/lib/motion";
import { tableRig } from "@/lib/tableRig";
import { sceneStore } from "@/lib/store";

/**
 * Camera nhìn thẳng (không xoay) để pixel không bị méo. Góc nhìn tự tính để phủ kín khung ngắm
 * (mặc định 640×360) ở mọi tỉ lệ màn hình (cắt hai bên khi màn hình dọc). Con trỏ chuột tạo hiệu ứng thị sai nhẹ.
 * Trong nhà, đổi giữa mặt Nguyệt và mặt bàn chạy theo một lò xo giảm chấn tới hạn đồng bộ cả hai trục X/Y,
 * đồng thời áp toạ độ chiếu xuống `tableRig` ngay trong cùng khung vẽ để lá bài DOM bám chặt 1:1 vào mặt khăn.
 *
 * Đi vào nhà là một chuyển động liền: máy đi lọt qua khung cửa đang mở, nhìn thấy căn phòng ở trong suốt đường đi (lib/doorway.ts);
 * vào trong (`arrive`) máy tiến nốt về khung nghỉ, cùng một chiều đi, cùng đồng hồ với hình căn phòng trong khung cửa.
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
/**
 * Tiến độ cú máy qua cửa: khoảng cách tới cửa rút theo cấp số nhân, nên trên màn khung cửa lớn lên đều tay (đi đều theo mét thì gần nửa
 * đường đầu trông như đứng yên rồi cuối đường lao vào). Rời chỗ thật êm, tới cửa còn đà.
 */
const walk = (u: number) => (1 - Math.cos(0.8 * Math.PI * u)) / (1 - Math.cos(0.8 * Math.PI));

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
  /** khoảng cách tới cửa lúc cất bước */
  const doorFrom = useRef(0);
  /** thị sai chuột dâng dần sau khi bước vào, để căn phòng trong khung cửa khớp với cảnh thật */
  const settled = useRef(0);
  const ready = useRef(false);
  const transT = useRef(0);
  const transV = useRef(0);
  const faceShift = useRef(0);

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
    const visH = (Math.min(frameH, frameW / aspect) * 0.94) / z;
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(visH / 2 / CAM_D));
    const reduce = calm();
    const snap = !ready.current || reduce;
    const nextFov = snap ? fov : THREE.MathUtils.damp(cam.fov, fov, 3.2, dt);
    if (Math.abs(cam.fov - nextFov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    if (stage === "door") {
      const far = CAM_D - DOOR_Z;
      if (doorway.t === 0) doorFrom.current = far - dolly.current * 4.6;
      doorway.t += Math.min(dt, 0.1);
      const gap = doorFrom.current * (DOOR_NEAR / doorFrom.current) ** walk(Math.min(1, doorway.t / DOOR_WALK));
      dolly.current = (far - gap) / 4.6;
      if (doorway.t >= DOOR_WALK) passedDoor();
    } else if (stage === "gate") {
      dolly.current = reduce ? GATE_DOLLY : THREE.MathUtils.damp(dolly.current, GATE_DOLLY, 1.4, dt);
    } else {
      dolly.current = reduce ? 0 : doorway.since !== null && arrive ? arriveDolly() : THREE.MathUtils.damp(dolly.current, 0, 2, dt);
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
      const tableX = fc[0] + shiftX * visH * aspect;
      const tableY = tableTop - visH / 2;

      cam.position.set(THREE.MathUtils.lerp(faceX, tableX, t), THREE.MathUtils.lerp(faceY, tableY, t), CAM_D - d * 4.6);
      cam.rotation.set(0, 0, 0);
      cam.updateMatrixWorld();
      armRig.viewTop = FRAME_H / 2 - (cam.position.y + visH / 2) / (PX * OVERSCAN);
      armRig.tableTop = FRAME_H / 2 - tableTop / (PX * OVERSCAN);

      restCam.fov = cam.fov;
      restCam.aspect = cam.aspect;
      restCam.near = cam.near;
      restCam.far = cam.far;
      restCam.position.set(tableX, tableY, CAM_D);
      restCam.rotation.set(0, 0, 0);
      restCam.updateProjectionMatrix();
      restCam.updateMatrixWorld();

      const ringV = portrait ? 250 + 210 : 250 + 156;
      const [ax0, ay0] = framePos(320, ringV, TABLE_Z);
      const ax = ax0 * OVERSCAN;
      const ay = ay0 * OVERSCAN;
      const pNow = projectWorld(cam, ax, ay, TABLE_Z, size.width, size.height);
      const pRest = projectWorld(restCam, ax, ay, TABLE_Z, size.width, size.height);
      tableRig.progress = t;
      tableRig.dx = pNow.x - pRest.x;
      tableRig.dy = pNow.y - pRest.y;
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

    // Bìa rừng / trước thềm / đi vào cửa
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
    const ty = fc[1] * Math.max(0, 1 - d) + pointer.y * 0.05 * still - (stage === "door" || stage === "gate" ? Math.min(d * 0.75, 0.82) : 0);
    cam.position.x = snap ? tx : THREE.MathUtils.damp(cam.position.x, tx, 4, dt);
    cam.position.y = snap ? ty : THREE.MathUtils.damp(cam.position.y, ty, 3.2, dt);
    cam.position.z = CAM_D - d * 4.6;
    ready.current = true;
  });
  return null;
}
