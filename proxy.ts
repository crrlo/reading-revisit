import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./lib/supabase/env";

// 로그인 상태를 갱신한다. 로그인하지 않은 사람에게 /는 랜딩을 보여 주고,
// 다른 화면은 /login으로 보낸다.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  // 랜딩의 주소는 / 하나다.
  if (pathname === "/landing") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!user && pathname === "/") {
    const landing = NextResponse.rewrite(new URL("/landing", request.url), {
      request,
    });
    response.cookies.getAll().forEach((cookie) => landing.cookies.set(cookie));
    return landing;
  }

  const isPublic =
    pathname === "/login" ||
    pathname.startsWith("/auth/") ||
    // 링크를 공유할 때 메신저가 로그인 없이 읽는다.
    pathname.startsWith("/opengraph-image");

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
