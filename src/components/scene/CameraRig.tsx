"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { CAM_D, FRAME_H, FRAME_W, PX, framePos } from "./pixel";
import { armRig } from "@/lib/armRig";
import { sceneStore } from "@/lib/store";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Camera nhìn thẳng (không xoay) để pixel không bị méo. Góc nhìn tự tính để phủ kín khung ngắm
 * (mặc định 640×360) ở mọi tỉ lệ màn hình (cắt hai bên khi màn hình dọc). Con trỏ chuột tạo hiệu ứng thị sai nhẹ.
 * Đổi focus/khung thì camera lia và zoom mượt theo trục dọc (hạ xuống bàn, ngẩng lên mặt Nguyệt);
 * người dùng chọn giảm chuyển động thì cắt thẳng.
 *
 * Đi vào nhà là một chuyển động liền: ở bìa rừng máy tăng tốc dần về phía cửa và vẫn đang tiến khi chìm vào
 * bóng tối; vào trong (`arrive`) máy mở ra hơi gần rồi lùi nhẹ về khung nghỉ, như mắt vừa quen ánh nến.
 */
/**
 * Khuỷu tay Nguyệt ở mép xa của bàn (pixel khung 640×360, mặt bàn z 0.5, overscan 1.08): ngay sau hai bàn tay
 * đang đặt trên bàn ở góc mặt Nguyệt (keeper hands x ~296 và ~344, y 251), lùi vào phía người nàng.
 * Bàn tay trong sprite ở `HAND_LEFT_X0` / `HAND_RIGHT_X0` của art/characters.py; dời bàn tay thì dời gốc này theo.
 */
const ELBOWS = { left: [290, 236], right: [349, 236] } as const;
const TABLE_Z = 0.5;
const OVERSCAN = 1.08;
const tmp = new THREE.Vector3();
function project(cam: THREE.Camera, u: number, v: number, w: number, h: number) {
  const [x, y] = framePos(u, v, TABLE_Z);
  tmp.set(x * OVERSCAN, y * OVERSCAN, TABLE_Z).project(cam);
  return { x: ((tmp.x + 1) / 2) * w, y: ((1 - tmp.y) / 2) * h };
}

/** Thời gian máy đi tới cửa (giây), khớp với lịch mờ đen trong HomeClient.enterHouse. */
const DOOR_WALK = 2.4;
/** khách lạ đi chừng nửa lối mòn rồi dừng trước thềm, chờ người trong nhà lên tiếng (1.2 là sát cửa) */
const GATE_DOLLY = 0.6;
/** Độ gần lúc mở cảnh trong nhà (cùng thang với dolly ra cửa: 1 = 4.6 đơn vị). */
const ARRIVE_FROM = 0.14;
export function CameraRig({
  focus = [0, 0] as [number, number],
  zoom = 1,
  portraitZoom,
  frame = [FRAME_W, FRAME_H] as [number, number],
  shift = false,
  arrive = false,
  top,
}: {
  focus?: [number, number];
  zoom?: number;
  portraitZoom?: number;
  /** khung ngắm tính bằng pixel ảnh (1 px = PX đơn vị) */
  frame?: [number, number];
  /** đọc sceneStore.shiftX để lệch khung ngang (cảnh bàn có sổ mở bên phải) */
  shift?: boolean;
  /** vừa bước vào: bắt đầu hơi gần rồi lùi về khung nghỉ */
  arrive?: boolean;
  /** đặt mép trên khung ở toạ độ này (thay cho tâm focus[1]): góc mặt bàn lia dọc tới ngay dưới tay Nguyệt */
  top?: number;
}) {
  const { camera, size, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const reduce = useRef(reducedMotion());
  // gọi một lần lúc mount (khởi tạo lười), không đọc ref trong lúc render
  const [arriveFrom] = useState(() => (arrive && !reducedMotion() ? ARRIVE_FROM : 0));
  const dolly = useRef(arriveFrom);
  const doorT = useRef(0);
  const ready = useRef(false);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const frameW = frame[0] * PX;
    const frameH = frame[1] * PX;
    // chiều cao nhìn thấy tại z = 0, chừa 6% lề cho thị sai
    // màn hình dọc có thể lùi camera (zoom < 1) để thấy trọn nhân vật; phần thừa trên/dưới là nền tối
    const z = aspect < 0.8 && portraitZoom ? portraitZoom : zoom;
    const visH = (Math.min(frameH, frameW / aspect) * 0.94) / z;
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(visH / 2 / CAM_D));
    const snap = !ready.current || reduce.current;
    const nextFov = snap ? fov : THREE.MathUtils.damp(cam.fov, fov, 3.2, dt);
    if (Math.abs(cam.fov - nextFov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }
    const stage = sceneStore.get().stage;
    if (stage === "door") {
      // đường sin vào-ra trên DOOR_WALK giây: khởi bước êm, lúc bóng tối phủ (khoảng 1.4–1.9 giây) vẫn đang đi
      doorT.current = Math.min(DOOR_WALK, doorT.current + dt);
      dolly.current = (1.2 * (1 - Math.cos((Math.PI * doorT.current) / DOOR_WALK))) / 2;
    } else if (stage === "gate") {
      doorT.current = 0;
      dolly.current = reduce.current ? GATE_DOLLY : THREE.MathUtils.damp(dolly.current, GATE_DOLLY, 1.4, dt);
    } else {
      doorT.current = 0;
      dolly.current = THREE.MathUtils.damp(dolly.current, 0, 2, dt);
    }
    const d = dolly.current;
    // góc mặt bàn: bỏ thị sai theo chuột, để mặt bàn (3D) và lá bài, tay Nguyệt (DOM) không trượt lệch nhau
    const still = stage === "table" ? 0 : 1 - Math.min(1, Math.max(0, d));
    // màn hình dọc: giới hạn biên độ ngang để không lộ mép khung
    const maxX = Math.max(0, (frameW - visH * aspect) / 2) * 0.9;
    const px = THREE.MathUtils.clamp(pointer.x * 0.12, -0.12, 0.12) * still;
    // lệch đặt sau phép kẹp: ảnh mặt bàn rộng thêm phần gỗ hai bên nên lệch không lộ mép
    const offset = shift ? sceneStore.get().shiftX * visH * aspect : 0;
    const tx = THREE.MathUtils.clamp(focus[0] + px, -maxX - 0.12, maxX + 0.12) + offset;
    const cy = top !== undefined ? top - visH / 2 : focus[1];
    const ty = cy + pointer.y * 0.05 * still - (stage === "door" || stage === "gate" ? d * 0.75 : 0); // tiến về phía cửa nhà
    cam.position.x = snap ? tx : THREE.MathUtils.damp(cam.position.x, tx, 4, dt);
    cam.position.y = snap ? ty : THREE.MathUtils.damp(cam.position.y, ty, 3.2, dt);
    cam.position.z = CAM_D - d * 4.6;
    ready.current = true;
    if (stage === "table") {
      cam.updateMatrixWorld();
      const l = project(cam, ELBOWS.left[0], ELBOWS.left[1], size.width, size.height);
      const r = project(cam, ELBOWS.right[0], ELBOWS.right[1], size.width, size.height);
      const far = project(cam, ELBOWS.left[0] + 40, ELBOWS.left[1], size.width, size.height);
      armRig.left = l;
      armRig.right = r;
      armRig.px = (far.x - l.x) / 40;
      armRig.ready = true;
    } else armRig.ready = false;
  });
  return null;
}
