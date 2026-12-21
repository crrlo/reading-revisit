"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { setFlash } from "@/lib/flash";

export async function chooseRecord(
  bookId: string,
  recordId: string,
  formData: FormData,
) {
  const { supabase } = await requireUser();
  const decision = formData.get("decision");

  if (decision !== "keep" && decision !== "pass") return;

  // 다 읽었거나 중단한 본인 책의 기록만 고른다.
  const { data: book } = await supabase
    .from("books")
    .select("status")
    .eq("id", bookId)
    .maybeSingle();

  if (book?.status !== "finished" && book?.status !== "stopped") return;

  // 아직 안 고른 것만 바꾼다. 남의 기록은 권한(RLS) 때문에 바뀌지 않는다.
  const { error } = await supabase
    .from("records")
    .update({ decision, decided_at: new Date().toISOString() })
    .eq("id", recordId)
    .eq("book_id", bookId)
    .is("decision", null);

  if (error) throw new Error(error.message);

  await setFlash(decision);
  revalidatePath(`/books/${bookId}`);
  revalidatePath(`/books/${bookId}/choose`);
}
