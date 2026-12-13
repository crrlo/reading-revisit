import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

// 화면과 저장 처리마다 로그인 여부를 다시 확인한다.
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return { supabase, user };
}
