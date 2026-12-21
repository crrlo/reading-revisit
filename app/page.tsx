import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { signOut } from "./auth/actions";
import { LoadingCards } from "./loading-cards";
import { ReturnedRecord } from "./returned-record";
import { Star } from "./star";

export default function HomePage() {
  return (
    <main className="page">
      <div className="wrap">
        <Suspense fallback={<LoadingCards />}>
          <Home />
        </Suspense>
      </div>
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
    .select("id, title, read_month, rating")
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
  // 직전 책을 목록 맨 앞에 둔다.
  const lastBookId = lastRecords?.[0]?.book_id;
  const readingBooks = [...(books ?? [])].sort(
    (a, b) => Number(b.id === lastBookId) - Number(a.id === lastBookId),
  );

  return (
    <>
      <header className="between">
        <span className="small">{user.email}</span>
        <form action={signOut}>
          <button type="submit" className="btn">
            로그아웃
          </button>
        </form>
      </header>

      <h1 className="title">다시 만나는 구절</h1>

      <ReturnedRecord supabase={supabase} userId={user.id} />

      <section className="stack">
        <div className="between">
          <h2 className="heading">읽는 중인 책</h2>
          <Link href="/books/new" className="btn btn-main">
            책 추가
          </Link>
        </div>

        {error ? (
          <p role="alert" className="error">
            책 목록을 불러오지 못했습니다.
          </p>
        ) : readingBooks.length === 0 ? (
          <p>아직 읽는 중인 책이 없습니다.</p>
        ) : (
          <ul className="stack">
            {readingBooks.map((book) => (
              <li key={book.id} className="row">
                <Link href={`/books/${book.id}`} className="hit">
                  {book.title}
                </Link>
                <Link href={`/books/${book.id}`} className="btn">
                  기록 남기기
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="stack">
        <h2 className="heading">읽은 책</h2>
        {finishedError ? (
          <p role="alert" className="error">
            읽은 책 목록을 불러오지 못했습니다.
          </p>
        ) : finishedBooks.length === 0 ? (
          <p>아직 읽은 책이 없습니다.</p>
        ) : (
          <ul className="stack">
            {finishedBooks.map((book) => (
              <li key={book.id}>
                <Link href={`/books/${book.id}`} className="row">
                  <span>{book.title}</span>
                  <span className="meta">
                    <span className="small">{shortMonth(book.read_month)}</span>
                    <span>
                      <Star />
                      {book.rating}
                    </span>
                    <span className="badge badge-navy">읽은 책</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

// "2026-12-01" → "26년도 12월"
function shortMonth(value: string | null) {
  if (!value) return "";
  const [year, month] = value.split("-");
  return `${year.slice(2)}년도 ${Number(month)}월`;
}
