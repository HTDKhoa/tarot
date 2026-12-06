import Link from "next/link";
import { PageShell } from "@/components/ui/PageShell";

export const metadata = { title: "Không tìm thấy trang · Ngôi Nhà Trong Rừng" };

export default function NotFound() {
  return (
    <PageShell
      title="Lối mòn này không có đèn"
      lead="Trang cậu tìm không còn ở đây, hoặc địa chỉ đã gõ nhầm."
    >
      <div className="prose-dark">
        <p>Quay lại bìa rừng để vào ngôi nhà của Nguyệt, hoặc ghé xem đủ 78 lá bài trong bộ bài.</p>
      </div>
      <div className="page-actions">
        <Link href="/" className="btn-pixel btn-gold">
          Về bìa rừng
        </Link>
        <Link href="/la-bai" className="btn-pixel">
          Xem bộ bài 78 lá
        </Link>
      </div>
    </PageShell>
  );
}
