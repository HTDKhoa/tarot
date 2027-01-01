import { PageLink } from "@/components/ui/PageLink";
import { PageShell } from "@/components/ui/PageShell";
import { PaymentStatus } from "./PaymentStatus";

export const metadata = { title: "Thanh toán · Ngôi Nhà Bên Gốc Liễu", robots: { index: false } };

/** Trang khách quay về sau payOS: đã hủy, hoặc chờ tiền về (tiêu đề không cảm ơn khi tiền chưa về). */
export default async function PaymentReturn({ searchParams }: PageProps<"/thanh-toan">) {
  const sp = await searchParams;
  const order = typeof sp.order === "string" ? sp.order : "";
  const cancelled = sp.huy === "1";
  return (
    <PageShell title={cancelled ? "Đã hủy đơn" : "Tiền trà"}>
      {cancelled ? (
        <>
          <p>Đơn này đã hủy, cậu không cần làm gì thêm. Khi nào muốn gửi tiền trà thì cậu chọn lại nhé.</p>
          <p className="page-actions">
            <PageLink className="btn-pixel" href="/goi">Về trang Tiền trà</PageLink>
          </p>
        </>
      ) : order ? (
        <PaymentStatus order={order} />
      ) : (
        // mở thẳng trang này, không đi từ payOS về: không có mã đơn để tra
        <>
          <p>Trang này báo tiền về sau khi cậu thanh toán, mà ta không thấy mã đơn nào đi kèm. Tiền trà còn bao nhiêu thì cậu xem ở trang Tiền trà nhé.</p>
          <p className="page-actions">
            <PageLink className="btn-pixel" href="/goi">Về trang Tiền trà</PageLink>
          </p>
        </>
      )}
      <p className="page-actions">
        <PageLink className="btn-pixel btn-gold" href="/?vao=1">Xem bài</PageLink>
      </p>
    </PageShell>
  );
}
