import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { signOut } from "./auth/actions";
import { ReturnedRecord } from "./returned-record";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Home />
      </Suspense>
    </main>
  );
}

async function Home() {
  const { supabase, user } = await requireUser();
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title")
    .eq("status", "reading")
    .order("created_at", { ascending: false });

  const { data: finishedBooks, error: finishedError } = await supabase
    .from("books")
    .select("id, title")
    .eq("status", "finished")
    .order("read_month", { ascending: false })
    .order("created_at", { ascending: false });

  // 직전 책: 읽는 중인 책 중 가장 최근에 기록한 책. 기록이 없으면 가장 최근에 추가한 책.
  const { data: lastRecords } = await supabase
    .from("records")
    .select("book_id, books!inner(status)")
    .eq("books.status", "reading")
    .order("created_at", { ascending: false })
    .limit(1);
  const lastBook =
    books?.find((book) => book.id === lastRecords?.[0]?.book_id) ?? books?.[0];

  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <p>{user.email}</p>
        <form action={signOut}>
          <button type="submit" className="rounded border px-3 py-1">
            로그아웃
          </button>
        </form>
      </header>

      <ReturnedRecord supabase={supabase} userId={user.id} />

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">읽는 중인 책</h2>
          <Link href="/books/new" className="rounded border px-3 py-1">
            책 추가
          </Link>
        </div>

        {lastBook && (
          <Link
            href={`/books/${lastBook.id}`}
            className="block rounded border px-3 py-2 font-bold"
          >
            기록 남기기: {lastBook.title}
          </Link>
        )}

        {error ? (
          <p role="alert" className="text-red-600">
            책 목록을 불러오지 못했습니다.
          </p>
        ) : books.length === 0 ? (
          <p>아직 읽는 중인 책이 없습니다.</p>
        ) : (
          <ul className="divide-y rounded border">
            {books.map((book) => (
              <li key={book.id}>
                <Link href={`/books/${book.id}`} className="block px-3 py-2">
                  {book.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">읽은 책</h2>
        {finishedError ? (
          <p role="alert" className="text-red-600">
            읽은 책 목록을 불러오지 못했습니다.
          </p>
        ) : finishedBooks.length === 0 ? (
          <p>아직 읽은 책이 없습니다.</p>
        ) : (
          <ul className="divide-y rounded border">
            {finishedBooks.map((book) => (
              <li key={book.id}>
                <Link href={`/books/${book.id}`} className="block px-3 py-2">
                  {book.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
