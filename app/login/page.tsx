import { Suspense } from "react";
import { signInWithGoogle } from "../auth/actions";

// 탈퇴 요청을 받을 연락처. 정해지면 바꾼다.
const CONTACT = "(연락처 준비 중)";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <h1 className="text-2xl font-bold">다시 만나는 구절</h1>

      <Suspense>
        <LoginError searchParams={searchParams} />
      </Suspense>

      <form action={signInWithGoogle}>
        <button type="submit" className="rounded border px-4 py-2">
          Google로 로그인
        </button>
      </form>

      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>Google 계정의 이메일과 이름, 직접 적은 책과 기록을 저장합니다.</li>
        <li>
          적은 내용은 본인만 볼 수 있습니다. 운영자는 내용을 열어 보지 않고
          개수만 셉니다.
        </li>
        <li>탈퇴하고 모든 기록을 지우려면 요청해 주세요: {CONTACT}</li>
      </ul>
    </main>
  );
}

async function LoginError({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p role="alert" className="text-red-600">
      로그인에 실패했습니다. 다시 시도해 주세요.
    </p>
  );
}
