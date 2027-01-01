import { notFound } from "next/navigation";
import { JournalSignIn } from "@/components/journal/JournalSignIn";
import { PageShell } from "@/components/ui/PageShell";
import { formatVnd } from "@/lib/plans";
import { devUnlimited } from "@/lib/readings";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Số liệu · Ngôi Nhà Bên Gốc Liễu", robots: { index: false } };

interface Row {
  span: string;
  accounts: number;
  readers: number;
  readings: number;
  tea: number;
}

const DAYS = 14;
const TOTALS: Record<string, string> = { "7": "7 ngày qua", "30": "30 ngày qua", all: "Từ đầu" };
/** 2027-01-02 → 02/01 */
const day = (span: string) => span.slice(5).split("-").reverse().join("/");

/** Trang riêng của chủ web (email trong DEV_UNLIMITED_EMAILS). Người khác đăng nhập vào thì thấy như trang không có. */
export default async function StatsPage() {
  const { supabase, user } = await getUser();
  if (!supabase) notFound();
  if (!user) {
    return (
      <PageShell title="Số liệu" lead="Trang này cần đăng nhập.">
        <JournalSignIn next="/so-lieu" label="Đăng nhập bằng Google" />
      </PageShell>
    );
  }
  if (!devUnlimited(user.email)) notFound();

  const { data, error } = await createAdminClient().rpc("site_stats", { p_skip: user.id, p_days: DAYS });
  if (error) {
    console.error("[số liệu]", error.message);
    return (
      <PageShell title="Số liệu">
        <p>Chưa đọc được số liệu. Bạn kiểm lại xem đã chạy tệp 0007_stats.sql trên Supabase chưa.</p>
      </PageShell>
    );
  }
  const rows = data as Row[];
  return (
    <PageShell title="Số liệu" lead="Không tính tài khoản của bạn. Số bài chỉ gồm những bài đã trải xong, ngày tính theo giờ Việt Nam.">
      <Table caption="Tổng cộng" rows={[{ ...rows[0], span: "Hôm nay" }, ...rows.slice(DAYS).map((r) => ({ ...r, span: TOTALS[r.span] }))]} />
      <Table caption={`${DAYS} ngày gần đây`} rows={rows.slice(0, DAYS).map((r) => ({ ...r, span: day(r.span) }))} />
    </PageShell>
  );
}

function Table({ caption, rows }: { caption: string; rows: Row[] }) {
  return (
    <table className="stats">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <td />
          <th scope="col">Khách mới</th>
          <th scope="col">Người trải</th>
          <th scope="col">Số bài</th>
          <th scope="col">Tiền trà</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.span}>
            <th scope="row">{r.span}</th>
            <td>{r.accounts}</td>
            <td>{r.readers}</td>
            <td>{r.readings}</td>
            <td>{formatVnd(r.tea)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
