import { PageLink } from "@/components/ui/PageLink";
import { PageShell } from "@/components/ui/PageShell";

export const metadata = { title: "Không tìm thấy trang · Ngôi Nhà Bên Gốc Liễu" };

export default function NotFound() {
  return (
    <PageShell
      title="Không có trang này"
      lead="Có thể trang đã được gỡ, hoặc địa chỉ bị gõ nhầm."
    >
      <div className="prose-dark">
        <p>Cậu về trang chủ để xem bài với Nguyệt, hoặc xem đủ 78 lá trong bộ bài nhé.</p>
      </div>
      <div className="page-actions">
        <PageLink href="/" className="btn-pixel btn-gold">
          Về trang chủ
        </PageLink>
        <PageLink href="/la-bai" className="btn-pixel">
          Xem bộ bài 78 lá
        </PageLink>
      </div>
    </PageShell>
  );
}
