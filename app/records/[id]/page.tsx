import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function RecordPage({ params }: PageProps<"/records/[id]">) {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <Link href="/" className="underline">
        ← 처음으로
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <FullRecord params={params} />
      </Suspense>
    </main>
  );
}

async function FullRecord({
  params,
}: Pick<PageProps<"/records/[id]">, "params">) {
  const { id } = await params;
  const { supabase } = await requireUser();

  if (!UUID.test(id)) notFound();

  // 남의 기록은 권한(RLS) 때문에 결과가 없으므로 "없는 기록"이 된다.
  const { data: record, error } = await supabase
    .from("records")
    .select("note, created_at, book_id")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!record) notFound();

  const { data: book, error: bookError } = await supabase
    .from("books")
    .select("title")
    .eq("id", record.book_id)
    .single();
  if (bookError) throw new Error(bookError.message);

  return (
    <article className="space-y-3">
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <p className="text-sm text-gray-500">
        {new Date(record.created_at).toLocaleDateString("ko-KR", {
          timeZone: "Asia/Seoul",
        })}
      </p>
      <p className="whitespace-pre-wrap break-words">{record.note}</p>
      <Link href={`/books/${record.book_id}`} className="underline">
        책 화면으로
      </Link>
    </article>
  );
}
