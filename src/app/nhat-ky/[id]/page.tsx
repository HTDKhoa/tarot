import { notFound } from "next/navigation";
import { PageLink } from "@/components/ui/PageLink";
import { PageShell } from "@/components/ui/PageShell";
import { getUser } from "@/lib/supabase/server";
import { JournalEntry } from "@/components/journal/JournalEntry";
import { JournalSignIn } from "@/components/journal/JournalSignIn";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nhật ký · Ngôi Nhà Bên Gốc Liễu", robots: { index: false } };

export default async function JournalEntryPage({ params }: PageProps<"/nhat-ky/[id]">) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!supabase) {
    return (
      <PageShell title="Nhật ký" lead="Lúc này nhật ký chưa mở, nên chưa xem lại được trang cũ.">
        <PageLink className="btn-pixel btn-gold" href="/?vao=1">Vào phòng Nguyệt</PageLink>
      </PageShell>
    );
  }
  if (!user) {
    return (
      <PageShell title="Nhật ký" lead="Phiên đăng nhập đã hết hoặc cậu chưa ghi tên. Ghi tên lại để mở đúng trang nhật ký này nhé.">
        <div className="page-actions">
          <JournalSignIn next={`/nhat-ky/${encodeURIComponent(id)}`} />
          <PageLink className="btn-pixel btn-ghost" href="/nhat-ky">Về nhật ký</PageLink>
        </div>
      </PageShell>
    );
  }
  const { data: r } = await supabase
    .from("readings")
    .select("id, question, spread, summary, advice, note, happened, created_at, reading_cards(position, card_id, reversed, clarifier), messages(id, role, tag, text)")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();
  return <JournalEntry r={r} />;
}
