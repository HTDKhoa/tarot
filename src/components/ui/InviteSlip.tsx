"use client";
import { useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { INVITE_MAX, type PlanStatus } from "@/lib/plans";
import { Owl } from "./Owl";

const SHARE_TEXT = "Mình mới trải bài tarot ở đây, bạn vào thử xem. Lần đầu miễn phí.";

/** Bảng mời bạn, cùng khung lá bài với bảng tiền trà (TeaSlip). `fresh`: vừa có người bạn trải xong bài đầu. */
export function InviteSlip({ status, fresh, onClose }: { status: PlanStatus; fresh: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [canShare] = useState(() => typeof navigator.share === "function");
  const full = status.earned >= INVITE_MAX;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    title.current?.focus({ preventScroll: true });
    let gone = false;
    fetch("/api/invite", { method: "POST" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { code: string }) => !gone && setLink(`${location.origin}/?moi=${j.code}`))
      .catch(() => !gone && setNote("Chưa lấy được link. Cậu thử lại sau nhé."));
    return () => {
      gone = true;
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Đã chép link. Cậu dán vào tin nhắn rồi gửi nhé.");
    } catch {
      // trình duyệt trong app có khi không cho chép: bôi đen sẵn để khách tự chép
      field.current?.select();
      setNote("Cậu nhấn giữ vào link rồi chọn Sao chép nhé.");
    }
  };
  // khách đóng bảng chia sẻ của máy thì thôi
  const share = () => navigator.share({ text: SHARE_TEXT, url: link }).catch(() => {});

  return (
    <dialog ref={dialog} className="tea-slip" aria-labelledby="invite-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
      <div className="tea-slip-body invite-body">
        <h2 ref={title} id="invite-title" className="tea-title" tabIndex={-1}>
          {fresh ? "Cậu có thêm một lượt" : "Mời bạn bè"}
        </h2>
        <div className="tea-owl">
          <Owl />
        </div>
        {/* mỗi lá ngửa lưng là một lượt đã được tặng */}
        <div className="invite-cards" role="img" aria-label={`Đã nhận ${status.earned} trên ${INVITE_MAX} lượt tặng`}>
          {Array.from({ length: INVITE_MAX }, (_, i) => (
            <span key={i} className={i < status.earned ? "is-got" : ""}>
              <img src={assetUrl("/assets/cards/card_back.png")} alt="" />
            </span>
          ))}
        </div>
        <p className="tea-line">
          {fresh
            ? "Có người cậu mời vừa trải bài lần đầu. Ta tặng cậu một lượt trải bài, lúc nào muốn hỏi thì dùng nhé."
            : full
              ? "Cậu nhận đủ ba lượt rồi. Cậu vẫn gửi link cho bạn bè được, chỉ là không có thêm lượt nữa."
              : "Cậu gửi link này cho bạn bè nhé. Cứ một người mới vào và trải xong bài đầu tiên, ta tặng cậu một lượt trải bài, tối đa ba lượt."}
        </p>
        <p className="tea-wait">
          {status.gifts > 0 && `Cậu còn ${status.gifts} lượt chưa dùng. `}
          Lượt tặng dùng để trải một hoặc ba lá, được hỏi thêm một câu.
        </p>
        {(link || !note) && <input ref={field} className="invite-link" readOnly value={link || "Đang lấy link…"} aria-label="Link mời của cậu" onFocus={(e) => e.target.select()} />}
        <p className="tea-wait" role="status">{note}</p>
        <div className="tea-actions">
          {canShare && (
            <button type="button" className="btn-pixel btn-gold btn-block" onClick={share} disabled={!link}>
              Gửi cho bạn bè
            </button>
          )}
          <button type="button" className={`btn-pixel btn-block ${canShare ? "" : "btn-gold"}`} onClick={copy} disabled={!link}>
            Sao chép link
          </button>
          <button type="button" className="btn-pixel btn-ghost btn-block" onClick={() => dialog.current?.close()}>
            Đóng
          </button>
        </div>
      </div>
    </dialog>
  );
}
