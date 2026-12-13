"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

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
  return { error: "", note: "" };
}
