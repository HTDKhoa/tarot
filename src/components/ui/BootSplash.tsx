"use client";
import { useEffect, useState } from "react";
import { useScene } from "@/lib/store";
import { Owl } from "./Owl";

/** Màn chờ lúc mở trang: Bấc thở, chớp mắt cho tới khi bìa rừng thấy được và bấm được (ảnh tĩnh ForestStill, hoặc cảnh 3D nếu tới trước), rồi mờ đi. */
export function BootSplash() {
  const loaded = useScene((s) => s.loaded || (s.still && s.stage === "forest"));
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    // gỡ hẳn sau khi đã mờ xong (0.6s)
    const t = window.setTimeout(() => setGone(true), 700);
    return () => window.clearTimeout(t);
  }, [loaded]);
  if (gone) return null;
  return (
    <div className={`boot${loaded ? " is-done" : ""}`} role="status">
      <Owl />
      <p className="boot-line">Đợi một chút nhé…</p>
    </div>
  );
}
