"use client";
import { useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { INVITE_MAX, type PlanStatus } from "@/lib/plans";
import { Owl } from "./Owl";

const SHARE_TEXT = "Vào đây trải bài tarot với Nguyệt thử xem, lần đầu không mất tiền.";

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
      .catch(() => !gone && setNote("Ta chưa lấy được link, cậu mở lại sau nhé."));
    return () => {
      gone = true;
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNote("Chép rồi, cậu dán vào chỗ nhắn tin là gửi được.");
    } catch {
      // trình duyệt trong app có khi không cho chép: bôi đen sẵn để khách tự chép
      field.current?.select();
      setNote("Cậu nhấn giữ vào link để chép nhé.");
    }
  };
  // khách đóng bảng chia sẻ của máy thì thôi
  const share = () => navigator.share({ text: SHARE_TEXT, url: link }).catch(() => {});

  return (
    <dialog ref={dialog} className="tea-slip" aria-labelledby="invite-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
      <div className="tea-slip-body invite-body">
        <h2 ref={title} id="invite-title" className="tea-title" tabIndex={-1}>
          {fresh ? "Bạn cậu tới rồi" : "Rủ bạn tới gặp ta"}
        </h2>
        <div className="tea-owl">
          <Owl />
        </div>
        {/* mỗi lá ngửa lưng là một lượt đã được tặng */}
        <div className="invite-cards" role="img" aria-label={`Đã được tặng ${status.earned} trên ${INVITE_MAX} lượt`}>
          {Array.from({ length: INVITE_MAX }, (_, i) => (
            <span key={i} className={i < status.earned ? "is-got" : ""}>
              <img src={assetUrl("/assets/cards/card_back.png")} alt="" />
            </span>
          ))}
        </div>
        <p className="tea-line">
          {fresh
            ? "Có người cậu rủ vừa trải xong bài đầu, nên ta tặng cậu một lượt trải bài. Bao giờ muốn hỏi thì cứ vào."
            : full
              ? "Ta tặng cậu đủ ba lượt rồi. Cậu vẫn rủ thêm bạn được, chỉ là ta không tặng thêm lượt nữa."
              : "Cậu gửi link này cho bạn. Mỗi người mới ghi tên rồi trải xong bài đầu, ta tặng cậu một lượt trải bài, nhiều nhất là ba lượt."}
        </p>
        <p className="tea-wait">
          {status.gifts > 0 && `Cậu còn ${status.gifts} lượt chưa dùng. `}
          Mỗi lượt trải được một lá hoặc ba lá, chưa có phần hỏi thêm.
        </p>
        {(link || !note) && <input ref={field} className="invite-link" readOnly value={link || "Đợi ta một chút…"} aria-label="Link mời của cậu" onFocus={(e) => e.target.select()} />}
        <p className="tea-wait" role="status">{note}</p>
        <div className="tea-actions">
          {canShare && (
            <button type="button" className="btn-pixel btn-gold btn-block" onClick={share} disabled={!link}>
              Gửi cho bạn
            </button>
          )}
          <button type="button" className={`btn-pixel btn-block ${canShare ? "" : "btn-gold"}`} onClick={copy} disabled={!link}>
            Chép link
          </button>
          <button type="button" className="btn-pixel btn-ghost btn-block" onClick={() => dialog.current?.close()}>
            Để sau
          </button>
        </div>
      </div>
    </dialog>
  );
}
