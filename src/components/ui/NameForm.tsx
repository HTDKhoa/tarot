"use client";
import { useEffect, useRef, useState } from "react";
import { NAME_MAX, cleanName } from "@/lib/callName";
import { TypeBox } from "./TypeBox";

/**
 * Nguyệt hỏi khách muốn được gọi là gì: ngay lần đầu vào nhà, và khi khách bấm "Đổi tên gọi".
 * Vẫn là lượt nói của nàng, nên câu hỏi đứng trên ô gõ như ở ReplyForm. Enter gửi.
 */
export function NameForm({
  prompt,
  initial,
  busy,
  onSave,
  onCancel,
}: {
  prompt: string;
  /** tên đang dùng, hay tên từ tài khoản Google ở lần hỏi đầu */
  initial: string;
  busy: boolean;
  /** chuỗi rỗng: cứ gọi "cậu" */
  onSave: (name: string) => void;
  /** chỉ có khi đổi tên; lần hỏi đầu thì khách chọn một trong hai nút */
  onCancel?: () => void;
}) {
  const [text, setText] = useState(initial);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const name = cleanName(text);
  const tooLong = name.length > NAME_MAX;
  // như ReplyForm: cảm ứng không tự bật bàn phím ảo; tên điền sẵn được bôi đen để gõ đè luôn
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.select();
    else formRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <form
      ref={formRef}
      tabIndex={-1}
      className="dialogue pixel-frame reply-form"
      aria-labelledby="ten-loi"
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.nativeEvent.isComposing) onCancel?.();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (name && !tooLong && !busy) onSave(name);
      }}
    >
      <div className="dialogue-name" aria-hidden>
        Nguyệt
      </div>
      <p id="ten-loi" className="reply-prompt">
        {prompt}
      </p>
      <TypeBox
        ref={inputRef}
        initial={initial}
        onText={setText}
        enterKeyHint="send"
        placeholder="Tên hay biệt danh đều được"
        aria-labelledby="ten-loi"
        aria-describedby="ten-goi-y"
      />
      <div className="dialogue-actions">
        <button className="btn-pixel btn-gold" type="submit" disabled={!name || tooLong || busy}>
          {busy ? "Đợi chút nhé…" : "Gọi vậy nhé"}
        </button>
        <button className="btn-pixel btn-ghost" type="button" disabled={busy} onClick={() => onSave("")}>
          Cứ gọi “cậu”
        </button>
        {onCancel && (
          <button className="btn-pixel btn-ghost" type="button" disabled={busy} onClick={onCancel} aria-keyshortcuts="Escape">
            Thôi
          </button>
        )}
        <span id="ten-goi-y" className="hint">
          {tooLong ? "Tên dài quá, cậu rút gọn lại nhé" : "Đổi lại lúc nào cũng được"}
        </span>
      </div>
    </form>
  );
}
