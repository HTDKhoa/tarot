"use client";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { PageLink } from "@/components/ui/PageLink";
import { assetUrl } from "@/lib/assets";
import { formatVnd } from "@/lib/plans";
import { qrMatrix } from "@/lib/qr";

/** Đơn vừa tạo, đủ để khách trả ngay tại trang (api/payments/create). */
export interface TeaOrder {
  orderCode: number;
  amount: number;
  qrCode: string;
  /** để nhập tay khi không quét được; null khi không biết tên ngân hàng */
  bank: string | null;
  accountNumber: string;
  accountName: string;
  description: string;
}

type Status = "waiting" | "paid" | "slow" | "login";

/** Báo cho phần số dư đầu trang (WalletNow) biết tiền vừa về. */
export const TEA_PAID = "nguyet:tien-tra";
const EVERY = 3000;
/** hỏi trong chừng 10 phút rồi thôi, để trang bỏ quên không gọi máy chủ mãi */
const TRIES = 200;
/** viền trống quanh mã, tính bằng ô: chuẩn QR đòi 4 */
const QUIET = 4;

/** Vẽ mã ra ảnh PNG: khách nhấn giữ hay bấm nút là lưu được, rồi chọn ảnh ấy trong app ngân hàng. */
function drawQr(text: string) {
  const m = qrMatrix(text);
  const n = m.length + QUIET * 2;
  const px = 12;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n * px;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff4d6";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = "#160c1c";
  m.forEach((row, y) => row.forEach((on, x) => on && g.fillRect((x + QUIET) * px, (y + QUIET) * px, px, px)));
  // mỗi ô mã chiếm số điểm nguyên trên màn, để các ô đều nhau và sắc cạnh
  const size = Math.max(3, Math.floor(Math.min(300, window.innerWidth - 84) / n)) * n;
  return { src: canvas.toDataURL("image/png"), size };
}

/** Điện thoại: mở bảng chia sẻ của máy để lưu thẳng vào thư viện ảnh, nơi app ngân hàng chọn mã. Không có thì tải tệp như thường. */
function saveQr(e: MouseEvent<HTMLAnchorElement>) {
  if (!matchMedia("(pointer: coarse)").matches) return;
  const { href, download } = e.currentTarget;
  const bytes = Uint8Array.from(atob(href.split(",")[1]), (c) => c.charCodeAt(0));
  const files = [new File([bytes], download, { type: "image/png" })];
  if (!navigator.canShare?.({ files })) return;
  e.preventDefault();
  // khách đóng bảng chia sẻ thì thôi
  navigator.share({ files }).catch(() => {});
}

