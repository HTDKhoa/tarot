import { PageLink } from "@/components/ui/PageLink";
import { PageShell } from "@/components/ui/PageShell";
import { PaymentStatus } from "./PaymentStatus";

export const metadata = { title: "Thanh toán · Ngôi Nhà Bên Gốc Liễu" };

/** Trang khách quay về sau payOS: đã hủy, hoặc chờ tiền về (tiêu đề không cảm ơn khi tiền chưa về). */
export default async function PaymentReturn({ searchParams }: PageProps<"/thanh-toan">) {
  const sp = await searchParams;
  const order = typeof sp.order === "string" ? sp.order : "";
  const cancelled = sp.huy === "1";
  return (
    <PageShell title={cancelled ? "Đã hủy đơn" : "Thanh toán gói"}>
      {cancelled ? (
        <>
          <p>Đơn này đã hủy, cậu không cần làm gì thêm. Khi nào muốn mua lại thì chọn gói lần nữa nhé.</p>
          <p className="page-actions">
            <PageLink className="btn-pixel" href="/goi">Xem các gói</PageLink>
          </p>
        </>
      ) : order ? (
        <PaymentStatus order={order} />
      ) : (
        // mở thẳng trang này, không đi từ payOS về: không có mã đơn để tra
        <>
          <p>Trang này báo tiền về sau khi cậu thanh toán, mà ta không thấy mã đơn nào đi kèm. Gói cậu đang dùng xem ở trang Gói nhé.</p>
          <p className="page-actions">
            <PageLink className="btn-pixel" href="/goi">Xem các gói</PageLink>
          </p>
        </>
      )}
      <p className="page-actions">
        <PageLink className="btn-pixel btn-gold" href="/?vao=1">Xem bài</PageLink>
      </p>
    </PageShell>
  );
}
