"use client";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const HAPPENED = [
  [true, "Rồi"],
  [false, "Chưa"],
  [null, "Chưa biết"],
] as const;

/**
 * Lề sổ của khách: dòng kẻ mực để ghi thêm về đêm ấy, và câu "điều đó đã xảy ra chưa" đánh bằng con dấu.
 * Ghi chú lưu khi rời ô viết; con dấu lưu ngay khi bấm.
 */
export function NoteEditor({ id, note, happened }: { id: string; note: string; happened: boolean | null }) {
  const [text, setText] = useState(note);
  const [h, setH] = useState<boolean | null>(happened);
  const [saved, setSaved] = useState<"ok" | "fail" | null>(null);
  const last = useRef(note);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = async (patch: { note?: string; happened?: boolean | null }) => {
    const supabase = createClient();
    const { error } = supabase ? await supabase.from("readings").update(patch).eq("id", id) : { error: true };
    if (!error && patch.note !== undefined) last.current = patch.note;
    setSaved(error ? "fail" : "ok");
    clearTimeout(timer.current);
    // lỗi thì để nguyên cho khách đọc; lưu được thì báo một lúc rồi thôi
    if (!error) timer.current = setTimeout(() => setSaved(null), 2200);
  };

  return (
    <section className="journal-note" aria-labelledby="ghi-chu">
      <h3 id="ghi-chu">Cậu ghi thêm</h3>
      <textarea
        className="journal-note-text"
        aria-labelledby="ghi-chu"
        value={text}
        maxLength={2000}
        placeholder="Điều cậu muốn nhớ về đêm này…"
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== last.current && save({ note: text })}
        rows={4}
      />
      <div className="journal-happened">
        <span id="da-xay-ra">Điều đó đã xảy ra chưa?</span>
        <span role="radiogroup" aria-labelledby="da-xay-ra" className="journal-stamps">
          {HAPPENED.map(([v, label]) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={h === v}
              className={`journal-choice ${h === v ? "is-on" : ""}`}
              onClick={() => {
                setH(v);
                save({ happened: v });
              }}
            >
              {label}
            </button>
          ))}
        </span>
      </div>
      <p className={`journal-saved ${saved === "fail" ? "is-fail" : ""}`} role="status">
        {saved === "ok" ? "Bấc đã chép vào sổ." : saved === "fail" ? "Chưa chép được. Cậu thử lại nhé." : ""}
      </p>
    </section>
  );
}
