import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";

const STATUS_LABEL: Record<string, string> = {
  reading: "읽는 중",
  finished: "읽은 책",
  stopped: "중단한 책",
  wishlist: "읽고 싶은 책",
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function BookPage({ params }: PageProps<"/books/[id]">) {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-8">
      <Link href="/" className="underline">
        ← 처음으로
      </Link>
      <Suspense fallback={<p>불러오는 중…</p>}>
        <Book params={params} />
      </Suspense>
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
    .select("title, status")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!book) notFound();

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <p>{STATUS_LABEL[book.status]}</p>
    </section>
  );
}
