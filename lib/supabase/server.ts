import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

export async function createClient() {
  const cookieStore = await cookies();
  // Supabase는 지금 시각을 읽으므로, 만들기 전에 요청이 온 뒤인지 확인한다.
  await io();

  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // 화면을 그리는 중에는 쿠키를 쓸 수 없다. 갱신은 proxy.ts가 맡는다.
        }
      },
    },
  });
}
