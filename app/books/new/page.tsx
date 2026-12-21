import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { NewBookForm } from "./form";

export default function NewBookPage() {
  return (
    <main className="page">
      <div className="wrap">
        <Link href="/" className="textlink">
          ← 처음으로
        </Link>
        <h1 className="title">읽기 시작한 책</h1>
        <NewBookForm />
        <Suspense fallback={<ReadingBooksLoading />}>
          <ReadingBooks />
        </Suspense>
      </div>
    </main>
  );
}

// 목록을 불러오는 중: 목록과 같은 모양의 줄을 보여 준다.
function ReadingBooksLoading() {
  return (
    <section className="stack" aria-busy="true">
      <h2 className="heading">이미 읽는 중인 책</h2>
      <p className="row small">불러오는 중…</p>
    </section>
  );
}

// 같은 책을 두 번 넣지 않도록, 이미 읽는 중인 책을 보여 준다.
async function ReadingBooks() {
  const { supabase } = await requireUser();
  const { data: books, error } = await supabase
    .from("books")
    .select("id, title")
    .eq("status", "reading")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p role="alert" className="error">
        읽는 중인 책을 불러오지 못했습니다.
      </p>
    );
  }
  if (books.length === 0) return null;

  return (
    <section className="stack">
      <h2 className="heading">이미 읽는 중인 책</h2>
      <p className="small">같은 책이 있으면 눌러서 바로 기록할 수 있어요.</p>
      <ul className="stack">
        {books.map((book) => (
          <li key={book.id}>
            <Link href={`/books/${book.id}`} className="row">
              <span>{book.title}</span>
              <span className="badge badge-green">읽는 중</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