/** Tờ giấy tiền trà: mã quét đặt trên khăn bàn của Nguyệt, ngay tại trang. Chén trà bốc khói trong lúc đợi tiền về. */
export function TeaSlip({ order, onClose }: { order: TeaOrder; onClose: (paid: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [qr] = useState(() => drawQr(order.qrCode));
  const [status, setStatus] = useState<Status>("waiting");

  const watch = useCallback(() => {
    clearTimeout(timer.current);
    let tries = 0;
    const ask = async () => {
      const s = await fetch(`/api/payments/status?order=${order.orderCode}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => j.status as string)
        // mạng chập chờn: coi như chưa có tin, hỏi lại lần sau
        .catch(() => "pending");
      if (!dialog.current?.open) return;
      if (s === "paid") {
        setStatus("paid");
        window.dispatchEvent(new Event(TEA_PAID));
        return;
      }
      if (s === "login") return setStatus("login");
      if (++tries >= TRIES) return setStatus("slow");
      clearTimeout(timer.current);
      timer.current = setTimeout(ask, EVERY);
    };
    timer.current = setTimeout(ask, EVERY);
    return ask;
  }, [order.orderCode]);

  useEffect(() => {
    if (status !== "waiting") return;
    const ask = watch();
    // khách sang app ngân hàng rồi quay lại: hỏi ngay, không đợi nhịp sau
    const back = () => {
      if (document.visibilityState !== "visible") return;
      clearTimeout(timer.current);
      void ask();
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", back);
    };
  }, [status, watch]);

  const paid = status === "paid";
  // tiêu điểm đặt ở tiêu đề: để mặc trình duyệt thì nó vào nút "Lưu mã về máy" và màn thấp bị cuộn quá mã. Tiền về
  // thì nút đang đứng mất đi, cũng đưa về tiêu đề.
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    title.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
  }, [paid]);
  return (
    <dialog
      ref={dialog}
      className="tea-slip pixel-frame"
      aria-labelledby="tea-slip-title"
      onClose={() => onClose(paid)}
      // bấm ra ngoài khung thì đóng; mở lại vẫn là đơn này
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      <div className="tea-slip-body">
        <div className={`tea-things ${paid ? "is-paid" : ""}`} aria-hidden="true">
          <img className="tea-pot" src={assetUrl("/assets/table/teapot_face.png")} width={55} height={31} alt="" />
          <span className="tea-cup">
            <i className="tea-steam" style={{ backgroundImage: `url(${assetUrl("/assets/table/steam.png")})` }} />
            <img src={assetUrl("/assets/table/cup_face.png")} width={30} height={16} alt="" />
          </span>
        </div>
        <h2 ref={title} id="tea-slip-title" className="tea-title" tabIndex={-1}>
          {paid ? "Ta nhận được rồi" : `Gửi Nguyệt ${formatVnd(order.amount)}`}
        </h2>

        {paid ? (
          <>
            <p className="tea-line" role="status">
              Cảm ơn cậu. Tiền trà của cậu vừa thêm {formatVnd(order.amount)}, có chuyện gì muốn hỏi thì vào ngồi với ta.
            </p>
            <div className="tea-actions">
              <PageLink className="btn-pixel btn-gold btn-block" href="/?vao=1">
                Vào gặp Nguyệt
              </PageLink>
              <button type="button" className="btn-pixel btn-ghost btn-block" onClick={() => dialog.current?.close()}>
                Để sau
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="tea-paper">
              <img src={qr.src} width={qr.size} height={qr.size} alt={`Mã quét để gửi ${formatVnd(order.amount)}`} />
            </div>
            <p className="tea-line for-mouse">Cậu mở app ngân hàng rồi quét mã này nhé.</p>
            <p className="tea-line for-touch">Cậu lưu mã về máy, rồi mở app ngân hàng, chọn quét từ ảnh.</p>
            <p className="tea-wait" role="status">
              {status === "waiting" && "Tiền về tới là ta biết ngay, cậu cứ thong thả."}
              {status === "slow" && "Ta chưa thấy tiền về. Nếu cậu đã chuyển thì cứ yên tâm, về tới là tự cộng vào cho cậu."}
              {status === "login" && "Cậu cần ghi tên lại thì ta mới xem được. Nếu cậu đã chuyển thì tiền vẫn tự cộng vào cho cậu."}
            </p>
            <div className="tea-actions">
              <a className="btn-pixel btn-gold btn-block tea-save" href={qr.src} download={`tien-tra-${order.amount}.png`} onClick={saveQr}>
                Lưu mã về máy
              </a>
              {status === "slow" && (
                <button type="button" className="btn-pixel btn-block" onClick={() => setStatus("waiting")}>
                  Xem lại lần nữa
                </button>
              )}
              <button type="button" className="btn-pixel btn-ghost btn-block" onClick={() => dialog.current?.close()}>
                Để sau
              </button>
            </div>
            {order.bank && (
              <details className="tea-hand">
                <summary>Không quét được thì nhập tay</summary>
                <dl>
                  <Row name="Ngân hàng" value={order.bank} />
                  <Row name="Tên" value={order.accountName} />
                  <Row name="Số tài khoản" value={order.accountNumber} copy />
                  <Row name="Số tiền" value={formatVnd(order.amount)} copy={String(order.amount)} />
                  <Row name="Lời nhắn" value={order.description} copy />
                </dl>
                <p>Cậu giữ nguyên lời nhắn nhé, có nó ta mới biết là cậu gửi.</p>
              </details>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}

/** Một dòng thông tin chuyển khoản; `copy` là chữ chép ra khi khác chữ đang hiện. */
function Row({ name, value, copy }: { name: string; value: string; copy?: boolean | string }) {
  const [done, setDone] = useState(false);
  const run = () =>
    navigator.clipboard?.writeText(typeof copy === "string" ? copy : value).then(
      () => {
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      },
      () => {},
    );
  return (
    <div>
      <dt>{name}</dt>
      <dd>
        <span>{value}</span>
        {copy && (
          <button type="button" className="tea-copy" onClick={run} aria-label={`Chép ${name.toLowerCase()}`}>
            {done ? "Đã chép" : "Chép"}
          </button>
        )}
      </dd>
    </div>
  );
}
