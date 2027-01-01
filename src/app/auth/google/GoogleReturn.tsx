"use client";
import { useEffect, useRef } from "react";
import { finishGoogle } from "@/lib/googleAuth";

export function GoogleReturn() {
  const started = useRef(false);
  useEffect(() => {
    // token chỉ dùng được một lần; chế độ dev chạy effect hai lượt
    if (started.current) return;
    started.current = true;
    finishGoogle().then(
      (to) => location.replace(to),
      () => location.replace("/?loi=dang-nhap"),
    );
  }, []);
  return null;
}
