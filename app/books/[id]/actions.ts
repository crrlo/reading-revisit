"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { setFlash } from "@/lib/flash";

export type CreateRecordState = { error: string; note: string };

export async function createRecord(
  bookId: string,
  _previous: CreateRecordState,
  formData: FormData,
): Promise<CreateRecordState> {
  const { supabase, user } = await requireUser();
  const note = String(formData.get("note") ?? "").trim();

  if (!note) return { error: "남기고 싶은 것을 적어 주세요.", note: "" };

  // 남의 책이면 권한(RLS)에서 거절된다.
  const { error } = await supabase
    .from("records")
    .insert({ user_id: user.id, book_id: bookId, note });

  if (error) {
    console.error("createRecord", error.message);
    return { error: "저장하지 못했습니다. 다시 시도해 주세요.", note };
  }

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/");
  await setFlash("record");
  return { error: "", note: "" };
}

export type FinishBookState = {
  error: string;
  year: string;
  month: string;
  rating: string;
};

export async function finishBook(
  bookId: string,
  _previous: FinishBookState,
  formData: FormData,
): Promise<FinishBookState> {
  const { supabase } = await requireUser();
  const year = String(formData.get("year") ?? "");
  const month = String(formData.get("month") ?? "");
  const rating = String(formData.get("rating") ?? "");
  const values = { year, month, rating };

  const hasMonth = /^\d{4}$/.test(year) && /^([1-9]|1[0-2])$/.test(month);
  const hasRating = /^[1-5]$/.test(rating);

  if (!hasMonth || !hasRating) {
    const missing = [!hasMonth && "읽은 달", !hasRating && "별점"]
      .filter(Boolean)
      .join(", ");
    return { error: `빠진 항목이 있습니다: ${missing}`, ...values };
  }

  // 읽는 중인 본인 책만 바뀐다. 남의 책은 권한(RLS) 때문에 결과가 없다.
  const { data, error } = await supabase
    .from("books")
    .update({
      status: "finished",
      read_month: `${year}-${month.padStart(2, "0")}-01`,
      rating: Number(rating),
    })
    .eq("id", bookId)
    .eq("status", "reading")
    .select("id");

  if (error || data.length === 0) {
    console.error("finishBook", error?.message ?? "no row updated");
    return { error: "저장하지 못했습니다. 다시 시도해 주세요.", ...values };
  }

  revalidatePath(`/books/${bookId}`);
  revalidatePath("/");
  await setFlash("finish");
  // 다 읽었으면 바로 간직할 것을 고르러 간다.
  redirect(`/books/${bookId}/choose`);
}
