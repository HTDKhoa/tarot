import Link from "next/link";
import { PageShell } from "@/components/ui/PageShell";
import { getUser } from "@/lib/supabase/server";
import { JournalIndex } from "@/components/journal/JournalIndex";
import { DeleteButton } from "@/components/ui/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nhật ký · Ngôi Nhà Trong Rừng" };

export default async function JournalPage() {
  const { supabase, user } = await getUser();
  if (!supabase) {
    return (
      <PageShell title="Nhật ký" lead="Sổ của Bấc chưa mở lúc này, nên những lần cậu ghé chưa được ghi lại.">
        <Link className="btn-pixel btn-gold" href="/?vao=1">Vào nhà</Link>
      </PageShell>
    );
  }
  if (!user) {
    return (
      <PageShell title="Nhật ký" lead="Cậu cần đăng nhập để xem những lần đã ghé.">
        <Link className="btn-pixel btn-gold" href="/?vao=1">Vào nhà</Link>
      </PageShell>
    );
  }
  const { data: readings } = await supabase
    .from("readings")
    .select("id, question, spread, happened, created_at, reading_cards(position, card_id, reversed, clarifier)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <PageShell title="Nhật ký" lead="Những lần cậu đã ngồi ở bàn này. Bấc giữ cuốn sổ cẩn thận lắm.">
      <JournalIndex rows={readings ?? []} />
      <section className="prose-dark journal-data">
        <h2>Dữ liệu của cậu</h2>
        <p>
          Cậu có thể xóa toàn bộ nhật ký, ghi chú và hồ sơ bất kỳ lúc nào. Lịch sử thanh toán được giữ lại theo yêu cầu kế toán; gói đang dùng và số lượt đã dùng trong tháng không đổi.
        </p>
        <DeleteButton
          label="Xóa toàn bộ dữ liệu của tôi"
          warning="Mọi phiên trải bài, lời của Nguyệt, ghi chú và hồ sơ của cậu sẽ bị xóa hẳn, không lấy lại được."
          endpoint="/api/me"
          redirectTo="/nhat-ky"
        />
      </section>
    </PageShell>
  );
}
