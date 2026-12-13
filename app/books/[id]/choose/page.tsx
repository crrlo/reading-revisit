import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { chooseRecord } from "./actions";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ChoosePage({
  params,
}: PageProps<"/books/[id]/choose">) {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <Link href="/" className="underline">
        ← 처음으로
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Choose params={params} />
      </Suspense>
    </main>
  );
}

async function Choose({
  params,
}: Pick<PageProps<"/books/[id]/choose">, "params">) {
  const { id } = await params;
  const { supabase } = await requireUser();

  if (!UUID.test(id)) notFound();

  const { data: book, error } = await supabase
    .from("books")
    .select("title, status")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!book) notFound();
  // 읽는 중인 책은 아직 고르지 않는다.
  if (book.status !== "finished" && book.status !== "stopped") {
    redirect(`/books/${id}`);
  }

  const { data: records, error: recordsError } = await supabase
    .from("records")
    .select("id, note, decision")
    .eq("book_id", id)
    .order("created_at", { ascending: true });

  const left = records?.filter((record) => !record.decision).length ?? 0;

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <Link href={`/books/${id}`} className="underline">
        책 화면으로
      </Link>

      {recordsError ? (
        <p role="alert" className="text-red-600">
          기록을 불러오지 못했습니다.
        </p>
      ) : records.length === 0 ? (
        <p>이 책에는 남긴 기록이 없습니다.</p>
      ) : (
        <>
          <p>
            {left > 0
              ? `자주 볼 기록을 골라 주세요. 남은 기록 ${left}개`
              : "다 골랐습니다."}
          </p>
          <ul className="space-y-3">
            {records.map((record) => (
              <li key={record.id} className="space-y-2 rounded border px-3 py-2">
                <p className="whitespace-pre-wrap break-words">{record.note}</p>
                {record.decision ? (
                  <p className="font-bold">
                    {record.decision === "keep" ? "자주보기로 함" : "보관해둠"}
                  </p>
                ) : (
                  <form
                    action={chooseRecord.bind(null, id, record.id)}
                    className="flex gap-2"
                  >
                    <button
                      type="submit"
                      name="decision"
                      value="keep"
                      className="rounded border px-3 py-1"
                    >
                      자주보기
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="pass"
                      className="rounded border px-3 py-1"
                    >
                      보관해두기
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
