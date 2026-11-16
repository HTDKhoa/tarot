import { notFound } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { JournalEntry } from "@/components/journal/JournalEntry";

export default async function JournalEntryPage({ params }: PageProps<"/nhat-ky/[id]">) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!supabase || !user) notFound();
  const { data: r } = await supabase
    .from("readings")
    .select("id, question, spread, summary, advice, note, happened, created_at, reading_cards(position, card_id, reversed, clarifier), messages(id, role, tag, text)")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();
  return <JournalEntry r={r} />;
}
