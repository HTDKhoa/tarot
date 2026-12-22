"use client";
import { createRoot, events, extend, type ReconcilerRoot, type RenderProps } from "@react-three/fiber";
import { Component, useInsertionEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
} from "three";

/*
 * Thay cho <Canvas> của @react-three/fiber: Canvas đăng ký CẢ thư viện three (`extend(THREE)`) nên không phần nào bị
 * cắt lúc build, thừa ~50 KB nén mà cảnh không dùng. Ở đây chỉ đăng ký các lớp có thẻ JSX trong cảnh.
 * Thêm thẻ three mới vào cảnh (ví dụ <spotLight>) thì thêm lớp vào danh sách này, không thì R3F báo lỗi
 * "is not part of the THREE namespace" và cảnh lui về ảnh tĩnh.
 */
extend({
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
});

/** Lỗi trong cây của cảnh không tự nổi lên cây React của trang; bắt ở đây rồi ném lại để SceneBoundary đổi sang ảnh tĩnh. */
class Catch extends Component<{ onError: (e: Error) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = Pick<RenderProps<HTMLCanvasElement>, "gl" | "camera" | "flat" | "frameloop" | "dpr"> & { className?: string; children: ReactNode };

export function SceneCanvas({ className, children, ...config }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null);
  const [size, setSize] = useState<{ width: number; height: number; top: number; left: number } | null>(null);
  const [error, setError] = useState<Error | null>(null);
  if (error) throw error;
  const tree = <Catch onError={setError}>{children}</Catch>;

  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const { width, height, top, left } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setSize({ width, height, top, left });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // như Canvas: dọn ở insertion effect, vì StrictMode chạy lại layout effect mà canvas thì vẫn là canvas cũ
  useInsertionEffect(
    () => () => {
      root.current?.unmount();
      root.current = null;
    },
    [],
  );

  useLayoutEffect(() => {
    if (!size) return;
    root.current ??= createRoot(canvas.current!);
    // tạo WebGL hỏng thì render() ngay dưới ném đúng lỗi này lên SceneBoundary, ở đây chỉ để promise khỏi báo lỗi lần nữa
    root.current.configure({ ...config, size, events, onCreated: (state) => state.events.connect?.(box.current!) }).catch(() => {});
    root.current.render(tree);
  });

  return (
    <div ref={box} className={className} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <canvas ref={canvas} style={{ display: "block" }} />
    </div>
  );
}
