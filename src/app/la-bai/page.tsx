import { PageShell } from "@/components/ui/PageShell";
import { DeckIndex } from "@/components/ui/DeckIndex";
import { allCards, toPublic } from "@/lib/tarot/cards";

export const metadata = {
  title: "Ý nghĩa 78 lá bài tarot · Ngôi Nhà Bên Gốc Liễu",
  description: "Cả bộ 78 lá tarot: tranh vẽ tay và ý nghĩa từng lá, xuôi và ngược, theo tình cảm, công việc, tài chính và bản thân.",
};

export default function DeckPage() {
  const cards = allCards().map((c) => toPublic(c));
  return (
    <PageShell title="Bộ bài" lead="Đủ 78 lá trong bộ bài của Nguyệt. Chạm vào một lá để xem tranh và ý nghĩa, xuôi lẫn ngược.">
      <DeckIndex cards={cards} />
    </PageShell>
  );
}
