"use client";
import { memo, useEffect } from "react";
import { sceneStore } from "@/lib/store";

/**
 * Ô khách gõ chữ (có `rows` thì là ô nhiều dòng).
 *
 * Bàn phím Telex/VNI trên điện thoại ghép dấu bằng cách xóa rồi gõ lại chữ vừa gõ, dựa vào những gì nó đang thấy trong ô.
 * Trang mà động vào ô giữa hai phím, hay trả lời chậm vì đang bận vẽ cảnh 3D, là chữ bị loạn. Nên ở đây: không ghi ngược
 * giá trị, không dựng lại ô khi trang vẽ lại (memo, mọi prop phải giữ nguyên giữa các lần vẽ), không tự sửa chính tả,
 * không đặt maxLength (nó cắt ngang chữ đang ghép; nơi dùng tự báo khi dài quá), và cảnh 3D vẽ thưa đi trong lúc gõ.
 */
export const TypeBox = memo(function TypeBox({
  initial = "",
  rows,
  onText,
  ref,
  type = "text",
  enterKeyHint,
  autoCapitalize = "sentences",
  ...rest
}: {
  initial?: string;
  rows?: number;
  onText: (text: string) => void;
  ref?: React.RefObject<(HTMLTextAreaElement & HTMLInputElement) | null>;
  type?: "text" | "search";
  enterKeyHint?: "send";
  autoCapitalize?: "sentences" | "none";
  id?: string;
  className?: string;
  placeholder?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}) {
  useEffect(() => () => sceneStore.set({ typing: false }), []);
  const common = {
    ...rest,
    ref,
    defaultValue: initial,
    autoCapitalize,
    autoCorrect: "off",
    autoComplete: "off",
    spellCheck: false,
    onInput: (e: React.FormEvent<HTMLTextAreaElement | HTMLInputElement>) => onText(e.currentTarget.value),
    onFocus: () => sceneStore.set({ typing: true }),
    onBlur: () => sceneStore.set({ typing: false }),
  };
  return rows ? <textarea {...common} rows={rows} /> : <input {...common} type={type} enterKeyHint={enterKeyHint} />;
});
