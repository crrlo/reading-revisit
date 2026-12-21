"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { setFlash } from "@/lib/flash";

export type CreateBookState = { error: string; title: string };

export async function createBook(
  _previous: CreateBookState,
  formData: FormData,
): Promise<CreateBookState> {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();

  if (!title) return { error: "책 이름을 적어 주세요.", title: "" };

  const { error } = await supabase
    .from("books")
    .insert({ user_id: user.id, title, status: "reading" });

  if (error) {
    console.error("createBook", error.message);
    return { error: "저장하지 못했습니다. 다시 시도해 주세요.", title };
  }

  revalidatePath("/");
  await setFlash("book");
  redirect("/");
}
