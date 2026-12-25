"use client";
import { useSyncExternalStore } from "react";

/** Màn chật: điện thoại rất thấp, hoặc chữ phóng to (em theo cỡ chữ trình duyệt). Sổ mở ra phủ cả hộp thoại, cùng luật "Màn chật" trong globals.css. */
export const TIGHT = "(orientation: portrait) and (max-height: 37.5em)";

/** Theo dõi một media query; phía server luôn trả false. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
