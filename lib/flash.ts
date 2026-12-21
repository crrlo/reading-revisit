import { cookies } from "next/headers";

// 저장 결과를 토스트로 한 번 알려 주기 위한 짧은 쿠키. 값은 정해진 종류뿐이다.
export type Flash = "record" | "book" | "finish" | "keep" | "pass";

export async function setFlash(kind: Flash) {
  const store = await cookies();
  store.set("flash", `${kind}.${Date.now()}`, { maxAge: 10, path: "/" });
}
