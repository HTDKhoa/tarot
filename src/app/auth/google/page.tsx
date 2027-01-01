import { PageShell } from "@/components/ui/PageShell";
import { GoogleReturn } from "./GoogleReturn";

export const metadata = { title: "Ghi tên · Ngôi Nhà Bên Gốc Liễu", robots: { index: false } };

/** Google đưa khách về đây sau khi chọn tài khoản; chỉ hiện trong chớp mắt rồi sang trang khách đang mở dở. */
export default function GoogleReturnPage() {
  return (
    <PageShell title="Ghi tên" lead="Đợi chút nhé, ta đang ghi tên cậu…">
      <GoogleReturn />
    </PageShell>
  );
}
