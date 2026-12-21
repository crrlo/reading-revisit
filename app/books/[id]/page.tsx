import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { LoadingCards } from "../../loading-cards";
import { Star } from "../../star";
import { FinishForm } from "./finish-form";
import { RecordForm } from "./record-form";

const STATUS_LABEL: Record<string, string> = {
  reading: "읽는 중",
  finished: "읽은 책",
  stopped: "중단한 책",
  wishlist: "읽고 싶은 책",
};

const STATUS_BADGE: Record<string, string> = {
  reading: "badge-green",
  finished: "badge-navy",
  stopped: "badge-orange",
  wishlist: "badge-orange",
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function BookPage({ params }: PageProps<"/books/[id]">) {
  return (
    <main className="page">
      <div className="wrap">
      <Link href="/" className="textlink">
        ← 처음으로
      </Link>
      <Suspense fallback={<LoadingCards />}>
        <Book params={params} />
      </Suspense>
      </div>
    </main>
  );
}

async function Book({ params }: Pick<PageProps<"/books/[id]">, "params">) {
  const { id } = await params;
  const { supabase } = await requireUser();

  if (!UUID.test(id)) notFound();

  // 남의 책은 권한(RLS) 때문에 결과가 없으므로 "없는 책"이 된다.
  const { data: book, error } = await supabase
    .from("books")
    .select("title, status, read_month, rating")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!book) notFound();

  const { data: records, error: recordsError } = await supabase
    .from("records")
    .select("id, note, created_at, decision")
    .eq("book_id", id)
    .order("created_at", { ascending: false });

  // 읽은 달은 "2026-12-01"처럼 저장되어 있다.
  const [readYear, readMonth] = book.read_month?.split("-") ?? [];
  // 고를 수 있는 연도: 올해부터 10년 전까지
  const thisYear = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      year: "numeric",
    }).format(new Date()),
  );
  const years = Array.from({ length: 11 }, (_, i) => thisYear - i);

  return (
    <>
      <section className="stack">
        <h1 className="title">{book.title}</h1>
        <p className="meta">
          <span className={`badge ${STATUS_BADGE[book.status]}`}>
            {STATUS_LABEL[book.status]}
          </span>
          {readYear && (
            <span>
              {readYear}년 {Number(readMonth)}월
            </span>
          )}
          {book.rating && (
            <span>
              <Star />
              {book.rating}
            </span>
          )}
        </p>
      </section>

      {book.status === "reading" && <FinishForm bookId={id} years={years} />}

      {(book.status === "finished" || book.status === "stopped") &&
        records?.some((record) => !record.decision) && (
          <Link
            href={`/books/${id}/choose`}
            className="btn"
          >
            자주 볼 것 고르기
          </Link>
        )}

      <RecordForm bookId={id} />

      <section className="stack">
        <h2 className="heading">남긴 기록</h2>
        {recordsError ? (
          <p role="alert" className="error">
            기록을 불러오지 못했습니다.
          </p>
        ) : records.length === 0 ? (
          <p>아직 기록이 없습니다.</p>
        ) : (
          <ul className="stack">
            {records.map((record) => (
              <li key={record.id} className="card">
                <p className="note">{record.note}</p>
                <p className="small">
                  {new Date(record.created_at).toLocaleDateString("ko-KR", {
                    timeZone: "Asia/Seoul",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
