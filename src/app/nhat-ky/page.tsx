import { PageLink } from "@/components/ui/PageLink";
import { PageShell } from "@/components/ui/PageShell";
import { getUser } from "@/lib/supabase/server";
import { JournalIndex } from "@/components/journal/JournalIndex";
import { JournalSignIn } from "@/components/journal/JournalSignIn";
import { DeleteButton } from "@/components/ui/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nhật ký · Ngôi Nhà Bên Gốc Liễu", robots: { index: false } };

export default async function JournalPage() {
  const { supabase, user } = await getUser();
  if (!supabase) {
    return (
      <PageShell title="Nhật ký" lead="Lúc này nhật ký chưa mở, nên những lần cậu xem bài chưa được lưu lại.">
        <PageLink className="btn-pixel btn-gold" href="/?vao=1">Xem bài</PageLink>
      </PageShell>
    );
  }
  if (!user) {
    return (
      <PageShell title="Nhật ký" lead="Cậu ghi tên (đăng nhập) để xem lại những lần trước nhé.">
        <div className="page-actions">
          <JournalSignIn next="/nhat-ky" />
          <PageLink className="btn-pixel btn-ghost" href="/?vao=1">Vào phòng Nguyệt</PageLink>
        </div>
      </PageShell>
    );
  }
  const { data: readings } = await supabase
    .from("readings")
    .select("id, question, spread, happened, created_at, reading_cards(position, card_id, reversed, clarifier)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <PageShell title="Nhật ký" lead="Những lần cậu đã xem bài với Nguyệt. Bấc giữ sổ cẩn thận lắm.">
      <JournalIndex rows={readings ?? []} />
      <section className="prose-dark journal-data">
        <h2>Dữ liệu của cậu</h2>
        <p>
          Cậu có thể xóa toàn bộ nhật ký, ghi chú và hồ sơ bất kỳ lúc nào. Lịch sử thanh toán được giữ lại theo yêu cầu kế toán; tiền trà còn lại và lịch sử tiền trà không đổi.
        </p>
        <DeleteButton
          label="Xóa toàn bộ dữ liệu của tôi"
          warning="Mọi lần trải bài, lời của Nguyệt, ghi chú và hồ sơ của cậu sẽ bị xóa hẳn, không lấy lại được."
          endpoint="/api/me"
          redirectTo="/nhat-ky"
        />
      </section>
    </PageShell>
  );
}
