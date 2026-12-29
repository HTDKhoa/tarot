"use client";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { assetUrl } from "@/lib/assets";
import { ROOM_STILL } from "@/lib/doorway";
import { InteriorScene } from "./InteriorScene";
import { rehearseCards } from "./TablePlane";

/*
 * Làm sẵn phần nặng của một cảnh trước khi nó lên màn. Đưa ảnh lên GPU và biên dịch shader đều chặn khung hình; dồn cả vào lúc đổi cảnh
 * thì máy khựng một phần tư giây (điện thoại gần một giây) đúng lúc khách tới ghế.
 */

/** Việc chờ làm trên GPU, mỗi khung một việc. */
const waiting = new Map<object, () => void>();

export function WarmQueue() {
  useFrame(() => {
    const [next] = waiting;
    if (!next) return;
    waiting.delete(next[0]);
    next[1]();
  });
  return null;
}

/** Đưa các ảnh lên GPU dần dần. */
export const uploadAll = (gl: THREE.WebGLRenderer, list: Iterable<THREE.Texture>) =>
  Promise.all(
    [...list].map(
      (t) =>
        new Promise<void>((done) =>
          waiting.set(t, () => {
            gl.initTexture(t);
            done();
          }),
        ),
    ),
  );
export const cancelUploads = (list: Iterable<THREE.Texture>) => [...list].forEach((t) => waiting.delete(t));

/** EffectComposer vẽ cảnh vào bộ đệm chứ không thẳng ra màn, và shader của hai nơi là hai bản khác nhau: làm sẵn đúng bản cho bộ đệm. */
const BUFFER = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
function intoBuffer<T>(gl: THREE.WebGLRenderer, job: () => T) {
  const target = gl.getRenderTarget();
  gl.setRenderTarget(BUFFER);
  const result = job();
  gl.setRenderTarget(target);
  return result;
}

/** Biên dịch ở luồng khác mọi shader của cảnh, kể cả của những mảng còn ẩn. */
export const compile = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => intoBuffer(gl, () => gl.compileAsync(scene, camera));

/** Màn dọc và màn ngang dùng bàn khác nhau, mỗi kiểu chỉ cần làm sẵn một lần. */
const warmed = new Set<boolean>();

/**
 * Dựng thử cảnh trong nhà ở một cảnh ẩn rồi gỡ ngay: ảnh vào đúng bộ nhớ của useTexture, lên GPU dần qua hàng chờ, và shader được giữ lại
 * nhờ bản sao vật liệu và hình (bản gốc bị R3F hủy lúc gỡ).
 */
function Rehearsal({ portrait, onDone }: { portrait: boolean; onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useMemo(() => new THREE.Scene(), []);
  // useTexture gọi gl.initTexture cho mọi ảnh cùng một lúc: đón lại, xếp vào hàng chờ
  const patient = useMemo(() => Object.create(gl, { initTexture: { value: (t: THREE.Texture) => void uploadAll(gl, [t]) } }) as THREE.WebGLRenderer, [gl]);
  useEffect(() => {
    new Image().src = assetUrl(portrait ? ROOM_STILL.doc : ROOM_STILL.ngang);
    const copy = scene.clone();
    const meshes: THREE.Mesh[] = [];
    copy.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.material) return;
      m.material = (m.material as THREE.Material).clone();
      m.geometry = m.geometry.clone();
      meshes.push(m);
    });
    // card đồ họa chỉ làm nốt shader ở lần vẽ đầu tiên: vẽ thử từng mảng vào bộ đệm 1×1, sau khi ảnh đã lên hết
    void compile(gl, copy, camera).then(() => {
      meshes.forEach((m) => {
        if ((m.material as THREE.MeshBasicMaterial).map instanceof THREE.CanvasTexture) return;
        m.visible = true;
        m.frustumCulled = false;
        waiting.set(m, () => intoBuffer(gl, () => gl.render(m, camera)));
      });
      rehearseCards(gl, (job) => waiting.set({}, job));
    });
    onDone();
  }, [gl, camera, scene, portrait, onDone]);
  return createPortal(<InteriorScene portrait={portrait} />, scene, { gl: patient });
}

/** Chuẩn bị cảnh trong nhà khi máy rảnh lúc khách ở bìa rừng, hoặc ngay khi khách tới cửa. */
export function WarmHouse({ portrait, eager }: { portrait: boolean; eager: boolean }) {
  const [idle, setIdle] = useState(false);
  const [, setDone] = useState(false);
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(() => setIdle(true), 1800);
    return () => clearTimeout(timer);
  }, []);
  const onDone = useMemo(
    () => () => {
      warmed.add(portrait);
      setDone(true);
    },
    [portrait],
  );
  if (!(idle || eager) || warmed.has(portrait)) return null;
  return (
    <Suspense fallback={null}>
      <Rehearsal key={String(portrait)} portrait={portrait} onDone={onDone} />
    </Suspense>
  );
}
