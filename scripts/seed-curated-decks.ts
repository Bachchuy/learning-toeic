/**
 * Offline preview: --deck=<approved-id> --user-id=<synthetic-uuid> --target=local
 * Only --apply may write, and only to an explicit local Supabase instance.
 * Never load .env.local implicitly: it can point at the production project.
 */
import { getCuratedDeckById } from "../src/data/curated-decks";
import { normalizeLemma } from "../src/core/vocab";
import { localSeedUrl, parseSeedArgs } from "./curated-seed-plan";

async function main() {
  const options = parseSeedArgs(process.argv.slice(2));
  if (!options) {
    console.error(
      "Cần chỉ rõ --deck, --user-id và --target=local. Mặc định chỉ xem trước."
    );
    process.exitCode = 1;
    return;
  }
  const deck = getCuratedDeckById(options.deckId);
  if (!deck) {
    console.error(
      "Bộ thẻ không nằm trong danh mục đã duyệt. Không ghi dữ liệu."
    );
    process.exitCode = 1;
    return;
  }
  if (!options.apply) {
    console.log(
      `Xem trước ngoại tuyến: ${deck.items.length} mục. Chưa đối chiếu trùng, không ghi dữ liệu.`
    );
    return;
  }

  const url = localSeedUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Local test configuration required");
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, redirect: "error" }),
    },
  });
  const { userId } = options;
  const { data: target, error: targetError } =
    await supabase.auth.admin.getUserById(userId);
  if (targetError || target.user?.id !== userId)
    throw new Error("Unknown test account");

  const { data: existing, error } = await supabase
    .from("notebooks")
    .select("id")
    .eq("user_id", userId)
    .eq("name", deck.title)
    .maybeSingle();
  if (error) throw new Error("Notebook lookup failed");
  let notebookId = existing?.id;
  if (!notebookId) {
    const { data, error: createError } = await supabase
      .from("notebooks")
      .insert({
        user_id: userId,
        name: deck.title,
        description: deck.description,
        color: deck.color,
        icon: deck.icon,
      })
      .select("id")
      .single();
    if (createError || !data?.id) throw new Error("Notebook creation failed");
    notebookId = data.id;
  }
  let inserted = 0;
  for (let offset = 0; offset < deck.items.length; offset += 50) {
    const rows = deck.items.slice(offset, offset + 50).map((item) => ({
      user_id: userId,
      notebook_id: notebookId,
      word: item.word.trim(),
      lemma: normalizeLemma(item.word),
      meaning: item.meaning.trim(),
      context_sentence: item.example?.trim() || "",
      part_of_speech: item.part_of_speech || "",
      phonetic: item.phonetic || "",
      context_translation: item.example_translation?.trim() || "",
      metadata: {
        topic: item.topic,
        detailed_explanation: item.explanation,
        image_url: item.image_url,
        audio_url: item.audio_url,
      },
    }));
    const { data, error: insertError } = await supabase
      .from("vocab_entries")
      .upsert(rows, { onConflict: "user_id,lemma", ignoreDuplicates: true })
      .select("id");
    if (insertError || !data) throw new Error("Batch failed");
    inserted += data.length;
  }
  console.log(`Đã nạp ${inserted} thẻ mới tại máy cục bộ.`);
}

main().catch(() => {
  console.error(
    "Không thể hoàn tất nạp thẻ. Kiểm tra môi trường và dữ liệu cục bộ trước khi thử lại."
  );
  process.exitCode = 1;
});
